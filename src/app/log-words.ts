// The words of Settings, Sleep and the medication log, which come with their pages,
// after the app has opened. Same rules as strings.ts.

import { LOG_NAMES, SAVED } from './strings';

/** The Settings page. */
export const SETTINGS = {
  places: 'Background',
  placesHelp: 'The day in Tasks, and Focus, stay charcoal.',
  charcoal: 'Charcoal',
  white: 'White',
  doneList: 'List what got done today',
  doneListHelp: 'In Tasks, under what is left of today.',
  off: 'Off',
  on: 'On',
  motion: 'Motion',
  motionHelp: 'Reduced keeps things from sliding and growing, whatever the phone is set to.',
  asPhone: 'As the phone',
  reduced: 'Reduced',
} as const;

/** Sleep's own words that the first build did not have. */
export const SLEEP = {
  lastNight: 'The night that ended on this day. Saved as you go.',
  thisOne: 'Last night. Saved as you go.',
  how: { title: 'How the night went', line: 'Slow to drop off, woke in the night, and so on' },
  records: LOG_NAMES.nights,
  recordsLine: 'Look back, change one, or fill one in',
  addNight: 'Fill in another night',
  noRecordsLine: 'Each night you write down shows up here.',
} as const;

/**
 * The medication log's own words that the first build did not have
 * (design/lantern/app/medication-sleep.md section 14). Its questions, answers and
 * anchors are the module's, in src/modules/medication/strings.ts. Read only
 * on the log's own pages, by the person alone.
 */
export const LOG = {
  medication: 'Medication',
  yes: 'Yes',
  no: 'No',
  aboutTool: 'About this tool',
  aboutToolLine: 'What it is, what the evidence says, and what it will not do',
  aboutToolSpoken: (name: string) => `About this tool: ${name}`,
  tierProposed: LOG_NAMES.tierProposed,
  tierNotice:
    'Every tier here is a proposal. The rubric requires that a tier is assigned by someone ' +
    'other than the person who wrote the tool, and that has not happened yet.',

  /** The door, and a day's page (ADR-059). */
  what: 'Note how each day goes. The app sets it out on a sheet to take to your prescriber.',
  dayLine: (date: string) => `${date}. Saved as you go.`,
  asYouGo: 'Saved as you go.',

  takeTitle: 'What do you take?',
  takeLine: 'Add the name, the dose and the time',
  takeOnce: 'Fill this in once. Each new day starts with the same, until you change it.',
  takeName: 'Name',
  takeHint: 'As it says on the box',
  takeTimes: 'When do you take it?',
  addTime: 'Add a time',
  add: 'Add',
  change: 'Change',
  done: 'Done',

  took: 'Did you take it?',
  howToday: 'How did today go?',
  howDay: 'How did the day go?',
  howLater: 'These are easier to answer later in the day.',
  anythingElse: 'Anything else?',
  groups: {
    worked: { title: 'When it worked', line: 'When it started, and when it wore off' },
    effects: { title: 'Side effects', line: 'Eating, heart, headaches and anything else' },
    night: { title: 'Last night', line: 'When you went to bed, and when you woke' },
    life: { title: 'What happened', line: 'What went better, what fell apart, and notes' },
  },

  record: 'Your record',
  sheet: LOG_NAMES.sheet,
  sheetLine: 'The days you logged, on a sheet to print or show',
  records: LOG_NAMES.records,
  recordsLine: 'Look back, change one, or fill one in',
  before: 'Before medication',
  beforeLine: 'How things were, for the sheet to compare with',

  carriedFrom: (date: string) => `The same as ${date}.`,
  carriedBack: (date: string) => `The same as ${date}. Nothing earlier is written down.`,
  setTime: 'Set a time',
  nightSub:
    'For this log’s own chart. It is kept apart from Sleep, so a night ' +
    'written there is not copied here.',

  noRecords: 'Nothing written down yet',
  noRecordsLine: 'Each day you answer something shows up here.',
  addDay: 'Fill in another day',
  better: (text: string) => `Better: ${text}`,
  fellApart: (text: string) => `Fell apart: ${text}`,

  clearThis: 'Clear this',
  cleared: 'Cleared.',
  clearedNote: 'The report will stop comparing against it.',

  turnOff: 'Turn this off',
  turnOffLine: 'Its data is still here if you turn it on again.',
  turnedOff: 'Tool disabled.',
  stillHere: 'Its data is still here.',
  deleteData: 'Delete data',
  deleteQuestion: (name: string) => `Delete all ${name} data? This cannot be undone here.`,
  deleted: 'Data deleted.',

  /** Said after an answer; and, over the question's name, on the Next line. */
  saved: SAVED.said,
  savedLine: SAVED.line,
  undo: (what: string) => `Undo: ${what}`,
  /** A follow-up as it appears: "Roughly when, time, not set." */
  followUp: (label: string) => `${label}, time, not set.`,
} as const;
