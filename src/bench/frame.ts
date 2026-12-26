// The frame every screen shares (design/lantern/SPEC.md section 3): the header
// row, the dock line, the drawer at rest and the tabs. Each builder returns its
// nodes and, where something on it changes by the second, a patch the ticker
// calls in place of a rebuild.

import type { Tab } from '../app/state';
import { HINT, HOME, LEARN, SAY, T, say } from '../app/strings';
import { capsule } from './capsule';
import { clockPill, type ClockPillProps } from './clockpill';
import { durationTrack, h, icon } from './ui';
import type { DayList, PresentLive, PresentView } from './view';

/** What a builder hands back: its nodes, and a patch for the live parts. */
export interface Built {
  nodes: Node[];
  patch?: (live: PresentLive | undefined) => void;
}

/** The hints, written once and pointed at by aria-describedby (SPEC 11). */
export const HINT_IDS = {
  opensFocus: 'hint-opens-focus',
  capture: 'hint-capture',
  rest: 'hint-rest',
  me: 'hint-me',
  meDraft: 'hint-me-draft',
  inbox: 'hint-inbox',
  timer: 'hint-timer',
} as const;

export function hints(): HTMLElement {
  return h(
    'div',
    { hidden: true },
    h('span', { id: HINT_IDS.opensFocus, text: HINT.opensFocus }),
    h('span', { id: HINT_IDS.capture, text: HINT.capture }),
    h('span', { id: HINT_IDS.rest, text: HINT.showsRestOfToday }),
    h('span', { id: HINT_IDS.me, text: HINT.me }),
    h('span', { id: HINT_IDS.meDraft, text: HINT.meKeepsDraft }),
    h('span', { id: HINT_IDS.inbox, text: HINT.opensNewest }),
    h('span', { id: HINT_IDS.timer, text: HINT.timerKeepsRunning }),
  );
}

// ---------------------------------------------------------------- header

/**
 * A place's title, or a page's under Me: where focus lands when the page
 * arrives and what had focus went with the change (SPEC 11, "The order is top
 * to bottom"). Reached by a script, never by Tab. Its id lets focus on it
 * survive a rebuild of the same page, as p-title does on a task's page.
 */
export const TITLE = { id: 'p-head', tabindex: '-1', 'data-focus-title': true } as const;

/**
 * Me, at the right of the header row on every screen: two taps from help. The
 * open drawer carries its own, over a screen made inert, so it has its own id.
 */
export function meButton(onMe: () => void, id = 'b-me', current = false): HTMLElement {
  return h('button', {
    class: 'me',
    type: 'button',
    id,
    'data-geo': 'me',
    // On a page under Me no tab is current: the Me pill is (answer 72).
    'aria-current': current ? 'page' : undefined,
    'aria-describedby': HINT_IDS.me,
    text: SAY.me,
    onclick: onMe,
  });
}

/**
 * A back pill naming where it goes: "‹ Today". One level under Me it reads
 * "Back" and is spoken "Back to Me", so it and the Me pill beside it do not
 * share a word (answer 72): `shown` is what it reads.
 */
export function backPill(to: string, onBack: () => void, shown = to): HTMLElement {
  return h(
    'button',
    {
      class: 'hpill',
      type: 'button',
      id: 'b-back',
      'aria-label': say.backTo(to),
      onclick: onBack,
    },
    icon('back', 20),
    h('span', { text: shown }),
  );
}

// ---------------------------------------------------------------- the dock line

