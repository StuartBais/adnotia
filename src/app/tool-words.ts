// The words of the tools that come after the app has opened, and of Learn's pages.
// What the first build already said is read from its own strings, unchanged. Same
// rules as strings.ts, and in a file of its own only so that opening the app does
// not wait for it.

import { clock24 } from './format';

const minutes = (n: number): string => (n === 1 ? '1 minute' : `${n} minutes`);

export const KIT = {
  remove: 'Remove',
  removeWhat: (what: string) => `Remove: ${what}`,
  removed: 'Removed',
  minutes,
} as const;

/** The Focus timer. The lengths are a choice of a few; the first build let them be typed. */
export const TIMER = {
  what: 'What are you doing?',
  placeholder: 'The smallest first step',
  length: 'For how long?',
  /** The first build says it, and it stays said: the numbers are nobody's finding. */
  convention: 'The lengths are a convention, not a finding. Short ones are for getting started.',
  start: 'Start',
  stop: 'Stop',
  stopped: 'Stopped',
  ends: (at: Date) => `ends ${clock24(at)}`,
  upLine: 'Carry on if you are in the middle of something.',
  takeBreak: 'Take 5 minutes',
  again: (n: number) => `Another ${minutes(n)}`,
  finish: 'Finish',
  /** "10:12, 25 minutes on ring the surgery". */
  stretch: (n: number, what: string | undefined) =>
    what === undefined ? minutes(n) : `${minutes(n)} on ${what}`,
} as const;

export const PLANS = {
  yours: 'Your plans',
  empty: 'None yet.',
  if: 'If',
  then: 'then',
  /** "If I put the kettle on, then I take the tablet out of the packet". */
  whole: (cue: string, action: string) => `If ${cue}, then ${action}`,
} as const;

export const SIT = {
  start: 'Start the timer',
  record: 'Nothing is recorded until you say it happened.',
} as const;

export const MOVE = {
  lengths: [5, 10, 20, 30, 45, 60],
  other: 'Another length, in minutes',
  /** "A walk, 20 minutes". */
  entry: (kind: string, n: number) => `${kind}, ${minutes(n)}`,
} as const;

export const PREP = {
  sheet: 'To take with you',
  sheetLine: 'What you have written, set out to print or show.',
  print: 'Print or save as PDF',
  childhoodLine: 'What an assessment asks about childhood, and somewhere to gather it.',
} as const;

export const ROUTINES = {
  line: 'Leaving the house, or the end of the day. The app keeps your place.',
  empty: 'None yet. One can be as short as two steps.',
  name: 'What is it called?',
  namePlaceholder: 'Leaving the house',
  make: 'Make it',
  step: (n: number) => `Step ${n}`,
  stepMinutes: (n: number) => `Minutes for step ${n}, if it helps`,
  minutes: 'min',
  addStep: 'Add a step',
  nextStep: 'Next step',
  start: 'Start',
  again: 'Start it again',
  started: 'Started',
  /** "Step 2 of 4". */
  at: (n: number, of: number) => `Step ${n} of ${of}`,
  done: 'Done',
  finish: 'Finish',
  finished: 'That is all of it.',
  noSteps: 'Add the first step, and it can be started.',
  change: 'Change it',
  changed: 'Done changing',
  up: (n: number) => `Move step ${n} up`,
  removeStep: (n: number) => `Remove step ${n}`,
  remove: 'Delete this routine',
  removed: 'Deleted',
} as const;

/** Learn's own pages (design/lantern/app/library.md 4.3 to 4.5). */
export const EVIDENCE = {
  /** The first build's, with "module" now "tool" (answer 104). */
  notice:
    'Every tier here is a proposal. The rubric requires that a tier is assigned by someone ' +
    'other than the person who wrote the tool, and that has not happened yet.',
  words:
    'Every tool carries one of these phrases. Three of them say how far trials support it. ' +
    'The last says that people report it helps, and that no trial has tested it. None is a ' +
    'mark out of anything, and a tool is not better for you because of its phrase.',
  widelyUsed:
    'Widely used. Many people with ADHD say this helps them. It has not been tested in trials.',
  widelyUsedNone: 'No tool here carries the last one yet.',
  notHere: 'Things people ask about that this app does not include, and why. Each was considered.',
  /** Answer 126, whose words these are. Only the title is new. */
  childTitle: 'A record of a child’s medication',
  child:
    'Adnotia does not keep a record of a child’s medication. That is on purpose. A child’s ' +
    'medication is adjusted by their clinic, with reports from school and checks on growth, ' +
    'heart rate and blood pressure. A log kept by a parent without those is the wrong tool. If ' +
    'you want one, ask the clinic for its own forms.',
} as const;
