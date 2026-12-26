import { afterEach, describe, expect, it } from 'vitest';
import { loadScenario } from '../../src/bench/scenario';
import type { Task } from '../../src/domains/tasks';
import type { DomainsState } from '../../src/kernel/store';
import { emptyDomains } from '../../src/kernel/store';
import { migrateApp, type AppDomains } from '../../src/app/state';
import { entriesOn } from '../../src/app/entries';
import { addPlan, plansOf, ranToday, removePlan } from '../../src/app/kit';
import {
  controls,
  mount,
  nameOf,
  press,
  pressTab,
  settle,
  unmount,
  type Mounted,
  toDay,
  toRoutines,
  toTasks,
} from './mount';

// A stored copy damaged in the small (PROTOTYPE-PLAN.md section 6): the
// document reads and the domains are the right shape, but a record inside is
// not. Each record is read on the way in (state.ts, `readRecords`): repaired
// where it can be, dropped where it has no id or no words, and never allowed
// to put "NaN", "undefined" or "Infinity" on screen or throw on a tap.

afterEach(unmount);

const NOW = '2026-11-24T10:05:00';
const loose = (value: unknown) => value as never;

/** The example day with records a damaged copy might hold. */
function damage(state: AppDomains): AppDomains {
  const by = (title: string) => state.tasks.find((task) => task.title === title)!;
  const change = (title: string, fields: Record<string, unknown>): Task =>
    ({ ...by(title), ...fields }) as Task;
  const kept = state.tasks.filter(
    (task) =>
      ![
        'Write the school email',
        'Call the dentist',
        'Walk to the park',
        'Renew the parking permit',
        'Ring the front desk',
      ].includes(task.title),
  );
  const email = by('Write the school email');
  const tasks = [
    change('Write the school email', {
      sessions: [
        { start: 'not a moment' },
        { start: 12 },
        null,
        { start: '2026-11-24T09:00:00.000Z', stop: 'later' },
        ...email.sessions,
      ],
      estimateMinutes: 'a while',
      colour: 'red',
    }),
    change('Call the dentist', {
      when: { kind: 'timed', date: '2026-11-24', time: '10:30', durationMinutes: null },
    }),
    change('Walk to the park', {
      when: { kind: 'timed', date: '2026-11-24', time: 'soon', durationMinutes: 20 },
    }),
    change('Renew the parking permit', {
      createdAt: 5,
      order: 'first',
      notes: 7,
      doneAt: 'never',
      sessions: null,
    }),
    // A step whose task cannot be told.
    change('Ring the front desk', { parentId: 3 }),
    ...kept,
    null,
    'a task',
    { id: 'no-title' },
    { title: 'No id' },
    // A second record with an id already read.
    { ...by('Order printer ink'), title: 'A second copy' },
  ];
  const [morning, leaving, ...others] = state.routines.routines;
  const routines = [
    { ...morning, steps: null, emoji: 'sun' },
    {
      ...leaving,
      createdAt: null,
      anchor: { kind: 'time', time: 'early' },
      steps: [
        null,
        { id: 1, title: 'No id' },
        { id: 'step-a', title: 'Keys, phone and wallet', minutes: 'one' },
        { id: 'step-b', title: 'Put shoes on', minutes: Number.NaN },
        { id: 'step-c', title: 'Coat on', minutes: 1, kept: true },
      ],
    },
    ...others,
    null,
    { id: 'routine-x' },
  ];
  const runs = [
    null,
    { id: 'run-a', routineId: morning!.id, date: 'yesterday', startedAt: NOW },
    {
      id: 'run-b',
      routineId: morning!.id,
      date: '2026-11-24',
      startedAt: '2026-11-24T08:05:00.000Z',
      ticked: [null, { stepId: 'step-a', at: 'then' }, { stepId: 'step-a', at: NOW }],
      finishedAt: 'done',
      kept: true,
    },
  ];
  return {
    ...state,
    tasks: loose(tasks),
    routines: { routines: loose(routines), runs: loose(runs) },
  };
}

const example = (now: Date) => loadScenario(migrateApp(emptyDomains(), now), 'example', now);

