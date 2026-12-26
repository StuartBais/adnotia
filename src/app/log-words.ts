// The words of Settings, Sleep and the medication log, which come with their pages,
// after the app has opened. Same rules as strings.ts.

import { LOG_NAMES, SAVED } from './strings';

/** The Settings page. */
export const SETTINGS = {
  places: 'Background',
  placesHelp: 'The day in Tasks, its full screen, and anything that is running stay charcoal.',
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
  /** The night by the two days it lies between, as somebody up at one still says it. */
  night: (from: string, to: string) => `${from} night into ${to}`,
  line: (night: string) => `${night}. Saved as you go.`,
  before: 'The night before',
  /** Under the hours asleep, which are blank until the person gives some. */
  hoursLine: 'Fill this in if you were not asleep for all of it.',
  hoursBetween: (time: string) =>
    `${time} between those two times. Fill this in if you were not asleep for all of it.`,
  /** Said only where Medication is on, which keeps a night of its own. */
  whereItGoes:
    'This night stays in Sleep. The sheet for your prescriber shows the one written in Medication.',
  also: 'Also in the app',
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
  aboutTool: 'What the evidence says',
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
  /** More than one time a day: the sheet has one figure for the day, and the app adds nothing up. */
  doseWhole: 'Dose for the whole day',
  doseWholeLine:
    'All your times added together. This is the figure on the sheet for your prescriber.',
  whichUnit: 'mg or ml?',
  /** Under the unit, where it was put on more days than this one. */
  unitAlso: 'Also added to the other days with this dose.',
  oneNumber: 'One number here.',
  add: 'Add',
  change: 'Change',
  done: 'Done',

  took: 'Did you take it?',
  tookWhen: 'What time?',
  tookWhenAsked: 'What time? Not set.',
  insteadOf: (time: string) => `Instead of ${time}`,
  yesterday: 'Yesterday',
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
  nightSub: (night: string) =>
    `${night}. This night goes on the sheet for your prescriber. One written in Sleep does ` +
    'not, and neither is copied to the other.',

  /** Hours asleep that the person gave, in hours and minutes. */
  asleep: (time: string) => `${time} asleep`,

  noRecords: 'Nothing written down yet',
  noRecordsLine: 'Each day you answer something shows up here.',
  addDay: 'Fill in another day',
  better: (text: string) => `Better: ${text}`,
  fellApart: (text: string) => `Fell apart: ${text}`,

  clearThis: 'Clear this',
  cleared: 'Cleared.',
  clearedNote: 'The sheet will stop comparing against it.',

  turnOff: 'Turn this off',
  turnOffLine: 'Its data is still here if you turn it on again.',
  turnedOff: 'Tool disabled.',
  stillHere: 'Its data is still here.',
  deleteData: 'Delete data',
  deleteQuestion: (name: string) => `Delete all ${name} data? This cannot be undone here.`,
  deleted: 'Data deleted.',

  /** Said after an answer; and, over the answer itself, on the notice. */
  saved: SAVED.said,
  savedLine: SAVED.line,
  /** Over an answer that has been tapped away. */
  takenBack: 'Taken back',
  undo: (what: string) => `Undo: ${what}`,
  /** A follow-up as it appears: "Roughly when, time, not set." */
  followUp: (label: string) => `${label}, time, not set.`,

  /**
   * An answer as the notice names it. A chip's own words are enough where they say what
   * they are about on their own; these are for the ones that do not.
   */
  answers: {
    focus: 'Focus',
    mood: 'Mood',
    /** The anchor's first words, which are enough to know it by: "Focus 5, locked in". */
    rated: (what: string, value: number, anchor: string) =>
      anchor === ''
        ? `${what} ${value}`
        : `${what} ${value}, ${anchor.split(',')[0]?.toLowerCase()}`,
    rebound: {
      none: 'Nothing as it wore off',
      mild: 'Mild as it wore off',
      rough: 'Rough as it wore off',
    },
    heartFine: 'Heart fine',
    onset: (time: string) => `Started working ${time}`,
    woreOff: (time: string) => `Wore off ${time}`,
    reboundTime: (time: string) => `Roughly ${time}`,
    bed: (time: string) => `Lights out ${time}`,
    wake: (time: string) => `Awake ${time}`,
    /** The time first, so that a line cut short still has it. */
    late: (time: string) => `${time}, when you took it`,
    /** What was answered about one side effect: "Headache, mild". */
    effect: (effect: string, value: string) => `${effect}, ${value.toLowerCase()}`,
  },
} as const;
