// Sleep's rules (design/lantern/app/medication-sleep.md 3.8): what a night holds
// and how it reads in a line. It is kept in `domains.sleep`. The medication log's
// own night is another record, and neither is ever copied to the other (ADR-044).

import { formatDuration, spanMinutes, type IsoDate } from '../kernel/dates';
import { describeNight, type SleepDay } from '../modules/sleep/records';
import type { Changed } from './actions';
import { dayRules, filled, nightNotes, type DayRecord } from './daylog';
import type { AppDomains } from './state';
import { LOG } from './log-words';
import { use } from './tools';

export interface Night extends SleepDay, DayRecord {}

const rules = dayRules<Night>('sleep');
export const { dayOf, writtenDays } = rules;

/** An answer, which also puts Sleep on Home (ADR-058). */
export const answer: typeof rules.answer = (...given) => {
  const changed = rules.answer(...given);
  return { ...changed, state: use(changed.state, 'sleep') };
};

/** Words being typed. A night they begin puts Sleep on Home too. */
export const type: typeof rules.type = (state, ...given) => {
  const next = rules.type(state, ...given);
  return next === state ? state : use(next, 'sleep');
};

/** The time between the two of a night, or an empty string while one is missing. */
export const between = (night: { bed?: string; wake?: string }): string =>
  formatDuration(spanMinutes(night.bed, night.wake));

/** The night in one line, its parts apart, and the person's own note. */
export function nightRow(
  state: AppDomains,
  date: IsoDate,
): { parts: { text: string; typed: boolean }[]; note: string } {
  const night = dayOf(state, date);
  const { bed = '', wake = '', latency = '', quality = [] } = night;
  return {
    parts: [
      ...describeNight({ bed, wake }).split(' · '),
      ...nightNotes(night),
      ...describeNight({ latency, quality }).split(' · '),
    ]
      .filter((text) => text !== '')
      .map((text) => ({ text, typed: false })),
    note: night.note?.trim() ?? '',
  };
}

/** Whether anything is said of how the night went, beyond its times. */
export const saidHow = (night: Night): boolean => filled(night.quality) || filled(night.note);

/** Every night goes. Sleep stays, empty, and there is no Undo. */
export function deleteNights(state: AppDomains): Changed {
  const { sleep: _gone, ...rest } = state;
  return { state: rest as AppDomains, announce: LOG.deleted };
}
