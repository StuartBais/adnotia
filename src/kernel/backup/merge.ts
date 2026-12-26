// Merging a backup into the live document.
//
// Restore merges, it does not replace. That is what makes "restore onto a second
// device" and "restore after a partial data loss" both safe: nothing already
// here is lost by restoring, and nothing in the file is lost by having something
// here already. See docs/06-data-model.md "Backup file".
//
// The rules, from that document:
//   - day records and entries from the backup overwrite same-key records;
//   - everything else is unioned;
//   - the lists of things a day holds are unioned by id, the backup winning, and one
//     that is under another date here stays there and is not added twice;
//   - what is set for a child on this device stands, the backup filling gaps;
//   - questions are deduplicated by text;
//   - lastBackup, lastAppointment and baseline take the more recent value.
//
// From schema version 3 (ADR-051) the medication log and the day logs are
// domains and merge as slices did. A day of the medication log holds answers
// from more than one part of the screen, so those merge answer by answer: a
// restored dose does not take away what the person wrote about the same day.
//
// From schema version 2 (ADR-046) the shared domains merge the same way: tasks,
// routines, routine runs and reminders by id, the backup winning a collision;
// completions are unioned; reward settings on this device win, the backup's
// fill gaps.

import type { Shelf } from '../../domains/routines';
import type { AdnotiaDocument, ChildProfile, ModuleSlice, Question } from '../store/document';
import { DOMAIN_SLICES, isObject } from '../store/addresses';
import { emptyDomains, type DayLog, type DomainsState, type MedicationLog } from '../store/domains';
import { gatherLog, questionKey } from '../store/log';

export interface RestoreCounts {
  /** Day records and entries the backup had and the live document did not. */
  entriesAdded: number;
  /** Day records and entries the backup overwrote. */
  entriesUpdated: number;
  profilesAdded: number;
  questionsAdded: number;
  modulesAdded: number;
}

function emptyCounts(): RestoreCounts {
  return {
    entriesAdded: 0,
    entriesUpdated: 0,
    profilesAdded: 0,
    questionsAdded: 0,
    modulesAdded: 0,
  };
}

/** A list of records that each carry an `id`. */
const isListed = (value: unknown): value is { id: string }[] =>
  Array.isArray(value) && value.every((item) => isObject(item) && typeof item['id'] === 'string');

/**
 * One day that both have. The backup's answers stand, but where a day keeps a list of
 * things (the sits, the stretches, what a parent noticed) the two lists are one, by id:
 * something written here since the backup is not taken away by restoring it (ADR-061).
 */
function mergeDay(current: unknown, backup: unknown): unknown {
  if (!isObject(current) || !isObject(backup)) return backup;
  const merged: Record<string, unknown> = { ...backup };
  for (const [key, list] of Object.entries(current)) {
    const theirs = backup[key];
    if (!isListed(list) || !isListed(theirs)) continue;
    const incoming = new Map(theirs.map((item) => [item.id, item]));
    const here = new Set(list.map((item) => item.id));
    merged[key] = [
      ...list.map((item) => incoming.get(item.id) ?? item),
      ...theirs.filter((item) => !here.has(item.id)),
    ];
  }
  return merged;
}

/** The dates each thing a day's lists hold is under, by the list's name and its id. */
function datesOf(days: Record<string, unknown> | undefined): Map<string, string[]> {
  const at = new Map<string, string[]>();
  for (const [date, day] of Object.entries(days ?? {})) {
    for (const [key, list] of isObject(day) ? Object.entries(day) : []) {
      for (const { id } of isListed(list) ? list : []) {
        at.set(`${key} ${id}`, [...(at.get(`${key} ${id}`) ?? []), date]);
      }
    }
  }
  return at;
}

/**
 * A day of the backup's without what has been moved to another day here since. Nothing
 * at all where that was all it held.
 */
function withoutMoved(
  date: string,
  day: unknown,
  movedOff: (thing: string, date: string) => boolean,
): unknown {
  if (!isObject(day)) return day;
  const left: Record<string, unknown> = { ...day };
  let moved = false;
  let holds = false;
  for (const [key, value] of Object.entries(day)) {
    if (!isListed(value)) {
      holds ||= key !== 'createdAt';
      continue;
    }
    const stay = value.filter((item) => !movedOff(`${key} ${item.id}`, date));
    moved ||= stay.length < value.length;
    holds ||= stay.length > 0;
    left[key] = stay;
  }
  return !moved ? day : holds ? left : undefined;
}

