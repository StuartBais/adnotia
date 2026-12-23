// Giving a file to the phone (design/lantern/app/first-run-lock-backup.md section 8;
// answer 142). The phone's share sheet where the browser offers one for this kind of
// file, and a download where it does not. Nothing here sends anything anywhere.

import type { BackupFile, Handed } from '../app/safe';

const TYPE = 'application/json';

/** Files a browser has already asked another tap for. It is asked for once. */
const asked = new WeakSet<BackupFile>();

export async function hand(made: BackupFile): Promise<Handed> {
  const { name, text } = made;
  const file = new File([text], name, { type: TYPE });
  if (typeof navigator.share === 'function' && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return 'handedOver';
    } catch (error) {
      const why = (error as { name?: string } | undefined)?.name;
      if (why === 'AbortError') return 'cancelled';
      // Making the file took longer than the browser lets a tap count for.
      if (why === 'NotAllowedError' && !asked.has(made)) {
        asked.add(made);
        return 'waiting';
      }
    }
  }
  const address = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = address;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  // The download reads the file after the click returns.
  setTimeout(() => URL.revokeObjectURL(address), 1000);
  return 'unknown';
}
