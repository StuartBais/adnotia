// What the passcode and the backups are made of, in a file of its own that is asked for
// when it is wanted (keys-load.ts). All of it is the kernel's: this only says what came
// of each in the words the app uses (src/app/safe.ts).

import { restored } from '../app/restore';
import { held } from '../app/held';
import type { BackupFile, Restored } from '../app/safe';
import { backupIsEncrypted, exportBackup, restoreBackup } from '../kernel/backup';
import {
  WrongKeyError,
  backupPassphraseProblem,
  createPasscodeCodec,
  sealParameters,
} from '../kernel/crypto';
import { migrateDocument, type AdnotiaDocument, type DocumentCodec } from '../kernel/store';

export { hand } from './hand';
export { lockScreen, type LockScreen } from './screens/lock';

/** What a passcode opens, brought up to the current schema on the way in. */
function codecOf(codec: DocumentCodec): DocumentCodec {
  return {
    encode: (document) => codec.encode(document),
    decode: async (raw) => migrateDocument(await codec.decode(raw)),
  };
}

/** The codec that opens what is stored, or nothing where the passcode is not the one. */
export async function openWith(passcode: string, raw: string): Promise<DocumentCodec | undefined> {
  const codec = codecOf(await createPasscodeCodec(passcode, sealParameters(raw) ?? {}));
  try {
    await codec.decode(raw);
    return codec;
  } catch (error) {
    if (error instanceof WrongKeyError) return undefined;
    throw error;
  }
}

/** A codec with a salt of its own. `iterations` is lowered in tests only. */
export const sealWith = async (passcode: string, iterations?: number): Promise<DocumentCodec> =>
  codecOf(await createPasscodeCodec(passcode, iterations === undefined ? {} : { iterations }));

export async function makeBackup(
  document: AdnotiaDocument,
  passphrase: string,
  now: Date,
  iterations?: number,
): Promise<BackupFile | { problem: string }> {
  const problem = backupPassphraseProblem(passphrase);
  if (problem !== undefined) return { problem };
  const made = await exportBackup(document, {
    passphrase,
    now,
    ...(iterations === undefined ? {} : { iterations }),
  });
  return { name: made.filename, text: made.content };
}

/**
 * The document with the file merged into it, or why there is none. `current` is read
 * once the file is open, which takes a moment.
 */
export async function readBackup(
  current: () => Readonly<AdnotiaDocument>,
  text: string,
  passphrase: string,
  now: Date,
): Promise<{ said: Restored; document?: AdnotiaDocument }> {
  const encrypted = backupIsEncrypted(text);
  if (encrypted && passphrase === '') return { said: { kind: 'needsPassphrase' } };
  try {
    const { document, file, counts } = await restoreBackup(current, text, { passphrase, now });
    return {
      said: { kind: 'restored', counts },
      document: restored(held(current()), document, file, now),
    };
  } catch (error) {
    // The passphrase is only in question where it is what did not open the file.
    if (error instanceof WrongKeyError) return { said: { kind: 'wrong' } };
    return { said: { kind: encrypted ? 'unreadable' : 'notBackup' } };
  }
}
