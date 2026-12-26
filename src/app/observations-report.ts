// The page a parent takes to an appointment (ADR-052), made by the report engine from
// what was written about one child and from nothing else.

import { buildReport, type Report } from '../kernel/reports/engine';
import type { RangeChoice } from '../kernel/reports/types';
import type { ModuleManifest } from '../kernel/registry/types';
import { createDocument, type ChildProfile } from '../kernel/store/document';
import { library } from '../modules/family-observations/library';
import { observationsSection } from '../modules/family-observations/reports/observations';
import { strings } from '../modules/family-observations/strings';

const CHILD = 'child';

/** The first build's module as far as its report goes: without its tool. */
const log: ModuleManifest = {
  id: 'family-observations',
  name: strings.name,
  version: 1,
  tier: library.tier,
  audience: 'parent',
  area: 'observations',
  summary: strings.summary,
  dependencies: [],
  contributes: { reports: [observationsSection], library },
  fixtures: { empty: {}, threeDays: {}, thirtyDays: {} },
};

/** The notes come without the child's name or age, so that neither can be on the page. */
export function observationsReport(
  observations: ChildProfile['observations'],
  choice: RangeChoice,
  now: Date,
): Report {
  const document = createDocument({ space: 'family', now });
  document.family.children[CHILD] = {
    nickname: '',
    ageBand: '',
    createdAt: now.toISOString(),
    modules: {},
    ...(observations === undefined ? {} : { observations }),
  };
  return buildReport({
    report: 'observations',
    document,
    profileId: CHILD,
    modules: [log],
    choice,
    now,
  });
}
