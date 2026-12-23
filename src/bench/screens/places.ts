// Me and the pages pushed under it (design/lantern/SPEC.md section 12). Me
// holds "If things are bad right now", two taps from anywhere, Settings, and
// About this prototype, where the scenario buttons are.

import { CRISIS_LINK } from '../../app/strings';
import { ABOUT } from '../words';
import { CRISIS_LINES, CRISIS_REVIEWED, CRISIS_STRINGS } from '../../kernel/shell/crisis';
import { SCENARIOS, type ScenarioId } from '../example';
import { isMedicationPage, isSleepPage, type Page, type Tab } from '../../app/state';
import { HOME, LEARN, LOG, SLEEP, T, TOOLS } from '../../app/strings';
import { TITLE, backPill, meButton, type Built } from '../frame';
import { h, icon } from '../ui';

export interface PlaceActions {
  onMe: () => void;
  onBack: () => void;
  onPush: (page: Page) => void;
  onScenario: (id: ScenarioId) => void;
  onDeleteAll: () => void;
}

/** The tabs, by the name a back pill gives them. */
export const PLACE: Readonly<Record<Tab, string>> = {
  home: HOME.name,
  tools: T.tools,
  learn: LEARN.name,
};

/** What a back pill calls a page: its tool's name, or its own. Undefined for one named by the person. */
export function pageName(page: Page): string | undefined {
  if (page.kind === 'sleepRecords') return SLEEP.records;
  if (page.kind === 'logRecords') return LOG.records;
  if (page.kind === 'logSheet') return LOG.sheet;
  if (isSleepPage(page)) return TOOLS.names.sleep;
  if (isMedicationPage(page)) return TOOLS.names.medication;
  switch (page.kind) {
    case 'day':
      return T.today;
    case 'lists':
      return T.tasks;
    case 'me':
      return T.me;
    case 'kept':
      return HOME.kept;
    case 'practice':
      return TOOLS.names.mindfulness;
    case 'childhood':
    case 'prepSheet':
      return TOOLS.names.preparation;
    case 'routine':
    case 'newRoutine':
      return TOOLS.names.routines;
    case 'words':
    case 'notHere':
    case 'assessing':
      return LEARN[page.kind];
    case 'tasks':
    case 'timer':
    case 'plans':
    case 'mindfulness':
    case 'exercise':
    case 'preparation':
    case 'routines':
      return TOOLS.names[page.kind];
    default:
      return undefined;
  }
}

/** The header of a page one level under Me: "Back", spoken "Back to Me", and Me as current. */
function pageHeader(back: string, actions: PlaceActions, withMe = true): HTMLElement {
  return h(
    'header',
    { class: 'hdr' },
    backPill(back, actions.onBack, T.back),
    h('span', { class: 'grow' }),
    withMe ? meButton(actions.onMe, 'b-me', true) : null,
  );
}

function row(text: string, onOpen: () => void, id: string): HTMLElement {
  return h(
    'li',
    { class: 'row', 'data-row': true },
    h(
      'button',
      { class: 'rowbtn', type: 'button', id, onclick: onOpen },
      h('span', { text }),
      icon('right', 20),
    ),
  );
}

/**
 * Me: a place, pushed over the current tab. No tab is current on it; its own
 * pill is, drawn at the right as on every screen (answer 72). Its first row
 * is the crisis page, so help is two taps from any screen; then Settings,
 * and About this prototype. Medication is with the other tools (ADR-057).
 * Family, which SPEC 12 puts here too, is left out of the prototype, and About
 * says so.
 */
export function meScreen(actions: PlaceActions): Built {
  return {
    nodes: [
      h(
        'header',
        { class: 'hdr' },
        h('h1', { class: 'place-title t-place', ...TITLE, text: T.me }),
        // Me is the current place here, and no tab is (answer 72; SPEC 9.10).
        meButton(actions.onMe, 'b-me', true),
      ),
      h(
        'div',
        { class: 'body', 'data-scroll-key': 'me' },
        h(
          'ul',
          { class: 'menu', 'data-list': true },
          row(T.crisis, () => actions.onPush({ kind: 'crisis' }), 'm-crisis'),
          row(T.settings, () => actions.onPush({ kind: 'settings' }), 'm-settings'),
          row(T.about, () => actions.onPush({ kind: 'about' }), 'm-about'),
        ),
      ),
    ],
  };
}

/**
 * "If things are bad right now", in the Lantern style. The same lines and
 * words as the app's page, which still wait on a person to confirm them, in
 * the order answers 15 and 108 set: the emergency sentence, its note, the
 * lines, "Somewhere else, or none of these fit" with its link, and then
 * "Adnotia cannot help in a crisis", every word unchanged. A person in danger
 * meets a number before a disclaimer. The note with the emergency numbers
 * and the disclaimer are set as strongly as anything on the page. The link
 * takes the person to another site when they tap it; the prototype itself
 * still fetches nothing. No capsule and no timer of any kind; capture stays.
 */
