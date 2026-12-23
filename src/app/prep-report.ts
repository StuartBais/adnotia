// The page to take to a first appointment (ADR-024), made by the report engine from
// what was written in Preparing for an assessment and from nothing else. The words
// and the layout are the first build's.

import type { IsoDate } from '../kernel/dates';
import { buildReport, type Report } from '../kernel/reports/engine';
import type { ModuleManifest } from '../kernel/registry/types';
import { createDocument } from '../kernel/store/document';
import { library } from '../modules/preparation/library';
import { childhoodSection, entriesSection } from '../modules/preparation/reports/preparation';
import { strings } from '../modules/preparation/strings';
import type { AppDomains } from './state';

/** The first build's module as far as its report goes: without the tools, which are its own. */
const notebook: ModuleManifest = {
  id: 'preparation',
  name: strings.name,
  version: 1,
  tier: library.tier,
  audience: 'adult',
  area: 'assessment',
  summary: strings.summary,
  dependencies: [],
  contributes: { reports: [entriesSection, childhoodSection], library },
  fixtures: { empty: {}, threeDays: {}, thirtyDays: {} },
};

export function preparationReport(state: AppDomains, now: Date): Report {
  const document = createDocument({ now });
  document.domains = {
    ...document.domains,
    ...(state.preparation === undefined ? {} : { preparation: state.preparation }),
  };
  // The sheet says how many days were written at the time, from when each was.
  for (const [date, day] of Object.entries(state.preparation?.days ?? {})) {
    const { createdAt } = day;
    if (typeof createdAt === 'string') document.kernel.days[date as IsoDate] = { createdAt };
  }
  return buildReport({ report: 'preparation', document, modules: [notebook], choice: 'all', now });
}
