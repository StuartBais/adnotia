// The tools' pages and Learn's are asked for once the app has opened, so that it
// opens as fast for somebody who wants none of them.

import { lazily } from '../lazily';
import type { logBooks } from './logs';

const area = lazily<{ logBooks: typeof logBooks }>(() => import('./logs'));

export const loadedLogs = area.loaded;
export const loadLogs = area.load;
