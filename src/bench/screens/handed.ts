// The screens a child is handed (ADR-063; design/lantern/app/family.md section 6). They
// stand in place of the whole app, as the lock does: the app has been taken down and what
// is stored is sealed, and all there is here is a copy of what the parent set up for this
// child. There is no text to type, no link, no setting and no way to change anything but
// the timer. The one way out is the parent's passcode, typed (answer 119).
//
// Every word is in src/app/child-words.ts.

import { CHILD as C } from '../../app/child-words';
import {
  countdown,
  press,
  setTo,
  timerFacts,
  type ChildTimer,
  type ForChild,
  type TimerFacts,
} from '../../app/for-child';
import { TITLE, backPill } from '../frame';
import { trackKeyboard } from '../keyboard';
import {
  TYPED,
  bar,
  h,
  icon,
  injectSprite,
  patchBar,
  segmented,
  type BarLook,
  typedOnly,
} from '../ui';
import './handed.css';

export interface HandedProps {
  container: HTMLElement;
  /**
   * What this child is shown. None when the phone was handed over and the page has been
   * loaded again since: what they had was in memory, so there is only the way back.
   */
  child?: ForChild;
  /** Motion is set to Reduced in the app, whatever the phone says. */
  still?: boolean;
  now: () => Date;
  /** The way back is asked for. True where something else has been put in place of all this. */
  onGate?: () => boolean;
  /** `wrong` changes nothing. Anything else has taken this screen away. */
  onCode: (passcode: string) => Promise<'opened' | 'wrong'>;
}

export interface HandedScreen {
  /** The way back is what is showing. */
  atGate(): boolean;
  destroy(): void;
}

type Tool = 'timer' | 'happening' | 'pair' | 'stars';
type Place = Tool | 'home' | 'gate';

const TOOLS: readonly Tool[] = ['timer', 'happening', 'pair', 'stars'];
/** Every star given is drawn. This only stops a damaged figure from filling the phone. */
const MOST_STARS = 3000;
const LOOKS: Record<TimerFacts['state'], BarLook['state']> = {
  ready: 'paused',
  running: 'burn',
  paused: 'paused',
  over: 'over',
};

const lookOf = ({ state, p }: TimerFacts): BarLook => ({
  state: LOOKS[state],
  p,
  frozen: state !== 'running',
});

