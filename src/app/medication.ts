// The medication log's rules (design/lantern/app/medication-sleep.md): whether it
// is on, what a day holds, what is carried to it, and what each answer changes.
// Pure, as actions.ts is. Its words and fields are the module's own.
//
// The log is linked to nothing (ADR-043, decision 7). It is kept in
// `domains.medication`, in the shape ADR-051 gives it, and nothing here reads
// another domain. Nothing here works anything out from the answers but the hours
// between two times, which the page shows as filled in.

import { nearestPrior, type IsoDate } from '../kernel/dates';
import type { Baseline } from '../kernel/store/document';
import { carriedValue, type CarriedValue } from '../kernel/today/carry';
import {
  describePrescription,
  recordParts,
  type MedicationDay,
  type RecordPart,
} from '../modules/medication/records';
import { today as FIELDS } from '../modules/medication/today';
import type { Changed } from './actions';
import { dayRules, filled, nightNotes, noticeOf, type DayRecord, type Said } from './daylog';
import { longDate } from './format';
import type { AppDomains } from './state';
import { LOG } from './log-words';
import { withMedication } from './tools';

/** A day of the log: the module's fields, and the three texts its report reads. */
export interface LogDay extends MedicationDay, DayRecord {
  win?: string;
  miss?: string;
  notes?: string;
  /** On a day marked late: when each dose is usually taken, and when it was (ADR-064). */
  late?: LateDose[];
}

/** `usual` is the time carried from day to day. `at` is empty until the person says. */
export interface LateDose {
  usual: string;
  at: string;
}

type Days = Readonly<Record<IsoDate, LogDay>>;

/** The four that are carried from day to day. */
export const PRESCRIPTION = ['med', 'dose', 'unit', 'times'] as const;

/**
 * Answers that do not bring the carried prescription into the day with them. A
 * day holding only a night, or only a sentence, is not a day at a dose.
 */
const NOT_ABOUT_THE_DOSE = new Set(['bed', 'wake', 'hours', 'win', 'miss', 'notes']);

export const isOn = (state: AppDomains): boolean => state.bench.medicationOn === true;

const daysOf = (state: AppDomains): Days => (state.medication?.days ?? {}) as Days;

// ---------------------------------------------------------------- carrying

const inOrder = (times: readonly unknown[] | undefined): string[] =>
  (times ?? []).filter((time): time is string => typeof time === 'string' && time !== '').sort();

const isLate = (day: LogDay): boolean => day.adherence === 'late';

const text = (value: unknown): string => (typeof value === 'string' ? value : '');

/** What a late day keeps beside its times. One marked before the app asked when has none. */
function lateOf(day: LogDay): LateDose[] | undefined {
  const held: readonly unknown[] = Array.isArray(day.late) ? day.late : [];
  const doses = held
    .filter((dose): dose is Partial<LateDose> => typeof dose === 'object' && dose !== null)
    .map(({ usual, at }) => ({ usual: text(usual), at: text(at) }));
  return doses.length > 0 ? doses : undefined;
}

/** Marked late before the app asked when: its times may be the usual ones, or may not. */
const isUntold = (day: LogDay): boolean => isLate(day) && lateOf(day) === undefined;

const usualTimes = (doses: readonly LateDose[] | undefined): string[] =>
  inOrder(doses?.map((dose) => dose.usual));

/** What a day says is usual: its times, or for one marked late, those kept beside them. */
const saysUsual = (day: LogDay): string[] =>
  isLate(day) ? usualTimes(lateOf(day)) : inOrder(day.times);

/**
 * When a day's doses are usually taken, which is what it hands to another: the time given
 * for a late one is that day's alone. A day marked late before the app asked when holds
 * only when they were taken, so it goes by the nearest day with as many doses of the same
 * medication that says what is usual, and by its own times where there is none.
 */
function usualOn(date: IsoDate, days: Days): string[] {
  const day = days[date] ?? {};
  if (!isUntold(day)) return saysUsual(day);
  const own = inOrder(day.times);
  const like = nearestPrior(
    date,
    days,
    (other) =>
      !isUntold(other) &&
      (other.med ?? '') === (day.med ?? '') &&
      saysUsual(other).length === own.length,
  );
  return own.length > 0 && like ? saysUsual(like.value) : own;
}

