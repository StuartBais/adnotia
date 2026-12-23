// Every word the app shows or says, in design/lantern/SPEC.md's own
// wording, so the tests can hold the screens to it (PROTOTYPE-PLAN.md section 5).
// Words about the prototype itself are in src/bench/words.ts.
//
// Sentence case, no exclamation marks, and none of the words the design rules
// out: nothing is overdue, missed or late, nothing counts what was not done, and
// nothing says how long a person was away. tests/bench/strings.test.ts checks
// the spoken labels against SPEC 11's examples word for word.

import { clock24, durationSpoken } from './format';

/** Words on screen. */
export const T = {
  /** The back pill one level under Me, spoken "Back to Me" (answer 72). */
  back: 'Back',
  // The present.
  now: 'Now',
  paused: 'Paused',
  timerStopped: 'Timer stopped',
  /** The capsule's word for the same thing: a session the app closed itself (answer 16). */
  stopped: 'Stopped',
  focus: 'Focus',
  note: 'Note',
  afterThis: 'After this:',
  stepDone: 'Step done',
  done: 'Done',
  pause: 'Pause',
  resume: 'Resume',
  setAside: 'Set aside',
  addFive: '+5 min',
  start: 'Start',
  startInstead: 'Start this instead',

  // Nothing running.
  nothingRunning: 'Nothing running',
  firstOnList: "First on today's list",
  startsWith: 'Starts with:',
  nextBooked: 'Next booked',
  bookedNow: 'Booked now',
  nothingElsePlanned: 'Nothing else planned for today',
  nothingPlanned: 'Nothing planned for today',
  inboxHelp: 'Anything without a date is in the inbox.',
  /** With nothing in the inbox either, there is nothing to open (ADR-059). */
  writeFirst: 'Write down one thing to do today, however small.',
  openInbox: 'Open the inbox',

  // The drawer and the Next line.
  restOfToday: 'Rest of today',
  laterToday: 'Later today',
  anytimeToday: 'Anytime today',
  doneToday: 'Done today',
  next: 'Next',
  nothingElse: 'Nothing else planned',
  hide: 'Hide',
  undo: 'Undo',

  // The six-second lines after a tap (SPEC 9.8).
  started: 'Started',
  savedToInbox: 'Saved to the inbox',
  // Undrawn: SPEC 5.5 draws Save to the inbox only. Today's words follow its
  // helper line, "Goes on today's list, anytime." A proposal.
  savedToToday: "Saved to today's list",
  resumed: 'Resumed',
  // Undrawn word for word: answer 11 gives Delete its Undo and no wording; SPEC
  // 9.8's table has "Deleted" over the task's title. A proposal.
  deleted: 'Deleted',

  // Capture, which on the screen says what to do.
  capture: 'Write it down',
  close: 'Close',
  placeholder: "What's on your mind?",
  helpInbox: 'Goes to the inbox with no date. Plan it later if you like.',
  helpToday: "Goes on today's list, anytime.",
  /** The Inbox or Today switch's name, as the board names it. */
  whereItGoes: 'Where it goes',
  inbox: 'Inbox',
  today: 'Today',
  save: 'Save',

  // Places.
  tasks: 'Tasks',
  comingUp: 'Coming up',
  inboxWaits: 'Anything with no date waits here.',
  routines: 'Routines',
  newRoutine: 'New routine',
  ranToday: 'Ran today',
  tools: 'Tools',
  me: 'Me',
  crisis: 'If things are bad right now',
  settings: 'Settings',
  about: 'About this prototype',

  // Tasks (SPEC 5.6). The helper lines for Coming up and Done, and the line
  // for a Today with nothing on it, are undrawn: proposals.
  comingUpHelp: 'Anything with a date after today waits here.',
  doneHelp: 'What got done, the newest first.',
  tomorrow: 'Tomorrow',
  noDate: 'No date',

  // A task's page (SPEC 5.3 and 5.8). "Not done after all", the done page's
  // line and "estimate" after the minutes follow the plan (G12); undrawn.
  steps: 'Steps',
  addStep: 'Add a step',
  more: 'More',
  estimate: 'estimate',
  soFar: 'so far',
  notDoneAfterAll: 'Not done after all',

  // The sheets a task's page raises (SPEC 12; plan section 11).
  when: 'When',
  whenNone: 'No date (inbox)',
  whenToday: 'Today, anytime',
  whenAt: 'Today at a time',
  whenTomorrow: 'Tomorrow',
  whenPick: 'Pick a day',
  howLong: 'How long',
  /** Undrawn: how long, with nothing set. A proposal. */
  notSet: 'Not set',
  minus5: '−5',
  plus5: '+5',
  addNote: 'Add a note',
  editNote: 'Edit the note',
  rename: 'Rename',
  delete: 'Delete',
} as const;

