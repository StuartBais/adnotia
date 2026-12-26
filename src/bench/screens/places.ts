// Me and the pages pushed under it (design/lantern/SPEC.md section 12). Me
// holds "If things are bad right now", two taps from anywhere, Settings, and
// About this prototype, where the scenario buttons are.

import { CRISIS_LINK } from '../../app/strings';
import {
  CRISIS_LINES,
  CRISIS_REVIEWED,
  CRISIS_STRINGS,
  FAMILY_CRISIS_LINES,
  FAMILY_CRISIS_STRINGS as FAMILY,
  type CrisisLine,
} from '../../kernel/shell/crisis-words';
import {
  isFamilyPage,
  isMedicationPage,
  isSleepPage,
  type FamilyPage,
  type Page,
  type Tab,
} from '../../app/state';
import type { Children } from '../../app/held';
import { FAMILY_NAMES, HOME, KEEP, LEARN, LOG_NAMES, T, TOOLS, UNSAVED } from '../../app/strings';
import { TITLE, backPill, meButton, type Built } from '../frame';
import { h, icon, spoken } from '../ui';

export interface PlaceActions {
  onMe: () => void;
  onBack: () => void;
  onPush: (page: Page) => void;
  /** Puts Me's line about backups away for a fortnight. */
  onNotNow: () => void;
  /** Tries to save again. */
  onAgain: () => void;
}

/** The tabs, by the name a back pill gives them. */
export const PLACE: Readonly<Record<Tab, string>> = {
  home: HOME.name,
  tools: T.tools,
  learn: LEARN.name,
};

/** A child's own page is called what the child is, and a routine's what the parent called it. */
function familyName(page: FamilyPage, children?: Children): string | undefined {
  switch (page.kind) {
    case 'family':
      return TOOLS.names.family;
    case 'familyNew':
      return FAMILY_NAMES.newChild;
    case 'familyChild':
      return children?.[page.id]?.nickname;
    case 'familyNotes':
    case 'familyNote':
      return FAMILY_NAMES.notes;
    case 'familySheet':
      return FAMILY_NAMES.sheet;
    case 'familyRoutines':
    case 'familyNewRoutine':
      return FAMILY_NAMES.routines;
    case 'familyRoutine':
      return children?.[page.id]?.routines?.routines.find(({ id }) => id === page.of)?.title;
    case 'familySchedule':
      return FAMILY_NAMES.schedule;
    case 'familyPair':
      return FAMILY_NAMES.pair;
    case 'familyChart':
      return FAMILY_NAMES.chart;
    case 'familyRead':
      if (page.id === 'before') return FAMILY_NAMES.before;
      return page.id === 'about' ? FAMILY_NAMES.about : undefined;
  }
}

