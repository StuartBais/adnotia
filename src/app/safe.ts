// The passcode and the backups, as the screens ask for them (ADR-060;
// design/lantern/app/first-run-lock-backup.md 5 to 9 and 11). What does the work is
// given to the app where it starts: src/bench/boot.ts for the prototype.

import { addDays, compareIsoDates, type IsoDate } from '../kernel/dates';
import type { RestoreCounts } from '../kernel/backup/merge';
import type { ForChild } from './for-child';
import type { AppDomains } from './state';

/** When it locks by itself (answer 137): after five minutes away unless chosen otherwise. */
export type LockRule = 'away' | 'leave' | 'asked';
export const LOCK_RULES: readonly LockRule[] = ['away', 'leave', 'asked'];
const AWAY_MS = 5 * 60_000;

/** Whether coming back now is coming back to a lock. `since` is when the app was left. */
export function lockDue(rule: LockRule | undefined, since: Date | undefined, now: Date): boolean {
  if (since === undefined || rule === 'asked') return false;
  return rule === 'leave' || now.getTime() - since.getTime() >= AWAY_MS;
}

export interface BackupFile {
  name: string;
  text: string;
}

/** What came of giving the file over. `waiting` is a browser that wants another tap first. */
export type Handed = 'handedOver' | 'cancelled' | 'unknown' | 'waiting';

export type Restored =
  | { kind: 'restored'; counts: RestoreCounts }
  | { kind: 'wrong' | 'notBackup' | 'unreadable' | 'needsPassphrase' | 'notSaved' };

export interface Safe {
  /** Whether a passcode can be set here, and if not, why. */
  able: 'yes' | 'keepsNothing' | 'cannotEncrypt';
  on(): boolean;
  /** Each of these changes nothing at all unless it says it did. */
  set(passcode: string): Promise<'done' | 'failed'>;
  change(current: string, next: string): Promise<'done' | 'wrong' | 'failed'>;
  remove(current: string): Promise<'done' | 'wrong' | 'failed'>;
  /** Locks now. False when what is here could not be saved first, so it is still open. */
  lock(): Promise<boolean>;
  /**
   * Seals everything and puts what a child is handed in its place, until the passcode is
   * typed. Only once it is all saved, and the app opens again where it was. `ready` is
   * asked for the child's things at the last moment, and until then nothing has changed; it
   * answers with nothing where it is not wanted any more. `notSaved` and `notLoaded` have
   * left the app open. `gone` is where it was not wanted, or the app that asked has locked
   * or closed since, and nothing of its may be written.
   */
  handOver(ready: () => ForChild | undefined): Promise<'done' | 'notSaved' | 'notLoaded' | 'gone'>;
  /** The page that hands it over is open, so what that needs is fetched before it is pressed. */
  readyToHand(): void;
  lastBackup(): IsoDate | undefined;
  /** The day the line about backups was put away, if it was. */
  putAway(): IsoDate | undefined;
  /** "Not now": the line waits a fortnight. */
  notNow(): void;
  /** Makes the file, or says what is wrong with the passphrase. Throws if it cannot. */
  backup(passphrase: string): Promise<BackupFile | { problem: string }>;
  /** Gives it to the phone, and moves the date unless it was cancelled. */
  hand(file: BackupFile): Promise<Handed>;
  restore(text: string, passphrase: string): Promise<Restored>;
  /**
   * The phone's own file picker is about to be asked for. It may hide the page, and
   * that is not the person leaving. False once it has answered: where it never hid the
   * page, the next time the app is left is leaving.
   */
  outside(there: boolean): void;
  /** Whether the first version of the app has records of its own here, apart from these. */
  first(): boolean;
  /** Whether anything here is about a child, which a backup then holds as well. */
  aboutChild(): boolean;
  /** Everything goes, the passcode with it. True once it has. */
  clear(): Promise<boolean>;
}

/** The fortnight in docs/03-scope.md, and the least worth saying it about. */
const WAIT_DAYS = 14;
const LEAST = 5;

const daysOf = (log: unknown): number =>
  Object.keys((log as { days?: Record<string, unknown> } | undefined)?.days ?? {}).length;

/** How much there is to lose: things written down, and days with something in them. */
function heldIn(state: AppDomains): number {
  const children = Object.values(state.children ?? {}).map(
    (child) => 1 + daysOf(child.observations) + (child.routines?.routines.length ?? 0),
  );
  const logs = ['medication', 'sleep', 'exercise', 'mindfulness', 'preparation', 'timer'];
  return (
    state.tasks.length +
    state.routines.routines.length +
    (state.plans?.length ?? 0) +
    [...children, ...logs.map((id) => daysOf(state[id]))].reduce((sum, n) => sum + n, 0)
  );
}

/**
 * The one line about backups, on Me only (answer 135): not while there is little to
 * lose, nor within a fortnight of the last backup or of putting the line away.
 */
export function backupLineDue(state: AppDomains, safe: Safe, today: IsoDate): boolean {
  const waited = (since: IsoDate | undefined): boolean =>
    since === undefined || compareIsoDates(addDays(since, WAIT_DAYS), today) <= 0;
  return heldIn(state) >= LEAST && waited(safe.lastBackup()) && waited(safe.putAway());
}
