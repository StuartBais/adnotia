// The app's rules, as pure functions of the stored document and an injected
// moment (design/lantern/PROTOTYPE-PLAN.md section 7). No DOM, no clock of
// their own: every screen and every test asks these. Written in the prototype
// and moved out of it (BUILD-PLAN.md section 10, step 7), because the phone app
// uses them whatever draws its screens.
//
// What the shared domains have no place for lives in `domains.bench`, one versioned object
// beside the shared domains, written in the same write as the task it goes
// with (plan section 4). The task model has no paused state, no set aside and
// no order for passed slots (gaps G1, G3 and G4); those are worked out here,
// and the phone app will need real answers to them. The key keeps the
// prototype's name because people have data under it: a place of its own in the
// record is a schema version, with a decision record first.

import * as model from '../domains/tasks';
import type { Task, When } from '../domains/tasks';
import { resolve as rewardOptions } from '../domains/options';
import {
  SMALL_HOURS_UNTIL,
  fromMinutes,
  isIsoDate,
  loggingDay,
  parseIsoDate,
  toMinutes,
  type IsoDate,
} from '../kernel/dates';
import type { ChildProfile, DomainsState } from '../kernel/store';
import { lastInstantOf, loggingDayStart } from './day';
import {
  clock24,
  dotted,
  durationSpoken,
  estimateWords,
  inDuration,
  minutesLeft,
  minutesSoFar,
  ofEstimate,
} from './format';
import type { Children } from './held';
import { LOCK_RULES, type LockRule } from './safe';
import { T } from './strings';

const MINUTE = 60_000;

/**
 * Fifteen minutes, three times over: the margin before a forgotten clock is
 * closed, how soon a booked item counts as starting, and how long away still
 * restores exactly where the person was. SPEC 4, 9.8 and owner question 4.
 */
export const MARGIN_MINUTES = 15;
const MARGIN = MARGIN_MINUTES * MINUTE;

type Timed = Extract<When, { kind: 'timed' }>;
export type TimedTask = Task & { when: Timed };

// ---------------------------------------------------------------- the state

export type Tab = 'home' | 'tools' | 'learn';
export type TaskList = 'inbox' | 'today' | 'coming' | 'done';
export type DrawerPosition = 'lip' | 'folded' | 'half' | 'open';

/** A page pushed on the current tab. */
export type Page =
  /** Tasks' own page: the lantern, or what is first on today's list. */
  | { kind: 'day' }
  /** Every task, by list. */
  | { kind: 'lists' }
  | { kind: 'task'; id: string }
  /** Which tools are on Home, to take one off. */
  | { kind: 'kept' }
  /** What Tasks is, before it is first used. */
  | { kind: 'tasks' }
  | { kind: 'me' }
  | { kind: 'crisis' }
  | BookPage;

/** The tools (ADR-058), in the order they are listed. */
export type ToolId = OpenTool | 'medication';
/**
 * Those that are kept by using them. Medication asks its own question first. Family is
 * a place with tools of its own in it, listed as one (ADR-061).
 */
export type OpenTool =
  | 'timer'
  | 'tasks'
  | 'routines'
  | 'plans'
  | 'mindfulness'
  | 'exercise'
  | 'sleep'
  | 'preparation'
  | 'family';

/** Every tool's pages but Tasks', Learn's, and Settings. Their code comes after the app has opened. */
export type BookPage = LogPage | KitPage | LearnPage | KeepPage | FamilyPage | { kind: 'about' };

/**
 * Family (ADR-061): the children, each child's own pages, and what there is to read.
 * `id` is the child's, and `of` a note's or a routine's. Every kind begins "family".
 */
export type FamilyPage =
  | { kind: 'family' }
  | { kind: 'familyNew' }
  | { kind: ChildPageKind; id: string }
  | { kind: 'familyNote' | 'familyRoutine'; id: string; of: string }
  | { kind: 'familyRead'; id: string };

export type ChildPageKind =
  | 'familyChild'
  | 'familyNotes'
  | 'familySheet'
  | 'familyRoutines'
  | 'familyNewRoutine'
  | 'familySchedule'
  | 'familyPair'
  | 'familyChart';

/** Settings and the pages under it (ADR-060). */
export type KeepPage =
  | { kind: 'settings' }
  | { kind: 'passcode' }
  | { kind: 'locks' }
  | { kind: 'backups' }
  | { kind: 'display' }
  | { kind: 'data' };

/** The pages of the tools that hold no day of questions. */
export type KitPage =
  | { kind: 'timer' }
  | { kind: 'plans' }
  | { kind: 'mindfulness' }
  | { kind: 'practice'; id: string }
  | { kind: 'exercise' }
  | { kind: 'preparation' }
  | { kind: 'childhood' }
  | { kind: 'prepSheet' }
  | { kind: 'routines' }
  | { kind: 'routine'; id: string }
  | { kind: 'newRoutine' };

/** The pages about evidence. `evidence` is one tool's own. */
export type LearnPage =
  | { kind: 'words' }
  | { kind: 'notHere' }
  | { kind: 'excluded'; id: string }
  | { kind: 'assessing' }
  | { kind: 'evidence'; id: Exclude<ToolId, 'family'> };

/** The pages of the tools that keep a day. Their code comes when it is wanted. */
export type LogPage = MedicationPage | SleepPage;

export type SleepPage =
  | { kind: 'sleep' }
  | { kind: 'sleepDay'; date: IsoDate }
  | { kind: 'sleepRecords' }
  | { kind: 'sleepAbout' };

/**
 * The medication log's pages, behind Medication in Tools and on Today. `medication` is
 * the door while the log is off and its index once it is on; the rest are
 * under it (design/lantern/app/medication-sleep.md). `logSheet` is the Daily
 * record page and the four after it are under that one (report.md).
 */
export type MedicationPage =
  | { kind: 'medication' }
  | { kind: 'logDay'; date: IsoDate }
  | { kind: 'logRecords' }
  | { kind: 'logSheet' }
  | { kind: 'logOverall' }
  | { kind: 'logQuestions' }
  | { kind: 'logNotes' }
  | { kind: 'logPaper' }
  | { kind: 'logBefore' }
  | { kind: 'logAbout' };

const SLEEP_PAGES: readonly string[] = ['sleep', 'sleepDay', 'sleepRecords', 'sleepAbout'];
const MEDICATION_PAGES: readonly string[] = [
  'medication',
  'logDay',
  'logRecords',
  'logSheet',
  'logOverall',
  'logQuestions',
  'logNotes',
  'logPaper',
  'logBefore',
  'logAbout',
];

export const isSleepPage = (page: Page): page is SleepPage => SLEEP_PAGES.includes(page.kind);
export const isMedicationPage = (page: Page): page is MedicationPage =>
  MEDICATION_PAGES.includes(page.kind);
export const isLogPage = (page: Page): page is LogPage =>
  isSleepPage(page) || isMedicationPage(page);

const KIT_PAGES: readonly string[] = [
  'timer',
  'plans',
  'mindfulness',
  'practice',
  'exercise',
  'preparation',
  'childhood',
  'prepSheet',
  'routines',
  'routine',
  'newRoutine',
];
const LEARN_PAGES: readonly string[] = ['words', 'notHere', 'excluded', 'assessing', 'evidence'];
const KEEP_PAGES: readonly string[] = [
  'settings',
  'passcode',
  'locks',
  'backups',
  'display',
  'data',
];

export const isKitPage = (page: Page): page is KitPage => KIT_PAGES.includes(page.kind);
export const isLearnPage = (page: Page): page is LearnPage => LEARN_PAGES.includes(page.kind);
export const isKeepPage = (page: Page): page is KeepPage => KEEP_PAGES.includes(page.kind);
export const isFamilyPage = (page: Page): page is FamilyPage => page.kind.startsWith('family');
/** One child's: it goes when they do. */
export const isChildPage = (page: Page): page is Extract<FamilyPage, { id: string }> =>
  isFamilyPage(page) && 'id' in page && page.kind !== 'familyRead';
export const isBookPage = (page: Page): page is BookPage =>
  isLogPage(page) ||
  isKitPage(page) ||
  isLearnPage(page) ||
  isKeepPage(page) ||
  isFamilyPage(page) ||
  page.kind === 'about';

/** Whether the page is Tasks' own, where its drawer and capture are (ADR-058). */
export const isTasksPage = (page: Page | undefined): boolean =>
  page?.kind === 'day' || page?.kind === 'lists' || page?.kind === 'task';

/** Where the person was, written on hide and on a page change. */
export interface AppUi {
  at: string;
  tab: Tab;
  stack: Page[];
  focus?: { returnTo: Tab };
  list: TaskList;
  scroll: Record<string, number>;
}

/**
 * The owner's switches (plan section 4). There were four: what a session the
 * app closed reads is no longer one (answers 16 and 48).
 */
export interface AppSettings {
  places: 'charcoal' | 'white';
  motion: 'system' | 'reduced';
  /** When a passcode locks it by itself. Absent is after five minutes away. */
  locks?: LockRule;
}

export interface AppDrafts {
  capture?: { text: string; to: 'inbox' | 'today' };
  fields: Record<string, string>;
}

/** A number of days up to today, everything, or since the last appointment. */
export type LogCover = 'since' | 'all' | number;

