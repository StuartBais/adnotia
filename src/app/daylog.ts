// The rules every tool that keeps a day shares: what a day holds, which days have
// anything in them, and what an answer changes. Pure, as actions.ts is. Each tool
// says which domain is its own, and reads and writes no other.

import {
  compareIsoDates,
  formatClockTime,
  formatDuration,
  hoursBetween,
  isClockTime,
  parseIsoDate,
  previousDay,
  sortIsoDates,
  type IsoDate,
} from '../kernel/dates';
import type { DayLog } from '../kernel/store/domains';
import type { Changed, Undo } from './actions';
import type { AppDomains } from './state';
import { LOG, SLEEP } from './log-words';

/** A day: whatever its tool asks about, and when it was begun. */
export interface DayRecord {
  [key: string]: unknown;
  createdAt?: string;
}

/** Keys that are the app's own, not something the person wrote. */
const OWN = new Set(['createdAt', '_derived']);

export function filled(value: unknown): boolean {
  if (value === undefined || value === null || value === '') return false;
  if (Array.isArray(value)) return value.length > 0;
  return typeof value !== 'object' || Object.values(value).some(filled);
}

/** Whether a day may be opened: any but one still to come. */
export const mayOpen = (date: IsoDate, today: IsoDate): boolean =>
  compareIsoDates(date, today) <= 0;

const weekday = (date: IsoDate): string =>
  parseIsoDate(date).toLocaleDateString('en-GB', { weekday: 'long' });

/** "Sunday night into Monday": the night that ended on this day. */
export const nightName = (date: IsoDate): string =>
  SLEEP.night(weekday(previousDay(date)), weekday(date));

/**
 * Hours follow from the two times until the person types their own; which it is
 * is kept in `_derived` (ADR-014). A typed figure taken away again goes back to
 * following them.
 */
function withHours(day: DayRecord, typed: boolean): DayRecord {
  const { _derived: _was, ...rest } = day;
  const automatic = (day['_derived'] as { hours?: string } | undefined)?.hours;
  if (filled(day['hours']) && (typed || day['hours'] !== automatic)) return rest;
  const { hours: _gone, ...bare } = rest;
  const text = (key: string) => (typeof bare[key] === 'string' ? bare[key] : '');
  const hours = hoursBetween(text('bed'), text('wake'));
  return hours === '' ? bare : { ...bare, hours, _derived: { hours } };
}

/** The hours the person gave, or nothing where they only follow from the two times. */
export const typedHours = (day: DayRecord): string =>
  filled(day['hours']) &&
  day['hours'] !== (day['_derived'] as { hours?: string } | undefined)?.hours
    ? String(day['hours'])
    : '';

/**
 * What a night's two times do not say between them: the one that is there while the
 * other is missing, and the hours asleep where the person gave them. Hours that were
 * worked out are left off, being the time between the two again, rounded.
 */
export function nightNotes(day: DayRecord): string[] {
  const { bed, wake } = day;
  const notes: string[] = [];
  if (isClockTime(bed) && !isClockTime(wake)) notes.push(LOG.answers.bed(formatClockTime(bed)));
  if (isClockTime(wake) && !isClockTime(bed)) notes.push(LOG.answers.wake(formatClockTime(wake)));
  const given = typedHours(day);
  if (given !== '') {
    const minutes = Math.round(Number(given) * 60);
    notes.push(LOG.asleep(Number.isFinite(minutes) ? formatDuration(minutes) : `${given}h`));
  }
  return notes;
}

const NIGHT = ['bed', 'wake', 'hours'];

/** What was answered, or what was tapped away, in words. */
export type Said = string | { gone: string };

/** The notice for an answer: its two lines, and the name of its Undo. */
export function noticeOf(said: Said): { lines: Undo['lines']; name: string } {
  const answer = typeof said === 'string' ? said : said.gone;
  return {
    lines: { line1: typeof said === 'string' ? LOG.savedLine : LOG.takenBack, line2: answer },
    name: LOG.undo(answer),
  };
}

