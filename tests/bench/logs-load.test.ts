// @vitest-environment jsdom
// The tools' pages come in a file of their own, after the app has opened. Somebody
// who left the app on one of them comes back to it before that file has arrived:
// it says its name, and then it is the page, whichever page it is.

import { afterEach, describe, expect, it, vi } from 'vitest';

const load = vi.hoisted(() => ({
  hold: false,
  area: undefined as unknown,
  settle: undefined as undefined | ((ok: boolean) => void),
}));
vi.mock('../../src/bench/screens/logs-load', async () => {
  const real = await import('../../src/bench/screens/logs');
  return {
    loadedLogs: () => (load.hold ? load.area : real),
    loadLogs: () =>
      load.hold
        ? new Promise((done, fail) => {
            load.settle = (ok) => {
              if (ok) done((load.area = real));
              else fail(new Error('offline'));
            };
          })
        : Promise.resolve(real),
  };
});

const { mount, nameOf, outlastSheet, reload, settle, unmount } = await import('./mount');
type Mounted = Awaited<ReturnType<typeof mount>>;
afterEach(() => {
  unmount();
  load.hold = false;
  load.area = undefined;
});

function tap(m: Mounted, ...ids: string[]): void {
  for (const id of ids) {
    const node = m.container.querySelector<HTMLElement>(`[id="${id}"]`);
    if (!node) throw new Error(`no ${id}`);
    node.click();
    vi.advanceTimersByTime(1);
    outlastSheet();
    settle(m);
  }
}
const text = (m: Mounted) => m.container.querySelector('.screen')?.textContent ?? '';
const heading = (m: Mounted) => nameOf(m.container.querySelector('#p-head')!);

/** Opened, then left and come back to with the tools' pages still on their way. */
async function comeBackTo(...ids: string[]): Promise<Mounted> {
  // By somebody new, for whom Tasks opens on how it goes.
  const m = await mount('2026-11-24T10:05:00', ids[0] === 'tl-tasks' ? 'nothing' : 'empty');
  tap(m, 't-tools', ...ids);
  load.hold = true;
  return reload(m, 2);
}

const LOG = ['tl-medication', 'l-yes', 'lt-done'];
const PAGES = [
  ['Medication', LOG, 'Did you take it?'],
  ['a day of the log', [...LOG, 'l-focus-4', 'm-logRecords', 'ld-2026-11-24'], 'Did you take it?'],
  ['Before medication', [...LOG, 'm-logBefore'], 'A typical week from before you started'],
  ['Sleep', ['tl-sleep'], 'Lights out'],
  [
    'a night',
    ['tl-sleep', 'l-more-how', 'l-quality-latency', 'm-sleepRecords', 'ld-2026-11-24'],
    'Lights out',
  ],
  ['Exercise', ['tl-exercise'], 'What was it?'],
  ['a new routine', ['tl-routines', 'r-new'], 'What is it called?'],
  ['How Tasks goes', ['tl-tasks'], 'Write down one thing for today.'],
  ['which tools are on Home', ['t-home', 'm-kept'], 'Mindfulness'],
] as const;

describe('come back to before the tools’ pages have arrived', () => {
  for (const [name, path, says] of PAGES) {
    it(`${name} says its name, then is itself`, async () => {
      const m = await comeBackTo(...path);
      expect(heading(m)).not.toBe('');
      expect(text(m)).not.toContain(says);
      load.settle!(true);
      await vi.waitFor(() => expect(text(m)).toContain(says));
    });
  }

  it('says when they did not come', async () => {
    const m = await comeBackTo('tl-sleep');
    load.settle!(false);
    await vi.waitFor(() => expect(text(m)).toContain('This page did not load.'));
  });
});
