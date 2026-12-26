// The animated path (src/bench/moves.ts; plan section 14, phase B): gated on
// data-motion=full, the Reduce Motion path left as it was, and every motion
// ending on exactly the page the Reduce Motion path leaves.
//
// jsdom has no Web Animations, so a stub stands in for element.animate: it
// records what it is asked to play and finishes when the motion's own timer
// says so. jsdom lays nothing out either, so these hold the page, not its
// geometry; the comparison harness holds the geometry, within 1 pt.

import * as model from '../../src/domains/tasks';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FOCUS_FADE_MS, MORPH_MS, TAP_GUARD } from '../../src/bench/app';
import {
  END_PAD,
  SHEET_RESPONSE,
  springAt,
  springCurve,
  springDuration,
} from '../../src/bench/motion';
import { DROP_MS, REWRAP, START_OUT, TAP_MS, TAP_RATE } from '../../src/bench/moves';
import type { AppDomains } from '../../src/app/state';
import {
  BOARD_STOPS,
  button,
  fly,
  historyDepth,
  layOut,
  mount,
  press,
  pull,
  settle,
  stateOf,
  type Mounted,
  unmount,
  toDay,
  toRoutines,
  toTasks,
} from './mount';

const TUE_1005 = '2026-11-24T10:05:00';
const TUE_0958 = '2026-11-24T09:58:00';
const HANDLE = 'Next, in 25 minutes: 10:30, Call the dentist. Rest of today';

interface Played {
  el: Element;
  frames: Keyframe[];
  options: KeyframeAnimationOptions;
  /** Cancelled: the motion it belongs to has ended. */
  cancelled: boolean;
}

let played: Played[] = [];
const original = Object.getOwnPropertyDescriptor(Element.prototype, 'animate');

beforeEach(() => {
  played = [];
  Object.defineProperty(Element.prototype, 'animate', {
    configurable: true,
    writable: true,
    value(this: Element, frames: Keyframe[], options: KeyframeAnimationOptions) {
      const one: Played = { el: this, frames, options, cancelled: false };
      played.push(one);
      return {
        cancel() {
          one.cancelled = true;
        },
      };
    },
  });
});

afterEach(() => {
  unmount();
  vi.restoreAllMocks();
  if (original) Object.defineProperty(Element.prototype, 'animate', original);
  else delete (Element.prototype as { animate?: unknown }).animate;
});

/**
 * The board's layout, as layOut gives it, and the drawer drawn where it
 * rests, or at `drawn` while a test says a motion has it elsewhere.
 */
function layDrawer(m: () => Mounted | undefined): { drawn: number | undefined } {
  layOut();
  const at = { drawn: undefined as number | undefined };
  const laid = vi.mocked(Element.prototype.getBoundingClientRect);
  const board = laid.getMockImplementation()!;
  laid.mockImplementation(function (this: Element) {
    const mounted = m();
    if (mounted && this.classList.contains('drawer') && this.parentElement === mounted.container) {
      const top = at.drawn ?? BOARD_STOPS[mounted.container.dataset['drawer'] ?? 'folded'] ?? 0;
      return {
        top,
        bottom: top + 844,
        left: 0,
        right: 390,
        width: 390,
        height: 844,
        x: 0,
        y: top,
        toJSON: () => ({}),
      } as DOMRect;
    }
    return board.call(this);
  });
  return at;
}

const reduced = (state: AppDomains): AppDomains => ({
  ...state,
  bench: { ...state.bench, settings: { ...state.bench.settings, motion: 'reduced' } },
});

/** A motion starts in the same task as the tap that changed the page, before it is drawn. */
const drawn = () => new Promise<void>((resolve) => queueMicrotask(resolve));

/** Every motion and every Reduce Motion fade over, and the hand still a while. */
function over(m: Mounted): void {
  settle(m, 2000);
  vi.advanceTimersByTime(Math.max(1000, DROP_MS + 100));
}

/**
 * The page as it is: every layer as built, where focus is, history, and
 * the record. The app's own two attributes for the path it is on, and
 * nothing else, differ.
 */
function page(m: Mounted): string {
  const active = document.activeElement;
  return JSON.stringify({
    html: m.container.innerHTML,
    focus: active instanceof HTMLElement ? active.id || active.className : null,
    depth: historyDepth(),
    // The record, but for the setting that chose the path.
    state: { ...stateOf(m), bench: { ...stateOf(m).bench, settings: undefined } },
    attrs: [...m.container.attributes]
      .filter((a) => !['data-motion', 'data-anim'].includes(a.name))
      .map((a) => `${a.name}=${a.value}`),
  });
}

/** Nothing a motion drew or set is left. */
function nothingLeft(m: Mounted): void {
  expect(m.container.querySelector('.morph')?.childElementCount).toBe(0);
  expect(m.container.querySelector('.ghostscreen')?.childElementCount).toBe(0);
  expect(m.container.querySelector('.mframe, .mdrawer, .mghost, .mtick')).toBeNull();
  expect(m.container.querySelector('[style*="will-change"]')).toBeNull();
  expect(m.container.dataset['flight']).toBeUndefined();
}

/**
 * What a motion draws takes no tap, in its own layers or out of them: a tap
 * in the middle of one reaches the page as it already is.
 */
function drawnOnly(m: Mounted): void {
  const drawnNodes = m.container.querySelectorAll<HTMLElement>(
    '.mframe, .mdrawer, .mghost, .morph > *, .ghostscreen > *',
  );
  for (const node of drawnNodes) {
    expect(node.closest('[inert]') !== null || node.style.pointerEvents === 'none').toBe(true);
  }
}

type Step = (m: Mounted) => void | Promise<void>;

/**
 * The same steps on both paths. After each, once everything is over, the
 * page on the animated path is the page on the Reduce Motion path.
 */
async function bothWays(at: string, scenario: Parameters<typeof mount>[1], steps: Step[]) {
  const pages: { reduced: string[]; full: string[]; calls: number[] } = {
    reduced: [],
    full: [],
    calls: [],
  };
  for (const way of ['reduced', 'full'] as const) {
    const m = await mount(at, scenario, way === 'reduced' ? reduced : undefined);
    expect(m.container.dataset['motion']).toBe(way);
    settle(m);
    for (const step of steps) {
      const before = played.length;
      await step(m);
      await drawn();
      if (way === 'full') {
        pages.calls.push(played.length - before);
        drawnOnly(m);
      }
      over(m);
      if (way === 'full') nothingLeft(m);
      pages[way].push(page(m));
    }
    unmount();
  }
  pages.full.forEach((full, i) => {
    const want = pages.reduced[i] ?? '';
    if (full === want) return;
    let at = 0;
    while (at < full.length && full[at] === want[at]) at++;
    throw new Error(
      `step ${i}: differs at ${at}:\n full:    ${full.slice(at - 120, at + 200)}\n reduced: ${want.slice(at - 120, at + 200)}`,
    );
  });
  return pages;
}

