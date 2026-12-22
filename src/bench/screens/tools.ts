// Tools (docs/decisions/ADR-057): what the person has chosen, one tap from open;
// what they have not added, each with how well founded it is; and the page that
// asks which they want, which is also the first thing the app shows. A tool is
// never called better or worse than another, and none is marked as unused.

import { LIBRARY, LOG, T, TOOLS } from '../../app/strings';
import { TIER_OF } from '../../app/tools';
import type { OpenTool, ToolId } from '../../app/state';
import { tierWording } from '../../kernel/library/tiers';
import { TITLE, backPill, meButton, type Built } from '../frame';
import { h, icon } from '../ui';

export const libraryTopic = (topic: string) => LIBRARY.find((item) => item.topic === topic);

/** A tool's line where it is still to be added. */
const offered = (id: ToolId): string =>
  id === 'medication' ? `${TOOLS.lines[id]}. ${TOOLS.medicationAsks}` : TOOLS.lines[id];

/** How sure we are, in the rubric's words, or that nobody has looked. */
const surely = (id: ToolId): string => {
  const tier = TIER_OF[id];
  return tier === undefined ? TOOLS.noTier : tierWording(tier, 'adult');
};

/** The same, its first word marked, with what it is worth yet under it. */
export function sureness(id: ToolId): HTMLElement[] {
  if (TIER_OF[id] === undefined) return [h('p', { class: 't-meta soft tier', text: TOOLS.noTier })];
  const [first = '', ...rest] = surely(id).split(' ');
  return [
    h('p', { class: 't-meta soft tier' }, h('b', { text: first }), ` ${rest.join(' ')}`),
    h('p', { class: 't-meta soft proposed', text: LOG.tierProposed }),
  ];
}

function row(
  id: string,
  name: string,
  lines: readonly string[],
  onOpen: () => void,
  glyph: 'right' | 'plus' = 'right',
): HTMLElement {
  return h(
    'li',
    { class: 'row lrow', 'data-row': true },
    h(
      'button',
      {
        class: 'rowbtn',
        type: 'button',
        id,
        'aria-label': [name, ...lines].join(', '),
        onclick: onOpen,
      },
      h(
        'span',
        { class: 'rt' },
        h('span', { text: name }),
        ...lines.map((text) => h('small', { text })),
      ),
      icon(glyph, 20),
    ),
  );
}

const list = (label: string | undefined, ...rows: Node[]): HTMLElement =>
  h('ul', { class: 'llist', 'data-list': true, 'aria-label': label }, ...rows);

export interface ToolsActions {
  onMe: () => void;
  onOpen: (id: ToolId) => void;
  onAdd: (id: ToolId) => void;
  onChoose: () => void;
  onTopic: (topic: string) => void;
}

export function toolsScreen(
  chosen: readonly ToolId[],
  left: readonly ToolId[],
  actions: ToolsActions,
): Built {
  return {
    nodes: [
      h(
        'header',
        { class: 'hdr' },
        h('h1', { class: 'place-title t-place', ...TITLE, text: T.tools }),
        meButton(actions.onMe),
      ),
      h(
        'div',
        { class: 'body log tools', 'data-scroll-key': 'tools' },
        chosen.length === 0 ? h('p', { class: 'none', text: TOOLS.none }) : null,
        list(
          TOOLS.yours,
          ...chosen.map((id) =>
            row(`tl-${id}`, TOOLS.names[id], [TOOLS.lines[id]], () => actions.onOpen(id)),
          ),
          row('tl-choose', TOOLS.change, [], actions.onChoose),
        ),
        ...(left.length === 0
          ? []
          : [
              h('h2', { class: 't-label soft', id: 'tl-more', text: TOOLS.more }),
              list(
                TOOLS.more,
                ...left.map((id) =>
                  row(
                    `tl-${id}`,
                    TOOLS.names[id],
                    [offered(id), surely(id)],
                    () => actions.onAdd(id),
                    'plus',
                  ),
                ),
              ),
            ]),
        h('p', { class: 't-meta soft coming', text: TOOLS.coming }),
        list(
          undefined,
          ...LIBRARY.map((item) =>
            row(`lib-${item.topic}`, item.name, [item.line], () => actions.onTopic(item.topic)),
          ),
        ),
      ),
    ],
  };
}

// ---------------------------------------------------------------- what a tool is