/** When it is taken, as a day has it or the nearest other day hands it on. */
function carriedTimes(date: IsoDate, days: Days): CarriedValue | undefined {
  const own = usualOn(date, days);
  if (own.length > 0) return { value: own };
  const found = nearestPrior(date, days, (_day, on) => usualOn(on, days).length > 0);
  return (
    found && {
      value: usualOn(found.date, days),
      from: found.date,
      backwards: found.direction === 'later',
    }
  );
}

export interface Taken {
  /** The times are the usual ones, in order, on a day marked late too. */
  values: Pick<MedicationDay, (typeof PRESCRIPTION)[number]>;
  /** "Elvanse 50mg at 8am", or an empty string. */
  words: string;
  /** "Carried from Monday 23 November.", when any of it was. */
  carried: string | undefined;
}

/**
 * What the day says is taken: its own values, and for each it has not got, the
 * nearest earlier day's. The first build's rule and its two sentences, with the
 * date in words and the year only when it is another one (answer 85).
 */
export function takenOn(state: AppDomains, date: IsoDate): Taken {
  const days = daysOf(state);
  const values: Record<string, unknown> = {};
  let from: { date: IsoDate; backwards: boolean } | undefined;
  let doseOn: IsoDate | undefined;
  for (const id of PRESCRIPTION) {
    const field = FIELDS.find((item) => item.id === id);
    // An amount and its unit are one answer: a dose is given no unit but its own day's.
    const source =
      id === 'unit' && doseOn !== undefined
        ? { [doseOn]: days[doseOn] ?? {}, [date]: days[date] ?? {} }
        : days;
    // Only the times are read past a late day: what was taken is the same whenever it was.
    const held =
      id === 'times' ? carriedTimes(date, days) : field && carriedValue(field, date, source);
    if (!held) continue;
    if (id === 'dose') doseOn = held.from ?? date;
    values[id] = held.value;
    if (held.from !== undefined && from === undefined) {
      from = { date: held.from, backwards: held.backwards === true };
    }
  }
  const taken = values as Taken['values'];
  return {
    values: taken,
    words: describePrescription(taken),
    carried:
      from &&
      (from.backwards ? LOG.carriedBack : LOG.carriedFrom)(
        longDate(from.date) +
          (from.date.slice(0, 4) === date.slice(0, 4) ? '' : ` ${from.date.slice(0, 4)}`),
      ),
  };
}

/** Whether the amount is a bare number, which on the sheet would be a dose of nothing in particular. */
export const lacksUnit = ({ values }: Taken): boolean =>
  filled(values.dose) && !filled(values.unit);

/**
 * A late day's doses, in the order they are usually taken, for "What time?" to be asked
 * of each. One is there even where no usual time is written down.
 */
export function lateDoses(state: AppDomains, date: IsoDate): LateDose[] {
  const day = dayOf(state, date);
  const held = isLate(day) ? lateOf(day) : undefined;
  if (held) return held;
  const usual = takenOn(state, date).values.times ?? [];
  const own = inOrder(day.times);
  // Marked late before the app asked when: one at another time than its usual one was taken then.
  const told = isLate(day) && own.length === usual.length;
  return usual.length === 0
    ? [{ usual: '', at: '' }]
    : usual.map((time, index) => ({
        usual: time,
        at: told && own[index] !== time ? (own[index] ?? '') : '',
      }));
}

/** The day's own times follow from its doses: when each was taken, or is usually. */
const asLate = (doses: LateDose[]): Partial<LogDay> => ({
  late: doses,
  times: inOrder(doses.map((dose) => dose.at || dose.usual)),
});

/** What an answer to "Did you take it?" changes. Late no more, a day has its usual times again. */
export function tookIt(state: AppDomains, date: IsoDate, value: string): Partial<LogDay> {
  const day = dayOf(state, date);
  if (value === 'late') return { adherence: value, ...asLate(lateDoses(state, date)) };
  return isLate(day)
    ? { adherence: value, times: usualTimes(lateDoses(state, date)), late: [] }
    : { adherence: value };
}

/** When one of a late day's doses was taken. Written on that day and nowhere else. */
export const tookAt = (
  state: AppDomains,
  date: IsoDate,
  which: number,
  at: string,
): Partial<LogDay> =>
  asLate(lateDoses(state, date).map((dose, index) => (index === which ? { ...dose, at } : dose)));

