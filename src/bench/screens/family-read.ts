// What there is to read in Family (design/lantern/app/family.md, phones 14a, 14 and 21
// to 23). The words are the first build's, under plainer names. They are the same page for every child:
// nothing here reads a child's age or anything written about them, and the parent picks.

import { FAMILY as F } from '../../app/family-words';
import { LOG } from '../../app/log-words';
import { EVIDENCE } from '../../app/tool-words';
import {
  ASSESSMENT_EVIDENCE,
  ASSESSMENT_STRINGS as INVOLVES,
  THIRTEEN_PLUS_EVIDENCE,
  THIRTEEN_PLUS_STRINGS as OLDER,
  UNDER_SIX_EVIDENCE,
  UNDER_SIX_STRINGS as YOUNGER,
  type GuidanceEvidence,
} from '../../kernel/family/guidance';
import { SCHOOL_EVIDENCE, SCHOOL_STRINGS as SCHOOL } from '../../kernel/family/school';
import { LIBRARY_STRINGS as L } from '../../kernel/library/page';
import { tierWording } from '../../kernel/library/tiers';
import { SCREENER_STRINGS as FORMS } from '../../kernel/screeners/strings';
import { library as notesEntry } from '../../modules/family-observations/library';
import { strings as notes } from '../../modules/family-observations/strings';
import { library as handedEntry } from '../../modules/child-tools/library';
import { strings as handed } from '../../modules/child-tools/strings';
import { library as routinesEntry } from '../../modules/family-routines/library';
import {
  PRAISE_STRINGS as PRAISE,
  strings as routines,
} from '../../modules/family-routines/strings';
import type { Built } from '../frame';
import { h } from '../ui';
import { sureLines, tierLines, type DayKit, type LogDeps } from './daykit';
import { CHILD } from './learn';
import { aboutPage, reference } from './tool-about';
import type { Toolkit } from './toolkit';

/** Under a heading, or first on the page: a paragraph, or a list. */
type Part = [heading: string | undefined, text: string | readonly string[]];

interface Reading {
  title: string;
  /** Under its row. Its own page may open with more. */
  line?: string;
  sub?: string;
  parts: readonly Part[];
  evidence?: GuidanceEvidence;
  /** Where its tier is said in words of its own (answer 125). */
  sure?: string;
}

const PAGES: Readonly<Record<string, Reading>> = {
  involves: {
    title: INVOLVES.title,
    sub: INVOLVES.sub,
    parts: [
      [undefined, INVOLVES.points],
      [INVOLVES.thresholdTitle, INVOLVES.threshold],
      [INVOLVES.routesTitle, INVOLVES.routes],
    ],
    evidence: ASSESSMENT_EVIDENCE,
  },
  younger: {
    title: YOUNGER.title,
    sub: YOUNGER.sub,
    parts: [
      [YOUNGER.ordinaryTitle, YOUNGER.ordinary],
      [YOUNGER.raiseTitle, YOUNGER.raise],
      [YOUNGER.describeTitle, YOUNGER.describe],
      [YOUNGER.whoTitle, YOUNGER.who],
    ],
    evidence: UNDER_SIX_EVIDENCE,
  },
  older: {
    title: OLDER.title,
    sub: OLDER.sub,
    parts: [
      [OLDER.whyTitle, OLDER.why],
      [OLDER.insteadTitle, OLDER.instead],
      [OLDER.laterTitle, OLDER.later],
    ],
    evidence: THIRTEEN_PLUS_EVIDENCE,
  },
  school: {
    title: SCHOOL.title,
    line: SCHOOL.sub,
    sub: SCHOOL.sub,
    parts: [
      [SCHOOL.beforeTitle, SCHOOL.before],
      [SCHOOL.whatTitle, SCHOOL.what],
      [SCHOOL.evidenceTitle, SCHOOL.evidence],
      [SCHOOL.mattersTitle, SCHOOL.matters],
      [SCHOOL.askTitle, SCHOOL.ask],
      [SCHOOL.homeTitle, SCHOOL.home],
      [SCHOOL.notUsTitle, SCHOOL.notUs],
      [SCHOOL.refusedTitle, SCHOOL.refused],
    ],
    evidence: SCHOOL_EVIDENCE,
  },
  praise: {
    title: F.praise,
    sub: PRAISE.sub,
    parts: [[PRAISE.howTitle, PRAISE.how]],
    // What it says about parent training is from this one.
    evidence: {
      tier: 'A',
      citations: routinesEntry.citations.filter(({ authors }) => authors.startsWith('Dekkers')),
    },
    sure: F.parts.trainingTier,
  },
};

