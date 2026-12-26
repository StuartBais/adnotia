// The screens a child is handed come in a file of their own, when a phone is first handed
// over, or when it was handed over and has been opened again since.

import { lazily } from '../lazily';

const area = lazily<typeof import('./handed')>(() => import('./handed'));

export const loadHanded = area.load;