/**
 * A length of time counting down: the Focus timer's stretch or its break, or a
 * mindfulness practice. It is worked out from when it began, so nothing has to
 * run for it to be right. One at a time, and kept with where the person is, so
 * a backup never starts one (ADR-058). The rules are in clocks.ts.
 */
export interface Clock {
  tool: 'timer' | 'mindfulness';
  startedAt: string;
  minutes: number;
  /** A break between stretches. */
  rest?: true;
  /** What the stretch is on, in the person's words, or the practice's own name. */
  what?: string;
  /** Which practice. */
  practice?: string;
}

export interface AppState {
  [key: string]: unknown;
  version: 1;
  /** The logging day the day-scoped fields belong to. */
  day: IsoDate;
  /** Gap G1: the person let a paused task go. */
  setAside?: { taskId: string; at: string };
  /** A session the app closed itself. */
  closedByApp?: { taskId: string; at: string };
  /** Gap G5: the last moment the app was open, written on hide. */
  away?: { since: string };
  /** Gap G3: ids whose slot passed today, in the order they passed. Day-scoped. */
  passed: string[];
  /**
   * Tasks with no date that had one on a day now over. They stand first in what was
   * written down, and nothing says why. Absent with none.
   */
  dated?: readonly string[];
  /** Day-scoped, kept separately for running and idle. */
  drawer: { running: 'folded' | 'open'; idle: 'half' | 'folded' | 'open' };
  ui?: AppUi;
  drafts: AppDrafts;
  settings: AppSettings;
  /**
   * The person said yes to the medication log. Absent until then and once it is
   * turned off, which leaves the log itself where it is.
   */
  medicationOn?: boolean;
  /**
   * The tools on Home, Medication aside, whose own answer is above. Using one
   * puts it there and nothing else does but the person (ADR-058).
   */
  tools?: readonly OpenTool[];
  /** Those the person took off Home, which using them does not put back (ADR-064). */
  off?: readonly OpenTool[];
  /** Those that have been started or written in, whether or not anything is held now. */
  used?: readonly OpenTool[];
  /** The Focus timer's clock or a practice's, while there is one. */
  clock?: Clock;
  /** The days the clinician's sheet covers. Absent is the last 30. */
  logCover?: LogCover;
}

/**
 * `children` is not one of the domains: held.ts puts it beside them as they are read,
 * and back in the children's own profiles as they are written. Absent with no child.
 * `observations` is there only in the view of one child that family.ts makes.
 */
export type AppDomains = DomainsState & {
  bench: AppState;
  children?: Children;
  observations?: ChildProfile['observations'];
};

export const DEFAULT_SETTINGS: Readonly<AppSettings> = Object.freeze({
  places: 'charcoal',
  motion: 'system',
});

export const DEFAULT_DRAWER: AppState['drawer'] = Object.freeze({
  running: 'folded',
  idle: 'half',
});

/**
 * A day no logging day can equal, so the day boundary runs once on data that
 * has not been seen by these rules before and puts it in order.
 */
const NO_DAY = '';

export function defaultApp(day: IsoDate): AppState {
  return {
    version: 1,
    day,
    passed: [],
    drawer: { ...DEFAULT_DRAWER },
    drafts: { fields: {} },
    settings: { ...DEFAULT_SETTINGS },
  };
}

// ---------------------------------------------------------------- time

/** When a booked slot starts. A time before 04:00 is in the night after its day. */
export function slotStart(when: Timed): Date {
  const minutes = toMinutes(when.time) ?? 0;
  const day = parseIsoDate(when.date);
  const night = minutes < SMALL_HOURS_UNTIL * 60 ? 1 : 0;
  return new Date(day.getFullYear(), day.getMonth(), day.getDate() + night, 0, minutes);
}

/**
 * The time "Today at a time" books when the task has none of its own (answer
 * 12): the next :00 or :30 at least five minutes ahead; when none is left
 * before the day ends at 04:00, the next five-minute mark; and when that is
 * gone too, nothing, and the row is not offered. Never a time that has
 * passed: between 00:00 and 04:00 it is a clock time still ahead tonight,
 * which a slot on the app's day already means (slotStart).
 */
export function nextBookable(now: Date): string | undefined {
  const DAY = 24 * 60;
  const ends = DAY + SMALL_HOURS_UNTIL * 60;
  const clock = now.getHours() * 60 + now.getMinutes();
  const at = clock < SMALL_HOURS_UNTIL * 60 ? clock + DAY : clock;
  const half = Math.ceil((at + 5) / 30) * 30;
  const five = Math.floor(at / 5) * 5 + 5;
  const mark = half < ends ? half : five < ends ? five : undefined;
  return mark === undefined ? undefined : fromMinutes(mark % DAY);
}

export function slotEnd(when: Timed): Date {
  return new Date(slotStart(when).getTime() + when.durationMinutes * MINUTE);
}

const isTimed = (task: Task): task is TimedTask => task.when.kind === 'timed';
const isTop = (task: Task): boolean => task.parentId === undefined;
export const openSession = (task: Task) =>
  task.sessions.find((session) => session.stop === undefined);

function startedOn(task: Task, day: IsoDate): boolean {
  return task.sessions.some((session) => loggingDay(new Date(session.start)) === day);
}

/** Whether anything at all has today's date, done or not. */
function hasToday(state: AppDomains, day: IsoDate): boolean {
  return state.tasks.some(
    (task) => isTop(task) && task.when.kind !== 'none' && task.when.date === day,
  );
}

// ---------------------------------------------------------------- the present

export type Present =
  | { kind: 'running'; task: Task }
  | { kind: 'paused'; task: Task; closedByApp: boolean }
  | { kind: 'none' };

/**
 * Running is the task with an open session. Paused, when nothing runs, is the
 * task most recently worked on today, found by the latest stop on today's
 * logging day across every top-level task, done ones included. It is paused
 * only if that task is not done and was not set aside at or after that stop.
 * So paused ends by itself at 04:00, when anything else starts (and stays
 * ended once that other task is done), and when it is set aside (SPEC 4 "What
 * paused means"). Ticking a task off is not working on it: no session, no stop.
 */
export function present(state: AppDomains, now: Date): Present {
  const running = model.running(state.tasks);
  if (running) return { kind: 'running', task: running };

  const today = loggingDay(now);
  let latest: { task: Task; stop: number } | undefined;
  for (const task of state.tasks) {
    if (!isTop(task)) continue;
    for (const session of task.sessions) {
      if (session.stop === undefined) continue;
      const stop = Date.parse(session.stop);
      if (loggingDay(new Date(stop)) !== today) continue;
      if (!latest || stop > latest.stop) latest = { task, stop };
    }
  }
  if (!latest || latest.task.doneAt !== undefined) return { kind: 'none' };

  const aside = state.bench.setAside;
  if (aside?.taskId === latest.task.id && Date.parse(aside.at) >= latest.stop) {
    return { kind: 'none' };
  }
  const closed = state.bench.closedByApp;
  return {
    kind: 'paused',
    task: latest.task,
    closedByApp: closed?.taskId === latest.task.id && Date.parse(closed.at) === latest.stop,
  };
}

// ---------------------------------------------------------------- steps

export interface StepFacts {
  steps: Task[];
  /** The first step not done, by order. None for a task with no steps, or all done. */
  current: Task | undefined;
  /** "step 2 of 3", when there is a current step. */
  position: { number: number; count: number } | undefined;
  /** The done step just before the current one, for Focus's disc. */
  previousDone: Task | undefined;
  /** "After this". */
  after: Task | undefined;
  /** Step done reads "Done" on the last step, and for a task with no steps. */
  isLast: boolean;
  /** Steps not done. */
  left: number;
}

export function stepFacts(tasks: readonly Task[], task: Task): StepFacts {
  const steps = model.stepsOf(tasks, task.id);
  const index = steps.findIndex((step) => step.doneAt === undefined);
  const current = index === -1 ? undefined : steps[index];
  const previousDone = index === -1 ? steps[steps.length - 1] : steps[index - 1];
  const after =
    index === -1 ? undefined : steps.slice(index + 1).find((s) => s.doneAt === undefined);
  return {
    steps,
    current,
    position: current ? { number: index + 1, count: steps.length } : undefined,
    previousDone,
    after,
    isLast: after === undefined,
    left: steps.filter((step) => step.doneAt === undefined).length,
  };
}

// ---------------------------------------------------------------- the clock

/**
 * The estimate the bar measures: the task's own, else a booked item's slot
 * length (gap G6). None at zero, so nothing divides by it.
 */
export function estimateOf(task: Task): number | undefined {
  const estimate =
    task.estimateMinutes ?? (task.when.kind === 'timed' ? task.when.durationMinutes : undefined);
  return estimate !== undefined && estimate > 0 ? estimate : undefined;
}

export interface TimeFacts {
  /** Minutes worked across every session, fractional. */
  worked: number;
  /** "7 min so far": whole minutes, rounded down. */
  soFar: number;
  estimate: number | undefined;
  /** "18 min left": rounded up, so it never reads 0. Absent once used up. */
  left: number | undefined;
  usedUp: boolean;
  /** When the estimate runs out in the open session. Fixed for the session. */
  estimateEnd: Date | undefined;
  /** "ends 10:23": the estimate's end while it is not used up. */
  endsAt: Date | undefined;
  /** The bar: the share left, 1 to 0. With no estimate there is no bar to fill. */
  fill: number;
  /** The same, stepped with the minute figure, for Reduce Motion. */
  fillMinute: number;
}

