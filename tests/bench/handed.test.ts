// @vitest-environment jsdom
// What a child is handed (docs/decisions/ADR-063): the screens by themselves, and then
// handing the phone over and getting it back, through the app as it starts, with real
// encryption. What each screen may say is in tests/app/child-words.test.ts.

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CHILD } from '../../src/app/child-words';
import { FAMILY } from '../../src/app/family-words';
import type { ForChild } from '../../src/app/for-child';
import { LOCK } from '../../src/app/lock-words';
import { migrateApp } from '../../src/app/state';
import { KEY, OUT, startBench, type Started } from '../../src/bench/boot';
import { loadKeys } from '../../src/bench/keys-load';
import { loadFamily } from '../../src/bench/screens/family-load';
import { handedScreen, type HandedScreen } from '../../src/bench/screens/handed';
import { loadHanded } from '../../src/bench/screens/handed-load';
import { loadLogs } from '../../src/bench/screens/logs-load';
import { loadScenario } from '../../src/bench/scenario';
import { createDocument, memoryStorageAdapter, type StorageAdapter } from '../../src/kernel/store';
import { choices, controls, nameOf, readText } from './mount';

const SAM: ForChild = {
  nickname: 'Sam',
  routines: [
    { title: 'Getting out in the morning', steps: ['Shoes on', 'Coat', 'Bag by the door'] },
    { title: 'Bedtime', steps: ['Bath'] },
  ],
  pair: { first: 'Shoes', then: 'Tablet' },
  stars: 2,
  goal: 5,
};
const TOOLS = ['timer', 'happening', 'pair', 'stars'] as const;
const CODE = '135790';

const read = (path: string) =>
  readFileSync(resolve(import.meta.dirname, '../../src/bench', path), 'utf8');
const css = read('screens/handed.css');
const sheet = read('bench.css');

let clock: Date;
beforeEach(() => {
  clock = new Date('2026-11-24T16:10:00');
});

