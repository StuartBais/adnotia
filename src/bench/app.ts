// The benchmark prototype, in the design "Lantern, with the Now capsule"
// (design/lantern/SPEC.md, draft 6; ADR-047), running on the real task model.
// This file puts it on the page: mountBench takes a store and a container and
// draws the whole app into it, and answers every tap.
//
// It exists to be held on an iPhone so the owner can decide how the phone apps
// are built (docs/09-product-brief.md, order of work, items 2 and 3). It is
// what the site opens (ADR-056), and it keeps its data under its own storage
// key, `adnotia-bench`, so it cannot touch the first build's. It opens on
// Home, which asks what would help and opens the one tool for it; Tools lists
// them all, and Tasks, with Today, Focus and the drawer, is one of them
// (ADR-058). What is left out is in About, under "Left out", and what it
// leaves for the owner is in design/lantern/QUESTIONS.md.
//
// How it is put together:
//
// - The layers. The screen is a stack of persistent layers (plan section 8),
//   kept in reading order: the current page, the fade behind the dock line,
//   Focus, the dock line and the stone drawer (the drawer first where its
//   list is read before capture), the drawer's foot, the tabs, Focus's foot,
//   the two sheet layers (capture, and the sheets a task's page raises) and
//   a live region. The animated path adds two of its own, drawn only while
//   something moves and empty at rest.
// - The renderer. render() is one pass from the stored state and the moment
//   to every layer. view.ts works out what each part shows, and from that a
//   cheap key; paint() rebuilds a layer only when its key moved, keeping
//   focus and scroll. Builders in frame.ts and screens/ return their nodes and
//   a patch for whatever changes by the second.
// - The ticker (clock.ts). It never rebuilds anything: on each tick the
//   patches move the bar, the minutes and the spoken labels in place, so a
//   tick never takes the person's focus, scroll or a tap in progress. It
//   ticks by the second only while a bar burns with motion on, by the minute
//   otherwise, and not at all while the page is hidden. Going to the
//   background writes where the person was; coming back runs wake() in
//   state.ts (a forgotten clock, the day, passed slots, then where to open).
// - History. One entry for each level above the tab: each page pushed on it,
//   then Focus or the open drawer, then a sheet. Safari's edge swipe and
//   back close the top level; a level closed here takes its entry back, one
//   move in flight at a time.
// - Motion (SPEC 10). Two paths, chosen by the phone's Reduce Motion unless
//   Settings › Motion says Reduced. The Reduce Motion path is fades, drawn
//   here and in bench.css. With motion on, in a browser that plays Web
//   Animations, the app carries [data-anim], and after each render moves.ts
//   draws the way from what was on screen to what is now, with motion.ts's
//   spring, pictures and frames. The page is never held up for it, and a
//   motion leaves exactly the Reduce Motion page behind: at rest the two paths
//   match within 1 pt. The spring is a CSS linear() easing, which needs
//   Safari 17.2 or later; older browsers get a Bezier curve close to it.
//
// Where the rules live: state.ts holds every rule as a pure function of the
// state and a moment (what is present, the minutes, the Next line, the
// capsule, the drawer's places, a forgotten clock, the 04:00 boundary,
// waking). actions.ts holds every change a person makes to tasks and the
// day, with an Undo where SPEC 9.8 gives one: Start, Resume, Step done, Done,
// a tick, Set aside, Save and, since answer 11, Delete. The rest have none,
// Pause, +5 min and what a task's sheets set among them. The other tools'
// rules are clocks.ts (the Focus timer and a practice), entries.ts (what is
// written down by the day), kit.ts and tools.ts (which are on Home).
// strings.ts holds every word, format.ts how times are written, drawer.ts the
// drawer under a finger, keyboard.ts the keyboard, and example.ts the
// scenario buttons. The design is design/lantern/SPEC.md, the build brief is
// design/lantern/PROTOTYPE-PLAN.md, and tests/bench/ holds both to them
// (mount.ts has the helpers).
//
// mountBench is one closure, in sections, each marked by a rule:
//   boot, layers         the store, the ticker, and the layers it draws into
//   render               one pass from the state to every layer, and focus
//   the parts            what each layer is built from
//   Focus                opening, closing and leaving it
//   the screen stays awake, measuring, actions, the tap guard
//   undo                 the six seconds on the Next line and Focus's foot
//   the drawer, the drawer in the hand   by a tap, and under a finger
//   capture, a field on a page, a page's sheets
//   history              one entry per level, and back closing the top one
//   the page, go         hidden and shown, and moving between places

import { NOT_LOADED } from './words';
import type { DomainsState, KernelStore } from '../kernel/store';
import { StorageChangedError } from '../kernel/store/adapters';
import * as act from '../app/actions';
import {
  clockAgain,
  clockFacts,
  clockTurns,
  oneThing,
  pinned,
  settleClock,
  type ClockFacts,
  type Pinned,
} from '../app/clocks';
import { apart, held } from '../app/held';
import { has, keep, kept, remove, use, used, type Need } from '../app/tools';
import {
  capsuleLook,
  capsuleMode,
  dayBoundary,
  nextBookable,
  drawerPositions,
  handleLabel,
  handleLines,
  isBookPage,
  isChildPage,
  isFamilyPage,
  isLogPage,
  isTasksPage,
  isMedicationPage,
  migrateApp,
  nextLine,
  passSlots,
  present,
  restOfToday,
  sameButPlace,
  timeFacts,
  wake,
  type AppDomains,
  type AppState,
  type AppUi,
  type DrawerPosition,
  type NextLine,
  type Page,
  type Tab,
  type TaskList,
  type ToolId,
  type View,
} from '../app/state';
import { createTicker, type Ticker } from './clock';
import { dragDrawer, type DrawerDrag, type Stop } from './drawer';
import { END_PAD, animateNative, canAnimate, springDuration } from './motion';
import { DROP_MS, createMoves, type Scene } from './moves';
import { KEYBOARD_GUESS, trackKeyboard } from './keyboard';
import { riseFrom } from './pull';
import { leftAs, openAsLeft, pagesLeft, scrollOf, scrollTo, type LeftPage } from './left';
import { watchModality } from './modality';
import {
  TITLE,
  backPill,
  dock,
  meButton,
  foldedDrawer,
  halfDrawer,
  hideFoot,
  hints,
  openDrawer as openDrawerNodes,
  saidCard,
  tabs,
  type Built,
  type DockProps,
} from './frame';
import { lampOf, todayScreen, type TodayClock } from './screens/today';
import { PLACE, crisisScreen, meScreen, pageHeader, pageName } from './screens/places';
import { homeScreen, learnScreen, toolsScreen } from './screens/home';
import type { LogDeps } from './screens/daykit';
import { listScrollKey, tasksScreen } from './screens/tasks';
import { taskScreen } from './screens/task';
import type { LogBooks, LogSheetKind } from './screens/logs';
import { loadLogs, loadedLogs } from './screens/logs-load';
import {
  carry,
  deleteSheet,
  fieldSheet,
  moreSheet,
  whenSheet,
  type WhenChoice,
} from './screens/sheets';
import type { CloseWay } from './screens/capture';
import { addDays, loggingDay } from '../kernel/dates';
import { loggingDayStart } from '../app/day';
import { dayMonth, duration, longDate } from '../app/format';
import { backupLineDue, type Safe } from '../app/safe';
import type { When } from '../domains/tasks';
import type { SettingsView } from './screens/settings';
import { fitStep, focusFoot, focusKey, focusScreen, type FocusActions } from './screens/focus';
import { captureSheet, type CaptureSheet, type CaptureTo, type Wrote } from './screens/capture';
import { ANNOUNCE, KEEP, SAVED, T, TOOLS, UNSAVED, say, startEnds } from '../app/strings';
import { pinLook, type PinLook } from './clockpill';
import { h, icon, injectSprite } from './ui';
import { resolve as rewardOptions, setOption } from '../domains/options';
import {
  dayList,
  estimateOf,
  idleKey,
  idleLitId,
  presentKey,
  presentLive,
  presentView,
  taskPageKey,
  taskPageView,
  tasksView,
  todayView,
  type PresentLive,
  type PresentView,
  type TaskPageView,
  type TasksView,
  type TodayView,
} from './view';

export interface BenchOptions {
  store: KernelStore;
  container: HTMLElement;
  now?: () => Date;
  /** The passcode and the backups, which boot.ts keeps. */
  safe: Safe;
  /**
   * Milliseconds on a clock that only goes forward, for the tap guard:
   * performance.now unless a test gives its own. Kept apart from `now`, which
   * the comparison harness fixes, so the guard runs out there as on a phone.
   */
  monotonic?: () => number;
  /**
   * Where this tab was, when it is opening another tab's newer copy in place
   * of its own (boot.ts, ADR-016). It opens there, not where the other tab
   * was, unless a page it was on has gone, or the day needs putting in order:
   * then Today, as after any long absence.
   */
  place?: BenchPlace;
}

/** Where a tab is: its place and where its drawer rests. */
export interface BenchPlace {
  ui: AppUi;
  drawer: AppState['drawer'];
}

export interface Bench {
  destroy(): void;
  /** Where this tab is now. */
  place(): BenchPlace;
  /** Takes what is typed in an open field into the store now, not a moment after typing stops. */
  keepTyped(): void;
  /** As when the app is left: what is typed and where the person was, on their way to storage. */
  leave(): void;
}

/** Where the person is: the current tab, the pages pushed on it, and the Tasks list. */
interface Nav {
  tab: Tab;
  stack: Page[];
  list: TaskList;
}

const CHARCOAL = '#222624';
const MINUTE_MS = 60_000;
const WHITE = '#FFFFFF';

const HOME: Nav = { tab: 'home', stack: [], list: 'inbox' };

/**
 * The tap guard (SPEC 5.1, plan section 12). Step done, Pause and Resume sit
 * where the capsule sits everywhere else, so on Today they ignore taps while
 * the capsule grows into the lantern and for a second after, and for half a
 * second after Today is reached any other way, launch included. Starting
 * values, to try on a phone (SPEC 14).
 */
export const TAP_GUARD = {
  morph: 350,
  afterCapsule: 1000,
  other: 500,
  /** After Step done, Done, Pause or Resume acts, a repeat tap is ignored (answer 2). */
  repeat: 1000,
  /** After Undo leaves the Next line, a tap where the pill was opens nothing (answer 2). */
  afterUndo: 500,
} as const;

/**
 * With motion on, the capsule grows into the lantern on the drawer's
 * spring, which ends later than the 350 ms it is felt to take: the guard's
 * second is counted from where it ends (SPEC 5.1, "a second after it ends").
 */
export const MORPH_MS = springDuration();

/** How long an undoable tap can be taken back (SPEC 9.8; an owner decision, SPEC 14). */
export const UNDO_MS = 6000;

/** What ends a press, whether or not it was a tap. */
const RELEASES = ['mouseup', 'dragend'] as const;

/** How long after it began a touch on the settling drawer is still that tap (answer 3). */
const FLIGHT_TAP_MS = 700;

/** The words that say something is saved, which are not true of what could not be. */
const SAYS_SAVED: ReadonlySet<string> = new Set([
  SAVED.said,
  SAVED.line,
  T.savedToTasks,
  T.savedToToday,
  ANNOUNCE.saved,
  ANNOUNCE.savedToday,
]);

interface UndoSlot {
  undo: act.Undo;
  /** The drawer was folded at the tap: it keeps its handle if the day empties. */
  hold: boolean;
  timer: ReturnType<typeof setTimeout> | undefined;
  /** The six seconds are over, but the pill has focus: it goes when focus does. */
  expired: boolean;
}

/**
 * How long a move back in history made here may take to land before it is
 * given up on and history is brought level from where it is (ms). Far longer
 * than a traversal takes, so it only ever acts on one that never comes.
 */
export const MOVE_GIVE_UP = 1000;

/** How long the live region stays empty before it says something (ms). */
export const ANNOUNCE_AFTER = 100;

/**
 * How long the live region keeps what it said (ms): as long as the six-second
 * words on the Next line. Then it is emptied, because a screen reader finds the
 * region by swiping too, and words left in it say a state that has passed:
 * "Paused" while the clock runs (SPEC 11, "Labels use the same words as the
 * screen").
 */
export const ANNOUNCE_KEEP = UNDO_MS;

/** Focus fades in whole, and out, over this long (SPEC 10, Reduce Motion). */
export const FOCUS_FADE_MS = 200;

/** The capture sheet fades in and out over the same 200 ms (SPEC 10, Reduce Motion). */
export const SHEET_FADE_MS = 200;

/** A tab switch or a page pushed or popped fades the new screen in (SPEC 10, Reduce Motion). */
export const PAGE_FADE_MS = 200;

/** Lighting on Start, on Today: a colour change this long (SPEC 10, Reduce Motion). */
export const LIGHTING_MS = 150;

/**
 * A hand-over in one place, as a cross-fade this long: "Rest of today ⌃" at
 * the drawer's foot turning into "⌄ Hide" and back (SPEC 10, "The drawer"),
 * and the list a pulled drawer carried giving way to the one where it rests.
 */
export const HANDOVER_MS = 150;

/** Typing in the capture field is kept as a draft this soon after it stops (ms). */
export const DRAFT_AFTER = 300;

/** Room between what is raised above the capture sheet and the sheet's top. */
const RAISED_GAP = 12;
/** A riding capsule clears the header under the sheet by this much, or does not ride. */
const RIDE_GAP = 8;

/**
 * The capsule takes no tap this soon after the list under it scrolled (ms):
 * a tap that stops a flick is not a tap on the capsule (SPEC 4, "Gestures").
 */
export const SCROLL_GUARD = 150;

/** The line under a field outside a sheet, kept in view above the keys with it (SPEC 3). */
const FIELD_LINE = 22;
/** The stone around the button at a sheet's foot, which what scrolls goes under (bench.css). */
const SHEET_EDGE = 14;

/** The sheets a task's page raises (SPEC 12; plan section 11). */
type TaskSheetKind = 'when' | 'more' | 'note' | 'rename' | 'delete' | LogSheetKind;

const isLogSheet = (kind: TaskSheetKind): kind is LogSheetKind => kind.startsWith('log');

/** What brings the keyboard up. A time, a day and a file are chosen in the phone's own way. */
const TYPED_IN = 'textarea, input:not([type="time"], [type="date"], [type="file"])';

/** The sheets that are a field, and open with the keyboard. */
const TYPED_SHEETS: readonly TaskSheetKind[] = [
  'note',
  'rename',
  'logQuestion',
  'logKeepSet',
  'logKeepChange',
  'logKeepRemove',
  'logKeepSave',
];
const isTyped = (kind: TaskSheetKind): boolean => TYPED_SHEETS.includes(kind);

interface TaskSheet {
  kind: TaskSheetKind;
  /** Whose sheet it is: a task's id, or the day of the medication log. */
  taskId: string;
  /** The control that raised it, where focus goes back when it closes. */
  opener: string;
  serial: number;
  /**
   * The when sheet: "Pick a day" chosen for a task with no day after
   * tomorrow. The day field shows, and the task is left as it was until a
   * day is set in it: the app proposes no day of its own (SPEC 13).
   */
  picking?: boolean;
}

/**
 * The drawer between its resting places. The list it carries is the one it
 * set out with when that was the open or half drawer's own; from folded,
 * whose drawer has none, a copy of the list it would open to is drawn under
 * the handle. The folded handle, or a copy of it, fades in as the drawer
 * nears its folded place and out as it leaves.
 */
interface Travel {
  from: DrawerPosition;
  /** The list that travels: the open drawer's, or the half drawer's. */
  body: 'open' | 'half';
  /** Drawn for the journey only, and gone when it ends. */
  ghosts: HTMLElement[];
  /** The copy of the list under the folded handle, when it set out folded. */
  copy: HTMLElement | undefined;
  /** What the dock line and the lantern do on the way (SPEC 10, Reduce Motion). */
  kind: 'present' | 'place';
  stops: Stop[];
}

/** The Screen Wake Lock, where the browser has one: feature-detected, never required. */
interface WakeLockLike {
  release(): Promise<void>;
  addEventListener?(type: 'release', listener: () => void): void;
}
interface WakeLockApi {
  request(type: 'screen'): Promise<WakeLockLike>;
}

/** Whether what a page is about is there: a task, a routine, a child or a note about one. */
function stillThere(state: Readonly<DomainsState>): (page: Page) => boolean {
  const has = (list: readonly { id: string }[] | undefined, id: string) =>
    list?.some((one) => one.id === id) === true;
  return (page) => {
    if (page.kind === 'task') return has(state.tasks, page.id);
    if (page.kind === 'routine') return has(state.routines.routines, page.id);
    if (!isChildPage(page)) return true;
    const child = (state as AppDomains).children?.[page.id];
    if (page.kind === 'familyRoutine') return has(child?.routines?.routines, page.of);
    if (page.kind !== 'familyNote') return child !== undefined;
    return Object.values(child?.observations?.days ?? {}).some((day) =>
      has(day['entries'] as { id: string }[] | undefined, page.of),
    );
  };
}

/**
 * A stored copy with this tab's own place in place of the one it holds, which
 * is another tab's. The place is as of now, with no record of going away, so
 * the restore rule opens exactly there. If a page it was on has gone, the
 * place is Home.
 */
function placed(stored: Readonly<DomainsState>, place: BenchPlace | undefined, t: Date) {
  const bench = stored['bench'];
  if (!place || typeof bench !== 'object' || bench === null) return stored;
  const here = place.ui.stack.every(stillThere(stored));
  const at = t.toISOString();
  const ui: AppUi = here
    ? { ...place.ui, at }
    : { at, tab: 'home', stack: [], list: place.ui.list, scroll: {} };
  const { away: _away, ...rest } = bench as Record<string, unknown>;
  return { ...stored, bench: { ...rest, ui, drawer: place.drawer } };
}

