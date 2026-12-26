// Two pages one step in from Home and Tools: how Tasks goes, before it is first used,
// and which tools are on Home. They come with the other tools' code (logs.ts), as
// neither is wanted while the app opens.

import { HOME, LOG_NAMES, TOOLS } from '../../app/strings';
import { TIER_OF, TOOLS as TOOL_IDS } from '../../app/tools';
import type { ToolId } from '../../app/state';
import { tierWording } from '../../kernel/library/tiers';
import { TITLE, backPill, meButton, type Built } from '../frame';
import { h, icon } from '../ui';
import './first.css';

// ---------------------------------------------------------------- how sure we are

/** A tool's tier in the rubric's words, or that nobody has looked, before it is used. */
function sureness(id: Exclude<ToolId, 'family'>): HTMLElement[] {
  const tier = TIER_OF[id];
  if (tier === undefined) return [h('p', { class: 't-meta soft tier', text: TOOLS.noTier })];
  const [first = '', ...rest] = tierWording(tier, 'adult').split(' ');
  return [
    h('p', { class: 't-meta soft tier' }, h('b', { text: first }), ` ${rest.join(' ')}`),
    h('p', { class: 't-meta soft proposed', text: LOG_NAMES.tierProposed }),
  ];
}

/** How Tasks goes, before it is first used: its own page has no room to say it. */
export function aboutTasks(
  back: string,
  actions: { onBack: () => void; onMe: () => void; onUse: (writing: boolean) => void },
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
        { class: 'body page log', 'data-scroll-key': 'about-tasks' },
        h('h1', { class: 'page-title t-idle', ...TITLE, text: TOOLS.names.tasks }),
        h('p', { class: 't-meta soft', text: `${TOOLS.lines.tasks}.` }),
        h('ol', { class: 'how' }, ...TOOLS.tasksHow.map((text) => h('li', { text }))),
        h(
          'div',
          { class: 'yesno' },
          h('button', {
            class: 'pill white add',
            type: 'button',
            id: 'tl-use',
            text: TOOLS.tasksWrite,
            onclick: () => actions.onUse(true),
          }),
          h('button', {
            class: 'textbtn',
            type: 'button',
            id: 'tl-look',
            text: TOOLS.tasksOpen,
            onclick: () => actions.onUse(false),
          }),
        ),
        ...sureness('tasks'),
      ),
    ],
  };
}

// ---------------------------------------------------------------- what is on Home

/** Every tool, pressed where it is on Home. Each is taken as it is made. */
export function keptScreen(
  back: string,
  kept: () => readonly ToolId[],
  actions: { onBack: () => void; onMe: () => void; onToggle: (id: ToolId) => void },
): Built {
  const buttons = TOOL_IDS.map((id) => ({
    id,
    button: h(
      'button',
      { class: 'pick', type: 'button', id: `ch-${id}`, onclick: () => actions.onToggle(id) },
      h('span', { class: 'tickbox', 'aria-hidden': 'true' }, icon('check-s', 16)),
      h('span', { class: 'rt', text: TOOLS.names[id] }),
    ),
  }));
  const show = (): void => {
    const now = kept();
    for (const { id, button } of buttons) {
      button.setAttribute('aria-pressed', String(now.includes(id)));
    }
  };
  show();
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
        { class: 'body page log', 'data-scroll-key': 'kept' },
        h('h1', { class: 'page-title t-idle', ...TITLE, text: HOME.kept }),
        h('p', { class: 't-meta soft', text: HOME.keptHelp }),
        h(
          'ul',
          { class: 'picks', 'data-list': true },
          ...buttons.map(({ button }) => h('li', {}, button)),
        ),
      ),
    ],
    patch: show,
  };
}