export function handedScreen(props: HandedProps): HandedScreen {
  const { container, child, still = false, now, onGate, onCode } = props;
  const screen = h('main', { class: 'screen' });
  /** Heard on any of the screens, and seen on the timer's own. */
  const said = h('p', { class: 'vh', role: 'status' });
  const app = h(
    'div',
    { class: still ? 'app handed still' : 'app handed', 'data-ground': 'place' },
    screen,
    said,
  );
  injectSprite(app);

  let gone = false;
  let place: Place = child ? 'home' : 'gate';
  const at = (id: string) => screen.querySelector<HTMLElement>(`[id="${id}"]`);

  // ------------------------------------------------------------ the timer

  let timer: ChildTimer = setTo(C.lengths[2]);
  let ticking: ReturnType<typeof setTimeout> | undefined;
  /** Brings what is on the screen up to the timer, in place. */
  let live: ((facts: TimerFacts) => void) | undefined;
  let told = false;

  function tick(): void {
    clearTimeout(ticking);
    if (gone) return;
    const facts = timerFacts(timer, now().getTime());
    live?.(facts);
    if (facts.state === 'over' && !told) said.textContent = C.timer.done;
    told = facts.state === 'over';
    if (facts.state === 'running' && document.visibilityState !== 'hidden') {
      ticking = setTimeout(tick, facts.left % 1000 || 1000);
    }
  }

  function change(next: ChildTimer): void {
    timer = next;
    said.textContent = '';
    tick();
  }

  /** The bar and the time on the timer's row, from its start until it is set again (answer 167). */
  function timerRow(): HTMLElement {
    const burn = bar('today', lookOf(timerFacts(timer, now().getTime())));
    const left = h('b', {});
    const line = h('span', { class: 'hrun' }, burn, left);
    live = (facts) => {
      line.hidden = facts.state === 'ready';
      patchBar(burn, 'today', lookOf(facts));
      const running = facts.state === 'running';
      left.className = running ? 'on' : '';
      // Part of the row's name, which would be another name every second. The timer's own
      // page says how long is left.
      left.ariaHidden = running ? 'true' : null;
      left.textContent = facts.state === 'over' ? C.timer.done : countdown(facts.seconds);
    };
    return line;
  }

  function timerPage(): Node[] {
    const face = h('p', { class: 'hface', role: 'timer' });
    const burn = bar('focus', lookOf(timerFacts(timer, now().getTime())));
    const over = h('p', { class: 'hdone', 'aria-hidden': 'true', text: C.timer.done });
    const word = h('span', {});
    const go = h('button', {
      class: 'pill white',
      type: 'button',
      id: 'h-go',
      onclick: () => change(press(timer, now().getTime())),
    });
    let drawn: string | undefined;
    live = (facts) => {
      const time = countdown(facts.seconds);
      face.textContent = time;
      face.setAttribute('aria-label', C.timer.remaining(time));
      patchBar(burn, 'focus', lookOf(facts));
      over.hidden = facts.state !== 'over';
      if (drawn === facts.state) return;
      drawn = facts.state;
      const running = facts.state === 'running';
      go.className = running ? 'pill ash' : 'pill white';
      word.textContent = running
        ? C.timer.pause
        : facts.state === 'paused'
          ? C.timer.resume
          : C.timer.start;
      go.replaceChildren(icon(running ? 'pause' : 'play', 20), word);
    };

    const lengths = h('div', { class: 'hlens' });
    const choose = (minutes: number): void => {
      lengths.replaceChildren(
        segmented({
          id: 'h-len',
          labelledBy: 'h-how',
          options: C.lengths.map((n) => ({ value: String(n), text: C.timer.minutes(n) })),
          value: String(minutes),
          onChoose(value) {
            change(setTo(Number(value)));
            choose(Number(value));
            at(`h-len-${value}`)?.focus();
          },
        }),
      );
    };
    choose(timer.minutes);

    return [
      h('h1', { class: 'htitle', ...TITLE, text: C.timer.title }),
      h('p', { class: 'hlabel', id: 'h-how', text: C.timer.choose }),
      lengths,
      face,
      burn,
      over,
      h(
        'div',
        { class: 'hacts' },
        go,
        h('button', {
          class: 'pill ash',
          type: 'button',
          id: 'h-reset',
          text: C.timer.reset,
          onclick: () => change(setTo(timer.minutes)),
        }),
      ),
    ];
  }

  // ------------------------------------------------------------ what there is to see

  function happeningPage({ routines }: ForChild): Node[] {
    return [
      h('h1', { class: 'htitle', ...TITLE, text: C.happening.title }),
      ...(routines.length === 0
        ? [h('p', { class: 'hnone', text: C.happening.none })]
        : routines.flatMap(({ title, steps }) => [
            h('h2', { class: 'hroutine', text: title }),
            h('ol', { class: 'hrail', role: 'list' }, ...steps.map((text) => h('li', { text }))),
          ])),
    ];
  }

  function pairPage({ pair }: ForChild): Node[] {
    if (pair === undefined) {
      return [
        h('h1', { class: 'htitle', ...TITLE, text: C.pair.title }),
        h('p', { class: 'hnone', text: C.pair.none }),
      ];
    }
    const half = (label: string, text: string) =>
      h('div', {}, h('dt', { text: label }), h('dd', { text }));
    return [
      // The two words have the screen to themselves. What it is called is for a screen reader.
      h('h1', { class: 'vh', ...TITLE, text: C.pair.title }),
      h('dl', { class: 'hpair' }, half(C.pair.first, pair.first), half(C.pair.then, pair.then)),
    ];
  }

  function starsPage({ stars, goal }: ForChild): Node[] {
    return [
      h('h1', { class: 'htitle', ...TITLE, text: C.stars.title }),
      ...(stars === 0
        ? [h('p', { class: 'hnone', text: C.stars.none })]
        : [
            h(
              'p',
              { class: 'stars', role: 'img', 'aria-label': C.stars.spoken(stars) },
              ...Array.from({ length: Math.min(stars, MOST_STARS) }, () =>
                h('span', { class: 'star' }),
              ),
            ),
          ]),
      ...(stars > 0 && goal !== undefined
        ? [h('p', { class: 'hcount', text: C.stars.soFar(stars, goal) })]
        : []),
    ];
  }

  /** Both words at the largest size at which neither is cut, nor broken inside a word. */
  function fitPair(): void {
    const pair = screen.querySelector('.hpair');
    if (!pair) return;
    for (const size of ['', ' long', ' longest']) {
      pair.className = `hpair${size}`;
      if ([...pair.querySelectorAll('dd')].every((dd) => dd.scrollWidth <= dd.clientWidth)) return;
    }
  }

  // ------------------------------------------------------------ the four rows

  const NAMES: Record<Tool, string> = {
    timer: C.timer.title,
    happening: C.happening.title,
    pair: C.pair.title,
    stars: C.stars.title,
  };

  function home(): Node[] {
    return [
      h(
        'ul',
        { class: 'hrows', 'data-list': true },
        ...TOOLS.map((tool) =>
          h(
            'li',
            {},
            h(
              'button',
              { class: 'hrow', type: 'button', id: `h-${tool}`, onclick: () => go(tool) },
              h('span', { class: 'hrt' }, NAMES[tool], tool === 'timer' ? timerRow() : null),
              icon('right', 24),
            ),
          ),
        ),
      ),
    ];
  }

  // ------------------------------------------------------------ the way back

  function gate(): Node[] {
    const ask = h('h1', { class: 'hask', ...TITLE, text: C.gate.ask });
    const field = h('input', {
      class: 'hfield typed',
      id: 'h-code',
      ...TYPED,
      inputmode: 'numeric',
      enterkeyhint: 'go',
      'aria-label': C.gate.field,
      'aria-describedby': TITLE.id,
    }) as HTMLInputElement;
    const enter = h('button', {
      class: 'pill white',
      type: 'submit',
      id: 'h-enter',
      text: C.gate.go,
    });
    const waiting = (on: boolean): void => {
      enter.className = on ? 'pill ash' : 'pill white';
      if (on) enter.setAttribute('aria-disabled', 'true');
      else enter.removeAttribute('aria-disabled');
      field.readOnly = on;
    };
    const open = async (): Promise<void> => {
      if (field.readOnly || typedOnly(field) === '') return field.focus();
      said.textContent = '';
      waiting(true);
      const came = await onCode(field.value).catch(() => 'opened' as const);
      field.value = '';
      if (gone || came === 'opened') return;
      waiting(false);
      if (!ask.isConnected) return;
      ask.textContent = C.gate.wrong;
      said.textContent = C.gate.wrong;
      // Said once, and not again as what the field is described by.
      field.removeAttribute('aria-describedby');
      field.focus();
    };
    return [
      h(
        'form',
        {
          class: 'hgate',
          novalidate: true,
          onsubmit: (event: Event) => {
            event.preventDefault();
            void open();
          },
        },
        ask,
        field,
        enter,
      ),
    ];
  }

  // ------------------------------------------------------------ going between them

  function pageOf(next: Place): Node[] {
    if (next === 'gate' || !child) return gate();
    if (next === 'home') return home();
    if (next === 'timer') return timerPage();
    return { happening: happeningPage, pair: pairPage, stars: starsPage }[next](child);
  }

  function show(next: Place): void {
    const from = place;
    place = next;
    live = undefined;
    said.textContent = '';
    screen.dataset['place'] = next;
    // The way out is at the top of the screen and last in what is read.
    screen.replaceChildren(
      h(
        'header',
        { class: 'hwho' },
        !child
          ? null
          : next === 'home'
            ? h('h1', { class: 'hname', ...TITLE, text: child.nickname })
            : backPill(child.nickname, () => history.back()),
      ),
      h('div', { class: 'body' }, ...pageOf(next)),
      ...(next === 'gate'
        ? []
        : [
            h('button', {
              class: 'hpill leave',
              type: 'button',
              id: 'h-leave',
              text: C.leave,
              onclick: () => go('gate'),
            }),
          ]),
    );
    tick();
    fitPair();
    const focus =
      next === 'gate'
        ? at('h-code')
        : next === 'home' && from !== 'home'
          ? at(from === 'gate' ? 'h-leave' : `h-${from}`)
          : at(TITLE.id);
    // The row it came back to is brought into sight, where the four do not all fit.
    focus?.focus({ preventScroll: next !== 'home' });
  }

  /** Back, by the pill, a swipe or the phone's own, is always the four rows. */
  function go(next: Place): void {
    if (next === 'gate' && onGate?.()) return;
    if (place === 'home') history.pushState({ handed: true }, '');
    show(next);
  }
  const onPop = (): void => {
    if (child && place !== 'home') show('home');
  };
  const onShow = (): void => {
    if (document.visibilityState !== 'hidden') return tick();
    clearTimeout(ticking);
    // A passcode is not left in its field while this is out of sight.
    const field = at('h-code') as HTMLInputElement | null;
    if (field && !field.readOnly) field.value = '';
  };

  const keyboard = trackKeyboard({
    root: document.documentElement,
    viewport: window.visualViewport ?? undefined,
    layoutHeight: () => app.getBoundingClientRect().height || window.innerHeight,
  });
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', '#222624');
  container.replaceChildren(app);
  window.addEventListener('popstate', onPop);
  window.addEventListener('resize', fitPair);
  window.addEventListener('pageshow', onShow);
  document.addEventListener('visibilitychange', onShow);
  show(place);

  return {
    atGate: () => place === 'gate',
    destroy() {
      gone = true;
      clearTimeout(ticking);
      const field = at('h-code') as HTMLInputElement | null;
      if (field) field.value = '';
      keyboard.destroy();
      window.removeEventListener('popstate', onPop);
      window.removeEventListener('resize', fitPair);
      window.removeEventListener('pageshow', onShow);
      document.removeEventListener('visibilitychange', onShow);
      app.remove();
    },
  };
}
