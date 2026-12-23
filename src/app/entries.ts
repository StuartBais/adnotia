// What a tool writes down by the day when a day can hold several: the Focus timer's
// stretches, practices, movement, and examples for an assessment. Pure, as
// actions.ts is. Nothing here counts anything, or knows which days have nothing.

import type { IsoDate } from '../kernel/dates';
import type { DayLog } from '../kernel/store/domains';
import type { Changed } from './actions';
import type { AppDomains } from './state';
import { LOG } from './strings';
import { KIT } from './tool-words';

/** Which list each keeps in its day: the first build's own names. */
const LIST = {
  timer: 'stretches',
  mindfulness: 'sessions',
  exercise: 'moved',
  preparation: 'entries',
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

function withEntries(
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

/** One entry taken away, with six seconds to put it back where it was. */
export function removeEntry(
  state: AppDomains,
  tool: EntryTool,
  date: IsoDate,
  id: string,
  what: string,
): Changed {
  const before = entriesOn(state, tool, date);
  const at = before.findIndex((entry) => entry.id === id);
  const gone = before[at];
  if (gone === undefined) return { state };
  const made = state[tool]?.days?.[date]?.['createdAt'];
  return {
    state: dropEntry(state, tool, date, id),
    announce: `${KIT.removed}.`,
    undo: {
      lines: { line1: KIT.removed, line2: what },
      name: LOG.undo(KIT.removeWhat(what)),
      inverse(now) {
        const held = [...entriesOn(now, tool, date)];
        if (held.some((entry) => entry.id === id)) return now;
        held.splice(at, 0, gone);
        return withEntries(now, tool, date, held, typeof made === 'string' ? made : undefined);
      },
      about: [],
    },
  };
}