export interface DockProps {
  /** Today's own buttons while something runs or is paused. */
  present?: {
    /** Whose buttons these are: a rebuild follows a change of task. */
    taskId: string;
    paused: boolean;
    /** The step's name, or the task's when it has none to show. */
    step: string;
    /** Step done reads Done on the last step, and for a task with no steps. */
    isLast: boolean;
    onStepDone: () => void;
    onPause: () => void;
    onResume: () => void;
  };
  /** The capsule, on a place or a page. */
  capsule?: {
    view: PresentView;
    live: PresentLive;
    look: 'lifted' | 'plain';
    mode: 'button' | 'picture';
    onOpen: () => void;
  };
  /**
   * The present's own page: "⌃ Focus" in the capsule's slot, a white pill
   * as long as the capsule (SPEC 5.8). Focus opens upward out of the page.
   */
  focusPill?: { onOpen: () => void };
  /** The Focus timer or a practice, in the capsule's slot (ADR-058). */
  clock?: ClockPillProps;
  /** Capture sits on light: the half drawer under it, or a white place. */
  captureOnLight: boolean;
  /** A draft is kept: a white dot at the disc's top right, and its name says so. */
  draftKept: boolean;
  /** Only in Tasks and Focus: capture writes to its inbox (ADR-058). */
  onCapture?: () => void;
}

export function dock(props: DockProps): Built {
  const nodes: Node[] = [];
  let patch: Built['patch'];

  if (props.present) {
    const { paused, step, isLast } = props.present;
    const word = isLast ? T.done : T.stepDone;
    nodes.push(
      h(
        'button',
        {
          class: `pill dock-pill stepdone ${paused ? 'ash' : 'white'}`,
          type: 'button',
          id: 'b-stepdone',
          'aria-label': isLast ? `${T.done}: ${step}` : say.stepDone(step),
          onclick: props.present.onStepDone,
        },
        icon('check', 20),
        word,
      ),
      paused
        ? h(
            'button',
            {
              class: 'pill dock-pill pause resume white',
              type: 'button',
              // One spot that changes its word (SPEC 5.7c), so one id: a
              // rebuild after Pause or Resume gives focus back to it.
              id: 'b-pause',
              onclick: props.present.onResume,
            },
            icon('play', 20),
            // In a span, so a narrow screen can keep the glyph and put the
            // word away without losing the button's name (SPEC 11).
            h('span', { class: 'pw', text: T.resume }),
          )
        : h(
            'button',
            {
              class: 'pill dock-pill pause ash',
              type: 'button',
              id: 'b-pause',
              onclick: props.present.onPause,
            },
            icon('pause', 20),
            h('span', { class: 'pw', text: T.pause }),
          ),
    );
  } else if (props.focusPill) {
    nodes.push(
      h(
        'button',
        {
          class: 'pill white dock-pill focuspill',
          type: 'button',
          id: 'b-focus',
          'data-geo': 'focuspill',
          'aria-describedby': HINT_IDS.opensFocus,
          onclick: props.focusPill.onOpen,
        },
        icon('up', 20),
        T.focus,
      ),
    );
  } else if (props.capsule) {
    const built = capsule({
      ...props.capsule,
      hintId: HINT_IDS.opensFocus,
    });
    nodes.push(built.el);
    patch = (live) => {
      if (live) built.patch(live);
    };
  } else if (props.clock) {
    const built = clockPill(props.clock);
    nodes.push(built.el);
    patch = built.patch;
  }

  if (props.onCapture === undefined) return { nodes, ...(patch ? { patch } : {}) };
  nodes.push(
    h(
      'button',
      {
        class: props.captureOnLight ? 'capture on-light' : 'capture',
        type: 'button',
        id: 'b-capture',
        'data-geo': 'capture',
        'aria-label': props.draftKept ? SAY.captureDraftKept : SAY.capture,
        'aria-describedby': HINT_IDS.capture,
        onclick: props.onCapture,
      },
      icon('plus', 28),
      props.draftKept ? h('span', { class: 'draft-dot', 'aria-hidden': 'true' }) : null,
    ),
  );
  return { nodes, ...(patch ? { patch } : {}) };
}

// ---------------------------------------------------------------- the drawer at rest

/** The folded handle's two lines (SPEC 9.8), as handleLines and handleLabel give them. */
export interface FoldedProps {
  section: string;
  when: string | undefined;
  time: string | undefined;
  title: string;
  label: string;
  onOpen: () => void;
  /**
   * For six seconds after an undoable tap: the Undo pill takes the right of
   * the handle, beside both lines, and "Rest of today ⌃" is hidden (SPEC 9.8).
   */
  undo?: { name: string; whole?: true | undefined; onUndo: () => void };
}