/** One of the usual times moved, added where there was none, or taken away. */
export function moveTime(
  state: AppDomains,
  date: IsoDate,
  was: string | undefined,
  time: string,
): Partial<LogDay> {
  const day = dayOf(state, date);
  if (!isLate(day)) {
    const times = [...(takenOn(state, date).values.times ?? [])];
    const at = was === undefined ? -1 : times.indexOf(was);
    if (at === -1) times.push(time);
    else times[at] = time;
    return { times: inOrder(times) };
  }
  const doses = lateDoses(state, date);
  const at = doses.findIndex((dose) => dose.usual === (was ?? ''));
  const next =
    at === -1
      ? [...doses, { usual: time, at: '' }]
      : doses.map((dose, index) => (index === at ? { ...dose, usual: time } : dose));
  // The only one keeps when it was taken, though nothing says any more when it usually is.
  const kept = next.length === 1 ? next : next.filter((dose) => dose.usual !== '');
  return asLate(kept.sort((a, b) => (a.usual < b.usual ? -1 : a.usual > b.usual ? 1 : 0)));
}

/** Whether "Missed a dose" can be true of a day: not of one where a single dose is all there is. */
export const mayMissOne = (state: AppDomains, date: IsoDate): boolean =>
  takenOn(state, date).values.times?.length !== 1 || dayOf(state, date).adherence === 'partial';

// ---------------------------------------------------------------- writing a day

/** A day of the log, by the rules every tool that keeps a day shares. */
export const { dayOf, writtenDays, answer, type } = dayRules<LogDay>(
  'medication',
  (state, date, keys) =>
    keys.every((key) => NOT_ABOUT_THE_DOSE.has(key)) ? {} : takenOn(state, date).values,
);

/** The other days at what this one shows: the same name, amount and unit, or none as it has none. */
export function sameDose(state: AppDomains, date: IsoDate): IsoDate[] {
  const { med = '', dose = '', unit = '' } = takenOn(state, date).values;
  if (dose === '') return [];
  return Object.entries(daysOf(state))
    .filter(([on, day]) => on !== date && day.dose === dose)
    .filter(([, day]) => (day.med ?? '') === med && (day.unit ?? '') === unit)
    .map(([on]) => on);
}

function withUnits(
  state: AppDomains,
  units: readonly (readonly [IsoDate, string | undefined])[],
): AppDomains {
  const days: Record<IsoDate, LogDay> = { ...daysOf(state) };
  for (const [date, unit] of units) {
    const held = days[date];
    if (held === undefined) continue;
    const { unit: _was, ...day } = held;
    days[date] = unit ? { ...day, unit } : day;
  }
  return { ...state, medication: { ...state.medication, days } };
}

/**
 * The unit of a day's dose, and of these other days at the same one. The sheet tells one
 * dose from another by all three, so a unit given to one day alone would make it two. It
 * is one act: Undo takes it back from every day it was put on.
 */
export function chooseUnit(
  state: AppDomains,
  date: IsoDate,
  unit: string | undefined,
  others: readonly IsoDate[],
  said: Said,
  now: Date,
): Changed {
  const chosen = answer(state, date, { unit: unit ?? '' }, said, now);
  const was = others.map((on) => [on, dayOf(state, on).unit] as const);
  const undo = chosen.undo && {
    ...chosen.undo,
    inverse: (later: AppDomains, at: Date) => withUnits(chosen.undo!.inverse(later, at), was),
  };
  const next = withUnits(
    chosen.state,
    others.map((on) => [on, unit]),
  );
  return { ...chosen, state: next, ...(undo && { undo }) };
}

/** The detail about one side effect, with this in it. */
export function withDetail(
  day: LogDay,
  effect: string,
  change: { sev?: string | undefined; time?: string; note?: string },
): Partial<LogDay> {
  const next = Object.fromEntries(
    Object.entries({ ...day.detail?.[effect], ...change }).filter(([, value]) => filled(value)),
  );
  return { detail: { ...day.detail, [effect]: next } };
}

// ---------------------------------------------------------------- the rest of a day

/**
 * What is asked about a day beyond what was taken and how it went, in the four
 * groups it stands in on the page (ADR-059). One with an answer in it opens with
 * the page, so that nothing written is ever put away.
 */
export const GROUPS = [
  { id: 'worked', asks: ['onset', 'woreOff', 'rebound'] },
  { id: 'effects', asks: ['appetite', 'heart', 'side'] },
  { id: 'night', asks: ['bed', 'wake', 'hours'] },
  { id: 'life', asks: ['win', 'miss', 'notes'] },
] as const;

