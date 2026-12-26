// "For the appointment", under what a parent has noticed (design/lantern/app/family.md,
// phone 13, and ADR-052). It comes with the report's code, which makes it.

import { observationsReport } from '../../app/observations-report';
import type { View } from '../../app/family';
import { FAMILY as F } from '../../app/family-words';
import { FAMILY_NAMES } from '../../app/strings';
import type { RangeChoice } from '../../kernel/reports/types';
import type { Built } from '../frame';
import { h } from '../ui';
import type { DayKit, LogDeps } from './daykit';
import { paperOf } from './paper';

/** One child's sheet, from that child's view. */
export function notesSheet(deps: LogDeps, kit: DayKit) {
  const paper = paperOf(deps, kit, F.copied);
  const report = (view: View, days: RangeChoice) =>
    observationsReport(view.observations, days, deps.now());
  return {
    page(view: View, days: RangeChoice, onDays: () => void): Built {
      const sheet = report(view, days);
      const text = F.ranges.find((range) => range.choice === days)?.text ?? '';
      const which = h(
        'div',
        { class: 'vrow which' },
        h('span', { class: 't-label', 'aria-hidden': 'true', text: F.days }),
        h('button', {
          class: 'pill ash p44',
          type: 'button',
          id: 'p-days',
          'aria-label': `${F.days}: ${text}`,
          text,
          onclick: onDays,
        }),
      );
      if (!sheet.empty) {
        return paper.page('log-paper', deps.from(), F.sheetPaper, sheet, {
          title: FAMILY_NAMES.sheet,
          choice: which,
        });
      }
      const { emptyTitle, emptyBody } = sheet.definition;
      return kit.pageOf(
        'log-sheet',
        kit.header(deps.from()),
        kit.titleOf(FAMILY_NAMES.sheet),
        ...(Object.keys(view.observations?.days ?? {}).length > 0
          ? [which, h('p', { class: 'none', text: F.noneInRange })]
          : [
              h('h2', { class: 'none', text: emptyTitle }),
              h('p', { class: 't-meta soft', text: emptyBody }),
            ]),
      );
    },
    onPaper(view: View | undefined, days: RangeChoice): void {
      const sheet = view && report(view, days);
      paper.hold(sheet, sheet?.definition.title ?? '');
    },
  };
}
