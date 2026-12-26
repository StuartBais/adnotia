import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { AppDomains } from '../../src/app/state';
import { TOOLS } from '../../src/app/tools';
import { handedScreen } from '../../src/bench/screens/handed';
import { lockScreen } from '../../src/bench/screens/lock';
import {
  controls,
  goBack,
  historyDepth,
  mount,
  press,
  pressTab,
  unmount,
  type Mounted,
  toRoutines,
  toTasks,
} from './mount';

// Nothing a person taps is still under the finger (PROTOTYPE-PLAN.md section
// 13, "CSS for the hand"): the tap highlight is off, so every control has a
// plain :active fill of its own, with no scaling and nothing moved, and the
// listener WebKit needs before it applies :active on a touch. jsdom draws
// nothing and presses nothing, so each control is matched against the
// stylesheets' rules with the state taken off: the fill that wins under a
// finger has to be a pressed one, and not the one that was there.

const BENCH = resolve(process.cwd(), 'src/bench');
const css = [
  'bench.css',
  ...readdirSync(resolve(BENCH, 'screens')).map((name) => `screens/${name}`),
]
  .filter((name) => name.endsWith('.css'))
  .map((name) => readFileSync(resolve(BENCH, name), 'utf8'))
  .join('\n')
  .replace(/\/\*[\s\S]*?\*\//g, '');

/** Every rule as selectors and body, splitting selector lists outside brackets. */
const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((match) => {
  const selectors: string[] = [''];
  let depth = 0;
  for (const char of (match[1] ?? '').trim()) {
    if (char === '(') depth++;
    if (char === ')') depth--;
    if (char === ',' && depth === 0) selectors.push('');
    else selectors[selectors.length - 1] += char;
  }
  return { selectors: selectors.map((part) => part.trim().replace(/\s+/g, ' ')), body: match[2]! };
});

const pressed = rules.flatMap((rule) =>
  rule.selectors
    .filter((selector) => selector.includes(':active'))
    .map((selector) => ({ selector, body: rule.body })),
);

/** How much a selector weighs: ids, then classes, attributes and states, then elements. */
function weight(selector: string): number {
  let total = 0;
  let rest = selector;
  // The heaviest of what :is() and :not() hold stands for them.
  for (let at = /:(is|not|where)\(/.exec(rest); at; at = /:(is|not|where)\(/.exec(rest)) {
    let depth = 1;
    let end = at.index + at[0].length;
    const parts = [''];
    for (; depth > 0; end++) {
      const char = rest[end]!;
      if (char === '(') depth++;
      if (char === ')') depth--;
      if (char === ',' && depth === 1) parts.push('');
      else if (depth > 0) parts[parts.length - 1] += char;
    }
    if (at[1] !== 'where') total += Math.max(...parts.map(weight));
    rest = rest.slice(0, at.index) + rest.slice(end);
  }
  const count = (pattern: RegExp) => {
    const found = rest.match(pattern)?.length ?? 0;
    rest = rest.replace(pattern, ' ');
    return found;
  };
  const elements = count(/::[\w-]+/g);
  const classes = count(/\[[^\]]*\]|\.[\w-]+|:[\w-]+(\([^)]*\))?/g);
  const ids = count(/#[\w-]+/g);
  return total + ids * 10_000 + classes * 100 + elements + count(/[a-z][\w-]*/gi);
}

/** What fills a control, or its ::before: at rest, and with a finger on it. */
const fills = rules.flatMap(({ selectors, body }, order) => {
  const fill = /(?:^|;)\s*background(?:-color)?\s*:\s*([^;]+)/.exec(body)?.[1]?.trim();
  if (fill === undefined) return [];
  return selectors
    .filter((selector) => /::(?!before)|@|:(hover|focus)/.exec(selector) === null)
    .map((selector) => ({
      fill,
      order,
      weight: weight(selector),
      pressed: selector.includes(':active'),
      before: selector.includes('::before'),
      selector: selector.replace(/:active|::before/g, ''),
    }));
});

const known = new Map<string, boolean>();
function answers(node: HTMLElement): boolean {
  // The same classes and states in the same places are filled the same: asked once.
  let key = '';
  for (let at: Element | null = node; at; at = at.parentElement) {
    key += `<${at.tagName}`;
    for (const { name, value } of at.attributes)
      if (!/^(id|style)$/.test(name)) key += name + value;
  }
  const before = known.get(key);
  if (before !== undefined) return before;
  const found = lights(node);
  known.set(key, found);
  return found;
}
/** Whether what is drawn under the finger is not what was drawn before it. */
function lights(node: HTMLElement): boolean {
  return [false, true].some((before) => {
    const on = fills.filter((one) => one.before === before && node.matches(one.selector));
    const top = (some: typeof on) =>
      some.sort((a, b) => a.weight - b.weight || a.order - b.order).at(-1);
    const held = top([...on]);
    return held?.pressed === true && held.fill !== top(on.filter((one) => !one.pressed))?.fill;
  });
}

afterEach(unmount);

function unpressed(m: { container: HTMLElement }): string[] {
  return controls(m.container)
    .filter((node) => node.matches('button, a[href], [role="button"]'))
    .filter((node) => !node.closest('[inert], [hidden]'))
    .filter((node) => !answers(node))
    .map((node) => `${node.id || node.className} "${node.textContent?.trim().slice(0, 30)}"`);
}

const SCENES: [string, (m: Mounted) => void][] = [
  ['Today, running', () => undefined],
  ['Focus', (m) => press(m.container, /^Now: Write the question\. Step 2 of 3/)],
  ['the open drawer', (m) => press(m.container, /^Next, in 25 minutes/)],
  ['capture', (m) => press(m.container, 'Write it down')],
  ['Tasks', (m) => toTasks(m.container)],
  [
    'a task’s page and its When sheet',
    (m) => {
      press(m.container, /^Next, in 25 minutes/);
      press(m.container, /^10:30, Call the dentist/);
      press(m.container, /^When/);
    },
  ],
  [
    'the running task’s page',
    (m) => {
      toTasks(m.container);
      pressTab(m.container, 'Today');
      press(m.container, 'Now: Write the school email');
    },
  ],
  [
    'Settings',
    (m) => {
      press(m.container, 'Me');
      press(m.container, 'Settings');
    },
  ],
  [
    'About',
    (m) => {
      press(m.container, 'Me');
      press(m.container, 'About this prototype');
    },
  ],
  [
    'a routine',
    (m) => {
      toRoutines(m.container);
      press(m.container, 'Leaving the house, 4 steps');
    },
  ],
  ['Tools', (m) => press(m.container, 'Tools')],
  ['Learn', (m) => press(m.container, 'Learn')],
  ['Home', (m) => press(m.container, 'Home')],
  ...TOOLS.filter((id) => id !== 'tasks').map((id): [string, (m: Mounted) => void] => [
    `${id}, opened`,
    (m) => {
      press(m.container, 'Tools');
      controls(m.container)
        .find((node) => node.id === `tl-${id}`)!
        .click();
    },
  ]),
];

/** A walk is a few hundred taps, each looked at. Beside the rest of the suite it is slow. */
const LONG = { timeout: 60_000 };
const DAY = '2026-11-23';
const createdAt = `${DAY}T21:30:00.000Z`;
/** Something in every tool, and a child in Family. */
const HELD: Partial<Record<keyof AppDomains, unknown>> = {
  medication: {
    days: {
      [DAY]: {
        createdAt,
        med: 'Elvanse',
        dose: '50',
        unit: 'mg',
        times: ['08:00'],
        adherence: 'ontime',
        focus: 4,
        side: ['dry'],
      },
    },
    questions: [{ id: 'q1', text: 'What about the evenings?', added: DAY }],
  },
  sleep: { days: { [DAY]: { createdAt, bed: '23:40', wake: '07:00', quality: ['latency'] } } },
  exercise: { days: { [DAY]: { createdAt, note: 'A walk' } } },
  mindfulness: { days: { [DAY]: { createdAt } } },
  plans: [{ id: 'p1', cue: 'I put the kettle on', action: 'I take the bin out', createdAt }],
};

/** What leaves where this is for somewhere looked at by itself, or takes what is in it away. */
const LEFT_ALONE =
  /^(t-|(b-back|b-me|b-me-rest|f-me|f-back|b-capture|b-capsule|b-lit|ts-close|c-close|l-off)$|.*-yes$)/;

/**
 * Every page and sheet that can be reached from here by its own controls, as deep as
 * `depth`: each is looked at as it comes up, and again where a tap changed it in place.
 * Answers what each tap was of, and gathers what stays still under the finger.
 */
function walk(m: Mounted, depth: number, still: Set<string>, seen = new Set<string>()): string[] {
  const look = () => unpressed(m).forEach((one) => still.add(one));
  const sheet = () =>
    m.container.querySelector<HTMLElement>('.sheet-layer:not([data-leaving]) [role="dialog"]');
  const deep = () => Number(historyDepth());
  const here = () => `${deep()} ${sheet()?.textContent?.slice(0, 40) ?? ''}`;
  const from = here();
  const next = () =>
    controls(sheet() ?? m.container).find(
      ({ id }) => id !== '' && !seen.has(id) && (id === 'l-yes' || !LEFT_ALONE.test(id)),
    );
  look();
  for (let node = next(); node && depth > 0; node = next()) {
    seen.add(node.id);
    const at = deep();
    node.click();
    vi.advanceTimersByTime(1500);
    look();
    if (here() === from) continue;
    walk(m, depth - 1, still, seen);
    while (deep() > at) goBack();
    vi.advanceTimersByTime(1500);
    if (here() !== from) break;
  }
  return [...seen];
}

describe('every control shows it is pressed (plan section 13)', () => {
  it.each(SCENES)(
    'has a pressed fill for each control on %s, on charcoal places',
    async (_, go) => {
      const m = await mount('2026-11-24T10:05:00');
      go(m);
      expect(unpressed(m)).toEqual([]);
    },
  );

  it.each(SCENES)('and on white places, on %s', async (_, go) => {
    const m = await mount('2026-11-24T10:05:00', 'example', (state) => ({
      ...state,
      bench: { ...state.bench, settings: { ...state.bench.settings, places: 'white' } },
    }));
    go(m);
    expect(unpressed(m)).toEqual([]);
  });

  it('has one on idle Today, its drawer at half, and on nothing planned', async () => {
    const idle = await mount('2026-11-24T09:58:00', 'notStarted');
    expect(unpressed(idle)).toEqual([]);
    unmount();
    const empty = await mount('2026-12-14T09:12:00', 'weeksAway');
    expect(unpressed(empty)).toEqual([]);
  });

  it.each(TOOLS)(
    'has one on every page and sheet of %s, with something in it',
    LONG,
    async (tool) => {
      for (const places of ['charcoal', 'white'] as const) {
        const m = await mount('2026-11-24T10:05:00', 'example', (state) => ({
          ...state,
          ...(HELD as Partial<AppDomains>),
          bench: { ...state.bench, settings: { ...state.bench.settings, places } },
        }));
        press(m.container, 'Tools');
        const open = controls(m.container).find((node) => node.id === `tl-${tool}`)!;
        open.click();
        if (tool === 'family') {
          const name = m.container.querySelector<HTMLInputElement>('#k-family-name')!;
          name.value = 'Sam';
          name.dispatchEvent(new Event('input', { bubbles: true }));
          m.container.querySelector<HTMLElement>('#k-family-add')!.click();
        }
        const still = new Set<string>();
        // Where there is something to open, it was opened.
        expect(walk(m, 3, still).length).toBeGreaterThan(5);
        expect([...still], places).toEqual([]);
        unmount();
      }
    },
  );

  it(
    'has one on Me and everything behind it: the passcode, the backups and the crisis page',
    LONG,
    async () => {
      const m = await mount('2026-11-24T10:05:00', 'example', undefined, { on: () => true });
      press(m.container, 'Home');
      press(m.container, 'If things are bad right now');
      expect(unpressed(m)).toEqual([]);
      goBack();
      press(m.container, 'Me');
      const still = new Set<string>();
      walk(m, 4, still);
      expect([...still]).toEqual([]);
    },
  );

  it('has one on the lock, and on each screen a child is handed', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const container = document.createElement('div');
    document.body.append(container);
    const tap = (id: string) => container.querySelector<HTMLElement>(`[id="${id}"]`)!.click();
    const lock = lockScreen({
      container,
      onUnlock: async () => 'wrong',
      onClear: async () => {},
    } as unknown as Parameters<typeof lockScreen>[0]);
    expect(unpressed({ container })).toEqual([]);
    tap('k-forgotten');
    expect(unpressed({ container })).toEqual([]);
    lock.destroy();
    const handed = handedScreen({
      container,
      child: { nickname: 'Sam', routines: [], pair: { first: 'Shoes', then: 'Tablet' }, stars: 2 },
      now: () => new Date('2026-11-24T16:10:00'),
      onCode: async () => 'wrong',
    } as unknown as Parameters<typeof handedScreen>[0]);
    // The four rows on the first of them are as the owner approved them (ADR-063), with no
    // fill of their own. Everything else has one, so a new control there is still asked.
    const rows = ['h-timer', 'h-happening', 'h-pair', 'h-stars'];
    const still = unpressed({ container });
    expect(still.map((one) => one.split(' ')[0])).toEqual(rows);
    for (const page of [...rows, 'h-leave']) {
      tap(page);
      expect(unpressed({ container }), page).toEqual([]);
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
    handed.destroy();
    container.remove();
    vi.useRealTimers();
  });

  it('changes a fill only: nothing scales, moves or eases', () => {
    expect(pressed.length).toBeGreaterThan(15);
    for (const { selector, body } of pressed) {
      expect(body, selector).not.toMatch(
        /\b(transform|scale|translate|transition|animation|width|height|margin|padding|top|left|zoom)\s*:/,
      );
    }
  });

  it('listens for touches on the app, passively, so WebKit applies :active under a finger', async () => {
    const listen = vi.spyOn(EventTarget.prototype, 'addEventListener');
    const m = await mount('2026-11-24T10:05:00');
    const touch = listen.mock.calls.findIndex(([type]) => type === 'touchstart');
    expect(touch).toBeGreaterThanOrEqual(0);
    expect(listen.mock.contexts[touch]).toBe(m.container);
    expect(listen.mock.calls[touch]![2]).toEqual({ passive: true });
    listen.mockRestore();
  });
});