/** Hints, read after a control's name (SPEC 11). */
export const HINT = {
  opensFocus: 'Opens focus.',
  capture: 'Goes to the inbox.',
  timerKeepsRunning: 'The timer keeps running.',
  showsRestOfToday: 'Shows the rest of today.',
  opensNewest: 'Opens at the newest items.',
  me: 'Settings and help.',
  meKeepsDraft: 'Keeps your draft.',
} as const;

/** Spoken names that are fixed words. */
export const SAY = {
  capture: 'Write it down',
  captureDraftKept: 'Write it down, draft kept',
  pause: 'Pause',
  resume: 'Resume',
  addFive: 'Add 5 minutes',
  hide: 'Hide the rest of today',
  handleHalf: 'Rest of today',
  openInbox: 'Open the inbox',
  inboxEmpty: 'Write something down. It waits in the inbox until you pick it.',
  writeDown: 'Write one down',
  startInstead: 'Start this instead',
  timeLeft: 'Time left',
  me: 'Me',
  more: 'More',
  less5: 'Take 5 minutes off',
  more5: 'Add 5 minutes',
  /** The time and day inputs the when sheet reveals. */
  time: 'Time',
  day: 'Day',
} as const;

/** Spoken names built from a title or a step. */
export const say = {
  stepDone: (step: string) => `Step done: ${step}`,
  undoStepDone: (step: string) => `Undo step done: ${step}`,
  markDone: (title: string) => `Mark done: ${title}`,
  undoDone: (title: string) => `Undo done: ${title}`,
  // Undo on the Next line names what it takes back (SPEC 11). The board
  // draws the four above and below; Start, Resume and Set aside follow them.
  undoStart: (title: string) => `Undo start: ${title}`,
  undoStartInstead: (kept: string) => `Undo: go back to ${kept}`,
  undoSave: (text: string, to: 'inbox' | 'today' = 'inbox') =>
    to === 'inbox'
      ? `Undo: remove ${text} from the inbox`
      : `Undo: remove ${text} from today's list`,
  undoResume: (title: string) => `Undo resume: ${title}`,
  undoSetAside: (title: string) => `Undo set aside: ${title}`,
  /** Undrawn: follows the others. A proposal. */
  undoDelete: (title: string) => `Undo delete: ${title}`,
  doneRow: (title: string) => `${title}, done`,
  backTo: (place: string) => `Back to ${place}`,
  setAside: (title: string, step: number | undefined) =>
    step === undefined
      ? `Set aside ${title}.`
      : `Set aside ${title}. It keeps its place at step ${step}.`,
  startInsteadHint: (title: string, step: number | undefined) =>
    step === undefined
      ? `Stops the timer on ${title}.`
      : `Stops the timer on ${title}. It keeps its place at step ${step}.`,
  /** A task's page, a step on its rail (SPEC 11, list 8). */
  railStep: (number: number, title: string, lead?: string) =>
    lead === undefined ? `Step ${number}: ${title}` : `${lead}, step ${number}: ${title}`,
  /** A done step that is read, not tapped: on a page that is not lit. */
  railDone: (number: number, title: string) => `Step ${number}, done: ${title}`,
  /** The when pill: "When: Today, 10:30, 10 minutes, in 25 minutes". Undrawn words. */
  when: (parts: readonly string[]) => `When: ${parts.join(', ')}`,
  /** Page 8's meta line: "Today, 25 minute estimate, 7 minutes so far" (SPEC 11). */
  pageMeta: (day: string, estimate: number | undefined, soFar: number) =>
    [
      day,
      estimate === undefined ? undefined : `${estimate} minute estimate`,
      `${soFar === 1 ? '1 minute' : `${soFar} minutes`} so far`,
    ]
      .filter(Boolean)
      .join(', '),
  /** A row in Tasks that is the present: "Now: Write the school email". */
  presentRow: (lead: string, title: string) => `${lead}: ${title}`,
  /** The note field on a running task's page. */
  noteField: (note: string) => `Note: ${note}`,
  /** The confirm before Delete. Undrawn: a proposal. */
  deleteQuestion: (title: string) => `Delete ${title}?`,
  /** The bar read alone: the meter's value. */
  meterValue: (left: number, estimate: number) =>
    `${left} of ${estimate} ${estimate === 1 ? 'minute' : 'minutes'} left`,
} as const;

