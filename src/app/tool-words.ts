// The words of the tools that come after the app has opened, and of Learn's pages.
// What the first build already said is read from its own strings, unchanged. Same
// rules as strings.ts, and in a file of its own only so that opening the app does
// not wait for it.

import { clock24 } from './format';
import { CLOCK } from './strings';

const minutes = (n: number): string => (n === 1 ? '1 minute' : `${n} minutes`);

export const KIT = {
  save: 'Save',
  remove: 'Remove',
  removeWhat: (what: string) => `Remove: ${what}`,
  removed: 'Removed',
  minutes,
  /** How a timer, a practice and a routine end (ADR-064): no praise in it and no count. */
  ending: 'That is all of it.',
  /** The same, for one that was stopped before its end. */
  stopped: 'Stopped',
  kept: (what: string) => `Kept: ${what}.`,
  again: 'Again',
} as const;

/** The Focus timer. The lengths are a choice of a few; the first build let them be typed. */
export const TIMER = {
  what: 'What are you doing?',
  whatHelp: 'You can leave this empty.',
  placeholder: 'The smallest first step',
  /** Titles that fill the box. Nothing is ticked off by timing one. */
  fromTasks: 'From your tasks',
  length: 'For how long?',
  /** The first build says it, and it stays said: the numbers are nobody's finding. */
  convention: 'The lengths are a convention, not a finding. Short ones are for getting started.',
  /** ADR-038: somebody who puts the phone down is not left waiting for a sound. */
  silent: 'It makes no sound at the end. The time left stays in view.',
  start: 'Start',
  stop: 'Stop',
  stopped: 'Stopped',
  finished: 'Finished',
  ends: (at: Date) => `ends ${clock24(at)}`,
  upLine: 'Carry on if you are in the middle of something.',
  takeBreak: 'Take 5 minutes',
  again: (n: number) => `Another ${minutes(n)}`,
  finish: 'Finish',
  /** After a break, what it was a break from. */
  wasOn: (what: string) => `You were on: ${what}`,
  before: 'Before',
  beforeHelp: 'Tap one to put it in the box.',
  useAgain: (what: string) => `Use again: ${what}`,
  /** "Ring the surgery, 25 minutes". */
  stretch: (n: number, what: string | undefined) =>
    what === undefined ? minutes(n) : `${what}, ${minutes(n)}`,
} as const;

export const PLANS = {
  line: 'Tie something you put off to something you already do, and doing one reminds you of the other.',
  yours: 'Your plans',
  empty: 'None yet. The app sends no reminder: the thing you already do is the reminder.',
  if: 'If',
  ifHint: 'I put the kettle on',
  then: 'then',
  thenHint: 'I wash up one thing',
  add: 'New plan',
  change: (whole: string) => `Change: ${whole}`,
  /** Out of changing one, with nothing changed. */
  leave: 'Leave it as it was',
  /** "If I put the kettle on, then I take the tablet out of the packet". */
  whole: (cue: string, action: string) => `If ${cue}, then ${action}`,
} as const;

export const SIT = {
  line: 'Pick one and read it as you go. Doing it badly still counts as doing it.',
  start: 'Start the timer',
  /** Beside Start, for one that was done without the clock. */
  already: 'I did it already',
  record: 'Nothing is recorded until you say it happened.',
  /** "Noting, 5 minutes", and "Three minutes" for one named for its length. */
  entry: (name: string, n: number) =>
    name.toLowerCase().endsWith(' minutes') ? name : `${name}, ${minutes(n)}`,
} as const;

export const MOVE = {
  line: 'What you did and roughly how long. Walking to the shop counts.',
  more: 'Another length, or a note',
  lengths: [5, 10, 20, 30, 45, 60],
  other: 'Another length, in minutes',
  /** "A walk, 20 minutes". */
  entry: (kind: string, n: number) => `${kind}, ${minutes(n)}`,
} as const;

export const PREP = {
  sheet: 'To take with you',
  sheetLine: 'What you have written, set out to print or show.',
  line: 'A notebook, not a test. It cannot tell you whether you have ADHD, and it does not try.',
  how:
    'One thing at a time, and short is fine. Specific helps most: “I missed the deadline ' +
    'because I did not open the email for nine days.”',
  more: { title: 'What led to it, and what it cost', line: 'Only if there is something to say' },
  appointment: 'For the appointment',
  childhoodLine: 'What an assessment asks about childhood, and somewhere to gather it.',
} as const;

export const ROUTINES = {
  line: 'Leaving the house, or the end of the day. The app keeps your place.',
  /** Before there is one: how it works, a button, and three to begin from. */
  empty: 'Write the steps once. Then it shows you one at a time, and you tick them off.',
  own: 'Make your own',
  starters: 'Or start from one of these, and change it to suit',
  starter: [
    {
      id: 'leaving',
      title: 'Leaving the house',
      steps: ['Keys, phone, wallet', 'Anything I need today', 'Coat and shoes', 'Lock the door'],
    },
    {
      id: 'up',
      title: 'Getting up',
      steps: ['Open the curtains', 'Wash', 'Get dressed', 'Eat something'],
    },
    {
      id: 'down',
      title: 'End of the day',
      steps: ['Clothes out for tomorrow', 'Bag by the door', 'Phone on charge', 'Lights out'],
    },
  ],
  name: 'What is it called?',
  namePlaceholder: 'Leaving the house',
  make: 'Next, its steps',
  adding: 'Add the steps in the order you do them.',
  tools: 'Tap a step to time it, move it or remove it.',
  naming: 'Its name, or delete it',
  step: (n: number) => `Step ${n}`,
  stepMinutes: (n: number) => `Minutes for step ${n}, if it helps`,
  minutes: 'min',
  addStep: 'Add a step',
  firstStep: 'First step',
  nextStep: 'Next step',
  start: 'Start',
  again: 'Start it again',
  started: 'Started',
  at: CLOCK.at,
  done: 'Done',
  /** Past this step. Nothing is said of it afterwards, then or later. */
  skip: 'Skip',
  undoSkip: (step: string) => `Undo: go back to ${step}`,
  stop: 'Stop here',
  stopped: 'Stopped',
  finished: 'Finished',
  ran: (title: string) => `${title}, ran today`,
  /** Read after a step that was ticked today. Nothing is read after one that was not. */
  ticked: ', done',
  noSteps: 'Add the first step, and it can be started.',
  change: 'Change it',
  changed: 'Done',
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