const clamp = (value: number) => Math.min(1, Math.max(0, value));

export function timeFacts(task: Task, now: Date): TimeFacts {
  const worked = model.minutesWorked(task, now);
  const soFar = Math.floor(worked);
  const estimate = estimateOf(task);
  if (estimate === undefined) {
    return {
      worked,
      soFar,
      estimate,
      left: undefined,
      usedUp: false,
      estimateEnd: undefined,
      endsAt: undefined,
      fill: 0,
      fillMinute: 0,
    };
  }

  const usedUp = worked >= estimate;
  const left = usedUp ? undefined : Math.ceil(estimate - worked);
  const open = openSession(task);
  let estimateEnd: Date | undefined;
  if (open) {
    const before = model.minutesWorked(
      { ...task, sessions: task.sessions.filter((session) => session !== open) },
      now,
    );
    estimateEnd = new Date(Date.parse(open.start) + (estimate - before) * MINUTE);
  }
  return {
    worked,
    soFar,
    estimate,
    left,
    usedUp,
    estimateEnd,
    endsAt: usedUp ? undefined : estimateEnd,
    fill: usedUp ? 0 : clamp((estimate - worked) / estimate),
    fillMinute: left === undefined ? 0 : clamp(left / estimate),
  };
}

export type BarState = 'burn' | 'paused' | 'over';

/**
 * How the bar is drawn (plan section 10, SPEC 9.2). None with no estimate: there is
 * no length to show the share of, and "7 min so far" says all there is.
 */
export function barState(
  paused: boolean,
  facts: TimeFacts,
  byMinute = false,
): { state: BarState; p: number; frozen: boolean } | undefined {
  const p = byMinute ? facts.fillMinute : facts.fill;
  if (facts.estimate === undefined) return undefined;
  if (facts.usedUp) return { state: 'over', p: 0, frozen: paused };
  return paused ? { state: 'paused', p, frozen: true } : { state: 'burn', p, frozen: false };
}

/**
 * The minutes row, as SPEC 4's state table and 5.7c write it: the figure, and
 * the rest beside it. `time` is terracotta, a clock running; `still` is white.
 * Never "0 min left", and paused has no end time.
 */
export function minutesWords(
  paused: boolean,
  facts: TimeFacts,
): { main: string; rest: string | undefined; tone: 'time' | 'still' } {
  const tone = paused ? 'still' : 'time';
  if (facts.estimate === undefined)
    return { main: minutesSoFar(facts.soFar), rest: undefined, tone };
  if (facts.usedUp) {
    return paused
      ? { main: estimateWords(facts.estimate), rest: undefined, tone }
      : { main: minutesSoFar(facts.soFar), rest: estimateWords(facts.estimate), tone };
  }
  const left = minutesLeft(facts.left ?? 0);
  if (paused || facts.endsAt === undefined)
    return { main: left, rest: ofEstimate(facts.estimate), tone };
  return {
    main: left,
    rest: dotted(ofEstimate(facts.estimate), `ends ${clock24(facts.endsAt)}`),
    tone,
  };
}

// ---------------------------------------------------------------- the rest of today

export interface RestOfToday {
  /** Booked items, by when they start. */
  later: TimedTask[];
  /** Passed slots first, in the order they passed, then the person's own order. */
  anytime: Task[];
  /** Only with "List what got done today" on. */
  done: Task[] | undefined;
  /** The next booked item to start, which alone carries its "in" line. */
  next: { task: TimedTask; inMinutes: number } | undefined;
}

export interface RestOptions {
  /** Tasks › Today lists the present task too, with its Now tag. */
  includePresent?: boolean;
  /** The half drawer leaves out the item the idle lantern lights. */
  exclude?: string;
  /** Rows ticked since the list was opened stay where they were. */
  keep?: ReadonlySet<string>;
  /**
   * Tasks › Today lists what got done today whatever the reward option says
   * (SPEC 5.6); the drawer lists it only with "List what got done today" on.
   */
  done?: boolean;
}

export function restOfToday(state: AppDomains, now: Date, options: RestOptions = {}): RestOfToday {
  const today = loggingDay(now);
  const keep = options.keep ?? new Set<string>();
  const current = present(state, now);
  const presentId = options.includePresent || current.kind === 'none' ? undefined : current.task.id;

  const listed = state.tasks.filter(
    (task) =>
      isTop(task) &&
      task.when.kind !== 'none' &&
      task.when.date === today &&
      (task.doneAt === undefined || keep.has(task.id)) &&
      task.id !== presentId &&
      task.id !== options.exclude,
  );

  const later = listed
    .filter(isTimed)
    .sort((a, b) => slotStart(a.when).getTime() - slotStart(b.when).getTime());

  const anytimeAll = listed.filter((task) => task.when.kind === 'anytime');
  const byId = new Map(anytimeAll.map((task) => [task.id, task]));
  const passedFirst = state.bench.passed.flatMap((id) => byId.get(id) ?? []);
  const anytime = [...passedFirst, ...anytimeAll.filter((task) => !passedFirst.includes(task))];

  const done =
    options.done || rewardOptions(state.rewards, { kind: 'day' }).doneList
      ? state.tasks
          .filter(
            (task) =>
              isTop(task) &&
              task.doneAt !== undefined &&
              !keep.has(task.id) &&
              loggingDay(new Date(task.doneAt)) === today,
          )
          .sort((a, b) => Date.parse(a.doneAt!) - Date.parse(b.doneAt!))
      : undefined;

  const upcoming = later.find(
    (task) => task.doneAt === undefined && slotStart(task.when).getTime() > now.getTime(),
  );
  return {
    later,
    anytime,
    done,
    next: upcoming && {
      task: upcoming,
      inMinutes: Math.ceil((slotStart(upcoming.when).getTime() - now.getTime()) / MINUTE),
    },
  };
}

// ---------------------------------------------------------------- the Next line

export type NextRow =
  'undo' | 'soon' | 'underway' | 'passed' | 'next' | 'anytime' | 'later' | 'nothing';

/** What the folded drawer's two lines say (SPEC 9.8), and Focus's foot with them. */
export interface NextLine {
  kind: 'line';
  row: NextRow;
  taskId: string | undefined;
  /** Line 2's title, or the six-second line's second line. */
  title: string;
  /** The booked time as stored, for line 2's time column. */
  time: string | undefined;
  /** "in 25 min", for soon and next. */
  inMinutes: number | undefined;
  /** "until 10:40", for a slot under way. */
  until: Date | undefined;
  /** The six-second line's first line. */
  undo: string | undefined;
}

export type NextResult = NextLine | { kind: 'lip' };

/** A six-second line after an undoable tap (SPEC 9.8, the rows at the foot). */
export interface UndoLines {
  line1: string;
  line2: string;
  /** Line 1 says it all, so a handle of one line leaves line 2 to its spoken name (answer 63). */
  whole?: true;
}

function line(row: NextRow, fields: Partial<Omit<NextLine, 'kind' | 'row'>> & { title: string }) {
  return {
    kind: 'line',
    row,
    taskId: fields.taskId,
    title: fields.title,
    time: fields.time,
    inMinutes: fields.inMinutes,
    until: fields.until,
    undo: fields.undo,
  } satisfies NextLine;
}

/**
 * The six-second rows first; then, from the top: a booked item starting within
 * 15 minutes; a slot under way and not started; a passed slot at the top of
 * Anytime today; the next booked item; the first anytime item; and nothing
 * left. With nothing running or paused and nothing dated today, the drawer
 * rests at its lip. The present task is in no list, so the line names the true
 * next item, even on that item's own page.
 */
export function nextLine(state: AppDomains, now: Date, undo?: UndoLines): NextResult {
  if (undo) return line('undo', { undo: undo.line1, title: undo.line2 });

  const today = loggingDay(now);
  const at = now.getTime();
  const rest = restOfToday(state, now);
  const open = rest.later.filter((task) => task.doneAt === undefined);
  const future = open.filter((task) => slotStart(task.when).getTime() > at);

  const soon = future.find((task) => slotStart(task.when).getTime() - at <= MARGIN);
  if (soon) {
    return line('soon', {
      taskId: soon.id,
      title: soon.title,
      time: soon.when.time,
      inMinutes: Math.ceil((slotStart(soon.when).getTime() - at) / MINUTE),
    });
  }

  const underway = open.find(
    (task) =>
      slotStart(task.when).getTime() <= at &&
      at < slotEnd(task.when).getTime() &&
      !startedOn(task, today),
  );
  if (underway) {
    return line('underway', {
      taskId: underway.id,
      title: underway.title,
      time: underway.when.time,
      until: slotEnd(underway.when),
    });
  }

  const top = rest.anytime.find((task) => task.doneAt === undefined);
  if (top && state.bench.passed.includes(top.id)) {
    return line('passed', { taskId: top.id, title: top.title });
  }

  const next = future[0];
  if (next) {
    return line('next', {
      taskId: next.id,
      title: next.title,
      time: next.when.time,
      inMinutes: Math.ceil((slotStart(next.when).getTime() - at) / MINUTE),
    });
  }

  if (top) return line('anytime', { taskId: top.id, title: top.title });

  // A booked item whose slot has begun and was started earlier is still on
  // the list. No SPEC row covers it; it is named under the list's own heading.
  const begun = open[0];
  if (begun) return line('later', { taskId: begun.id, title: begun.title, time: begun.when.time });

  if (present(state, now).kind === 'none' && !hasToday(state, today)) return { kind: 'lip' };
  return line('nothing', { title: T.nothingElse });
}

