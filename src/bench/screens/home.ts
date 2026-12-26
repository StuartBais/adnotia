// Home, Tools and Learn (docs/decisions/ADR-058): what the app opens on, and the
// two lists beside it. Home asks what would help and opens the one tool for it;
// under that are the tools this person uses. Nothing here says whether a tool has
// been used, how long ago, or how well founded it is beside another.

import { HOME, LEARN, T, TOOLS } from '../../app/strings';
import { GROUPS, NEEDS, TOOLS as TOOL_IDS, type Need } from '../../app/tools';
import type { Page, ToolId } from '../../app/state';
import type { IconName } from '../icons';
import { TITLE, meButton, type Built } from '../frame';
import { h, icon, spoken } from '../ui';

export interface HomeActions {
  onMe: () => void;
  onNeed: (need: Need) => void;
  onOpen: (id: ToolId) => void;
  onPush: (page: Page) => void;
}

const NEED_ICON: Readonly<Record<Need, IconName>> = {
  start: 'timer',
  full: 'tasks',
  settle: 'mindfulness',
  forget: 'plans',
  sleep: 'sleep',
};

/**
 * What would help, then where to turn, then the tools this person uses. With tools on
 * Home the five are one line each, so that both are in sight at once (ADR-064).
 */
export function homeScreen(date: string, kept: readonly ToolId[], actions: HomeActions): Built {
  const settled = kept.length > 0;
  const need = (id: Need) =>
    h(
      'li',
      {},
      h(
        'button',
        { class: 'need', type: 'button', id: `n-${id}`, onclick: () => actions.onNeed(id) },
        icon(NEED_ICON[id], 24),
        h(
          'span',
          { class: 'rt' },
          h('span', { text: HOME.needs[id].say }),
          ...(settled ? [] : [spoken(','), ' ', h('small', { text: HOME.needs[id].line })]),
        ),
      ),
    );
  const card = (id: ToolId) =>
    h(
      'li',
      {},
      h(
        'button',
        { class: 'toolcard', type: 'button', id: `tl-${id}`, onclick: () => actions.onOpen(id) },
        icon(id, 24),
        h('span', { text: TOOLS.names[id] }),
      ),
    );
  return {
    nodes: [
      h(
        'header',
        { class: 'hdr' },
        h('p', { class: 'date t-meta', text: date }),
        meButton(actions.onMe),
      ),
      h(
        'div',
        { class: settled ? 'body home kept' : 'body home', 'data-scroll-key': 'home' },
        h('h1', { class: 'page-title t-idle', ...TITLE, text: HOME.question }),
        h('ul', { class: 'needs', 'data-list': true }, ...NEEDS.map(need)),
        h(
          'button',
          {
            class: 'helprow',
            type: 'button',
            id: 'm-crisis',
            onclick: () => actions.onPush({ kind: 'crisis' }),
          },
          icon('help', 24),
          h('span', { class: 'rt', text: T.crisis }),
          icon('right', 20),
        ),
        h(
          'div',
          { class: 'yours' },
          h('h2', { class: 't-control', id: 'h-yours', text: HOME.yours }),
          h('button', {
            class: 'textbtn',
            type: 'button',
            id: 'm-kept',
            'aria-label': HOME.changeSpoken,
            text: HOME.change,
            onclick: () => actions.onPush({ kind: 'kept' }),
          }),
        ),
        ...(settled
          ? [
              h(
                'ul',
                { class: 'toolcards', 'data-list': true, 'aria-labelledby': 'h-yours' },
                ...kept.map(card),
              ),
            ]
          : [
              h('p', { class: 't-meta soft', text: HOME.none }),
              // Nothing in the five is for somebody here about a child.
              h(
                'ul',
                { class: 'llist', 'data-list': true, 'aria-labelledby': 'h-yours' },
                row('tl-family', TOOLS.groups.child, HOME.childLine, () =>
                  actions.onOpen('family'),
                ),
              ),
            ]),
      ),
    ],
  };
}

// ---------------------------------------------------------------- the two lists

function row(
  id: string,
  name: string,
  line: string | undefined,
  onOpen: () => void,
  glyph?: IconName,
): HTMLElement {
  return h(
    'li',
    { class: 'row lrow', 'data-row': true },
    h(
      'button',
      { class: 'rowbtn', type: 'button', id, onclick: onOpen },
      glyph === undefined ? null : icon(glyph, 24),
      h(
        'span',
        { class: 'rt' },
        h('span', { text: name }),
        ...(line === undefined ? [] : [spoken(','), ' ', h('small', { text: line })]),
      ),
      icon('right', 20),
    ),
  );
}

const placeHeader = (name: string, onMe: () => void): HTMLElement =>
  h(
    'header',
    { class: 'hdr' },
    h('h1', { class: 'place-title t-place', ...TITLE, text: name }),
    meButton(onMe),
  );

export function toolsScreen(actions: { onMe: () => void; onOpen: (id: ToolId) => void }): Built {
  return {
    nodes: [
      placeHeader(T.tools, actions.onMe),
      h(
        'div',
        { class: 'body log tools', 'data-scroll-key': 'tools' },
        h('p', { class: 't-meta soft', text: TOOLS.free }),
        ...GROUPS.flatMap(({ id: group, tools }) => [
          h('h2', { class: 't-label soft', id: `g-${group}`, text: TOOLS.groups[group] }),
          h(
            'ul',
            { class: 'llist', 'data-list': true, 'aria-labelledby': `g-${group}` },
            ...tools.map((id) =>
              row(`tl-${id}`, TOOLS.names[id], TOOLS.lines[id], () => actions.onOpen(id), id),
            ),
          ),
        ]),
      ),
    ],
  };
}

export function learnScreen(actions: { onMe: () => void; onPush: (page: Page) => void }): Built {
  return {
    nodes: [
      placeHeader(LEARN.name, actions.onMe),
      h(
        'div',
        { class: 'body log tools', 'data-scroll-key': 'learn' },
        h('p', { class: 't-meta soft', text: LEARN.line }),
        h(
          'ul',
          { class: 'llist', 'data-list': true },
          ...(['words', 'notHere', 'assessing'] as const).map((kind) =>
            row(`m-${kind}`, LEARN[kind], LEARN[`${kind}Line`], () => actions.onPush({ kind })),
          ),
        ),
        h('h2', { class: 't-label soft', id: 'g-each', text: LEARN.each }),
        h(
          'ul',
          { class: 'llist', 'data-list': true, 'aria-labelledby': 'g-each' },
          ...TOOL_IDS.map((id) =>
            row(`ev-${id}`, TOOLS.names[id], undefined, () =>
              actions.onPush(
                id === 'family' ? { kind: 'familyRead', id: 'about' } : { kind: 'evidence', id },
              ),
            ),
          ),
        ),
      ),
    ],
  };
}
