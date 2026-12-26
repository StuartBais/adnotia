// The words of Settings and the pages under it: the passcode, backups, display and
// what is kept here (design/lantern/app/first-run-lock-backup.md sections 6 to 9, 11
// and 15; ADR-060 for the ones a web page changes). Same rules as strings.ts, and in
// a file of its own only so that opening the app does not wait for it.

import type { IsoDate } from '../kernel/dates';
import type { LockRule } from './safe';
import { KEEP } from './strings';

/** Settings, an index (answer 134): where each thing stands is its second line. */
export const INDEX = {
  on: 'On',
  off: 'Off',
  noBackup: 'None yet',
  lastBackup: (on: string) => `Last backup ${on}`,
  displayLine: 'Colour, motion and what is listed',
  dataLine: 'What is kept here, and deleting it',
} as const;

const RULE = 'Six digits or more.';
const WRONG = 'That passcode did not open this data. Nothing has changed.';

/** Where the first version has records too: they are stored apart (ADR-056). */
export const FIRST = {
  passcode:
    'This passcode does not cover what you recorded in the first version of Adnotia. That is kept apart, at adnotia.com/app/.',
  data: 'What you recorded in the first version of Adnotia is kept apart, at adnotia.com/app/. It is not deleted here.',
} as const;

/** Something the app needed did not load, or failed in a way it has no words for. */
export const NOT_DONE =
  'That could not be done just now. Nothing has changed. Check the connection and try again.';

export const PASS = {
  what: 'A passcode encrypts what is stored in this browser, so somebody who gets hold of your phone has to know it to read what is here. It cannot protect what is on the screen while the app is open.',
  /** ADR-007 and ADR-041: six digits do not hold against a copy of the files. */
  strength:
    'More digits are stronger. Six keep out somebody who picks up your phone, not somebody with a copy of its files and the tools to guess.',
  noWayBack: 'There is no way to recover it. Without it, what is here cannot be opened by anybody.',
  set: 'Set a passcode',
  backupFirst: 'Keep a backup first',
  backupLine: 'Opens Backups',
  isOn: 'On. What you keep here is encrypted.',
  keepsNothing:
    'This browser is not letting Adnotia keep anything, so there is nothing for a passcode to protect.',
  cannotEncrypt: 'This browser cannot encrypt here, so a passcode cannot be set.',

  passcode: 'Passcode',
  rule: RULE,
  again: 'Type it again',
  notDigits: 'Six digits or more, numbers only.',
  notSame: 'The two do not match.',
  notSet: 'That could not be set, and nothing has been encrypted.',
  setting: 'Setting it.',
  wasSet: 'Passcode set',

  change: 'Change passcode',
  current: 'Current passcode',
  next: 'New passcode',
  repeat: 'Repeat new passcode',
  notTwice: 'Enter the same passcode twice, using six or more digits.',
  notChanged: 'The passcode could not be changed. Nothing has changed.',
  changing: 'Changing it.',
  wasChanged: 'Passcode changed',

  remove: 'Remove passcode',
  removeLine: 'Without a passcode, what is stored in this browser is not encrypted.',
  notRemoved: 'The passcode could not be removed. Nothing has changed.',
  removing: 'Removing it.',
  wasRemoved: 'Passcode removed',
  wrong: WRONG,

  lockNow: 'Lock now',
  notLocked: 'What is here could not be saved, so it has been left open.',
} as const;

export const LOCKS = {
  rules: {
    away: 'After five minutes away',
    leave: 'When I leave the app',
    asked: 'Only when I choose Lock now',
  } satisfies Record<LockRule, string>,
  timer: 'A timer you started keeps running while the app is locked.',
  reload: 'In a browser, reloading the page locks it as well, whichever you choose.',
} as const;

export const BACK = {
  what: 'Adnotia keeps one copy of what you enter, in this browser, and sends it nowhere. Clearing the browser’s data for this site deletes it, and so does losing the phone without a backup you saved.',
  /** webkit.org/blog/10218: the seven-day cap, and that the home screen is apart from it. */
  safari:
    'Safari deletes what a website has kept after seven days of use without a visit to it. A copy on the home screen is counted apart from that.',
  last: 'Last backup',
  none: 'None yet',
  today: (date: string) => `Today, ${date}`,
  restore: 'Restore',
  file: 'A backup is one encrypted file, kept where you choose. It is also how to move to a new phone.',
  /** Answer 66: said once a child has been added in Family. */
  child: 'A backup holds everything here, including what is written about a child.',
  handed: (name: string) => `Handed over as ${name}. Adnotia cannot see where it was kept.`,

  passphrase: 'A passphrase for this backup',
  hint: 'Four or five ordinary words in a row, and nothing you use anywhere else. It is not your passcode, and there is no way to recover it.',
  called: (name: string) => `The file is called ${name}. It stays encrypted wherever you send it.`,
  choose: 'Choose where to keep it',
  preparing: 'Preparing the file.',
  ready: 'The file is ready. Tap once more to choose where to keep it.',
  notMade: 'That backup could not be made. Nothing has changed.',
  cannotEncrypt: 'This browser cannot encrypt here, so a backup cannot be made safely.',

  fileLabel: 'Backup file',
  theirs: 'The passphrase that backup was made with',
  adds: 'Restoring adds to what is here rather than replacing it. Where the same day’s answers or the same task are in both, the backup’s are the ones kept. Things added to a day one at a time, such as a note, are kept from both.',
  /** Added once there is a child here (ADR-061). */
  addsChild: 'A child’s name, age, first and then, and star chart stay as they are here.',
  reading: 'Reading the file.',
  notOpened: 'That file could not be opened. Nothing has changed. Check the passphrase.',
  notBackup: 'That file is not an Adnotia backup.',
  unreadable: 'Something in that backup could not be read. Nothing has changed.',
  needs: 'This backup is encrypted. It needs the passphrase it was made with.',
  notSaved: 'What is in that backup could not be saved in this browser. Nothing has changed.',
  restored: (added: number, updated: number, profiles: number) =>
    `Restored: ${added} added, ${updated} updated${
      profiles === 0 ? '' : `, ${profiles} ${profiles === 1 ? 'profile' : 'profiles'} added`
    }.`,
} as const;

export const DATA = {
  what: 'Adnotia keeps what you record in this browser and sends it nowhere. There is no account, no server and no analytics. Clearing the browser’s data for this site deletes all of it, which is why backups matter.',
  /** ADR-039: said, because no page can look. */
  extensions:
    'A browser extension you have allowed to read the pages you visit can read this one as well. Adnotia cannot tell whether you have one.',
  each: 'Delete what one tool holds',
  /** Tasks and routines go where they live (answer 144), and so does the log. */
  elsewhere: (log: boolean, child: boolean) =>
    `${
      log
        ? 'Tasks, routines and the medication log are deleted on their own pages.'
        : 'Tasks and routines are deleted on their own pages.'
    }${child ? ' What is written about a child is deleted on the child’s page, in Family.' : ''}`,
  notListed: 'A tool with nothing recorded is not listed.',
  none: 'None of the tools that can be emptied here has anything recorded.',
  all: 'Delete everything',
  allLine:
    'Delete everything here? All that you have entered goes: tasks, routines, every record and every setting, and the passcode if there is one. It cannot be undone from inside the app, only from a backup.',
  backupFirst: `${KEEP.save} first`,
  gone: 'Everything deleted',
} as const;

/** The name a backup is given, by the calendar's day (docs/06-data-model.md). */
export const fileName = (date: IsoDate): string => `adnotia-${date}.json`;