/** What a back pill calls a page: its tool's name, or its own. Undefined for one named by the person. */
export function pageName(page: Page, children?: Children): string | undefined {
  if (isFamilyPage(page)) return familyName(page, children);
  if (page.kind === 'sleepRecords') return LOG_NAMES.nights;
  if (page.kind === 'logRecords') return LOG_NAMES.records;
  if (page.kind === 'logSheet') return LOG_NAMES.sheet;
  if (isSleepPage(page)) return TOOLS.names.sleep;
  if (isMedicationPage(page)) return TOOLS.names.medication;
  switch (page.kind) {
    case 'day':
      return T.today;
    case 'lists':
      return T.tasks;
    case 'me':
      return T.me;
    case 'settings':
      return T.settings;
    case 'about':
      return T.about;
    case 'passcode':
    case 'locks':
    case 'backups':
    case 'display':
    case 'data':
      return KEEP[page.kind];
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

/**
 * The header of a page under Me: "Back", spoken "Back to Me", and Me as current. A page
 * that is opened from elsewhere too says where from, and Me is current only under Me.
 */
export function pageHeader(
  back: string,
  actions: Pick<PlaceActions, 'onBack' | 'onMe'>,
  shown: string = T.back,
  underMe = true,
): HTMLElement {
  return h(
    'header',
    { class: 'hdr' },
    backPill(back, actions.onBack, shown),
    h('span', { class: 'grow' }),
    meButton(actions.onMe, 'b-me', underMe),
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
 * pill is, drawn at the right as on every screen (answer 72). Its back pill names
 * what it was opened over, `from`, and its title is a page's, under it. Its first row
 * is the crisis page, so help is two taps from any screen; then Settings,
 * and About this prototype. Medication is with the other tools (ADR-057), and so
 * is Family (ADR-061). `line` is the one about backups, on the day it is due (answer 135).
 */
export function meScreen(
  from: string,
  actions: PlaceActions,
  line?: string,
  why: 'backup' | 'unsaved' | 'never' = 'backup',
): Built {
  return {
    nodes: [
      // Me is the current place here, and no tab is (answer 72; SPEC 9.10).
      pageHeader(from, actions, from),
      h(
        'div',
        { class: 'body', 'data-scroll-key': 'me' },
        h('h1', { class: 'page-title t-idle', ...TITLE, text: T.me }),
        h(
          'ul',
          { class: 'menu', 'data-list': true },
          row(T.crisis, () => actions.onPush({ kind: 'crisis' }), 'm-crisis'),
          row(T.settings, () => actions.onPush({ kind: 'settings' }), 'm-settings'),
          row(T.about, () => actions.onPush({ kind: 'about' }), 'm-about'),
        ),
        line === undefined
          ? null
          : h(
              'div',
              { class: 'keepnote' },
              h('p', { class: 't-meta', text: line }),
              h('button', {
                class: 'pill ash p44',
                type: 'button',
                id: 'm-backup',
                text: KEEP.save,
                onclick: () => actions.onPush({ kind: 'backups' }),
              }),
              why === 'never'
                ? null
                : h('button', {
                    class: 'textbtn',
                    type: 'button',
                    id: 'm-notnow',
                    text: why === 'unsaved' ? UNSAVED.again : KEEP.notNow,
                    onclick: why === 'unsaved' ? actions.onAgain : actions.onNotNow,
                  }),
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
export function crisisScreen(
  from: string,
  actions: PlaceActions,
  withChild: boolean,
  underMe: boolean,
): Built {
  return {
    nodes: [
      pageHeader(from, actions, from === T.me ? T.back : from, underMe),
      crisisBody(withChild),
    ],
  };
}

/**
 * One line. Where it has a number the whole row rings it, so that a thumb that shakes
 * lands on it wherever it comes down, and the row's name is everything it shows.
 */
function crisisLine({ where, who, contact, dial, note }: CrisisLine): HTMLElement {
  const words = [
    h('span', { class: 'dial-at', text: where }),
    spoken(','),
    ' ',
    h('span', { class: 'dial-who', text: who }),
    spoken(','),
    ' ',
    h('b', { text: contact }),
    ...(note === undefined
      ? []
      : [spoken('.'), ' ', h('span', { class: 'dial-note', text: note })]),
  ];
  return h(
    'li',
    { class: 'line' },
    dial === undefined
      ? h('p', { class: 'dial' }, ...words)
      : h('a', { class: 'dial', href: `tel:${dial}` }, ...words),
  );
}

/** The dial links are one list, so they count as one choice (SPEC 3). */
const crisisLines = (title: string, sub: string, lines: readonly CrisisLine[]): HTMLElement[] => [
  h('h2', { class: 't-label', text: title }),
  h('p', { class: 't-meta', text: sub }),
  h('ul', { class: 'lines', 'data-list': true }, ...lines.map(crisisLine)),
];

/** What a parent may need, once a child has been added (answer 111). */
const FAMILY_LINES = [
  ['parent', FAMILY.parentTitle, FAMILY.parentSub],
  ['worried', FAMILY.worriedTitle, FAMILY.worriedSub],
  ['child', FAMILY.childTitle, FAMILY.childSub],
] as const;

/**
 * The page itself, which the lock shows as well: it holds nothing of the person's. The
 * lock never says there is a child, so there only the general lines are shown.
 */
export function crisisBody(withChild = false): HTMLElement {
  return h(
    'div',
    { class: 'body', 'data-scroll-key': 'crisis' },
    h('h1', { class: 'page-title t-idle', ...TITLE, text: CRISIS_STRINGS.title }),
    h(
      'div',
      { class: 'prose' },
      h('p', { class: 'lead', text: CRISIS_STRINGS.emergency }),
      h('p', { class: 'reading', text: CRISIS_STRINGS.emergencyNote }),
      ...crisisLines(CRISIS_STRINGS.linesTitle, CRISIS_STRINGS.linesSub, CRISIS_LINES),
      ...(withChild
        ? FAMILY_LINES.flatMap(([group, title, sub]) =>
            crisisLines(
              title,
              sub,
              FAMILY_CRISIS_LINES.filter((line) => line.group === group),
            ),
          )
        : []),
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
      withChild ? h('p', { class: 't-meta', text: FAMILY.neverReads }) : null,
      h('p', { class: 't-meta', text: CRISIS_STRINGS.reviewed(CRISIS_REVIEWED) }),
      h('p', { class: 't-meta', text: CRISIS_STRINGS.unchecked }),
    ),
  );
}
