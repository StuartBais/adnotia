import { DATA } from '../../src/app/keep-words';
import { ABOUT } from '../../src/bench/about-words';
import { FAILED, CHANGED } from '../../src/bench/words';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadScenario } from '../../src/bench/scenario';
import { loadLogs } from '../../src/bench/screens/logs-load';
import {
  SCHEMA_VERSION,
  createDocument,
  emptyDomains,
  memoryStorageAdapter,
  type StorageAdapter,
} from '../../src/kernel/store';
import { KEY, migratingCodec, startBench, type Started } from '../../src/bench/boot';
import { migrateApp } from '../../src/app/state';

// Starting the prototype (PROTOTYPE-PLAN.md section 5): its own key, a codec
// that migrates what was stored, and one plain screen when what was stored
// cannot be read, whose "Start again" clears that key and nothing else.

// About comes with the tools' pages (screens/logs-load.ts). Here they have arrived.
await loadLogs();

let container: HTMLElement;
let started: Started | undefined;

afterEach(() => {
  started?.destroy();
  started = undefined;
  container?.remove();
});

async function start(adapter: StorageAdapter, confirm: (q: string) => boolean = () => true) {
  container = document.createElement('div');
  document.body.append(container);
  started = await startBench({
    container,
    adapter,
    now: () => new Date('2026-11-24T10:05:00'),
    confirm,
  });
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('the migrating codec', () => {
  it('raises a version 1 document to the current schema on the way in', async () => {
    const v1 = { schemaVersion: 1, kernel: { settings: {} }, modules: {}, family: {} };
    const decoded = (await migratingCodec.decode(JSON.stringify(v1))) as Record<string, unknown>;
    expect(decoded['schemaVersion']).toBe(SCHEMA_VERSION);
    expect(decoded['domains']).toMatchObject({ tasks: [] });
  });
});

describe('starting', () => {
  it('opens a document an older build wrote', async () => {
    const adapter = memoryStorageAdapter();
    await adapter.write(
      KEY,
      JSON.stringify({ schemaVersion: 1, kernel: { settings: {} }, modules: {}, family: {} }),
    );
    await start(adapter);
    expect(container.textContent).not.toContain(FAILED.title);
  });

  it('says so plainly when what is stored cannot be read, and changes nothing', async () => {
    const adapter = memoryStorageAdapter();
    await adapter.write(KEY, '{ not json');
    await adapter.write('adnotia-v1', 'the app’s own document');
    await start(adapter, () => false);
    expect(container.querySelector('h1')?.textContent).toBe(FAILED.title);
    expect(container.textContent).toContain(FAILED.body);

    // Declining the confirm leaves everything where it was.
    [...container.querySelectorAll('button')].find((b) => b.textContent === FAILED.again)!.click();
    await settle();
    expect(await adapter.read(KEY)).toBe('{ not json');
  });

  it('starts again on its own key only, after a confirm', async () => {
    const adapter = memoryStorageAdapter();
    await adapter.write(KEY, '{ not json');
    await adapter.write('adnotia-v1', 'the app’s own document');
    const asked: string[] = [];
    await start(adapter, (question) => {
      asked.push(question);
      return true;
    });
    [...container.querySelectorAll('button')].find((b) => b.textContent === FAILED.again)!.click();
    await settle();
    await settle();
    expect(asked).toEqual([FAILED.confirm]);
    expect(await adapter.read(KEY)).not.toBe('{ not json');
    expect(await adapter.read('adnotia-v1')).toBe('the app’s own document');
    expect(container.textContent).not.toContain(FAILED.title);
  });

  // A document that reads, and migrates, but has the wrong shape inside: one
  // throws while the prototype works out its day, the other on the first
  // render, after the screen's layers and listeners are in place.
  const wrongInside = {
    'tasks that are not a list': {
      schemaVersion: 2,
      kernel: { settings: {} },
      modules: {},
      family: { children: {} },
      domains: { tasks: {}, routines: { routines: [], runs: [] }, completions: [], reminders: [] },
    },
    'routines that are not a list': {
      schemaVersion: 2,
      kernel: { settings: {} },
      modules: {},
      family: { children: {} },
      domains: {
        ...emptyDomains(),
        routines: { routines: { a: 1 }, runs: [] },
      },
    },
    'no reward settings': {
      schemaVersion: 2,
      kernel: { settings: {} },
      modules: {},
      family: { children: {} },
      domains: { tasks: [], routines: { routines: [], runs: [] }, completions: [], reminders: [] },
    },
  };

  for (const [what, document] of Object.entries(wrongInside)) {
    it(`says so plainly when what is stored reads but cannot be opened (${what}), and changes nothing`, async () => {
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
      try {
        const adapter = memoryStorageAdapter();
        const stored = JSON.stringify(document);
        await adapter.write(KEY, stored);
        const added = vi.spyOn(window, 'addEventListener');
        const removed = vi.spyOn(window, 'removeEventListener');
        await start(adapter, () => false);
        expect(container.querySelector('h1')?.textContent).toBe(FAILED.title);
        expect(container.classList.contains('app')).toBe(false);
        // Nothing of the screen that could not open is left listening for back.
        const popstate = (calls: unknown[][]) =>
          calls.filter(([type]) => type === 'popstate').length;
        expect(popstate(added.mock.calls)).toBe(popstate(removed.mock.calls));
        // Past the store's debounce: nothing the opening did is written.
        vi.advanceTimersByTime(1000);
        await new Promise((resolve) => setImmediate(resolve));
        expect(await adapter.read(KEY)).toBe(stored);
      } finally {
        vi.restoreAllMocks();
        vi.useRealTimers();
      }
    });
  }

  it('opens with no runs when the stored runs are not a list, not on the plain screen (answer 57)', async () => {
    const adapter = memoryStorageAdapter();
    await adapter.write(
      KEY,
      JSON.stringify({
        schemaVersion: 2,
        kernel: { settings: {} },
        modules: {},
        family: { children: {} },
        domains: {
          ...emptyDomains(),
          routines: { routines: [], runs: { a: 1 } },
          bench: { tools: ['tasks', 'routines'] },
        },
      }),
    );
    await start(adapter);
    expect(container.textContent).not.toContain(FAILED.title);
    expect(container.classList.contains('app')).toBe(true);
    [...container.querySelectorAll('button')].find((b) => b.textContent === 'Routines')!.click();
    expect(container.querySelector('.screen h1')?.textContent).toBe('Routines');
  });

  it('starts again cleanly after a document it could not open', async () => {
    const adapter = memoryStorageAdapter();
    await adapter.write(KEY, JSON.stringify(wrongInside['no reward settings']));
    await start(adapter);
    [...container.querySelectorAll('button')].find((b) => b.textContent === FAILED.again)!.click();
    await settle();
    await settle();
    expect(container.textContent).not.toContain(FAILED.title);
    // One prototype on the page, not the one that failed as well.
    expect(container.querySelectorAll('.screen')).toHaveLength(1);
  });

  it('says in About that nothing is kept, where the browser lets it keep nothing', async () => {
    const open = async () => {
      container = document.createElement('div');
      document.body.append(container);
      started = await startBench({ container, now: () => new Date('2026-11-24T10:05:00') });
      const tap = (name: string) =>
        [...container.querySelectorAll('button')].find((b) => b.textContent === name)!.click();
      tap('Me');
      tap(ABOUT_ROW);
      return container.textContent ?? '';
    };
    const ABOUT_ROW = 'About this prototype';
    // Safari blocking all cookies: touching storage throws.
    const blocked = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError');
    });
    try {
      const text = await open();
      expect(text).toContain(ABOUT.keepsNothing);
      expect(text).not.toContain(ABOUT.data);
    } finally {
      blocked.mockRestore();
      started?.destroy();
      started = undefined;
      container.remove();
    }
    // Where it can keep things, About says where they are.
    const text = await open();
    expect(text).toContain(ABOUT.data);
    expect(text).not.toContain(ABOUT.keepsNothing);
    localStorage.removeItem(KEY);
  });
});

