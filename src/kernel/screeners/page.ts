// The screener, and the rules it is presented under.
//
// Every rule in docs/03-scope.md "Screening" is enforced here rather than
// remembered:
//
//   - It lives in the Library. It is never in the daily check-in and never on
//     the home screen, which is a fact about where this page is reachable from.
//   - The only outcome is whether the responses are or are not consistent with
//     seeking a formal assessment. No percentage, no severity, no "you have".
//   - The score itself is never shown. A number invites the reader to interpret
//     it, and interpreting it is the thing the rule forbids.
//   - It is followed by plain information on seeking an assessment, with the
//     note that routes differ by country and by public or private care.
//   - The result is not stored. This page is handed no store at all, so there is
//     no route by which it could be: it cannot become a diagnosis in the
//     document, cannot reach a clinical report, and cannot be read by a module.
//   - It is for adults and says so.

import { card, chips, el } from '../ui/index';
import type { OffTabPage } from '../shell/router';
import {
  ASRS_ITEMS,
  ASRS_RESPONSES,
  ASRS_SOURCE,
  isComplete,
  isUsable,
  outcome,
  type ScreenerItem,
  type ScreenerOutcome,
  type ScreenerSource,
} from './asrs';
import { SCREENER_STRINGS } from './strings';

export { SCREENER_STRINGS };

function outcomeText(result: ScreenerOutcome): string {
  return result === 'worth-seeking'
    ? SCREENER_STRINGS.worthSeeking
    : SCREENER_STRINGS.belowThreshold;
}

function bullets(items: readonly string[]): HTMLElement {
  const list = el('ul', { class: 'plain' });
  for (const item of items) list.append(el('li', { text: item }));
  return list;
}

export interface ScreenerPageOptions {
  source?: ScreenerSource;
  /** The instrument's items. Empty in this build; see ADR-023. */
  items?: readonly ScreenerItem[];
}

/**
 * The page takes no store. That is the mechanical form of "the result is not
 * stored as a diagnosis": there is nothing to store it in.
 */
export function screenerPage(options: ScreenerPageOptions = {}): OffTabPage {
  const source = options.source ?? ASRS_SOURCE;
  const items = options.items ?? ASRS_ITEMS;
  const answers: Record<string, number> = {};

  return {
    id: 'screener',
    title: SCREENER_STRINGS.title,
    render(container) {
      if (!isUsable(source, items)) {
        container.replaceChildren(
          card({
            title: SCREENER_STRINGS.unavailableTitle,
            sub: SCREENER_STRINGS.unavailable,
          }),
        );
        return;
      }

      const status = el('p', { class: 'bmsg', role: 'status' });
      const result = el('div', {});

      const questions = el('div', {});
      for (const [index, item] of items.entries()) {
        const control = chips({
          label: `${index + 1}. ${item.text}`,
          options: ASRS_RESPONSES.map((response) => ({
            v: String(response.value),
            l: response.label,
          })),
          value: answers[item.id] === undefined ? '' : String(answers[item.id]),
          optional: false,
          onChange: (value) => {
            if (value === '') delete answers[item.id];
            else answers[item.id] = Number(value);
            status.textContent = '';
          },
        });
        questions.append(control.element);
      }

      const submit = el('button', {
        type: 'button',
        class: 'btn primary',
        text: SCREENER_STRINGS.submit,
      });
      submit.addEventListener('click', () => {
        if (!isComplete(answers, items)) {
          status.textContent = SCREENER_STRINGS.incomplete;
          result.replaceChildren();
          return;
        }
        status.textContent = '';
        result.replaceChildren(
          card({
            // The outcome, and nothing that could be read as a degree of it.
            sub: outcomeText(outcome(answers, items)),
            children: [
              el('h3', { text: SCREENER_STRINGS.nextTitle }),
              bullets(SCREENER_STRINGS.next),
              el('p', { class: 'hint', text: SCREENER_STRINGS.privacyNote }),
            ],
          }),
        );
      });

      container.replaceChildren(
        card({
          sub: SCREENER_STRINGS.intro,
          children: [
            el('p', { class: 'hint', text: SCREENER_STRINGS.adultsOnly }),
            el('p', { class: 'hint', text: SCREENER_STRINGS.period }),
          ],
        }),
        card({ children: [questions, el('div', { class: 'btnrow' }, [submit]), status] }),
        result,
      );
    },
  };
}
