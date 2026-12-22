// The medication log's evidence, in the reading page every tool has
// (design/lantern/app/library.md 5.2). It is in the file the clinician's sheet
// is in, because it is long and is opened about as often.

import { LOG } from '../../app/strings';
import { LIBRARY_STRINGS } from '../../kernel/library/page';
import { library } from '../../modules/medication/library';
import { strings as M } from '../../modules/medication/strings';
import type { Built } from '../frame';
import { h } from '../ui';
import type { LogKit } from './medication';

/** "2026-09" as "September 2026" (answer 78). */
const monthWords = (month: string): string =>
  new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)) - 1).toLocaleDateString('en-GB', {
    month: 'long',
    year: 'numeric',
  });

export function aboutPage({ header, titleOf, pageOf, tierLines }: LogKit): Built {
  const L = LIBRARY_STRINGS;
  const title = titleOf(LOG.aboutTool);
  title.setAttribute('aria-label', LOG.aboutToolSpoken(M.name));
  const part = (heading: string, text: string) => [
    h('h2', { text: heading }),
    h('p', { class: 'reading', text }),
  ];
  return pageOf(
    'log-about',
    header(LOG.medication),
    title,
    h('p', { class: 't-meta soft', 'aria-hidden': 'true', text: M.name }),
    ...tierLines(LOG.tierNotice),
    h(
      'div',
      { class: 'prose entry' },
      ...part(L.whatItIs, library.whatItIs),
      ...part(L.evidence, library.whatTheEvidenceSays),
      ...part(L.wontDo, library.whatItWontDo),
      h('h2', { text: L.references }),
      h(
        'ul',
        { class: 'refs' },
        ...library.citations.map((source) =>
          h('li', {
            class: 't-meta',
            text: `${source.authors} (${source.year}). ${source.title}. ${source.venue}. ${source.doi_or_url}`,
          }),
        ),
      ),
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