export function readingPages(deps: LogDeps, kit: DayKit, tools: Toolkit) {
  const { header, titleOf, row } = kit;
  const { helper, heading } = tools;
  const open = (id: string) => () => deps.onPush({ kind: 'familyRead', id });
  const rows = (label: string | undefined, ...items: HTMLElement[]): HTMLElement =>
    h('ul', { class: 'llist under', 'data-list': true, 'aria-labelledby': label }, ...items);
  const listed = (id: string): HTMLElement =>
    row(`fr-${id}`, PAGES[id]!.title, PAGES[id]!.line, open(id));

  function readPage(id: string, { title, sub, parts, evidence, sure }: Reading): Built {
    const body = parts.flatMap(([head, text]) => [
      ...(head === undefined ? [] : [h('h2', { text: head })]),
      typeof text === 'string'
        ? h('p', { class: 'reading', text })
        : h('ul', { class: 'kitsteps dots' }, ...text.map((item) => h('li', { text: item }))),
    ]);
    if (id === 'praise') {
      body.push(
        h('h2', { text: PRAISE.examplesTitle }),
        h(
          'dl',
          { class: 'instead' },
          ...PRAISE.examples.map(([instead, better]) =>
            h('div', {}, h('dt', { text: instead }), h('dd', { text: better })),
          ),
        ),
      );
    }
    return kit.pageOf(
      'family-read',
      header(deps.from()),
      titleOf(title),
      ...(sub === undefined ? [] : [helper(sub)]),
      h('div', { class: 'prose entry' }, ...body),
      ...(evidence
        ? [
            h('hr', { class: 'rule' }),
            ...(sure === undefined
              ? tierLines(evidence.tier, LOG.tierNotice, 'family')
              : sureLines(sure, LOG.tierNotice)),
            h(
              'div',
              { class: 'prose entry' },
              h('h2', { text: L.references }),
              h('ul', { class: 'refs' }, ...evidence.citations.map(reference)),
              h('p', { class: 't-meta', text: L.unverified }),
            ),
          ]
        : []),
    );
  }

  const beforePage = (): Built =>
    kit.pageOf(
      'family-before',
      header(deps.from()),
      titleOf(F.before),
      helper(F.beforeLine),
      rows(undefined, listed('involves'), listed('younger'), listed('older')),
      h(
        'div',
        { class: 'prose entry' },
        h('h2', { text: FORMS.unavailableTitle }),
        h('p', { class: 'reading', text: FORMS.unavailable }),
      ),
    );

  const entriesPage = (): Built =>
    kit.pageOf(
      'family-about',
      header(deps.from()),
      titleOf(F.about),
      helper(F.aboutLine),
      rows(
        undefined,
        row('fr-notes', notes.name, notes.summary, open('notes')),
        row('fr-routines', routines.name, routines.summary, open('routines')),
        row('fr-handed', handed.name, handed.summary, open('handed')),
      ),
      heading(L.exclusionsTitle, 'g-not'),
      rows(
        'g-not',
        row(`x-${CHILD}`, EVIDENCE.childTitle, undefined, () =>
          deps.onPush({ kind: 'excluded', id: CHILD }),
        ),
      ),
    );

  /** Each part's own tier, as the documents propose it. A second reader settles them (answer 125). */
  function partsSure(): HTMLElement[] {
    const part = (label: string, sentence: string, notice: string) => [
      h('p', { class: 't-meta soft of', text: label }),
      ...sureLines(sentence, notice),
    ];
    return [
      ...part(F.parts.aids, tierWording('C', 'family'), LOG.tierNotice),
      ...part(F.parts.sleep, tierWording('B', 'family'), LOG.tierProposed),
      ...part(F.parts.training, F.parts.trainingTier, LOG.tierProposed),
    ];
  }

  return {
    /** What Family's own page offers to read. */
    list: (label: string): HTMLElement =>
      rows(
        label,
        row('fr-before', F.before, F.beforeLine, open('before')),
        listed('school'),
        listed('praise'),
        row('fr-about', F.about, F.aboutLine, open('about')),
      ),

    /** One this build does not have opens the list of what each tool is for. */
    page(id: string): Built {
      const held = Object.hasOwn(PAGES, id) ? PAGES[id] : undefined;
      if (held) return readPage(id, held);
      switch (id) {
        case 'before':
          return beforePage();
        case 'notes':
          return aboutPage(
            kit,
            'family-entry',
            notes.name,
            deps.from(),
            notesEntry,
            tierLines(notesEntry.tier, LOG.tierNotice, 'family'),
          );
        case 'routines':
          return aboutPage(
            kit,
            'family-entry',
            routines.name,
            deps.from(),
            routinesEntry,
            partsSure(),
          );
        case 'handed':
          return aboutPage(
            kit,
            'family-entry',
            handed.name,
            deps.from(),
            handedEntry,
            tierLines(handedEntry.tier, LOG.tierNotice, 'family'),
          );
        default:
          return entriesPage();
      }
    },
  };
}