/** Merge two `days` maps. Same date: the backup wins, but for the lists a day holds. */
function mergeDays(
  current: Record<string, unknown> | undefined,
  backup: Record<string, unknown> | undefined,
  counts: RestoreCounts,
): Record<string, unknown> {
  const merged: Record<string, unknown> = { ...(current ?? {}) };
  const here = datesOf(current);
  const there = datesOf(backup);
  // An id on two of the backup's own days is not one thing that was moved.
  const movedOff = (thing: string, date: string): boolean =>
    there.get(thing)?.length === 1 && here.has(thing) && !here.get(thing)!.includes(date);
  for (const [date, whole] of Object.entries(backup ?? {})) {
    const record = withoutMoved(date, whole, movedOff);
    if (record === undefined) continue;
    if (date in merged) counts.entriesUpdated++;
    else counts.entriesAdded++;
    merged[date] = date in merged ? mergeDay(merged[date], record) : record;
  }
  return merged;
}

/**
 * Merge two `entries` arrays, as the Family observation log keeps. Deduplicated
 * by `id` where there is one, otherwise by value, because an entry restored
 * twice should not appear twice.
 */
function mergeEntries(current: unknown, backup: unknown, counts: RestoreCounts): unknown[] {
  const held = Array.isArray(current) ? [...current] : [];
  const incoming = Array.isArray(backup) ? backup : [];

  const identify = (entry: unknown): string =>
    isObject(entry) && typeof entry['id'] === 'string'
      ? `id:${entry['id']}`
      : JSON.stringify(entry);

  const seen = new Map<string, number>();
  held.forEach((entry, index) => seen.set(identify(entry), index));

  for (const entry of incoming) {
    const key = identify(entry);
    const at = seen.get(key);
    if (at === undefined) {
      seen.set(key, held.length);
      held.push(entry);
      counts.entriesAdded++;
    } else {
      held[at] = entry;
      counts.entriesUpdated++;
    }
  }
  return held;
}

/** Merge one slice. Keys in either survive; the backup wins a collision. */
function mergeSlice(
  current: Record<string, unknown> | undefined,
  backup: Record<string, unknown>,
  counts: RestoreCounts,
): Record<string, unknown> {
  if (current === undefined) {
    // A slice this document has never had. Its days are all new.
    const days = backup['days'];
    if (isObject(days)) counts.entriesAdded += Object.keys(days).length;
    else if (Array.isArray(backup['entries'])) counts.entriesAdded += backup['entries'].length;
    counts.modulesAdded++;
    return backup;
  }

  const merged: Record<string, unknown> = { ...current, ...backup };
  // The higher version wins; a migration will bring the slice up if needed. A
  // slice that has become a domain carries none.
  const versions = [current['version'], backup['version']].filter(
    (value): value is number => typeof value === 'number',
  );
  if (versions.length > 0) merged['version'] = Math.max(...versions);

  if (isObject(current['days']) || isObject(backup['days'])) {
    merged['days'] = mergeDays(
      isObject(current['days']) ? current['days'] : {},
      isObject(backup['days']) ? backup['days'] : {},
      counts,
    );
  }
  if (Array.isArray(current['entries']) || Array.isArray(backup['entries'])) {
    merged['entries'] = mergeEntries(current['entries'], backup['entries'], counts);
  }
  return merged;
}

function mergeSlices(
  current: Record<string, ModuleSlice>,
  backup: Record<string, ModuleSlice>,
  counts: RestoreCounts,
): Record<string, ModuleSlice> {
  const merged: Record<string, ModuleSlice> = { ...current };
  for (const [id, slice] of Object.entries(backup)) {
    merged[id] = mergeSlice(current[id], slice, counts) as ModuleSlice;
  }
  return merged;
}

/** Merge two lists of records that carry an `id`. Same id: the backup wins, in place. */
function mergeById<T extends { id: string }>(
  current: readonly T[] | undefined,
  backup: readonly T[] | undefined,
  counts: RestoreCounts,
): T[] {
  const merged = [...(current ?? [])];
  const at = new Map(merged.map((item, index) => [item.id, index]));
  for (const item of backup ?? []) {
    const index = at.get(item.id);
    if (index === undefined) {
      at.set(item.id, merged.length);
      merged.push(item);
      counts.entriesAdded++;
    } else {
      merged[index] = item;
      counts.entriesUpdated++;
    }
  }
  return merged;
}

function mergeShelves(
  current: Shelf | undefined,
  backup: Shelf | undefined,
  counts: RestoreCounts,
): Shelf | undefined {
  if (backup === undefined) return current;
  return {
    ...current,
    ...backup,
    routines: mergeById(current?.routines, backup.routines, counts),
    runs: mergeById(current?.runs, backup.runs, counts),
  };
}

