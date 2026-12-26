// "If things are bad right now".
//
// docs/03-scope.md: a static page reachable from every screen in two taps, which
// "lists a small number of international crisis lines and the instruction to
// search for the local emergency number, states plainly that the app cannot help
// in a crisis, and nothing else."
//
// The "and nothing else" is the hard part and it is deliberate. Nothing on this
// page asks a question, records anything, or reacts to what is in the document.
// No module detects crisis or risk from the data; that is a diagnostic act and
// docs/03-scope.md excludes it. This page is simply always there.
//
// The first instruction is the one that cannot be out of date: a local emergency
// number is right everywhere, and a list compiled in advance by an app with no
// network is not. Everything below it is a shortcut for people who would rather
// not phone an emergency line, in the order most likely to be useful.

import { card, el } from '../ui/index';
import type { Space } from '../store/document';
import type { OffTabPage } from './router';

import {
  CRISIS_LINES,
  CRISIS_REVIEWED,
  CRISIS_STRINGS,
  FAMILY_CRISIS_LINES,
  FAMILY_CRISIS_STRINGS,
  type CrisisLine,
  type FamilyCrisisLine,
} from './crisis-words';

export * from './crisis-words';

function line(entry: CrisisLine): HTMLElement {
  const contact =
    entry.dial === undefined
      ? el('b', { text: entry.contact })
      : el('a', { href: `tel:${entry.dial}`, rel: 'noreferrer', class: 'crisis-dial' }, [
          el('b', { text: entry.contact }),
        ]);

  const children: (Node | string)[] = [
    el('div', { class: 'crisis-where', text: entry.where }),
    el('div', {}, [el('span', { text: `${entry.who} · ` }), contact]),
  ];
  if (entry.note !== undefined) children.push(el('p', { class: 'hint', text: entry.note }));
  return el('div', { class: 'crisis-line' }, children);
}

/** A group of the family lines, as its own card. */
function familyGroup(group: FamilyCrisisLine['group'], title: string, sub: string): HTMLElement {
  const lines = el('div', {});
  for (const entry of FAMILY_CRISIS_LINES) {
    if (entry.group === group) lines.append(line(entry));
  }
  return card({ title, sub, children: [lines] });
}

export interface CrisisPageOptions {
  /** Whether the numbers have been confirmed by a person. Absent means no. */
  checked?: boolean;
  /**
   * Where the page was opened from. The Family space adds the child- and
   * parent-specific lines; the Adult space does not, because a person with no
   * children in the app has no use for a child protection number and a page
   * that lists everything is a page nobody reads to the bottom.
   */
  space?: Space;
}

export function crisisPage(options: CrisisPageOptions = {}): OffTabPage {
  return {
    id: 'crisis',
    title: CRISIS_STRINGS.title,
    render(container) {
      const lines = el('div', {});
      for (const entry of CRISIS_LINES) lines.append(line(entry));

      container.replaceChildren(
        card({
          sub: CRISIS_STRINGS.cannotHelp,
          children: [
            el('p', { class: 'crisis-first', text: CRISIS_STRINGS.emergency }),
            el('p', { class: 'hint', text: CRISIS_STRINGS.emergencyNote }),
          ],
        }),
        card({
          title: CRISIS_STRINGS.linesTitle,
          sub: CRISIS_STRINGS.linesSub,
          children: [lines],
        }),
        ...(options.space === 'family'
          ? [
              familyGroup(
                'parent',
                FAMILY_CRISIS_STRINGS.parentTitle,
                FAMILY_CRISIS_STRINGS.parentSub,
              ),
              familyGroup(
                'worried',
                FAMILY_CRISIS_STRINGS.worriedTitle,
                FAMILY_CRISIS_STRINGS.worriedSub,
              ),
              familyGroup(
                'child',
                FAMILY_CRISIS_STRINGS.childTitle,
                FAMILY_CRISIS_STRINGS.childSub,
              ),
            ]
          : []),
        card({
          title: CRISIS_STRINGS.elsewhere,
          children: [
            el('p', { text: CRISIS_STRINGS.elsewhereBody }),
            el('a', {
              class: 'btn',
              href: 'https://findahelpline.com',
              rel: 'noreferrer noopener',
              target: '_blank',
              text: 'Open findahelpline.com',
            }),
          ],
        }),
        // Last, and one of them, because it governs everything above it. When
        // this note sat under the general lines, the family ones read as though
        // nobody had thought about how old they were.
        card({
          children: [
            ...(options.space === 'family'
              ? [el('p', { class: 'hint', text: FAMILY_CRISIS_STRINGS.neverReads })]
              : []),
            el('p', { class: 'hint', text: CRISIS_STRINGS.reviewed(CRISIS_REVIEWED) }),
            ...(options.checked === true
              ? []
              : [el('p', { class: 'sub warn', text: CRISIS_STRINGS.unchecked })]),
          ],
        }),
      );
    },
  };
}
