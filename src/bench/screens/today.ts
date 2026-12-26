// Tasks' own page (design/lantern/SPEC.md sections 5.1, 5.7, 5.7b and 5.7c, where it
// is Today, a tab; ADR-058 made it a page of the Tasks tool): the canvas above the
// dock line, in every state.
//
// - Running: the lantern, bottom-aligned at y 550, growing upward.
// - Paused: the same lantern with Paused in words, the bar frozen in ash, the
//   minutes in white with no end time, and Set aside beside the minutes.
// - Nothing running: "Nothing running" first, in white, then the first item
//   lit a size smaller, and Start; the rest of today rests half open beneath.
// - Nothing planned and something written down: the first three of it, each a
//   tap from today's list, and See all.
// - Nothing planned or written down: one plain sentence, one line, and a way to
//   write one.
// - The Focus timer, a practice or a routine under way: its line stands where "Nothing
//   running" would. Start says what it does to the first two, and nothing to a routine.
//
// The lantern's falloff sits behind every one of them (screen.today in
// bench.css); the screen tells it where the block stands.

import { T, TOOLS, litLabel, say } from '../../app/strings';
import { HINT_IDS, backPill, meButton, type Built } from '../frame';
import { bar, dottedNodes, h, icon, patchBar, sep, spoken } from '../ui';
import { taskRow } from './tasks';
import type { PinLook } from '../clockpill';
import type { IdleView, PresentLive, PresentView, TodayView } from '../view';

/** What is under way in another tool, on this page while nothing in it runs. */
export interface TodayClock {
  look: PinLook;
  /** What Start or Resume does to it. Nothing once its time is up, or for a routine. */
  ends: string | undefined;
  current: () => PinLook | undefined;
  onOpen: () => void;
}

export interface TodayActions {
  onMe: () => void;
  onFocus: () => void;
  onSetAside: (id: string) => void;
  onOpenTask: (id: string) => void;
  onStart: (id: string) => void;
  onTick: (id: string) => void;
  onUntick: (id: string) => void;
  /** "Today", on a row of what was written down. */
  onToday: (id: string) => void;
  onSeeAll: () => void;
  onCapture: () => void;
  onBack: () => void;
  /** Every task, by list. */
  onLists: () => void;
}

/** Where the falloff is centred: on the lit block, the unlit one, or the sentence. */
export const lampOf = (view: TodayView): 'lit' | 'idle' | 'planned' =>
  view.kind === 'written' ? 'idle' : view.kind;

/**
 * `back` is where the page was opened from. `current` gives it as it is at the
 * moment of a tick, so the unlit lantern's minutes ("in 10 min", "would end about
 * 10:23") move in place rather than the screen being rebuilt under a screen
 * reader's cursor.
 */
export function todayScreen(
  view: TodayView,
  live: PresentLive | undefined,
  actions: TodayActions,
  back: string,
  current?: () => TodayView,
  clock?: TodayClock,
): Built {
  const header = h(
    'header',
    { class: 'hdr' },
    backPill(back, actions.onBack),
    // Home shows the date. Here the row holds the way back and the way on.
    h('p', { class: 'vh', text: view.date }),
    h('span', { class: 'grow' }),
    h('button', {
      class: 'hpill all',
      type: 'button',
      id: 'm-lists',
      text: TOOLS.allTasks,
      onclick: actions.onLists,
    }),
    meButton(actions.onMe),
  );
  switch (view.kind) {
    case 'lit': {
      const built = lantern(view.present, live!, actions, clock);
      return { nodes: [header, ...built.nodes], ...(built.patch ? { patch: built.patch } : {}) };
    }
    case 'written':
      return { nodes: [header, written(view, actions)] };
    case 'idle': {
      const block = idleBlock(view.idle, actions, clock);
      return {
        nodes: [header, block.el],
        patch() {
          const now = current?.();
          if (now?.kind === 'idle') block.set(now.idle);
        },
      };
    }
    case 'planned':
      return { nodes: [header, planned(view, actions)] };
  }
}

// ---------------------------------------------------------------- the lantern

function nowLine(view: PresentView): HTMLElement {
  const paused = view.kind === 'paused';
  const position = view.position
    ? [' ', sep(), ` step ${view.position.number} of ${view.position.count}`]
    : [];
  const label = h('span', { class: 'flabel' }, T.focus, icon('right', 20));
  // Longer than Paused, so where the screen is narrow "Full screen ›" gives way to it.
  const stopped = view.lead === T.timerStopped;
  // Shown only with the lantern raised above the capture sheet, where the
  // task's title joins the Now line so the lantern fits (SPEC 5.5).
  const title =
    view.steps.current === undefined
      ? null
      : h('span', { class: 'nowtitle' }, ' ', sep(), ' ', view.task.title);
  return paused
    ? h(
        'span',
        { class: stopped ? 'nowline paused stopped' : 'nowline paused' },
        icon('pause', 16),
        h('b', { text: view.lead }),
        ...position,
        title,
        label,
      )
    : h(
        'span',
        { class: 'nowline' },
        h('span', { class: 'nowtag', text: T.now }),
        ...position,
        title,
        label,
      );
}