export interface DayRules<D extends DayRecord> {
  dayOf: (state: AppDomains, date: IsoDate) => D;
  /** Every day with something written in it, the newest first. */
  writtenDays: (state: AppDomains) => IsoDate[];
  answer: (
    state: AppDomains,
    date: IsoDate,
    change: Readonly<Partial<D>>,
    said: Said,
    now: Date,
    since?: AppDomains,
  ) => Changed;
  type: (state: AppDomains, date: IsoDate, change: Readonly<Partial<D>>, now: Date) => AppDomains;
}

/**
 * The rules over one tool's own domain. `brings` is what a day takes with it when
 * these questions are answered, which only the medication log's does.
 */
export function dayRules<D extends DayRecord>(
  domain: 'medication' | 'sleep',
  brings: (state: AppDomains, date: IsoDate, keys: readonly string[]) => Partial<D> = () => ({}),
): DayRules<D> {
  const daysOf = (state: AppDomains) => (state[domain]?.days ?? {}) as Readonly<Record<string, D>>;
  const dayOf = (state: AppDomains, date: IsoDate): D => daysOf(state)[date] ?? ({} as D);

  /** Whether the person has written anything in a day. */
  const written = (day: DayRecord): boolean =>
    Object.entries(day).some(([key, value]) => !OWN.has(key) && filled(value));

  function withDay(state: AppDomains, date: IsoDate, day: D | undefined): AppDomains {
    const { [date]: _was, ...rest } = daysOf(state);
    const log: DayLog = {
      ...state[domain],
      days: day === undefined ? rest : { ...rest, [date]: day },
    };
    return { ...state, [domain]: log };
  }

  /** The day with these answers in it. An answer taken back leaves no key behind. */
  function answered(state: AppDomains, date: IsoDate, change: Readonly<Partial<D>>, now: Date): D {
    const keys = Object.keys(change);
    const before = dayOf(state, date);
    const day: DayRecord = { ...brings(state, date, keys), ...before, ...change };
    for (const key of keys) if (!filled(day[key])) delete day[key];
    const next = keys.some((key) => NIGHT.includes(key))
      ? withHours(day, keys.includes('hours'))
      : day;
    // Set once and never moved: the report tells a day written then from one
    // filled in later by it.
    return { ...next, createdAt: before.createdAt ?? now.toISOString() } as D;
  }

  /**
   * Takes a change to one day back, key by key, on the day as it is when Undo is
   * pressed, so a sentence typed in the meantime stands. A day the change began
   * goes with it.
   */
  function backTo(date: IsoDate, before: D | undefined, after: D): Undo['inverse'] {
    const was: DayRecord = before ?? {};
    const moved = [...new Set([...Object.keys(was), ...Object.keys(after)])].filter(
      (key) => JSON.stringify(was[key]) !== JSON.stringify(after[key]),
    );
    return (state) => {
      const day: DayRecord = { ...dayOf(state, date) };
      for (const key of moved) {
        if (key === 'createdAt') continue;
        if (was[key] === undefined) delete day[key];
        else day[key] = was[key];
      }
      return withDay(state, date, before === undefined && !written(day) ? undefined : (day as D));
    };
  }

  return {
    dayOf,
    writtenDays: (state) =>
      sortIsoDates(Object.keys(daysOf(state)))
        .filter((date) => written(dayOf(state, date)))
        .reverse(),

    /**
     * An answer, saved as it is made, with six seconds to take it back. `said` is the
     * answer in words, for the notice. `since` is the state to go back to when several changes are one
     * act: the wheels of a time picker report each stop.
     */
    answer(state, date, change, said, now, since = state) {
      const day = answered(state, date, change, now);
      return {
        state: withDay(state, date, day),
        announce: LOG.saved,
        undo: {
          ...noticeOf(said),
          inverse: backTo(date, daysOf(since)[date], day),
          about: [],
          log: true,
        },
      };
    },

    /** Words being typed: kept as they are, with nothing said and nothing to undo. */
    type(state, date, change, now) {
      const day = answered(state, date, change, now);
      // A field opened, cleared and left begins no day.
      if (daysOf(state)[date] === undefined && !Object.keys(change).some((key) => filled(day[key])))
        return state;
      return withDay(state, date, day);
    },
  };
}
