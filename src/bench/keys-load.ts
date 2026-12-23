// The encryption, the backup file and the lock's own screen are asked for when they are
// wanted: by a copy that is locked as it opens, and by Settings (ADR-060).

import { lazily } from './lazily';

const area = lazily<typeof import('./keys')>(() => import('./keys'));

export const loadKeys = area.load;