describe('the animated path is gated on data-motion=full', () => {
  it('plays nothing, and marks nothing, under Reduce Motion, whatever the browser can do', async () => {
    const m = await mount(TUE_1005, 'example', reduced);
    expect(m.container.hasAttribute('data-anim')).toBe(false);
    press(m.container, HANDLE);
    await drawn();
    press(m.container, 'Hide the rest of today');
    await drawn();
    settle(m);
    press(m.container, /^Now: Write the question/);
    await drawn();
    press(m.container, 'Back to Today');
    await drawn();
    press(m.container, 'Write it down');
    await drawn();
    expect(played).toEqual([]);
    expect(m.container.querySelector('.morph')?.childElementCount).toBe(0);
  });

  it('follows the phone’s own Reduce Motion while Settings says “As the phone”', async () => {
    const had = Object.getOwnPropertyDescriptor(window, 'matchMedia');
    try {
      for (const reduce of [true, false]) {
        Object.defineProperty(window, 'matchMedia', {
          configurable: true,
          value: (query: string) => ({
            matches: reduce && query === '(prefers-reduced-motion: reduce)',
            media: query,
            onchange: null,
            addEventListener() {},
            removeEventListener() {},
            addListener() {},
            removeListener() {},
            dispatchEvent: () => false,
          }),
        });
        const m = await mount(TUE_0958, 'notStarted');
        expect(stateOf(m).bench.settings.motion).not.toBe('reduced');
        expect(m.container.dataset['motion']).toBe(reduce ? 'reduced' : 'full');
        expect(m.container.hasAttribute('data-anim')).toBe(!reduce);
        settle(m);
        const before = played.length;
        press(m.container, 'Start');
        await drawn();
        expect(since(before).length > 0, `reduce ${reduce}`).toBe(!reduce);
        over(m);
        unmount();
      }
    } finally {
      if (had) Object.defineProperty(window, 'matchMedia', had);
      else delete (window as { matchMedia?: unknown }).matchMedia;
    }
  });

  it('with motion on, the app says so, and a tap plays its way', async () => {
    let mounted: Mounted | undefined;
    layDrawer(() => mounted);
    const m = await mount(TUE_1005);
    mounted = m;
    expect(m.container.hasAttribute('data-anim')).toBe(true);
    press(m.container, HANDLE);
    await drawn();
    expect(played.length).toBeGreaterThan(0);
    // The drawer on the drawer spring, from where it was drawn.
    const drawer = played.find((p) => p.el === m.container.querySelector('.drawer'));
    expect(drawer?.options.easing).toMatch(/^(linear\(|cubic-bezier\()/);
    expect(drawer?.frames).toEqual([
      { transform: 'translate(0px, 684px) scale(1, 1)' },
      { transform: 'translate(0px, 60px) scale(1, 1)' },
    ]);
    // And the lantern and the capsule as one layer: pictures, and a frame.
    expect(m.container.querySelector('.morph .mframe')).not.toBeNull();
    for (const node of m.container.querySelectorAll('.morph > *')) {
      expect(
        node.getAttribute('aria-hidden') === 'true' || node.closest('[aria-hidden="true"]'),
      ).toBeTruthy();
    }
    over(m);
    nothingLeft(m);
  });

  it('leaves the Reduce Motion path’s own fades as they were, and draws its own in their place', async () => {
    for (const way of ['reduced', 'full'] as const) {
      const m = await mount(TUE_0958, 'notStarted', way === 'reduced' ? reduced : undefined);
      settle(m);
      press(m.container, 'Start');
      const lantern = m.container.querySelector('.screen .lantern')!;
      // Lighting on Start: a 150 ms colour change, or the sentence growing into the step.
      expect(lantern.classList.contains('lighting')).toBe(way === 'reduced');
      over(m);
      await drawn();
      const before = played.length;
      press(m.container, 'Tools');
      await drawn();
      // Another tab is there at once either way: nothing fades up, and nothing travels.
      expect(m.container.querySelector('.screen .body.tools')).not.toBeNull();
      expect(m.container.querySelector('.screen > .enter')).toBeNull();
      expect(since(before)).toEqual([]);
      over(m);
      m.container.querySelector<HTMLElement>('.body.tools .rowbtn')!.click();
      // A page pushed on the tab fades, or slides.
      expect(m.container.querySelector('.screen > .enter') !== null).toBe(way === 'reduced');
      await drawn();
      expect(m.container.querySelector('.ghostscreen')!.childElementCount).toBe(
        way === 'reduced' ? 0 : 1,
      );
      over(m);
      unmount();
    }
  });

  it('without Web Animations, motion on is the Reduce Motion page', async () => {
    delete (Element.prototype as { animate?: unknown }).animate;
    const m = await mount(TUE_1005);
    expect(m.container.dataset['motion']).toBe('full');
    expect(m.container.hasAttribute('data-anim')).toBe(false);
    press(m.container, HANDLE);
    await drawn();
    expect(m.container.querySelector('.morph')?.childElementCount).toBe(0);
  });
});

describe('every motion ends on the Reduce Motion path’s page', () => {
  it('the drawer opened and folded by a tap, with the lantern and the capsule', async () => {
    const { calls } = await bothWays(TUE_1005, 'example', [
      (m) => press(m.container, HANDLE),
      (m) => press(m.container, 'Hide the rest of today'),
    ]);
    expect(calls.every((n) => n > 0)).toBe(true);
  });

  it('All tasks opened from Today, and Today come back to', async () => {
    const { calls } = await bothWays(TUE_1005, 'example', [
      (m) => toTasks(m.container),
      (m) => toDay(m.container),
    ]);
    expect(calls.every((n) => n > 0)).toBe(true);
  });

  it('the capsule grown into Focus and back, and the lantern into Focus and back', async () => {
    const { calls } = await bothWays(TUE_1005, 'example', [
      (m) => toRoutines(m.container),
      (m) => press(m.container, /^Now: Write the question/),
      (m) => press(m.container, 'Back to Routines'),
      (m) => toDay(m.container),
      (m) => press(m.container, /^Now: Write the question/),
      (m) => press(m.container, 'Back to Today'),
    ]);
    expect(calls.every((n) => n > 0)).toBe(true);
  });

  it('capture opened from Today, saved, and the Next line’s words changed in place', async () => {
    const { calls } = await bothWays(TUE_1005, 'example', [
      (m) => press(m.container, 'Write it down'),
      (m) => {
        const field = m.container.querySelector<HTMLInputElement>('#c-field')!;
        field.value = 'Ask Ana about Friday';
        field.dispatchEvent(new Event('input', { bubbles: true }));
      },
      (m) => press(m.container, 'Save'),
    ]);
    expect(calls[0]).toBeGreaterThan(0);
    expect(calls[2]).toBeGreaterThan(0);
  });

  it('capture opened over a place and closed', async () => {
    await bothWays(TUE_1005, 'example', [
      (m) => toTasks(m.container),
      (m) => press(m.container, 'Write it down'),
      (m) => press(m.container, 'Close'),
    ]);
  });

  it('Start, Step done, Pause and Resume on Today', async () => {
    const { calls } = await bothWays(TUE_0958, 'notStarted', [
      (m) => press(m.container, 'Start'),
      (m) => press(m.container, /^Step done/),
      (m) => press(m.container, 'Pause'),
      (m) => press(m.container, 'Resume'),
    ]);
    expect(calls.every((n) => n > 0)).toBe(true);
  });

  it('Step done in Focus', async () => {
    const { calls } = await bothWays(TUE_1005, 'example', [
      (m) => press(m.container, /^Now: Write the question/),
      (m) => press(m.container, /^Step done/),
    ]);
    expect(calls[1]).toBeGreaterThan(0);
  });

  it('a page pushed on a tab and popped', async () => {
    const { calls } = await bothWays(TUE_1005, 'example', [
      (m) => toTasks(m.container),
      (m) => {
        m.container.querySelector<HTMLElement>('.body.tasks .rowbtn')!.click();
      },
      (m) => press(m.container, 'Back to Tasks'),
    ]);
    expect(calls[1]).toBeGreaterThan(0);
    expect(calls[2]).toBeGreaterThan(0);
  });

  it('the drawer pulled open and folded by a finger', async () => {
    layOut();
    await bothWays(TUE_1005, 'example', [
      (m) => {
        pull(m, button(m.container, HANDLE), [720, 600, 480, 300]);
        fly(m);
      },
      (m) => {
        pull(m, m.container.querySelector('#h-rest')!, [90, 400, 600, 700]);
        fly(m);
      },
    ]);
  });
});

/**
 * Whether a picture's element is drawn, by its own inline styles and its
 * ancestors' up to `root`: none at opacity 0 or display: none, and the
 * nearest visibility set on the way up decides.
 */
function seen(el: HTMLElement, root: HTMLElement): boolean {
  let visibility: string | undefined;
  for (let at: HTMLElement | null = el; at && at !== root.parentElement; at = at.parentElement) {
    if (at.style.opacity === '0' || at.style.display === 'none') return false;
    visibility ??= at.style.visibility || undefined;
  }
  return visibility !== 'hidden';
}

describe('nothing is drawn twice', () => {
  it('a page pushed from Today leaves without the lantern, which travels into the capsule', async () => {
    const m = await mount(TUE_1005);
    settle(m);
    press(m.container, 'Me');
    await drawn();
    const ghost = m.container.querySelector<HTMLElement>('.ghostscreen > .mghost');
    expect(ghost).not.toBeNull();
    // The lantern on its way, as one layer with the capsule…
    expect(m.container.querySelector('.morph .mframe')).not.toBeNull();
    // …and nothing of it in the page that slides away.
    const lantern = ghost!.querySelectorAll<HTMLElement>('.lantern, .lantern *');
    expect(lantern.length).toBeGreaterThan(0);
    for (const node of lantern) expect(seen(node, ghost!)).toBe(false);
    // What else was on Today goes with it.
    expect(seen(ghost!.querySelector<HTMLElement>('.hdr')!, ghost!)).toBe(true);
    over(m);
    nothingLeft(m);
  });
});

describe('the notice outside Tasks is where it stays', () => {
  it('comes and goes with nothing drawn on its way, the drawer being out of sight there', async () => {
    let mounted: Mounted | undefined;
    layDrawer(() => mounted);
    const m = await mount(TUE_1005);
    mounted = m;
    settle(m);
    press(m.container, 'Tools');
    const tapId = (id: string) => m.container.querySelector<HTMLElement>(`#${id}`)!.click();
    tapId('tl-exercise');
    tapId('k-minutes-20');
    await drawn();
    over(m);
    const notice = () => m.container.querySelector<HTMLElement>('.said #b-undo');
    const mine = (before: number) =>
      since(before).filter((one) => one.el.matches('.drawer, .foot, .mdrawer, .mdrawer *'));
    for (const go of [() => tapId('k-add'), () => notice()!.click()]) {
      const before = played.length;
      const there = notice() !== null;
      go();
      await drawn();
      expect(notice() !== null).toBe(!there);
      expect(mine(before)).toEqual([]);
      expect(m.container.querySelector('.mdrawer')).toBeNull();
      over(m);
      nothingLeft(m);
    }
  });
});

describe('the capsule is drawn once', () => {
  it('opening capture over a place, the capsule riding the sheet waits for its picture to rise', async () => {
    const m = await mount(TUE_1005);
    settle(m);
    toTasks(m.container);
    await drawn();
    over(m);
    press(m.container, 'Write it down');
    await drawn();
    const ride = m.container.querySelector<HTMLElement>('.sheet-layer[data-capture] .c-ride');
    expect(ride).not.toBeNull();
    // Its picture rises from the slot, in the sheet's layer…
    const pictures = [...m.container.querySelectorAll<HTMLElement>('.sheet-layer > .capsule')];
    expect(pictures).toHaveLength(1);
    // …and neither the capsule in the slot nor the one riding the sheet shows meanwhile.
    expect(ride!.style.opacity).toBe('0');
    expect(m.container.querySelector<HTMLElement>('.dock .capsule')!.style.opacity).toBe('0');
    over(m);
    nothingLeft(m);
    expect(ride!.hasAttribute('style')).toBe(false);
  });
});

describe('a sheet is one solid thing', () => {
  const REST = 280;
  /** The disc in its place, and a sheet where it rests over the keyboard. */
  function sheetBoxes(): void {
    layOut();
    const laid = vi.mocked(Element.prototype.getBoundingClientRect);
    const board = laid.getMockImplementation()!;
    const box = (x: number, y: number, w: number, h: number) =>
      ({ x, y, left: x, top: y, width: w, height: h, right: x + w, bottom: y + h }) as DOMRect;
    laid.mockImplementation(function (this: Element) {
      if (this.classList.contains('app')) return box(0, 0, 390, 844);
      if (this.classList.contains('capture') && this.closest('.dock')) return box(302, 606, 64, 64);
      if (this.classList.contains('c-panel')) return box(0, REST, 390, 844 - REST);
      return board.call(this);
    });
  }
  const CAPTURE = '.sheet-layer[data-capture]';
  const PAGES = '.sheet-layer:not([data-capture])';
  const panelOf = (m: Mounted, layer: string) =>
    m.container.querySelector<HTMLElement>(`${layer} .c-panel`)!;
  /** How the panel itself goes: how far down it starts and ends, and nothing but that. */
  function way(mine: Played[], panel: Element): [number, number] {
    const own = mine.filter((p) => p.el === panel);
    expect(own).toHaveLength(1);
    const ys = own[0]!.frames.map((frame) => {
      expect(Object.keys(frame).filter((key) => key !== 'offset')).toEqual(['transform']);
      return Number(/translate\(0px, ([-\d.]+)px\)/.exec(String(frame['transform']))![1]);
    });
    // What it is in does not fade either.
    for (const p of mine) {
      if (p.frames.some((f) => 'opacity' in f)) expect(p.el.contains(panel)).toBe(false);
    }
    return [ys[0]!, ys[ys.length - 1]!];
  }
  /** A pull on the sheet's top band, let go `by` px down after `ms`. */
  function pulled(panel: HTMLElement, by: number, ms: number): void {
    const head = panel.querySelector('.c-head')!;
    const event = (type: string, y: number, at: number) => {
      const one = new MouseEvent(type, { bubbles: true, clientY: y });
      Object.defineProperty(one, 'timeStamp', { value: at });
      return one;
    };
    head.dispatchEvent(event('pointerdown', 300, 1000));
    for (let i = 1; i <= 8; i++) {
      panel.dispatchEvent(event('pointermove', 300 + (by * i) / 8, 1000 + (ms * i) / 8));
    }
    panel.dispatchEvent(event('pointerup', 300 + by, 1000 + ms));
  }

  for (const [what, layer, open] of [
    ['capture', CAPTURE, (m: Mounted) => press(m.container, 'Write it down')],
    ['a page’s sheet', PAGES, (m: Mounted) => press(m.container, 'More')],
  ] as const) {
    const opened = async (): Promise<Mounted> => {
      sheetBoxes();
      const m = await mount(TUE_1005);
      settle(m);
      if (layer === PAGES) {
        toTasks(m.container);
        await drawn();
        over(m);
        m.container
          .querySelector<HTMLElement>('.screen .taskrow .rowbtn, .screen .rowbtn')!
          .click();
        await drawn();
        over(m);
      }
      return m;
    };

    it(`${what} rises whole from under the screen, with its words on it`, async () => {
      const m = await opened();
      const before = played.length;
      open(m);
      await drawn();
      const [from, to] = way(since(before), panelOf(m, layer));
      expect(REST + from).toBeGreaterThanOrEqual(844);
      expect(to).toBe(0);
      over(m);
      nothingLeft(m);
    });

    it(`${what} pulled down goes on from where the finger let it go, at the finger’s speed`, async () => {
      const m = await opened();
      const easings: string[] = [];
      for (const [by, ms] of [
        [120, 1200],
        [120, 100],
      ] as const) {
        open(m);
        await drawn();
        over(m);
        const panel = panelOf(m, layer);
        const before = played.length;
        pulled(panel, by, ms);
        // Let go, it is where the finger left it until it is drawn from there.
        expect(panel.style.transform).toBe(`translateY(${by}px)`);
        await drawn();
        const mine = since(before);
        const [from, to] = way(mine, panel);
        expect(from).toBe(by);
        expect(REST + to).toBeGreaterThanOrEqual(844);
        easings.push(String(mine.find((p) => p.el === panel)!.options.easing));
        over(m);
        nothingLeft(m);
      }
      // A flick leaves faster than a slow pull let go of at the same place.
      expect(easings[0]).not.toBe(easings[1]);
    });

    it(`${what} pulled a little way goes back up from there`, async () => {
      const m = await opened();
      open(m);
      await drawn();
      over(m);
      const panel = panelOf(m, layer);
      const before = played.length;
      pulled(panel, 40, 1200);
      await drawn();
      expect(panel.style.transform).toBe('');
      expect(since(before).map((p) => [p.el, p.frames])).toEqual([
        [panel, [{ transform: 'translateY(40px)' }, { transform: 'none' }]],
      ]);
      expect(panel.closest('[data-leaving]')).toBeNull();
    });
  }
});

/** What was played from `before` on. */
const since = (before: number) => played.slice(before);

/** A fade's opacity `ms` into its motion, from the keyframes it was played with. */
function opacityAt(one: Played, ms: number): number {
  const duration = Number(one.options.duration);
  const at = Math.min(1, Math.max(0, ms / duration));
  const frames = one.frames.map((f) => [Number(f.offset), Number(f.opacity)] as const);
  let value = frames[0]?.[1] ?? 1;
  for (let i = 1; i < frames.length; i++) {
    const [o0, v0] = frames[i - 1]!;
    const [o1, v1] = frames[i]!;
    if (at >= o1) value = v1;
    else if (at > o0) return v0 + ((v1 - v0) * (at - o0)) / (o1 - o0);
  }
  return value;
}

describe('a step that wraps in Focus travels as one line', () => {
  /** Focus's step laid out on two lines, as “Write the question” is at 44 pt. */
  function twoLines(): void {
    layOut();
    const laid = vi.mocked(Element.prototype.getBoundingClientRect);
    const board = laid.getMockImplementation()!;
    laid.mockImplementation(function (this: Element) {
      if (this.classList.contains('fstep') && this.closest('.focus')) {
        return {
          x: 24,
          y: 140,
          left: 24,
          top: 140,
          width: 342,
          height: 100,
          right: 366,
          bottom: 240,
          toJSON: () => ({}),
        } as DOMRect;
      }
      return board.call(this);
    });
  }

  /** What the step is drawn as, `ms` into the motion: each picture of it that shows, and on how many lines. */
  function stepDrawn(m: Mounted, mine: Played[], ms: number): ('one' | 'two')[] {
    const pictures = [
      ...m.container.querySelectorAll<HTMLElement>('.morph > .fstep, .morph > .step'),
    ];
    return pictures
      .filter((pic) => {
        const fade = mine.find((p) => p.el === pic && p.frames.some((f) => 'opacity' in f));
        return fade ? opacityAt(fade, ms) > 0.01 : true;
      })
      .map((pic) =>
        pic.classList.contains('fstep') && pic.style.whiteSpace !== 'nowrap' ? 'two' : 'one',
      );
  }

  it('Step done in Focus: the finished step goes into the done line as one line', async () => {
    twoLines();
    const m = await mount(TUE_1005);
    settle(m);
    press(m.container, /^Now: Write the question/);
    await drawn();
    over(m);
    const before = played.length;
    press(m.container, /^Step done/);
    await drawn();
    const mine = since(before);
    const finished = (ms: number) =>
      [...m.container.querySelectorAll<HTMLElement>('.morph > .fstep')]
        .filter((pic) => pic.textContent?.includes('Write the question'))
        .filter((pic) => {
          const fade = mine.find((p) => p.el === pic && p.frames.some((f) => 'opacity' in f));
          return fade ? opacityAt(fade, ms) > 0.01 : true;
        })
        .map((pic) => (pic.style.whiteSpace === 'nowrap' ? 'one' : 'two'));
    expect(finished(0)).toContain('two');
    for (const ms of [120, 180, 240]) expect(finished(ms)).not.toContain('two');
    expect(finished(120)).toEqual(['one']);
    // The two drawings over each other only for a dissolve of two frames or so.
    let twice = 0;
    for (let ms = 0; ms <= 250; ms++) if (finished(ms).length > 1) twice++;
    expect(twice).toBeLessThanOrEqual(40);
    over(m);
    nothingLeft(m);
  });

  for (const from of ['capsule', 'lantern'] as const) {
    it(`between Focus and the ${from}, on two lines only near Focus, either way`, async () => {
      twoLines();
      const m = await mount(TUE_1005);
      settle(m);
      if (from === 'capsule') {
        toRoutines(m.container);
        await drawn();
        over(m);
      }
      let before = played.length;
      press(m.container, /^Now: Write the question/);
      await drawn();
      let mine = since(before);
      // Opening, it is one line most of the way, and two once there.
      expect(stepDrawn(m, mine, 60)).not.toContain('two');
      expect(stepDrawn(m, mine, 60).length).toBeGreaterThan(0);
      expect(stepDrawn(m, mine, springDuration())).toEqual(['two']);
      // Drawn twice, the one line over the two, only for a dissolve of two
      // frames or so: two layers of white text at once read grey and double.
      const twice = (played: Played[]) => {
        let ms = 0;
        for (let at = 0; at <= springDuration(); at++)
          if (stepDrawn(m, played, at).length > 1) ms++;
        return ms;
      };
      expect(twice(mine)).toBeLessThanOrEqual(50);
      over(m);
      before = played.length;
      press(m.container, from === 'capsule' ? 'Back to Routines' : 'Back to Today');
      await drawn();
      mine = since(before);
      // Going back, the same in reverse: two lines only as it sets off.
      expect(stepDrawn(m, mine, 0)).toContain('two');
      expect(twice(mine)).toBeLessThanOrEqual(50);
      for (const ms of [120, 250, 400, springDuration()]) {
        expect(stepDrawn(m, mine, ms)).not.toContain('two');
        expect(stepDrawn(m, mine, ms).length).toBeGreaterThan(0);
      }
      over(m);
      nothingLeft(m);
    });
  }
});

describe('capture over Focus keeps the step to one line and the margin', () => {
  /**
   * Focus's step on two lines at rest, and on one raised above the sheet.
   * jsdom has no stylesheet: the step, a heading, has its default line of 28.8.
   */
  function focusLines(): void {
    layOut();
    const laid = vi.mocked(Element.prototype.getBoundingClientRect);
    const board = laid.getMockImplementation()!;
    const box = (x: number, y: number, w: number, h: number) =>
      ({ x, y, left: x, top: y, width: w, height: h, right: x + w, bottom: y + h }) as DOMRect;
    laid.mockImplementation(function (this: Element) {
      if (this.classList.contains('fstep') && this.closest('.focus')) {
        const raised = this.closest<HTMLElement>('.app')?.dataset['sheet'] === 'focus';
        return raised ? box(24, 144, 338, 29) : box(24, 140, 342, 58);
      }
      return board.call(this);
    });
  }
  const realStep = (m: Mounted) => m.container.querySelector('.focus .fstep')!;
  const capture = springCurve(SHEET_RESPONSE);
  /** The first ms at which capture's spring is `p` of the way. */
  const msAt = (p: number) => {
    let ms = 0;
    while (capture.at(ms) < p) ms++;
    return ms;
  };
  const scaleOf = (frame: Keyframe) =>
    /scale\(([\d.]+), ([\d.]+)\)/.exec(String(frame['transform']))?.slice(1).map(Number);

  it('carries each end’s drawing unscaled, and the two lines only near their own end, either way', async () => {
    focusLines();
    const m = await mount(TUE_1005);
    settle(m);
    press(m.container, /^Now: Write the question/);
    await drawn();
    over(m);
    for (const way of ['open', 'close'] as const) {
      const before = played.length;
      if (way === 'open') press(m.container, 'Write it down');
      else press(m.container, 'Close');
      await drawn();
      const mine = since(before);
      const step = realStep(m);
      const picture = m.container.querySelector('.morph > .fstep')!;
      for (const el of [step, picture]) {
        const moved = mine.filter((p) => p.el === el && p.frames.some((f) => 'transform' in f));
        expect(moved, way).toHaveLength(1);
        // Never scaled: at 44 on one line it would run past the margin.
        for (const frame of moved[0]!.frames) expect(scaleOf(frame), way).toEqual([1, 1]);
      }
      const shown = (el: Element, ms: number) => {
        const fade = mine.find((p) => p.el === el && p.frames.some((f) => 'opacity' in f));
        return fade ? opacityAt(fade, ms) > 0.01 : true;
      };
      // Opening, the picture is Focus's two lines and the real step the raised
      // one line; closing, the other way about.
      const [twoLines, oneLine] = way === 'open' ? [picture, step] : [step, picture];
      expect(shown(twoLines, way === 'open' ? 0 : DROP_MS)).toBe(true);
      expect(shown(oneLine, way === 'open' ? DROP_MS : 0)).toBe(true);
      // The two lines only near Focus, before the bar coming up under the
      // second line could reach it.
      const near = way === 'open' ? [msAt(REWRAP[1]), DROP_MS] : [0, msAt(1 - REWRAP[1])];
      for (let ms = near[0]!; ms <= near[1]!; ms += 4) {
        expect(shown(twoLines, ms), `${way} at ${ms} ms`).toBe(false);
      }
      // Drawn together for a dissolve of about three frames, not for the way.
      let both = 0;
      for (let ms = 0; ms <= DROP_MS; ms++) if (shown(step, ms) && shown(picture, ms)) both++;
      expect(both, way).toBeLessThanOrEqual(50);
      over(m);
      nothingLeft(m);
    }
  });

  it('leaves what is put away under the sheet where it is, gone before anything passes it', async () => {
    // As bench.css has it: raised, the done step, After this, the note and
    // +5 min are put away. jsdom has no stylesheet of its own.
    const rule = document.createElement('style');
    rule.textContent = [
      ".app[data-sheet='focus'] .fbody > .fdone { display: none; }",
      ".app[data-sheet='focus'] .fbody > .fafter { display: none; }",
      ".app[data-sheet='focus'] .fbody > .note { display: none; }",
      ".app[data-sheet='focus'] .frow > .pill { display: none; }",
    ].join('\n');
    document.head.append(rule);
    try {
      focusLines();
      const m = await mount(TUE_1005);
      settle(m);
      press(m.container, /^Now: Write the question/);
      await drawn();
      over(m);
      expect(m.container.querySelector('.focus .fdisc')).not.toBeNull();
      for (const way of ['Write it down', 'Close'] as const) {
        const before = played.length;
        press(m.container, way);
        await drawn();
        const mine = since(before);
        // The done step's disc, inside the line put away, has no place up there.
        const travelled = mine.filter(
          (p) => p.el.matches('.fdone, .fdone *') && p.frames.some((f) => 'transform' in f),
        );
        expect(travelled, way).toEqual([]);
        if (way === 'Write it down') {
          // Each fades where it stood, gone before the step, the bar and the
          // minutes come up through it.
          const pictures = [
            ...m.container.querySelectorAll('.morph > :is(.fdone, .fafter, .note, .pill)'),
          ];
          expect(pictures).toHaveLength(4);
          for (const pic of pictures) {
            const fade = mine.find((p) => p.el === pic && p.frames.some((f) => 'opacity' in f));
            expect(fade, pic.className).toBeDefined();
            expect(opacityAt(fade!, 40), pic.className).toBeLessThanOrEqual(0.01);
          }
        }
        over(m);
        nothingLeft(m);
      }
    } finally {
      rule.remove();
    }
  });
});

describe('Pause and Resume on Today', () => {
  it('fade only what changes: what is the same at both ends is not drawn twice', async () => {
    const m = await mount(TUE_1005);
    settle(m);
    for (const name of ['Pause', 'Resume']) {
      press(m.container, name);
      await drawn();
      const morph = m.container.querySelector('.morph')!;
      // Now and Paused, the bar, the minutes: their old look fades where they now stand…
      expect(morph.querySelector(':scope > .nowline')).not.toBeNull();
      // …and the title and the step, the same at both ends, are drawn once.
      expect(morph.querySelector(':scope > .lantern, :scope > .step, :scope > .ttl')).toBeNull();
      over(m);
      nothingLeft(m);
    }
  });
});

describe('the drawer carries what it held only as far as it is seen to travel', () => {
  it('folding, hands over before it lands; opening, leaves the foot’s words to the foot', async () => {
    let mounted: Mounted | undefined;
    layDrawer(() => mounted);
    const m = await mount(TUE_1005);
    mounted = m;
    settle(m);
    let before = played.length;
    press(m.container, HANDLE);
    await drawn();
    // Going up, the old picture's "Rest of today ⌃" is not drawn: the foot
    // cross-fades its own to Hide in the same place.
    let old = m.container.querySelector<HTMLElement>('.drawer > .mdrawer')!;
    expect(old.querySelector('.h-more')).not.toBeNull();
    for (const words of old.querySelectorAll<HTMLElement>('.h-more')) {
      expect(words.style.opacity).toBe('0');
    }
    over(m);
    before = played.length;
    press(m.container, 'Hide the rest of today');
    await drawn();
    old = m.container.querySelector<HTMLElement>('.drawer > .mdrawer')!;
    const fade = since(before).find((p) => p.el === old && p.frames.some((f) => 'opacity' in f))!;
    // Gone by the time the spring is seen to have landed, not held until its
    // numeric end: the last 100 ms of the lantern's 350, in a tap's share of
    // that time (answer 30).
    expect(opacityAt(fade, 250 * TAP_RATE - 1)).toBe(1);
    expect(opacityAt(fade, 350 * TAP_RATE)).toBe(0);
    over(m);
    nothingLeft(m);
  });
});

describe('a tap that moves the drawer is quicker than the drawer’s spring (answer 30)', () => {
  const lasts = (one: Played | undefined) => Number(one?.options.duration);

  it('takes about 350 ms from the tap to rest, on the same curve, and never past its end', () => {
    expect(TAP_MS).toBe(350);
    expect(TAP_RATE).toBeCloseTo(350 / springDuration(), 6);
    expect(TAP_RATE).toBeLessThan(0.75);
    // The spring of a shorter response: critically damped, so no overshoot.
    const response = 0.35 * TAP_RATE;
    expect(Math.abs(springDuration(response) - TAP_MS)).toBeLessThanOrEqual(2);
    for (let ms = 0; ms <= TAP_MS; ms += 5) {
      expect(springAt(ms / 1000, response)).toBeLessThanOrEqual(1);
    }
  });

  it('plays the drawer, and the lantern folding over it, in that time', async () => {
    let mounted: Mounted | undefined;
    layDrawer(() => mounted);
    const m = await mount(TUE_1005);
    mounted = m;
    settle(m);
    for (const name of [HANDLE, 'Hide the rest of today']) {
      const before = played.length;
      press(m.container, name);
      await drawn();
      const mine = since(before);
      const drawer = mine.find((p) => p.el === m.container.querySelector('.drawer'));
      expect(lasts(drawer), name).toBeCloseTo(TAP_MS, 6);
      expect(drawer?.options.easing).toBe(springCurve().easing);
      // The lantern's frame and pictures ride the same drawer: none outlasts it.
      const morph = mine.filter((p) => p.el.closest('.morph'));
      expect(morph.length, name).toBeGreaterThan(0);
      for (const one of morph) {
        const ends = lasts(one) + Number(one.options.delay ?? 0);
        expect(ends, name).toBeLessThanOrEqual(TAP_MS + 1e-6);
      }
      over(m);
      nothingLeft(m);
    }
  });

  it('changes tab at once from Today and back: the capsule is in its slot, and nothing is drawn', async () => {
    const m = await mount(TUE_1005);
    settle(m);
    for (const go of [() => press(m.container, 'Tools'), () => press(m.container, 'Home')]) {
      const before = played.length;
      go();
      await drawn();
      expect(since(before)).toEqual([]);
      nothingLeft(m);
      expect(m.container.querySelector('.dock .capsule')?.getAttribute('style')).toBeNull();
      over(m);
    }
  });

  it('leaves a page pushed over Today, where no drawer moves, on the spring’s own time', async () => {
    const m = await mount(TUE_1005);
    settle(m);
    const before = played.length;
    toTasks(m.container);
    await drawn();
    const frame = since(before).filter((p) => p.el.closest('.morph .mframe'));
    expect(frame.length).toBeGreaterThan(0);
    for (const one of frame) expect(lasts(one)).toBe(springDuration());
    over(m);
  });
});

describe('the capsule is not drawn beside what sets off from it', () => {
  it('goes within the first frame as it grows into Focus or the lantern', async () => {
    const m = await mount(TUE_1005);
    settle(m);
    toRoutines(m.container);
    await drawn();
    over(m);
    let cuts = 0;
    for (const go of [
      () => press(m.container, /^Now: Write the question/),
      () => press(m.container, 'Back to Routines'),
      () => toDay(m.container),
    ]) {
      const before = played.length;
      go();
      await drawn();
      const mine = since(before);
      const capsules = [...m.container.querySelectorAll('.morph > .capsule')];
      const going = capsules
        .map((el) => mine.find((p) => p.el === el && p.frames.some((f) => 'opacity' in f)))
        .filter((p): p is Played => p !== undefined && opacityAt(p, 0) === 1);
      // Where it sets off from the capsule, the capsule's own picture is
      // gone before the first frame after the tap is drawn.
      for (const fade of going) expect(opacityAt(fade, 16)).toBe(0);
      cuts += going.length;
      over(m);
    }
    // Into Focus, and into the lantern on Today.
    expect(cuts).toBe(2);
  });
});

describe('Focus is drawn inside its frame', () => {
  /** The board's boxes for the capsule, Focus and Focus's foot, at 390 × 844. */
  function boxes(): void {
    layOut();
    const laid = vi.mocked(Element.prototype.getBoundingClientRect);
    const board = laid.getMockImplementation()!;
    const box = (x: number, y: number, w: number, h: number) =>
      ({ x, y, left: x, top: y, width: w, height: h, right: x + w, bottom: y + h }) as DOMRect;
    laid.mockImplementation(function (this: Element) {
      if (this.classList.contains('capsule') && this.closest('.dock')) return box(24, 606, 268, 64);
      if (this.classList.contains('focus')) return box(0, 0, 390, 844);
      if (this.classList.contains('ffoot')) return box(0, 684, 390, 160);
      return board.call(this);
    });
  }

  it('going back into the capsule on a place, Focus’s layers are cut to the shrinking frame', async () => {
    boxes();
    const m = await mount(TUE_1005);
    settle(m);
    toRoutines(m.container);
    await drawn();
    over(m);
    press(m.container, /^Now: Write the question/);
    await drawn();
    over(m);
    const before = played.length;
    press(m.container, 'Back to Routines');
    await drawn();
    const mine = since(before);
    const cut = (selector: string) =>
      mine.find((p) => p.el.matches(selector) && p.frames.some((f) => 'clipPath' in f));
    const focus = cut('.focus');
    const foot = cut('.ffoot');
    // From the whole screen to the capsule, x 24–292 and y 606–670, round 32.
    expect(focus?.frames.map((f) => f['clipPath'])).toEqual([
      'inset(0px 0px 0px 0px round 0px)',
      'inset(606px 98px 174px 24px round 32px)',
    ]);
    expect(foot?.frames.map((f) => f['clipPath'])).toEqual([
      'inset(-684px 0px 0px 0px round 0px)',
      'inset(-78px 98px 174px 24px round 32px)',
    ]);
    // On the frame's own spring, so the cut is where the frame is at every frame.
    const frame = mine.find(
      (p) => p.el.closest('.mframe') && p.frames.some((f) => 'transform' in f),
    );
    for (const one of [focus!, foot!]) {
      expect(one.options.easing).toBe(frame?.options.easing);
      expect(one.options.duration).toBe(frame?.options.duration);
    }
    over(m);
    nothingLeft(m);
  });
});

describe('a motion runs to its own end', () => {
  const SPRING_END = springDuration() + 50;

  it('“⌄ Today” is not cut short when Focus’s fading layers are emptied', async () => {
    for (const from of ['capsule', 'lantern'] as const) {
      const m = await mount(TUE_1005);
      settle(m);
      if (from === 'capsule') {
        toRoutines(m.container);
        await drawn();
        over(m);
      }
      press(m.container, /^Now: Write the question/);
      await drawn();
      over(m);
      const before = played.length;
      press(m.container, from === 'capsule' ? 'Back to Routines' : 'Back to Today');
      await drawn();
      const mine = since(before);
      expect(mine.length).toBeGreaterThan(0);
      // Focus's own layers are emptied once its Reduce Motion fade would be over…
      vi.advanceTimersByTime(FOCUS_FADE_MS + 20);
      expect(m.container.querySelector('.focus')!.childElementCount).toBe(0);
      // …and the way back into the capsule or the lantern goes on being drawn.
      expect(mine.filter((p) => p.cancelled)).toEqual([]);
      expect(m.container.querySelector('.app > .mframe, .morph > .mframe')).not.toBeNull();
      vi.advanceTimersByTime(SPRING_END - FOCUS_FADE_MS);
      expect(mine.every((p) => p.cancelled)).toBe(true);
      nothingLeft(m);
      unmount();
    }
  });

  it('the capsule is drawn all the way as the sheet drops, and the sheet goes with the drop', async () => {
    const m = await mount(TUE_1005);
    settle(m);
    toTasks(m.container);
    await drawn();
    over(m);
    press(m.container, 'Write it down');
    await drawn();
    over(m);
    press(m.container, 'Close');
    await drawn();
    const sheet = m.container.querySelector<HTMLElement>('.sheet-layer[data-capture]')!;
    const capsule = m.container.querySelector<HTMLElement>('.dock .capsule')!;
    const picture = sheet.querySelector<HTMLElement>(':scope > .capsule');
    expect(picture).not.toBeNull();
    // Through the drop and to its last frame, the capsule is drawn: its
    // picture on the way down, the real one held until the picture is on it.
    vi.advanceTimersByTime(DROP_MS + END_PAD - 5);
    expect(capsule.style.opacity).toBe('0');
    expect(picture!.isConnected).toBe(true);
    expect(sheet.hidden).toBe(false);
    // Then the real one, and the sheet is gone with the drop.
    vi.advanceTimersByTime(10);
    expect(capsule.hasAttribute('style')).toBe(false);
    expect(picture!.isConnected).toBe(false);
    expect(sheet.hidden).toBe(true);
    expect(sheet.childElementCount).toBe(0);
    over(m);
    nothingLeft(m);
  });
});

describe('a way out cut short by the next tap takes what was leaving with it', () => {
  it('Focus, as “⌄ Today” is cut short', async () => {
    const m = await mount(TUE_1005);
    settle(m);
    press(m.container, /^Now: Write the question/);
    await drawn();
    over(m);
    press(m.container, 'Back to Today');
    await drawn();
    const focus = m.container.querySelector<HTMLElement>('.focus')!;
    vi.advanceTimersByTime(80);
    expect(focus.hidden).toBe(false);
    press(m.container, HANDLE);
    await drawn();
    // Not drawn whole again until its own timer: gone with the motion that took it out.
    expect(focus.hidden).toBe(true);
    expect(focus.childElementCount).toBe(0);
    over(m);
    nothingLeft(m);
    expect(m.container.dataset['drawer']).toBe('open');
  });

  it('the capture sheet, as its drop is cut short', async () => {
    const m = await mount(TUE_1005);
    settle(m);
    toTasks(m.container);
    await drawn();
    over(m);
    press(m.container, 'Write it down');
    await drawn();
    over(m);
    press(m.container, 'Close');
    await drawn();
    const sheet = m.container.querySelector<HTMLElement>('.sheet-layer[data-capture]')!;
    vi.advanceTimersByTime(100);
    expect(sheet.hidden).toBe(false);
    toRoutines(m.container);
    await drawn();
    expect(sheet.hidden).toBe(true);
    over(m);
    nothingLeft(m);
  });
});

describe('a motion that cannot be drawn', () => {
  it('is not drawn, and leaves nothing set, the drawer’s flight included', async () => {
    let mounted: Mounted | undefined;
    layDrawer(() => mounted);
    const m = await mount(TUE_1005);
    mounted = m;
    settle(m);
    press(m.container, HANDLE);
    // What is on screen has been pictured; drawing the way there fails.
    const clone = vi.spyOn(Node.prototype, 'cloneNode').mockImplementation(() => {
      throw new Error('cannot draw');
    });
    await drawn();
    expect(clone).toHaveBeenCalled();
    clone.mockRestore();
    expect(played).toEqual([]);
    nothingLeft(m);
    expect(m.container.dataset['drawer']).toBe('open');
  });
});

describe('Start', () => {
  it('draws nothing over anything else: the idle block goes first, each text travels as one drawing, the lit block comes last', async () => {
    let mounted: Mounted | undefined;
    layDrawer(() => mounted);
    const m = await mount(TUE_0958, 'notStarted');
    mounted = m;
    settle(m);
    const before = played.length;
    press(m.container, 'Start');
    await drawn();
    const mine = since(before);
    const shown = (el: Element, ms: number) => {
      const fade = mine.find((p) => p.el === el && p.frames.some((f) => 'opacity' in f));
      return fade ? opacityAt(fade, ms) : 1;
    };
    const pic = (selector: string) => {
      const el = m.container.querySelector(`.morph > ${selector}`);
      expect(el, selector).not.toBeNull();
      return el!;
    };
    // What only the idle block has is gone before anything travelling reaches it.
    for (const selector of ['.idle-status', '.label', '.meta', '.start', '.after']) {
      expect(shown(pic(selector), START_OUT), selector).toBeLessThanOrEqual(0.01);
    }
    // What only the lit block has comes in over the last 100 ms of the lantern's time.
    for (const selector of ['.nowline', 'strong', '.rest', '.note']) {
      expect(shown(pic(selector), 249), selector).toBeLessThanOrEqual(0.01);
      expect(shown(pic(selector), springDuration()), selector).toBe(1);
    }
    // The title and the step each travel as one drawing: two of them only in
    // a dissolve of a couple of frames, never two scales for the way.
    for (const [from, to] of [
      ['.sentence', '.ttl'],
      ['.after', '.step'],
    ] as const) {
      let both = 0;
      for (let ms = 0; ms <= springDuration(); ms++) {
        if (shown(pic(from), ms) > 0.01 && shown(pic(to), ms) > 0.01) both++;
      }
      expect(both, `${from} and ${to}`).toBeLessThanOrEqual(50);
    }
    over(m);
    nothingLeft(m);
  });

  it('brings Step done and Pause in once the drawer folding from half has passed under them', async () => {
    let mounted: Mounted | undefined;
    layDrawer(() => mounted);
    const laid = vi.mocked(Element.prototype.getBoundingClientRect);
    const board = laid.getMockImplementation()!;
    // The dock line's buttons where the board has them, 606 to 650.
    laid.mockImplementation(function (this: Element) {
      if (this.classList.contains('dock-pill')) {
        return {
          x: 24,
          y: 606,
          left: 24,
          top: 606,
          width: 140,
          height: 44,
          right: 164,
          bottom: 650,
          toJSON: () => ({}),
        } as DOMRect;
      }
      return board.call(this);
    });
    const m = await mount(TUE_0958, 'notStarted');
    mounted = m;
    settle(m);
    expect(m.container.dataset['drawer']).toBe('half');
    const before = played.length;
    press(m.container, 'Start');
    await drawn();
    expect(m.container.dataset['drawer']).toBe('folded');
    const mine = since(before);
    const pills = [...m.container.querySelectorAll('.dock .dock-pill')];
    expect(pills.length).toBe(2);
    // The drawer's top passes 606, where they stand, three quarters of the
    // way from 366 to 684, at about 160 ms.
    expect(springAt(0.15)).toBeLessThan((606 - 366) / (684 - 366));
    for (const pill of pills) {
      const fade = mine.find((p) => p.el === pill && p.frames.some((f) => 'opacity' in f))!;
      expect(opacityAt(fade, 150)).toBe(0);
      expect(opacityAt(fade, springDuration())).toBe(1);
    }
    over(m);
    nothingLeft(m);
  });
});

describe('the tap guard follows the motion', () => {
  it('holds Step done for a second after the capsule has grown into the lantern on its spring', async () => {
    const taken: Record<string, boolean[]> = {};
    for (const way of ['reduced', 'full'] as const) {
      taken[way] = [];
      for (const wait of [
        TAP_GUARD.morph + TAP_GUARD.afterCapsule + 10,
        MORPH_MS + TAP_GUARD.afterCapsule + 10,
      ]) {
        const m = await mount(TUE_1005, 'example', way === 'reduced' ? reduced : undefined);
        settle(m);
        press(m.container, HANDLE);
        await drawn();
        over(m);
        press(m.container, 'Hide the rest of today');
        await drawn();
        settle(m, wait);
        const before = stateOf(m).tasks;
        press(m.container, /^Step done/);
        taken[way].push(stateOf(m).tasks !== before);
        unmount();
      }
    }
    // Under Reduce Motion the morph is the 350 ms it is felt to take…
    expect(taken['reduced']).toEqual([true, true]);
    // …and with motion on, the spring's whole length.
    expect(MORPH_MS).toBeGreaterThan(TAP_GUARD.morph);
    expect(taken['full']).toEqual([false, true]);
  });

  it('takes no tap on Step done or Pause after Start until they are fully drawn (answer 2)', async () => {
    const taken: Record<string, boolean[]> = {};
    for (const way of ['reduced', 'full'] as const) {
      taken[way] = [];
      for (const wait of [MORPH_MS - 10, MORPH_MS]) {
        const m = await mount(TUE_0958, 'notStarted', way === 'reduced' ? reduced : undefined);
        settle(m);
        press(m.container, 'Start');
        await drawn();
        settle(m, wait);
        press(m.container, 'Pause');
        taken[way].push(model.running(stateOf(m).tasks) === undefined);
        over(m);
        unmount();
      }
    }
    // Under Reduce Motion they are drawn at once, and take the tap at once.
    expect(taken['reduced']).toEqual([true, true]);
    expect(taken['full']).toEqual([false, true]);
  });
});

describe('motions are interruptible', () => {
  it('a second tap mid-way lands on the page it would at rest, and the tap guard holds', async () => {
    const pages: string[] = [];
    for (const way of ['reduced', 'full'] as const) {
      const m = await mount(TUE_1005, 'example', way === 'reduced' ? reduced : undefined);
      settle(m);
      press(m.container, HANDLE);
      await drawn();
      vi.advanceTimersByTime(60);
      press(m.container, 'Hide the rest of today');
      await drawn();
      // The lantern has just grown back out of the capsule: Step done takes no tap.
      const before = stateOf(m).tasks;
      press(m.container, /^Step done/);
      expect(stateOf(m).tasks).toBe(before);
      over(m);
      if (way === 'full') nothingLeft(m);
      pages.push(page(m));
      unmount();
    }
    expect(pages[1]).toEqual(pages[0]);
  });

  it('a finger on the drawer while a tap carries it takes it from where it is drawn', async () => {
    let mounted: Mounted | undefined;
    const drawn$ = layDrawer(() => mounted);
    const m = await mount(TUE_1005);
    mounted = m;
    settle(m);
    press(m.container, HANDLE);
    await drawn();
    // Mid-flight, on its way from 684 to 60, the drawer is drawn at 300.
    drawn$.drawn = 300;
    const drawer = m.container.querySelector<HTMLElement>('.drawer')!;
    pull(m, m.container.querySelector('#h-rest')!, [330, 345, 360], { up: false });
    // From 300, not from 60 where it rests: 30 pt down.
    expect(drawer.style.transform).toBe('translateY(330px)');
    // What the tap set going is over; the finger has it.
    expect(m.container.querySelector('.mdrawer')).toBeNull();
  });
});

describe('under a finger, the lantern and the capsule follow the drawer frame by frame', () => {
  it('draws the layer between them as the drawer moves, and leaves nothing when it rests', async () => {
    layOut();
    const m = await mount(TUE_1005);
    settle(m);
    pull(m, button(m.container, HANDLE), [720, 600, 480], { up: false });
    const morph = m.container.querySelector('.morph')!;
    expect(morph.querySelector('.mframe')).not.toBeNull();
    // Set by hand, frame by frame, not played.
    const step = [...morph.children].find(
      (node) => node.textContent === 'Write the question',
    ) as HTMLElement;
    expect(step.style.transform).toMatch(/^translate\(/);
    // The real lantern and Step done are out of sight while their pictures move.
    expect(m.container.querySelector<HTMLElement>('.screen .lantern')!.style.opacity).toBe('0');
    m.container
      .querySelector('.drawer')!
      .dispatchEvent(new PointerEvent('pointerup', { bubbles: true, clientY: 480, pointerId: 7 }));
    fly(m);
    over(m);
    nothingLeft(m);
    expect(m.container.querySelector<HTMLElement>('.screen .lantern')!.hasAttribute('style')).toBe(
      false,
    );
  });
});