function mergeRewards(
  live: DomainsState['rewards'],
  backup: DomainsState['rewards'] | undefined,
): DomainsState['rewards'] {
  if (backup === undefined) return live;
  const scopes: Record<string, (typeof live.scopes)[string]> = { ...backup.scopes };
  for (const [key, options] of Object.entries(live.scopes))
    scopes[key] = { ...backup.scopes?.[key], ...options };
  return {
    ...backup,
    ...live,
    default: { ...backup.default, ...live.default },
    scopes,
  };
}

function mergeDomains(
  current: DomainsState | undefined,
  backup: DomainsState | undefined,
  counts: RestoreCounts,
): DomainsState {
  const live = current ?? emptyDomains();
  if (backup === undefined) return live;
  // Completions carry no id, and two can share a time and a scope. Each one the
  // backup holds is matched against one held here, so a duplicate is kept as a
  // duplicate and restoring the same file twice adds nothing.
  const held = new Map<string, number>();
  for (const c of live.completions) {
    const key = JSON.stringify([c.at, c.scope]);
    held.set(key, (held.get(key) ?? 0) + 1);
  }
  const completions = [...live.completions];
  for (const completion of backup.completions ?? []) {
    const key = JSON.stringify([completion.at, completion.scope]);
    const left = held.get(key) ?? 0;
    if (left > 0) held.set(key, left - 1);
    else completions.push(completion);
  }
  const merged: DomainsState = {
    ...live,
    ...backup,
    tasks: mergeById(live.tasks, backup.tasks, counts),
    routines: mergeShelves(live.routines, backup.routines, counts) ?? live.routines,
    reminders: mergeById(live.reminders, backup.reminders, counts),
    completions,
    // Reward choices are this person's settings. Each option chosen on this
    // device stands; the backup only fills options never chosen here, scope by
    // scope.
    rewards: mergeRewards(live.rewards, backup.rewards),
  };
  for (const id of DOMAIN_SLICES) {
    const incoming = backup[id];
    if (incoming === undefined) continue;
    (merged as Record<string, unknown>)[id] =
      id === 'medication'
        ? mergeLog(live.medication, incoming, counts)
        : mergeSlice(live[id], incoming, counts);
  }
  if (backup.timer !== undefined) {
    merged.timer = mergeSlice(live.timer, backup.timer, counts) as DayLog;
  }
  if (backup.plans !== undefined) merged.plans = mergeById(live.plans, backup.plans, counts);
  return merged;
}

function mergeLog(
  live: MedicationLog | undefined,
  backup: MedicationLog,
  counts: RestoreCounts,
): MedicationLog {
  const merged = mergeSlice(live, backup, counts) as MedicationLog;
  const days = { ...merged.days };
  for (const [date, record] of Object.entries(live?.days ?? {})) {
    const theirs = backup.days?.[date];
    if (theirs === undefined) continue;
    const day: Record<string, unknown> = { ...record, ...theirs };
    // When a late dose was taken goes with the times it was written with (ADR-064).
    if (theirs['times'] !== undefined && theirs['late'] === undefined) delete day['late'];
    days[date] = day;
  }
  merged.days = days;
  if (live?.questions !== undefined || backup.questions !== undefined) {
    merged.questions = mergeQuestions(live?.questions ?? [], backup.questions ?? [], counts);
  }
  const lastAppointment = laterDate(live?.lastAppointment, backup.lastAppointment);
  if (lastAppointment !== undefined) merged.lastAppointment = lastAppointment;
  // No timestamp, so "more recent" is not decidable: this device's stands.
  if (live?.baseline !== undefined) merged.baseline = live.baseline;
  return merged;
}

function mergeProfiles(
  current: Record<string, ChildProfile>,
  backup: Record<string, ChildProfile>,
  counts: RestoreCounts,
): Record<string, ChildProfile> {
  const merged: Record<string, ChildProfile> = { ...current };
  for (const [id, profile] of Object.entries(backup)) {
    const held = current[id];
    if (held === undefined) {
      counts.profilesAdded++;
      merged[id] = profile;
      counts.entriesAdded +=
        (profile.routines?.routines.length ?? 0) + (profile.routines?.runs.length ?? 0);
      // Count the days inside a profile that arrived whole.
      for (const slice of [profile.observations ?? {}, ...Object.values(profile.modules ?? {})]) {
        const days = (slice as ModuleSlice)['days'];
        if (isObject(days)) counts.entriesAdded += Object.keys(days).length;
        else if (Array.isArray((slice as ModuleSlice)['entries'])) {
          counts.entriesAdded += ((slice as ModuleSlice)['entries'] as unknown[]).length;
        }
      }
      continue;
    }
    const routines = mergeShelves(held.routines, profile.routines, counts);
    merged[id] = {
      // What a parent set for a child here stands: their name and age, the pair and the
      // chart. An older backup would otherwise take stars off it (ADR-061).
      ...profile,
      ...held,
      modules: mergeSlices(held.modules ?? {}, profile.modules ?? {}, counts),
      ...(routines === undefined ? {} : { routines }),
      ...(profile.observations === undefined
        ? {}
        : { observations: mergeSlice(held.observations, profile.observations, counts) }),
    };
  }
  return merged;
}