/** The folded handle, and a way to move its "in N min" and its label in place. */
export interface Folded {
  nodes: Node[];
  /** Whether line 1 has a "when" is fixed when it is built; its words are not. */
  set(next: Pick<FoldedProps, 'when' | 'label'>): void;
}

export function foldedDrawer(props: FoldedProps): Folded {
  const when = h('span', { class: 'h-when', text: props.when });
  const line1 = h(
    'span',
    { class: 'h-l1 t-label' },
    h('span', { class: 'h-sec', text: props.section }),
    ...(props.when === undefined ? [] : [' ', h('span', { class: 'sep', text: '·' }), ' ', when]),
  );
  const line2 = h(
    'span',
    { class: 'h-l2' },
    props.time === undefined ? null : h('span', { class: 'h-time', text: props.time }),
    h('span', { class: 'h-title', text: props.title }),
  );
  const more = props.undo
    ? null
    : h(
        'span',
        { class: 'h-more t-label' },
        h('span', { class: 'h-more-words', text: T.restOfToday }),
        icon('up', 20),
      );
  const handle = h(
    'button',
    {
      class: `handle folded${props.undo ? ' with-undo' : ''}${props.undo?.whole ? ' whole' : ''}`,
      type: 'button',
      id: 'b-handle',
      'aria-label': props.label,
      'aria-describedby': HINT_IDS.rest,
      onclick: props.onOpen,
    },
    line1,
    line2,
    more,
  );
  for (const part of [line1, line2, more]) part?.setAttribute('aria-hidden', 'true');
  // A sibling of the handle, never inside it: a button holds no button.
  const undo = props.undo
    ? h('button', {
        class: 'undo',
        type: 'button',
        id: 'b-undo',
        'aria-label': props.undo.name,
        text: T.undo,
        onclick: props.undo.onUndo,
      })
    : null;
  return {
    nodes: [h('span', { class: 'grab', 'aria-hidden': 'true' }), handle, ...(undo ? [undo] : [])],
    set(next) {
      if (next.when !== undefined && when.textContent !== next.when) when.textContent = next.when;
      if (handle.getAttribute('aria-label') !== next.label) {
        handle.setAttribute('aria-label', next.label);
      }
    },
  };
}

/**
 * Outside Tasks, what was just done, with Undo beside it (ADR-064): a card over the
 * tabs. There is no rest of today here, so nothing about it can be pulled or opened.
 */
export function saidCard(props: {
  line1: string;
  line2: string;
  name: string;
  onUndo: () => void;
}) {
  return h(
    'div',
    { class: 'said' },
    h(
      'p',
      { class: 'sw' },
      h('span', { class: 's1 t-label', text: props.line1 }),
      ' ',
      h('span', { class: 's2 t-control', text: props.line2 }),
    ),
    h('button', {
      class: 'undo',
      type: 'button',
      id: 'b-undo',
      'aria-label': props.name,
      text: T.undo,
      onclick: props.onUndo,
    }),
  );
}

export interface HalfProps {
  list: DayList;
  onOpen: () => void;
  onRow: (id: string) => void;
  onTick: (id: string) => void;
  onUntick: (id: string) => void;
  /** The six seconds of Undo, on the handle's own row (answer 1). */
  undo?: { line1: string; label: string; name: string; onUndo: () => void };
}

/**
 * The half drawer (SPEC 5.7): its handle names the drawer, then Later today and
 * Anytime today, ending on a covered row above the tabs. Titles beside capture
 * wrap to end by x 286, so none is cut or faded beside the disc.
 */
