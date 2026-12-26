// A tool's evidence, in the reading page every tool has
// (design/lantern/app/library.md 5.2).

import { LOG } from '../../app/log-words';
import type { ToolEntry } from '../../app/tool-library';
import type { Citation } from '../../kernel/registry/types';
import { LIBRARY_STRINGS } from '../../kernel/library/page';
import type { Built } from '../frame';
import { h } from '../ui';
import { tierLines, type DayKit } from './daykit';

/** "2026-09" as "September 2026" (answer 78). */
export const monthWords = (month: string): string =>
  new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)) - 1).toLocaleDateString('en-GB', {
    month: 'long',
    year: 'numeric',
  });

/** Each reference on a line of its own. */
export const reference = (source: Citation): HTMLElement =>
  h('li', {
    class: 't-meta',
    text: `${source.authors} (${source.year}). ${source.title}. ${source.venue}. ${source.doi_or_url}`,
  });

export function aboutPage(
  { header, titleOf, pageOf }: DayKit,
  key: string,
  name: string,
  back: string,
  library: ToolEntry,
  /** How sure anybody is, where the entry's own tier is not what is said (Family's). */
  sure?: HTMLElement[],
): Built {
  const L = LIBRARY_STRINGS;
  const title = titleOf(sure ? name : LOG.aboutTool);
  if (!sure) title.setAttribute('aria-label', LOG.aboutToolSpoken(name));
  const part = (heading: string, text: string) => [
    h('h2', { text: heading }),
    h('p', { class: 'reading', text }),
  ];
  return pageOf(
    key,
    header(back),
    title,
    ...(sure ?? [
      h('p', { class: 't-meta soft', 'aria-hidden': 'true', text: name }),
      ...tierLines(library.tier, LOG.tierNotice),
    ]),
    h(
      'div',
      { class: 'prose entry' },
      ...part(L.whatItIs, library.whatItIs),
      ...part(L.evidence, library.whatTheEvidenceSays),
      ...part(L.wontDo, library.whatItWontDo),
      h('h2', { text: L.references }),
      h('ul', { class: 'refs' }, ...library.citations.map(reference)),
      h('p', {
        class: 't-meta',
        text:
          library.citationsVerified === undefined
            ? L.unverified
            : L.verified(monthWords(library.citationsVerified)),
      }),
      h('p', {
        class: 't-meta',
        text: L.reviewed(monthWords(library.reviewed), monthWords(library.nextReview)),
      }),
    ),
  );
}