/** Line 1's heading: "Next", "Anytime today", "Later today", "Rest of today". */
function section(next: NextLine): string {
  switch (next.row) {
    case 'undo':
      return next.undo ?? '';
    case 'soon':
    case 'underway':
    case 'next':
      return T.next;
    case 'passed':
    case 'anytime':
      return T.anytimeToday;
    case 'later':
      return T.laterToday;
    case 'nothing':
      return T.restOfToday;
  }
}

function whenWords(next: NextLine): string | undefined {
  if (next.inMinutes !== undefined) return inDuration(next.inMinutes);
  if (next.until !== undefined) return `until ${clock24(next.until)}`;
  return undefined;
}

function whenSpoken(next: NextLine): string | undefined {
  if (next.inMinutes !== undefined) return `in ${durationSpoken(next.inMinutes)}`;
  if (next.until !== undefined) return `until ${clock24(next.until)}`;
  return undefined;
}

/** The folded handle's two lines: "Next · in 25 min" over "10:30" "Call the dentist". */
export function handleLines(next: NextLine): {
  line1: string;
  time: string | undefined;
  title: string;
} {
  return {
    line1: dotted(section(next), whenWords(next)),
    time: next.time === undefined ? undefined : clock24(next.time),
    title: next.title,
  };
}

/**
 * The folded handle's spoken name: "Next, in 25 minutes: 10:30, Call the
 * dentist. Rest of today", or on 7c "Anytime today: Call the dentist. Rest of
 * today" (SPEC 11).
 */
export function handleLabel(next: NextLine): string {
  if (next.row === 'nothing') return `${T.nothingElse}. ${T.restOfToday}`;
  const head = [section(next), whenSpoken(next)].filter(Boolean).join(', ');
  const time = next.time === undefined ? '' : `${clock24(next.time)}, `;
  return `${head}: ${time}${next.title}. ${T.restOfToday}`;
}

/**
 * Focus's foot: the same rows on one line, "Later today" where the Next line
 * says "Next" (SPEC 5.4). "Later today · 10:30 Call the dentist · in 25 min",
 * read as "Later today: 10:30, Call the dentist, in 25 minutes".
 */
export function focusFoot(next: NextLine): { text: string; label: string } {
  const parts = focusFootParts(next);
  return { text: dotted(parts.head, parts.item, parts.when), label: parts.label };
}

/**
 * The foot's three parts as drawn: the heading, the item, and its "in" or
 * "until". A long title is cut inside the item, and the "in" part keeps its
 * place after it (SPEC 5.4).
 */
export function focusFootParts(next: NextLine): {
  head: string;
  item: string;
  when: string | undefined;
  label: string;
} {
  const head =
    next.row === 'soon' || next.row === 'underway' || next.row === 'next'
      ? T.laterToday
      : section(next);
  const time = next.time === undefined ? undefined : clock24(next.time);
  const item = time === undefined ? next.title : `${time} ${next.title}`;
  const spokenItem = time === undefined ? next.title : `${time}, ${next.title}`;
  const when = whenSpoken(next);
  return {
    head,
    item,
    when: whenWords(next),
    label: `${head}: ${spokenItem}${when === undefined ? '' : `, ${when}`}`,
  };
}

// ---------------------------------------------------------------- nothing running

/**
 * What the idle lantern lights (SPEC 5.7), for when nothing runs or is paused.
 *
 * 1. A booked item starting within 15 minutes, or whose slot is under way.
 * 2. The first item in Anytime today, in the person's own order.
 * 3. Anytime today empty, booked items still to come: "Free until 14:00".
 * 4. Nothing dated today: screen 7b.
 *
 * Two undrawn cases, each a proposal: a booked item whose slot began and was
 * started earlier is lit under rule 2 when nothing else is left; and when
 * everything dated today is done, rule 4 is returned with `somethingDone`, so
 * the screen need not say "Nothing planned for today" about a day that had a plan.
 */
export type IdleLantern =
  | { rule: 1; task: TimedTask; underway: boolean; start: Date; end: Date; inMinutes: number }
  | {
      rule: 2;
      task: Task;
      firstStep: string | undefined;
      stepsLeft: number;
      /** What is left of its estimate. */
      minutes: number | undefined;
      endsAbout: Date | undefined;
      freeUntil: Date | undefined;
    }
  | { rule: 3; task: TimedTask; at: Date }
  | { rule: 4; somethingDone: boolean };

export function idleLantern(state: AppDomains, now: Date): IdleLantern {
  const today = loggingDay(now);
  const at = now.getTime();
  const rest = restOfToday(state, now);
  const open = rest.later.filter((task) => task.doneAt === undefined);
  const future = open.filter((task) => slotStart(task.when).getTime() > at);

  const soon = future.find((task) => slotStart(task.when).getTime() - at <= MARGIN);
  const underway = open.find(
    (task) =>
      slotStart(task.when).getTime() <= at &&
      at < slotEnd(task.when).getTime() &&
      !startedOn(task, today),
  );
  const booked = soon ?? underway;
  if (booked) {
    const start = slotStart(booked.when);
    return {
      rule: 1,
      task: booked,
      underway: booked === underway && booked !== soon,
      start,
      end: slotEnd(booked.when),
      inMinutes: Math.max(0, Math.ceil((start.getTime() - at) / MINUTE)),
    };
  }

  const lit = (task: Task): IdleLantern => {
    const steps = stepFacts(state.tasks, task);
    const facts = timeFacts(task, now);
    const minutes = facts.left;
    return {
      rule: 2,
      task,
      firstStep: steps.current?.title,
      stepsLeft: steps.left,
      minutes,
      endsAbout: minutes === undefined ? undefined : new Date(at + minutes * MINUTE),
      freeUntil: future[0] && slotStart(future[0].when),
    };
  };

  const first = rest.anytime.find((task) => task.doneAt === undefined);
  if (first) return lit(first);
  if (future[0]) return { rule: 3, task: future[0], at: slotStart(future[0].when) };
  if (open[0]) return lit(open[0]);
  return { rule: 4, somethingDone: hasToday(state, today) };
}

/**
 * The status line's second part: "starts at 10:30, in 5 min", "until 10:40",
 * or "free until 10:30" (SPEC 5.7). Rule 3 says "Free until" in its sentence,
 * so its status line is "Nothing running" alone.
 */
export function idleStatus(idle: IdleLantern): string | undefined {
  switch (idle.rule) {
    case 1:
      return idle.underway
        ? `until ${clock24(idle.end)}`
        : `starts at ${clock24(idle.start)}, ${inDuration(idle.inMinutes)}`;
    case 2:
      return idle.freeUntil === undefined ? undefined : `free until ${clock24(idle.freeUntil)}`;
    case 3:
    case 4:
      return undefined;
  }
}

// ---------------------------------------------------------------- what was written down

/**
 * Everything with no date, for when today is empty. What was written today is first, so
 * it is there when somebody comes to look for it; then what was planned or started on an
 * earlier day; then the rest. Each is the newest first. `keep` holds rows ticked since
 * the page was opened.
 */
export function writtenDown(
  state: AppDomains,
  now: Date,
  keep: ReadonlySet<string> = new Set(),
): Task[] {
  const today = loggingDay(now);
  const dated = new Set(state.bench.dated);
  const place = (task: Task): number => {
    if (loggingDay(new Date(task.createdAt)) === today) return 0;
    const begun = task.sessions.some((session) => loggingDay(new Date(session.start)) < today);
    return begun || dated.has(task.id) ? 1 : 2;
  };
  return state.tasks
    .filter(
      (task) =>
        isTop(task) &&
        task.when.kind === 'none' &&
        (task.doneAt === undefined || keep.has(task.id)),
    )
    .reverse()
    .sort((a, b) => place(a) - place(b));
}

// ---------------------------------------------------------------- the capsule

/**
 * What is on screen, for the capsule's table. `today` is Tasks' own page, and
 * `place` a tab or Tasks' lists.
 */
export type View =
  { kind: 'today' } | { kind: 'focus' } | { kind: 'place' } | { kind: 'page'; page: Page };

export type CapsuleMode = 'button' | 'picture' | 'hidden';

/**
 * Where the capsule shows (SPEC 4 "Where it is shown and hidden"). Hidden with
 * nothing running or paused, in Focus, on the crisis page, on Today while the
 * lantern is on screen, on the present task's own page, and on the Focus timer's,
 * which says itself what starting it would stop. A button on the
 * places and their pages, on any other task's page, and on the open drawer over
 * any tab. Under a sheet raised from any of those, a picture only.
 */
