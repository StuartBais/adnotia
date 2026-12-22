// Sleep's rules (design/lantern/app/medication-sleep.md 3.8): what a night holds
// and how it reads in a line. It is kept in `domains.sleep`. The medication log's
// own night is another record, and neither is ever copied to the other (ADR-044).

import type { IsoDate } from '../kernel/dates';
import { describeNight, type SleepDay } from '../modules/sleep/records';
import type { Changed } from './actions';
import { dayRules, filled, type DayRecord } from './daylog';
import type { AppDomains } from './state';
import { LOG } from './strings';
import { add, remove } from './tools';

export interface Night extends SleepDay, DayRecord {}

export const { dayOf, writtenDays, answer, type } = dayRules<Night>('sleep');

/** The night in one line, its parts apart, and the person's own note. */
export function nightRow(
  state: AppDomains,
  date: IsoDate,
): { parts: { text: string; typed: boolean }[]; note: string } {
  const night = dayOf(state, date);
  const line = describeNight(night);
  return {
    parts: line === '' ? [] : line.split(' · ').map((text) => ({ text, typed: false })),
    note: night.note?.trim() ?? '',
  };
}

/** Which questions stand behind the row, as the page opened: those with no answer. */
export const behind = (night: Night): ('quality' | 'note')[] =>
  (['quality', 'note'] as const).filter((id) => !filled(night[id]));

export function turnOff(state: AppDomains, now: Date): Changed {
  return {
    state: remove(state, 'sleep', now),
    announce: `${LOG.turnedOff} ${LOG.stillHere}`,
    undo: {
      lines: { line1: LOG.turnedOff, line2: LOG.stillHere },
      name: LOG.undo(LOG.turnOff),
      inverse: (later) => add(later, 'sleep'),
      about: [],
    },
  };
}

/** Every night goes. Sleep stays, empty, and there is no Undo. */
export function deleteNights(state: AppDomains): Changed {
  const { sleep: _gone, ...rest } = state;
  return { state: rest as AppDomains, announce: LOG.deleted };
}