export function mountBench(options: BenchOptions): Bench {
  const { store, container, safe } = options;
  const clock = options.now ?? (() => new Date());
  /**
   * The day turned at 04:00 with the app open and nobody touching it: the
   * moment the screen is held at, the last drawn before the boundary (answer
   * 4). While it is set, everything is drawn as of then, so the screen stays
   * exactly as it is: no list re-sorts, no drawer folds, no paused Focus
   * fades by itself. The next touch or the next open lets the day turn.
   */
  let heldDay: Date | undefined;
  /** The moment the clock was last read for a drawing or a change. */
  let seen: Date | undefined;
  /** The app is open and in the hand: past its boot, not hidden, not waking. */
  let inHand = false;
  const now = (): Date => {
    if (heldDay) return heldDay;
    const t = clock();
    if (inHand) {
      const today = loggingDay(t);
      const day = read().bench.day;
      if (day !== undefined && day < today) {
        // Held at the moment it was last drawn, or the last one of its day.
        const end = loggingDayStart(today).getTime() - 1;
        heldDay = new Date(Math.min(seen?.getTime() ?? end, end));
        return heldDay;
      }
    }
    seen = t;
    return t;
  };
  /**
   * What the Focus timer's clock and a practice's are read at. They run on while the day
   * is held, and somebody watching one is told when its time is up. The page round them
   * stays on the day before.
   */
  const clockTime = (): Date => {
    const t = now();
    return heldDay ? clock() : t;
  };
  const pinHere = (state: AppDomains): Pinned | undefined => {
    const pin = pinned(state, now());
    const facts = pin?.kind === 'clock' ? clockFacts(state, clockTime()) : undefined;
    return facts ? { kind: 'clock', facts } : pin;
  };
  const monotonic = options.monotonic ?? (() => performance.now());

  let last: { document: unknown; state: AppDomains } | undefined;
  /** The domains and the children, the same object until something is written. */
  const read = (): AppDomains => {
    const document = store.document();
    if (last?.document !== document) last = { document, state: held(document) };
    return last.state;
  };
  const write = (next: DomainsState, persist = true) =>
    store.updateHeld(({ family }) => apart(next, family), { persist });
  const commit = (next: AppDomains) => {
    if (next !== read()) write(next);
  };

  // ---------------------------------------------------------------- boot

  let nav: Nav = { ...HOME };
  /** Focus is open over the current tab and its pages (plan section 8). */
  let focusOpen = false;
  /** Where the page the app opened on was scrolled, until it is there or is left. */
  let pendingScroll: Record<string, number> | undefined;
  /** The boot changed nothing but the place, so it and the first render save nothing. */
  let quietBoot = false;
  {
    const t = now();
    const stored = read();
    // Nothing stored at all: an empty day, because this is what the site opens
    // (ADR-056), at Home. The board's day is a button in About this prototype.
    const firstOpen = stored['bench'] === undefined && stored.tasks.length === 0;
    const state = migrateApp(placed(stored, options.place, t), t);
    const awake = wake(state, t, { boot: true });
    const woken = { ...awake, state: settleClock(awake.state, t) };
    // Home draws none of the day, and one that cannot be read has to be found out
    // now, while boot.ts can still say so.
    restOfToday(woken.state, t);
    // A tab that found nothing to put in order saves nothing as it opens: a
    // save from a tab opened in the background would make the one being
    // looked at stale (ADR-016). Where the person was is held in memory, and
    // goes with the next save.
    quietBoot = !firstOpen && sameButPlace(stored, woken.state);
    write(woken.state, !quietBoot);
    const ui = woken.state.bench.ui;
    if (!firstOpen && woken.restore === 'exact' && ui) {
      nav = { tab: ui.tab, stack: [...ui.stack], list: ui.list };
      pendingScroll = { ...ui.scroll };
      focusOpen = ui.focus !== undefined && present(woken.state, t).kind !== 'none';
    }
  }

  // ---------------------------------------------------------------- layers

  container.classList.add('app');
  container.replaceChildren();
  injectSprite(container);
  /** 100 of the person's own points tall (fitText). */
  const textProbe = h('span', { 'data-probe': 'text' });
  const layer = {
    screen: h('div', { class: 'screen' }),
    fade: h('div', { class: 'fade', 'aria-hidden': 'true', hidden: true }),
    dock: h('div', { class: 'dock', 'data-geo': 'dock' }),
    drawer: h('div', { class: 'drawer', 'data-geo': 'drawer' }),
    // "⌄ Hide" at the open drawer's foot: its own layer, so it is read after
    // the capsule and capture on the cover (SPEC 11, list 2).
    foot: h('div', { class: 'foot' }),
    tabs: h('div', { class: 'tabs' }),
    // Focus, over everything but the dock line (SPEC 5.4), in two layers: what
    // is above the dock line, read before it, and the foot, read after it
    // (SPEC 11, list 4).
    focus: h('div', { class: 'focus', hidden: true }),
    focusFoot: h('div', { class: 'ffoot', hidden: true }),
    // The animated path's own layers (moves.ts): the page a slide leaves,
    // and what travels between the lantern, the capsule and Focus. Drawn
    // only, and empty at rest.
    ghost: h('div', { class: 'ghostscreen', 'aria-hidden': 'true', inert: true }),
    morph: h('div', { class: 'morph', 'aria-hidden': 'true', inert: true }),
    // Capture's sheet, above everything, the dock line included (SPEC 5.5).
    sheet: h('div', { class: 'sheet-layer', 'data-capture': true, hidden: true }),
    // The sheets a task's page raises: when, ⋯, note, rename and delete.
    tsheet: h('div', { class: 'sheet-layer', hidden: true }),
    live: h('div', { class: 'live', 'aria-live': 'polite' }),
    // Where the drawer rests in each position, measured rather than worked
    // out, so the safe areas, the compact handle and the half drawer's
    // measured top all hold (plan section 8, "Geometry").
    probes: h(
      'div',
      { class: 'probes', 'aria-hidden': 'true' },
      ...(['open', 'half', 'folded', 'lip'] as const).map((position) =>
        h('span', { 'data-probe': position }),
      ),
      // The hairline over the tabs, where the half drawer's list ends.
      h('span', { 'data-probe': 'hair' }),
      textProbe,
    ),
  };
  /** What is here could not be written to storage, and has not been since. */
  let unsaved = options.safe.able === 'keepsNothing';
  const bar = h('p', { class: 'unsaved t-label', text: unsaved ? UNSAVED.never : UNSAVED.line });
  const showBar = () => {
    bar.hidden = !unsaved;
    // On the root, where the frame's rows are worked out from it.
    document.documentElement.toggleAttribute('data-unsaved', unsaved);
  };
  showBar();
  container.append(hints(), bar, layer.probes);

  // The keyboard, for the capture sheet to ride (plan section 13). The frame
  // is the layout viewport, so its height is what the sheet is placed in.
  /** Keys or touch: whether focus the app lands is drawn with its ring. */
  const modality = watchModality(document);
  const keyboard = trackKeyboard({
    root: document.documentElement,
    viewport: window.visualViewport ?? undefined,
    layoutHeight: () => container.getBoundingClientRect().height || window.innerHeight,
    onChange: () => {
      fitSheet();
      fitRide();
      keepFieldInView();
    },
  });

  // The animated path (moves.ts): with motion on, in a browser that can
  // play it, what changed is drawn on its way after each render.
  const moves = createMoves({
    container,
    layers: {
      screen: layer.screen,
      ghost: layer.ghost,
      morph: layer.morph,
      dock: layer.dock,
      drawer: layer.drawer,
      focus: layer.focus,
      focusFoot: layer.focusFoot,
    },
    animate: animateNative,
    timers: {
      set: (callback, ms) => setTimeout(callback, ms),
      clear: (handle) => clearTimeout(handle as ReturnType<typeof setTimeout>),
      now: monotonic,
    },
    enabled: () => animated(read()),
    gone: (what) => goneNow(what),
    dockNodes: (kind) => {
      const state = read();
      const t = now();
      const view = presentView(state, t);
      if (!view) return [];
      const live = presentLive(view, t, motion(state) === 'reduced');
      const built = dock({
        ...(kind === 'present'
          ? { present: presentButtons(view, clockFacts(state, t)) }
          : {
              capsule: {
                view,
                live,
                look: capsuleLook(state.bench.settings.places, 'open'),
                mode: 'picture' as const,
                onOpen: () => undefined,
              },
            }),
        captureOnLight: false,
        draftKept: false,
        onCapture: () => undefined,
      });
      return built.nodes.filter(
        (node) => node instanceof HTMLElement && !node.classList.contains('capture'),
      );
    },
  });

  const keys = new Map<HTMLElement, string>();
  const patches = new Map<HTMLElement, Built['patch']>();
  /** Rows ticked since the list was opened: they stay in place as discs. */
  const ticked = new Set<string>();
  /** The page on screen, as the tab and the pages pushed on it. */
  let pageNow: string | undefined;
  /**
   * A page just arrived: pushed, gone back to, or a tab's root. Where focus
   * lands if the control that had it went with the change: going back, the
   * row or button that opened the page; otherwise the page's title (SPEC 11,
   * "The order is top to bottom"). Spent once focus is put anywhere, and by
   * the person's next key or tap, and at the end of the task that made it.
   */
  let landing: { page: string; openers: string[] } | undefined;
  let shown:
    { position: DrawerPosition; tab: Tab; page: string | undefined; list: TaskList } | undefined;
  /** Taps on Step done, Pause and Resume are ignored until this moment (monotonic). */
  let guardUntil = 0;
  let lineGuardUntil = 0;
  /** Focus was opened from the open drawer's capsule: where the drawer rested before it opened. */
  let focusOverOpen: { before: typeof beforeOpen } | undefined;
  /**
   * The Me page in the stack was opened from Focus, so back from it returns
   * to Focus, and Focus keeps where it was opened from: `over` is its
   * `focusOverOpen` as Me was opened.
   */
  let meOverFocus: { over: typeof focusOverOpen } | undefined;
  /** When a touch last came down on the drawer in flight, if its click is still to come. */
  let flightTap: number | undefined;
  /** What the dock line's slot held, and where, at the last render. */
  let lastSlot: 'present' | 'capsule' | 'none' | undefined;
  let lastScene = '';
  /** Where the person was at the last render, as written to `bench.ui`. */
  let lastWhere = '';
  /** The tab and the pages on it at the last render, for the fade between pages. */
  let lastPlace = '';
  /** Whether the running task's own page was up at the last render, for the band behind its dock line. */
  let hadOwnPage = false;
  /** What Today showed at the last render, for the colour change on lighting. */
  let lastToday: TodayView['kind'] | undefined;
  /** Where the light around the step stood at the last render, if Today showed (answer 30). */
  let lastLight: string | undefined;
  let lightTimer: ReturnType<typeof setTimeout> | undefined;
  /** When a row was last given today, so that a repeat tap does not take the next. */
  let plannedAt = -Infinity;
  /** The next render follows a tap that grows the capsule back: a tab, back, or a fold. */
  let arrival: 'morph' | 'other' = 'other';
  /** The live Undo, if a tap in the last six seconds can be taken back. */
  let undo: UndoSlot | undefined;
  /** Where the drawer rested before it was opened, so Hide returns there. */
  let beforeOpen: { key: 'running' | 'idle'; position: 'half' | 'folded' } | undefined;
  let order = '';
  /** Whether the Focus layer was shown at the last render. */
  let focusShown = false;
  /** The Focus layer fading out after it closed (SPEC 10, Reduce Motion). */
  let leaving: ReturnType<typeof setTimeout> | undefined;
  let barRunning = false;
  /** The Focus timer's or a practice's time was up at the last render. */
  let clockUp = false;
  /** Where the sheet was opened over, at the last render. */
  let sheetFrom: string | undefined;
  let destroyed = false;
  let announcing: ReturnType<typeof setTimeout> | undefined;
  /**
   * The capture sheet, while it is open: a level of its own over whatever is
   * open (plan section 8). Held in memory only; what it holds is kept as a
   * draft in the store. `wrote` is there on the one that keeps going: each thing
   * filed since it opened, and its Undo.
   */
  let sheet: { to: CaptureTo; serial: number; wrote?: readonly act.Undo[] } | undefined;
  let sheetSerial = 0;
  /** Whether the sheet was shown at the last render. */
  let sheetShown = false;
  /** The sheet fading out after it closed. */
  let sheetLeaving: ReturnType<typeof setTimeout> | undefined;
  /** The raised lantern, or Today's step in Focus, coming back down: it fades in again. */
  let lowering: ReturnType<typeof setTimeout> | undefined;
  let draftTimer: ReturnType<typeof setTimeout> | undefined;
  /** Whether what is raised above the sheet fits, as last measured; else the capsule rides. */
  let raisedFits = true;
  /** Rows un-ticked in Tasks › Done since it was opened, and when they had been done. */
  const undone = new Map<string, string>();
  /**
   * Where each of the Tasks lists was scrolled, so back from a page finds it
   * there, after a reload under 15 minutes as well (plan section 4).
   */
  const remembered: Record<string, number> = Object.fromEntries(
    Object.entries(pendingScroll ?? {}).filter(([name]) => name.startsWith('tasks-')),
  );
  /** Every page under the one on screen as it was left, and the one just gone back to. */
  const left = pagesLeft();
  let returning: LeftPage | undefined;
  /** The control last tapped or pressed, by id: if a page opens, it is what opened it. */
  let lastTapped: string | undefined;
  /** The page has changed and is not drawn yet: nothing on the old one is carried over. */
  let turned = false;
  /** The task whose "Add a step" field has the keyboard (SPEC 3, plan section 13). */
  let stepField: string | undefined;
  let stepTimer: ReturnType<typeof setTimeout> | undefined;
  /** A sheet raised from a task's page: a level of its own, like capture's. */
  let tsheet: TaskSheet | undefined;
  let tsheetShown = false;
  /** The capsule its top edge carries, as last drawn. */
  let tsheetRide: string | undefined;
  let tsheetLeaving: ReturnType<typeof setTimeout> | undefined;
  /** The note or rename field of the sheet now open. */
  let tsheetField: HTMLInputElement | HTMLTextAreaElement | undefined;
  let tsheetTimer: ReturnType<typeof setTimeout> | undefined;
  /** When a list on screen last scrolled (monotonic), for the capsule's guard. */
  let lastScroll = Number.NEGATIVE_INFINITY;
  /**
   * The drawer under a finger or on its spring (drawer.ts): where it set out
   * from, what list travels with it, and what is drawn only for the journey.
   */
  let travel: Travel | undefined;
  /** Where the drawer rested at the last render, for the cross-fade at its foot. */
  let lastPosition: DrawerPosition | undefined;
  /** A journey has just ended: the foot's words fade in, with nothing to fade out. */
  let arrived = false;
  /** The drawer under the finger (drawer.ts), from the moment the app is up. */
  let drag: DrawerDrag | undefined;

  /** The half drawer's top at least, below the safe area: y 366 on the board. */
  const HALF_LEAST = 312;
  /** How far above capture's disc its lane begins (SPEC 9.7: 582 for a disc at 606). */
  const LANE_MARGIN = 24;
  /** The half drawer's top as last laid out, from the frame's top (layout()). */
  let halfTop: number | undefined;
  /** What the last render took the fit test to say, for layout() to check. */
  let fitted = true;
  /**
   * How much larger than its own default the person's phone sets its text: 1
   * at the default. Read from a probe 100 points tall.
   */
  function textScale(): number {
    const size = textProbe.getBoundingClientRect().height;
    return size > 0 ? size / 100 : 1;
  }

  /** The frame's width in the person's own points decides the larger layouts. */
  function fitText(): void {
    const width = container.getBoundingClientRect().width;
    const points = width > 0 ? width / textScale() : 390;
    container.toggleAttribute('data-large', textScale() > 1 && points < 300);
    container.toggleAttribute('data-larger', textScale() > 1 && points < 250);
  }

  /** A second render is under way because the fit changed: never a third. */
  let refitting = false;

  /**
   * Whether the half drawer fits (answer 24, SPEC 3): at least two rows whole
   * under its handle and above the hairline over the tabs. Its top is the
   * lantern's foot plus 16, or lower (layout()), so wherever the rows fit the
   * lantern is whole above them. Measured, not read from the screen's height:
   * an iPhone SE from the home screen has the room, and its Safari tab, with
   * the toolbars showing, has not. Before layout there is nothing to measure,
   * and the half drawer is allowed, as in a test.
   */
  function halfFits(): boolean {
    fitText();
    if (container.hasAttribute('data-large')) return false;
    const box = container.getBoundingClientRect();
    if (box.height === 0) return true;
    const hair = layer.probes.querySelector('[data-probe="hair"]');
    const foot = (hair?.getBoundingClientRect().top ?? 0) - box.top;
    if (foot <= 0) return true; // the hairline is not laid out: nothing to measure
    const header = layer.screen.querySelector('.hdr');
    const saTop = header ? header.getBoundingClientRect().top - box.top - 4 : 20;
    const top = halfTop ?? saTop + HALF_LEAST;
    const s = textScale();
    return foot - (top + 24 + 22 * s) >= 10 + 18 * s + 2 * Math.max(44, 22 + 22 * s);
  }

  /** Full motion, in a browser that can play it: the animated path (moves.ts). */
  function animated(state: AppDomains): boolean {
    return !destroyed && motion(state) === 'full' && canAnimate();
  }

  function motion(state: AppDomains): 'full' | 'reduced' {
    if (state.bench.settings.motion === 'reduced') return 'reduced';
    const query =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : undefined;
    return query?.matches ? 'reduced' : 'full';
  }

  /** Rebuilds a layer only when its key moved, keeping focus and scroll. */
  function paint(target: HTMLElement, key: string, build: () => Built): void {
    if (keys.get(target) === key) return;
    const active = document.activeElement;
    const focusId = active instanceof HTMLElement && target.contains(active) ? active.id : '';
    const quiet = isQuiet(active);
    const scroll = scrollOf(target);
    for (const [name, top] of Object.entries(scroll)) {
      if (name.startsWith('tasks-')) remembered[name] = top;
    }
    moves.beforePaint(target);
    const built = build();
    target.replaceChildren(...built.nodes);
    keys.set(target, key);
    patches.set(target, built.patch);
    const fresh = target === layer.screen && turned;
    // Before focus lands: the row that opened the page left may be inside one of these.
    if (fresh && returning) openAsLeft(target, returning.rows);
    for (const node of target.querySelectorAll<HTMLElement>('[data-scroll-key]')) {
      const name = node.dataset['scrollKey'] ?? '';
      const top =
        (fresh ? undefined : scroll[name]) ??
        (name.startsWith('tasks-') ? remembered[name] : undefined);
      if (top !== undefined) node.scrollTop = top;
    }
    if (focusId) {
      // A new page on the screen: where it says, even when the old page's
      // focused control has a namesake on the new one (the title, say).
      const arrival = target === layer.screen ? arrivedHome() : undefined;
      const again = document.getElementById(focusId);
      if (arrival) landFocus(quiet);
      else if (again && target.contains(again)) {
        if (quiet) focusOn(again, true);
        else again.focus();
      } else if (focusLost()) landFocus(quiet);
    }
  }

  /** The page is outside Tasks, where nothing of the drawer can be seen or take focus. */
  const handleAway = (): boolean => container.dataset['bare'] !== undefined;

  /** Nothing has focus, or what had it is no longer on the page. */
  function focusLost(): boolean {
    const active = document.activeElement;
    return !active || active === document.body || !active.isConnected;
  }

  /**
   * The control that had focus went with the rebuild (Start, Set aside, Done
   * on the last step): focus lands on what took its place, the screen's own
   * block, rather than falling to the page. A place has no block of its own,
   * so there it lands on the handle, whose Next line says what happened and
   * holds its Undo.
   */
  function landFocus(quiet = false): void {
    const arrival = arrivedHome();
    landing = undefined;
    if (arrival) return focusOn(arrival, quiet);
    const homes = [
      ...container.querySelectorAll<HTMLElement>('[data-focus-home]'),
      // Outside Tasks the handle is put away, and the page's title is what there is.
      ...(handleAway()
        ? layer.screen.querySelectorAll<HTMLElement>('[data-focus-title]')
        : layer.drawer.querySelectorAll<HTMLElement>('#b-handle')),
    ];
    const home = homes.find((node) => !node.closest('[inert]'));
    if (home) focusOn(home, quiet);
  }

  /**
   * Where focus lands on a page that has just arrived: the opener the person
   * came back to, if it is still there, or the page's title. Today has no
   * title to land on; its own blocks are its homes.
   */
  function arrivedHome(): HTMLElement | undefined {
    if (!landing || landing.page !== pageNow) return undefined;
    const title = layer.screen.querySelector<HTMLElement>('[data-focus-title]');
    return [...landing.openers.map((id) => document.getElementById(id)), title].find(
      (node): node is HTMLElement =>
        node instanceof HTMLElement && container.contains(node) && !node.closest('[inert]'),
    );
  }

  /** The control that opens `page`, by its id: the row in its list, or Me. */
  function openerOf(page: Page): string {
    switch (page.kind) {
      case 'task':
        return `r-${page.id}`;
      case 'routine':
        return `rt-${page.id}`;
      case 'practice':
        return `pr-${page.id}`;
      case 'excluded':
        return `x-${page.id}`;
      // A tool's evidence is opened from the tool and from Learn.
      case 'evidence':
        return nav.stack.length === 0 ? `ev-${page.id}` : 'm-evidence';
      case 'me':
        return 'b-me';
      case 'day':
        return 'tl-tasks';
      case 'tasks':
      case 'timer':
      case 'plans':
      case 'mindfulness':
      case 'exercise':
      case 'preparation':
      case 'routines':
      case 'sleep':
      case 'medication':
      case 'family':
        return nav.stack.length === 0 && through ? `n-${through}` : `tl-${page.kind}`;
      // A day that is not today's is opened from the list of them.
      case 'sleepDay':
      case 'logDay':
        return `ld-${page.date}`;
      case 'newRoutine':
      case 'familyNewRoutine':
        return 'r-new';
      case 'familyChild':
        return `c-${page.id}`;
      case 'familyNote':
        return `n-${page.of}`;
      case 'familyRoutine':
        return `rt-${page.of}`;
      case 'familyRead':
        return nav.stack.length === 0 ? 'ev-family' : `fr-${page.id}`;
      default:
        return `m-${page.kind}`;
    }
  }

  /** Whether the page has changed since the last render, and how: a back is noted with what it left. */
  function notePage(): void {
    const key = JSON.stringify([nav.tab, nav.stack]);
    if (pageNow !== undefined && key !== pageNow) {
      const [tab, stack] = JSON.parse(pageNow) as [Tab, Page[]];
      const wentBack =
        tab === nav.tab &&
        nav.stack.length < stack.length &&
        nav.stack.every((page, at) => JSON.stringify(page) === JSON.stringify(stack[at]));
      const from = wentBack ? stack[nav.stack.length] : undefined;
      const open = [undefined, ...nav.stack].map((_, height) =>
        JSON.stringify([nav.tab, nav.stack.slice(0, height)]),
      );
      const leaving = { ...leftAs(pageNow, layer.screen), opener: lastTapped };
      lastTapped = undefined;
      returning = left.turn(leaving, open);
      // The row that names the page it opens, and otherwise what was tapped to open it: a
      // page is opened from more than one place, and not every row is named for its page.
      const openers = from ? [openerOf(from), returning?.opener ?? ''] : [];
      const arrival = { page: key, openers };
      landing = arrival;
      // It holds for the change that made it, which lands focus in the same
      // task, and not for a later rebuild on the same page.
      queueMicrotask(() => {
        if (landing === arrival) landing = undefined;
      });
      turned = true;
      pendingScroll = undefined;
    }
    pageNow = key;
  }

  /**
   * Focus put where the person will want it next, after a tap that took it
   * away: the step after the sheet drops, say. With `quiet`, no ring is drawn
   * (SPEC 5.5 draws none after Save). The field always shows its focus, and a
   * browser carries that to wherever focus is moved from it, so a tap on
   * Save, which never takes focus itself, would ring the whole lantern. The
   * mark goes with the next key or when focus leaves, and the ring is the
   * person's again.
   *
   * Quiet is for touch only. A person moving by keys (modality.ts) has the
   * ring wherever focus lands, however the sheet was closed or saved: it is
   * the only thing that says where they are.
   */
  function focusOn(node: HTMLElement, quiet: boolean): void {
    if (modality.keys()) {
      node.focus({ preventScroll: true, focusVisible: true });
      return;
    }
    if (!quiet) {
      node.focus({ preventScroll: true });
      return;
    }
    node.dataset['quiet'] = '';
    node.addEventListener('blur', unquiet, { once: true });
    node.focus({ preventScroll: true, focusVisible: false });
  }

  function unquiet(event: Event): void {
    const node = event.currentTarget;
    if (node instanceof HTMLElement) delete node.dataset['quiet'];
  }

  /** Whether focus is where the app put it quietly, so a rebuild keeps it quiet. */
  function isQuiet(node: Element | null): boolean {
    return node instanceof HTMLElement && node.dataset['quiet'] !== undefined;
  }

  /** Nothing: its being there is what lets a touch show :active (bench.css, "Pressed"). */
  function onTouchStart(): void {}

  /** A key on what was focused quietly: the person is moving by keys, so the ring shows. */
  function onKeyDown(event: KeyboardEvent): void {
    if (['Shift', 'Control', 'Alt', 'Meta'].includes(event.key)) return;
    const target = event.target;
    if (target instanceof HTMLElement && isQuiet(target)) delete target.dataset['quiet'];
    // Escape is the keyboard's back, when nothing above took the key: a
    // sheet closes itself, and a field lets go of it. It closes Focus as
    // "⌄ Today" does, or folds the open drawer, as Hide does.
    if (
      event.key !== 'Escape' ||
      event.defaultPrevented ||
      event.isComposing ||
      sheet ||
      tsheet ||
      drag?.moving()
    ) {
      return;
    }
    if (focusOpen && focusShown) {
      event.preventDefault();
      closeFocus();
    } else if (isOpen() && !focusShown) {
      event.preventDefault();
      hideDrawer();
    }
  }

  function viewOf(): View {
    const top = topPage();
    if (top === undefined || top.kind === 'lists') return { kind: 'place' };
    return top.kind === 'day' ? { kind: 'today' } : { kind: 'page', page: top };
  }

  /** The page on top, if one is open over the tab. */
  function topPage(): Page | undefined {
    return nav.stack[nav.stack.length - 1];
  }

  /**
   * What the place at this height of the stack is called: the page's own name or
   * the nearest named one under it, and the tab's at the foot. `depth` 0 is what
   * is on screen, 1 is where back goes.
   */
  function placeName(depth: 0 | 1): string {
    for (let at = nav.stack.length - 1 - depth; at >= 0; at--) {
      const page = nav.stack[at];
      const name = page && pageName(page, read().children);
      if (name !== undefined) return name;
    }
    return PLACE[nav.tab];
  }

  /**
   * What Me's own back pill calls the page under it. Me opens over anything, so where
   * that is a page the person named, or one no pill has needed a name for until now, it
   * is named for what it is rather than for the nearest place under it.
   */
  function meFrom(): string {
    if (meOverFocus && present(read(), now()).kind !== 'none') return T.focus;
    const under = nav.stack[nav.stack.length - 2];
    const { tasks, routines } = read();
    const named =
      under?.kind === 'crisis'
        ? T.crisis
        : under?.kind === 'task'
          ? tasks.find(({ id }) => id === under.id)?.title
          : under?.kind === 'routine'
            ? routines.routines.find(({ id }) => id === under.id)?.title
            : undefined;
    return named ?? placeName(1);
  }

  /**
   * Outside Tasks there is only the lip: the rest of today and capture are in
   * Tasks and Focus (ADR-058).
   */
  const drawerRule = (state: AppDomains, t: Date, fits = halfFits()) =>
    drawerPositions(state, t, {
      view: viewOf(),
      largeText: !fits,
      outside: !isTasksPage(topPage()),
    });

  /** A page whose task or routine has gone (deleted, or from an old restore) is not shown. */
  function tidyNav(state: AppDomains): void {
    const there = stillThere(state);
    const still = nav.stack.filter((page) => {
      if (!there(page)) return false;
      // With the log off, all that is left of it is its door and its evidence.
      if (isMedicationPage(page)) {
        return page.kind === 'medication' || page.kind === 'logAbout' || has(state, 'medication');
      }
      return true;
    });
    if (still.length !== nav.stack.length) nav = { ...nav, stack: still };
  }

  // ---------------------------------------------------------------- the tools' books

  const deps: LogDeps = {
    read,
    write: commit,
    now,
    clock: clockTime,
    offer: offerUndo,
    drop: dropUndo,
    live: () => undo?.undo,
    announce,
    onMe: openMe,
    onBack: back,
    root: () => (nav.stack.length <= 1 ? PLACE[nav.tab] : undefined),
    from: () => placeName(1),
    pages: () => nav.stack,
    byMinute: () => motion(read()) === 'reduced',
    onHome: () => chooseTab('home'),
    need: () => through,
    onPush: push,
    onReplace: (page) => go({ ...nav, stack: [...nav.stack.slice(0, -1), page] }),
    onSheet: openTaskSheet,
    onCloseSheet: closeTaskSheet,
    onTitle: () => {
      const title = layer.screen.querySelector<HTMLElement>('[data-focus-title]');
      if (title) focusOn(title, true);
    },
    onTyping: (on) => {
      if (!on) return lendRoom(false);
      lendRoom(true);
      keepFieldInView();
    },
    refresh: () => {
      if (!destroyed) render();
    },
    safe,
    settings: () => settingsView(read()),
    onSettings: changeSettings,
    onDeleteAll: deleteAll,
    onScenario: scenario,
  };

  let logsAsked = false;
  let lastLogPage: string | undefined;
  let books: LogBooks | undefined;
  let notLoaded = false;
  /** Their pages, or undefined while their code is on its way. */
  const logs = (): LogBooks | undefined => (books ??= loadedLogs()?.logBooks(deps));

  function bringLogs(): void {
    if (loadedLogs()) return;
    const came = (failed: boolean) => () => {
      notLoaded = failed;
      if (!destroyed) render();
    };
    void loadLogs().then(came(false), came(true));
  }

  /** Me is the current place on every page opened over it, and no tab is (answer 72). */
  const underMe = (): boolean => nav.stack.some((page) => page.kind === 'me');

  /** A page that comes with the tools' code, which is not there for the first moments. */
  const comesLater = (page: Page): boolean =>
    isBookPage(page) || page.kind === 'kept' || page.kind === 'tasks';

  /** The page's name, and that it did not come if it did not. */
  const waitingPage = (page: Page): Built => ({
    nodes: [
      placeName(1) === T.me
        ? pageHeader(T.me, { onBack: back, onMe: openMe })
        : h(
            'header',
            { class: 'hdr' },
            backPill(placeName(1), back),
            h('span', { class: 'grow' }),
            meButton(openMe, 'b-me', underMe()),
          ),
      h(
        'div',
        { class: 'body page log', 'data-scroll-key': 'waiting' },
        h('h1', {
          class: 'page-title t-idle',
          ...TITLE,
          text:
            pageName(page, read().children) ??
            TOOLS.names[isFamilyPage(page) ? 'family' : 'routines'],
        }),
        notLoaded ? h('p', { class: 't-meta soft', text: NOT_LOADED }) : null,
      ),
    ],
  });

  // ---------------------------------------------------------------- render

  function render(): void {
    if (destroyed) return;
    // Anything that changes the screen while the drawer is on its spring
    // lands it first, where it was going. Under a finger it stays put.
    if (travel && drag?.flying()) {
      drag.finish();
      return;
    }
    const state = read();
    const t = now();
    tidyNav(state);
    const view = viewOf();
    // The other tools' code comes as soon as the app is open, and is asked for again
    // where it did not come and somebody opens one of them.
    const where = view.kind === 'page' ? view.page : undefined;
    const arrivedAt = where && comesLater(where) ? where.kind : undefined;
    if (!logsAsked || (notLoaded && arrivedAt && arrivedAt !== lastLogPage)) {
      logsAsked = true;
      bringLogs();
    }
    lastLogPage = arrivedAt;
    logs()?.onPage(!focusOpen && where && isBookPage(where) ? where : undefined);
    // Nothing about medication is ever said outside the log's own pages.
    if (undo?.undo.log && (focusOpen || view.kind !== 'page' || !isLogPage(view.page))) dropUndo();
    const current = present(state, t);
    // Focus goes with the present: after Done, Set aside, or the day's end, it
    // folds back to where it was opened, as "⌄ Today" would.
    if (focusOpen && current.kind === 'none') focusOpen = false;
    const wasFocus = focusShown;
    const showFocus = focusOpen;
    focusShown = showFocus;
    // The capture sheet is modal: everything under it is inert, Me excepted,
    // which the sheet carries over its own (SPEC 5.5). So is a sheet raised
    // from a task's page, with nothing excepted (SPEC 9.9).
    const sheetOpen = sheet !== undefined;
    const modal = sheetOpen || tsheet !== undefined;
    const byMinute = motion(state) === 'reduced';
    const places = state.bench.settings.places;

    // The drawer. Where two rows do not fit under the half drawer's handle it
    // rests folded, as it does at large text sizes (SPEC 9.8, answer 24).
    fitted = halfFits();
    const rule = drawerRule(state, t, fitted);
    const inTasks = isTasksPage(topPage());
    // While an Undo shows, a folded drawer whose day has emptied keeps its
    // handle rather than dropping to the lip, which has no row to hold the
    // Undo. A drawer the rule sends to half goes there at once, as part of the
    // tap, and carries the Undo on its own handle row: nothing folds to show
    // an Undo and nothing rises when it ends (answer 1).
    const position: DrawerPosition =
      undo?.hold && rule.position === 'lip' ? 'folded' : rule.position;
    const open = position === 'open';
    // The present's own page is lit charcoal on either places (SPEC 5.8):
    // a charcoal screen of the present, as Today is.
    const ownPage =
      view.kind === 'page' &&
      view.page.kind === 'task' &&
      current.kind !== 'none' &&
      current.task.id === view.page.id;

    notePage();

    // Moving between lists clears the rows ticked in them. The half drawer
    // and the open one show the same day's list, so a tick there keeps its
    // disc across Hide or a pull between them: with "Done today" off, the disc
    // is the only way back once the drawer is no longer open (SPEC 9.7). At its
    // lip and folded it shows none, and the list is the page's own, which is the
    // same one while the notice of a tick comes and goes under it: a row that left
    // then would put the next one under the finger.
    const page = JSON.stringify(topPage());
    const listed = (at: DrawerPosition) => at === 'half' || at === 'open';
    if (
      shown &&
      (listed(shown.position) !== listed(position) ||
        shown.tab !== nav.tab ||
        shown.page !== page ||
        shown.list !== nav.list)
    ) {
      ticked.clear();
      undone.clear();
    }
    shown = { position, tab: nav.tab, page, list: nav.list };

    // The present, as it is now, and what Today shows.
    const presentNow = presentView(state, t);
    const live = presentNow && presentLive(presentNow, t, byMinute);
    const today = view.kind === 'today' ? todayView(state, t, ticked) : undefined;
    // What the dock line's slot holds. On the open drawer the lantern has
    // folded into the capsule, which sits on the cover with capture (SPEC
    // 5.2). In Focus it holds Today's buttons in Today's places (SPEC 3).
    const mode = capsuleMode(showFocus ? { kind: 'focus' } : view, current, position, false);
    const lit = today?.kind === 'lit' && !open;
    // The present's own page: the same buttons in the same places, so what ends a
    // step or holds the clock is never a page away (SPEC 5.8).
    const ownLit = !showFocus && ownPage && !open;
    const onDock = showFocus || lit || ownLit ? presentNow : undefined;
    // The Focus timer, a practice or a routine has the slot everywhere but on its own
    // page, where the slot holds a task's own buttons, on the idle day, which says it in
    // its own place, and where nothing that runs is shown. A paused task gives way to it.
    const pin = pinHere(state);
    const facts = pin?.kind === 'clock' ? pin.facts : undefined;
    const onPin = pin !== undefined && where !== undefined && isPinPage(where, pin);
    const pinShown =
      pin !== undefined && !onPin && !onDock && where?.kind !== 'crisis' && today?.kind !== 'idle';
    const hasCapsule = !lit && !pinShown && mode !== 'hidden' && !!presentNow && !!live;
    // Capture's sheet, and what it is over: what is lit stays lit above it
    // over Today or Focus; over a place the capsule rides it (SPEC 5.5).
    const over = !sheetOpen
      ? undefined
      : showFocus
        ? ('focus' as const)
        : today?.kind === 'lit' && !open
          ? ('today' as const)
          : ('place' as const);

    // The animated path (moves.ts) looks at the page as it was, before
    // anything below changes it, and draws the way to what it becomes.
    const scene: Scene = {
      tab: nav.tab,
      place: JSON.stringify([nav.tab, nav.stack]),
      depth: nav.stack.length,
      present: presentNow?.task.id,
      kind: presentNow?.kind,
      step: presentNow?.steps.current?.id,
      today: today?.kind === 'written' ? 'planned' : today?.kind,
      position,
      focus: showFocus,
      slot: onDock ? 'present' : hasCapsule ? 'capsule' : 'none',
      lit: lit && !showFocus,
      sheet: over,
      raised: tsheet !== undefined,
    };
    const before = moves.last;
    moves.begin(scene);
    const anim = animated(state);
    if (anim) container.dataset['anim'] = '';
    else delete container.dataset['anim'];

    // Outside Tasks there is no capture and no rest of today: the page runs down
    // to the tabs, and what is running is pinned over them.
    if (inTasks) delete container.dataset['bare'];
    else container.dataset['bare'] = '';
    container.dataset['drawer'] = position;
    container.dataset['places'] = places;
    container.dataset['motion'] = byMinute ? 'reduced' : 'full';
    if (showFocus) container.dataset['focus'] = 'open';
    else delete container.dataset['focus'];

    // The page.
    const lists =
      topPage()?.kind === 'lists'
        ? tasksView(state, t, nav.list, { keep: ticked, undone })
        : undefined;
    const taskPage =
      view.kind === 'page' && view.page.kind === 'task'
        ? taskPageView(state, t, view.page.id)
        : undefined;
    layer.screen.className = today ? 'screen today' : taskPage ? 'screen task' : 'screen';
    if (today) layer.screen.dataset['lamp'] = lampOf(today);
    else delete layer.screen.dataset['lamp'];
    const parts = { today, lists, taskPage };
    const built = keys.get(layer.screen);
    paint(layer.screen, screenKey(view, parts), () => screen(view, parts, live));
    // So is the page of a timer, a practice or a routine while it runs (ADR-064).
    const lamplit = layer.screen.querySelector('.body.running') !== null;
    const ground = view.kind === 'today' || ownPage || lamplit ? 'present' : 'place';
    container.dataset['ground'] = ground;
    themeColor(!showFocus && ground === 'place' && places === 'white' ? WHITE : CHARCOAL);
    // Another tab is there at once on either path, with no frame that is empty
    // (ADR-064). Under Reduce Motion (SPEC 10; plan section 14, phase A) a page
    // pushed or popped fades in over the canvas, and Today lighting on Start
    // comes up as a 150 ms colour change. With motion on, moves.ts slides the
    // page and grows the sentence instead. Only what this paint built fades: a
    // rebuild on the same page, or a choice in the Tasks switcher, does not.
    const place = JSON.stringify([nav.tab, nav.stack]);
    if (keys.get(layer.screen) !== built && lastPlace !== '') {
      if (place !== lastPlace) {
        // With motion on, a page pushed or popped on a tab slides (moves.ts).
        if (before?.tab === nav.tab && !moves.slides(before, scene)) {
          for (const child of layer.screen.children) fadeOnce(child, 'enter', PAGE_FADE_MS);
        }
      } else if (lastToday === 'idle' && today?.kind === 'lit' && !anim) {
        const lantern = layer.screen.querySelector('.lantern');
        if (lantern) fadeOnce(lantern, 'lighting', LIGHTING_MS);
      }
    }
    lastPlace = place;
    lastToday = today?.kind;
    // The open drawer covers the screen, and Focus covers everything but the
    // dock line: what is under either is not read or reached.
    for (const under of [layer.screen, layer.fade]) {
      if (open || showFocus || modal) under.setAttribute('inert', '');
      else under.removeAttribute('inert');
    }
    for (const under of [layer.foot, layer.tabs]) {
      if (showFocus || modal) under.setAttribute('inert', '');
      else under.removeAttribute('inert');
    }

    // Focus, the capsule opened all the way (SPEC 5.4).
    if (showFocus && presentNow && live) {
      stopLeaving();
      const back = placeName(0);
      const ends = resumeEnds(presentNow, facts);
      paint(layer.focus, JSON.stringify(['focus', ...focusKey(presentNow, back, ends)]), () =>
        focusScreen(presentNow, live, back, focusActions(presentNow), ends),
      );
      paint(layer.focusFoot, footKey(state, t), () => footOf(state, t));
      // A long step gives way to the pinned clock (answer 27).
      const step = layer.focus.querySelector<HTMLElement>('#f-step');
      if (step) {
        step.classList.remove('small', 'long');
        fitStep(step, Number.parseFloat(getComputedStyle(step).lineHeight) || 0);
      }
    } else if (wasFocus) {
      startLeaving();
    }
    if (showFocus && modal) {
      for (const part of [layer.focus, layer.focusFoot]) part.setAttribute('inert', '');
    }

    // The dock line.
    const capsule =
      hasCapsule && presentNow && live
        ? {
            view: presentNow,
            live,
            look: capsuleLook(lamplit ? 'charcoal' : places, position),
            mode,
            onOpen: tapCapsule,
          }
        : undefined;
    clockUp = facts?.over === true;
    const clock =
      pin && pinShown
        ? {
            look: pinLook(pin, byMinute),
            lifted: capsuleLook(lamplit ? 'charcoal' : places, position) === 'lifted',
            current: pinNow,
            onOpen: openPin,
          }
        : undefined;
    const props: DockProps = {
      ...(onDock ? { present: presentButtons(onDock, facts) } : {}),
      ...(clock ? { clock } : capsule ? { capsule } : {}),
      captureOnLight:
        !showFocus &&
        (open ||
          (ground === 'present' && position === 'half') ||
          (ground === 'place' && places === 'white')),
      // While the sheet is up, its draft is in it, not kept behind the disc.
      draftKept:
        !sheetOpen &&
        state.bench.drafts.capture !== undefined &&
        state.bench.drafts.capture.text.trim() !== '',
      ...(inTasks || showFocus ? { onCapture: () => openCapture() } : {}),
    };
    const slot = props.present ? 'present' : props.capsule ? 'capsule' : 'none';
    // The lantern and Focus fold into the capsule, and grow out of it, as a
    // 200 ms cross-fade, the capsule fading in already in its slot (SPEC 10,
    // Reduce Motion). With motion on, moves.ts grows and folds them instead. On another
    // tab it is there with the page (ADR-064).
    const morph =
      before?.tab === nav.tab &&
      lastSlot !== undefined &&
      lastSlot !== slot &&
      (slot === 'capsule' || lastSlot === 'capsule');
    guardArrival(props, view, open, showFocus);
    paint(layer.dock, dockKey(props), () => dock(props));
    if (modal) layer.dock.setAttribute('inert', '');
    else layer.dock.removeAttribute('inert');
    // With motion on, moves.ts draws the way between them over this, and the
    // class stays so the page is the same either way.
    if (morph) {
      for (const node of layer.dock.querySelectorAll('.capsule, .dock-pill')) {
        node.classList.add('enter');
      }
    }
    // The band behind the dock line: on a place under the capsule, and on the
    // running task's own page under its buttons, so what scrolls under either
    // greys out above it and is never sliced by its edge (SPEC 9.7's covered
    // row, for a page). It comes up with the page's colour as Start lights it.
    // The drawn edge and the solid ground under it (SPEC 7; answer 68): on
    // every place and pushed page, with a capsule or without one.
    layer.fade.hidden = !((ground === 'place' || ownLit || lamplit) && !open);
    if (ownLit && !hadOwnPage) fadeOnce(layer.fade, 'lighting', LIGHTING_MS);
    hadOwnPage = ownLit;

    // The drawer, and Hide at its foot when it is open. While the drawer
    // travels, what it carries is left as it is until it comes to rest.
    if (position === 'lip' || showFocus || modal) layer.drawer.setAttribute('inert', '');
    else layer.drawer.removeAttribute('inert');
    const moreShown = layer.drawer.querySelector(':scope > .handle.folded .h-more') !== null;
    const hideShown = layer.foot.querySelector('.handle.hide .h-more') !== null;
    if (!travel) {
      paint(layer.drawer, drawerKey(state, t, position, today), () =>
        drawer(state, t, position, today),
      );
    }
    const band = open ? bandUndo() : undefined;
    paint(layer.foot, open ? JSON.stringify(['hide', band?.undo.name]) : '', () => ({
      nodes: open
        ? hideFoot(
            () => lineGuarded() || hideDrawer(),
            band && { ...linesOf(band)!, name: band.undo.name, onUndo: takeBack },
          )
        : [],
    }));

    if (!travel && lastPosition !== undefined && lastPosition !== position) {
      handover(lastPosition, position, { journey: arrived, moreShown, hideShown });
    }
    lastPosition = position;

    // The tabs.
    // On Me and the pages under it no tab is current (answer 72).
    const tabNow = underMe() ? undefined : nav.tab;
    paint(layer.tabs, JSON.stringify([tabNow]), () => ({ nodes: tabs(tabNow, chooseTab) }));

    // Capture's sheet (SPEC 5.5). Over Today or Focus, what is lit stays lit
    // above it; over a place, the capsule rides the sheet's top edge, as a
    // picture. Where what is lit does not fit above the sheet, the capsule
    // rides there too (measured in fitSheet).
    const from = over;
    if (from) container.dataset['sheet'] = from;
    else delete container.dataset['sheet'];
    // The light around the step never jumps (answer 30). Where it stands
    // changes on Start, when capture raises the lantern or lets it down, and
    // when Today is left: it fades out over 150 ms where it stood and in
    // where it now stands, on either motion path. Arriving at Today, the
    // light comes with the screen; and a page that slides in over Today
    // (moves.ts) takes Today's picture away with its light in it.
    const light = !today
      ? undefined
      : today.kind === 'lit' && from === 'today'
        ? 'raised'
        : lampOf(today);
    if (lastLight !== undefined && light !== lastLight && !moves.slides(before, scene)) {
      layer.screen.dataset['lightFrom'] = lastLight;
      if (lightTimer !== undefined) clearTimeout(lightTimer);
      lightTimer = setTimeout(() => {
        lightTimer = undefined;
        delete layer.screen.dataset['lightFrom'];
      }, LIGHTING_MS + 50);
    }
    lastLight = light;
    let rides = false;
    if (sheet && from) {
      stopSheetLeaving();
      const ride =
        presentNow &&
        live &&
        (from !== 'place' || capsuleMode(view, current, position, true) === 'picture')
          ? {
              view: presentNow,
              live,
              look: from === 'place' ? capsuleLook(places, position) : ('lifted' as const),
            }
          : undefined;
      rides = ride !== undefined && (from === 'place' || !raisedFits);
      // Me is above the sheet wherever the screen under it has Me.
      const me = showFocus || open || !(view.kind === 'page' && view.page.kind === 'me');
      const rideKey = ride
        ? [presentKey(ride.view), ride.look, capsuleShape(ride.view, ride.live)]
        : null;
      paint(layer.sheet, JSON.stringify(['sheet', sheet.serial, me, rideKey]), () =>
        sheetOf(ride, me),
      );
    } else if (sheetShown) {
      startSheetLeaving();
    }
    if (sheetShown && !sheetOpen && (sheetFrom === 'today' || sheetFrom === 'focus')) lower();
    sheetShown = sheetOpen;
    sheetFrom = from;
    if (rides) container.dataset['ride'] = '';
    else delete container.dataset['ride'];

    // A sheet raised from a task's page (SPEC 9.9), with the capsule riding
    // its top edge as a picture where the page carries one.
    if (tsheet) {
      stopTSheetLeaving();
      const ride =
        presentNow && live && capsuleMode(view, current, position, true) === 'picture'
          ? { view: presentNow, live, look: capsuleLook(places, position) }
          : undefined;
      const rideKey = JSON.stringify(
        ride && [presentKey(ride.view), ride.look, capsuleShape(ride.view, ride.live)],
      );
      const sheetNow = tsheet;
      let carried = false;
      paint(layer.tsheet, JSON.stringify(['tsheet', tsheetKey(state, t, sheetNow)]), () => {
        carried = true;
        return taskSheetOf(sheetNow, ride);
      });
      // What changes on its top edge changes there, and what is typed under it stays.
      const panel = layer.tsheet.querySelector('.ts-panel');
      if (!carried && panel && rideKey !== tsheetRide) carry(panel, ride);
      tsheetRide = rideKey;
      // Under Reduce Motion it fades in once, as it opens (SPEC 10), not each
      // time a choice in it rebuilds it. With motion on it rises (moves.ts).
      if (!tsheetShown) layer.tsheet.querySelector('.csheet')?.classList.add('enter');
    } else if (tsheetShown) {
      startTSheetLeaving();
    }
    tsheetShown = tsheet !== undefined;
    if (tsheet) container.dataset['tsheet'] = tsheet.kind;
    else delete container.dataset['tsheet'];

    // Reading order: top to bottom, then the dock line, then the drawer, except
    // where the drawer's list is read before capture: on the half drawer (SPEC
    // 11, list 7) and the open one, whose Hide is read after the dock line from
    // its own layer (list 2). Moving a node takes focus off anything inside it,
    // so only the drawer moves, and focus is put back where it was.
    const wanted = position === 'half' || open ? 'list-first' : 'dock-first';
    if (order === '') {
      container.append(
        ...(wanted === 'list-first'
          ? [
              layer.ghost,
              layer.screen,
              layer.fade,
              layer.focus,
              layer.drawer,
              layer.dock,
              layer.foot,
              layer.tabs,
              layer.focusFoot,
              layer.morph,
              layer.sheet,
              layer.tsheet,
              layer.live,
            ]
          : [
              layer.ghost,
              layer.screen,
              layer.fade,
              layer.focus,
              layer.dock,
              layer.drawer,
              layer.foot,
              layer.tabs,
              layer.focusFoot,
              layer.morph,
              layer.sheet,
              layer.tsheet,
              layer.live,
            ]),
      );
    } else if (order !== wanted) {
      const active = document.activeElement;
      const quiet = isQuiet(active);
      container.insertBefore(layer.drawer, wanted === 'list-first' ? layer.dock : layer.foot);
      if (
        active instanceof HTMLElement &&
        active.isConnected &&
        document.activeElement !== active
      ) {
        focusOn(active, quiet);
      }
    }
    order = wanted;

    barRunning =
      current.kind === 'running' &&
      (today?.kind === 'lit' || capsule !== undefined || showFocus || rides || ownPage);
    if (facts && !facts.over && (clock || onPin)) barRunning = true;
    patchAll(live);
    keepSheetLines();
    fitLantern();
    if (!travel) {
      layout();
      // The lantern's foot is known only once it is drawn, and it sets the
      // half drawer's top: if that changes what fits, draw once more.
      if (!refitting && halfFits() !== fitted) {
        refitting = true;
        try {
          render();
        } finally {
          refitting = false;
        }
        return;
      }
    }
    fitSheet();
    fitRide();
    // Focus has closed and what had focus went with it: back where it was
    // opened, on the capsule if it is there, otherwise the screen's own block
    // (or, on a place after Done or Set aside, the handle). Judged here, once
    // every layer's inert is settled: Done on the dock line loses its focus
    // while the drawer is still inert under Focus.
    // Closed for Me, Focus lands on the page Me opened.
    if (wasFocus && !showFocus && (focusIn(layer.focus, layer.focusFoot) || focusLost())) {
      const capsuleButton =
        layer.dock.querySelector<HTMLElement>('#b-capsule') ??
        layer.screen.querySelector<HTMLElement>('#b-focus');
      if (arrivedHome()) landFocus();
      else if (capsuleButton) capsuleButton.focus({ preventScroll: true });
      else landFocus();
    }
    // Only while the clock runs (answer 6): paused, the screen is left to
    // the phone's own auto-lock.
    // The same for the Focus timer and a practice, on their own page.
    holdAwake(
      (showFocus && current.kind === 'running') ||
        (onPin && !showFocus && facts?.over === false && facts.clock.rest !== true),
    );
    if (pendingScroll) scrollTo(container, pendingScroll);
    // Last, once everything on the page has the height it had.
    if (returning) scrollTo(layer.screen, returning.scroll);
    returning = undefined;
    turned = false;
    ticker?.refresh();
    syncHistory();
    // An Undo kept past its six seconds for its focus goes once the pill has
    // lost it, however it lost it: here a paint took the pill away (Focus
    // opening or closing, the drawer opening) with no focusout to say so.
    if (undo?.expired && !undoHasFocus()) {
      undoLeft();
      undo = undefined;
      render();
    }
    rememberWhere(showFocus);
  }

  /**
   * Where the person is, written on a page change as well as on hide (plan
   * section 6), so a page iOS kills before it can say it went away still
   * comes back where it was, if that was under 15 minutes ago. Never on a
   * scroll, since every write clones the whole document.
   */
  function rememberWhere(inFocus: boolean): void {
    const where = JSON.stringify([nav.tab, nav.stack, nav.list, inFocus]);
    if (where === lastWhere) return;
    lastWhere = where;
    // Opening is not a page change: what is stored already says where to
    // open, and the next page change or the page being hidden writes anew.
    if (quietBoot) {
      quietBoot = false;
      return;
    }
    const state = read();
    commit({ ...state, bench: { ...state.bench, ui: uiRecord(now()) } });
  }

  /**
   * A fade that runs once, as a node arrives. Its class goes once the fade is
   * over, so a later animation on the same node (what is raised above the
   * capture sheet, coming back down) never hands back to it and runs it again.
   */
  function fadeOnce(node: Element, name: string, ms: number): void {
    node.classList.add(name);
    setTimeout(() => node.classList.remove(name), ms + 50);
  }

  function patchAll(live: PresentLive | undefined): void {
    for (const patch of patches.values()) patch?.(live);
  }

  /** The ticker's second: the bar, the minutes and the labels, in place. */
  function patchLive(): void {
    const state = read();
    const t = now();
    const presentNow = presentView(state, t);
    patchAll(presentNow && presentLive(presentNow, t, motion(state) === 'reduced'));
  }

  // ---------------------------------------------------------------- the parts

  /** What the page is made of, worked out once per render for its key and its build. */
  interface ScreenParts {
    today: ReturnType<typeof todayView> | undefined;
    lists: TasksView | undefined;
    taskPage: TaskPageView | undefined;
  }

  function screenKey(view: View, parts: ScreenParts): string {
    const { today, lists, taskPage } = parts;
    if (lists) return JSON.stringify(['tasks', listsShape(lists)]);
    if (today) {
      const clock = todayClock();
      return JSON.stringify([
        'today',
        today.kind,
        today.date,
        placeName(1),
        today.kind === 'lit'
          ? presentKey(today.present)
          : today.kind === 'idle'
            ? idleKey(today.idle)
            : today.kind === 'written'
              ? [today.rows, today.more]
              : today.heading,
        clock && [clock.look.name, clock.ends],
      ]);
    }
    if (view.kind === 'page' && view.page.kind === 'me') {
      return JSON.stringify(['page', view.page, meFrom(), backupLine()]);
    }
    if (view.kind === 'page' && view.page.kind === 'crisis') {
      return JSON.stringify(['page', view.page, placeName(1), safe.aboutChild()]);
    }
    if (view.kind === 'page' && view.page.kind === 'task') {
      return JSON.stringify([
        'page',
        view.page,
        nav.tab,
        taskPage ? taskPageKey(taskPage) : null,
        fieldOpen(view.page.id),
      ]);
    }
    if (view.kind === 'page' && isBookPage(view.page)) {
      // A page that nothing redraws has null for its key, which is not "waiting".
      const here = logs();
      return JSON.stringify([
        'page',
        view.page,
        placeName(1),
        here ? here.pageKey(view.page) : ['waiting', notLoaded],
      ]);
    }
    if (view.kind === 'place' && nav.tab === 'home') {
      return JSON.stringify(['home', loggingDay(now()), kept(read())]);
    }
    return JSON.stringify([
      view.kind,
      view.kind === 'page' ? view.page : nav.tab,
      nav.tab,
      nav.stack.length === 0,
      view.kind === 'page' && comesLater(view.page) && (logs() ? 'here' : notLoaded),
    ]);
  }

  /**
   * A list as built, for its key: in Today the next timed row's "in N min" and
   * the spoken names follow the clock and are moved in place, so only which
   * row carries the "in" line is part of it.
   */
  function listsShape(lists: TasksView): unknown {
    if (lists.list !== 'today') return lists;
    const later = lists.day.later.map((row) => ({
      ...row,
      inLine: row.inLine !== undefined,
      label: undefined,
    }));
    return { ...lists, day: { ...lists.day, later } };
  }

  function screen(view: View, parts: ScreenParts, live: PresentLive | undefined): Built {
    const { today, lists, taskPage } = parts;
    if (lists) {
      return tasksScreen(
        lists,
        {
          back: placeName(1),
          onBack: back,
          onMe: openMe,
          onList: chooseList,
          onRow: openTask,
          onTick: (id) => {
            ticked.add(id);
            run(act.tick, id);
          },
          onUntick: (id) => {
            const task = read().tasks.find((item) => item.id === id);
            if (nav.list === 'done' && task?.doneAt) undone.set(id, task.doneAt);
            untickRow(id);
          },
          onToday: planRow,
          // Its sheet is the other tools' own, and comes with their code.
          onMore: () => logs() && openTaskSheet('logToolMore', '', 'b-more'),
        },
        () => tasksView(read(), now(), nav.list, { keep: ticked, undone }),
      );
    }
    if (today) {
      return todayScreen(
        today,
        live,
        {
          onMe: openMe,
          onFocus: () => openFocus('lantern'),
          onSetAside: (id) => run(act.setAside, id),
          onOpenTask: (id) => push({ kind: 'task', id }),
          onStart: (id) => run(act.start, id),
          onTick: (id) => {
            ticked.add(id);
            run(act.tick, id);
          },
          onUntick: untickRow,
          onToday: planRow,
          onSeeAll: () => openLists('inbox'),
          // Written from a day with nothing on it, it is for that day.
          onCapture: () => openCapture('today'),
          onBack: back,
          onLists: () => openLists(nav.list),
        },
        placeName(1),
        () => todayView(read(), now(), ticked),
        todayClock(),
      );
    }
    const actions = {
      onMe: openMe,
      onBack: back,
      onPush: push,
      onAgain: () => void store.flush().catch(() => undefined),
      onNotNow: () => {
        safe.notNow();
        render();
        const title = layer.screen.querySelector<HTMLElement>('[data-focus-title]');
        if (title) focusOn(title, true);
      },
    };
    if (view.kind === 'page') {
      if (isBookPage(view.page)) return logs()?.page(view.page) ?? waitingPage(view.page);
      switch (view.page.kind) {
        case 'me':
          return meScreen(
            meFrom(),
            actions,
            backupLine(),
            safe.able === 'keepsNothing' ? 'never' : unsaved ? 'unsaved' : 'backup',
          );
        case 'crisis':
          return crisisScreen(placeName(1), actions, safe.aboutChild(), underMe());
        case 'kept':
          return (
            logs()?.keptScreen(placeName(1), () => kept(read()), {
              onBack: back,
              onMe: openMe,
              onToggle: toggleKept,
            }) ?? waitingPage(view.page)
          );
        case 'tasks':
          return (
            logs()?.aboutTasks(placeName(1), { onBack: back, onMe: openMe, onUse: useTasks }) ??
            waitingPage(view.page)
          );
        case 'task': {
          const id = view.page.id;
          const task = read().tasks.find((item) => item.id === id);
          if (!task || !taskPage) return { nodes: [] };
          return taskScreen({
            view: taskPage,
            task,
            live: taskPage.present ? live : undefined,
            back: placeName(1),
            field: { open: fieldOpen(id), text: fieldText(id) },
            current: () => taskPageView(read(), now(), id),
            actions: {
              onBack: back,
              onMe: openMe,
              onMore: () => openTaskSheet('more', id, 'b-more'),
              onWhen: () => openTaskSheet('when', id, 'p-when'),
              onStart: () => run(act.start, id),
              onStepFocus: () => stepFocused(id),
              onStepInput: (text) => stepDraftLater(id, text),
              onStepEnter: (text) => addStepNow(id, text),
              onStepLeave: (text) => leaveStepField(id, text),
              onReopenStep: (stepId) => {
                const before = read();
                if (undo?.undo.step === stepId) dropUndo();
                run(act.reopenStep, stepId);
                if (read() === before) render();
              },
              onFull: () => openFocus('lantern'),
              onNotDone: () => run(act.untick, id),
            },
          });
        }
      }
    }
    switch (nav.tab) {
      case 'home':
        return homeScreen(longDate(loggingDay(now())), kept(read()), {
          onMe: openMe,
          onNeed: openNeed,
          onOpen: openTool,
          onPush: push,
        });
      case 'tools':
        return toolsScreen({ onMe: openMe, onOpen: openTool });
      case 'learn':
        return learnScreen({ onMe: openMe, onPush: push });
    }
  }

  function dockKey(props: DockProps): string {
    return JSON.stringify([
      // A clock's words are moved in place. A routine's change with its step.
      props.clock
        ? [
            'clock',
            props.clock.look.name,
            props.clock.lifted,
            props.clock.look.bar ? 0 : props.clock.look,
          ]
        : null,
      props.present
        ? [
            'present',
            props.present.taskId,
            props.present.paused,
            props.present.step,
            props.present.isLast,
            props.present.ends,
          ]
        : props.capsule
          ? [
              'capsule',
              presentKey(props.capsule.view),
              props.capsule.look,
              props.capsule.mode,
              capsuleShape(props.capsule.view, props.capsule.live),
            ]
          : ['none'],
      props.captureOnLight,
      props.draftKept,
      props.onCapture !== undefined,
    ]);
  }

  /** What changes the capsule's make-up rather than its live figures. */
  function capsuleShape(view: PresentView, live: PresentLive): unknown[] {
    return [view.kind === 'paused' && live.facts.usedUp];
  }

  function drawerKey(
    state: AppDomains,
    t: Date,
    position: DrawerPosition,
    today: ReturnType<typeof todayView> | undefined,
  ): string {
    if (position === 'lip') return 'lip';
    if (position === 'half') {
      const list = dayList(state, t, { keep: ticked, ...exclusion(today) });
      return JSON.stringify(['half', list, halfUndo()?.undo.name]);
    }
    if (position === 'open') {
      // The next row's "in N min" and the spoken names follow the clock and are
      // moved in place; which row carries the "in" line is part of the key.
      const list = dayList(state, t, { keep: ticked, inLine: true });
      const later = list.later.map((row) => ({
        ...row,
        inLine: row.inLine !== undefined,
        label: undefined,
      }));
      return JSON.stringify(['open', { ...list, later }]);
    }
    // "in N min" follows the clock and is moved in place; whether it is there is not.
    const held = lineUndo();
    if (!isTasksPage(topPage())) return JSON.stringify(['said', linesOf(held), held?.undo.name]);
    const next = handleLine(state, t, linesOf(held));
    return JSON.stringify(['folded', lineShape(next), held?.undo.name]);
  }

  /**
   * The Next line as the handle shows it. On the crisis page and any page
   * under it, it carries no "in 25 min" and no "until 10:40": the page shows
   * no timer of any kind (SPEC 12), and a figure that counts down, or the end
   * of a slot under way, is one (answers 15 and 109).
   */
  function handleLine(state: AppDomains, t: Date, lines?: act.Undo['lines']) {
    const next = nextLine(state, t, lines);
    const calm = nav.stack.some((page) => page.kind === 'crisis');
    if (!calm || next.kind !== 'line') return next;
    return { ...next, inMinutes: undefined, until: undefined };
  }

  /** A Next line or foot as built: whether "in N min" is there, not its figure. */
  function lineShape(next: ReturnType<typeof nextLine>): unknown {
    return next.kind === 'line' ? { ...next, inMinutes: next.inMinutes !== undefined } : next;
  }

  /** The Undo the Next line carries: none while Focus is over it, whose foot has it. */
  function lineUndo(): UndoSlot | undefined {
    return focusShown ? undefined : undo;
  }

  /**
   * The Undo the open drawer's Hide band carries: Save's only. The open
   * drawer has no Next line; a tick there has its row's disc to take it back,
   * and Save has nothing else.
   */
  function bandUndo(): UndoSlot | undefined {
    return undo?.undo.reopen ? lineUndo() : undefined;
  }

  /**
   * The Undo the half drawer's handle row carries (answer 1): every one but a
   * tick's, whose row is in the list under it with its disc, the same way
   * back under the same name.
   */
  function halfUndo(): UndoSlot | undefined {
    return undo?.undo.ticked === undefined ? lineUndo() : undefined;
  }

  function exclusion(today: ReturnType<typeof todayView> | undefined): { exclude?: string } {
    const id = today ? idleLitId(today) : undefined;
    return id === undefined ? {} : { exclude: id };
  }

  function drawer(
    state: AppDomains,
    t: Date,
    position: DrawerPosition,
    today: ReturnType<typeof todayView> | undefined,
  ): Built {
    if (position === 'lip') return { nodes: [] };
    const rows = {
      onRow: openTask,
      onTick: (id: string) => {
        ticked.add(id);
        run(act.tick, id);
      },
      onUntick: untickRow,
    };
    if (position === 'half') {
      const held = halfUndo();
      const said = held && nextLine(state, t, linesOf(held));
      return {
        nodes: halfDrawer({
          list: dayList(state, t, { keep: ticked, ...exclusion(today) }),
          onOpen: () => lineGuarded() || openDrawer(),
          ...rows,
          ...(held && said?.kind === 'line'
            ? {
                undo: {
                  line1: linesOf(held)!.line1,
                  label: handleLabel(said),
                  name: held.undo.name,
                  onUndo: takeBack,
                },
              }
            : {}),
        }),
      };
    }
    if (position === 'open') {
      // The whole of today: the idle lantern is under the drawer, so the item
      // it lights is listed here too.
      const opened = openDrawerNodes({
        list: dayList(state, t, { keep: ticked, inLine: true }),
        onMe: () =>
          together(() => {
            foldDrawer(false);
            openMe();
          }),
        ...rows,
      });
      return {
        nodes: opened.nodes,
        patch() {
          opened.set(dayList(read(), now(), { keep: ticked, inLine: true }));
        },
      };
    }
    const held = lineUndo();
    const lines = linesOf(held);
    if (!isTasksPage(topPage())) {
      return held && lines
        ? { nodes: [saidCard({ ...lines, name: held.undo.name, onUndo: takeBack })] }
        : { nodes: [] };
    }
    const next = handleLine(state, t, lines);
    if (next.kind === 'lip') return { nodes: [] };
    const folded = foldedDrawer({
      ...handleWords(next),
      onOpen: () => lineGuarded() || openDrawer(),
      ...(held ? { undo: { name: held.undo.name, whole: lines?.whole, onUndo: takeBack } } : {}),
    });
    return {
      nodes: folded.nodes,
      // The ticker's minute: "in 25 min" becomes "in 24 min" where it stands.
      patch() {
        const again = handleLine(read(), now(), lines);
        if (again.kind === 'line') folded.set(handleWords(again));
      },
    };
  }

  function handleWords(next: NextLine) {
    const lines = handleLines(next);
    const [section, ...rest] = lines.line1.split(' · ');
    return {
      section: section ?? '',
      when: rest.length > 0 ? rest.join(' · ') : undefined,
      time: lines.time,
      title: lines.title,
      label: handleLabel(next),
    };
  }

  // ---------------------------------------------------------------- Focus

  /** What Resume would stop, where a clock runs beside a paused task. */
  const resumeEnds = (view: PresentView, clock: ClockFacts | undefined): string | undefined =>
    clock && !clock.over && view.kind === 'paused' ? startEnds(clock.clock, true) : undefined;

  /** Step done, Pause and Resume on the dock line: Today's, and Focus's the same. */
  function presentButtons(
    view: PresentView,
    clock: ClockFacts | undefined,
  ): NonNullable<DockProps['present']> {
    const id = view.task.id;
    // It is said on the page: in Focus, on today's, or on the task's own.
    const said = focusShown ? 'f-ends' : topPage()?.kind === 'task' ? 'p-instead' : 'b-ends';
    return {
      ...(resumeEnds(view, clock) === undefined ? {} : { ends: said }),
      taskId: id,
      paused: view.kind === 'paused',
      step: view.step,
      isLast: view.steps.isLast,
      onStepDone: () => guarded() || acted(() => run(act.stepDone, id)),
      onPause: () => guarded() || acted(() => run(act.pause, id)),
      onResume: () => guarded() || acted(() => run(act.resume, id)),
    };
  }

  function focusActions(view: PresentView): FocusActions {
    const id = view.task.id;
    return {
      onBack: leaveFocus,
      // Me is pushed on the current tab, under Focus, which folds away: help
      // stays two taps from anywhere, and going back from Me returns to
      // Focus, whose own way out is still where it was opened from (answer 7).
      onMe: () =>
        together(() => {
          const over = focusOverOpen;
          closeFocus();
          goToMe({ over });
        }),
      onReopenStep: (stepId) => {
        // The disc takes back the Step done the foot offers to: one way back.
        const before = read();
        if (undo?.undo.step === stepId) dropUndo();
        run(act.reopenStep, stepId);
        if (read() === before) render();
      },
      onAddFive: () => run(act.addFive, id),
      onSetAside: () => run(act.setAside, id),
    };
  }

  function footKey(state: AppDomains, t: Date): string {
    const next = nextLine(state, t, linesOf(undo));
    return JSON.stringify(['foot', lineShape(next), undo?.undo.name]);
  }

  /** Focus's foot: the Next line's rows on one line, and its six-second Undo. */
  function footOf(state: AppDomains, t: Date): Built {
    const lines = linesOf(undo);
    const next = nextLine(state, t, lines);
    if (next.kind === 'lip') return { nodes: [] };
    const built = focusFoot({
      next,
      ...(undo ? { undo: { name: undo.undo.name, onUndo: takeBack } } : {}),
    });
    return {
      nodes: built.nodes,
      patch() {
        const again = nextLine(read(), now(), lines);
        if (again.kind === 'line') built.set(again);
      },
    };
  }

  /**
   * Focus opens over the current tab and whatever is pushed on it, from the
   * lit block on Today or from the capsule anywhere; from the open drawer, the
   * drawer folds and its history entry becomes Focus's. Focus lands on the
   * step (SPEC 11). Grown out of the capsule, Step done and Pause wait out the
   * morph and a second before they take a tap (SPEC 5.1).
   */
  function openFocus(from: 'lantern' | 'capsule'): void {
    if (focusOpen || !presentView(read(), now())) return;
    together(() => {
      // Opened from the open drawer's capsule, "⌄ Today" and back return to
      // the open drawer, and Hide there to where it rested before (answer 7).
      focusOverOpen = isOpen() && from === 'capsule' ? { before: beforeOpen } : undefined;
      if (isOpen()) foldDrawer(false);
      focusOpen = true;
      // Set after the fold, whose render used up the arrival.
      if (from === 'capsule') arrival = 'morph';
      render();
    });
    container.querySelector<HTMLElement>('#f-step')?.focus({ preventScroll: true });
  }

  /** "⌄ Today", or back: Focus folds into the screen it was opened from. The clock keeps running. */
  function closeFocus(): void {
    if (!focusOpen) return;
    focusOpen = false;
    focusOverOpen = undefined;
    arrival = 'morph';
    render();
  }

  /**
   * "⌄ Today", or back: the way out returns to where Focus was opened from.
   * From the open drawer's capsule that is the open drawer (answer 7).
   */
  function leaveFocus(): void {
    const over = focusOverOpen;
    if (!over) return closeFocus();
    together(() => {
      closeFocus();
      openDrawer();
      if (isOpen() && over.before) beforeOpen = over.before;
    });
    container.querySelector<HTMLElement>('#b-capsule')?.focus({ preventScroll: true });
  }

  /**
   * Focus fades out over 200 ms, taking no taps and read by nothing meanwhile.
   * What fades is only a picture: its ids go, so the Next line's Undo is the
   * one #b-undo, and Focus opened again within the fade is built afresh.
   */
  function startLeaving(): void {
    for (const part of [layer.focus, layer.focusFoot]) {
      part.setAttribute('inert', '');
      part.dataset['leaving'] = '';
      keys.delete(part);
      patches.delete(part);
      for (const node of part.querySelectorAll('[id]')) node.removeAttribute('id');
    }
    if (leaving !== undefined) clearTimeout(leaving);
    leaving = setTimeout(() => {
      leaving = undefined;
      focusLeft();
    }, FOCUS_FADE_MS);
  }

  /** Focus's fading layers are emptied and put away, the fade over. */
  function focusLeft(): void {
    if (focusShown || destroyed) return;
    for (const part of [layer.focus, layer.focusFoot]) {
      paint(part, '', () => ({ nodes: [] }));
      delete part.dataset['leaving'];
      part.hidden = true;
    }
  }

  /**
   * With motion on, a way out that has ended takes what it was taking out
   * with it (moves.ts): at its own end, or cut short by the next tap, which
   * would otherwise leave Focus or the sheet drawn whole again until its
   * timer. Nothing happens if it has already gone.
   */
  function goneNow(what: 'focus' | 'sheet' | 'raised'): void {
    if (what === 'focus' && leaving !== undefined) {
      clearTimeout(leaving);
      leaving = undefined;
      focusLeft();
    }
    if (what === 'sheet' && sheetLeaving !== undefined) {
      clearTimeout(sheetLeaving);
      sheetLeaving = undefined;
      sheetLeft();
    }
    if (what === 'raised' && tsheetLeaving !== undefined) {
      clearTimeout(tsheetLeaving);
      tsheetLeaving = undefined;
      tsheetLeft();
    }
  }

  function stopLeaving(): void {
    if (leaving !== undefined) clearTimeout(leaving);
    leaving = undefined;
    for (const part of [layer.focus, layer.focusFoot]) {
      part.removeAttribute('inert');
      delete part.dataset['leaving'];
      part.hidden = false;
    }
  }

  function focusIn(...parts: HTMLElement[]): boolean {
    const active = document.activeElement;
    return active !== null && parts.some((part) => part.contains(active));
  }

  // ---------------------------------------------------------------- the screen stays awake

  /**
   * While Focus is on screen, the screen stays awake: a Screen Wake Lock,
   * where the browser has one (Safari since 16.4; in a home-screen copy since
   * iOS 18.4). The browser lets go of it when the page is hidden, so it is
   * asked for again on the way back. Where there is none, nothing is said.
   */
  let lock: WakeLockLike | undefined;
  let lockAsked = false;
  let lockWanted = false;
  /** Between hide and wake: nothing is asked for while the page is going. */
  let away = false;

  function holdAwake(want: boolean): void {
    lockWanted = want && !destroyed;
    if (!lockWanted) {
      const held = lock;
      lock = undefined;
      if (held) void held.release().catch(() => undefined);
      return;
    }
    const api = (navigator as Navigator & { wakeLock?: WakeLockApi }).wakeLock;
    if (lock || lockAsked || away || !api || document.visibilityState !== 'visible') return;
    lockAsked = true;
    let asked: Promise<WakeLockLike>;
    try {
      asked = api.request('screen');
    } catch {
      lockAsked = false;
      return;
    }
    asked.then(
      (sentinel) => {
        lockAsked = false;
        if (!lockWanted || away || destroyed) {
          void sentinel.release().catch(() => undefined);
          return;
        }
        lock = sentinel;
        // The browser can let go while the page stays visible (low power, a
        // system setting): asked for again at once, rather than at the next
        // render, which on a still Focus can be a minute away. On the way to
        // the background the page is no longer visible, so nothing is asked.
        sentinel.addEventListener?.('release', () => {
          if (lock !== sentinel) return;
          lock = undefined;
          if (lockWanted) holdAwake(true);
        });
      },
      () => {
        lockAsked = false;
      },
    );
  }

  // ---------------------------------------------------------------- measuring

  /**
   * The half drawer's top follows what is lit above it: Start's foot plus 16,
   * or the unlit block's under rule 3, and never above y 366 on the board.
   * It is measured whatever the drawer's position, since a folded drawer can
   * be pulled up to it and an open one down to it, and the lantern is laid
   * out under the open drawer as under the others.
   *
   * At rest, a list with more below is cut to the last whole row above the
   * tabs' cover, so that row is the covered one (plan section 10, "Rows"). A
   * list that fits is left whole, with no covered row and no cover: SPEC 9.7
   * draws one only where a list stops at an edge with more below it.
   */
  function layout(): void {
    const box = container.getBoundingClientRect();
    if (box.height === 0) return; // not laid out: a test, or a hidden page
    const header = layer.screen.querySelector('.hdr');
    const saTop = header ? header.getBoundingClientRect().top - box.top - 4 : 20;
    const least = saTop + HALF_LEAST;
    const anchor = layer.screen.querySelector('[data-half-anchor]');
    // Where the lantern scrolls, its foot is where it is scrolled to the end.
    const lit = anchor?.closest('.lantern[data-tall]');
    const under = lit ? lit.scrollHeight - lit.clientHeight - lit.scrollTop : 0;
    const foot = anchor ? anchor.getBoundingClientRect().bottom - under - box.top + 16 : least;
    halfTop = Math.max(foot, least);
    container.style.setProperty('--half-t', `${halfTop}px`);
    const viewport = layer.drawer.querySelector<HTMLElement>(':scope > .viewport');
    const list = viewport?.querySelector<HTMLElement>('.list');
    let more = false;
    if (viewport && list) {
      // Capture's lane (SPEC 9.7): on a short screen the disc stands beside
      // the timed rows, not only the anytime ones. A timed row that rests in
      // its band, or below it, keeps its length clear of the disc, as an
      // anytime title does, so nothing with a right-hand column rests there.
      const disc = layer.dock.getBoundingClientRect();
      const band = disc.height > 0 ? disc.top - box.top - LANE_MARGIN : Number.POSITIVE_INFINITY;
      const half = container.dataset['drawer'] === 'half';
      for (const row of list.querySelectorAll<HTMLElement>('.trow')) {
        const bottom = halfTop + viewport.offsetTop + row.offsetTop + row.offsetHeight;
        row.classList.toggle('lane', half && bottom > band);
      }
      viewport.style.removeProperty('height');
      const room = viewport.clientHeight;
      let cut = 0;
      for (const row of list.querySelectorAll<HTMLElement>('[data-row]')) {
        const bottom = row.offsetTop + row.offsetHeight;
        if (bottom <= room) cut = Math.max(cut, bottom);
        else more = true;
      }
      if (more && cut > 0) viewport.style.height = `${cut}px`;
    }
    // Read by the covered row and by the tabs' cover above the list.
    if (more) container.dataset['more'] = '';
    else delete container.dataset['more'];
  }

  // ---------------------------------------------------------------- actions

  function run(change: (state: AppDomains, id: string, at: Date) => act.Changed, id: string): void {
    const before = read();
    const t = now();
    const result = change(before, id, t);
    // A task's clock and the Focus timer's do not run together.
    const after = oneThing(before, result.state, t);
    const { undo: offered } = result;
    if (offered) {
      // Undo puts back the clock it stopped too.
      offerUndo(
        after === result.state
          ? offered
          : { ...offered, inverse: (s, at) => clockAgain(offered.inverse(s, at), before) },
      );
    }
    commit(after);
    if (result.announce) announce(result.announce);
  }

  // ---------------------------------------------------------------- the tap guard

  /**
   * When Step done and Pause come into the slot because Today or Focus was
   * reached, not because something changed on it: grown out of the capsule
   * (by a tab, back, a fold, or the capsule itself), a morph and a second;
   * otherwise, launch and between Today and Focus included, half a second.
   */
  function guardArrival(props: DockProps, view: View, open: boolean, focus: boolean): void {
    const slot = props.present ? 'present' : props.capsule ? 'capsule' : 'none';
    const scene = focus ? 'focus' : `${JSON.stringify(view)} ${nav.tab} ${open ? 'open' : ''}`;
    // Today and Focus hold the buttons in the same places, so going from one
    // to the other is an arrival though the slot never empties.
    const across = scene !== lastScene && (scene === 'focus' || lastScene === 'focus');
    if (
      slot === 'present' &&
      (lastSlot === undefined || (scene !== lastScene && (lastSlot !== 'present' || across)))
    ) {
      const grew = lastSlot === 'capsule' && arrival === 'morph';
      const morph = animated(read()) ? MORPH_MS : TAP_GUARD.morph;
      const length = grew ? morph + TAP_GUARD.afterCapsule : TAP_GUARD.other;
      guardUntil = Math.max(guardUntil, monotonic() + length);
    }
    // Start on this screen, with motion on: Step done and Pause are drawn in
    // over the move, and take no tap until they are fully drawn (answer 2).
    if (
      slot === 'present' &&
      lastSlot !== undefined &&
      lastSlot !== 'present' &&
      scene === lastScene &&
      animated(read())
    ) {
      guardUntil = Math.max(guardUntil, monotonic() + MORPH_MS);
    }
    lastSlot = slot;
    lastScene = scene;
    arrival = 'other';
  }

  /**
   * True while a tap on Step done, Pause or Resume is ignored, with no
   * feedback: the guard's time, and while the drawer is moving, which fades
   * them with the lantern.
   */
  function guarded(): boolean {
    return travel !== undefined || monotonic() < guardUntil;
  }

  /**
   * Step done, Done, Pause or Resume has acted: for a second a repeat tap in
   * its place does nothing, so two quick taps do not finish two steps or
   * pause and resume (answer 2; the second is to be tuned on a phone).
   */
  function acted(change: () => void): void {
    change();
    guardUntil = Math.max(guardUntil, monotonic() + TAP_GUARD.repeat);
  }

  /**
   * True for half a second after Undo leaves the handle or the Hide band: a
   * tap aimed at the pill that lands as it goes opens and hides nothing
   * (answer 2).
   */
  function lineGuarded(): boolean {
    return monotonic() < lineGuardUntil;
  }

  // ---------------------------------------------------------------- saving

  /** An Undo's six-second lines, which do not say Saved while nothing can be. */
  function linesOf(slot: UndoSlot | undefined): act.Undo['lines'] | undefined {
    const lines = slot?.undo.lines;
    return lines && unsaved && SAYS_SAVED.has(lines.line1)
      ? { line1: UNSAVED.notYet, line2: lines.line2 }
      : lines;
  }

  /**
   * A save failed, or one after a failure went through. Another tab's save in the way
   * is not this: boot.ts answers that one. While one is waiting nothing changes, so the
   * line does not come and go with each try.
   */
  function watchSaves(): void {
    const state = store.persistence();
    if (state === 'pending' || safe.able === 'keepsNothing') return;
    if (state === 'error' && store.persistenceError() instanceof StorageChangedError) return;
    if (unsaved === (state === 'error')) return;
    unsaved = state === 'error';
    showBar();
    for (const part of [layer.drawer, layer.foot, layer.focusFoot]) keys.delete(part);
    announce(unsaved ? UNSAVED.line : SAVED.said);
    render();
  }

  // ---------------------------------------------------------------- undo

  /**
   * One live Undo (plan section 12): six seconds after an undoable tap, shown
   * on the folded Next line. Only a newer undoable tap replaces it; other
   * touches leave it. While the pill has focus it stays, standing in for
   * "while VoiceOver is on it" (SPEC 9.8), and goes once focus leaves. Going
   * to the background ends it. Where no Next line is on screen, a ticked
   * row's disc is the way back.
   */
  function offerUndo(next: act.Undo): void {
    dropUndo();
    const slot: UndoSlot = {
      undo: next,
      // A folded drawer keeps its handle for the six seconds even if the tap
      // emptied the day. The half drawer carries the Undo on its own handle
      // row and the open one on its Hide band, so neither moves (answer 1).
      hold: shown?.position === 'folded' || shown?.position === 'lip',
      timer: undefined,
      expired: false,
    };
    slot.timer = setTimeout(() => {
      slot.timer = undefined;
      if (undo !== slot) return;
      if (undoHasFocus()) slot.expired = true;
      else {
        undoLeft();
        undo = undefined;
        render();
      }
    }, UNDO_MS);
    undo = slot;
  }

  function dropUndo(): void {
    if (undo?.timer !== undefined) clearTimeout(undo.timer);
    if (undo) undoLeft();
    undo = undefined;
  }

  /** The pill is going from where it stood: the tap guard of answer 2 starts. */
  function undoLeft(): void {
    lineGuardUntil = monotonic() + TAP_GUARD.afterUndo;
  }

  /**
   * Undo: the change taken back, said, and focus on the handle where the pill
   * was. Whether or not the pill had focus: Safari does not focus a button on
   * a tap, nor reliably on VoiceOver's activation, and the pill is gone.
   */
  function takeBack(): void {
    const slot = undo;
    if (!slot) return;
    dropUndo();
    const t = now();
    const before = read();
    const reopen = slot.undo.reopen;
    const after = oneThing(before, slot.undo.inverse(before, t), t);
    commit(reopen ? withDraft(after, reopen) : after);
    if (read() === before) render();
    // In the bar's own order: a clock or a routine, and then a task that is paused.
    const view = presentView(read(), t);
    const runs = pinNow()?.label ?? (view && `${view.lead}: ${view.step}`);
    // That nothing runs is news in Tasks, and to somebody in another tool it is not.
    const left = runs ?? (isTasksPage(topPage()) ? T.nothingRunning : undefined);
    announce(left === undefined ? ANNOUNCE.undone : ANNOUNCE.undoneThen(left));
    // After Save: the item is gone and the sheet is back, the text in it.
    if (reopen) return openCapture();
    // Where the pill was: Focus's foot, or the handle, or the page there is no handle under.
    const spot = focusShown
      ? layer.focusFoot.querySelector<HTMLElement>('#f-foot')
      : handleAway()
        ? null
        : container.querySelector<HTMLElement>('#b-handle');
    if (spot) spot.focus({ preventScroll: true });
    else landFocus();
  }

  /**
   * The text Save filed, back as the draft the sheet opens with. A draft kept
   * since is not lost: it follows the text.
   */
  function withDraft(state: AppDomains, reopen: NonNullable<act.Undo['reopen']>): AppDomains {
    const kept = state.bench.drafts.capture?.text.trim();
    const text = kept && kept !== reopen.text ? `${reopen.text} ${kept}` : reopen.text;
    return {
      ...state,
      bench: {
        ...state.bench,
        drafts: { ...state.bench.drafts, capture: { text, to: reopen.to } },
      },
    };
  }

  /**
   * The live pill has focus: the one #b-undo, on the page and in a layer that
   * is read. The fading Focus keeps a pill with its id stripped, in an inert
   * layer, and that one does not count.
   */
  function undoHasFocus(): boolean {
    const active = document.activeElement;
    return (
      active instanceof HTMLElement &&
      active.id === 'b-undo' &&
      active.isConnected &&
      active.closest('[inert]') === null
    );
  }

  /**
   * An Undo kept for its focus goes when focus leaves it. Judged once the
   * move has landed, so focus going from one pill to the pill rebuilt in its
   * place keeps it.
   */
  function onFocusOut(): void {
    if (!undo?.expired) return;
    queueMicrotask(() => {
      if (!undo?.expired || undoHasFocus()) return;
      undoLeft();
      undo = undefined;
      render();
    });
  }

  /**
   * Says `text` through the live region. The region is emptied first and
   * filled a moment later, so the same words twice in a row (Pause, Resume,
   * Pause) are a change a screen reader reads again, not text left as it was.
   * It is emptied again ANNOUNCE_KEEP later, so nothing stale stays to be read.
   */
  function announce(said: string): void {
    const text = unsaved && SAYS_SAVED.has(said) ? UNSAVED.line : said;
    if (announcing !== undefined) clearTimeout(announcing);
    layer.live.textContent = '';
    announcing = setTimeout(() => {
      if (destroyed) return;
      layer.live.textContent = text;
      announcing = setTimeout(() => {
        announcing = undefined;
        if (!destroyed) layer.live.textContent = '';
      }, ANNOUNCE_KEEP);
    }, ANNOUNCE_AFTER);
  }

  function go(next: Nav): void {
    books?.flush();
    nav = next;
    render();
  }

  function push(page: Page): void {
    go({ ...nav, stack: [...nav.stack, page] });
  }

  function back(): void {
    const leavingMe = nav.stack[nav.stack.length - 1]?.kind === 'me';
    const toFocus = leavingMe ? meOverFocus : undefined;
    if (leavingMe) meOverFocus = undefined;
    arrival = 'morph';
    if (!toFocus) return go({ ...nav, stack: nav.stack.slice(0, -1) });
    // Me was opened from Focus: back returns to Focus, if anything still
    // runs or is paused, and Focus's way out to the open drawer it was
    // opened from, if it was (answer 7).
    together(() => {
      go({ ...nav, stack: nav.stack.slice(0, -1) });
      openFocus('lantern');
      if (focusOpen) focusOverOpen = toFocus.over;
    });
  }

  /**
   * Me is pushed on the current tab, which stays current. A Me already there
   * is gone back to, or stayed on, as the Me it is: only a new one forgets
   * that the last was opened from Focus.
   */
  function openMe(): void {
    goToMe(undefined);
  }

  function goToMe(over: typeof meOverFocus): void {
    const at = nav.stack.findIndex((page) => page.kind === 'me');
    if (at === -1 || over) meOverFocus = over;
    if (at === -1) push({ kind: 'me' });
    else if (at < nav.stack.length - 1) go({ ...nav, stack: nav.stack.slice(0, at + 1) });
    else if (over) render();
  }

  /**
   * A tab clears the pages pushed on the current one. With the drawer open,
   * the current tab folds it and leaves the person exactly where they were
   * (SPEC 5.2); another tab folds it and goes there. The tab already showing goes
   * to the top of its page, as a phone's own tabs do (ADR-064).
   */
  function chooseTab(tab: Tab): void {
    together(() => {
      arrival = 'morph';
      if (isOpen()) foldDrawer(false);
      if (tab === nav.tab && nav.stack.length === 0) return toTop();
      // The fold rendered the place it folded over, which used the arrival up;
      // Today, if that is where this goes, still grows out of the capsule.
      arrival = 'morph';
      go({ tab, stack: [], list: nav.list });
    });
  }

  function toTop(): void {
    const page = layer.screen.querySelector<HTMLElement>('[data-scroll-key]');
    if (!page) return;
    if (motion(read()) === 'full' && typeof page.scrollTo === 'function') {
      page.scrollTo({ top: 0, behavior: 'smooth' });
    } else page.scrollTop = 0;
  }

  /** Every task, by list. What has no date opens at its top, every time (SPEC 5.6). */
  function openLists(list: TaskList): void {
    together(() => {
      if (isOpen()) foldDrawer(false);
      if (list === 'inbox') delete remembered[listScrollKey('inbox')];
      go({ ...nav, stack: [...nav.stack, { kind: 'lists' }], list });
    });
  }

  /**
   * The Tasks switcher: another list, its rows ticked or un-ticked in the
   * last one settled. What has no date opens at its top.
   */
  function chooseList(list: TaskList): void {
    if (list === nav.list) return;
    if (list === 'inbox') delete remembered[listScrollKey('inbox')];
    go({ ...nav, list });
  }

  /**
   * A ticked row's disc: not done after all. While the tick's own Undo is
   * live, the disc takes it back the same way, so a running task ticked by
   * mistake runs again; the disc and the Next line's pill are one way back.
   */
  function untickRow(id: string): void {
    if (undo?.undo.ticked === id) {
      const before = read();
      const slot = undo;
      dropUndo();
      commit(slot.undo.inverse(before, now()));
      announce(ANNOUNCE.undone);
      return;
    }
    run(act.untick, id);
  }

  /**
   * Today, on a row with no date. In the list the row goes and the next one takes its
   * place, so the button under a finger is then another task's: a repeat tap does
   * nothing, and focus goes on to that button, wherever it was left when the row went.
   */
  function planRow(id: string): void {
    if (monotonic() - plannedAt < TAP_GUARD.other) return;
    plannedAt = monotonic();
    const rows = [...layer.screen.querySelectorAll<HTMLElement>('.rrow .today')];
    const at = rows.findIndex((row) => row.id === `d-${id}`);
    const next = (rows[at + 1] ?? rows[at - 1])?.id;
    run(act.planToday, id);
    const spot = next === undefined ? null : document.getElementById(next);
    if (spot) focusOn(spot, true);
    else if (focusLost()) landFocus(true);
  }

  /** The capsule, unless the list under it was moving: that tap only stops it (SPEC 4). */
  function tapCapsule(): void {
    if (monotonic() - lastScroll < SCROLL_GUARD) return;
    openFocus('capsule');
  }

  function onScroll(): void {
    lastScroll = monotonic();
  }

  /** A row in the day's list opens its task; from the open drawer, folding it. */
  function openTask(id: string): void {
    together(() => {
      if (isOpen()) foldDrawer(false);
      push({ kind: 'task', id });
    });
  }

  // ---------------------------------------------------------------- the tools

  /** A tool from Home or from Tools. Tasks says what it is before it is first used. */
  function openTool(id: ToolId, need?: Need): void {
    // The day of tasks grows out of the capsule pinned over Home and Tools.
    arrival = 'morph';
    through = need;
    if (id === 'tasks') push({ kind: used(read(), 'tasks') ? 'day' : 'tasks' });
    else push({ kind: id });
  }

  /** What was said on Home to get to the tool that is open: back goes to it. */
  let through: Need | undefined;

  const NEED_OPENS = {
    start: 'timer',
    settle: 'mindfulness',
    forget: 'plans',
    sleep: 'sleep',
  } as const;

  /** What would help: the one tool for it. A full head is written down where the person is. */
  function openNeed(need: Need): void {
    if (need === 'full') openCapture('inbox', true);
    else openTool(NEED_OPENS[need], need);
  }

  /** The page that said how Tasks goes gives way to it, with a task being written or not. */
  function useTasks(writing: boolean): void {
    arrival = 'morph';
    together(() => {
      nav = { ...nav, stack: [...nav.stack.slice(0, -1), { kind: 'day' }] };
      commit(use(read(), 'tasks'));
    });
    if (writing) openCapture('today');
    else if (focusLost()) landFocus();
  }

  /** On Home, or off it. Medication asks its own question before it turns on. */
  function toggleKept(id: ToolId): void {
    if (has(read(), id)) commit(remove(read(), id));
    else if (id === 'medication') push({ kind: 'medication' });
    else commit(keep(read(), id));
  }

  // ---------------------------------------------------------------- the clock

  const pinNow = (): PinLook | undefined => {
    const state = read();
    const pin = pinHere(state);
    return pin && pinLook(pin, motion(state) === 'reduced');
  };

  /** The page of what is pinned. */
  function pinPage(pin: Pinned): Page {
    if (pin.kind === 'routine') return { kind: 'routine', id: pin.routine.id };
    const { tool, practice = '' } = pin.facts.clock;
    return tool === 'timer' ? { kind: 'timer' } : { kind: 'practice', id: practice };
  }

  /** What is pinned as the day's own page has it, where nothing in Tasks runs. */
  function todayClock(): TodayClock | undefined {
    const pin = pinHere(read());
    const look = pinNow();
    if (!pin || !look) return undefined;
    const paused = present(read(), now()).kind === 'paused';
    const ends =
      pin.kind === 'clock' && !pin.facts.over ? startEnds(pin.facts.clock, paused) : undefined;
    return { look, ends, current: pinNow, onOpen: openPin };
  }

  function isPinPage(page: Page, pin: Pinned): boolean {
    const own: { kind: string; id?: string } = pinPage(pin);
    return page.kind === own.kind && (page as { id?: string }).id === own.id;
  }

  /** What is pinned: its own page, gone back to where it is already open underneath. */
  function openPin(): void {
    const pin = pinned(read(), now());
    if (!pin || monotonic() - lastScroll < SCROLL_GUARD) return;
    const at = nav.stack.findIndex((page) => isPinPage(page, pin));
    if (at !== -1) return go({ ...nav, stack: nav.stack.slice(0, at + 1) });
    push(pinPage(pin));
  }

  // ---------------------------------------------------------------- the drawer

  function isOpen(): boolean {
    return shown?.position === 'open';
  }

  /** Which of the day's two remembered positions applies now: running or idle. */
  function drawerKeyNow(state: AppDomains): 'running' | 'idle' | undefined {
    const rule = drawerRule(state, now());
    if (rule.mode === 'lip') return undefined;
    return rule.mode === 'present' ? 'running' : 'idle';
  }

  function writeDrawer(state: AppDomains, key: 'running' | 'idle', position: DrawerPosition) {
    commit({
      ...state,
      bench: { ...state.bench, drawer: { ...state.bench.drawer, [key]: position } },
    });
  }

  /**
   * The handle, folded or half: the whole of today pulls up over the current
   * tab, which stays current, and focus lands on its heading (SPEC 11).
   */
  function openDrawer(): void {
    if (isOpen()) return;
    const state = read();
    const key = drawerKeyNow(state);
    if (!key) return;
    const was = shown?.position;
    beforeOpen = { key, position: was === 'half' ? 'half' : 'folded' };
    writeDrawer(state, key, 'open');
    container.querySelector<HTMLElement>('#h-rest')?.focus({ preventScroll: true });
  }

  /**
   * Back to where the drawer rested before it opened: half on idle Today,
   * folded elsewhere, or where a pull down let it go (`to`). From Hide, back
   * or a pull, focus goes to the handle, in the same spot; when a row, Me or
   * a tab folds it, the place it leads to has it.
   */
  function foldDrawer(toHandle: boolean, to?: 'half' | 'folded'): void {
    if (!isOpen()) return;
    const state = read();
    const key = drawerKeyNow(state);
    if (!key) return;
    const back =
      to ?? (beforeOpen?.key === key ? beforeOpen.position : key === 'running' ? 'folded' : 'half');
    beforeOpen = undefined;
    arrival = 'morph';
    writeDrawer(state, key, back);
    const handle = toHandle ? container.querySelector<HTMLElement>('#b-handle') : null;
    if (handle) handle.focus({ preventScroll: true });
    else if (focusLost()) landFocus();
  }

  function hideDrawer(): void {
    foldDrawer(true);
  }

  /**
   * Where a pull let the drawer go: it rests there for the rest of the
   * logging day, separately for running and idle (SPEC 9.8), as a tap on the
   * handle or Hide would leave it, with the same history and focus.
   */
  function restAt(to: DrawerPosition): void {
    const from = shown?.position;
    if (to === from) {
      render();
      return;
    }
    if (to === 'open') {
      openDrawer();
      return;
    }
    if (from === 'open') {
      foldDrawer(true, to === 'half' ? 'half' : 'folded');
      return;
    }
    const state = read();
    const key = drawerKeyNow(state);
    if (key) writeDrawer(state, key, to);
    else render();
  }

  // ---------------------------------------------------------------- the drawer in the hand

  /** Over this far from its folded place, the folded handle has faded out (pt). */
  const FOLD_FADE = 96;
  const TRAVEL_VARS = ['--lift', '--fold-bg', '--fold-fg', '--open-fg'];

  /**
   * Where the drawer may be pulled to, and where it rests, measured from the
   * probes; nothing at its lip, under Focus or a sheet, or before layout.
   */
  function stopsNow(): { stops: Stop[]; current: DrawerPosition } | undefined {
    const at = shown?.position;
    if (destroyed || !at || at === 'lip' || focusShown || sheet || tsheet) return undefined;
    if (layer.drawer.hasAttribute('inert')) return undefined;
    const box = container.getBoundingClientRect();
    if (box.height === 0) return undefined;
    const rule = drawerRule(read(), now());
    // A drawer held folded for an Undo can go where the rule allows, and back.
    const allowed = [...new Set([...rule.allowed, at])].filter((position) => position !== 'lip');
    if (allowed.length < 2) return undefined;
    const drawn = moves.drawerY();
    return {
      current: at,
      ...(drawn === undefined ? {} : { y: drawn }),
      stops: allowed.map((position) => {
        const probe = layer.probes.querySelector(`[data-probe="${position}"]`);
        return { position, y: (probe?.getBoundingClientRect().top ?? 0) - box.top };
      }),
    };
  }

  /**
   * The handle band (the folded and half handles, and the open drawer's Hide
   * band at its foot) and the grabber; on the open drawer, its header row
   * too, Me apart. The list is the list's, and every other control its own.
   */
  function grabs(event: PointerEvent): boolean {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return false;
    if (target.closest('.handle, .grabzone')) return true;
    if (target.closest('button, a, input, textarea')) return false;
    return target.closest('.drawer .hdr') !== null;
  }

  /**
   * Built as the drawer would be, then made a picture: nothing in it can be
   * reached, read or found by its id.
   */
  function picture(nodes: Node[], kind: string): HTMLElement {
    const copy = h('div', { class: `ghost ${kind}`, 'aria-hidden': 'true', inert: true }, ...nodes);
    for (const node of [copy, ...copy.querySelectorAll('*')]) {
      for (const name of [
        'id',
        'data-geo',
        'data-scroll-key',
        'data-focus-home',
        'data-focus-title',
        'data-row',
      ]) {
        node.removeAttribute(name);
      }
    }
    return copy;
  }

  /**
   * A press became a pull. The list that travels is the one the drawer
   * carries; from folded, a picture of the list it would open to is put
   * under the handle (the half drawer's where it may rest half, otherwise
   * the whole of today), and from half or open a picture of the folded
   * handle is put over it, to fade in as it nears its folded place.
   */
  function beginTravel(from: DrawerPosition): void {
    const state = read();
    const t = now();
    const stops = stopsNow()?.stops ?? [];
    const view = viewOf();
    const today = view.kind === 'today' ? todayView(state, t) : undefined;
    const canHalf = stops.some((stop) => stop.position === 'half');
    const body = from === 'half' || (from === 'folded' && canHalf) ? 'half' : 'open';
    const ghosts: HTMLElement[] = [];
    let copy: HTMLElement | undefined;
    if (from === 'folded') {
      const nodes = drawer(state, t, body, today).nodes.filter(
        (node) => !(node instanceof Element && node.classList.contains('grab')),
      );
      copy = picture(nodes, 'body');
      layer.drawer.prepend(copy);
      ghosts.push(copy);
    } else {
      const top = picture(drawer(state, t, 'folded', today).nodes, 'top');
      layer.drawer.append(top);
      ghosts.push(top);
    }
    // Where the folded drawer leaves the lantern (Today) or the present's own
    // page, the lantern and the dock line's own buttons fade as the drawer
    // rises, and the capsule appears when it stops (SPEC 10, Reduce Motion).
    const current = present(state, t);
    const kind =
      current.kind !== 'none' && capsuleMode(view, current, 'folded', false) === 'hidden'
        ? 'present'
        : 'place';
    travel = { from, body, ghosts, copy, kind, stops };
    layer.drawer.dataset['travel'] = '';
    container.dataset['travel'] = kind;
    // With motion on, the lantern and the capsule follow the drawer as one
    // layer (moves.ts), in place of the fade below (SPEC 10).
    moves.beginTravel(from);
  }

  function landDrawer(event?: Event): void {
    const flying = drag?.flying() === true;
    // A plain tap on the rest of today while it is settling only lets it
    // finish to its resting place: it opens no row and moves no handle
    // (answer 3). The touch that began on the moving drawer is the same tap,
    // though by its click the drawer may have been let go again.
    const began = flightTap !== undefined && monotonic() - flightTap < FLIGHT_TAP_MS;
    flightTap = undefined;
    const target = event?.target;
    const onDrawer =
      target instanceof Node && (layer.drawer.contains(target) || layer.foot.contains(target));
    if (flying) drag?.finish();
    if (event && onDrawer && (flying || began)) {
      event.stopPropagation();
      event.preventDefault();
    }
  }

  /** A touch came down on the drawer while it was on its spring (answer 3). */
  function noteFlightTap(event: Event): void {
    const target = event.target;
    flightTap =
      drag?.flying() === true &&
      target instanceof Node &&
      (layer.drawer.contains(target) || layer.foot.contains(target))
        ? monotonic()
        : undefined;
  }

  /** A frame of the journey: the drawer's top, and what fades with it. */
  function moveTravel(y: number): void {
    const journey = travel;
    if (!journey) return;
    layer.drawer.style.transform = `translateY(${y}px)`;
    const at = (position: DrawerPosition) =>
      journey.stops.find((stop) => stop.position === position)?.y;
    const folded = at('folded') ?? y;
    const open = at('open') ?? y;
    const clamp = (value: number) => Math.min(1, Math.max(0, value));
    const lift = folded > open ? clamp((folded - y) / (folded - open)) : 0;
    // How near each end it is, 1 at it and 0 a fade's length away: the
    // first half of that the stone, the second half the words.
    const nearFolded = clamp(1 - (folded - y) / FOLD_FADE);
    const nearOpen = clamp(1 - (y - open) / FOLD_FADE);
    moves.moveTravel(lift);
    if (moves.travelling) {
      // With motion on, the lantern and the capsule are drawn by moves.ts,
      // and only the folded handle's own fade is left: set on the handle
      // alone, so a frame restyles it and not the whole page.
      for (const node of layer.drawer.querySelectorAll<HTMLElement>('.handle.folded, .undo')) {
        node.style.setProperty('--fold-bg', clamp(nearFolded * 2).toFixed(3));
        node.style.setProperty('--fold-fg', clamp(nearFolded * 2 - 1).toFixed(3));
      }
      return;
    }
    const set = (name: string, value: number) =>
      container.style.setProperty(name, clamp(value).toFixed(3));
    set('--lift', lift);
    set('--fold-bg', nearFolded * 2);
    set('--fold-fg', nearFolded * 2 - 1);
    set('--open-fg', nearOpen * 2 - 1);
  }

  /**
   * At rest. The pictures go, and the drawer is what it is at that place,
   * with its history and focus as a tap would leave them. Where the list it
   * carried is not that place's own (half and open differ), the old one
   * fades out over the new over 150 ms. Step done and Pause, which faded
   * with the lantern, take no tap for a second, as after the capsule.
   */
  function settleTravel(to: DrawerPosition): void {
    const journey = travel;
    if (!journey) return;
    const mismatch = (to === 'open' || to === 'half') && journey.body !== to;
    const carried = mismatch
      ? journey.copy
        ? [journey.copy]
        : [...layer.drawer.childNodes].filter(
            (node) => !(node instanceof HTMLElement && journey.ghosts.includes(node)),
          )
      : [];
    for (const ghost of journey.ghosts) ghost.remove();
    travel = undefined;
    delete layer.drawer.dataset['travel'];
    delete container.dataset['travel'];
    layer.drawer.style.removeProperty('transform');
    for (const name of TRAVEL_VARS) container.style.removeProperty(name);
    for (const node of layer.drawer.querySelectorAll<HTMLElement>('.handle.folded, .undo')) {
      node.style.removeProperty('--fold-bg');
      node.style.removeProperty('--fold-fg');
      if (node.getAttribute('style') === '') node.removeAttribute('style');
    }
    if (journey.kind === 'present') {
      guardUntil = Math.max(guardUntil, monotonic() + TAP_GUARD.afterCapsule);
    }
    // The person moved the drawer: an Undo no longer holds it folded.
    if (to !== 'folded' && undo) undo.hold = false;
    arrived = true;
    try {
      // The drawer is where it rests: nothing more is drawn on the way.
      moves.quietly(() => restAt(to));
    } finally {
      arrived = false;
      moves.endTravel();
    }
    if (
      carried.length > 0 &&
      carried.every((node) => node.parentNode === null || node === journey.copy)
    ) {
      const leaving = picture(carried, 'leaving');
      layer.drawer.append(leaving);
      setTimeout(() => leaving.remove(), HANDOVER_MS + 50);
    }
  }

  /**
   * "Rest of today ⌃" at the foot turns into "⌄ Hide" in the same place over
   * 150 ms as the drawer opens, and back as it folds (SPEC 10, "The drawer").
   * After a tap both are on screen for the cross-fade; after a pull the
   * drawer carried the old words away with it, so the new ones fade in.
   */
  function handover(
    from: DrawerPosition,
    to: DrawerPosition,
    was: { journey: boolean; moreShown: boolean; hideShown: boolean },
  ): void {
    if (to === 'open') {
      const words = layer.foot.querySelector('.handle.hide .h-more');
      if (words) fadeOnce(words, 'xin', HANDOVER_MS);
      if (!was.journey && was.moreShown) footPicture('rest');
      return;
    }
    if (from !== 'open' || was.journey) return;
    const words = layer.drawer.querySelector(':scope > .handle.folded .h-more');
    if (words) fadeOnce(words, 'xin', HANDOVER_MS);
    if (was.hideShown) footPicture('hide');
  }

  /** The words that were at the foot, fading out where they stood. */
  function footPicture(kind: 'rest' | 'hide'): void {
    const words =
      kind === 'rest'
        ? h(
            'span',
            { class: 'h-more t-label' },
            h('span', { class: 'h-more-words', text: T.restOfToday }),
            icon('up', 20),
          )
        : h('span', { class: 'h-more t-label' }, icon('down', 20), T.hide);
    const picture = h(
      'span',
      { class: `xghost handle ${kind === 'rest' ? 'folded' : 'hide'}`, 'aria-hidden': 'true' },
      words,
    );
    layer.foot.append(picture);
    setTimeout(() => picture.remove(), HANDOVER_MS + 50);
  }

  function settingsView(state: AppDomains): SettingsView {
    return {
      ...state.bench.settings,
      doneList: rewardOptions(state.rewards, { kind: 'day' }).doneList,
    };
  }

  /** Me's one line about backups, on the day it is due (answer 135). */
  function backupLine(): string | undefined {
    if (unsaved) {
      if (safe.able === 'keepsNothing') return UNSAVED.whyNever;
      return safe.on() ? `${UNSAVED.why} ${UNSAVED.locked}` : UNSAVED.why;
    }
    const today = loggingDay(now());
    if (!backupLineDue(read(), safe, today)) return undefined;
    const last = safe.lastBackup();
    return last === undefined ? KEEP.first : KEEP.another(dayMonth(last, today));
  }

  /** Display's switches take effect at once; "List what got done today" is the real option. */
  function changeSettings(change: Partial<SettingsView>): void {
    const state = read();
    const { doneList, ...bench } = change;
    commit({
      ...state,
      rewards:
        doneList === undefined
          ? state.rewards
          : setOption(state.rewards, { kind: 'day' }, 'doneList', doneList),
      bench: { ...state.bench, settings: { ...state.bench.settings, ...bench } },
    });
  }

  // A new day, or none, then Today: one change, so history follows once. The
  // commit's own render drops a page whose task has gone, and Today drops the
  // rest; two moves back in one task are two traversals the browser may run,
  // merge or drop as it likes.
  function scenario(load: (state: AppDomains, now: Date) => AppDomains): void {
    together(() => {
      dropSheet();
      dropPageEdits();
      dropUndo();
      focusOpen = false;
      moves.endAll();
      moves.quietly(() => {
        commit(load(read(), now()));
        ticked.clear();
        go({ ...HOME });
      });
    });
  }

  /** Everything goes, the passcode and the dates of backups with it. */
  function deleteAll(): Promise<boolean> {
    let gone = Promise.resolve(false);
    together(() => {
      dropSheet();
      dropPageEdits();
      dropUndo();
      focusOpen = false;
      moves.endAll();
      moves.quietly(() => {
        gone = safe.clear();
        ticked.clear();
        go({ ...HOME });
      });
    });
    deps.onTitle();
    return gone;
  }

  // ---------------------------------------------------------------- capture

  /** The field of the sheet now open, if one is. */
  let sheetField: HTMLTextAreaElement | undefined;
  let captureNow: CaptureSheet | undefined;

  /**
   * The capture disc: the sheet over whatever is open, its field focused in
   * the same call as the tap, which is the only time iOS raises the keyboard.
   * The sheet is lifted to where the keyboard will be first, so the page
   * never pans to show the field. A kept draft is back in the field, with
   * its No date or Today (SPEC 5.5). `to` is where it starts out going; a draft
   * goes on going where it was. With `keepsGoing`, Save leaves it up for the next.
   */
  function openCapture(to: CaptureTo = 'inbox', keepsGoing = false): void {
    if (sheet || destroyed) return;
    const kept = read().bench.drafts.capture;
    sheet = {
      to: kept?.to ?? to,
      serial: ++sheetSerial,
      ...(keepsGoing ? { wrote: [] } : {}),
    };
    sheetField = undefined;
    raisedFits = true;
    // Opened again as the last one closed: what it raises fades in from here.
    if (lowering !== undefined) clearTimeout(lowering);
    lowering = undefined;
    delete container.dataset['lowering'];
    keyboard.expect();
    together(() => render());
    const field = layer.sheet.querySelector<HTMLTextAreaElement>('#c-field');
    if (!field) return;
    field.focus({ preventScroll: true });
    const end = field.value.length;
    try {
      field.setSelectionRange(end, end);
    } catch {
      // A field that cannot place its caret still takes the typing.
    }
  }

  function sheetOf(
    ride: { view: PresentView; live: PresentLive; look: 'lifted' | 'plain' } | undefined,
    me: boolean,
  ): Built {
    const open = sheet;
    const built = captureSheet({
      text: sheetField?.value ?? read().bench.drafts.capture?.text ?? '',
      to: open?.to ?? 'inbox',
      ...(ride ? { ride } : {}),
      me,
      ...(open?.wrote ? { wrote: wroteRows(open.wrote), onTakeBack: takeBackWrote } : {}),
      onInput: () => {
        draftLater();
        // The field may have grown a line, and the sheet with it.
        fitSheet();
        fitRide();
      },
      onTo: chooseTo,
      onSave: saveCapture,
      // A key that closes it says the person is on the keys: the ring shows.
      onClose: (way) => closeCapture(true, way !== 'escape'),
      onMe: meFromSheet,
    });
    sheetField = built.field;
    captureNow = built;
    return built;
  }

  const wroteRows = (wrote: readonly act.Undo[]): Wrote[] =>
    wrote.map(({ lines, name }) => ({ title: lines.line2, undo: name })).reverse();

  /**
   * Undo on the newest thing written while the sheet keeps going. Its words go back
   * into the field where that is empty; what is being typed is left alone.
   */
  function takeBackWrote(): void {
    const last = sheet?.wrote?.at(-1);
    if (!sheet?.wrote || !last || !sheetField) return;
    sheet = { ...sheet, wrote: sheet.wrote.slice(0, -1) };
    const text = sheetField.value.trim() === '' ? last.lines.line2 : sheetField.value;
    const t = now();
    captureNow?.set(text, wroteRows(sheet.wrote ?? []));
    commit(last.inverse(read(), t));
    keepDraft(text, sheet.to);
    sheetField.focus({ preventScroll: true });
    sheetField.setSelectionRange(text.length, text.length);
    announce(ANNOUNCE.undone);
  }

  /**
   * Close, a swipe down, a tap above the sheet, or back: the sheet drops and
   * what was typed is kept as a draft, shown by the dot on the disc. Focus
   * goes back to the step, in Focus or on Today, or to the disc on a place
   * (SPEC 11). Nothing under the sheet moved, so the person is exactly where
   * they were.
   */
  function closeCapture(land = true, quiet = true): void {
    if (!sheet) return;
    const text = sheetField?.value;
    const to = sheet.to;
    sheet = undefined;
    releaseKeys(layer.sheet);
    const before = read();
    if (text !== undefined) keepDraft(text, to);
    if (read() === before) render();
    if (land) landAfterSheet(quiet);
  }

  /**
   * A page's sheet and its field go with nothing said: a scenario, a long time
   * away. What was typed is kept, as closing would keep it.
   */
  function dropPageEdits(): void {
    flushSheetText();
    if (tsheet) releaseKeys(layer.tsheet);
    tsheet = undefined;
    tsheetField = undefined;
    const field = layer.screen.querySelector<HTMLInputElement>('#p-stepfield');
    if (field && stepField) keepFieldDraft(stepField, field.value);
    stepField = undefined;
    delete container.dataset['typing'];
  }

  /** The sheet goes with nothing said and nowhere to land: a scenario, a long time away. */
  function dropSheet(): void {
    if (!sheet) return;
    if (sheetField) keepDraft(sheetField.value, sheet.to);
    sheet = undefined;
    releaseKeys(layer.sheet);
  }

  /**
   * Save, or the return key: the item is filed, the sheet drops, "Saved in
   * Tasks" is said, focus goes back to the step (or the disc on a place), and
   * the Next line, or Focus's foot, offers Undo for six seconds. An empty
   * field files nothing, and the sheet stays. So does the one that keeps going: it
   * lists what was filed, its Undo beside it, and waits for the next.
   */
  function saveCapture(): void {
    if (!sheet) return;
    const text = sheetField?.value ?? '';
    if (text.trim() === '') return;
    if (draftTimer !== undefined) clearTimeout(draftTimer);
    draftTimer = undefined;
    const filed = act.save(read(), text, sheet.to, now());
    // Writing something down is using Tasks, wherever it was done.
    const result = { ...filed, state: use(filed.state, 'tasks') };
    if (sheet.wrote && result.undo) {
      sheet = { ...sheet, wrote: [...sheet.wrote, result.undo] };
      captureNow?.set('', wroteRows(sheet.wrote ?? []));
      commit(result.state);
      sheetField?.focus({ preventScroll: true });
      if (result.announce) announce(result.announce);
      return;
    }
    sheet = undefined;
    releaseKeys(layer.sheet);
    if (result.undo) offerUndo(result.undo);
    commit(result.state);
    if (result.announce) announce(result.announce);
    landAfterSheet();
  }

  /**
   * Me above the sheet: the sheet closes, keeping the draft, and Me opens as
   * it would from the screen under it, so help stays two taps away (SPEC 5.5).
   */
  function meFromSheet(): void {
    together(() => {
      closeCapture(false);
      if (focusOpen) closeFocus();
      else if (isOpen()) foldDrawer(false);
      openMe();
    });
    if (focusLost()) landFocus(true);
  }

  function chooseTo(to: CaptureTo): void {
    if (!sheet) return;
    sheet = { ...sheet, to };
    if (sheetField) keepDraft(sheetField.value, to);
  }

  /** Typing is kept a moment after it stops, so a reload or a lost tab keeps it. */
  function draftLater(): void {
    if (draftTimer !== undefined) clearTimeout(draftTimer);
    draftTimer = setTimeout(() => {
      draftTimer = undefined;
      if (sheet && sheetField) keepDraft(sheetField.value, sheet.to);
    }, DRAFT_AFTER);
  }

  /** The draft as the field holds it: kept, or let go when the field is empty. */
  function keepDraft(text: string, to: CaptureTo): void {
    if (draftTimer !== undefined) clearTimeout(draftTimer);
    draftTimer = undefined;
    const state = read();
    const kept = state.bench.drafts.capture;
    if (text.trim() === '') {
      if (!kept) return;
      const { capture: _gone, ...drafts } = state.bench.drafts;
      commit({ ...state, bench: { ...state.bench, drafts } });
      return;
    }
    if (kept?.text === text && kept.to === to) return;
    commit({
      ...state,
      bench: { ...state.bench, drafts: { ...state.bench.drafts, capture: { text, to } } },
    });
  }

  /**
   * Where focus goes when the sheet drops: the step, or the disc on a place
   * (SPEC 11). Quietly, unless Escape closed it: the field had focus to the
   * end, and no ring is drawn.
   */
  function landAfterSheet(quiet = true): void {
    const spot = focusShown
      ? layer.focus.querySelector<HTMLElement>('#f-step')
      : layer.screen.classList.contains('today') && !isOpen()
        ? null
        : (layer.dock.querySelector<HTMLElement>('#b-capture') ??
          layer.screen.querySelector<HTMLElement>('#n-full'));
    // On Today, the screen's own block: the lit step, the unlit item, or 7b's heading.
    if (spot) focusOn(spot, quiet);
    else landFocus(quiet);
  }

  /**
   * Whether the lantern would stand up behind the header: a long title, or a timer's line
   * over it on a short screen. One that would scrolls in the room there is (bench.css),
   * and one that would not is left alone, so nothing is clipped on its way to or from it.
   * Measured where it is laid out, not where a move has it; nothing is laid out in a test.
   */
  function fitLantern(): void {
    const lit = layer.screen.querySelector<HTMLElement>('.lantern');
    const header = layer.screen.querySelector<HTMLElement>('.hdr');
    if (!lit || !header || container.dataset['sheet'] !== undefined) return;
    const { scrollTop } = lit;
    delete lit.dataset['tall'];
    if (lit.offsetTop >= header.offsetTop + header.offsetHeight) return;
    lit.dataset['tall'] = '';
    lit.scrollTop = scrollTop;
  }

  /**
   * Whether what stays lit above the sheet, the lantern on Today or the step
   * in Focus, clears the sheet's top. Where it does not (an SE's height, a
   * long step), it is put away and the capsule rides the sheet's edge as a
   * picture instead (plan section 11, "5. Capture"). Measured after each
   * render and each move of the keyboard; nothing is measured in a test.
   */
  function fitSheet(): void {
    const from = container.dataset['sheet'];
    if (from !== 'today' && from !== 'focus') return;
    if (container.getBoundingClientRect().height === 0) return;
    const panel = layer.sheet.querySelector('.c-panel');
    const raised =
      from === 'today'
        ? layer.screen.querySelector('.lantern')
        : layer.focus.querySelector('.frow');
    if (!panel || !raised) return;
    const fits =
      raised.getBoundingClientRect().bottom + RAISED_GAP <= panel.getBoundingClientRect().top;
    if (fits === raisedFits) return;
    raisedFits = fits;
    const ride = !fits && layer.sheet.querySelector('.c-ride') !== null;
    if (ride) container.dataset['ride'] = '';
    else delete container.dataset['ride'];
    if (ride && present(read(), now()).kind === 'running') {
      barRunning = true;
      ticker?.refresh();
    }
  }

  /**
   * Whether a capsule riding a sheet's top edge has room there. A tall sheet
   * on a short screen (an SE's height, or the keyboard under a note) would
   * put it over the header row or the page's title, slicing the words or
   * covering Me, which still works above the capture sheet, or over what
   * heads a place: the Tasks switcher and a place's one helper line. Where
   * it would, it does not ride: the capsule is back on the dock line when
   * the sheet closes. Rows of a list it may stand over, as it does at the
   * board's size, and a row's own helper line (Settings) is part of its row.
   * Measured as fitSheet is, and not in a test that lays nothing out.
   */
  function fitRide(): void {
    if (!sheet && !tsheet) return;
    if (container.getBoundingClientRect().height === 0) return;
    const panel = (tsheet ? layer.tsheet : layer.sheet).querySelector('.c-panel');
    if (!panel) return;
    const under =
      container.dataset['drawer'] === 'open'
        ? layer.drawer.querySelectorAll('.hdr')
        : layer.screen.querySelectorAll('.hdr, .ptitle, .page-title, .tswitch, .helper');
    let line = 0;
    for (const node of under) {
      if (node.closest('.setting')) continue;
      line = Math.max(line, node.getBoundingClientRect().bottom);
    }
    const reach = 36 + 42 * textScale();
    const room = panel.getBoundingClientRect().top - reach >= line + RIDE_GAP;
    if (room) delete container.dataset['noride'];
    else container.dataset['noride'] = '';
  }

  /** The sheet goes as a picture: its ids go, so nothing finds it, and it takes no taps. */
  function startSheetLeaving(): void {
    const part = layer.sheet;
    // The field lets go of the keyboard; whoever closed the sheet says where focus goes.
    const active = document.activeElement;
    if (active instanceof HTMLElement && part.contains(active)) active.blur();
    part.setAttribute('inert', '');
    part.dataset['leaving'] = '';
    keys.delete(part);
    patches.delete(part);
    for (const node of part.querySelectorAll('[id]')) node.removeAttribute('id');
    sheetField = undefined;
    if (sheetLeaving !== undefined) clearTimeout(sheetLeaving);
    sheetLeaving = setTimeout(() => {
      sheetLeaving = undefined;
      sheetLeft();
    }, leavingFor());
  }

  /**
   * How long a sheet has to go. With motion on it drops rather than fades, and the
   * drop's end takes it away (goneNow): this is a moment longer, in case none was drawn.
   */
  const leavingFor = (): number => (animated(read()) ? DROP_MS + 2 * END_PAD : SHEET_FADE_MS);

  /**
   * The keyboard goes with the sheet that had it. The sheet on its way out keeps the
   * height it had: shorter by a keyboard, it would jump down under the eye first.
   */
  function releaseKeys(part: HTMLElement): void {
    part.style.setProperty('--kb', `${keyboard.inset()}px`);
    keyboard.release();
  }

  /** The sheet that faded or dropped is emptied and put away. */
  function sheetLeft(): void {
    if (sheet || destroyed) return;
    const part = layer.sheet;
    paint(part, '', () => ({ nodes: [] }));
    delete part.dataset['leaving'];
    part.style.removeProperty('--kb');
    part.hidden = true;
  }

  function stopSheetLeaving(): void {
    if (sheetLeaving !== undefined) clearTimeout(sheetLeaving);
    sheetLeaving = undefined;
    layer.sheet.removeAttribute('inert');
    delete layer.sheet.dataset['leaving'];
    layer.sheet.style.removeProperty('--kb');
    layer.sheet.hidden = false;
  }

  /** What was raised above the sheet fades in again where it rests (SPEC 10, Reduce Motion). */
  function lower(): void {
    container.dataset['lowering'] = '';
    if (lowering !== undefined) clearTimeout(lowering);
    lowering = setTimeout(() => {
      lowering = undefined;
      delete container.dataset['lowering'];
    }, SHEET_FADE_MS);
  }

  // ---------------------------------------------------------------- a field on a page

  /** Whether "Add a step" shows as a field: it has the keyboard, or holds a draft. */
  function fieldOpen(id: string): boolean {
    const draft = read().bench.drafts.fields[act.stepDraftKey(id)];
    return stepField === id || (draft !== undefined && draft.trim() !== '');
  }

  /** What the field holds: its words as typed, else the draft kept for it. */
  function fieldText(id: string): string {
    const live = layer.screen.querySelector<HTMLInputElement>('#p-stepfield');
    if (live && stepField === id) return live.value;
    return read().bench.drafts.fields[act.stepDraftKey(id)] ?? '';
  }

  /**
   * The room under the content while a field has the keyboard. A press can be what left
   * the field, and the room is kept until the tap has landed: taken away between the press
   * and the release, the page moves and the tap lands on nothing.
   */
  let pressing = false;
  let roomSpent = false;
  function lendRoom(on: boolean): void {
    roomSpent = !on && pressing;
    if (on) container.dataset['typing'] = '';
    else if (!roomSpent) delete container.dataset['typing'];
  }
  const onPress = (event: Event): void => {
    pressing = true;
    // Back tapped twice: the second tap can come down beside the pills, on the header of a
    // page that has only just arrived. There is nothing there to take focus from the row
    // it landed on. A field does let go of it, which is how its keyboard is put away.
    const at = event.target as Element;
    const typing = document.activeElement?.matches('input, textarea');
    if (!typing && at.closest('.hdr') && !at.closest('button')) event.preventDefault();
  };
  /** A click follows its release at once, so the wait is for that and no longer. */
  const onRelease = (): void => {
    pressing = false;
    if (roomSpent) setTimeout(() => roomSpent && !destroyed && lendRoom(false));
  };

  /** The field has the keyboard: the content makes room under it and scrolls it up. */
  function stepFocused(id: string): void {
    stepField = id;
    lendRoom(true);
    keepFieldInView();
  }

  function stepDraftLater(id: string, text: string): void {
    if (stepTimer !== undefined) clearTimeout(stepTimer);
    stepTimer = setTimeout(() => {
      stepTimer = undefined;
      keepFieldDraft(id, text);
    }, DRAFT_AFTER);
  }

  /** What the field holds, kept for it, or let go when it is empty (plan section 13). */
  function keepFieldDraft(id: string, text: string): void {
    if (stepTimer !== undefined) clearTimeout(stepTimer);
    stepTimer = undefined;
    const state = read();
    const key = act.stepDraftKey(id);
    const fields = state.bench.drafts.fields;
    let next: Record<string, string>;
    if (text.trim() === '') {
      if (!(key in fields)) return;
      const { [key]: _gone, ...rest } = fields;
      next = rest;
    } else {
      if (fields[key] === text) return;
      next = { ...fields, [key]: text };
    }
    commit({
      ...state,
      bench: { ...state.bench, drafts: { ...state.bench.drafts, fields: next } },
    });
  }

  /**
   * Return in the field: the words become the task's last step, the field is
   * emptied and stays open with the keyboard, and the page scrolls it back up.
   */
  function addStepNow(id: string, text: string): void {
    if (text.trim() === '') return;
    if (stepTimer !== undefined) clearTimeout(stepTimer);
    stepTimer = undefined;
    const field = layer.screen.querySelector<HTMLInputElement>('#p-stepfield');
    if (field) field.value = '';
    commit(act.addStep(read(), id, text, now()).state);
    keepFieldInView();
  }

  /**
   * The field lost focus: to a tap elsewhere, the keyboard's own key, or a
   * rebuild of the page that put focus straight back. Judged once the move
   * has landed. What it holds is kept as its draft (SPEC 3).
   */
  function leaveStepField(id: string, text: string): void {
    queueMicrotask(() => {
      if (destroyed || stepField !== id) return;
      if (document.activeElement?.id === 'p-stepfield') return;
      stepField = undefined;
      lendRoom(false);
      keepFieldDraft(id, text);
    });
  }

  /**
   * The field rule (SPEC 3): with the keyboard up, only the content moves. It
   * scrolls so the field and the line under it sit above the keyboard, as
   * soon as the field has focus (where the keyboard will be: as last
   * measured, or a share of the screen) and again as the keyboard settles.
   * A field already clear of the keys stays where it is, and so does the
   * title above it. The frame stays where it is, behind the keyboard.
   */
  function keepFieldInView(): void {
    const field = document.activeElement;
    if (!(field instanceof HTMLElement)) return;
    if (layer.tsheet.contains(field)) return keepInSheet(field);
    if (!layer.screen.contains(field)) return;
    if (!field.matches('#p-stepfield, [data-typed]')) return;
    const scroller = field.closest<HTMLElement>('.body');
    const box = container.getBoundingClientRect();
    if (!scroller || box.height === 0) return;
    const keys = keyboard.inset() || Math.round(box.height * KEYBOARD_GUESS);
    const limit = box.bottom - keys;
    const foot = field.getBoundingClientRect().bottom + FIELD_LINE;
    if (foot > limit) scroller.scrollTop += foot - limit;
  }

  /**
   * The same in a sheet whose content scrolls: the field, its label and the lines straight
   * under it stand clear of the button at its foot, which stays above the keys (bench.css,
   * .ts-take). Where there is not the room for all of them the last lines wait, then the
   * label: the field itself is always there.
   */
  function keepInSheet(field: HTMLElement): void {
    const scroller = field.closest<HTMLElement>('.ts-scroll');
    if (!scroller) return;
    const box = scroller.getBoundingClientRect();
    const button = scroller.querySelector(':scope > .pill:last-child');
    const edge = button ? button.getBoundingClientRect().top - SHEET_EDGE : box.bottom;
    const foot = Math.min(edge, box.bottom);
    const label = scroller.querySelector(`label[for="${field.id}"], [id="${field.id}-l"]`) ?? field;
    const own = field.getBoundingClientRect();
    const { top } = label.getBoundingClientRect();
    const under = (sheetLines(field)?.bottom ?? own.bottom) - foot;
    const least = Math.min(own.bottom - foot, own.top - box.top);
    if (under > 0) scroller.scrollTop += Math.min(under, Math.max(top - box.top, least));
    else if (top < box.top) scroller.scrollTop -= box.top - top;
  }

  /** The lines straight under a field, as they are read, and where the last of them ends. */
  function sheetLines(field: HTMLElement): { words: string; bottom: number } | undefined {
    let words = '';
    let bottom: number | undefined;
    let line = (field.closest('.amount') ?? field).nextElementSibling;
    for (; line?.matches('.hint13, .ts-line'); line = line.nextElementSibling) {
      const box = line.getBoundingClientRect();
      if (box.height === 0) continue;
      words += `${line.textContent}\n`;
      bottom = box.bottom;
    }
    return bottom === undefined ? undefined : { words, bottom };
  }

  /** What the field being typed in had under it, so that a line which comes up is seen. */
  let linesSeen = '';

  /**
   * A line that comes up under the field while it is typed in ("One number here.") is
   * brought into view with it. Only as the lines change: a sheet the person has scrolled
   * stays where they put it.
   */
  function keepSheetLines(): void {
    const field = document.activeElement;
    if (!tsheet || !(field instanceof HTMLElement) || !layer.tsheet.contains(field)) return;
    if (!field.matches(TYPED_IN)) return;
    const { words = '' } = sheetLines(field) ?? {};
    if (words === linesSeen) return;
    linesSeen = words;
    if (words !== '') keepInSheet(field);
  }

  /**
   * A field in a sheet that opened without the keyboard, because there is more in it than
   * the field: the sheet is lifted to where the keyboard will be as the field takes focus,
   * as capture's is before it opens, and stays there until it closes.
   */
  function onSheetFocus({ target }: FocusEvent): void {
    if (!tsheet || !(target instanceof HTMLElement) || !target.matches(TYPED_IN)) return;
    const panel = layer.tsheet.querySelector<HTMLElement>('.c-panel');
    const top = panel?.getBoundingClientRect().top ?? 0;
    keyboard.expect();
    if (panel) riseFrom(panel, top - panel.getBoundingClientRect().top);
    linesSeen = sheetLines(target)?.words ?? '';
    keepInSheet(target);
  }

  // ---------------------------------------------------------------- a page's sheets

  /**
   * A sheet over a task's page: when, ⋯, note, rename or the confirm before
   * Delete. One level in history, whichever it is: the ⋯ sheet hands its
   * place to the one it opens. A note or a rename has its field focused in
   * the same call as the tap, so iOS raises the keyboard, and rides it as
   * capture does; the others put focus on their title, quietly.
   */
  function openTaskSheet(kind: TaskSheetKind, taskId: string, opener: string): void {
    if (destroyed || sheet) return;
    flushSheetText();
    const typing = isTyped(kind);
    const was = tsheet;
    if (typing) keyboard.expect();
    else if (was) keyboard.release();
    tsheet = { kind, taskId, opener: was?.opener ?? opener, serial: ++sheetSerial };
    tsheetField = undefined;
    together(() => render());
    // Set by the build that render ran; the log keeps its own field's words.
    const field = (tsheetField ?? layer.tsheet.querySelector('#ts-field')) as
      HTMLInputElement | HTMLTextAreaElement | null;
    if (typing && field) {
      field.focus({ preventScroll: true });
      const end = field.value.length;
      try {
        field.setSelectionRange(end, end);
      } catch {
        // A field that cannot place its caret still takes the typing.
      }
      return;
    }
    const home = layer.tsheet.querySelector<HTMLElement>('[data-sheet-home]');
    if (home) focusOn(home, true);
  }

  /**
   * Close, a swipe down, a tap above, Escape or back: what was typed is kept,
   * and focus goes back to what raised the sheet, quietly unless a key closed
   * it.
   */
  function closeTaskSheet(way: CloseWay | 'back' = 'close'): void {
    if (!tsheet) return;
    flushSheetText();
    const closing = tsheet;
    tsheet = undefined;
    tsheetField = undefined;
    books?.closed();
    releaseKeys(layer.tsheet);
    render();
    const spot = document.getElementById(closing.opener);
    if (spot && spot.closest('[inert]') === null) focusOn(spot, way !== 'escape');
    else landFocus(way !== 'escape');
  }

  /** A note or a rename, written as typed: kept a moment after it stops. */
  function sheetTextLater(): void {
    if (tsheetTimer !== undefined) clearTimeout(tsheetTimer);
    tsheetTimer = setTimeout(() => {
      tsheetTimer = undefined;
      flushSheetText();
    }, DRAFT_AFTER);
  }

  function flushSheetText(): void {
    books?.flush();
    if (tsheetTimer !== undefined) clearTimeout(tsheetTimer);
    tsheetTimer = undefined;
    const open = tsheet;
    const field = tsheetField;
    if (!open || !field) return;
    if (open.kind === 'note') commit(act.setNote(read(), open.taskId, field.value).state);
    else if (open.kind === 'rename') commit(act.rename(read(), open.taskId, field.value).state);
  }

  /** What the sheet is made of, for its key. The words typed in it are never part of it. */
  function tsheetKey(state: AppDomains, t: Date, open: TaskSheet): unknown[] {
    if (isLogSheet(open.kind)) return [open.kind, open.serial];
    const task = state.tasks.find((item) => item.id === open.taskId);
    const base = [open.kind, open.serial, task === undefined];
    if (!task) return base;
    switch (open.kind) {
      case 'when': {
        const form = whenForm(task, t, open);
        return [...base, form.choice, form.date, form.length, form.canLess, form.offerAt];
      }
      case 'more':
        return [...base, task.notes !== undefined && task.notes.trim() !== ''];
      case 'delete':
        return [...base, task.title, task.notes !== undefined && task.notes.trim() !== ''];
      default:
        return base;
    }
  }

  /** The when sheet's state, from the task as it is, and a day being picked. */
  function whenForm(task: AppDomains['tasks'][number], t: Date, open?: TaskSheet) {
    const today = loggingDay(t);
    const tomorrow = addDays(today, 1);
    const when = task.when;
    const picking = open?.picking === true;
    const choice: WhenChoice = picking
      ? 'pick'
      : when.kind === 'none'
        ? 'none'
        : when.kind === 'timed'
          ? when.date === today
            ? 'at'
            : 'pick'
          : when.date === today
            ? 'today'
            : when.date === tomorrow
              ? 'tomorrow'
              : 'pick';
    const minutes = when.kind === 'timed' ? when.durationMinutes : task.estimateMinutes;
    return {
      today,
      tomorrow,
      choice,
      // The day the field shows: none while one is being picked.
      date: picking || when.kind === 'none' ? undefined : when.date,
      minutes,
      length: minutes !== undefined && minutes > 0 ? duration(minutes) : T.notSet,
      canLess: when.kind === 'timed' ? when.durationMinutes > 5 : minutes !== undefined,
      // "Today at a time" is offered while a time is left to book before the
      // day ends at 04:00, or it is the task's own choice already (answer 12).
      offerAt: choice === 'at' || nextBookable(t) !== undefined,
    };
  }

  function taskSheetOf(
    open: TaskSheet,
    ride: { view: PresentView; live: PresentLive; look: 'lifted' | 'plain' } | undefined,
  ): Built {
    if (isLogSheet(open.kind))
      return logs()?.sheet(open.kind, open.taskId, { ride }) ?? { nodes: [] };
    const task = read().tasks.find((item) => item.id === open.taskId);
    if (!task) return { nodes: [] };
    const id = task.id;
    const onClose = (way: CloseWay) => closeTaskSheet(way);
    const shell = { ride, onClose };
    switch (open.kind) {
      case 'when': {
        const t = now();
        const form = whenForm(task, t, open);
        return whenSheet({
          ...shell,
          title: T.when,
          choice: form.choice,
          time: task.when.kind === 'timed' ? task.when.time : undefined,
          date: form.date,
          today: form.today,
          length: form.length,
          canLess: form.canLess,
          offerAt: form.offerAt,
          onChoose: (choice) => chooseWhen(id, choice),
          onTime: (time) => {
            const current = read().tasks.find((item) => item.id === id);
            const length =
              current?.when.kind === 'timed'
                ? current.when.durationMinutes
                : ((current && estimateOf(current)) ?? 15);
            setWhen(id, { kind: 'timed', date: loggingDay(now()), time, durationMinutes: length });
          },
          // The picker offers nothing before today; a day typed before it
          // (a desktop's field takes one) is today, never a day gone by,
          // which no list would show.
          onDate: (date) => {
            const today = loggingDay(now());
            if (tsheet) tsheet.picking = false;
            setWhen(id, { kind: 'anytime', date: date < today ? today : date });
          },
          onLess: () => changeLength(id, -5),
          onMore: () => changeLength(id, 5),
          onDone: () => closeTaskSheet(),
        });
      }
      case 'more':
        return moreSheet({
          ...shell,
          title: task.title,
          hasNote: task.notes !== undefined && task.notes.trim() !== '',
          onNote: () => openTaskSheet('note', id, open.opener),
          onRename: () => openTaskSheet('rename', id, open.opener),
          onDelete: () => openTaskSheet('delete', id, open.opener),
        });
      case 'note':
      case 'rename': {
        const built = fieldSheet({
          ...shell,
          kind: open.kind,
          title: open.kind === 'note' ? T.note : T.rename,
          text: tsheetField?.value ?? (open.kind === 'note' ? (task.notes ?? '') : task.title),
          onInput: sheetTextLater,
        });
        tsheetField = built.field;
        return built;
      }
      case 'delete':
        return deleteSheet({
          ...shell,
          title: say.deleteQuestion(task.title),
          hasSteps: read().tasks.some((item) => item.parentId === id),
          hasNote: task.notes !== undefined && task.notes.trim() !== '',
          onDelete: () => deleteTask(id),
        });
      default:
        return { nodes: [] };
    }
  }

  /**
   * A row of the when sheet: the choice takes effect at once (SPEC 12), but
   * for "Pick a day", which waits for the day.
   */
  function chooseWhen(id: string, choice: WhenChoice): void {
    const task = read().tasks.find((item) => item.id === id);
    if (!task) return;
    const t = now();
    const form = whenForm(task, t);
    const wasPicking = tsheet?.picking === true;
    if (tsheet) tsheet.picking = false;
    switch (choice) {
      case 'none':
        setWhen(id, { kind: 'none' });
        break;
      case 'today':
        setWhen(id, { kind: 'anytime', date: form.today });
        break;
      case 'tomorrow':
        setWhen(id, { kind: 'anytime', date: form.tomorrow });
        break;
      case 'at': {
        // Its own time if it had one today; otherwise the next one still
        // ahead, and when none is left before 04:00 nothing is booked: the
        // row was not offered (answer 12).
        const time =
          task.when.kind === 'timed' && task.when.date === form.today
            ? task.when.time
            : nextBookable(t);
        if (time === undefined) break;
        const length =
          task.when.kind === 'timed' ? task.when.durationMinutes : (estimateOf(task) ?? 15);
        setWhen(id, { kind: 'timed', date: form.today, time, durationMinutes: length });
        break;
      }
      case 'pick':
        // A day of its own after tomorrow is already picked. Otherwise the
        // day field opens empty, and nothing changes until a day is set.
        if (tsheet && form.choice !== 'pick') tsheet.picking = true;
        break;
    }
    // The sheet is drawn again for a pick begun or given up, even where the
    // task itself did not change.
    if (wasPicking || tsheet?.picking) render();
  }

  function setWhen(id: string, when: When): void {
    commit(act.setWhen(read(), id, when).state);
  }

  /** −5 or +5 under How long, and what it now reads, said. */
  function changeLength(id: string, by: number): void {
    const task = read().tasks.find((item) => item.id === id);
    if (!task) return;
    const minutes =
      task.when.kind === 'timed' ? task.when.durationMinutes : (task.estimateMinutes ?? 0);
    const next = Math.max(0, minutes + by);
    commit(act.setLength(read(), id, next === 0 ? undefined : next).state);
    const after = read().tasks.find((item) => item.id === id);
    if (after) announce(`${T.howLong}: ${whenForm(after, now()).length}`);
  }

  /**
   * Delete, confirmed: the task and its steps go, the sheet with them, and
   * the page drops back to where it was pushed from (plan section 11). For
   * six seconds the Next line says "Deleted" over the task's name and offers
   * Undo, as after any other quick tap (answer 11); Undo puts the task back,
   * and its row is where it was.
   */
  function deleteTask(id: string): void {
    together(() => {
      tsheet = undefined;
      tsheetField = undefined;
      if (stepField === id) stepField = undefined;
      const result = act.remove(read(), id);
      // It replaces any Undo live before it, one about this task included:
      // what that would have taken back comes back with the task or not at all.
      if (result.undo) offerUndo(result.undo);
      else dropUndo();
      commit(result.state);
      if (result.announce) announce(result.announce);
    });
    if (focusLost()) landFocus(true);
  }

  /** The sheet goes as a picture: its ids go, so nothing finds it, and it takes no taps. */
  function startTSheetLeaving(): void {
    const part = layer.tsheet;
    const active = document.activeElement;
    if (active instanceof HTMLElement && part.contains(active)) active.blur();
    part.setAttribute('inert', '');
    part.dataset['leaving'] = '';
    keys.delete(part);
    patches.delete(part);
    for (const node of part.querySelectorAll('[id]')) node.removeAttribute('id');
    if (tsheetLeaving !== undefined) clearTimeout(tsheetLeaving);
    tsheetLeaving = setTimeout(() => {
      tsheetLeaving = undefined;
      tsheetLeft();
    }, leavingFor());
  }

  function tsheetLeft(): void {
    if (tsheet || destroyed) return;
    const part = layer.tsheet;
    paint(part, '', () => ({ nodes: [] }));
    delete part.dataset['leaving'];
    part.style.removeProperty('--kb');
    part.hidden = true;
  }

  function stopTSheetLeaving(): void {
    if (tsheetLeaving !== undefined) clearTimeout(tsheetLeaving);
    tsheetLeaving = undefined;
    layer.tsheet.removeAttribute('inert');
    delete layer.tsheet.dataset['leaving'];
    layer.tsheet.style.removeProperty('--kb');
    layer.tsheet.hidden = false;
  }

  // ---------------------------------------------------------------- history

  /**
   * One history entry for each level above the tab (plan section 8): every
   * page pushed on the current tab, then Focus or the open drawer on top
   * (Focus folds the drawer as it opens, so never both). So Safari's
   * edge swipe and the back button close the top level, as Android's back
   * does (SPEC 11). A level closed by a control here (a back pill, Hide, a
   * tab) takes its entries back with it, quietly. Entries are marked with
   * this mount's own mark, so one left by an earlier load is never mistaken
   * for a level of this one: back onto such an entry is back to the tab.
   */
  const mark = Math.random().toString(36).slice(2);
  const home = location.pathname;
  let entries = 0;
  /**
   * Set while a move back made here is still to land. Only one is ever in
   * flight: a browser given two at once may run both, merge them or drop one,
   * and counting popstates then either eats the person's next back or sends a
   * correction past the first entry, out of the prototype. Anything that
   * changes meanwhile waits for it, and once it lands history is brought level
   * from where it actually is. A move that never lands (dropped, or out of
   * range) is given up on after MOVE_GIVE_UP, the same way.
   */
  let moving: ReturnType<typeof setTimeout> | undefined;
  /** Levels closing and opening as one move: history follows once, after. */
  let holding = false;

  function levels(): number {
    return (
      nav.stack.length +
      (focusOpen ? 1 : 0) +
      (isOpen() ? 1 : 0) +
      (sheet ? 1 : 0) +
      (tsheet ? 1 : 0)
    );
  }

  function syncHistory(): void {
    if (holding || destroyed || moving !== undefined) return;
    const want = levels();
    if (want > entries) {
      for (let depth = entries + 1; depth <= want; depth++) {
        history.pushState({ bench: mark, depth }, '');
      }
    } else if (want < entries) {
      moving = setTimeout(() => landed(depthNow()), MOVE_GIVE_UP);
      history.go(want - entries);
    }
    entries = want;
  }

  /** How deep this load's history is, by the entry the browser is on. */
  function depthNow(): number | undefined {
    const state = history.state as { bench?: unknown; depth?: unknown } | null;
    return state?.bench === mark && typeof state.depth === 'number' ? state.depth : undefined;
  }

  /** The move made here has landed at `depth`, or will not: bring history level from there. */
  function landed(depth: number | undefined): void {
    if (moving !== undefined) clearTimeout(moving);
    moving = undefined;
    if (depth !== undefined) entries = depth;
    syncHistory();
  }

  function onPopState(event: PopStateEvent): void {
    if (destroyed || location.pathname !== home) return;
    const state = event.state as { bench?: unknown; depth?: unknown } | null;
    if (state?.bench !== mark || typeof state.depth !== 'number') {
      // An entry an earlier load left (after a reload, which iOS does to a
      // tab it discarded), or one nobody marked. The browser is on it now, so
      // it becomes this load's tab, with nothing above it: every level closes,
      // and the next level opened pushes its entry over this one, where back
      // will find it. Any move still to land is relative to here now.
      history.replaceState({ bench: mark, depth: 0 }, '');
      if (moving !== undefined) clearTimeout(moving);
      moving = undefined;
      entries = 0;
      closeLevels(levels());
      return;
    }
    if (moving !== undefined) {
      // The move made here has landed, wherever the browser put it; put
      // things right from there if anything moved since.
      landed(state.depth);
      return;
    }
    // The person went back: close as many levels as they went.
    const close = entries - state.depth;
    entries = state.depth;
    closeLevels(close);
  }

  /** Closes up to `count` levels from the top, with no history moves of their own. */
  function closeLevels(count: number): void {
    together(() => {
      while (count-- > 0 && levels() > 0) closeTop();
    });
  }

  /**
   * Runs `change` with history held, then brings history level with it once.
   * A row or Me in the open drawer folds it and pushes a page: the drawer's
   * entry becomes the page's. Going back for the fold, which lands later, and
   * pushing for the page, which does not wait, would leave their order to
   * the browser.
   */
  function together(change: () => void): void {
    if (holding) return change();
    holding = true;
    try {
      change();
    } finally {
      holding = false;
    }
    syncHistory();
  }

  /** The sheet closes, keeping its draft; otherwise Focus; then the open drawer; then the top page. */
  function closeTop(): void {
    if (sheet) closeCapture();
    else if (tsheet) closeTaskSheet('back');
    else if (focusOpen) leaveFocus();
    else if (isOpen()) foldDrawer(true);
    else if (nav.stack.length > 0) back();
  }

  // ---------------------------------------------------------------- the page

  function themeColor(colour: string): void {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta && meta.getAttribute('content') !== colour) meta.setAttribute('content', colour);
  }

  function uiRecord(at: Date): AppUi {
    return {
      at: at.toISOString(),
      tab: nav.tab,
      stack: [...nav.stack],
      ...(focusOpen ? { focus: { returnTo: nav.tab } } : {}),
      list: nav.list,
      // What is on screen, and the Tasks lists under a pushed page, which
      // back would find where they were.
      scroll: { ...remembered, ...scrollOf(container) },
    };
  }

  /**
   * What is in a field is kept, though its sheet stays open: a capture draft,
   * a note or a new name, and a step being added. Each is otherwise kept a
   * moment after the typing stops.
   */
  function keepTyped(): void {
    books?.flush();
    if (sheet && sheetField) keepDraft(sheetField.value, sheet.to);
    flushSheetText();
    const field = layer.screen.querySelector<HTMLInputElement>('#p-stepfield');
    if (field && stepField) keepFieldDraft(stepField, field.value);
  }

  /** Going to the background: when, and where the person was (plan section 12). */
  function hide(): void {
    // A passcode or a passphrase is never kept as words half typed are.
    books?.closed();
    // A drawer on its spring lands where it was going, and one still under a
    // finger where it is: its lift may never come. Whatever moves ends.
    drag?.finish();
    moves.endAll();
    keepTyped();
    dropUndo();
    away = true;
    inHand = false;
    holdAwake(false);
    const t = clock();
    const state = read();
    commit({
      ...state,
      bench: { ...state.bench, away: { since: t.toISOString() }, ui: uiRecord(t) },
    });
    void store.flush().catch(() => undefined);
  }

  /**
   * Coming back: a forgotten clock, the day, passed slots, then where to open.
   * A day held at 04:00 turns here. If the page went away meanwhile, this is
   * coming back after 04:00 from time away, and the held moment is only let
   * go: `wake` turns the day as after any absence, and a running clock closes
   * within its own day (SPEC 5.7). If it only took focus again, nobody was
   * away, and the day turns as at a touch, the clock running on.
   */
  function wakeUp(): void {
    const returned = away;
    away = false;
    inHand = false;
    if (returned) heldDay = undefined;
    else turnHeldDay();
    const state = read();
    const awake = wake(state, now());
    const woken = { ...awake, state: settleClock(awake.state, now()) };
    if (woken.restore === 'home') {
      dropSheet();
      dropPageEdits();
      // As a boot after as long: the list choice and where the lists were
      // scrolled are restored only under 15 minutes (plan section 4).
      nav = { ...HOME };
      for (const name of Object.keys(remembered)) delete remembered[name];
      left.forget();
      focusOpen = false;
      ticked.clear();
    }
    // Coming back after long enough to open on Home is not a journey.
    const show = () => {
      if (woken.state !== state) commit(woken.state);
      else render();
    };
    if (woken.restore === 'home') moves.quietly(show);
    else show();
    inHand = true;
  }

  /**
   * Where a running task's own minute next turns: "18 min left" becomes
   * "17 min left", and under Reduce Motion the bar steps with it (SPEC 10).
   */
  function sessionMinute(): number | undefined {
    const t = now();
    const turns = clockTurns(read(), clockTime());
    const current = present(read(), t);
    if (current.kind !== 'running') return turns;
    const worked = Math.round(timeFacts(current.task, t).worked * MINUTE_MS);
    return Math.min(turns ?? Infinity, t.getTime() + (MINUTE_MS - (worked % MINUTE_MS)));
  }

  /**
   * A new minute in the hand: slots may pass. The day turning at 04:00 is not
   * shown by itself: reading the clock holds the screen as it stood, until
   * the person's next touch or the app's next opening (answer 4).
   */
  function minute(): void {
    if (unsaved) void store.flush().catch(() => undefined);
    const t = now();
    if (heldDay) return;
    const state = read();
    const next = settleClock(passSlots(dayBoundary(state, t, { holding: true }), t), t);
    if (next !== state) commit(next);
    else render();
  }

  /**
   * The held day turns, at a touch or as the app opens again: a clock the
   * person was watching keeps running into the new day, everything else turns
   * as usual, and the screen changes without moving (answer 4).
   */
  function turnHeldDay(): void {
    if (!heldDay) return;
    heldDay = undefined;
    const state = read();
    const t = clock();
    seen = t;
    const next = passSlots(dayBoundary(state, t, { holding: true }), t);
    moves.quietly(() => {
      if (next !== state) commit(next);
      else render();
    });
  }

  // ---------------------------------------------------------------- go

  history.replaceState({ bench: mark, depth: 0 }, '');
  window.addEventListener('popstate', onPopState);
  container.addEventListener('focusout', onFocusOut);
  layer.tsheet.addEventListener('focusin', onSheetFocus);
  layer.tsheet.addEventListener('input', keepSheetLines);
  container.addEventListener('keydown', onKeyDown);
  // WebKit on iOS applies :active at touch-down only below a touch listener,
  // and the pressed fills are the only answer a tap gets until it acts.
  container.addEventListener('touchstart', onTouchStart, { passive: true });
  // The person's own next key or tap spends a page's arrival, before what it
  // does: focus they kept, on a tab say, is theirs, and later rebuilds land
  // as they always do.
  const spendArrival = (event: Event) => {
    landing = undefined;
    pendingScroll = undefined;
    if (event.type !== 'click') return;
    lastTapped = (event.target as Element).closest('button, a')?.id;
  };
  // A page moved by hand is where the person wants it, and is not put back.
  const spendScroll = () => {
    pendingScroll = undefined;
  };
  container.addEventListener('touchmove', spendScroll, { passive: true });
  container.addEventListener('wheel', spendScroll, { passive: true });
  container.addEventListener('keydown', spendArrival, true);
  container.addEventListener('click', spendArrival, true);
  // A tap elsewhere while the drawer springs lands it first, where it was
  // going, so the tap acts on the screen as it will be: a tab tapped as the
  // drawer opens folds it and goes, as it would once it had opened. A tap on
  // the drawer itself only lands it (answer 3).
  // A day held at 04:00 turns at the next touch, before the touch acts.
  container.addEventListener('pointerdown', turnHeldDay, true);
  container.addEventListener('keydown', turnHeldDay, true);
  container.addEventListener('click', turnHeldDay, true);
  container.addEventListener('pointerdown', noteFlightTap, true);
  container.addEventListener('mousedown', onPress, true);
  for (const kind of RELEASES) window.addEventListener(kind, onRelease, true);
  container.addEventListener('click', landDrawer, true);
  // Scroll events do not bubble: caught on the way down, from every list.
  container.addEventListener('scroll', onScroll, true);
  const unsubscribe = store.subscribe('domains', render);
  const unwatch = store.subscribePersistence(watchSaves);
  let ticker: Ticker | undefined;
  drag = dragDrawer([layer.drawer, layer.foot], {
    stops: stopsNow,
    grabs,
    begin: beginTravel,
    move: moveTravel,
    settle: settleTravel,
    reduced: () => motion(read()) === 'reduced',
    now: monotonic,
    dimension: () => container.getBoundingClientRect().height || window.innerHeight,
  });
  // A resize can cross the compact height, which changes where the drawer may rest.
  const onResize = () => render();
  // So can the phone's text size, changed over the app from Control Center.
  let lastScale = textScale();
  const onText =
    typeof ResizeObserver === 'function'
      ? new ResizeObserver(() => {
          if (textScale() === lastScale) return;
          lastScale = textScale();
          render();
        })
      : undefined;
  onText?.observe(textProbe);
  // A stored document can read and still have the wrong shape inside, and the
  // first render is where that shows. What was built comes down again, so the
  // throw reaches boot.ts with nothing left listening, and it says so plainly.
  try {
    render();
  } catch (error) {
    teardown();
    throw error;
  }
  ticker = createTicker({
    onTick: ({ minute: turned }) => {
      // Reading the clock holds a day that has turned, and then nothing moves but the
      // Focus timer's or a practice's own minutes (answer 4).
      const facts = clockFacts(read(), clockTime());
      if (heldDay && !facts) return;
      // Its time is up: said once, and drawn.
      const up = facts?.over === true && !clockUp;
      if (!heldDay && (turned || up)) minute();
      else if (up) render();
      else patchLive();
      if (up) announce(pinNow()?.label ?? '');
    },
    onWake: wakeUp,
    onHide: hide,
    perSecond: () => barRunning && motion(read()) === 'full',
    nextChange: sessionMinute,
    // The ticker keeps the real time while a day is held, so it ticks on.
    now: () => clock().getTime(),
  });
  inHand = true;
  window.addEventListener('resize', onResize);
  void document.fonts?.ready.then(() => {
    if (!destroyed) onResize();
  });

  return {
    destroy: teardown,
    place: () => ({ ui: uiRecord(now()), drawer: read().bench.drawer }),
    keepTyped,
    leave: hide,
  };

  function teardown(): void {
    onText?.disconnect();
    if (!destroyed) books?.flush();
    books?.onPage(undefined);
    destroyed = true;
    if (announcing !== undefined) clearTimeout(announcing);
    if (leaving !== undefined) clearTimeout(leaving);
    if (sheetLeaving !== undefined) clearTimeout(sheetLeaving);
    if (lowering !== undefined) clearTimeout(lowering);
    if (draftTimer !== undefined) clearTimeout(draftTimer);
    if (stepTimer !== undefined) clearTimeout(stepTimer);
    if (tsheetTimer !== undefined) clearTimeout(tsheetTimer);
    if (tsheetLeaving !== undefined) clearTimeout(tsheetLeaving);
    if (moving !== undefined) clearTimeout(moving);
    keyboard.destroy();
    modality.destroy();
    drag?.destroy();
    moves.destroy();
    holdAwake(false);
    dropUndo();
    container.removeEventListener('focusout', onFocusOut);
    container.removeEventListener('keydown', onKeyDown);
    container.removeEventListener('touchstart', onTouchStart);
    container.removeEventListener('touchmove', spendScroll);
    container.removeEventListener('wheel', spendScroll);
    container.removeEventListener('keydown', spendArrival, true);
    container.removeEventListener('click', spendArrival, true);
    container.removeEventListener('pointerdown', turnHeldDay, true);
    container.removeEventListener('keydown', turnHeldDay, true);
    container.removeEventListener('click', turnHeldDay, true);
    container.removeEventListener('pointerdown', noteFlightTap, true);
    container.removeEventListener('mousedown', onPress, true);
    for (const kind of RELEASES) window.removeEventListener(kind, onRelease, true);
    container.removeEventListener('click', landDrawer, true);
    container.removeEventListener('scroll', onScroll, true);
    ticker?.destroy();
    unsubscribe();
    unwatch();
    document.documentElement.removeAttribute('data-unsaved');
    window.removeEventListener('resize', onResize);
    window.removeEventListener('popstate', onPopState);
    container.replaceChildren();
    container.classList.remove('app');
    for (const name of [
      'drawer',
      'ground',
      'places',
      'motion',
      'more',
      'focus',
      'sheet',
      'ride',
      'lowering',
      'tsheet',
      'typing',
      'travel',
      'anim',
      'flight',
    ]) {
      delete container.dataset[name];
    }
    for (const name of ['--half-t', ...TRAVEL_VARS]) container.style.removeProperty(name);
  }
}