export function capsuleMode(
  view: View,
  now: Present,
  drawer: DrawerPosition,
  sheetOpen: boolean,
): CapsuleMode {
  if (now.kind === 'none') return 'hidden';
  if (view.kind === 'focus') return 'hidden';
  if (view.kind === 'page' && (view.page.kind === 'crisis' || view.page.kind === 'timer')) {
    return 'hidden';
  }
  let mode: CapsuleMode = 'button';
  if (drawer !== 'open') {
    if (view.kind === 'today') mode = 'hidden';
    if (view.kind === 'page' && view.page.kind === 'task' && view.page.id === now.task.id) {
      mode = 'hidden';
    }
  }
  return mode === 'button' && sheetOpen ? 'picture' : mode;
}

/** Lifted on a charcoal place; plain charcoal on a white place and on the stone drawer. */
export function capsuleLook(
  places: AppSettings['places'],
  drawer: DrawerPosition,
): 'lifted' | 'plain' {
  return drawer !== 'open' && places === 'charcoal' ? 'lifted' : 'plain';
}

// ---------------------------------------------------------------- the drawer

export interface DrawerRule {
  mode: 'present' | 'idle' | 'lip';
  allowed: readonly DrawerPosition[];
  /** Where it rests now: the person's choice for the day if it is allowed. */
  position: DrawerPosition;
}

export interface DrawerOptions {
  /** Where the drawer is. Half is a resting place on Today alone. */
  view?: View;
  /** At accessibility text sizes the half drawer rests folded. */
  largeText?: boolean;
  /** Outside Tasks there is only the lip: the rest of today is a page of Tasks'. */
  outside?: boolean;
}

/**
 * Folded or open while something runs or is paused, so the step is never on
 * screen twice. Half, folded or open when idle on Today, half by default; on
 * places and the pages pushed on them, folded or open, folded always unless
 * pulled open (SPEC 9.8 "Resting places"). Only the lip when nothing has
 * today's date. At large text sizes the half drawer rests folded (SPEC 9.8 and
 * 5.7). When everything dated today is done, or all that is left is what Today
 * already shows, there is no half position either: it would hold nothing
 * (undrawn; a proposal).
 */
export function drawerPositions(
  state: AppDomains,
  now: Date,
  options: DrawerOptions = {},
): DrawerRule {
  if (options.outside) return { mode: 'lip', allowed: ['lip'], position: 'lip' };
  const chosen = state.bench.drawer;
  if (present(state, now).kind !== 'none') {
    return { mode: 'present', allowed: ['folded', 'open'], position: chosen.running };
  }
  const today = loggingDay(now);
  if (!hasToday(state, today)) return { mode: 'lip', allowed: ['lip'], position: 'lip' };

  const onToday = (options.view ?? { kind: 'today' }).kind === 'today';
  const rest = restOfToday(state, now);
  // What the lantern lights is above the drawer and not in it.
  const idle = idleLantern(state, now);
  const above = idle.rule === 4 ? undefined : idle.task.id;
  const left = [...rest.later, ...rest.anytime].some(
    (task) => task.doneAt === undefined && task.id !== above,
  );
  const allowed: DrawerPosition[] =
    onToday && left && !options.largeText ? ['half', 'folded', 'open'] : ['folded', 'open'];
  const position = allowed.includes(chosen.idle) ? chosen.idle : (allowed[0] as DrawerPosition);
  return { mode: 'idle', allowed, position };
}

// ---------------------------------------------------------------- time passing

/**
 * A clock left running in the background (SPEC 4). Once the app has been away
 * more than 15 minutes past the estimate's end, the session closes at the
 * moment the estimate ran out. With no estimate, or one already used up before
 * this session began, it closes at the last moment the app was open, once that
 * is 15 minutes past. If the page was killed before it could record when it
 * went away, nothing is closed. Nothing records or shows the time away.
 */
export function closeForgotten(
  state: AppDomains,
  now: Date,
): { state: AppDomains; closed: string | undefined } {
  const unchanged = { state, closed: undefined };
  const running = model.running(state.tasks);
  const away = state.bench.away;
  if (!running || !away) return unchanged;
  const open = openSession(running);
  if (!open) return unchanged;
  const since = Date.parse(away.since);
  const started = Date.parse(open.start);
  // A record from before this session began is not about this session.
  if (!(since >= started)) return unchanged;

  const end = timeFacts(running, now).estimateEnd?.getTime();
  let closeAt: number;
  if (end !== undefined && end > started) {
    if (now.getTime() - Math.max(since, end) <= MARGIN) return unchanged;
    closeAt = end;
  } else {
    if (now.getTime() - since <= MARGIN) return unchanged;
    closeAt = since;
  }

  const at = new Date(closeAt);
  return {
    state: {
      ...state,
      tasks: model.stopWork(state.tasks, running.id, at),
      bench: { ...state.bench, closedByApp: { taskId: running.id, at: at.toISOString() } },
    },
    closed: running.id,
  };
}

/**
 * The last moment the record shows the app open during a session that began
 * at `started`: when it went away, the last page change, or the last of the
 * task's steps ticked. With none of those, the session's own start, so a
 * session nobody saw end counts nothing it cannot vouch for.
 */
function lastSeen(state: AppDomains, task: Task, started: number): number {
  const moments = [
    state.bench.away?.since,
    state.bench.ui?.at,
    ...model.stepsOf(state.tasks, task.id).map((step) => step.doneAt),
  ]
    .map((moment) => (moment === undefined ? Number.NaN : Date.parse(moment)))
    .filter((moment) => moment >= started);
  return Math.max(started, ...moments);
}

/**
 * The logging-day boundary, at 04:00 (SPEC 5.7 "Coming back after time away").
 * Whatever was planned for a day that has passed goes back to the inbox. A
 * session still open from before today began is closed at its estimate's end,
 * or with no estimate at the last moment the app was open (`lastSeen`). Either
 * way it closes within its own logging day, so the days away are never counted
 * as time worked, nothing on the new day can call it paused, and no figure for
 * the time away can surface later, when the task is next started. The day's
 * own fields start again. Nothing is said about any of it.
 *
 * It runs whenever the stored day is not today's, which includes a clock moved
 * backwards and data these rules have not seen before.
 *
 * With `holding`, the app is in the person's hand as the day turns: the minute
 * tick at 04:00, not a return after time away. Nobody was away, so there are
 * no days away to keep out of the record, and a clock the person is watching
 * is not stopped under them. It keeps running into the new day; everything
 * else turns as usual. SPEC describes the boundary only for coming back; this
 * is the prototype's reading of it.
 */
export function dayBoundary(
  state: AppDomains,
  now: Date,
  options: { holding?: boolean } = {},
): AppDomains {
  const today = loggingDay(now);
  if (state.bench.day === today) return state;
  const boundary = loggingDayStart(today).getTime();
  let tasks: readonly Task[] = state.tasks;

  const running = model.running(tasks);
  const open = running && openSession(running);
  if (running && open && Date.parse(open.start) < boundary && !options.holding) {
    const started = Date.parse(open.start);
    const end = timeFacts(running, now).estimateEnd?.getTime();
    const closeAt = end !== undefined && end > started ? end : lastSeen(state, running, started);
    const ownDayEnds = lastInstantOf(loggingDay(new Date(started)));
    tasks = model.stopWork(
      tasks,
      running.id,
      new Date(Math.min(closeAt, ownDayEnds, now.getTime())),
    );
  }

  const past = tasks
    .filter(
      (task) => task.doneAt === undefined && task.when.kind !== 'none' && task.when.date < today,
    )
    .map((task) => task.id);
  // A clock kept running into the new day stays out of the inbox: what runs
  // is answered in one place, and the only list that carries it is today's,
  // with its Now tag (SPEC 4, 9.7). It moves to Anytime today.
  const stillRunning = model.running(tasks)?.id;
  for (const id of past) {
    tasks =
      options.holding && id === stillRunning
        ? model.schedule(tasks, id, { kind: 'anytime', date: today })
        : model.unschedule(tasks, id);
  }

  const back = new Set([...(state.bench.dated ?? []), ...past]);
  const dated = tasks
    .filter((task) => back.has(task.id) && task.doneAt === undefined && task.when.kind === 'none')
    .map((task) => task.id);

  // A mark made on the new day is about the new day: a forgotten clock closed
  // in the same wake at an estimate that ran out after 04:00 keeps its mark,
  // so "Timer stopped" still applies to it.
  const { setAside, closedByApp, ui: _ui, dated: _dated, ...kept } = state.bench;
  const onToday = (mark: { at: string } | undefined) =>
    mark !== undefined && loggingDay(new Date(mark.at)) === today;
  return {
    ...state,
    tasks,
    bench: {
      ...kept,
      ...(onToday(setAside) ? { setAside } : {}),
      ...(onToday(closedByApp) ? { closedByApp } : {}),
      ...(dated.length > 0 ? { dated } : {}),
      day: today,
      passed: [],
      drawer: { ...DEFAULT_DRAWER },
    },
  };
}

/**
 * A booked item whose slot ends unstarted loses its time and goes to the top
 * of Anytime today, unmarked (SPEC 9.8). Two that pass in one go are taken in
 * slot order, the earlier first; each is added after those that passed before.
 * The present task is never moved, and neither is one started today.
 */