// Two tabs of the prototype share its key. A tab that read an older copy must
// not write it over a newer one (ADR-016), and coming back to a tab whose copy
// is older, with nothing of its own waiting, opens the newer one quietly.
describe('another tab', () => {
  /**
   * A phone the example day was loaded on, at the time these tests begin. The
   * first open is an empty day (ADR-056), which has nothing for two tabs to
   * disagree about.
   */
  const holdingTheExampleDay = (): StorageAdapter => {
    const now = new Date('2026-11-24T10:05:00');
    const stored = createDocument({ now });
    const domains = loadScenario(migrateApp(stored.domains, now), 'example', now);
    return memoryStorageAdapter({ [KEY]: JSON.stringify({ ...stored, domains }) });
  };
  const tap = (name: string | RegExp) =>
    [...container.querySelectorAll('button')]
      .find((b) =>
        typeof name === 'string'
          ? b.textContent === name || b.getAttribute('aria-label') === name
          : name.test(b.getAttribute('aria-label') ?? b.textContent ?? ''),
      )!
      .click();
  /** The page goes to the background and comes back, as a Safari tab switch does. */
  const away = async () => {
    window.dispatchEvent(new Event('pagehide'));
    await settle();
  };
  const back = async () => {
    window.dispatchEvent(new Event('pageshow'));
    await settle();
  };
  const tasks = async (adapter: StorageAdapter) =>
    (JSON.parse((await adapter.read(KEY))!) as { domains: { tasks: unknown[] } }).domains.tasks
      .length;

  /** Another tab of the prototype saves: here, a day with nothing in it. */
  const otherTabSaves = async (adapter: StorageAdapter) => {
    const newer = JSON.parse((await adapter.read(KEY))!) as { domains: { tasks: unknown[] } };
    newer.domains.tasks = [];
    const written = JSON.stringify(newer);
    await adapter.write(KEY, written);
    return written;
  };

  it('opens what another tab saved when it is come back to', async () => {
    const adapter = holdingTheExampleDay();
    await start(adapter);
    await away();
    await otherTabSaves(adapter);
    await back();
    await settle();
    expect(container.textContent).not.toContain(CHANGED.title);
    expect(container.textContent).not.toContain('Call the dentist');
    await away();
    expect(await tasks(adapter)).toBe(0);
  });

  it('does not write over what another tab saved, and says so', async () => {
    const adapter = holdingTheExampleDay();
    await start(adapter);
    await away();
    await back();
    // Both on screen at once, as two windows can be: the other saves, then this one changes.
    const written = await otherTabSaves(adapter);
    tap('Me');
    tap('About this prototype');
    tap('Load: weeks away');
    await away();
    await settle();
    expect(await adapter.read(KEY)).toBe(written);
    expect(container.querySelector('h1')?.textContent).toBe(CHANGED.title);
    expect(container.textContent).toContain(CHANGED.body);
    // Focus is on the title, so a key pressed as the screen comes presses nothing.
    expect(document.activeElement).toBe(container.querySelector('h1'));
    // Its button opens what is stored now, and saving works again from there.
    tap(CHANGED.again);
    await settle();
    await settle();
    expect(container.textContent).not.toContain(CHANGED.title);
    await back();
    await away();
    expect(await tasks(adapter)).toBe(0);
    expect(container.textContent).not.toContain(CHANGED.title);
  });

  it('opens the newer copy quietly when a refused save held only where the person was', async () => {
    const adapter = holdingTheExampleDay();
    await start(adapter);
    await away();
    await back();
    // Both on screen at once: the other saves, then this one only moves about.
    const written = await otherTabSaves(adapter);
    tap('Tasks');
    await away();
    await settle();
    await settle();
    expect(container.textContent).not.toContain(CHANGED.title);
    expect(container.querySelector('.screen')).not.toBeNull();
    expect(container.textContent).not.toContain('Call the dentist');
    expect(await tasks(adapter)).toBe(0);
    expect(JSON.parse(written)).toMatchObject({ domains: { tasks: [] } });
  });

  it('saves nothing as it opens on a copy it has nothing to put in order in', async () => {
    const adapter = holdingTheExampleDay();
    await start(adapter);
    tap('Tasks');
    await away();
    const stored = await adapter.read(KEY);
    // A second tab, opened in the background and left there.
    const second = document.createElement('div');
    document.body.append(second);
    const other = await startBench({
      container: second,
      adapter,
      now: () => new Date('2026-11-24T10:06:00'),
    });
    try {
      // Past the store's debounce.
      await new Promise((resolve) => setTimeout(resolve, 700));
      expect(await adapter.read(KEY)).toBe(stored);
      // It opened where the stored copy said the person was.
      expect(second.querySelector('.screen #b-lit')).not.toBeNull();
    } finally {
      other.destroy();
      second.remove();
    }
    // So the first tab is not stale, and its next change is kept.
    await back();
    tap('Me');
    tap('About this prototype');
    tap('Start empty');
    await away();
    await settle();
    expect(container.textContent).not.toContain(CHANGED.title);
    expect(await tasks(adapter)).toBe(0);
  });

  type Stored = {
    domains: {
      tasks: { id: string; title: string }[];
      bench: { ui?: unknown; away?: unknown };
    };
  };
  const current = () => container.querySelector('.tabs [aria-current="page"]')?.textContent;

  /** Another tab saves a change, from a place of its own. */
  const otherTabSavesFromLibrary = async (adapter: StorageAdapter, without: string) => {
    const newer = JSON.parse((await adapter.read(KEY))!) as Stored;
    newer.domains.tasks = newer.domains.tasks.filter((task) => task.title !== without);
    newer.domains.bench.ui = {
      at: '2026-11-24T10:05:00.000Z',
      tab: 'tools',
      stack: [],
      list: 'done',
      scroll: {},
    };
    newer.domains.bench.away = { since: '2026-11-24T10:05:00.000Z' };
    await adapter.write(KEY, JSON.stringify(newer));
  };

  it('opens again on the crisis page with the lines for a child, where there is one', async () => {
    const now = new Date('2026-11-24T10:05:00');
    const stored = createDocument({ now });
    const domains = migrateApp(stored.domains, now);
    const at = { at: now.toISOString(), tab: 'home' as const, list: 'inbox' as const, scroll: {} };
    domains.bench = {
      ...domains.bench,
      ui: { ...at, stack: [{ kind: 'me' }, { kind: 'crisis' }] },
    };
    const robin = { nickname: 'Robin', ageBand: '6-11', createdAt: now.toISOString(), modules: {} };
    const family = { ...stored.family, children: { c_1: robin } };
    await start(memoryStorageAdapter({ [KEY]: JSON.stringify({ ...stored, domains, family }) }));
    expect(container.querySelector('.screen h1')?.textContent).toBe('If things are bad right now');
    expect(container.querySelector('.screen')?.textContent).toContain('Childline');
  });

  it('opens the newer copy where this tab was, not where the other tab was', async () => {
    const adapter = holdingTheExampleDay();
    await start(adapter);
    tap('Me');
    tap('About this prototype');
    await away();
    await otherTabSavesFromLibrary(adapter, 'Fix the bike light');
    await back();
    await settle();
    expect(container.textContent).not.toContain(CHANGED.title);
    // Still on About, under Me, where no tab is current (answer 72), and
    // holding what the other tab did.
    expect(container.textContent).toContain(ABOUT.data);
    expect(current()).toBeUndefined();
    expect(container.querySelector('#b-me')?.getAttribute('aria-current')).toBe('page');
    tap('Home');
    tap('Tasks');
    tap('All tasks');
    expect(container.textContent).toContain('Birthday present for Mum');
    expect(container.textContent).not.toContain('Fix the bike light');
    // Reopening saved nothing of its own.
    const stored = JSON.parse((await adapter.read(KEY))!) as Stored;
    expect(stored.domains.bench.ui).toMatchObject({ tab: 'tools' });
  });

  it('opens the newer copy on Home when the page this tab was on has gone', async () => {
    const adapter = holdingTheExampleDay();
    await start(adapter);
    await away();
    // This tab is on a task's own page.
    const stored = JSON.parse((await adapter.read(KEY))!) as Stored;
    const permit = stored.domains.tasks.find((task) => task.title === 'Renew the parking permit')!;
    stored.domains.bench.ui = {
      at: '2026-11-24T10:05:00.000Z',
      tab: 'home',
      stack: [{ kind: 'day' }, { kind: 'task', id: permit.id }],
      list: 'today',
      scroll: {},
    };
    await adapter.write(KEY, JSON.stringify(stored));
    started?.destroy();
    container.remove();
    await start(adapter);
    expect(current()).toBe('Home');
    expect(container.querySelector('h1')?.textContent).toBe('Renew the parking permit');

    await away();
    await otherTabSavesFromLibrary(adapter, 'Renew the parking permit');
    await back();
    await settle();
    expect(container.textContent).not.toContain(CHANGED.title);
    expect(current()).toBe('Home');
    expect(container.querySelector('h1')?.textContent).toBe('What would help right now?');
  });

  it('keeps words typed into capture when a window is come back to and reopens', async () => {
    const adapter = holdingTheExampleDay();
    await start(adapter);
    await away();
    await back();
    tap('Tasks');
    tap('Write it down');
    const field = container.querySelector<HTMLInputElement>('#c-field')!;
    field.value = 'Ask Ana about Friday';
    field.dispatchEvent(new Event('input', { bubbles: true }));
    // Before the moment after which a draft is kept: the other window saves,
    // and this one is focused again, as a click on it does on a desktop.
    await otherTabSavesFromLibrary(adapter, 'Fix the bike light');
    window.dispatchEvent(new Event('focus'));
    await settle();
    await settle();
    expect(container.textContent).not.toContain(CHANGED.title);
    // The newer copy, with the words still in capture.
    tap(/^Write it down/);
    expect(container.querySelector<HTMLInputElement>('#c-field')?.value).toBe(
      'Ask Ana about Friday',
    );
    await away();
    const stored = JSON.parse((await adapter.read(KEY))!) as Stored & {
      domains: { bench: { drafts: { capture?: { text: string } } } };
    };
    expect(stored.domains.bench.drafts.capture?.text).toBe('Ask Ana about Friday');
    expect(stored.domains.tasks.map((task) => task.title)).not.toContain('Fix the bike light');
    expect(container.textContent).not.toContain(CHANGED.title);
  });

  it('saves over another tab that only moved, and is not rebuilt for it', async () => {
    const adapter = holdingTheExampleDay();
    await start(adapter);
    await away();
    await back();
    const screen = container.querySelector('.screen');
    // Two windows: the other goes to its Library, then this one changes the day.
    await otherTabSavesFromLibrary(adapter, 'no task has this name');
    window.dispatchEvent(new Event('focus'));
    await settle();
    expect(container.querySelector('.screen')).toBe(screen);
    tap('Me');
    tap('About this prototype');
    tap('Start empty');
    await away();
    await settle();
    expect(container.textContent).not.toContain(CHANGED.title);
    expect(container.querySelector('.screen')).toBe(screen);
    expect(await tasks(adapter)).toBe(0);
  });

  it('opens the newer copy quietly when all a refused save held was a slot that passed', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    try {
      const adapter = holdingTheExampleDay();
      const clock = { now: new Date('2026-11-24T10:05:00') };
      container = document.createElement('div');
      document.body.append(container);
      started = await startBench({ container, adapter, now: () => clock.now });
      // The first open's save lands.
      await vi.advanceTimersByTimeAsync(600);
      // Two windows: the other saves a change. Then 10:30 passes in this one,
      // and the minute's tick puts Call the dentist among what has passed.
      await otherTabSavesFromLibrary(adapter, 'Fix the bike light');
      clock.now = new Date('2026-11-24T10:45:00');
      await vi.advanceTimersByTimeAsync(61_000);
      await vi.advanceTimersByTimeAsync(600);
      expect(container.textContent).not.toContain(CHANGED.title);
      expect(container.querySelector('.screen')).not.toBeNull();
      const stored = JSON.parse((await adapter.read(KEY))!) as Stored;
      expect(stored.domains.tasks.map((task) => task.title)).not.toContain('Fix the bike light');
    } finally {
      vi.useRealTimers();
    }
  });

  it('keeps words typed into capture when a slot passes while another window has saved', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    try {
      const adapter = holdingTheExampleDay();
      const clock = { now: new Date('2026-11-24T10:05:00') };
      container = document.createElement('div');
      document.body.append(container);
      started = await startBench({ container, adapter, now: () => clock.now });
      await vi.advanceTimersByTimeAsync(600);
      tap('Tasks');
      await vi.advanceTimersByTimeAsync(600);
      // Two windows, both showing: the other saves a change. Just before the
      // minute turns, words go into capture here, and 10:30 passes with them
      // still being typed. This window's save is refused, holding what time
      // did and what was typed, and nothing else.
      await otherTabSavesFromLibrary(adapter, 'Fix the bike light');
      await vi.advanceTimersByTimeAsync(59_300);
      tap('Write it down');
      const field = container.querySelector<HTMLInputElement>('#c-field')!;
      clock.now = new Date('2026-11-24T10:45:00');
      // A letter at a time, across the second in which the slot is found to
      // have passed: the draft is not kept until the typing stops.
      for (const letter of 'Ring Ana') {
        field.value += letter;
        field.dispatchEvent(new Event('input', { bubbles: true }));
        await vi.advanceTimersByTimeAsync(150);
      }
      await vi.advanceTimersByTimeAsync(2000);
      expect(container.textContent).not.toContain(CHANGED.title);
      expect(container.querySelector('.screen')).not.toBeNull();
      // The newer copy, with the words kept as capture's draft.
      await vi.advanceTimersByTimeAsync(1000);
      const stored = JSON.parse((await adapter.read(KEY))!) as Stored & {
        domains: { bench: { passed: string[]; drafts: { capture?: { text: string } } } };
      };
      expect(stored.domains.bench.drafts.capture?.text).toBe('Ring Ana');
      expect(stored.domains.tasks.map((task) => task.title)).not.toContain('Fix the bike light');
      expect(stored.domains.bench.passed).toHaveLength(1);
    } finally {
      vi.useRealTimers();
    }
  });

  it('still lets About rewrite the day in a tab of its own', async () => {
    const adapter = holdingTheExampleDay();
    await start(adapter);
    tap('Me');
    tap('About this prototype');
    tap('Start empty');
    await away();
    expect(await tasks(adapter)).toBe(0);
    await back();
    tap('Me');
    tap('About this prototype');
    tap('Load the example day');
    await away();
    expect(await tasks(adapter)).toBeGreaterThan(0);
    await back();
    tap('Me');
    tap('Settings');
    await vi.waitFor(() => tap(/^Your data/));
    tap(DATA.all);
    document.getElementById('k-all-yes')!.click();
    await away();
    expect(await tasks(adapter)).toBe(0);
    expect(container.textContent).not.toContain(CHANGED.title);
  });

  it('saves on pagehide before the page can go, where the browser has Web Locks', async () => {
    // A lock's callback is a task, and a reload does not wait for one.
    Object.defineProperty(navigator, 'locks', {
      configurable: true,
      value: {
        request: (_name: string, callback: () => Promise<void>) =>
          new Promise<void>((resolve) => setTimeout(() => void callback().then(resolve), 0)),
      },
    });
    try {
      const adapter = holdingTheExampleDay();
      await start(adapter);
      tap('Tasks');
      window.dispatchEvent(new Event('pagehide'));
      for (let i = 0; i < 20; i++) await Promise.resolve();
      const stored = JSON.parse((await adapter.read(KEY)) ?? '{}') as {
        domains?: { bench?: { ui?: { stack?: unknown } } };
      };
      expect(stored.domains?.bench?.ui?.stack).toEqual([{ kind: 'day' }]);
    } finally {
      delete (navigator as { locks?: unknown }).locks;
    }
  });
});