describe('reading a damaged copy', () => {
  const now = new Date(NOW);
  const read = () => migrateApp(damage(example(now)), now);
  const task = (state: DomainsState, title: string) =>
    state.tasks.find((item) => item.title === title)!;

  it('drops a session that has no start, or a stop that is not a moment', () => {
    const email = task(read(), 'Write the school email');
    expect(email.sessions).toEqual(task(example(now), 'Write the school email').sessions);
    expect(email.estimateMinutes).toBeUndefined();
    // A key these rules do not know is kept.
    expect(email['colour']).toBe('red');
  });

  it('takes a slot it cannot read off a task, and keeps the task', () => {
    const state = read();
    expect(task(state, 'Call the dentist').when).toEqual({ kind: 'none' });
    expect(task(state, 'Walk to the park').when).toEqual({ kind: 'none' });
  });

  it('repairs what it can of a task', () => {
    const permit = task(read(), 'Renew the parking permit');
    expect(permit.createdAt).toBe(now.toISOString());
    expect(permit.order).toBe(3);
    expect(permit.sessions).toEqual([]);
    expect('notes' in permit).toBe(false);
    expect('doneAt' in permit).toBe(false);
  });

  it('drops what is not a task, a task with no id or no words, and a second of an id', () => {
    const state = read();
    const titles = state.tasks.map((item) => item.title);
    expect(state.tasks.every((item) => typeof item === 'object' && item !== null)).toBe(true);
    expect(titles).not.toContain('No id');
    expect(titles).not.toContain('A second copy');
    expect(titles).not.toContain('Ring the front desk');
    expect(titles).toContain('Order printer ink');
    expect(state.tasks.some((item) => item.id === 'no-title')).toBe(false);
  });

  it('reads each routine, its steps and each run', () => {
    const { routines, runs } = read().routines;
    expect(routines.map((routine) => routine.title)).toEqual([
      'Morning',
      'Leaving the house',
      'Evening wind-down',
      'Sunday reset',
    ]);
    expect(routines[0]!.steps).toEqual([]);
    expect(routines[0]!['emoji']).toBe('sun');
    expect(routines[1]!.createdAt).toBe(now.toISOString());
    expect('anchor' in routines[1]!).toBe(false);
    expect(routines[1]!.steps).toEqual([
      { id: 'step-a', title: 'Keys, phone and wallet' },
      { id: 'step-b', title: 'Put shoes on' },
      { id: 'step-c', title: 'Coat on', minutes: 1, kept: true },
    ]);
    expect(runs).toHaveLength(1);
    expect(runs[0]).toMatchObject({
      id: 'run-b',
      ticked: [{ stepId: 'step-a', at: NOW }],
      kept: true,
    });
    expect('finishedAt' in runs[0]!).toBe(false);
  });

  it('takes routines or runs that were never stored as none', () => {
    const state = example(now);
    const bare = { ...state, routines: loose({ routines: state.routines.routines, runs: null }) };
    expect(migrateApp(bare, now).routines.runs).toEqual([]);
    const none = { ...state, routines: loose({ kept: 1 }) };
    expect(migrateApp(none, now).routines).toEqual({ kept: 1, routines: [], runs: [] });
  });

  it('hands back a whole copy as it was, and is safe to run twice', () => {
    const whole = example(now);
    const once = migrateApp(whole, now);
    expect(once.tasks).toBe(whole.tasks);
    expect(once.routines).toBe(whole.routines);
    const repaired = read();
    const twice = migrateApp(repaired, now);
    expect(twice.tasks).toBe(repaired.tasks);
    expect(twice.routines).toBe(repaired.routines);
  });

  it('leaves a domain of the wrong shape altogether to fail plainly, as before', () => {
    // boot.ts says it cannot open it, and writes nothing over what was stored.
    const wrong = { ...example(now), tasks: loose({}) };
    expect(() => migrateApp(wrong, now)).toThrow();
  });

  it('fails as plainly on routines that are something other than a list', () => {
    const state = example(now);
    for (const wrong of [{ a: 1 }, 'x', 5]) {
      const routines = { ...state, routines: loose({ ...state.routines, routines: wrong }) };
      expect(() => migrateApp(routines, now), `routines ${JSON.stringify(wrong)}`).toThrow();
    }
  });

  it('fails as plainly on a tool’s days or plans of the wrong shape (ADR-058)', () => {
    const state = example(now);
    for (const tool of ['timer', 'mindfulness', 'exercise', 'sleep', 'preparation']) {
      for (const wrong of ['x', { days: [1] }, { days: { '2026-11-24': 'x' } }]) {
        expect(() => migrateApp({ ...state, [tool]: loose(wrong) }, now), tool).toThrow();
      }
      const none = { ...state, [tool]: loose({}) };
      expect(migrateApp(none, now)[tool]).toEqual({});
    }
    expect(() => migrateApp({ ...state, plans: loose({}) }, now)).toThrow();
  });

  it('passes over a plan or an entry it cannot read, and leaves it where it is', () => {
    const whole = { id: 'a', cue: 'I sit down', action: 'I open the post', createdAt: '' };
    const state = migrateApp(
      {
        ...example(now),
        plans: loose([null, { id: 'b' }, whole]),
        exercise: loose({ days: { '2026-11-24': { moved: [5, { id: 'm', minutes: 5 }] } } }),
      },
      now,
    );
    expect(plansOf(state)).toEqual([whole]);
    expect(entriesOn(state, 'exercise', '2026-11-24')).toEqual([{ id: 'm', minutes: 5 }]);
    const { state: after } = addPlan(state, 'I wake', 'I drink water', now);
    expect(after.plans).toHaveLength(4);
    expect(removePlan(after, 'a').state.plans?.slice(0, 2)).toEqual([null, { id: 'b' }]);
  });

  it('opens runs that are not a list as no runs, the routines kept (answer 57)', () => {
    // A dead-end screen whose only button erases everything is worse than
    // routines losing their history in a throwaway prototype.
    const state = example(now);
    for (const wrong of [{ a: 1 }, 'x', 5]) {
      const damaged = { ...state, routines: loose({ ...state.routines, runs: wrong }) };
      const read = migrateApp(damaged, now);
      expect(read.routines.runs, JSON.stringify(wrong)).toEqual([]);
      expect(read.routines.routines).toEqual(state.routines.routines);
      expect(read.tasks).toEqual(state.tasks);
      // No routine says it ran today, since nothing says it did.
      expect(read.routines.routines.some(({ id }) => ranToday(read, id, now))).toBe(false);
    }
  });
});

