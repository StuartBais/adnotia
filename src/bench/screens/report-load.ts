// The sheets that print are loaded once, when Medication, "To take with you" or a
// parent's "For the appointment" is first opened, and not before: their engine would
// otherwise be a third of what the app loads to open.

import { lazily } from '../lazily';
import type { notesSheet, prepSheet, reportBook } from './report';

const area = lazily<{
  reportBook: typeof reportBook;
  prepSheet: typeof prepSheet;
  notesSheet: typeof notesSheet;
}>(() => import('./report'));

/** The area's code, if it is here. */
export const loadedReport = area.loaded;
/** Brings it. A load that failed is tried again the next time this is asked. */
export const loadReport = area.load;
