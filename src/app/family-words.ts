// Family's own words (ADR-061). What the first build already said to a parent is read
// from its own strings, unchanged, and put beside what the phone's pages add, so that a
// page has one place to read from. They are apart from strings.ts so that opening the
// app does not wait for them.

import { CHILD_STRINGS, STAR_STRINGS } from '../kernel/family/child-words';
import { PROFILE_STRINGS } from '../kernel/family/profile-words';
import { GUIDANCE_STRINGS } from '../kernel/family/guidance';
import { LIBRARY_STRINGS } from '../kernel/library/page';
import { RANGE_OPTIONS } from '../kernel/reports/strings';
import { REPORTS, type RangeChoice } from '../kernel/reports/types';
import { TOOL_STRINGS as NOTED } from '../modules/family-observations/strings';
import {
  CHART_STRINGS,
  FIRST_THEN_STRINGS,
  ROUTINE_STRINGS,
} from '../modules/family-routines/strings';
import { FAMILY_NAMES as NAMES, TOOLS } from './strings';

/** The first build's one confirmation, split at its own question mark into a title and a line. */
const [again = '', ...then] = CHART_STRINGS.startAgainConfirm.split(/(?<=\?) /);
/** Its lead's first two sentences; the rest shows what a clinician can use. */
const [fresh = '', short = '', ...specific] = NOTED.sub.split(/(?<=\.) /);

export const FAMILY = {
  /** Before there is a child, and over the list of them. */
  line: `${TOOLS.lines.family}.`,
  children: PROFILE_STRINGS.title,
  called: PROFILE_STRINGS.nickname,
  calledHint:
    'A nickname is fine. It labels their tools, and it is on the schedule if you print one.',
  calledExample: PROFILE_STRINGS.nicknamePlaceholder,
  age: PROFILE_STRINGS.ageBand,
  only: 'A nickname and an age band, and nothing else.',
  add: PROFILE_STRINGS.add,
  needName: PROFILE_STRINGS.needNickname,

  toRead: 'To read',
  before: NAMES.before,
  beforeLine: GUIDANCE_STRINGS.sub,
  about: NAMES.about,
  aboutLine: LIBRARY_STRINGS.sub,
  praise: 'What to say when it goes well',

  /** The two made with a younger child in mind, in one row for an older one. */
  younger: 'First and then, and the star chart',

  /** The screens a child is handed, from the child's page (ADR-063). */
  handOver: CHILD_STRINGS.handOver,
  handLine:
    'Getting back out needs your code. Adnotia cannot lock the phone itself. Giving it back needs your passcode, typed.',
  handPauses: 'Your timer pauses while they have it.',
  handNotLoaded:
    'The phone was not handed over. Check the connection and try again. If it still does not work, close the prototype and open it again.',
  handNotSaved: 'The phone was not handed over, because what is here could not be saved.',
  needCode: CHILD_STRINGS.needCode,
  setCode: CHILD_STRINGS.needCodeAction,

  /** At the foot of a child's page. */
  naming: 'Their name and age, or remove them',
  remove: (nickname: string) => `Remove ${nickname}`,
  removeAsk: (nickname: string) => PROFILE_STRINGS.confirm(nickname),
  removeYes: PROFILE_STRINGS.remove,
  removed: PROFILE_STRINGS.removed,

  notesLine: 'Dated, specific notes about your child, for an appointment',
  noteLead: `${fresh} ${short}`,
  noteHow: specific.join(' '),
  noteMore: {
    title: 'What came before, and what helped',
    line: 'Only if there is something to say',
  },
  sheetLine: REPORTS['observations']!.blurb,
  /** Over the sheet, on the phone only: the paper carries no name (ADR-052). */
  sheetOf: (nickname: string) => `Your notes about ${nickname}`,
  days: 'Which days',
  /** The first build sets these inside a sentence. Here each begins its own line. */
  ranges: RANGE_OPTIONS.filter(({ v }) => v !== 'since').map(({ v, l }) => ({
    choice: (v === 'all' ? v : Number(v)) as RangeChoice,
    text: `${l.charAt(0).toUpperCase()}${l.slice(1)}`,
  })),
  noneInRange: 'Nothing is written down in these days.',
  copied: 'Copied. Paste it into an email, or wherever it needs to go.',
  sheetPaper: 'What we have noticed, as it will print',

  routinesLead: ROUTINE_STRINGS.sub,
  noRoutines: ROUTINE_STRINGS.empty,
  routineName: ROUTINE_STRINGS.name,
  routineExample: ROUTINE_STRINGS.namePlaceholder,
  makeRoutine: 'Make a routine',
  noSteps: 'No steps yet',
  addFirst: 'Add the first step, and the rest in the order they happen.',
  routineNaming: 'Its name and when, or delete it',
  when: 'When does it happen?',
  whenOptions: [
    { v: 'time', l: 'At a time' },
    { v: 'event', l: 'After something else' },
  ],
  whenTime: 'What time?',
  whenEvent: 'After what?',
  whenEventHint: 'After tea',
  scheduleLine: 'On paper, for the fridge or the bedroom door.',
  schedulePaper: (nickname: string) => `${nickname}’s schedule, as it will print`,

  pairLine: FIRST_THEN_STRINGS.sub,
  pair: FIRST_THEN_STRINGS.current,
  pairHow: 'Something to get done, then something they want.',
  cleared: 'Cleared',

  chartOf: (nickname: string) => `${nickname}'s chart`,
  chartFor: (earns: string) => `A star for: ${earns}`,
  soFar: STAR_STRINGS.soFar,
  stars: STAR_STRINGS.spoken,
  noStars: 'No stars yet.',
  theReward: (reward: string) => `The reward: ${reward}`,
  chartChange: 'Change the chart',
  chartChangeLine: 'What earns a star, how many, and the reward',
  againAsk: again,
  againLine: then.join(' '),

  /** The tier of each part of the routines entry, by the documents' own names for them (answer 125). */
  parts: {
    aids: 'Visual schedule, first / then board, visual timer and reward chart, as aids on their own',
    sleep: 'Sleep routine',
    training: 'Routines, clear instructions, praise and rewards, as parent-training techniques',
    trainingTier:
      'Established for parenting and conduct outcomes. Blinded effects on core symptoms are small.',
  },
} as const;
