// The medication log's rules (design/lantern/app/medication-sleep.md): whether it
// is on, what a day holds, what is carried to it, and what each answer changes.
// Pure, as actions.ts is. Its words and fields are the module's own.
//
// The log is linked to nothing (ADR-043, decision 7). It is kept in
// `domains.medication`, in the shape ADR-051 gives it, and nothing here reads
// another domain. Nothing here works anything out from the answers but the hours
// between two times, which the page shows as filled in.

import { compareIsoDates, sortIsoDates, type IsoDate } from '../kernel/dates';
import type { Baseline } from '../kernel/store/document';
import type { MedicationLog } from '../kernel/store/domains';
import { carriedValue } from '../kernel/today/carry';
import {
  describePrescription,
  recordParts,
  type MedicationDay,
  type RecordPart,
} from '../modules/medication/records';
import { derive, today as FIELDS } from '../modules/medication/today';
import type { Changed, Undo } from './actions';
import { longDate } from './format';
import type { AppDomains } from './state';
import { LOG } from './strings';

/** A day of the log: the module's fields, and the three texts its report reads. */
export interface LogDay extends MedicationDay {
  [key: string]: unknown;
  win?: string;
  miss?: string;
  notes?: string;
  createdAt?: string;
}

type Days = Readonly<Record<IsoDate, LogDay>>;

/** The four that are carried from day to day. */
export const PRESCRIPTION = ['med', 'dose', 'unit', 'times'] as const;

/**
 * Answers that do not bring the carried prescription into the day with them. A
 * day holding only a night, or only a sentence, is not a day at a dose.
 */
const NOT_ABOUT_THE_DOSE = new Set(['bed', 'wake', 'hours', 'win', 'miss', 'notes']);

/** Keys that are the app's own, not something the person wrote. */
const OWN = new Set(['createdAt', '_derived']);

export const isOn = (state: AppDomains): boolean => state.bench.medicationOn === true;

const daysOf = (state: AppDomains): Days => (state.medication?.days ?? {}) as Days;

export const dayOf = (state: AppDomains, date: IsoDate): LogDay => daysOf(state)[date] ?? {};

export function filled(value: unknown): boolean {
  if (value === undefined || value === null || value === '') return false;
  if (Array.isArray(value)) return value.length > 0;
  return typeof value !== 'object' || Object.values(value).some(filled);
}

/** Whether the person has written anything in a day. */
const written = (day: LogDay): boolean =>
  Object.entries(day).some(([key, value]) => !OWN.has(key) && filled(value));

/** Every day with something written in it, the newest first. */
export function writtenDays(state: AppDomains): IsoDate[] {
  const days = daysOf(state);
  return sortIsoDates(Object.keys(days))
    .filter((date) => written(days[date] ?? {}))
    .reverse();
}

// ---------------------------------------------------------------- carrying