describe('a damaged copy on screen', () => {
  /** Everything a person can see or hear, and every inline style a figure goes into. */
  function everything(m: Mounted): string {
    const parts = [m.container.textContent ?? ''];
    for (const name of ['aria-label', 'aria-valuetext', 'aria-valuenow', 'placeholder', 'style']) {
      for (const node of m.container.querySelectorAll(`[${name}]`)) {
        parts.push(node.getAttribute(name) ?? '');
      }
    }
    return parts.join('\n');
  }
  const BAD = /NaN|undefined|Infinity|\bnull\b|\[object/;
  const look = (m: Mounted, where: string) => {
    settle(m);
    expect(everything(m), where).not.toMatch(BAD);
  };

  it('opens, and shows no figure it could not work out, on any screen', async () => {
    const m = await mount(NOW, 'example', damage);
    look(m, 'Today');
    toTasks(m.container);
    for (const list of ['No date', 'Today', 'Coming up', 'Done']) {
      pressTab(m.container, list);
      look(m, `Tasks, ${list}`);
    }
    // Each damaged task's own page.
    for (const [list, title] of [
      ['Today', 'Write the school email'],
      ['Today', 'Renew the parking permit'],
      ['No date', 'Call the dentist'],
      ['No date', 'Walk to the park'],
    ] as const) {
      pressTab(m.container, list);
      settle(m);
      const row = controls(m.container).find((node) => {
        const name = nameOf(node);
        return name === title || name === `Now: ${title}`;
      });
      expect(row, title).toBeDefined();
      row!.click();
      look(m, title);
      expect(m.container.querySelector('.screen h1')?.textContent).toBe(title);
      press(m.container, /^Back to/);
    }
    toRoutines(m.container);
    look(m, 'Routines');
    for (const name of [/^Morning/, /^Leaving the house/]) {
      press(m.container, name);
      look(m, String(name));
      press(m.container, /^Back to/);
    }
    toDay(m.container);
    press(m.container, /^Now:/);
    look(m, 'Focus');
  });
});
