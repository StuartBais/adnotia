// About this prototype, with the scenario buttons. It comes with the tools' pages,
// after the app has opened, because nobody opens the app to read it.

import { T } from '../../app/strings';
import { ABOUT } from '../about-words';
import { SCENARIOS } from '../example';
import { TITLE, type Built } from '../frame';
import { loadScenario } from '../scenario';
import { h } from '../ui';
import type { LogDeps } from './daykit';
import { pageHeader } from './places';

/**
 * About this prototype (plan section 11): what it is, where its data is, how
 * to put it on the home screen, what to try on the phone, what is left out,
 * the face and its licence, and, under "Prototype", the scenario buttons.
 */
export function aboutScreen(deps: LogDeps): Built {
  const keepsNothing = deps.safe.able === 'keepsNothing';
  return {
    nodes: [
      pageHeader(T.me, deps),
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
                    onclick: () =>
                      deps.onScenario((state, now) => loadScenario(state, scenario.id, now)),
                  }),
                ),
              ),
            ),
          ),
        ),
      ),
    ],
  };
}
