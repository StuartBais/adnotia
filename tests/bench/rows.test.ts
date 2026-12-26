import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import * as model from '../../src/domains/tasks';
import {
  controls,
  mount,
  nameOf,
  press,
  pressTab,
  settle,
  stateOf,
  unmount,
  type Mounted,
  toTasks,
} from './mount';

// A row with a tick is two controls, and the row's name comes first: it is
// read, and reached by Tab, before its ring (design/lantern/SPEC.md section
// 11, "each a row button and a ring"). The ring is drawn at the left all the
// same, placed by the stylesheet and not by where it stands in the row.

const TUE_0958 = '2026-11-24T09:58:00';
const TUE_1005 = '2026-11-24T10:05:00';

afterEach(unmount);

/** Each ticking row's controls, as classes, in the order they are reached. */
const rows = (m: Mounted, within: string): string[][] =>
  [...m.container.querySelectorAll<HTMLElement>(`${within} li.rrow:not(.routine)`)]
    .filter((row) => !row.closest('[inert], [hidden]'))
    .map((row) => controls(row).map((control) => control.className));

/** A row, its ring or its disc, and, where it has no date, what gives it today's. */
function expectRowFirst(
  found: string[][],
  tick: 'ring' | 'disc' | 'either' = 'ring',
  then: string[] = [],
): void {
  expect(found.length).toBeGreaterThan(0);
  for (const row of found) {
    expect(row).toHaveLength(2 + then.length);
    expect(row.slice(2)).toEqual(then);
    expect(row[0]).toBe('rowbtn');
    if (tick === 'either') expect(['ring', 'disc']).toContain(row[1]);
    else expect(row[1]).toBe(tick);
  }
}

describe('a row is read before its ring', () => {
  it('on the half drawer and the open one', async () => {
    // Nothing running at 9:58: the drawer rests at its half.
    const half = await mount(TUE_0958, 'notStarted');
    expect(half.container.dataset['drawer']).toBe('half');
    expectRowFirst(rows(half, '.drawer'));
    unmount();

    const m = await mount(TUE_1005);
    press(m.container, /^Next/);
    expect(m.container.dataset['drawer']).toBe('open');
    expectRowFirst(rows(m, '.drawer'));
    // Ticked, the disc keeps the ring's place: after the row, which says it
    // is done as a ticked row in Tasks does (SPEC 11, "Bins out, done").
    press(m.container, 'Mark done: Renew the parking permit');
    const names = controls(m.container).map(nameOf);
    expect(names).toContain('Renew the parking permit, done');
    expect(names.indexOf('Undo done: Renew the parking permit')).toBe(
      names.indexOf('Renew the parking permit, done') + 1,
    );
    expectRowFirst(rows(m, '.drawer'), 'either');
  });

  it('in every list of Tasks', async () => {
    // One thing dated after today, so Coming up has a row too.
    const m = await mount(TUE_1005, 'example', (state) => {
      const mum = state.tasks.find((task) => task.title === 'Birthday present for Mum')!;
      return {
        ...state,
        tasks: model.schedule(state.tasks, mum.id, { kind: 'anytime', date: '2026-11-26' }),
      };
    });
    toTasks(m.container);
    for (const list of ['No date', 'Today', 'Coming up']) {
      pressTab(m.container, list);
      const then = list === 'No date' ? ['pill ash p44 today'] : [];
      expectRowFirst(rows(m, '.screen'), 'ring', then);
    }
    pressTab(m.container, 'Done');
    expectRowFirst(rows(m, '.screen'), 'disc');
  });

  it('and Today on one after another by keys goes from row to row, and never to the handle', async () => {
    const m = await mount(TUE_1005, 'empty', (state, now) => ({
      ...state,
      tasks: ['One', 'Two', 'Three', 'Four'].reduce(
        (tasks, title) => model.capture(tasks, title, now),
        state.tasks,
      ),
    }));
    toTasks(m.container);
    pressTab(m.container, 'No date');
    const first = m.container.querySelector<HTMLElement>('.rrow .today')!;
    first.focus();
    const went: string[] = [];
    for (let i = 0; i < 4; i++) {
      went.push(nameOf(document.activeElement!));
      (document.activeElement as HTMLElement).click();
      settle(m);
    }
    expect(went).toEqual(['Today: Four', 'Today: Three', 'Today: Two', 'Today: One']);
    expect(stateOf(m).tasks.every((task) => task.when.kind === 'anytime')).toBe(true);
    expect(document.activeElement).not.toBe(document.body);
  });

  it('with the ring still drawn at the left, placed by the stylesheet', () => {
    const css = readFileSync(resolve(process.cwd(), 'src/bench/bench.css'), 'utf8').replace(
      /\/\*[\s\S]*?\*\//g,
      '',
    );
    const body = /(?:^|\})\s*\.ring,\s*\.disc\s*\{([^}]*)\}/.exec(css)?.[1] ?? '';
    expect(body).toMatch(/position:\s*absolute/);
    expect(body).toMatch(/left:\s*-10px/);
    expect(body).toMatch(/top:\s*0/);
    // The row's words start past the ring, whichever comes first.
    expect(/\.rrow \.rowbtn\s*\{([^}]*)\}/.exec(css)?.[1]).toMatch(/padding-left:\s*40px/);
  });
});