export interface Taken {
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
  for (const id of PRESCRIPTION) {
    const field = FIELDS.find((item) => item.id === id);
    const held = field && carriedValue(field, date, days);
    if (!held) continue;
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

// ---------------------------------------------------------------- writing a day

function withDay(state: AppDomains, date: IsoDate, day: LogDay | undefined): AppDomains {
  const { [date]: _was, ...rest } = daysOf(state);
  const log: MedicationLog = {
    ...state.medication,
    days: day === undefined ? rest : { ...rest, [date]: day },
  };
  return { ...state, medication: log };
}

/**
 * Hours follow from the two times until the person types their own; which it is
 * is kept in `_derived` (ADR-014). A typed figure taken away again goes back to
 * following them.
 */
function withHours(day: LogDay, typed: boolean): LogDay {
  const { _derived: _was, ...rest } = day;
  const automatic = (day['_derived'] as { hours?: string } | undefined)?.hours;
  const own = filled(day.hours) && (typed || day.hours !== automatic);
  if (own) return rest;
  const { hours: _gone, ...bare } = rest;
  const { hours } = derive(bare) as { hours?: string };
  return hours === undefined ? bare : { ...bare, hours, _derived: { hours } };
}

/** The day with these answers in it. An answer taken back leaves no key behind. */
function answered(
  state: AppDomains,
  date: IsoDate,
  change: Readonly<Partial<LogDay>>,
  now: Date,
): LogDay {
  const keys = Object.keys(change);
  const before = dayOf(state, date);
  const day: LogDay = {
    ...(keys.every((key) => NOT_ABOUT_THE_DOSE.has(key)) ? {} : takenOn(state, date).values),
    ...before,
    ...change,
  };
  for (const key of keys) if (!filled(day[key])) delete day[key];
  const next = keys.some((key) => ['bed', 'wake', 'hours'].includes(key))
    ? withHours(day, keys.includes('hours'))
    : day;
  // Set once and never moved: the report tells a day written then from one
  // filled in later by it.
  return { ...next, createdAt: before.createdAt ?? now.toISOString() };
}

/**
 * Takes a change to one day back, key by key, on the day as it is when Undo is
 * pressed, so a sentence typed in the meantime stands. A day the change began
 * goes with it.
 */
function backTo(date: IsoDate, before: LogDay | undefined, after: LogDay): Undo['inverse'] {
  const was = before ?? {};
  const moved = [...new Set([...Object.keys(was), ...Object.keys(after)])].filter(
    (key) => JSON.stringify(was[key]) !== JSON.stringify(after[key]),
  );
  return (state) => {
    const day: LogDay = { ...dayOf(state, date) };
    for (const key of moved) {
      if (key === 'createdAt') continue;
      if (was[key] === undefined) delete day[key];
      else day[key] = was[key];
    }
    return withDay(state, date, before === undefined && !written(day) ? undefined : day);
  };
}

/**
 * An answer on the entry's page, or in the sheet for what is taken: saved as it
 * is made, with six seconds to take it back. `label` is the question. `since` is
 * the state to go back to when several changes are one act: the wheels of a time
 * picker report each stop.
 */
export function answer(
  state: AppDomains,
  date: IsoDate,
  change: Readonly<Partial<LogDay>>,
  label: string,
  now: Date,
  since: AppDomains = state,
): Changed {
  const day = answered(state, date, change, now);
  const before = daysOf(since)[date];
  return {
    state: withDay(state, date, day),
    announce: LOG.saved,
    undo: {
      lines: { line1: LOG.savedLine, line2: label },
      name: LOG.undo(label),
      inverse: backTo(date, before, day),
      about: [],
      log: true,
    },
  };
}

/** Words being typed: kept as they are, with nothing said and nothing to undo. */
export function type(
  state: AppDomains,
  date: IsoDate,
  change: Readonly<Partial<LogDay>>,
  now: Date,
): AppDomains {
  const day = answered(state, date, change, now);
  // A field opened, cleared and left begins no day.
  if (daysOf(state)[date] === undefined && !Object.keys(change).some((key) => filled(day[key]))) {
    return state;
  }
  return withDay(state, date, day);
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

// ---------------------------------------------------------------- the questions, if they apply

/**
 * The questions behind the disclosure row, as they stand together on the page.
 * The night and "What actually happened" are asked together, so an answer to one
 * of their questions keeps them all in view.
 */
export const OPTIONAL = [
  ['onset'],
  ['woreOff'],
  ['rebound'],
  ['appetite'],
  ['heart'],
  ['side'],
  ['bed', 'wake', 'hours'],
  ['win', 'miss', 'notes'],
] as const;

export type OptionalGroup = (typeof OPTIONAL)[number];

/** Which groups are answered, and so stay out, and how many questions are behind the row. */
export function sortOptional(day: LogDay): {
  out: OptionalGroup[];
  behind: OptionalGroup[];
  count: number;
} {
  const has = (group: OptionalGroup) => group.some((id) => filled(day[id]));
  const behind = OPTIONAL.filter((group) => !has(group));
  return {
    out: OPTIONAL.filter(has),
    behind,
    count: behind.reduce((sum, group) => sum + group.length, 0),
  };
}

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
    parts: recordParts(day),
    words: [
      day.win?.trim() ? LOG.better(day.win.trim()) : '',
      day.miss?.trim() ? LOG.fellApart(day.miss.trim()) : '',
      day.notes?.trim() ?? '',
    ].filter((text) => text !== ''),
  };
}

/** Whether a day may be opened: any but one still to come. */
export const mayOpen = (date: IsoDate, today: IsoDate): boolean =>
  compareIsoDates(date, today) <= 0;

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

export function answerBaseline(
  state: AppDomains,
  change: Partial<Baseline>,
  label: string,
): Changed {
  const was = baselineOf(state);
  const back = Object.fromEntries(
    Object.keys(change).map((key) => [key, was[key as keyof Baseline]]),
  ) as Partial<Baseline>;
  return {
    state: setBaseline(state, change),
    announce: LOG.saved,
    undo: {
      lines: { line1: LOG.savedLine, line2: label },
      name: LOG.undo(label),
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
      lines: { line1: LOG.cleared, line2: LOG.clearedNote },
      name: LOG.undo(LOG.clearThis),
      inverse: (now) => withBaseline(now, was),
      about: [],
      log: true,
    },
  };
}

// ---------------------------------------------------------------- on and off

function withOn(state: AppDomains, on: boolean): AppDomains {
  const { medicationOn: _was, ...bench } = state.bench;
  return { ...state, bench: on ? { ...bench, medicationOn: true } : bench } as AppDomains;
}

export const turnOn = (state: AppDomains): AppDomains => withOn(state, true);

/** Off: the log's pages go behind the question again, and everything written stays. */
export function turnOff(state: AppDomains): Changed {
  return {
    state: withOn(state, false),
    announce: `${LOG.turnedOff} ${LOG.stillHere}`,
    undo: {
      lines: { line1: LOG.turnedOff, line2: LOG.stillHere },
      name: LOG.undo(LOG.turnOff),
      inverse: (now) => withOn(now, true),
      about: [],
      log: true,
    },
  };
}

/** Where the words of a question not added yet are kept. */
export const QUESTION_DRAFT = 'log:question';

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