export function passSlots(state: AppDomains, now: Date): AppDomains {
  const today = loggingDay(now);
  const current = present(state, now);
  const presentId = current.kind === 'none' ? undefined : current.task.id;
  const due = state.tasks
    .filter(isTimed)
    .filter(
      (task) =>
        isTop(task) &&
        task.doneAt === undefined &&
        task.id !== presentId &&
        task.when.date === today &&
        slotEnd(task.when).getTime() <= now.getTime() &&
        !startedOn(task, today),
    )
    .sort((a, b) => slotStart(a.when).getTime() - slotStart(b.when).getTime());
  if (due.length === 0) return state;

  let tasks: readonly Task[] = state.tasks;
  for (const task of due) tasks = model.schedule(tasks, task.id, { kind: 'anytime', date: today });
  const ids = due.map((task) => task.id);
  return {
    ...state,
    tasks,
    bench: {
      ...state.bench,
      passed: [...state.bench.passed.filter((id) => !ids.includes(id)), ...ids],
    },
  };
}

/**
 * Coming back the same day: exactly where the person was if they were away
 * under 15 minutes, otherwise Home (owner question 4; ADR-058).
 *
 * A wake with no record of going away is one where the person never left: on
 * iOS, pulling down Control Centre or Notification Centre blurs and refocuses
 * the window without hiding the page, so window focus wakes with nothing
 * written. The screen stays exactly as it is. Only a boot, which rebuilds the
 * screen from `ui` and needs it, falls back to when `ui` was written, for a
 * page killed before it could say it went away.
 */
export function restoreRule(bench: AppState, now: Date, boot = false): 'exact' | 'home' {
  if (boot && !bench.ui) return 'home';
  const record = bench.away?.since ?? (boot ? bench.ui?.at : undefined);
  if (record === undefined) return 'exact';
  const since = Date.parse(record);
  return Number.isFinite(since) && now.getTime() - since < MARGIN ? 'exact' : 'home';
}

/**
 * On boot, on becoming visible, on pageshow and on window focus (plan section
 * 12): a forgotten clock, then the day boundary, then passed slots, then the
 * restore rule. Pass `boot` on the first wake after a load, when the screen is
 * rebuilt from `ui`. The record of going away is spent here. Returns the state
 * unchanged, the same object, when nothing moved.
 */
export function wake(
  state: AppDomains,
  now: Date,
  options: { boot?: boolean } = {},
): { state: AppDomains; restore: 'exact' | 'home'; closed: string | undefined } {
  const forgotten = closeForgotten(state, now);
  const turned = dayBoundary(forgotten.state, now);
  const passed = passSlots(turned, now);
  const restore =
    forgotten.closed !== undefined || turned !== forgotten.state
      ? 'home'
      : restoreRule(passed.bench, now, options.boot);
  // Opening on Home after 15 minutes or more away, a drawer left open comes
  // back at its default, so Tasks opens on the lantern: folded while
  // something runs or is paused, half when nothing does. One left folded or
  // at half keeps its place for the day (answer 8).
  const rested = restore === 'home' ? restDrawer(passed) : passed;
  if (rested.bench.away === undefined) return { state: rested, restore, closed: forgotten.closed };
  const { away: _away, ...bench } = rested.bench;
  return { state: { ...rested, bench }, restore, closed: forgotten.closed };
}

function restDrawer(state: AppDomains): AppDomains {
  const { running, idle } = state.bench.drawer;
  if (running !== 'open' && idle !== 'open') return state;
  const drawer = {
    running: running === 'open' ? DEFAULT_DRAWER.running : running,
    idle: idle === 'open' ? DEFAULT_DRAWER.idle : idle,
  };
  return { ...state, bench: { ...state.bench, drawer } };
}

// ---------------------------------------------------------------- loading

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

function oneOf<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  return allowed.includes(value as T) ? (value as T) : fallback;
}

const TABS: readonly Tab[] = ['home', 'tools', 'learn'];
export const OPEN_TOOLS: readonly OpenTool[] = [
  'timer',
  'tasks',
  'routines',
  'plans',
  'mindfulness',
  'exercise',
  'sleep',
  'preparation',
  'family',
];
const TOOL_IDS: readonly string[] = [...OPEN_TOOLS, 'medication'];
const LISTS: readonly TaskList[] = ['inbox', 'today', 'coming', 'done'];

const CHILD_PAGES: readonly string[] = [
  'familyChild',
  'familyNotes',
  'familySheet',
  'familyRoutines',
  'familyNewRoutine',
  'familySchedule',
  'familyPair',
  'familyChart',
  'familyRead',
];

/** Pages that are only what they are, with nothing said about which. */
const PLAIN_PAGES: readonly string[] = [
  'family',
  'familyNew',
  'day',
  'lists',
  'tasks',
  'kept',
  'me',
  'crisis',
  'about',
  ...SLEEP_PAGES,
  ...MEDICATION_PAGES,
  ...KIT_PAGES,
  ...LEARN_PAGES,
  ...KEEP_PAGES,
];

function isPage(value: unknown): value is Page {
  if (!isRecord(value)) return false;
  switch (value['kind']) {
    case 'task':
    case 'routine':
    case 'practice':
    case 'excluded':
      return typeof value['id'] === 'string';
    case 'evidence':
      return TOOL_IDS.includes(value['id'] as string);
    case 'logDay':
    case 'sleepDay':
      return isIsoDate(value['date']);
    case 'familyNote':
    case 'familyRoutine':
      return typeof value['id'] === 'string' && typeof value['of'] === 'string';
    default:
      return CHILD_PAGES.includes(value['kind'] as string)
        ? typeof value['id'] === 'string'
        : PLAIN_PAGES.includes(value['kind'] as string);
  }
}

function isMark(value: unknown): value is { taskId: string; at: string } {
  return isRecord(value) && typeof value['taskId'] === 'string' && typeof value['at'] === 'string';
}

function readUi(value: unknown): AppUi | undefined {
  if (!isRecord(value) || typeof value['at'] !== 'string') return undefined;
  const tab = value['tab'] as Tab;
  if (!TABS.includes(tab) || !LISTS.includes(value['list'] as TaskList)) {
    return undefined;
  }
  // As far as the pages this build knows: the place a page was opened from is there.
  const held = Array.isArray(value['stack']) ? value['stack'] : [];
  const unknown = held.findIndex((page) => !isPage(page));
  const stack = unknown === -1 ? held : held.slice(0, unknown);
  const scroll: Record<string, number> = {};
  if (isRecord(value['scroll'])) {
    for (const [key, top] of Object.entries(value['scroll'])) {
      if (typeof top === 'number' && Number.isFinite(top)) scroll[key] = top;
    }
  }
  const focus = value['focus'];
  const ui: AppUi = {
    at: value['at'],
    tab,
    stack: [...stack],
    list: value['list'] as TaskList,
    scroll,
  };
  if (isRecord(focus) && TABS.includes(focus['returnTo'] as Tab)) {
    ui.focus = { returnTo: focus['returnTo'] as Tab };
  }
  return ui;
}

const isClock = (value: unknown): value is Clock =>
  isRecord(value) &&
  (value['tool'] === 'timer' || value['tool'] === 'mindfulness') &&
  isMoment(value['startedAt']) &&
  isCount(value['minutes']) &&
  value['minutes'] > 0 &&
  (value['what'] === undefined || isText(value['what'])) &&
  (value['practice'] === undefined || isText(value['practice']));

/** A stored bench object made whole, keeping any key it does not know. */
function readApp(value: unknown): AppState {
  if (!isRecord(value)) return defaultApp(NO_DAY);
  const drawer = isRecord(value['drawer']) ? value['drawer'] : {};
  const drafts = isRecord(value['drafts']) ? value['drafts'] : {};
  const settings = isRecord(value['settings']) ? value['settings'] : {};

  const fields: Record<string, string> = {};
  if (isRecord(drafts['fields'])) {
    for (const [key, text] of Object.entries(drafts['fields'])) {
      if (typeof text === 'string') fields[key] = text;
    }
  }
  const capture = drafts['capture'];
  const keptCapture =
    isRecord(capture) && typeof capture['text'] === 'string'
      ? { text: capture['text'], to: oneOf(capture['to'], ['inbox', 'today'] as const, 'inbox') }
      : undefined;

  const bench: Record<string, unknown> = {
    ...value,
    version: 1,
    day: isIsoDate(value['day']) ? value['day'] : NO_DAY,
    passed: Array.isArray(value['passed'])
      ? value['passed'].filter((id): id is string => typeof id === 'string')
      : [],
    drawer: {
      ...drawer,
      running: oneOf(drawer['running'], ['folded', 'open'] as const, DEFAULT_DRAWER.running),
      idle: oneOf(drawer['idle'], ['half', 'folded', 'open'] as const, DEFAULT_DRAWER.idle),
    },
    drafts: { ...drafts, fields, ...(keptCapture ? { capture: keptCapture } : {}) },
    settings: {
      ...settings,
      places: oneOf(settings['places'], ['charcoal', 'white'] as const, DEFAULT_SETTINGS.places),
      motion: oneOf(settings['motion'], ['system', 'reduced'] as const, DEFAULT_SETTINGS.motion),
    },
  };
  if (!LOCK_RULES.includes(settings['locks'] as LockRule)) {
    delete (bench['settings'] as Record<string, unknown>)['locks'];
  }
  if (!keptCapture) delete (bench['drafts'] as Record<string, unknown>)['capture'];
  if (Array.isArray(value['dated'])) bench['dated'] = value['dated'].filter(isText);
  else delete bench['dated'];
  if (!isMark(value['setAside'])) delete bench['setAside'];
  if (!isMark(value['closedByApp'])) delete bench['closedByApp'];
  const away = value['away'];
  if (!(isRecord(away) && typeof away['since'] === 'string')) delete bench['away'];
  const cover = value['logCover'];
  if (cover !== 'since' && cover !== 'all' && !(isCount(cover) && cover >= 1)) {
    delete bench['logCover'];
  }
  for (const list of ['tools', 'off', 'used']) {
    const held = value[list];
    if (Array.isArray(held)) bench[list] = OPEN_TOOLS.filter((id) => held.includes(id));
    else delete bench[list];
  }
  if (!isClock(value['clock'])) delete bench['clock'];
  const ui = readUi(value['ui']);
  if (ui) bench['ui'] = ui;
  else delete bench['ui'];
  return bench as AppState;
}

