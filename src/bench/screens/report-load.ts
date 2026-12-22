// The clinician's sheet is loaded once, when Medication is first opened,
// and not before: its engine would otherwise be a third of what the app
// loads to open.

import type { reportBook } from './report';

type ReportArea = { reportBook: typeof reportBook };

let area: ReportArea | undefined;
let coming: Promise<ReportArea> | undefined;

/** The area's code, if it is here. */
export const loadedReport = (): ReportArea | undefined => area;

/** Brings it. A load that failed is tried again the next time this is asked. */
export function loadReport(): Promise<ReportArea> {
  coming ??= import('./report').then(
    (module) => (area = module),
    (reason: unknown) => {
      coming = undefined;
      throw reason;
    },
  );
  return coming;
}