export function halfDrawer(props: HalfProps): Node[] {
  // For six seconds after an undoable tap the handle's one row carries the
  // first part of what the folded Next line would say, in place of "Rest of
  // today", and Undo stands where the chevron does (answer 1). The second
  // part is in the spoken label only, as on the one-line handle (answer 63).
  const held = props.undo;
  const handle = h(
    'button',
    {
      class: held ? 'handle half with-undo' : 'handle half',
      type: 'button',
      id: 'b-handle',
      'aria-label': held ? held.label : SAY.handleHalf,
      'aria-describedby': HINT_IDS.rest,
      onclick: props.onOpen,
    },
    h(
      'span',
      { class: 'h-row t-control', 'aria-hidden': 'true' },
      h('span', { class: 'h-words', text: held ? held.line1 : T.restOfToday }),
      held ? null : icon('up', 20),
    ),
  );
  // A sibling of the handle, never inside it: a button holds no button.
  const undo = held
    ? h('button', {
        class: 'undo',
        type: 'button',
        id: 'b-undo',
        'aria-label': held.name,
        text: T.undo,
        onclick: held.onUndo,
      })
    : null;
  const list = h('div', { class: 'list', 'data-scroll-key': 'half' }, ...restNodes(props, true));
  return [
    h('span', { class: 'grab', 'aria-hidden': 'true' }),
    handle,
    ...(undo ? [undo] : []),
    h('div', { class: 'viewport' }, list, h('span', { class: 'covered', 'aria-hidden': 'true' })),
  ];
}

export interface OpenProps extends Omit<HalfProps, 'onOpen' | 'undo'> {
  onMe: () => void;
}

/** The open drawer, and a way to move its next row's "in N min" in place. */
export interface Opened {
  nodes: Node[];
  /** The "in" line and each timed row's spoken name follow the clock. */
  set(list: DayList): void;
}

/**
 * The open drawer (SPEC 5.2): from y 60, the grabber, a header row with
 * "Rest of today" as a place title and Me, then the whole of today, ending
 * above the dock line on a covered row. Below that edge the drawer is a plain
 * stone band, the cover, which the capsule and capture sit on; "⌄ Hide" is at
 * its foot, in its own layer so it is read after them (see hideFoot).
 *
 * Only the next timed row carries its "in 25 min" line, and anytime titles
 * run full width: capture sits on the cover, not over the list.
 */
export function openDrawer(props: OpenProps): Opened {
  const heading = h('h1', {
    class: 'place-title t-place',
    id: 'h-rest',
    tabindex: '-1',
    // SPEC 11: opening the drawer lands focus here.
    'data-focus-home': true,
    text: T.restOfToday,
  });
  const list = h('div', { class: 'list', 'data-scroll-key': 'open' }, ...restNodes(props, false));
  return {
    nodes: [
      h('span', { class: 'grab', 'aria-hidden': 'true' }),
      // The band above the header row, the grabber's: a pull down there
      // folds the drawer (SPEC 9.8). Drawn as nothing, and not a control.
      h('span', { class: 'grabzone', 'aria-hidden': 'true' }),
      h(
        'header',
        { class: 'hdr', 'data-geo': 'open-hdr' },
        heading,
        meButton(props.onMe, 'b-me-rest'),
      ),
      h(
        'div',
        { class: 'viewport open' },
        list,
        h('span', { class: 'covered', 'aria-hidden': 'true' }),
      ),
      h('span', { class: 'drawercover', 'aria-hidden': 'true' }),
    ],
    set(next) {
      for (const row of next.later) {
        const button = list.querySelector<HTMLElement>(`[id="r-${row.id}"]`);
        if (!button) continue;
        if (button.getAttribute('aria-label') !== row.label) {
          button.setAttribute('aria-label', row.label);
        }
        const small = button.querySelector('small');
        if (small && row.inLine !== undefined && small.textContent !== row.inLine) {
          small.textContent = row.inLine;
        }
      }
    },
  };
}

/** Save's six seconds on the Hide band: its two lines, and Undo. */
export interface HideUndo {
  line1: string;
  line2: string;
  name: string;
  onUndo: () => void;
}