/** What the live region says, in order (SPEC 11 "Announcements"). */
export const ANNOUNCE = {
  saved: 'Saved to inbox',
  /** Undrawn, as T.savedToToday: a proposal. */
  savedToday: "Saved to today's list",
  paused: 'Paused',
  undone: 'Undone',
  /** "Undone. Now: Write the question": what Undo took back, then what is now the case. */
  undoneThen: (now: string) => `Undone. ${now}`,
  stepDone: (next: string) => `Step done. Now: ${next}`,
  started: (title: string, kept: string, step: number | undefined) =>
    step === undefined
      ? `Started ${title}. ${kept} keeps its place.`
      : `Started ${title}. ${kept} keeps its place at step ${step}.`,
  done: (title: string) => `Done: ${title}`,
  /** Undrawn: follows "Done: …". A proposal. */
  deleted: (title: string) => `Deleted: ${title}`,
  now: (step: string) => `Now: ${step}`,
} as const;

/** The sentence under "Start this instead" (SPEC 5.3). */
export function startInsteadSentence(title: string, step: number | undefined): string {
  return step === undefined
    ? `Starting this stops the timer on ${title}.`
    : `Starting this stops the timer on ${title}. It keeps its place at step ${step}.`;
}

/** The six-second line after "Start this instead": "Write the school email at step 2". */
export function keptAtStep(title: string, step: number | undefined): string {
  return step === undefined ? title : `${title} at step ${step}`;
}

/** The six-second line after Resume: "Write the school email, step 2". */
export function resumedAt(title: string, step: number | undefined): string {
  return step === undefined ? title : `${title}, step ${step}`;
}

// ---------------------------------------------------------------- the present

/** What the clock says, for a spoken label. */
export type SpokenMinutes =
  | { kind: 'left'; left: number; estimate: number; endsAt: Date | undefined }
  | { kind: 'over'; soFar: number; estimate: number }
  | { kind: 'countUp'; soFar: number };

/** The present task, as the lantern and the capsule say it. */
export interface SpokenNow {
  paused: boolean;
  /**
   * The word that stands where "Now" does, when it is not "Now" or "Paused":
   * "Timer stopped" for a session the app closed itself (SPEC 14; answers
   * 16 and 48: one wording, and no setting). Labels use the same words as
   * the screen, so the capsule's says "Stopped", as the capsule draws.
   */
  lead?: string;
  /** The current step, or the task's title when it has no step to show. */
  step: string;
  /** Absent for a task with no steps. */
  position: { number: number; count: number } | undefined;
  title: string;
  minutes: SpokenMinutes;
  note: string | undefined;
}

const leadOf = (now: SpokenNow): string => now.lead ?? (now.paused ? T.paused : T.now);

/** The clock in words: "18 of 25 minutes left, ends 10:23", "27 minutes so far, estimate 25". */
export function minutesSpoken(minutes: SpokenMinutes): string {
  switch (minutes.kind) {
    case 'left': {
      const left = say.meterValue(minutes.left, minutes.estimate);
      return minutes.endsAt === undefined ? left : `${left}, ends ${clock24(minutes.endsAt)}`;
    }
    case 'over':
      return `${durationSpoken(minutes.soFar)} so far, estimate ${minutes.estimate}`;
    case 'countUp':
      return `${durationSpoken(minutes.soFar)} so far`;
  }
}

/**
 * The lit block on Today: "Now: Write the question. Step 2 of 3 of Write the
 * school email. 18 of 25 minutes left, ends 10:23. Note: When is the
 * permission slip due?"
 */
export function litLabel(now: SpokenNow): string {
  const lead = `${leadOf(now)}: ${now.step}.`;
  const where = now.position
    ? ` Step ${now.position.number} of ${now.position.count} of ${now.title}.`
    : '';
  const note = now.note ? ` Note: ${now.note}` : '';
  return `${lead}${where} ${minutesSpoken(now.minutes)}.${note}`;
}

/**
 * The capsule: "Now: Write the question, step 2 of 3 of Write the school
 * email. 18 of 25 minutes left, ends 10:23."
 *
 * It says Now, or Paused for a pause the person made. For a session the app
 * closed itself it says "Timer stopped", Today's words, though the capsule
 * draws "Stopped" in the room it has (answer 16; SPEC 4, "Spoken label").
 */
