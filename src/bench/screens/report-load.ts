// The clinician's sheet is loaded once, when Medication is first opened,
// and not before: its engine would otherwise be a third of what the app
// loads to open.

import { lazily } from '../lazily';
import type { reportBook } from './report';

const area = lazily<{ reportBook: typeof reportBook }>(() => import('./report'));

/** The area's code, if it is here. */
export const loadedReport = area.loaded;
/** Brings it. A load that failed is tried again the next time this is asked. */
export const loadReport = area.load;