/** What a tool is and how sure we are, before it is added. */
export function toolScreen(
  id: OpenTool,
  back: string,
  actions: { onBack: () => void; onMe: () => void; onAdd: () => void },
): Built {
  return {
    nodes: [
      h(
        'header',
        { class: 'hdr' },
        backPill(back, actions.onBack),
        h('span', { class: 'grow' }),
        meButton(actions.onMe),
      ),
      h(
        'div',
        { class: 'body page log', 'data-scroll-key': `tool-${id}` },
        h('h1', { class: 'page-title t-idle', ...TITLE, text: TOOLS.names[id] }),
        h('p', { class: 't-meta soft', text: `${TOOLS.lines[id]}.` }),
        ...sureness(id),
        h(
          'div',
          { class: 'yesno' },
          h('button', {
            class: 'pill white add',
            type: 'button',
            id: 'tl-add',
            text: TOOLS.add(TOOLS.names[id]),
            onclick: actions.onAdd,
          }),
        ),
      ),
    ],
  };
}

// ---------------------------------------------------------------- which are here

export interface ChooseActions {
  onMe: () => void;
  onToggle: (id: ToolId) => void;
  /** The first open's way on. On the page from Tools there is a back pill instead. */
  onDone?: () => void;
  onBack: () => void;
}

/**
 * Every tool, pressed or not. As the first open's question the picks are held
 * until Done; from Tools each is taken as it is made.
 */
export function chooseScreen(
  tools: readonly ToolId[],
  back: string,
  picked: () => readonly ToolId[],
  actions: ChooseActions,
): Built {
  const buttons = tools.map((id) => {
    const button = h(
      'button',
      {
        class: 'pick',
        type: 'button',
        id: `ch-${id}`,
        'aria-labelledby': `ch-${id}-n`,
        'aria-describedby': `ch-${id}-d`,
        onclick: () => actions.onToggle(id),
      },
      h('span', { class: 'tickbox', 'aria-hidden': 'true' }, icon('check-s', 16)),
      h(
        'span',
        { class: 'rt' },
        h('span', { id: `ch-${id}-n`, text: TOOLS.names[id] }),
        h(
          'span',
          { class: 'pickline', id: `ch-${id}-d` },
          h('small', { text: `${offered(id)}.` }),
          ' ',
          h('small', { text: surely(id) }),
        ),
      ),
    );
    return { id, button };
  });
  const done = actions.onDone
    ? h('button', {
        class: 'pill white pad',
        type: 'button',
        id: 'ch-done',
        onclick: actions.onDone,
      })
    : null;
  const show = (): void => {
    const now = picked();
    for (const { id, button } of buttons) {
      button.setAttribute('aria-pressed', String(now.includes(id)));
    }
    if (done) done.textContent = now.length === 0 ? TOOLS.skip : TOOLS.done;
  };
  show();
  return {
    nodes: [
      h(
        'header',
        { class: 'hdr' },
        actions.onDone ? null : backPill(back, actions.onBack),
        h('span', { class: 'grow' }),
        meButton(actions.onMe),
      ),
      h(
        'div',
        { class: 'body page log choose', 'data-scroll-key': 'choose' },
        h('h1', { class: 'page-title t-idle', ...TITLE, text: TOOLS.question }),
        h('p', { class: 't-meta soft', text: actions.onDone ? TOOLS.help : TOOLS.changeHelp }),
        h(
          'ul',
          { class: 'picks', 'data-list': true },
          ...buttons.map(({ button }) => h('li', {}, button)),
        ),
        h('p', { class: 't-meta soft', text: LOG.tierProposed }),
      ),
      ...(done ? [h('div', { class: 'choose-foot' }, done)] : []),
    ],
    patch: show,
  };
}

/** A page about evidence: its name under a back pill, and that it is not here yet. */
export function topicScreen(
  name: string,
  back: string,
  actions: { onBack: () => void; onMe: () => void },
): Built {
  return {
    nodes: [
      h(
        'header',
        { class: 'hdr' },
        backPill(back, actions.onBack),
        h('span', { class: 'grow' }),
        meButton(actions.onMe),
      ),
      h(
        'div',
        { class: 'body page', 'data-scroll-key': 'library-topic' },
        h('h1', {
          class: 'ptitle t-idle',
          id: 'p-title',
          tabindex: '-1',
          'data-focus-home': true,
          'data-geo': 'p-title',
          text: name,
        }),
        h('p', { class: 'sentence t-meta', text: T.notInPrototype }),
      ),
    ],
  };
}