export function capsuleLabel(now: SpokenNow): string {
  const where = now.position
    ? `, step ${now.position.number} of ${now.position.count} of ${now.title}`
    : '';
  const lead = now.lead === T.timerStopped ? T.timerStopped : now.paused ? T.paused : T.now;
  return `${lead}: ${now.step}${where}. ${minutesSpoken(now.minutes)}.`;
}

/**
 * Focus's context line, a heading: "Focus, Write the school email, step 2 of
 * 3". Paused, the lead stands where Focus does, as it is drawn (answer 17):
 * "Paused, Write the school email, step 2 of 3".
 */
export function focusContextLabel(
  title: string,
  position: { number: number; count: number } | undefined,
  lead?: string,
) {
  const head = lead ?? T.focus;
  return position
    ? `${head}, ${title}, step ${position.number} of ${position.count}`
    : `${head}, ${title}`;
}

// ---------------------------------------------------------------- nothing running

/** "Nothing running, free until 10:30". */
export function nothingRunningLabel(freeUntil: Date | undefined): string {
  return freeUntil === undefined
    ? T.nothingRunning
    : `${T.nothingRunning}, free until ${clock24(freeUntil)}`;
}

/**
 * The unlit item: "First on today's list: Write the school email. Starts with
 * Find the school address. 3 steps, 25 minutes, would end about 10:23".
 */
export function idleItemLabel(item: {
  title: string;
  firstStep: string | undefined;
  stepsLeft: number;
  minutes: number | undefined;
  endsAbout: Date | undefined;
}): string {
  const parts: string[] = [];
  if (item.stepsLeft > 0) parts.push(item.stepsLeft === 1 ? '1 step' : `${item.stepsLeft} steps`);
  if (item.minutes !== undefined) parts.push(durationSpoken(item.minutes));
  if (item.endsAbout !== undefined) parts.push(wouldEndAbout(item.endsAbout));
  const starts = item.firstStep ? ` Starts with ${item.firstStep}.` : '';
  const meta = parts.length > 0 ? ` ${parts.join(', ')}` : '';
  return `${T.firstOnList}: ${item.title}.${starts}${meta}`.trimEnd();
}

/**
 * The line under the question before Delete (plan section 11). It says
 * plainly what goes: the task, with its steps and its note where it has them
 * (answer 11). It no longer says there is no Undo, because there is one.
 * Undrawn word for word: a proposal.
 */
export function deleteLine(hasSteps: boolean, hasNote = false): string {
  const parts = [hasSteps ? 'its steps' : undefined, hasNote ? 'its note' : undefined].filter(
    (part): part is string => part !== undefined,
  );
  return parts.length === 0 ? 'The task goes.' : `The task goes, with ${parts.join(' and ')}.`;
}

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

/**
 * What Settings holds, by name, and Me's one line about backups (ADR-060). The words of
 * the pages themselves are in keep-words.ts.
 */
export const KEEP = {
  passcode: 'Passcode',
  locks: 'When it locks',
  backups: 'Backups',
  display: 'Display',
  data: 'Your data',
  save: 'Save a backup',
  notNow: 'Not now',
  /** Answer 135: the date of the last one, and never a count of days since. */
  another: (on: string) => `Last backup was ${on}. Worth saving another.`,
  first:
    'No backup yet. The only copy Adnotia keeps of what you have entered is in this browser. One step saves a file you can restore from.',
} as const;

/** Home (ADR-058). All of it is new wording. */
export const HOME = {
  name: 'Home',
  question: 'What would help right now?',
  /** What somebody might say, and what the tool behind it does. */
  needs: {
    start: { say: 'I can’t get started', line: 'One small thing, for a few minutes' },
    full: { say: 'My head is full', line: 'Write it down, and let go of it' },
    settle: { say: 'I can’t settle', line: 'A short practice, read as you go' },
    forget: { say: 'Things slip my mind', line: 'Tie it to something you already do' },
    sleep: { say: 'I’m not sleeping well', line: 'Write down how the nights go' },
  },
  yours: 'Your tools',
  none: 'The tools you use are kept here.',
  change: 'Change what is here',
  kept: 'What is on Home',
  keptHelp:
    'Using a tool puts it here. Take one off and everything you wrote in it stays, in Tools.',
} as const;