export function crisisScreen(actions: PlaceActions): Built {
  return {
    nodes: [
      pageHeader(T.me, actions),
      h(
        'div',
        { class: 'body', 'data-scroll-key': 'crisis' },
        h('h1', { class: 'page-title t-idle', ...TITLE, text: CRISIS_STRINGS.title }),
        h(
          'div',
          { class: 'prose' },
          h('p', { class: 'lead', text: CRISIS_STRINGS.emergency }),
          h('p', { class: 'reading', text: CRISIS_STRINGS.emergencyNote }),
          h('h2', { class: 't-label', text: CRISIS_STRINGS.linesTitle }),
          h('p', { class: 't-meta', text: CRISIS_STRINGS.linesSub }),
          // The dial links are one list, so they count as one choice (SPEC 3).
          h(
            'ul',
            { class: 'lines', 'data-list': true },
            ...CRISIS_LINES.map((line) =>
              h(
                'li',
                { class: 'line t-meta' },
                h('p', { class: 't-label', text: line.where }),
                h(
                  'p',
                  {},
                  `${line.who} · `,
                  line.dial === undefined
                    ? h('b', { text: line.contact })
                    : h('a', { href: `tel:${line.dial}` }, h('b', { text: line.contact })),
                ),
                line.note === undefined ? null : h('p', { text: line.note }),
              ),
            ),
          ),
          h('h2', { class: 't-label', text: CRISIS_STRINGS.elsewhere }),
          h('p', { class: 't-meta', text: CRISIS_STRINGS.elsewhereBody }),
          h(
            'p',
            { class: 'out' },
            h('a', {
              class: 'pill ash p44',
              id: 'm-elsewhere',
              href: CRISIS_LINK.href,
              rel: 'noreferrer noopener',
              target: '_blank',
              text: CRISIS_LINK.text,
            }),
          ),
          h('p', { class: 'reading cannot', text: CRISIS_STRINGS.cannotHelp }),
          h('p', { class: 't-meta', text: CRISIS_STRINGS.reviewed(CRISIS_REVIEWED) }),
          h('p', { class: 't-meta', text: CRISIS_STRINGS.unchecked }),
        ),
      ),
    ],
  };
}

/**
 * About this prototype (plan section 11): what it is, where its data is, how
 * to put it on the home screen, what to try on the phone, what is left out,
 * the face and its licence, and, under "Prototype", the scenario buttons.
 */
export function aboutScreen(actions: PlaceActions, keepsNothing = false): Built {
  return {
    nodes: [
      pageHeader(T.me, actions),
      h(
        'div',
        { class: 'body', 'data-scroll-key': 'about' },
        h('h1', { class: 'page-title t-idle', ...TITLE, text: T.about }),
        h(
          'div',
          { class: 'prose' },
          h('p', { class: 'lead', text: ABOUT.what }),
          h('p', { class: 't-meta', text: keepsNothing ? ABOUT.keepsNothing : ABOUT.data }),
          h('h2', { class: 't-label', text: ABOUT.homeTitle }),
          h('p', { class: 't-meta', text: ABOUT.home }),
          h('p', { class: 't-meta', text: ABOUT.statusBar }),
          h('h2', { class: 't-label', text: ABOUT.tryTitle }),
          h('p', { class: 't-meta', text: ABOUT.tryNote }),
          ...ABOUT.tries.flatMap((group) => [
            h('h3', { class: 't-meta', text: group.title }),
            h(
              'ul',
              { class: 'tries' },
              ...group.items.map((text) => h('li', { class: 't-meta', text })),
            ),
          ]),
          h('h2', { class: 't-label', text: ABOUT.leftOutTitle }),
          h('p', { class: 't-meta', text: ABOUT.leftOut }),
          h('p', { class: 't-meta', text: ABOUT.zoom }),
          h('p', { class: 't-meta', text: ABOUT.limits }),
          h('p', { class: 't-meta', text: ABOUT.font }),
          h('h2', { class: 't-label', text: ABOUT.firstTitle }),
          h('p', { class: 't-meta', text: ABOUT.first }),
          h(
            'p',
            { class: 'out' },
            h('a', {
              class: 'pill ash p44',
              id: 'm-first',
              href: '/app/',
              text: ABOUT.firstAction,
            }),
          ),
          h('h2', { class: 't-label', text: ABOUT.prototype }),
          h(
            'div',
            { class: 'scenarios' },
            // One list of like buttons, which SPEC 3 counts as one choice.
            h(
              'ul',
              { 'data-list': true },
              ...SCENARIOS.map((scenario) =>
                h(
                  'li',
                  {},
                  h('button', {
                    class: 'pill ash p44',
                    type: 'button',
                    text: scenario.label,
                    onclick: () => actions.onScenario(scenario.id),
                  }),
                ),
              ),
            ),
            h('button', {
              class: 'textbtn',
              type: 'button',
              text: ABOUT.deleteAll,
              onclick: actions.onDeleteAll,
            }),
          ),
        ),
      ),
    ],
  };
}
