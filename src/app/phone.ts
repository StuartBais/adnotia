// What the app asks of the phone, and nothing else.
//
// Every route to a phone app needs these same things (BUILD-PLAN.md section 10,
// step 10). A wrapped web app fills them in with small plugins; a native one
// reads them as the list of what to build. The app's own code asks only through
// this file, so it can be tested against fakes (tests/harness/phone.ts) and so
// everything that leaves the app's hands can be read in one place.
//
// Nothing here can reach the network, and nothing may be added that does.
// Nothing uses these yet: they wait on the build route.

import type { Alert } from '../domains/options/reminders';
import type { StorageAdapter } from '../kernel/store/adapters';

/**
 * A key kept in the phone's own secure store and released by its own unlock
 * (answer 136). Only ever the derived key, never the passcode.
 */
export interface KeyStore {
  /** What the phone can unlock with now, in the phone's own word for it. */
  unlocksWith(): Promise<string | undefined>;
  keep(key: Uint8Array): Promise<void>;
  /** Asks the phone's unlock first. Undefined when refused, cancelled or changed. */
  release(reason: string): Promise<Uint8Array | undefined>;
  forget(): Promise<void>;
}

/** The three moments SPEC gives a tap. The phone's own haptics setting decides. */
export type Haptic = 'settled' | 'saved' | 'done';
export interface Haptics {
  play(which: Haptic): void;
}

export interface PlannedAlert {
  id: string;
  at: Date;
  /** Already reduced by `alertWords`. What is here can be read on a locked phone. */
  words: string;
}

export interface Alerts {
  /** Asks once, when the person sets their first (answer 155). */
  ask(): Promise<'allowed' | 'refused'>;
  /** Whether the minute can be promised. False means "about that time". */
  exact(): Promise<boolean>;
  /** Replaces everything that was planned, so nothing outlives what asked for it. */
  plan(alerts: readonly PlannedAlert[]): Promise<void>;
}

/** `unknown` where the phone will not say whether the sheet was cancelled (answer 142). */
export type ShareResult = 'handedOver' | 'cancelled' | 'unknown';
export interface Share {
  file(file: { name: string; type: string; text: string }): Promise<ShareResult>;
}

export interface Printer {
  /**
   * Prints one page of the app's own HTML in a view that loads nothing else
   * (answer 156). The sheet is `Report.html` with the app's own stylesheet.
   */
  print(page: { title: string; html: string }): Promise<void>;
}

/** What the Lock Screen is given. It is stored outside the encrypted record. */
export interface LockScreenNote {
  state: 'running' | 'paused';
  /** When the bar started and where it ends, for the phone to burn it down itself. */
  startedAt: string;
  endsAt?: string;
  /** Absent when words are kept back. See `lockScreenNote`. */
  step?: string;
  task?: string;
  /** Absent with the words, because the button would be marking something unnamed. */
  doneTaskId?: string;
}

/** Something pressed on the Lock Screen while the app was not running. */
export interface LockScreenPress {
  kind: 'done';
  taskId: string;
  at: string;
}

export interface LockScreen {
  show(note: LockScreenNote): Promise<void>;
  clear(): Promise<void>;
  /**
   * What was pressed since last asked, oldest first, and forgets it. The button
   * cannot run the app's rules, so it writes down what was pressed and when, and
   * the app applies it the next time it opens.
   */
  presses(): Promise<readonly LockScreenPress[]>;
}

export interface Clock {
  now(): Date;
}

export interface Phone {
  storage: StorageAdapter;
  keys: KeyStore;
  haptics: Haptics;
  alerts: Alerts;
  share: Share;
  printer: Printer;
  lockScreen: LockScreen;
  clock: Clock;
}

// ------------------------------------------------ what a locked phone may say

export interface LockScreenPrivacy {
  passcode: boolean;
  /** The one switch on the Passcode page, off until the person turns it on. */
  showWords: boolean;
}

/**
 * With a passcode set, words stay inside the encrypted record unless the person
 * has chosen otherwise (answer 139). With none, nothing is encrypted anyway.
 */
export function mayShowWords(privacy: LockScreenPrivacy): boolean {
  return !privacy.passcode || privacy.showWords;
}

/** The note for the Lock Screen, with its words left out where they must be. */
export function lockScreenNote(
  full: Required<Omit<LockScreenNote, 'endsAt'>> & Pick<LockScreenNote, 'endsAt'>,
  privacy: LockScreenPrivacy,
): LockScreenNote {
  if (mayShowWords(privacy)) return { ...full };
  const { step: _step, task: _task, doneTaskId: _done, ...bare } = full;
  return bare;
}

/**
 * The words of an alert on a locked phone. Answer 139 fixes the ones that hide.
 * `words` for a timer's own alert are its minutes, never a task's name, so they
 * need no hiding: whoever writes them keeps it that way.
 */
export function alertWords(alert: Alert, words: string, privacy: LockScreenPrivacy): string {
  if (alert.source === 'reminder' && !mayShowWords(privacy)) return 'A reminder you set';
  return words;
}