/** The tools, by name, wherever they are listed (ADR-058). */
export const TOOLS = {
  free: 'All of these are free, and you can open any of them now.',
  groups: { going: 'Getting going', body: 'Body and mind', care: 'Appointments' },
  /** Tasks, before it is first used: how it goes, and two ways in (ADR-059). */
  tasksHow: [
    'Write down one thing for today.',
    'Start it. It stays in sight until you are done.',
    'Anything else on your mind can wait in the inbox.',
  ],
  tasksWrite: 'Write one down',
  tasksOpen: 'Have a look first',
  allTasks: 'All tasks',
  names: {
    timer: 'Focus timer',
    tasks: 'Tasks',
    routines: 'Routines',
    plans: 'If-then plans',
    mindfulness: 'Mindfulness',
    exercise: 'Exercise',
    sleep: 'Sleep',
    medication: 'Medication',
    preparation: 'Preparing for an assessment',
  },
  lines: {
    timer: 'One thing, for a few minutes, with the time where you can see it',
    tasks: 'Things to do, in small steps, with a clock for the one you are on',
    routines: 'The same steps in the same order, one at a time',
    plans: 'Decide now what will remind you later',
    mindfulness: 'Three short practices, as words and a timer',
    exercise: 'Note what you did. There is no target',
    sleep: 'When you went to bed, when you woke, and how the night went',
    medication: 'A daily record to take to your prescriber',
    preparation: 'Write down examples while they are fresh',
  },
  /** On a tool's "⋯": what turning it off is, now that every tool is always there. */
  takeOff: 'Take it off Home',
  takeOffLine: 'Everything you wrote in it stays, in Tools.',
  takenOff: 'Taken off Home',
  putOn: 'Put it on Home',
  putOnLine: 'What you wrote in it is still here.',
  /** Said where a tool has been given no tier. */
  noTier: 'Nobody has yet looked at how good the evidence for this is, for adults with ADHD.',
} as const;

/** The clock of the Focus timer or a practice, wherever it shows (ADR-058). */
export const CLOCK = {
  rest: 'Break',
  left: (n: number) => `${n} min left`,
  up: 'Time is up',
  running: (name: string, left: number, at: Date) =>
    `Now: ${name}. ${left === 1 ? '1 minute' : `${left} minutes`} left, ends ${clock24(at)}.`,
  over: (name: string) => `${name}. Time is up.`,
} as const;

/** Learn (ADR-058, design/lantern/app/library.md section 4). */
export const LEARN = {
  name: 'Learn',
  line: 'How we know what helps, and how sure we are.',
  each: 'What the evidence says about each tool',
  words: 'How sure we are',
  wordsLine: 'What Established, Promising and Plausible mean here',
  notHere: 'What is not here',
  notHereLine: 'Things people ask about that this app does not include, and why',
  assessing: 'Is a formal assessment worth seeking?',
  assessingLine: 'What seeking an assessment involves',
} as const;

/** Sleep's own words that the first build did not have. */
export const SLEEP = {
  lastNight: 'The night that ended on this day. Saved as you go.',
  thisOne: 'Last night. Saved as you go.',
  how: { title: 'How the night went', line: 'Slow to drop off, woke in the night, and so on' },
  records: 'Past nights',
  recordsLine: 'Look back, change one, or fill one in',
  addNight: 'Fill in another night',
  noRecordsLine: 'Each night you write down shows up here.',
} as const;

/**
 * What the app's page calls its link out, and where it goes. The app's page
 * (src/kernel/shell/crisis.ts) writes both inline; tests/bench holds these to
 * it word for word.
 */
export const CRISIS_LINK = {
  text: 'Open findahelpline.com',
  href: 'https://findahelpline.com',
} as const;

// ------------------------------------------------- the idle lantern's sentences

/** "Free until 14:00", the sentence when nothing is planned before then. */
export const freeUntil = (at: Date) => `Free until ${clock24(at)}`;
/** "Pick up Sam at 15:30", under it. */
export const taskAt = (title: string, at: Date) => `${title} at ${clock24(at)}`;
export const wouldEndAbout = (at: Date) => `would end about ${clock24(at)}`;
export const untilSpoken = (end: Date) => `until ${clock24(end)}`;
export const startsSpoken = (start: Date, inMinutes: number) =>
  `starts at ${clock24(start)}, in ${durationSpoken(inMinutes)}`;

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
  tierProposed: 'Every tier here is a proposal.',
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
  sheet: 'For your prescriber',
  sheetLine: 'The days you logged, on a sheet to print or show',
  records: 'Past days',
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
  saved: 'Saved.',
  savedLine: 'Saved',
  undo: (what: string) => `Undo: ${what}`,
  /** A follow-up as it appears: "Roughly when, time, not set." */
  followUp: (label: string) => `${label}, time, not set.`,
} as const;
