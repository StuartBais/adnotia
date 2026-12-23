// "To take with you", under Preparing for an assessment (ADR-058). It comes with the
// report's code, which makes it.

import { preparationReport } from '../../app/prep-report';
import { PREP } from '../../app/tool-words';
import type { Built } from '../frame';
import { h } from '../ui';
import type { DayKit, LogDeps } from './daykit';
import { paperOf } from './paper';

export function prepSheet(deps: LogDeps, kit: DayKit) {
  const paper = paperOf(deps, kit);
  const report = () => preparationReport(deps.read(), deps.now());
  return {
    page(): Built {
      const sheet = report();
      if (!sheet.empty) return paper.page('log-paper', deps.from(), PREP.sheet, sheet);
      return kit.pageOf(
        'log-sheet',
        kit.header(deps.from()),
        kit.titleOf(PREP.sheet),
        h('h2', { class: 'none', text: sheet.definition.emptyTitle }),
        h('p', { class: 't-meta soft', text: sheet.definition.emptyBody }),
      );
    },
    onPaper(open: boolean): void {
      const sheet = open ? report() : undefined;
      paper.hold(sheet, sheet?.definition.title ?? '');
    },
  };
}