function minutesRow(live: PresentLive): { row: HTMLElement; set(live: PresentLive): void } {
  const main = h('strong', { class: 't-min' });
  const rest = h('span', { class: 'rest t-meta' });
  const row = h('span', { class: 'mins' }, main, rest);
  const set = (next: PresentLive) => {
    if (main.textContent !== next.words.main) main.textContent = next.words.main;
    main.className = next.words.tone === 'still' ? 't-min still' : 't-min';
    const words = next.words.rest ?? '';
    if (rest.dataset['words'] !== words) {
      rest.dataset['words'] = words;
      rest.replaceChildren(...dottedNodes(words));
      rest.hidden = words === '';
    }
  };
  set(live);
  return { row, set };
}

/**
 * "Now  Make tea · 8 min left": the Focus timer, a practice or a routine, which is what
 * is under way while no task runs. With `ends` under it where Resume, not Start, is what
 * would stop it.
 */
function clockLine(clock: TodayClock, open: boolean): { el: HTMLElement; set(): void } {
  const name = h('span', { class: 'cl-name', text: clock.look.name });
  const words = h('span', { class: 'cl-left', text: clock.look.words });
  const said = open ? undefined : spoken(clock.look.label);
  const shown = [h('span', { class: 'nowtag', text: T.now }), name, sep(), words];
  const el = open
    ? h(
        'button',
        {
          class: 'clockline',
          type: 'button',
          id: 'b-clockline',
          'data-geo': 'status',
          'aria-label': clock.look.label,
          onclick: clock.onOpen,
        },
        ...shown,
        icon('right', 20),
      )
    : h(
        'p',
        { class: 'clockline' },
        h('span', { class: 'cl-shown', 'aria-hidden': 'true' }, ...shown),
        said,
      );
  return {
    el,
    set() {
      const now = clock.current();
      if (!now) return;
      if (words.textContent !== now.words) words.textContent = now.words;
      if (said) {
        if (said.textContent !== now.label) said.textContent = now.label;
      } else if (el.getAttribute('aria-label') !== now.label) {
        el.setAttribute('aria-label', now.label);
      }
    },
  };
}

function lantern(
  view: PresentView,
  live: PresentLive,
  actions: TodayActions,
  clock: TodayClock | undefined,
): Built {
  const paused = view.kind === 'paused';
  const theBar = live.bar ? bar('today', live.bar) : null;
  theBar?.setAttribute('data-geo', 'bar');
  const minutes = minutesRow(live);
  const hasStep = view.steps.current !== undefined;

  const parts: (HTMLElement | null)[] = [
    nowLine(view),
    hasStep ? h('span', { class: 'ttl t-context', text: view.task.title }) : null,
    h('span', { class: 'step t-step', 'data-geo': 'step', text: view.step }),
    theBar,
    minutes.row,
    view.note
      ? h(
          'span',
          { class: 'note t-meta' },
          icon('note', 18),
          h('span', {}, h('b', { text: T.note }), '\u2002', view.note),
        )
      : null,
  ];
  // The block is one button; what it shows is read through its own label.
  const block = h(
    'button',
    {
      class: 'lit-block',
      type: 'button',
      id: 'b-lit',
      'data-focus-home': true,
      'aria-label': litLabel(live.spoken),
      'aria-describedby': HINT_IDS.opensFocus,
      onclick: actions.onFocus,
    },
    parts,
  );
  for (const child of block.children) child.setAttribute('aria-hidden', 'true');

  const wrapper = h(
    'div',
    { class: paused ? 'lantern paused' : 'lantern', 'data-geo': 'lit' },
    block,
  );
  if (paused) {
    // Set aside is centred on the minutes row: 34 above the block's foot when
    // the note is under it, 8 below when the minutes end the block.
    wrapper.style.setProperty('--aside-b', view.note ? '34px' : '-8px');
    wrapper.append(
      h('button', {
        class: 'pill ash p44 aside',
        type: 'button',
        id: 'b-aside',
        'data-geo': 'aside',
        'aria-label': say.setAside(view.task.title, view.position?.number),
        text: T.setAside,
        onclick: () => actions.onSetAside(view.task.id),
      }),
    );
  }

  // Paused under a clock that runs: what runs first, then what is lit. Text and
  // not a button, as the page has its five choices already.
  const line = clock && clockLine(clock, false);
  if (line && clock) {
    wrapper.prepend(
      h(
        'div',
        { class: 'overlit' },
        line.el,
        clock.ends === undefined
          ? null
          : h('p', { class: 'ends t-meta', id: 'b-ends', text: clock.ends }),
      ),
    );
  }

  return {
    nodes: [wrapper],
    patch(next) {
      line?.set();
      if (!next) return;
      if (theBar && next.bar) patchBar(theBar, 'today', next.bar);
      minutes.set(next);
      const label = litLabel(next.spoken);
      if (block.getAttribute('aria-label') !== label) block.setAttribute('aria-label', label);
    },
  };
}

// ---------------------------------------------------------------- nothing running

/**
 * The unlit lantern. What it is made of is fixed when it is built (see
 * idleKey); its words that follow the clock are moved in place by `set`.
 */