// What follows reads the records inside the shared domains. A stored copy
// can be damaged in the small: one session whose start is not a moment, one
// routine with no list of steps. Such a record once opened the prototype and
// then threw on a tap, or put "NaN min" on screen. Each record is checked
// here, once, on the way in: a field that cannot be read is repaired or left
// out, a record with no id or no words is dropped, and every key these rules
// do not know is kept as it was. A record that is whole comes back as the
// same object.

const isMoment = (value: unknown): value is string =>
  typeof value === 'string' && Number.isFinite(Date.parse(value));
const isCount = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0;
const isText = (value: unknown): value is string => typeof value === 'string';
const isName = (value: unknown): value is string => isText(value) && value !== '';

/** The list with each item read, or the same list when every item came back as it was. */
function readList<T>(
  list: readonly unknown[],
  read: (item: unknown, index: number) => T | undefined,
) {
  const out: T[] = [];
  let same = true;
  list.forEach((item, index) => {
    const next = read(item, index);
    if (next !== item) same = false;
    if (next !== undefined) out.push(next);
  });
  return same ? (list as readonly T[]) : out;
}

/**
 * A record with some fields repaired: `set` to put a value, `drop` to leave a
 * key out. The same object when there is nothing to do.
 */
function repaired<T>(
  record: Record<string, unknown>,
  set: Record<string, unknown>,
  drop: string[],
) {
  const gone = drop.filter((key) => key in record);
  if (Object.keys(set).length === 0 && gone.length === 0) return record as T;
  const next: Record<string, unknown> = { ...record, ...set };
  for (const key of gone) delete next[key];
  return next as T;
}

function readWhen(value: unknown): When | undefined {
  if (!isRecord(value)) return undefined;
  if (value['kind'] === 'none') return value as When;
  if (!isIsoDate(value['date'])) return undefined;
  if (value['kind'] === 'anytime') return value as When;
  const length = value['durationMinutes'];
  return value['kind'] === 'timed' &&
    toMinutes(value['time'] as string) !== null &&
    isCount(length) &&
    length > 0
    ? (value as When)
    : undefined;
}

/** A session with a start that is a moment and, when it has a stop, one that is too. */
function readSession(value: unknown): model.WorkSession | undefined {
  if (!isRecord(value) || !isMoment(value['start'])) return undefined;
  if (value['stop'] !== undefined && !isMoment(value['stop'])) return undefined;
  return value as unknown as model.WorkSession;
}

function readTask(value: unknown, index: number, now: Date, ids: Set<string>): Task | undefined {
  if (!isRecord(value) || !isName(value['id']) || !isText(value['title'])) return undefined;
  // A step whose task cannot be told, and a second record with an id already read.
  if (value['parentId'] !== undefined && !isName(value['parentId'])) return undefined;
  if (ids.has(value['id'])) return undefined;
  ids.add(value['id']);
  const set: Record<string, unknown> = {};
  const drop: string[] = [];
  if (!isMoment(value['createdAt'])) set['createdAt'] = now.toISOString();
  if (typeof value['order'] !== 'number' || !Number.isFinite(value['order'])) set['order'] = index;
  const sessions = Array.isArray(value['sessions']) ? readList(value['sessions'], readSession) : [];
  if (sessions !== value['sessions']) set['sessions'] = sessions;
  if (readWhen(value['when']) === undefined) set['when'] = { kind: 'none' };
  if (value['estimateMinutes'] !== undefined && !isCount(value['estimateMinutes'])) {
    drop.push('estimateMinutes');
  }
  if (value['notes'] !== undefined && !isText(value['notes'])) drop.push('notes');
  if (value['doneAt'] !== undefined && !isMoment(value['doneAt'])) drop.push('doneAt');
  return repaired<Task>(value, set, drop);
}

type Shelf = DomainsState['routines'];
type Routine = Shelf['routines'][number];
type RoutineRun = Shelf['runs'][number];

function readRoutineStep(value: unknown): Routine['steps'][number] | undefined {
  if (!isRecord(value) || !isName(value['id']) || !isText(value['title'])) return undefined;
  const minutes = value['minutes'];
  return repaired(
    value,
    {},
    minutes !== undefined && !(isCount(minutes) && minutes > 0) ? ['minutes'] : [],
  );
}

function readRoutine(value: unknown, now: Date): Routine | undefined {
  if (!isRecord(value) || !isName(value['id']) || !isText(value['title'])) return undefined;
  const set: Record<string, unknown> = {};
  const drop: string[] = [];
  if (!isMoment(value['createdAt'])) set['createdAt'] = now.toISOString();
  const steps = Array.isArray(value['steps']) ? readList(value['steps'], readRoutineStep) : [];
  if (steps !== value['steps']) set['steps'] = steps;
  const anchor = value['anchor'];
  if (anchor !== undefined) {
    const whole =
      isRecord(anchor) &&
      ((anchor['kind'] === 'time' && toMinutes(anchor['time'] as string) !== null) ||
        (anchor['kind'] === 'event' && isText(anchor['text'])));
    if (!whole) drop.push('anchor');
  }
  return repaired<Routine>(value, set, drop);
}

function readTick(value: unknown): RoutineRun['ticked'][number] | undefined {
  return isRecord(value) && isName(value['stepId']) && isMoment(value['at'])
    ? (value as unknown as RoutineRun['ticked'][number])
    : undefined;
}

function readRun(value: unknown): RoutineRun | undefined {
  if (
    !isRecord(value) ||
    !isName(value['id']) ||
    !isName(value['routineId']) ||
    !isIsoDate(value['date']) ||
    !isMoment(value['startedAt'])
  ) {
    return undefined;
  }
  const set: Record<string, unknown> = {};
  const ticked = Array.isArray(value['ticked']) ? readList(value['ticked'], readTick) : [];
  if (ticked !== value['ticked']) set['ticked'] = ticked;
  const unfinished = value['finishedAt'] !== undefined && !isMoment(value['finishedAt']);
  const nowhere = value['place'] !== undefined && !isName(value['place']);
  const drop = [...(unfinished ? ['finishedAt'] : []), ...(nowhere ? ['place'] : [])];
  return repaired<RoutineRun>(value, set, drop);
}

/** A list that was never stored is an empty one. Anything else is handed back as it is. */
const listOr = (value: unknown): unknown => (value === undefined || value === null ? [] : value);

/**
 * The tasks and the adult's routines with each record read. A domain that is
 * not the shape of thing it should be at all (tasks that are not a list) is
 * left exactly as it is: making it whole would write over what was stored,
 * and boot.ts says plainly that it cannot open it. Routines that are
 * something other than a list throw here, so that boot.ts says so too. Runs
 * that are not a list open as no runs (answer 57): a screen whose only button
 * erases everything is worse than routines losing their history in a
 * prototype. The app itself must never do this to a person's data.
 */
function readRecords(domains: DomainsState, now: Date): DomainsState {
  let next = domains;
  if (Array.isArray(domains.tasks)) {
    const ids = new Set<string>();
    const tasks = readList(domains.tasks, (task, index) => readTask(task, index, now, ids));
    if (tasks !== domains.tasks) next = { ...next, tasks };
  }
  // The log is the one record here a clinician may be handed, so a damaged one is
  // never made whole by guessing: boot.ts says it cannot be opened, and nothing
  // is written over it.
  const log: unknown = domains.medication;
  if (log !== undefined) {
    const days = isRecord(log) ? (log['days'] ?? {}) : undefined;
    const asked = isRecord(log) ? (log['questions'] ?? []) : undefined;
    if (
      !isRecord(days) ||
      !Object.values(days).every(isRecord) ||
      !Array.isArray(asked) ||
      !asked.every((one) => isRecord(one) && isText(one['id']) && isText(one['text']))
    ) {
      throw new TypeError('The stored medication log is not whole.');
    }
  }
  // Nor are the other tools' records, for the same reason: said as the copy opens,
  // not when the tool is.
  for (const tool of ['timer', 'mindfulness', 'exercise', 'sleep', 'preparation'] as const) {
    const kept: unknown = domains[tool] ?? {};
    const days = isRecord(kept) ? (kept['days'] ?? {}) : undefined;
    if (!isRecord(days) || !Object.values(days).every(isRecord)) {
      throw new TypeError(`The stored ${tool} days are not whole.`);
    }
  }
  if (domains.plans !== undefined && !Array.isArray(domains.plans)) {
    throw new TypeError('The stored plans are not a list.');
  }
  const shelf = readShelf(domains.routines, now);
  if (shelf !== domains.routines) next = { ...next, routines: shelf as Shelf };
  const stored = domains['children'];
  if (stored === undefined) return next;
  const children = isRecord(stored)
    ? Object.entries(stored).map(([id, child]) => [id, readChild(child, now)] as const)
    : unreadable('children');
  return children.every(([id, child]) => child === (stored as Children)[id])
    ? next
    : { ...next, children: Object.fromEntries(children) };
}

