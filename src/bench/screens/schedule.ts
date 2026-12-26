// A child's schedule, for the fridge or the bedroom door (ADR-052, decision 2). It
// carries the nickname, each routine's name and its steps, all in the parent's words:
// no letterhead, no date, no times, nothing to tick, and not one word of the app's.

import { FAMILY as F } from '../../app/family-words';
import { REPORT } from '../../app/report-strings';
import { FAMILY_NAMES } from '../../app/strings';
import type { Routine } from '../../domains/routines';
import type { Built } from '../frame';
import { h } from '../ui';
import type { DayKit } from './daykit';
import css from './schedule.css?inline';

export interface Schedule {
  nickname: string;
  routines: readonly Routine[];
}

/** One with no steps yet would print as a name over nothing. */
const written = ({ nickname, routines }: Schedule): HTMLElement[] => [
  h('h2', { text: nickname }),
  ...routines
    .filter((routine) => routine.steps.length > 0)
    .map((routine) =>
      h(
        'section',
        {},
        h('h3', { text: routine.title }),
        h('ul', {}, ...routine.steps.map((step) => h('li', { text: step.title }))),
      ),
    ),
];

export function scheduleOf(kit: DayKit) {
  let printed: { el: HTMLElement; html: string; title: string } | undefined;

  return {
    page: (back: string, schedule: Schedule): Built =>
      kit.pageOf(
        'family-schedule',
        kit.header(back),
        kit.titleOf(FAMILY_NAMES.schedule),
        h(
          'div',
          { class: 'acts' },
          h('button', {
            class: 'pill white',
            type: 'button',
            id: 's-print',
            text: REPORT.print,
            onclick: () => globalThis.print(),
          }),
        ),
        h(
          'article',
          { class: 'plain', 'aria-label': F.schedulePaper(schedule.nickname) },
          ...written(schedule),
        ),
      ),

    /** What prints stands outside the app, only while its page is open, with its own page rule. */
    onPaper(schedule: Schedule | undefined): void {
      const parts = schedule ? written(schedule) : [];
      const html = parts.map((part) => part.outerHTML).join('');
      if (html === (printed?.html ?? '')) return;
      if (printed) {
        printed.el.remove();
        document.title = printed.title;
        printed = undefined;
      }
      // A name over nothing is not a schedule.
      if (schedule === undefined || parts.length < 2) return;
      const el = h('div', { class: 'print-plain' }, h('style', { text: css }), ...parts);
      printed = { el, html, title: document.title };
      document.title = schedule.nickname;
      document.body.append(el);
    },
  };
}