function idleBlock(
  idle: IdleView,
  actions: TodayActions,
  clock: TodayClock | undefined,
): { el: HTMLElement; set(idle: IdleView): void } {
  const when = h('span', { class: 'idle-when' });
  const whenSpoken = spoken('');
  // "Nothing running" is not so while another tool has something under way. Its line
  // stands there, and when a booked item starts joins that item's own label.
  const line = clock && clockLine(clock, true);
  const status = h(
    'p',
    { class: 'idle-status', 'data-geo': 'status' },
    h(
      'span',
      { 'aria-hidden': 'true' },
      h('b', { text: T.nothingRunning }),
      ...(idle.status === undefined ? [] : [' ', sep(), ' ', when]),
    ),
    whenSpoken,
  );
  const labelOf = (next: IdleView) =>
    line && next.when !== undefined
      ? next.blockLabel.replace(`${next.label}:`, `${next.label}, ${next.when}:`)
      : next.blockLabel;
  const meta = idle.meta === undefined ? null : h('span', { class: 'meta t-meta' });
  const block = h(
    'button',
    {
      class: 'idle-block',
      type: 'button',
      id: 'b-idle',
      'data-focus-home': true,
      'data-geo': 'idle-block',
      'data-half-anchor': idle.start ? undefined : true,
      'aria-label': labelOf(idle),
      onclick: () => actions.onOpenTask(idle.taskId),
    },
    idle.label === undefined
      ? null
      : h(
          'span',
          { class: 'label t-meta' },
          idle.label,
          ...(line && idle.when !== undefined ? [' ', sep(), ' ', when] : []),
        ),
    h('span', { class: 'sentence t-idle', text: idle.sentence }),
    idle.startsWith === undefined
      ? null
      : h('span', { class: 'after t-row' }, h('b', { text: T.startsWith }), ' ', idle.startsWith),
    meta,
    idle.under === undefined ? null : h('span', { class: 'under t-row', text: idle.under }),
  );
  for (const child of block.children) child.setAttribute('aria-hidden', 'true');

  const set = (next: IdleView) => {
    if (next.status !== undefined && when.textContent !== next.status) {
      when.textContent = next.status;
    }
    if (whenSpoken.textContent !== next.statusSpoken) whenSpoken.textContent = next.statusSpoken;
    if (meta && next.meta !== undefined && meta.dataset['words'] !== next.meta) {
      meta.dataset['words'] = next.meta;
      meta.replaceChildren(...dottedNodes(next.meta));
    }
    const label = labelOf(next);
    if (block.getAttribute('aria-label') !== label) block.setAttribute('aria-label', label);
    line?.set();
  };
  set(idle);

  const ends =
    idle.start && clock?.ends !== undefined
      ? h('p', {
          class: 'ends t-meta',
          id: 'b-ends',
          'data-half-anchor': true,
          text: clock.ends,
        })
      : null;
  const el = h(
    'div',
    { class: 'idle' },
    line?.el ?? status,
    block,
    idle.start
      ? h(
          'button',
          {
            class: 'pill white start',
            type: 'button',
            id: 'b-start',
            'data-geo': 'start',
            'data-half-anchor': ends ? undefined : true,
            'aria-describedby': ends ? 'b-ends' : undefined,
            onclick: () => actions.onStart(idle.taskId),
          },
          icon('play', 20),
          T.start,
        )
      : null,
    ends,
  );
  return { el, set };
}

// ---------------------------------------------------------------- nothing planned

/**
 * Today is empty and something was written down: the first three of it, each a tap
 * from today's list, which turns the page into that one and its Start.
 */
function written(
  { rows, more }: Extract<TodayView, { kind: 'written' }>,
  actions: TodayActions,
): HTMLElement {
  return h(
    'div',
    { class: 'written', 'data-geo': 'written', 'data-scroll-key': 'written' },
    h('h1', {
      class: 't-idle',
      'data-focus-home': true,
      tabindex: '-1',
      text: T.wroteDown,
    }),
    h(
      'div',
      { class: 'tlist', 'data-list': true },
      h('ul', {}, ...rows.map((row) => taskRow(row, { ...actions, onRow: actions.onOpenTask }))),
    ),
    more
      ? h('button', {
          class: 'pill ash p44',
          type: 'button',
          id: 'b-seeall',
          text: T.seeAll,
          onclick: actions.onSeeAll,
        })
      : null,
  );
}

function planned(
  { heading }: Extract<TodayView, { kind: 'planned' }>,
  actions: TodayActions,
): HTMLElement {
  return h(
    'div',
    { class: 'planned', 'data-geo': 'planned' },
    h('h1', {
      class: 't-idle',
      'data-geo': 'planned-heading',
      'data-focus-home': true,
      tabindex: '-1',
      text: heading,
    }),
    h('p', {
      class: 't-row',
      'data-geo': 'planned-line',
      text: T.writeFirst,
    }),
    h('button', {
      class: 'pill white pad',
      type: 'button',
      id: 'b-write',
      text: TOOLS.tasksWrite,
      onclick: actions.onCapture,
    }),
  );
}
