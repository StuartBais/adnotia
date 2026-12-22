// Sleep and Medication are loaded when one of them is chosen or about to be, and
// not before: the app opens for somebody who has neither.

import { lazily } from '../lazily';
import type { logBooks } from './logs';

const area = lazily<{ logBooks: typeof logBooks }>(() => import('./logs'));

export const loadedLogs = area.loaded;
export const loadLogs = area.load;
