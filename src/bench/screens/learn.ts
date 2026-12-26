// Learn's own pages (design/lantern/app/library.md 4.3 to 4.5, ADR-058): what the
// words mean, what is not here and why, what seeking an assessment involves, and
// what the evidence says about each tool. All of it is the first build's text.

import type { LearnPage, ToolId } from '../../app/state';
import { LEARN, TOOLS } from '../../app/strings';
import {
  PLANS_ENTRY,
  ROUTINES_ENTRY,
  TASKS_ENTRY,
  TIMER_ENTRY,
  type ToolEntry,
} from '../../app/tool-library';
import { EVIDENCE } from '../../app/tool-words';
import { EXCLUSIONS } from '../../kernel/library/exclusions';
import { LIBRARY_STRINGS as L } from '../../kernel/library/page';
import { tierWording } from '../../kernel/library/tiers';
import { SCREENER_STRINGS } from '../../kernel/screeners/strings';
import { library as exercise } from '../../modules/exercise/library';
import { library as medication } from '../../modules/medication/library';
import { library as mindfulness } from '../../modules/mindfulness/library';
import { library as preparation } from '../../modules/preparation/library';
import { library as sleep } from '../../modules/sleep/library';
import type { Built } from '../frame';
import { h } from '../ui';
import type { DayKit, LogDeps } from './daykit';
import { aboutPage, reference } from './tool-about';

const ENTRIES: Readonly<Record<Exclude<ToolId, 'family'>, ToolEntry>> = {
  timer: TIMER_ENTRY,
  tasks: TASKS_ENTRY,
  routines: ROUTINES_ENTRY,
  plans: PLANS_ENTRY,
  mindfulness,
  exercise,
  sleep,
  medication,
  preparation,
};

/** The page about a child's medication, which has no parts and claims nothing. */
export const CHILD = 'child-medication';

export function learnBook(deps: LogDeps, kit: DayKit) {
  const { header, titleOf, pageOf, row } = kit;
  const helper = (text: string) => h('p', { class: 't-meta soft', text });

  function wordsPage(): Built {
    const phrases = [...(['A', 'B', 'C'] as const).map((tier) => tierWording(tier, 'adult'))];
    return pageOf(
      'learn-words',
      header(deps.from()),
      titleOf(LEARN.words),
      helper(EVIDENCE.words),
      h(
        'ul',
        { class: 'phrases' },
        ...[...phrases, EVIDENCE.widelyUsed].map((text) => {
          const [first = '', ...rest] = text.split('. ');
          return h('li', {}, h('b', { text: `${first}.` }), ` ${rest.join('. ')}`);
        }),
      ),
      helper(EVIDENCE.widelyUsedNone),
      helper(EVIDENCE.notice),
    );
  }

  function notHerePage(): Built {
    return pageOf(
      'learn-not',
      header(deps.from()),
      titleOf(LEARN.notHere),
      helper(EVIDENCE.notHere),
      h(
        'ul',
        { class: 'llist', 'data-list': true },
        ...EXCLUSIONS.map((item) =>
          row(`x-${item.id}`, item.title, undefined, () =>
            deps.onPush({ kind: 'excluded', id: item.id }),
          ),
        ),
        row(`x-${CHILD}`, EVIDENCE.childTitle, undefined, () =>
          deps.onPush({ kind: 'excluded', id: CHILD }),
        ),
      ),
    );
  }

  function excludedPage(id: string): Built {
    if (id === CHILD) {
      return pageOf(
        'learn-excluded',
        header(deps.from()),
        titleOf(EVIDENCE.childTitle),
        h('div', { class: 'prose entry' }, h('p', { class: 'reading', text: EVIDENCE.child })),
      );
    }
    const item = EXCLUSIONS.find((held) => held.id === id);
    if (!item) return notHerePage();
    const part = (heading: string, text: string) => [
      h('h2', { text: heading }),
      h('p', { class: 'reading', text }),
    ];
    return pageOf(
      'learn-excluded',
      header(deps.from()),
      titleOf(item.title),
      h(
        'div',
        { class: 'prose entry' },
        ...part(L.whatItIs, item.whatItIs),
        ...part(L.evidence, item.why),
        ...part(L.whatWouldChangeIt, item.whatWouldChangeIt),
        h('h2', { text: L.references }),
        ...(item.citations.length === 0
          ? [h('p', { class: 't-meta', text: L.noCitations })]
          : [
              h('ul', { class: 'refs' }, ...item.citations.map(reference)),
              h('p', { class: 't-meta', text: L.unverified }),
            ]),
      ),
    );
  }

  function assessingPage(): Built {
    const S = SCREENER_STRINGS;
    return pageOf(
      'learn-assessing',
      header(deps.from()),
      titleOf(S.title),
      h(
        'div',
        { class: 'prose entry' },
        h('h2', { text: S.nextTitle }),
        h('ul', { class: 'kitsteps dots' }, ...S.next.map((text) => h('li', { text }))),
        h('h2', { text: S.unavailableTitle }),
        h('p', { class: 'reading', text: S.unavailable }),
      ),
      h(
        'ul',
        { class: 'llist', 'data-list': true },
        row('tl-preparation', TOOLS.names.preparation, TOOLS.lines.preparation, () =>
          deps.onPush({ kind: 'preparation' }),
        ),
      ),
    );
  }

  return {
    page(page: LearnPage): Built {
      switch (page.kind) {
        case 'words':
          return wordsPage();
        case 'notHere':
          return notHerePage();
        case 'excluded':
          return excludedPage(page.id);
        case 'assessing':
          return assessingPage();
        case 'evidence':
          return aboutPage(
            kit,
            `evidence-${page.id}`,
            TOOLS.names[page.id],
            deps.from(),
            ENTRIES[page.id],
          );
      }
    },
  };
}