function unreadable(what: string): never {
  throw new TypeError(`The stored ${what} are not whole.`);
}

/** The routines and runs on one shelf, each read. Something that is no shelf is left as it is. */
function readShelf(shelf: unknown, now: Date): unknown {
  if (!isRecord(shelf)) return shelf;
  const routines = listOr(shelf['routines']);
  const stored = listOr(shelf['runs']);
  const runs = Array.isArray(stored) ? stored : [];
  // Said here, as the copy opens, not when Routines is tapped.
  if (!Array.isArray(routines)) unreadable('routines');
  const read = {
    routines: readList(routines as unknown[], (routine) => readRoutine(routine, now)),
    runs: readList(runs, readRun),
  };
  return read.routines === shelf['routines'] && read.runs === shelf['runs']
    ? shelf
    : { ...shelf, ...read };
}

/**
 * One child. What a parent wrote down may be handed to a clinician, so it is never made
 * whole by guessing. The chart, the pair and the routines are, and a chart that cannot
 * be read keeps whatever of it can.
 */
function readChild(value: unknown, now: Date): ChildProfile {
  const kept = isRecord(value) && (value['observations'] ?? {});
  const days = isRecord(kept) && (kept['days'] ?? {});
  if (!isRecord(value) || !isText(value['nickname']) || !isRecord(days)) unreadable('children');
  const child = value as Record<string, unknown>;
  for (const day of Object.values(days as Record<string, unknown>)) {
    const entries = isRecord(day) ? (day['entries'] ?? []) : undefined;
    const whole = (one: unknown) => isRecord(one) && isName(one['id']) && isText(one['what']);
    if (!Array.isArray(entries) || !entries.every(whole)) unreadable('notes about a child');
  }

  const set: Record<string, unknown> = {};
  const drop: string[] = [];
  if (!isMoment(child['createdAt'])) set['createdAt'] = now.toISOString();
  if (!isText(child['ageBand'])) set['ageBand'] = '';
  if (!isRecord(child['modules'])) set['modules'] = {};
  const shelf = readShelf(child['routines'], now);
  if (shelf !== undefined && !isRecord(shelf)) drop.push('routines');
  else if (shelf !== child['routines']) set['routines'] = shelf;
  const pair = child['firstThen'];
  if (!(isRecord(pair) && isText(pair['first']) && isText(pair['then']))) drop.push('firstThen');
  const chart = child['chart'];
  if (!isRecord(chart)) drop.push('chart');
  else {
    const fixed: Record<string, unknown> = {};
    if (!isText(chart['earns'])) fixed['earns'] = '';
    if (!isCount(chart['points'])) fixed['points'] = 0;
    const out = [
      ...(isCount(chart['goal']) && chart['goal'] > 0 ? [] : ['goal']),
      ...(isText(chart['reward']) ? [] : ['reward']),
    ];
    const read = repaired(chart, fixed, out);
    if (read !== chart) set['chart'] = read;
  }
  return repaired<ChildProfile>(child, set, drop);
}

/**
 * Brings a stored document's domains up to what these rules expect (plan
 * section 6). The Bookmark round's separate focus box goes; a running session
 * keeps running, because it lives on the task. A missing or damaged `bench`
 * is made whole, keeping any key it does not know. In the tasks and the
 * routines each record is read (see `readRecords`). A domain of the wrong
 * shape altogether is not replaced, which would write over what was stored,
 * and boot.ts says plainly that it cannot open it.
 * If the stored day is not today's, the day boundary runs, after a forgotten
 * clock is closed, in the order a wake takes them (plan section 12), so boot
 * and wake agree. The record of going away is left for the boot's wake, whose
 * restore rule reads it. Safe to run twice.
 */
export function migrateApp(domains: DomainsState, now: Date): AppDomains {
  const { focus: _focus, ...rest } = readRecords(domains, now);
  const read = keepTools(
    ofChildrenHere({ ...rest, bench: readApp(domains['bench']) } as AppDomains),
  );
  return dayBoundary(closeForgotten(read, now).state, now);
}

/** What a draft about a child is kept under begins with whose it is. */
export const ofChild = (id: string): string => `child:${id}:`;

/**
 * Words half typed about a child go with the child. Another tab can have removed them
 * while this one had the words, which are then put into the copy that has no child.
 */
function ofChildrenHere(state: AppDomains): AppDomains {
  const { drafts } = state.bench;
  const here = Object.keys(state.children ?? {}).map(ofChild);
  const fields = Object.fromEntries(
    Object.entries(drafts.fields).filter(
      ([key]) => !key.startsWith('child:') || here.some((own) => key.startsWith(own)),
    ),
  );
  return { ...state, bench: { ...state.bench, drafts: { ...drafts, fields } } };
}

/**
 * Somebody who had something in the app before Home held their tools finds it
 * there.
 */
function keepTools(state: AppDomains): AppDomains {
  if (state.bench.tools !== undefined) return state;
  const used: Partial<Record<OpenTool, boolean>> = {
    tasks: state.tasks.length > 0 || state.bench.drafts.capture !== undefined,
    routines: state.routines.routines.length > 0,
    sleep: state.sleep !== undefined,
  };
  const tools = OPEN_TOOLS.filter((id) => used[id]);
  return tools.length === 0 ? state : { ...state, bench: { ...state.bench, tools } };
}

// ---------------------------------------------------------------- two tabs

/** A value as JSON would keep it, with its keys in one order, so two copies compare. */
function canonical(value: unknown): string {
  return (
    JSON.stringify(value, (_key, inner: unknown) =>
      isRecord(inner)
        ? Object.fromEntries(Object.entries(inner).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)))
        : inner,
    ) ?? ''
  );
}

/**
 * What only says where the person was: the place (`ui`), when they went away,
 * and where the drawer rested. Nothing is lost when one tab's copy of these
 * gives way to another's.
 */
const PLACE_KEYS: readonly string[] = ['ui', 'away', 'drawer'];

function withoutKeys(domains: Readonly<DomainsState>, benchKeys: readonly string[]): unknown {
  const bench = domains['bench'];
  if (!isRecord(bench)) return domains;
  const kept = Object.fromEntries(
    Object.entries(bench).filter(([key]) => !benchKeys.includes(key)),
  );
  return { ...domains, bench: kept };
}

/**
 * Whether two copies of the domains hold the same things, whatever each says
 * about where the person was (ADR-016, the 27 November 2026 note). Two tabs
 * of the prototype that differ only so have lost nothing to each other.
 */
export function sameButPlace(a: Readonly<DomainsState>, b: Readonly<DomainsState>): boolean {
  return canonical(withoutKeys(a, PLACE_KEYS)) === canonical(withoutKeys(b, PLACE_KEYS));
}

/** The same, leaving out drafts as well: words typed and not yet sent. */
export function sameButPlaceAndDrafts(
  a: Readonly<DomainsState>,
  b: Readonly<DomainsState>,
): boolean {
  const keys = [...PLACE_KEYS, 'drafts'];
  return canonical(withoutKeys(a, keys)) === canonical(withoutKeys(b, keys));
}

function draftsIn(domains: Readonly<DomainsState>): Record<string, unknown> {
  const bench = domains['bench'];
  const drafts = isRecord(bench) ? bench['drafts'] : undefined;
  return isRecord(drafts) ? drafts : {};
}

/**
 * The drafts `mine` holds that `base`, an older copy of it, does not: what
 * was typed since. A draft that was only let go is not one.
 */
export function draftsSince(
  base: Readonly<DomainsState>,
  mine: Readonly<DomainsState>,
): AppDrafts | undefined {
  const before = draftsIn(base);
  const now = draftsIn(mine);
  const fields: Record<string, string> = {};
  const was = isRecord(before['fields']) ? before['fields'] : {};
  for (const [key, text] of Object.entries(isRecord(now['fields']) ? now['fields'] : {})) {
    if (typeof text === 'string' && text !== was[key]) fields[key] = text;
  }
  const capture = now['capture'];
  const typed =
    isRecord(capture) &&
    typeof capture['text'] === 'string' &&
    canonical(capture) !== canonical(before['capture'])
      ? { text: capture['text'], to: oneOf(capture['to'], ['inbox', 'today'] as const, 'inbox') }
      : undefined;
  if (!typed && Object.keys(fields).length === 0) return undefined;
  return { ...(typed ? { capture: typed } : {}), fields };
}

/** A copy with those drafts put into it, over the ones it holds for the same fields. */
export function withDrafts(domains: Readonly<DomainsState>, drafts: AppDrafts): DomainsState {
  const bench = domains['bench'];
  if (!isRecord(bench)) return domains;
  const held = draftsIn(domains);
  const fields = { ...(isRecord(held['fields']) ? held['fields'] : {}), ...drafts.fields };
  const next = { ...held, ...(drafts.capture ? { capture: drafts.capture } : {}), fields };
  return { ...domains, bench: { ...bench, drafts: next } };
}
