// The sleep module.
//
// Split out from the medication log by the contract exercise: people who do not
// take medication have every reason to track sleep. Its nights are for the person
// alone. The clinician's report has the medication log's own (ADR-044, decision 4).
// See docs/01-module-contract.md "Worked example".

import type { ModuleManifest } from '../../kernel/index';
import { fixtures } from './fixtures/index';
import { library } from './library';
import { renderRecords } from './records';
import { strings } from './strings';
import { derive, today } from './today';

const manifest: ModuleManifest = {
  id: 'sleep',
  name: strings.name,
  version: 1,
  tier: 'B',
  audience: 'adult',
  area: 'body',
  summary: strings.summary,

  eligibility: {
    question: strings.eligibility,
    enableIf: 'yes',
    note: strings.eligibilityNote,
  },

  dependencies: [],

  contributes: {
    today,
    records: { render: renderRecords as (container: HTMLElement, context: unknown) => void },
    library,
  },

  derive,
  fixtures,
};

export default manifest;
