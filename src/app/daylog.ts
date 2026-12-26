// The rules every tool that keeps a day shares: what a day holds, which days have
// anything in them, and what an answer changes. Pure, as actions.ts is. Each tool
// says which domain is its own, and reads and writes no other.

import { hoursBetween, sortIsoDates, compareIsoDates, type IsoDate } from '../kernel/dates';
import type { DayLog } from '../kernel/store/domains';
import type { Changed, Undo } from './actions';
import type { AppDomains } from './state';
import { LOG } from './log-words';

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

const NIGHT = ['bed', 'wake', 'hours'];

export interface DayRules<D extends DayRecord> {
  dayOf: (state: AppDomains, date: IsoDate) => D;
  /** Every day with something written in it, the newest first. */
  writtenDays: (state: AppDomains) => IsoDate[];
  answer: (
    state: AppDomains,
    date: IsoDate,
    change: Readonly<Partial<D>>,
    label: string,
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
     * An answer, saved as it is made, with six seconds to take it back. `label` is
     * the question. `since` is the state to go back to when several changes are one
     * act: the wheels of a time picker report each stop.
     */
    answer(state, date, change, label, now, since = state) {
      const day = answered(state, date, change, now);
      return {
        state: withDay(state, date, day),
        announce: LOG.saved,
        undo: {
          lines: { line1: LOG.savedLine, line2: label },
          name: LOG.undo(label),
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
