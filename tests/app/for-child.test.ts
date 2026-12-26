import { describe, expect, it } from 'vitest';
import {
  countdown,
  forChild,
  press,
  setTo,
  timerFacts,
  type ChildTimer,
} from '../../src/app/for-child';
import { viewOf } from '../../src/app/family';
import { migrateApp } from '../../src/app/state';
import { createDocument } from '../../src/kernel/store';

// What a child is handed (docs/decisions/ADR-063): a copy of what a parent set up for
// that child, and a timer that is kept nowhere.

const NOW = new Date('2026-11-24T10:05:00');
const MINUTE = 60_000;
const at = (timer: ChildTimer, now: number) => {
  const { state, seconds, p } = timerFacts(timer, now);
  return [state, countdown(seconds), Math.round(p * 100) / 100];
};

describe('the timer', () => {
  it('is whole and still until it is started', () => {
    expect(at(setTo(5), 0)).toEqual(['ready', '5:00', 1]);
    expect(at(setTo(5), 60 * MINUTE)).toEqual(['ready', '5:00', 1]);
  });

  it('counts down once it is started, and stops by itself only at the end', () => {
    const going = press(setTo(5), 1000);
    expect(at(going, 1000)).toEqual(['running', '5:00', 1]);
    expect(at(going, 1001)).toEqual(['running', '5:00', 1]);
    expect(at(going, 2000)).toEqual(['running', '4:59', 1]);
    expect(at(going, 1000 + 2.5 * MINUTE)).toEqual(['running', '2:30', 0.5]);
    // Nought is said at the end and not before it.
    expect(at(going, 1000 + 5 * MINUTE - 1)).toEqual(['running', '0:01', 0]);
    expect(at(going, 1000 + 5 * MINUTE)).toEqual(['over', '0:00', 0]);
    // However long it is left there.
    expect(at(going, 1000 + 500 * MINUTE)).toEqual(['over', '0:00', 0]);
  });

  it('holds, and goes on from where it was held', () => {
    const held = press(press(setTo(2), 0), 30_500);
    expect(at(held, 30_500)).toEqual(['paused', '1:30', 0.75]);
    expect(at(held, 900_000)).toEqual(['paused', '1:30', 0.75]);
    expect(at(press(held, 900_000), 929_500)).toEqual(['running', '1:00', 0.5]);
  });

  it('starts again from the same length after the end', () => {
    const over = press(setTo(1), 0);
    expect(at(press(over, 70_000), 70_000)).toEqual(['running', '1:00', 1]);
  });

  it('is not given time by a clock that is moved back', () => {
    expect(at(press(setTo(1), 100_000), 40_000)).toEqual(['running', '1:00', 1]);
  });
});

describe('what a child is handed', () => {
  const routine = (id: string, title: string, steps: string[]) => ({
    id,
    title,
    steps: steps.map((step, i) => ({ id: `${id}${i}`, title: step, minutes: 5 })),
    anchor: { kind: 'time' as const, time: '07:30' },
    createdAt: '2026-11-20T08:00:00.000Z',
    updatedAt: '2026-11-20T08:00:00.000Z',
  });
  const child = (nickname: string) => ({
    nickname,
    ageBand: '6-11',
    createdAt: '2026-11-20T08:00:00.000Z',
    modules: {},
  });
  const state = {
    ...migrateApp(createDocument({ now: NOW }).domains, NOW),
    children: {
      c_1: {
        ...child('Sam'),
        routines: {
          routines: [
            routine('r1', 'Getting out', ['Shoes on', 'Coat']),
            routine('r2', 'Not begun', []),
            routine('r3', 'Bedtime', ['Bath']),
          ],
          runs: [],
        },
        observations: { days: { '2026-11-24': { entries: [{ id: 'o1', what: 'Threw a shoe' }] } } },
        firstThen: { first: 'Shoes', then: 'Tablet' },
        chart: { earns: 'Getting dressed', reward: 'Film night', goal: 5, points: 2 },
      },
      c_2: { ...child('Alex'), firstThen: { first: 'Teeth', then: 'Story' } },
    },
  } as unknown as Parameters<typeof viewOf>[0];

  it('is the lists, the pair and the stars, in the parent’s own words and order', () => {
    expect(forChild(viewOf(state, 'c_1'), 'Sam')).toEqual({
      nickname: 'Sam',
      routines: [
        { title: 'Getting out', steps: ['Shoes on', 'Coat'] },
        { title: 'Bedtime', steps: ['Bath'] },
      ],
      pair: { first: 'Shoes', then: 'Tablet' },
      stars: 2,
      goal: 5,
    });
  });

  it('holds nothing else about anybody', () => {
    const given = JSON.stringify(forChild(viewOf(state, 'c_1'), 'Sam'));
    // Not what was noticed, the reward, how old they are, when anything happens or how
    // long it takes, nor that there is another child.
    expect(given).not.toMatch(/Threw|Film|dressed|6-11|07:30|minutes|Alex|Teeth|"id"/);
  });

  it('is only the name where nothing has been set up', () => {
    const bare = { ...state, children: { c_3: child('Jo') } } as typeof state;
    expect(forChild(viewOf(bare, 'c_3'), 'Jo')).toEqual({ nickname: 'Jo', routines: [], stars: 0 });
  });
});
