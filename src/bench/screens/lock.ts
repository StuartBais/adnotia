// The lock (design/lantern/app/first-run-lock-backup.md section 5): what the app opens
// on when a passcode is set. Nothing of the person's is behind it: the app is not built
// until what is stored has been opened. It has a page of its own for a passcode that has
// been forgotten, and the crisis page, which needs none.

import { LOCK } from '../../app/lock-words';
import { T } from '../../app/strings';
import { TITLE, backPill } from '../frame';
import { trackKeyboard } from '../keyboard';
import { TYPED, h, injectSprite, typedOnly } from '../ui';
import { crisisBody } from './places';
import { shell } from './sheets';
import './lock.css';

export interface LockProps {
  container: HTMLElement;
  /** The phone was handed to a child and has not been given back: the code has to be typed. */
  typed?: boolean;
  /** `wrong` changes nothing. Anything else has taken this screen away. */
  onUnlock: (passcode: string) => Promise<'opened' | 'wrong'>;
  onStartAgain: () => void;
}

export interface LockScreen {
  destroy(): void;
}

type Page = 'lock' | 'crisis' | 'forgotten';

export function lockScreen(props: LockProps): LockScreen {
  const { container, typed = false, onUnlock, onStartAgain } = props;
  const screen = h('main', { class: 'screen' });
  const sheetLayer = h('div', { class: 'sheet-layer', hidden: true });
  const app = h('div', { class: 'app lock', 'data-ground': 'place' }, screen, sheetLayer);
  injectSprite(app);

  let gone = false;
  const keyboard = trackKeyboard({
    root: document.documentElement,
    viewport: window.visualViewport ?? undefined,
    layoutHeight: () => app.getBoundingClientRect().height || window.innerHeight,
  });
  let page: Page = 'lock';

  // ------------------------------------------------------------ the lock itself

  const field = h('input', {
    class: typed ? 'lockfield typed' : 'lockfield',
    id: 'k-passcode',
    ...(typed ? TYPED : { type: 'password', autocomplete: 'current-password' }),
    inputmode: 'numeric',
    enterkeyhint: 'go',
    'aria-describedby': 'k-said',
  }) as HTMLInputElement;
  const said = h('p', { class: 'locksaid t-row', id: 'k-said', role: 'status' });
  const unlock = h('button', {
    class: 'pill white pad',
    type: 'submit',
    id: 'k-unlock',
    text: LOCK.unlock,
  });

  const waiting = (on: boolean): void => {
    unlock.textContent = on ? LOCK.opening : LOCK.unlock;
    unlock.className = on ? 'pill ash pad' : 'pill white pad';
    if (on) unlock.setAttribute('aria-disabled', 'true');
    else unlock.removeAttribute('aria-disabled');
    field.readOnly = on;
  };

  async function open(): Promise<void> {
    if (field.readOnly || (typed ? typedOnly(field) : field.value) === '') return field.focus();
    said.textContent = '';
    waiting(true);
    const came = await onUnlock(field.value).catch(() => 'opened' as const);
    field.value = '';
    if (gone || came === 'opened') return;
    waiting(false);
    said.textContent = LOCK.wrong;
    field.focus();
  }

  const help = h(
    'header',
    { class: 'hdr' },
    h('button', {
      class: 'hpill all',
      type: 'button',
      id: 'k-crisis',
      text: T.crisis,
      onclick: () => go('crisis'),
    }),
  );

  // Its help pill is at the top of the screen and last in what is read (answer 112).
  const lock = [
    h(
      'div',
      { class: 'body' },
      h('h1', { class: 'page-title t-idle', ...TITLE, text: LOCK.title }),
      h('p', { class: 't-meta helper', text: LOCK.noWayBack }),
      h(
        'form',
        {
          novalidate: true,
          onsubmit: (event: Event) => {
            event.preventDefault();
            void open();
          },
        },
        h('label', { class: 'lockl t-label', for: 'k-passcode', text: LOCK.passcode }),
        field,
        said,
        h(
          'div',
          { class: 'lockacts' },
          unlock,
          h('button', {
            class: 'textbtn',
            type: 'button',
            id: 'k-forgotten',
            text: LOCK.forgotten,
            onclick: () => go('forgotten'),
          }),
        ),
      ),
    ),
    help,
  ];

  // ------------------------------------------------------------ the pages from it

  const backHeader = (): HTMLElement =>
    h(
      'header',
      { class: 'hdr' },
      backPill(LOCK.name, () => history.back()),
    );

  const forgotten = (): Node[] => [
    backHeader(),
    h(
      'div',
      { class: 'body' },
      h('h1', { class: 'page-title t-idle', ...TITLE, text: LOCK.forgottenTitle }),
      h(
        'div',
        { class: 'prose' },
        ...LOCK.forgottenLines.map((text) => h('p', { class: 'reading', text })),
      ),
      h(
        'div',
        { class: 'lockacts' },
        h('button', {
          class: 'pill ash pad',
          type: 'button',
          id: 'k-again',
          text: LOCK.again,
          onclick: () => raise(true),
        }),
      ),
    ),
  ];

  // ------------------------------------------------------------ "Start again"

  const raise = (up: boolean): void => {
    sheetLayer.hidden = !up;
    screen.toggleAttribute('inert', up);
    sheetLayer.replaceChildren(
      ...(up
        ? shell({ title: LOCK.again, onClose: () => raise(false) }, 'delete', [
            h('p', { class: 'ts-line t-meta', text: LOCK.againLine }),
            h('button', {
              class: 'pill quiet pad',
              type: 'button',
              id: 'k-again-yes',
              text: LOCK.againYes,
              onclick: onStartAgain,
            }),
          ]).nodes
        : []),
    );
    (up
      ? sheetLayer.querySelector<HTMLElement>('[data-sheet-home]')
      : document.getElementById('k-again')
    )?.focus();
  };

  // ------------------------------------------------------------ going between them

  function show(next: Page): void {
    const from = page;
    page = next;
    if (!sheetLayer.hidden) raise(false);
    screen.replaceChildren(
      ...(next === 'lock' ? lock : next === 'crisis' ? [backHeader(), crisisBody()] : forgotten()),
    );
    if (next === 'lock') {
      const back = from === 'lock' ? field : document.getElementById(`k-${from}`);
      back?.focus({ preventScroll: true });
    } else screen.querySelector<HTMLElement>('[data-focus-title]')?.focus();
  }

  /** Back, by the pill, a swipe or the phone's own, is one step in the history. */
  function go(next: Page): void {
    history.pushState({ lock: next }, '');
    show(next);
  }
  const onPop = (): void => show('lock');
  /** A passcode is not left in its field while the app is out of sight. */
  const onHide = (): void => {
    if (document.visibilityState === 'hidden' && !field.readOnly) field.value = '';
  };

  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', '#222624');
  container.replaceChildren(app);
  window.addEventListener('popstate', onPop);
  document.addEventListener('visibilitychange', onHide);
  show('lock');

  return {
    destroy() {
      gone = true;
      field.value = '';
      keyboard.destroy();
      window.removeEventListener('popstate', onPop);
      document.removeEventListener('visibilitychange', onHide);
      app.remove();
    },
  };
}