/**
 * "⌄ Hide", the open drawer's handle (SPEC 9.8): one button over the band
 * 684–754, where the folded handle is, its words at the right exactly where
 * "Rest of today ⌃" stands when folded. So the drawer opens and closes from
 * one spot. The left of the band is plain stone.
 *
 * For six seconds after Save, the band holds what the folded Next line would:
 * "Saved to the inbox" over the words at the left, and Undo at the right in
 * place of "⌄ Hide", as Undo takes the place of "Rest of today ⌃" when
 * folded. The open drawer has no Next line, and Save has no row disc to fall
 * back on (undrawn: a proposal). The band is still Hide, by name and by tap.
 */
export function hideFoot(onHide: () => void, undo?: HideUndo): Node[] {
  const lines = undo
    ? [
        h(
          'span',
          { class: 'h-l1 t-label', 'aria-hidden': 'true' },
          h('span', { text: undo.line1 }),
        ),
        h(
          'span',
          { class: 'h-l2', 'aria-hidden': 'true' },
          h('span', { class: 'h-title', text: undo.line2 }),
        ),
      ]
    : [
        h(
          'span',
          { class: 'h-more t-label', 'aria-hidden': 'true', 'data-geo': 'hide' },
          icon('down', 20),
          T.hide,
        ),
      ];
  const hide = h(
    'button',
    {
      class: undo ? 'handle hide with-undo' : 'handle hide',
      type: 'button',
      id: 'b-hide',
      'aria-label': SAY.hide,
      onclick: onHide,
    },
    ...lines,
  );
  // A sibling of the band, never inside it: a button holds no button.
  return undo
    ? [
        hide,
        h('button', {
          class: 'undo',
          type: 'button',
          id: 'b-undo',
          'aria-label': undo.name,
          text: T.undo,
          onclick: undo.onUndo,
        }),
      ]
    : [hide];
}

/**
 * The present in a list (SPEC 9.7): on charcoal a terracotta dot and "Now",
 * on white a charcoal pill. Paused, the word alone, with no dot and no
 * terracotta, since no clock runs (undrawn: a proposal). Drawn, not read:
 * the row's own name begins with it.
 */
export function nowTag(lead: string): HTMLElement {
  return h('span', {
    class: lead === T.now ? 'ntag now' : 'ntag',
    'aria-hidden': 'true',
    text: lead,
  });
}

/**
 * A row's title with its Now or Paused tag. The two are separate parts, so
 * where the row is too narrow the title is cut with an ellipsis and the tag
 * keeps its place.
 */
function tagged(title: string, tag: string): HTMLElement {
  return h('span', { class: 'tagged' }, h('span', { class: 'tt', text: title }), nowTag(tag));
}

/** What an Anytime today row is called where its own words are not enough. None where they are. */
function anytimeLabel(title: string, tag: string | undefined, ticked: boolean): string | undefined {
  const label = tag === undefined ? title : say.presentRow(tag, title);
  if (ticked) return say.doneRow(label);
  return tag === undefined ? undefined : label;
}

/** The drawer's list, which says so when there is nothing in it. */
function restNodes(
  props: Pick<HalfProps, 'list' | 'onRow' | 'onTick' | 'onUntick'>,
  lane: boolean,
) {
  const nodes = dayListNodes(props, lane);
  return nodes.length > 0 ? nodes : [h('p', { class: 'none', text: `${T.nothingElse}.` })];
}

