import { afterEach, describe, expect, it } from 'vitest';
import type { Clock } from '../../src/app/state';
import { advance, mount, nameOf, settle, stateOf, unmount, type Mounted } from './mount';

// The day turns at 04:00, and a page somebody is looking at stays as it is until they touch
// it (answer 4). A clock they started is not the day's: it runs on, and says when its time
// is up, on a page that is otherwise the day before's.

const NIGHT = '2026-11-25T03:55:00';

afterEach(unmount);

const $ = (m: Mounted, id: string) => m.container.querySelector<HTMLElement>(`[id="${id}"]`)!;
const words = (m: Mounted) => m.container.querySelector('.screen')?.textContent ?? '';
const tap = (m: Mounted, ...ids: string[]) => {
  for (const id of ids) {
    $(m, id).click();
    settle(m);
  }
};
const timing = (clock: Omit<Clock, 'startedAt'>) =>
  mount(NIGHT, 'notStarted', (state, now) => ({
    ...state,
    bench: { ...state.bench, clock: { ...clock, startedAt: now.toISOString() } },
  }));
/** What the live region is given while `during` runs. */
function heard(m: Mounted, during: () => void): string[] {
  const listener = new MutationObserver(() => {});
  listener.observe(m.container.querySelector('.live')!, { childList: true });
  during();
  const said = listener.takeRecords().flatMap((change) => [...change.addedNodes]);
  listener.disconnect();
  return said.map((node) => node.textContent ?? '');
}
/** What the pill at the foot of the screen says, on a page that is not the clock's own. */
const pinned = (m: Mounted) => nameOf(m.container.querySelector('.dock .capsule')!);

describe('a clock running past 04:00 with the app open and untouched', () => {
  it('counts on its own page, says when its time is up, and is not put away', async () => {
    const m = await timing({ tool: 'timer', minutes: 10, what: 'Read' });
    tap(m, 't-tools', 'tl-timer');
    advance(m, 4); // 03:59
    expect(words(m)).toContain('6 min left');
    advance(m, 2); // 04:01
    expect(words(m)).toContain('4 min left');
    expect(stateOf(m).bench.day).toBe('2026-11-24');
    // 04:05, and said once.
    expect(heard(m, () => advance(m, 4))).toEqual(['Read. Time is up.']);
    expect(words(m)).toContain('Time is up');
    expect(heard(m, () => advance(m, 30))).toEqual([]);
    expect(words(m)).toContain('Time is up');
    expect(stateOf(m).bench.day).toBe('2026-11-24');
    // The next touch lets the day turn, with the page still there to finish from.
    m.container.dispatchEvent(new Event('pointerdown'));
    expect(stateOf(m).bench.day).toBe('2026-11-25');
    expect(words(m)).toContain('Time is up');
    tap(m, 'k-stop');
    // What it came to is the night's it was begun in.
    expect(stateOf(m).timer?.days?.['2026-11-24']?.['stretches']).toHaveLength(1);
  });

  it('counts at the foot of another page, which itself stays as it was', async () => {
    const m = await timing({ tool: 'mindfulness', minutes: 10, practice: 'body-scan' });
    tap(m, 't-tools', 'tl-routines');
    advance(m, 4);
    expect(words(m)).toContain('Ran today');
    const page = m.container.querySelector('.screen')!.innerHTML;
    advance(m, 3); // 04:02
    expect(pinned(m)).toContain('3 minutes left');
    // 04:05
    expect(heard(m, () => advance(m, 3))).toEqual([expect.stringContaining('Time is up.')]);
    expect(pinned(m)).toContain('Time is up');
    expect(m.container.querySelector('.screen')!.innerHTML).toBe(page);
    m.container.dispatchEvent(new Event('pointerdown'));
    expect(words(m)).not.toContain('Ran today');
  });
});