describe('the screens by themselves', () => {
  let at: HTMLElement;
  let screen: HandedScreen | undefined;
  const codes: string[] = [];

  const hand = (child: ForChild | undefined = SAM, onCode = async () => 'wrong' as const) => {
    screen?.destroy();
    screen = handedScreen({
      container: at,
      ...(child ? { child } : {}),
      now: () => clock,
      onCode: async (code) => {
        codes.push(code);
        return onCode();
      },
    });
  };
  const $ = (id: string) => at.querySelector<HTMLElement>(`#${id}`)!;
  const tap = (...ids: string[]) => ids.forEach((id) => $(id).click());
  const back = () => window.dispatchEvent(new PopStateEvent('popstate'));
  const shown = () => at.querySelector('.body')!.textContent;
  const said = () => at.querySelector('.vh[role="status"]')!.textContent;
  const pass = (seconds: number) => {
    for (let s = 0; s < seconds; s++) {
      clock = new Date(clock.getTime() + 1000);
      vi.advanceTimersByTime(1000);
    }
  };

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    at = document.createElement('div');
    document.body.append(at);
    codes.length = 0;
  });
  afterEach(() => {
    screen?.destroy();
    screen = undefined;
    at.remove();
    vi.useRealTimers();
  });

  it('are four rows under the child’s name, and the way out is last in what is read', () => {
    hand();
    expect(at.querySelector('h1')!.textContent).toBe('Sam');
    expect(controls(at).map(nameOf)).toEqual([
      'Timer',
      'What is happening',
      'First and then',
      'Your stars',
      'Give it back',
    ]);
    expect(choices(at)).toBeLessThanOrEqual(5);
    expect(document.activeElement).toBe($('p-head'));
  });

  it('each go back to the four, to the row they were opened from', () => {
    hand();
    for (const tool of TOOLS) {
      tap(`h-${tool}`);
      expect(document.activeElement).toBe($('p-head'));
      expect(nameOf($('b-back'))).toBe('Back to Sam');
      expect(choices(at)).toBeLessThanOrEqual(5);
      back();
      expect(document.activeElement).toBe($(`h-${tool}`));
    }
  });

  it('ask for nothing, link nowhere, and change nothing but the timer', () => {
    hand();
    const every = () => [...at.querySelectorAll('a, input, textarea, select, [contenteditable]')];
    expect(every()).toEqual([]);
    for (const tool of TOOLS) {
      tap(`h-${tool}`);
      expect(every()).toEqual([]);
      if (tool !== 'timer')
        expect(controls(at).map(nameOf)).toEqual(['Back to Sam', 'Give it back']);
      back();
    }
  });

  it('show what is happening as the parent wrote it, with no figures', () => {
    hand();
    tap('h-happening');
    expect([...at.querySelectorAll('h2')].map((h) => h.textContent)).toEqual([
      'Getting out in the morning',
      'Bedtime',
    ]);
    expect([...at.querySelectorAll('ol')].map((ol) => ol.children.length)).toEqual([3, 1]);
    expect(shown()).not.toMatch(/\d/);
  });

  it('show the pair, and only the stars there are', () => {
    hand();
    tap('h-pair');
    expect(shown()).toBe('First and thenFirstShoesThenTablet');
    back();
    tap('h-stars');
    expect(at.querySelectorAll('.star').length).toBe(2);
    expect(nameOf(at.querySelector('.stars')!)).toBe('2 stars');
    expect(shown()).toContain('2 of 5 so far.');
    const { goal: _none, ...rest } = SAM;
    hand({ ...rest, stars: 1 });
    tap('h-stars');
    expect(nameOf(at.querySelector('.stars')!)).toBe('1 star');
    expect(shown()).toBe('Your stars');
  });

  it('say so, and ask for nothing, where a parent has set nothing up', () => {
    hand({ nickname: 'Jo', routines: [], stars: 0, goal: 5 });
    for (const [tool, says] of [
      ['happening', 'What is happeningNothing on the list.'],
      ['pair', 'First and thenNothing set.'],
      ['stars', 'Your starsNo stars yet.'],
    ] as const) {
      tap(`h-${tool}`);
      expect(shown()).toBe(says);
      back();
    }
  });

  it('run a timer that is started, held, gone on with and set again', () => {
    hand();
    tap('h-timer');
    const face = () => at.querySelector('.hface')!;
    expect(face().textContent).toBe('5:00');
    expect($('h-go').textContent).toBe('Start');
    tap('h-go');
    pass(3);
    expect(face().textContent).toBe('4:57');
    expect(nameOf(face())).toBe('4:57 remaining');
    expect($('h-go').textContent).toBe('Pause');
    tap('h-go');
    pass(10);
    expect(face().textContent).toBe('4:57');
    expect($('h-go').textContent).toBe('Resume');
    tap('h-go');
    pass(1);
    expect(face().textContent).toBe('4:56');
    tap('h-reset');
    expect(face().textContent).toBe('5:00');
    expect($('h-go').textContent).toBe('Start');
    // Another length sets it again too, and focus stays on what was chosen.
    tap('h-go');
    pass(2);
    tap('h-len-1');
    expect(face().textContent).toBe('1:00');
    expect($('h-go').textContent).toBe('Start');
    expect(document.activeElement).toBe($('h-len-1'));
  });

  it('keep the timer going on every screen, and say once that time is up', () => {
    hand();
    const row = () => at.querySelector('.hrun') as HTMLElement;
    expect(row().hidden).toBe(true);
    tap('h-timer', 'h-len-1', 'h-go');
    back();
    pass(2);
    expect(row().hidden).toBe(false);
    expect(row().textContent).toBe('0:58');
    tap('h-stars');
    expect(said()).toBe('');
    pass(57);
    expect(said()).toBe('');
    pass(1);
    expect(said()).toBe('Time is up.');
    back();
    expect(row().textContent).toBe('Time is up.');
    tap('h-timer');
    expect(shown()).toContain('0:00');
    const over = at.querySelector('.hdone') as HTMLElement;
    expect(over.hidden).toBe(false);
    // Start goes from the same length again, and what was said is not said still.
    tap('h-go');
    expect(shown()).toContain('1:00');
    expect(over.hidden).toBe(true);
    expect(said()).toBe('');
  });

  it('stop ticking while they are out of sight, and are right when they are seen', () => {
    hand();
    tap('h-timer', 'h-go');
    const visible = (state: string) => {
      Object.defineProperty(document, 'visibilityState', { configurable: true, value: state });
      document.dispatchEvent(new Event('visibilitychange'));
    };
    visible('hidden');
    pass(61);
    expect(at.querySelector('.hface')!.textContent).toBe('5:00');
    visible('visible');
    expect(at.querySelector('.hface')!.textContent).toBe('3:59');
  });

  it('take a code, say when it is not the one, and count nothing', async () => {
    hand();
    tap('h-stars', 'h-leave');
    expect(at.querySelector('h1')!.textContent).toBe('Enter your code to give the phone back.');
    const field = $('h-code') as HTMLInputElement;
    expect(document.activeElement).toBe(field);
    expect(nameOf(field)).toBe('Parent code');
    // A browser fills a password field in by itself, and that is the way out without a code.
    expect(field.type).toBe('text');
    expect(field.autocomplete).toBe('off');
    expect(field.classList.contains('typed')).toBe(true);
    expect(sheet).toMatch(/\.typed \{\s*-webkit-text-security: disc;/);
    expect(choices(at)).toBeLessThanOrEqual(5);
    // Nothing typed is nothing tried.
    tap('h-enter');
    expect(codes).toEqual([]);
    for (let tries = 1; tries <= 6; tries++) {
      field.value = '000000';
      tap('h-enter');
      expect($('h-enter').getAttribute('aria-disabled')).toBe('true');
      tap('h-enter');
      await vi.waitFor(() => expect(said()).toBe('That code did not match. Try again.'));
      expect(codes.length).toBe(tries);
      expect(at.querySelector('h1')!.textContent).toBe('That code did not match. Try again.');
      expect(field.value).toBe('');
      expect($('h-enter').hasAttribute('aria-disabled')).toBe(false);
      expect(readText(at)).not.toMatch(/\d/);
      // Once, and not again as what the field is described by.
      expect(field.hasAttribute('aria-describedby')).toBe(false);
    }
    back();
    expect(document.activeElement).toBe($('h-leave'));
    expect(said()).toBe('');
  });

  it('take no code that the browser put there', () => {
    hand();
    tap('h-leave');
    const field = $('h-code') as HTMLInputElement;
    field.value = '135790';
    const matches = vi.spyOn(field, 'matches').mockImplementation((what) => what === ':autofill');
    tap('h-enter');
    expect(matches).toHaveBeenCalledWith(':autofill');
    expect(codes).toEqual([]);
    expect(field.value).toBe('');
  });

  it('draw every star there is, where there is no figure to say so', () => {
    hand({ nickname: 'Sam', routines: [], stars: 340 });
    tap('h-stars');
    expect(at.querySelectorAll('.star').length).toBe(340);
  });

  it('keep one name for the row the timer runs on, and say how long is left where it is', () => {
    hand();
    tap('h-timer', 'h-go');
    back();
    pass(3);
    expect(nameOf($('h-timer'))).toBe('Timer');
    tap('h-timer');
    expect(at.querySelector('[role="timer"]')!.getAttribute('aria-label')).toBe('4:57 remaining');
  });

  it('stand still where Motion is set to Reduced', () => {
    screen = handedScreen({
      container: at,
      child: SAM,
      still: true,
      now: () => clock,
      onCode: async () => 'wrong',
    });
    expect(at.querySelector('.handed')!.classList.contains('still')).toBe(true);
    expect(css).toMatch(/\.handed:not\(\.still\) \.bar\.is-burn \.fill \{\s*transition/);
    expect(css.match(/transition/g)).toHaveLength(1);
  });

  it('keep no code in a field nobody is looking at', () => {
    hand();
    tap('h-leave');
    const field = $('h-code') as HTMLInputElement;
    field.value = '1357';
    Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'hidden' });
    document.dispatchEvent(new Event('visibilitychange'));
    expect(field.value).toBe('');
    Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'visible' });
  });

  it('are only the way back once what they had is gone', () => {
    // Not `hand(undefined)`, which is Sam's.
    screen = handedScreen({ container: at, now: () => clock, onCode: async () => 'wrong' });
    expect(controls(at).map(nameOf)).toEqual(['Parent code', 'Continue']);
    back();
    expect(controls(at).map(nameOf)).toEqual(['Parent code', 'Continue']);
  });

  it('hold no text under 16 and no control under 48', () => {
    const sizes = [...css.matchAll(/font-size:\s*([^;]+);/g)].map(([, size]) => size!);
    expect(sizes.length).toBeGreaterThan(12);
    for (const size of sizes) {
      const points = /^calc\((\d+) \* var\(--pt\)\)$/.exec(size) ?? /^(\d+)px$/.exec(size);
      expect(Number(points?.[1]), size).toBeGreaterThanOrEqual(16);
    }
    for (const [, height] of css.matchAll(/min-height:\s*(\d+)px/g)) {
      expect(Number(height)).toBeGreaterThanOrEqual(48);
    }
    expect(css).toMatch(/\.handed \.hpill \{\s*height: 48px;/);
  });
});

