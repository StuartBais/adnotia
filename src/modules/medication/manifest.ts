// The medication log.
//
// The first module and the test of the contract: if the contract cannot express
// something this already does, the contract is wrong, not the log.
// See docs/01-module-contract.md "Worked example".

import type { ModuleManifest } from '../../kernel/index';
import { fixtures } from './fixtures/index';
import { library } from './library';
import { renderRecords } from './records';
import { columns } from './reports/columns';
import { medicationMirror } from './reports/mirror';
import { doseOverTimeSection, medicationTimeline } from './reports/doses';
import { levelsSection } from './reports/levels';
import { sideEffectsSection } from './reports/sideEffects';
import { sleepSection } from './reports/sleep';
import { standingSection } from './reports/standing';
import { strings } from './strings';
import { derive, today } from './today';

const manifest: ModuleManifest = {
  id: 'medication',
  name: strings.name,
  version: 1,
  tier: 'A',
  audience: 'adult',
  area: 'body',
  summary: strings.summary,

  eligibility: {
    question: strings.eligibility,
    enableIf: 'yes',
    note: strings.eligibilityNote,
  },

  // It reads nothing but itself, and nothing reads it (ADR-043, decision 7). The
  // nights on its report are the log's own (ADR-044, decision 4).
  dependencies: [],

  contributes: {
    today,
    records: { render: renderRecords as (container: HTMLElement, context: unknown) => void },
    reports: [
      standingSection,
      doseOverTimeSection,
      levelsSection,
      sleepSection,
      sideEffectsSection,
    ],
    timeline: medicationTimeline,
    columns,
    mirror: medicationMirror,
    library,
  },

  derive,
  fixtures,
};

export default manifest;
