// What a tool writes down by the day when a day can hold several: the Focus timer's
// stretches, practices, movement, examples for an assessment, and what a parent has
// noticed about one child (family.ts puts that child's log on the state). Pure, as
// actions.ts is. Nothing here counts anything, or knows which days have nothing.

import type { IsoDate } from '../kernel/dates';
import type { DayLog } from '../kernel/store/domains';
import type { AppDomains } from './state';

/** Which list each keeps in its day: the first build's own names. */
const LIST = {
  timer: 'stretches',
  mindfulness: 'sessions',
  exercise: 'moved',
  preparation: 'entries',
  observations: 'entries',
} as const;

export type EntryTool = keyof typeof LIST;

export interface Entry {
  id: string;
}

const isEntry = (value: unknown): value is Entry =>
  typeof value === 'object' && value !== null && typeof (value as Entry).id === 'string';

/** A day's entries, in the order they were made. One that cannot be read is passed over. */
export function entriesOn<E extends Entry>(
  state: AppDomains,
  tool: EntryTool,
  date: IsoDate,
): readonly E[] {
  const held = state[tool]?.days?.[date]?.[LIST[tool]];
  return Array.isArray(held) ? (held.filter(isEntry) as unknown as E[]) : [];
}

/** Every entry with its day, the newest day first. */
export const allEntries = <E extends Entry>(
  state: AppDomains,
  tool: EntryTool,
): (E & { date: IsoDate })[] =>
  Object.keys(state[tool]?.days ?? {})
    .sort()
    .reverse()
    .flatMap((date) =>
      entriesOn<E>(state, tool, date as IsoDate).map((entry) => ({
        ...entry,
        date: date as IsoDate,
      })),
    );

export function withEntries(
  state: AppDomains,
  tool: EntryTool,
  date: IsoDate,
  entries: readonly Entry[],
  made?: string,
): AppDomains {
  const log: DayLog = state[tool] ?? {};
  const { [date]: day, ...others } = log.days ?? {};
  const { [LIST[tool]]: _was, ...rest } = day ?? {};
  // A day goes with the last thing in it, and stays for anything else it holds.
  // When it was first written is set once, and never changed.
  const own = made === undefined ? rest : { createdAt: made, ...rest };
  const next = entries.length === 0 ? rest : { ...own, [LIST[tool]]: entries };
  const days = Object.keys(next).every((key) => key === 'createdAt')
    ? others
    : { ...others, [date]: next };
  return { ...state, [tool]: { ...log, days } };
}

/** Written at the end of its day, `made` being the moment it was. */
export const putEntry = <E extends Entry>(
  state: AppDomains,
  tool: EntryTool,
  date: IsoDate,
  entry: E,
  made: Date,
): AppDomains =>
  withEntries(state, tool, date, [...entriesOn(state, tool, date), entry], made.toISOString());

export const dropEntry = (
  state: AppDomains,
  tool: EntryTool,
  date: IsoDate,
  id: string,
): AppDomains =>
  withEntries(
    state,
    tool,
    date,
    entriesOn(state, tool, date).filter((entry) => entry.id !== id),
  );

/**
 * An entry taken back, as though it had not been made. `before` is the state it was made
 * in: the first thing ever written in a tool leaves nothing of the tool behind.
 */
export function unwrite(
  state: AppDomains,
  before: AppDomains,
  tool: EntryTool,
  date: IsoDate,
  id: string,
): AppDomains {
  const next = dropEntry(state, tool, date, id);
  const left = next[tool] ?? {};
  const more = Object.keys(left).length > 1 || Object.keys(left.days ?? {}).length > 0;
  if (before[tool] !== undefined || more) return next;
  const { [tool]: _gone, ...rest } = next;
  return rest as AppDomains;
}