/** The day's list: Later today, Anytime today, and Done today when it is on. */
export function dayListNodes(
  props: Pick<HalfProps, 'list' | 'onRow' | 'onTick' | 'onUntick'>,
  lane: boolean,
  /** Tasks › Today calls the section "Done" (SPEC 5.6). */
  doneLabel: string = T.doneToday,
): Node[] {
  const { list } = props;
  const nodes: Node[] = [];
  if (list.later.length > 0) {
    nodes.push(
      h('h2', { class: 'lbl t-label', text: T.laterToday }),
      h(
        'ul',
        {},
        ...list.later.map((row) =>
          h(
            'li',
            { class: row.inLine === undefined ? 'row trow' : 'row trow two', 'data-row': true },
            h(
              'button',
              {
                class: 'rowbtn',
                type: 'button',
                id: `r-${row.id}`,
                'aria-label':
                  row.tag === undefined ? row.label : say.presentRow(row.tag, row.label),
                onclick: () => props.onRow(row.id),
              },
              h('span', { class: 't', text: row.time }),
              h(
                'span',
                { class: 'ti' },
                row.tag === undefined ? row.title : tagged(row.title, row.tag),
                row.inLine === undefined ? null : h('small', { text: row.inLine }),
              ),
              durationTrack(row.minutes, row.length, list.slot),
            ),
          ),
        ),
      ),
    );
  }
  if (list.anytime.length > 0) {
    nodes.push(
      h('h2', { class: 'lbl t-label', text: T.anytimeToday }),
      h(
        'ul',
        {},
        ...list.anytime.map((row) =>
          h(
            'li',
            {
              class: `row rrow${lane ? ' lane' : ''}${row.ticked ? ' done' : ''}`,
              'data-row': true,
            },
            // The row first, then its ring: the order they are read and reached in
            // (SPEC 11). The ring is drawn at the left whatever its place here.
            h(
              'button',
              {
                class: 'rowbtn',
                type: 'button',
                id: `r-${row.id}`,
                // A ticked row says so, as it does in Tasks (SPEC 11, "Bins
                // out, done"): its title turning muted is not the only sign.
                'aria-label': anytimeLabel(row.title, row.tag, row.ticked),
                onclick: () => props.onRow(row.id),
              },
              row.tag === undefined
                ? h('span', { class: 'rt' }, h('span', { text: row.title }))
                : h('span', { class: 'rt' }, tagged(row.title, row.tag)),
            ),
            row.ticked
              ? h(
                  'button',
                  {
                    class: 'disc',
                    type: 'button',
                    // The ring's id: ticking or un-ticking keeps focus on the spot.
                    id: `k-${row.id}`,
                    'aria-label': say.undoDone(row.title),
                    onclick: () => props.onUntick(row.id),
                  },
                  h('span', {}, icon('check-s', 16)),
                )
              : h(
                  'button',
                  {
                    class: 'ring',
                    type: 'button',
                    id: `k-${row.id}`,
                    'aria-label': say.markDone(row.title),
                    onclick: () => props.onTick(row.id),
                  },
                  icon('ring', 24),
                ),
          ),
        ),
      ),
    );
  }
  if (list.done && list.done.length > 0) {
    nodes.push(
      h('h2', { class: 'lbl t-label', text: doneLabel }),
      h(
        'ul',
        {},
        ...list.done.map((row) =>
          h(
            'li',
            { class: 'row donerow', 'data-row': true, 'aria-label': say.doneRow(row.title) },
            h('span', { class: 'disc-static', 'aria-hidden': 'true' }, icon('check-s', 16)),
            h('span', { 'aria-hidden': 'true', text: row.title }),
          ),
        ),
      ),
    );
  }
  return nodes;
}

// ---------------------------------------------------------------- the tabs

const TABS: readonly { tab: Tab; name: string }[] = [
  { tab: 'home', name: HOME.name },
  { tab: 'tools', name: T.tools },
  { tab: 'learn', name: LEARN.name },
];

/**
 * Three equal tabs on stone, none of them any one tool's (ADR-058). The current
 * one: a white lozenge, a filled glyph, 700. On Me and the pages under it none is
 * current (answer 72).
 */
export function tabs(current: Tab | undefined, onTab: (tab: Tab) => void): Node[] {
  return [
    h('span', { class: 'hair', 'data-geo': 'hair', 'aria-hidden': 'true' }),
    h(
      'nav',
      { 'aria-label': 'Main', 'data-geo': 'tabs' },
      ...TABS.map(({ tab, name }) =>
        h(
          'button',
          {
            class: 'tab',
            type: 'button',
            id: `t-${tab}`,
            'aria-current': tab === current ? 'page' : undefined,
            onclick: () => onTab(tab),
          },
          icon(tab === current ? (`${tab}-f` as const) : tab, 24),
          name,
        ),
      ),
    ),
  ];
}