/** Questions are deduplicated by text, not by id: the same question typed twice is one. */
function mergeQuestions(
  current: Question[],
  backup: Question[],
  counts: RestoreCounts,
): Question[] {
  const merged = [...current];
  const seen = new Set(current.map((question) => questionKey(question)));
  for (const question of backup) {
    const key = questionKey(question);
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push(question);
    counts.questionsAdded++;
  }
  return merged;
}

function withLog(document: AdnotiaDocument): AdnotiaDocument {
  return { ...document, domains: { ...emptyDomains(), ...document.domains, medication: {} } };
}

/** The later of two ISO dates, tolerating either being absent. */
function laterDate(a: string | undefined, b: string | undefined): string | undefined {
  if (a === undefined || a === '') return b === '' ? undefined : b;
  if (b === undefined || b === '') return a;
  return a >= b ? a : b;
}

/**
 * Merge a migrated backup document into the live one.
 *
 * Pure: neither input is modified.
 */
export function mergeDocuments(
  current: Readonly<AdnotiaDocument>,
  backup: Readonly<AdnotiaDocument>,
): { document: AdnotiaDocument; counts: RestoreCounts } {
  const counts = emptyCounts();
  let live = structuredClone(current);
  let incoming = structuredClone(backup);
  // If only one of the two has a medication log, the other's day notes,
  // questions and baseline are still in its `kernel`. They go into a log of its
  // own first, so that everything the report reads merges in one place.
  const logs = [live, incoming].filter((document) => document.domains?.medication !== undefined);
  if (logs.length === 1) {
    if (logs[0] === live) incoming = gatherLog(withLog(incoming));
    else live = gatherLog(withLog(live));
  }

  const enabled = [...new Set([...live.kernel.enabledModules, ...incoming.kernel.enabledModules])];
  const order = [
    ...live.kernel.moduleOrder,
    ...incoming.kernel.moduleOrder.filter((id) => !live.kernel.moduleOrder.includes(id)),
  ];

  const merged: AdnotiaDocument = {
    ...live,
    ...incoming,
    // The document's origin is the earlier of the two.
    createdAt: live.createdAt <= incoming.createdAt ? live.createdAt : incoming.createdAt,
    // The space being used is a property of this device, not of the file.
    space: live.space,
    kernel: {
      ...live.kernel,
      ...incoming.kernel,
      enabledModules: enabled,
      moduleOrder: order,
      days: mergeDays(live.kernel.days, incoming.kernel.days, counts) as typeof live.kernel.days,
      questions: mergeQuestions(live.kernel.questions, incoming.kernel.questions, counts),
      // The passcode belongs to this device. A backup must never turn one on or
      // off here, or a restore could lock someone out of their own document.
      settings: live.kernel.settings,
    },
    modules: mergeSlices(live.modules, incoming.modules, counts),
    family: {
      ...live.family,
      ...incoming.family,
      children: mergeProfiles(live.family.children ?? {}, incoming.family.children ?? {}, counts),
    },
    domains: mergeDomains(live.domains, incoming.domains, counts),
  };

  const lastBackup = laterDate(live.kernel.lastBackup, incoming.kernel.lastBackup);
  if (lastBackup !== undefined) merged.kernel.lastBackup = lastBackup;
  else delete merged.kernel.lastBackup;

  const lastAppointment = laterDate(live.kernel.lastAppointment, incoming.kernel.lastAppointment);
  if (lastAppointment !== undefined) merged.kernel.lastAppointment = lastAppointment;
  else delete merged.kernel.lastAppointment;

  // Baseline carries no timestamp, so "more recent" is not decidable. The one on
  // this device is treated as current; the backup's fills a gap.
  if (live.kernel.baseline !== undefined) merged.kernel.baseline = live.kernel.baseline;
  else if (incoming.kernel.baseline !== undefined) {
    merged.kernel.baseline = incoming.kernel.baseline;
  }

  return { document: merged, counts };
}
