// Family's pages are asked for when Family is first opened, and not before: most people
// who open the app look after no child.

import { lazily } from '../lazily';
import type { familyBook } from './family';

const area = lazily<{ familyBook: typeof familyBook }>(() => import('./family'));

export const loadedFamily = area.loaded;
export const loadFamily = area.load;