export type Group = (typeof GROUPS)[number];
export type GroupId = Group['id'];

export const anyIn = (day: LogDay, group: Group): boolean =>
  group.asks.some((id) => filled(day[id]));

// ---------------------------------------------------------------- Records

export interface RecordRow {
  date: IsoDate;
  parts: RecordPart[];
  /** "Better: …", "Fell apart: …" and the note, each in full. */
  words: string[];
}

export function recordRow(state: AppDomains, date: IsoDate): RecordRow {
  const day = dayOf(state, date);
  return {
    date,
    parts: [
      ...recordParts({ ...day, times: inOrder(day.times), hours: '' }),
      ...nightNotes(day).map((text) => ({ text, typed: false })),
    ],
    words: [
      day.win?.trim() ? LOG.better(day.win.trim()) : '',
      day.miss?.trim() ? LOG.fellApart(day.miss.trim()) : '',
      day.notes?.trim() ?? '',
    ].filter((text) => text !== ''),
  };
}

// ---------------------------------------------------------------- Before medication

const NO_BASELINE: Baseline = { focus: null, mood: null, sleep: '', note: '' };

export const baselineOf = (state: AppDomains): Baseline => ({
  ...NO_BASELINE,
  ...state.medication?.baseline,
});

function withBaseline(state: AppDomains, baseline: Baseline | undefined): AppDomains {
  const { baseline: _was, ...log } = state.medication ?? {};
  return { ...state, medication: baseline === undefined ? log : { ...log, baseline } };
}

/** One of the four, as typed or tapped. */
export function setBaseline(state: AppDomains, change: Partial<Baseline>): AppDomains {
  return withBaseline(state, { ...baselineOf(state), ...change });
}

export function answerBaseline(state: AppDomains, change: Partial<Baseline>, said: Said): Changed {
  const was = baselineOf(state);
  const back = Object.fromEntries(
    Object.keys(change).map((key) => [key, was[key as keyof Baseline]]),
  ) as Partial<Baseline>;
  return {
    state: setBaseline(state, change),
    announce: LOG.saved,
    undo: {
      ...noticeOf(said),
      inverse: (now) => setBaseline(now, back),
      about: [],
      log: true,
    },
  };
}

export function clearBaseline(state: AppDomains): Changed {
  const was = state.medication?.baseline;
  if (was === undefined) return { state };
  return {
    state: withBaseline(state, undefined),
    announce: `${LOG.cleared} ${LOG.clearedNote}`,
    undo: {
      lines: { line1: LOG.cleared, line2: LOG.clearedNote, whole: true },
      name: LOG.undo(LOG.clearThis),
      inverse: (now) => withBaseline(now, was),
      about: [],
      log: true,
    },
  };
}

// ---------------------------------------------------------------- on and off

export const turnOn = (state: AppDomains): AppDomains => withMedication(state, true);

/** Off: the log's pages go behind the question again, and everything written stays. */
export function turnOff(state: AppDomains): Changed {
  return {
    state: withMedication(state, false),
    announce: `${LOG.turnedOff} ${LOG.stillHere}`,
    undo: {
      lines: { line1: LOG.turnedOff, line2: LOG.stillHere, whole: true },
      name: LOG.undo(LOG.turnOff),
      inverse: (now) => withMedication(now, true),
      about: [],
      log: true,
    },
  };
}

/** Where the words of a question not added yet are kept. */
export const QUESTION_DRAFT = 'log:question';

/** Whether there is anything in it: a day, a question, how things were before, or an answer. */
export function isWritten(state: AppDomains): boolean {
  const { days: _days, ...rest } = state.medication ?? {};
  const typed = state.bench.drafts.fields[QUESTION_DRAFT];
  return writtenDays(state).length > 0 || filled(rest) || filled(typed);
}

/** Everything the log holds goes. It stays on, empty, and there is no Undo. */
export function deleteLog(state: AppDomains): Changed {
  const { medication: _gone, ...rest } = state;
  const { logCover: _cover, ...bench } = state.bench;
  const { [QUESTION_DRAFT]: _question, ...fields } = bench.drafts.fields;
  return {
    state: {
      ...rest,
      bench: { ...bench, drafts: { ...bench.drafts, fields } },
    } as unknown as AppDomains,
    announce: LOG.deleted,
  };
}