describe('handing the phone over, and getting it back', () => {
  let tabs: { container: HTMLElement; started: Started }[] = [];

  beforeEach(async () => {
    await Promise.all([loadKeys(), loadLogs(), loadFamily(), loadHanded()]);
  });
  afterEach(() => {
    closeAll();
    vi.restoreAllMocks();
  });

  const closeAll = () => {
    for (const { started, container } of tabs) {
      started.destroy();
      container.remove();
    }
    tabs = [];
  };
  async function open(adapter: StorageAdapter): Promise<HTMLElement> {
    const container = document.createElement('div');
    document.body.append(container);
    const started = await startBench({
      container,
      adapter,
      now: () => clock,
      confirm: () => true,
      iterations: 1000,
    });
    tabs.push({ container, started });
    return container;
  }
  /** The board's day, with Sam and Alex, and a task running if asked. */
  async function holding(scenario: 'example' | 'empty' = 'empty'): Promise<StorageAdapter> {
    const adapter = memoryStorageAdapter();
    const document = createDocument({ now: clock });
    const child = (nickname: string, more: object) => ({
      nickname,
      ageBand: '6-11',
      createdAt: `2026-11-2${nickname.length}T08:00:00.000Z`,
      modules: {},
      ...more,
    });
    await adapter.write(
      KEY,
      JSON.stringify({
        ...document,
        domains: loadScenario(migrateApp(document.domains, clock), scenario, clock),
        family: {
          children: {
            c_1: child('Sam', { firstThen: { first: 'Shoes', then: 'Tablet' } }),
            c_2: child('Alex', { firstThen: { first: 'Teeth', then: 'Story' } }),
          },
        },
      }),
    );
    return adapter;
  }
  const maybe = (at: HTMLElement, id: string) => at.querySelector<HTMLElement>(`[id="${id}"]`);
  const press = (at: HTMLElement, ...ids: string[]) => {
    for (const id of ids) {
      const node = maybe(at, id);
      if (!node) throw new Error(`No ${id} on: ${at.textContent!.slice(0, 200)}`);
      node.click();
    }
  };
  const until = (at: HTMLElement, id: string) =>
    vi.waitFor(() => expect(maybe(at, id)).not.toBeNull(), { timeout: 5000 });
  const soon = (ms: number) => new Promise((done) => setTimeout(done, ms));
  const type = (at: HTMLElement, id: string, text: string) => {
    const field = maybe(at, id) as HTMLInputElement;
    field.value = text;
    field.dispatchEvent(new Event('input', { bubbles: true }));
  };
  async function setCode(at: HTMLElement): Promise<void> {
    press(at, 'k-set');
    type(at, 'ts-field', CODE);
    type(at, 'k-two', CODE);
    press(at, 'k-go');
  }
  const toSam = (at: HTMLElement) => press(at, 't-tools', 'tl-family', 'c-c_1');
  /** With a passcode, on Sam's page. */
  async function ready(adapter: StorageAdapter): Promise<HTMLElement> {
    const at = await open(adapter);
    press(at, 'b-me', 'm-settings', 'k-passcode');
    await setCode(at);
    await until(at, 'k-lock');
    toSam(at);
    return at;
  }
  const handOver = async (at: HTMLElement) => {
    press(at, 'k-hand');
    await until(at, 'h-timer');
  };
  const giveBack = async (at: HTMLElement, code = CODE) => {
    if (maybe(at, 'h-leave')) press(at, 'h-leave');
    type(at, 'h-code', code);
    press(at, 'h-enter');
  };

  it('is refused without a passcode, with the way to set one', async () => {
    const at = await open(await holding());
    toSam(at);
    expect(maybe(at, 'k-hand')).toBeNull();
    expect(at.textContent).toContain(FAMILY.needCode);
    expect(nameOf(maybe(at, 'm-passcode')!)).toBe('Set a passcode');
    press(at, 'm-passcode');
    expect(at.querySelector('h1')!.textContent).toBe('Passcode');
    await setCode(at);
    // Set, it is back where it was asked for.
    await until(at, 'k-hand');
    expect(at.querySelector('h1')!.textContent).toBe('Sam');
    expect(nameOf(maybe(at, 'k-hand')!)).toBe('Hand to Sam');
    expect(at.textContent).not.toContain(FAMILY.needCode);
    expect(at.textContent).toContain(FAMILY.handLine);
  });

  it('leaves nothing of anybody else’s on the page or open behind it', async () => {
    const adapter = await holding('example');
    const at = await ready(adapter);
    await handOver(at);
    expect(readText(document.body)).toBe(
      'SamTimerWhat is happeningFirst and thenYour starsGive it back',
    );
    press(at, 'h-pair');
    expect(readText(document.body)).toContain('Shoes');
    expect(document.body.textContent).not.toMatch(/Teeth|Alex|school|Tools|Settings/);
    // What is stored is sealed, and what says the phone is out says nothing about a child.
    expect(await adapter.read(KEY)).toContain('"enc"');
    expect(await adapter.read(OUT)).toMatch(/^2026-11-24 [A-Za-z0-9+/=]+$/);
  });

  it('comes back only for the passcode, to where it was handed over from', async () => {
    const adapter = await holding();
    const at = await ready(adapter);
    await handOver(at);
    const sealed = await adapter.read(KEY);
    await giveBack(at, '999999');
    await vi.waitFor(() => expect(at.textContent).toContain(CHILD.gate.wrong), { timeout: 5000 });
    expect(maybe(at, 't-tools')).toBeNull();
    expect(await adapter.read(KEY)).toBe(sealed);
    expect(await adapter.read(OUT)).not.toBeNull();
    await giveBack(at);
    await until(at, 'k-hand');
    expect(at.querySelector('h1')!.textContent).toBe('Sam');
    expect(await adapter.read(OUT)).toBeNull();
    // And it can be handed over again, on four rows and a timer set afresh.
    await handOver(at);
    expect((at.querySelector('.hrun') as HTMLElement).hidden).toBe(true);
  });

  it('is never undone by being left, however long for', async () => {
    const at = await ready(await holding());
    await handOver(at);
    for (const state of ['hidden', 'visible']) {
      Object.defineProperty(document, 'visibilityState', { configurable: true, value: state });
      document.dispatchEvent(new Event('visibilitychange'));
      clock = new Date(clock.getTime() + 60 * 60_000);
    }
    await new Promise((soon) => setTimeout(soon, 30));
    expect(maybe(at, 'h-timer')).not.toBeNull();
  });

  it('opens on the way back when the page is loaded again, with nothing to delete', async () => {
    const adapter = await holding();
    await handOver(await ready(adapter));
    closeAll();
    const at = await open(adapter);
    await until(at, 'h-code');
    expect(controls(at).map(nameOf)).toEqual(['Parent code', 'Continue']);
    await giveBack(at, '000000');
    await vi.waitFor(() => expect(at.textContent).toContain(CHILD.gate.wrong), { timeout: 5000 });
    await giveBack(at);
    await until(at, 't-tools');
    closeAll();
    // Given back, it is the ordinary lock again.
    expect((await open(adapter)).textContent).toContain(LOCK.title);
  });

  it('is the ordinary lock from the next day, for a parent who has forgotten the code', async () => {
    const adapter = await holding();
    await handOver(await ready(adapter));
    closeAll();
    clock = new Date('2026-11-25T03:30:00');
    const night = await open(adapter);
    await until(night, 'h-code');
    closeAll();
    clock = new Date('2026-11-25T07:00:00');
    const at = await open(adapter);
    await until(at, 'k-passcode');
    press(at, 'k-forgotten', 'k-again', 'k-again-yes');
    await until(at, 't-tools');
    expect(await adapter.read(OUT)).toBeNull();
  });

  it('shuts what another tab has open, and takes "Start again" off its lock', async () => {
    const adapter = await holding();
    const one = await ready(adapter);
    const locked = await open(adapter);
    await until(locked, 'k-passcode');
    const opened = await open(adapter);
    await until(opened, 'k-passcode');
    type(opened, 'k-passcode', CODE);
    press(opened, 'k-unlock');
    await until(opened, 't-tools');
    await handOver(one);
    const event = Object.assign(new Event('storage'), { key: OUT });
    window.dispatchEvent(event);
    await until(locked, 'h-code');
    await until(opened, 'h-code');
    expect(maybe(locked, 'k-forgotten')).toBeNull();
    expect(maybe(opened, 't-tools')).toBeNull();
    // The one the child has is as it was.
    expect(maybe(one, 'h-timer')).not.toBeNull();
  });

  it('shuts a tab that was open before there was a passcode', async () => {
    const adapter = await holding();
    const older = await open(adapter);
    toSam(older);
    await handOver(await ready(adapter));
    window.dispatchEvent(Object.assign(new Event('storage'), { key: OUT }));
    await until(older, 'h-code');
    expect(maybe(older, 't-tools')).toBeNull();
  });

  it('is the ordinary lock from the next day on a page left open too, once it is asked for', async () => {
    const adapter = await holding();
    const at = await ready(adapter);
    await handOver(at);
    clock = new Date('2026-11-25T09:00:00');
    window.dispatchEvent(new Event('focus'));
    await soon(30);
    // Still the child's, until somebody wants to give it back.
    expect(maybe(at, 'h-timer')).not.toBeNull();
    press(at, 'h-leave');
    await until(at, 'k-forgotten');
    // Whoever has it may still be the child, so what a browser has saved does not open it.
    const kind = () => (maybe(at, 'k-passcode') as HTMLInputElement).type;
    expect(kind()).toBe('text');
    expect(maybe(at, 'k-passcode')!.classList.contains('typed')).toBe(true);
    type(at, 'k-passcode', CODE);
    press(at, 'k-unlock');
    await until(at, 't-tools');
    expect(await adapter.read(OUT)).toBeNull();
    // Given back, it is a password like any other.
    press(at, 'b-me', 'm-settings', 'k-passcode', 'k-lock');
    await vi.waitFor(() => expect(kind()).toBe('password'), { timeout: 5000 });
  });

  it('is the ordinary lock from the next day where the way back was left showing', async () => {
    const adapter = await holding();
    const at = await ready(adapter);
    await handOver(at);
    press(at, 'h-leave');
    window.dispatchEvent(new Event('focus'));
    await soon(30);
    expect(maybe(at, 'h-code')).not.toBeNull();
    clock = new Date('2026-11-25T09:00:00');
    window.dispatchEvent(new Event('focus'));
    await until(at, 'k-forgotten');
  });

  it('does not happen where a page loaded again would not know of it', async () => {
    const kept = await holding();
    const adapter: StorageAdapter = {
      ...kept,
      write: async (key, value) => {
        if (key === OUT) throw new DOMException('full', 'QuotaExceededError');
        await kept.write(key, value);
      },
    };
    const at = await ready(adapter);
    press(at, 'k-hand');
    await until(at, 'k-hand-not');
    expect(maybe(at, 'k-hand-not')!.textContent).toBe(FAMILY.handNotSaved);
    expect(maybe(at, 't-tools')).not.toBeNull();
  });

  it('puts the parent’s page back with something to read from', async () => {
    const at = await ready(await holding());
    await handOver(at);
    await giveBack(at);
    await until(at, 'k-hand');
    await vi.waitFor(() => expect(document.activeElement).toBe(at.querySelector('h1')));
  });

  it('pauses a task that is running, and says so first', async () => {
    const adapter = await holding('example');
    const at = await ready(adapter);
    expect(at.textContent).toContain(FAMILY.handPauses);
    await handOver(at);
    await giveBack(at);
    await until(at, 'k-hand');
    expect(at.textContent).not.toContain(FAMILY.handPauses);
  });

  it('does not happen where what is here cannot be saved, and says so', async () => {
    const kept = await holding('example');
    let full = false;
    const adapter: StorageAdapter = {
      ...kept,
      write: async (key, value) => {
        if (full) throw new DOMException('full', 'QuotaExceededError');
        await kept.write(key, value);
      },
    };
    const at = await ready(adapter);
    full = true;
    press(at, 'k-hand');
    await until(at, 'k-hand-not');
    expect(maybe(at, 'k-hand-not')!.textContent).toBe(FAMILY.handNotSaved);
    // Still running, and still the parent's.
    expect(at.textContent).toContain(FAMILY.handPauses);
    expect(maybe(at, 't-tools')).not.toBeNull();
    expect(await kept.read(OUT)).toBeNull();
    // It is said until the page is left, and it can be tried again.
    press(at, 'b-back', 'c-c_1');
    expect(maybe(at, 'k-hand-not')).toBeNull();
    full = false;
    await handOver(at);
  });
});
