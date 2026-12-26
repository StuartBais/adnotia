// The rules behind the tools of ADR-058: the clock, what is written down by the day,
// if-then plans and routines.

import { describe, expect, it } from 'vitest';
import {
  LINGER,
  clockAgain,
  clockFacts,
  clockName,
  clockTurns,
  oneThing,
  pinned,
  settleClock,
  startClock,
  stopClock,
  type Stretch,
} from '../../src/app/clocks';
import { allEntries, entriesOn } from '../../src/app/entries';
import * as kit from '../../src/app/kit';
import { pause, start as startTask, type Changed } from '../../src/app/actions';
import { migrateApp, present, type AppDomains } from '../../src/app/state';
import { kept } from '../../src/app/tools';
import { preparationReport } from '../../src/app/prep-report';
import { loadScenario } from '../../src/bench/scenario';
import { running } from '../../src/domains/tasks';
import { emptyDomains } from '../../src/kernel/store';
import { mergeDocuments } from '../../src/kernel/backup/merge';
import { createDocument } from '../../src/kernel/store/document';

const NOW = new Date('2026-11-24T10:05:00');
const DAY = '2026-11-24';
const later = (minutes: number) => new Date(NOW.getTime() + minutes * 60_000);
const fresh = () => migrateApp(emptyDomains(), NOW);
const undone = (changed: Changed): AppDomains => changed.undo!.inverse(changed.state, NOW);
const stretches = (state: AppDomains) => entriesOn<Stretch>(state, 'timer', DAY);

describe('the clock of the Focus timer and of a practice', () => {
  const ten = () => startClock(fresh(), { tool: 'timer', minutes: 10, what: 'the post' }, NOW);

  it('says what is left, never nought while there is time, and when that next changes', () => {
    expect(clockFacts(ten(), NOW)).toMatchObject({ left: 10, p: 1, over: false });
    expect(clockFacts(ten(), later(9.9))).toMatchObject({ left: 1, over: false });
    expect(clockFacts(ten(), later(10))).toMatchObject({ left: 0, p: 0, over: true });
    expect(clockTurns(ten(), NOW)).toBe(later(1).getTime());
    expect(clockTurns(ten(), later(9.5))).toBe(later(10).getTime());
    expect(clockTurns(ten(), later(10))).toBeUndefined();
    // A phone's clock moved back gives it no more than its own length.
    expect(clockFacts(ten(), later(-60))?.left).toBe(10);
  });

  it('writes down a stretch as it was, short or whole, and nothing under a minute', () => {
    expect(stretches(stopClock(ten(), later(4)))).toMatchObject([{ minutes: 4, what: 'the post' }]);
    expect(stretches(stopClock(ten(), later(25)))).toMatchObject([{ minutes: 10 }]);
    expect(stopClock(ten(), later(0.4)).timer).toBeUndefined();
    expect(stopClock(ten(), later(4)).bench.clock).toBeUndefined();
  });

  it('writes down no break, and no practice: that is for the person to say', () => {
    const rest = startClock(fresh(), { tool: 'timer', minutes: 5, rest: true }, NOW);
    expect(stopClock(rest, later(5)).timer).toBeUndefined();
    const sit = startClock(
      fresh(),
      { tool: 'mindfulness', minutes: 3, practice: 'three-minutes' },
      NOW,
    );
    expect(stopClock(sit, later(3)).mindfulness).toBeUndefined();
  });

  it('runs one thing at a time, whichever starts', () => {
    const day = loadScenario(fresh(), 'example', NOW);
    const email = running(day.tasks)!;
    const timing = startClock(day, { tool: 'timer', minutes: 10 }, NOW);
    expect(running(timing.tasks)).toBeUndefined();
    const back = oneThing(timing, startTask(timing, email.id, later(4)).state, later(4));
    expect(running(back.tasks)?.id).toBe(email.id);
    expect(back.bench.clock).toBeUndefined();
    expect(stretches(back)).toMatchObject([{ minutes: 4 }]);
    // Nothing started, nothing stopped.
    expect(oneThing(timing, timing, later(4))).toBe(timing);
  });

  it('goes on where a Start that stopped it is taken back, with nothing of it left behind', () => {
    const day = loadScenario(fresh(), 'example', NOW);
    const email = running(day.tasks)!;
    const back = (before: AppDomains) => {
      const begun = oneThing(before, startTask(before, email.id, later(4)).state, later(4));
      expect(stretches(begun).length).toBeGreaterThan(0);
      return clockAgain({ ...begun, tasks: before.tasks }, before);
    };
    const first = startClock(day, { tool: 'timer', minutes: 10 }, NOW);
    expect(back(first).bench.clock).toEqual(first.bench.clock);
    expect(back(first)).not.toHaveProperty('timer');
    // What was there before it stays.
    const second = startClock(first, { tool: 'timer', minutes: 10 }, later(2));
    expect(stretches(back(second))).toEqual(stretches(second));
  });

  it('has a name: the words given, the practice, or its tool, and a break is a break', () => {
    const at = { startedAt: NOW.toISOString(), minutes: 5 };
    expect(clockName({ tool: 'timer', ...at, what: 'the post' })).toBe('the post');
    expect(clockName({ tool: 'timer', ...at })).toBe('Focus timer');
    expect(clockName({ tool: 'timer', ...at, what: 'the post', rest: true })).toBe('Break');
    expect(clockName({ tool: 'mindfulness', ...at, practice: 'noting', what: 'Noting' })).toBe(
      'Noting',
    );
    expect(clockName({ tool: 'mindfulness', ...at, practice: 'noting' })).toBe('Mindfulness');
  });

  it('is put away a while after its end, with what it came to written down', () => {
    const end = later(10).getTime();
    expect(settleClock(ten(), new Date(end + LINGER - 1)).bench.clock).toBeDefined();
    const away = settleClock(ten(), new Date(end + LINGER));
    expect(away.bench.clock).toBeUndefined();
    expect(stretches(away)).toMatchObject([{ minutes: 10 }]);
  });

  it('is read back as it was, and one that cannot be read is let go', () => {
    expect(migrateApp(ten(), later(2)).bench.clock).toEqual(ten().bench.clock);
    const broken = { ...ten(), bench: { ...ten().bench, clock: { tool: 'timer', minutes: 'x' } } };
    expect(migrateApp(broken as never, NOW).bench.clock).toBeUndefined();
  });
});

describe('what is written down by the day', () => {
  const walk = { kind: 'walk', minutes: 20 };
  const moved = () => kit.noteMovement(fresh(), walk, 'A walk, 20 minutes', NOW);

  it('is on its day, with when the day was first written, and puts its tool on Home', () => {
    const { state } = moved();
    expect(state.exercise?.days?.[DAY]).toMatchObject({
      createdAt: NOW.toISOString(),
      moved: [walk],
    });
    expect(kept(state)).toEqual(['exercise']);
    const again = kit.noteMovement(state, walk, 'x', later(30)).state;
    expect(again.exercise?.days?.[DAY]?.['createdAt']).toBe(NOW.toISOString());
    expect(entriesOn(again, 'exercise', DAY)).toHaveLength(2);
    expect(new Set(entriesOn(again, 'exercise', DAY).map((one) => one.id)).size).toBe(2);
  });

  it('taken back, leaves nothing behind', () => {
    expect(undone(moved()).exercise).toBeUndefined();
  });

  it('goes one at a time, the day with the last, and comes back where it was', () => {
    let { state } = moved();
    state = kit.noteMovement(state, { kind: 'run', minutes: 5 }, 'x', later(1)).state;
    const [first] = entriesOn(state, 'exercise', DAY);
    const less = kit.removeEntry(state, 'exercise', DAY, first!.id, 'A walk');
    expect(entriesOn(less.state, 'exercise', DAY)).toHaveLength(1);
    expect(undone(less)).toEqual(state);
    const only = moved().state;
    const none = kit.removeEntry(
      only,
      'exercise',
      DAY,
      entriesOn(only, 'exercise', DAY)[0]!.id,
      'A walk',
    );
    expect(none.state.exercise?.days).toEqual({});
    expect(undone(none)).toEqual(only);
  });

  it('is listed newest day first', () => {
    const { state } = kit.noteMovement(moved().state, walk, 'x', later(24 * 60));
    expect(allEntries(state, 'exercise').map((one) => one.date)).toEqual(['2026-11-25', DAY]);
  });

  it('holds a practice only once the person says so, and puts its clock away', () => {
    const three = { id: 'three-minutes', name: 'Three minutes', minutes: 3 };
    const sitting = startClock(
      fresh(),
      { tool: 'mindfulness', minutes: 3, practice: 'three-minutes' },
      NOW,
    );
    const did = kit.didPractice(sitting, three, later(3));
    const { state } = did;
    expect(state.bench.clock).toBeUndefined();
    // Taken back, its clock is as it was, unless something else has started since.
    expect(undone(did).bench.clock).toEqual(sitting.bench.clock);
    expect(allEntries(undone(did), 'mindfulness')).toEqual([]);
    const timing = startClock(state, { tool: 'timer', minutes: 5 }, later(3));
    expect(did.undo!.inverse(timing, later(3)).bench.clock).toMatchObject({ tool: 'timer' });
    expect(entriesOn(state, 'mindfulness', DAY)).toMatchObject([
      { practice: 'three-minutes', minutes: 3 },
    ]);
  });

  it('holds an example on the day it happened, and names it nowhere else', () => {
    const changed = kit.addExample(
      fresh(),
      '2026-11-20',
      { where: 'work', what: 'Lost keys' },
      NOW,
    );
    expect(entriesOn(changed.state, 'preparation', '2026-11-20')).toHaveLength(1);
    expect(
      JSON.stringify([changed.announce, changed.undo?.lines, changed.undo?.name]),
    ).not.toContain('keys');
  });
});

describe('what the Focus timer can be started from', () => {
  const day = () => loadScenario(fresh(), 'example', NOW);
  const of = (state: AppDomains, title: string) =>
    state.tasks.find((task) => task.title === title)!;

  it('is three titles from Tasks: today’s, then the inbox, and not the one running', () => {
    const state = day();
    const titles = kit.taskTitles(state, NOW);
    expect(titles).toHaveLength(3);
    expect(titles).not.toContain(running(state.tasks)!.title);
    for (const title of kit.taskTitles(state, NOW, 99)) {
      expect(of(state, title)).not.toHaveProperty('doneAt');
      expect(of(state, title)).not.toHaveProperty('parentId');
    }
    expect(kit.taskTitles(fresh(), NOW)).toEqual([]);
  });

  it('begins with what is paused, and says the same words once', () => {
    const state = day();
    const email = running(state.tasks)!;
    const paused = pause(state, email.id, later(1)).state;
    expect(kit.taskTitles(paused, later(1))[0]).toBe(email.title);
    const twice = {
      ...paused,
      tasks: paused.tasks.map((task) => ({ ...task, title: email.title })),
    };
    expect(kit.taskTitles(twice, later(1), 99)).toEqual([email.title]);
  });

  it('is the last five stretches too, on whatever day, the newest first', () => {
    let state = fresh();
    for (let n = 0; n < 7; n += 1) {
      const from = later(n * 12 * 60);
      state = startClock(state, { tool: 'timer', minutes: 10, what: `thing ${n}` }, from);
      state = stopClock(state, later(n * 12 * 60 + 3));
    }
    const before = kit.stretchesBefore(state);
    expect(before.map(({ what }) => what)).toEqual([6, 5, 4, 3, 2].map((n) => `thing ${n}`));
    expect(before[0]).toMatchObject({ minutes: 3, date: '2026-11-27' });
  });
});

describe('what has the bar at the foot of the screen', () => {
  /** The example day with two of its routines begun, the second a minute after the first. */
  const begun = () => {
    const day = loadScenario(fresh(), 'example', NOW);
    const [, house, evening] = day.routines.routines;
    const first = kit.startRoutine(day, house!.id, NOW).state;
    return { house: house!, evening: evening!, day, state: first };
  };

  it('is a clock, then a running task, then a routine, then a task that is paused', () => {
    const { state, house } = begun();
    const email = running(state.tasks)!;
    // A task that runs is not this rule's to draw: it has the capsule of its own.
    expect(pinned(state, NOW)).toBeUndefined();
    const paused = pause(state, email.id, later(1)).state;
    expect(present(paused, later(1)).kind).toBe('paused');
    expect(pinned(paused, later(1))).toEqual({
      kind: 'routine',
      routine: house,
      step: house.steps[0]!.title,
      at: 1,
      of: 4,
    });
    const timing = startClock(paused, { tool: 'timer', minutes: 5 }, later(2));
    expect(pinned(timing, later(2))).toMatchObject({ kind: 'clock', facts: { left: 5 } });
  });

  it('is the routine begun last, at the step it is at, until it ends or the day turns', () => {
    const { state, house, evening } = begun();
    const quiet = pause(state, running(state.tasks)!.id, NOW).state;
    const two = kit.startRoutine(quiet, evening.id, later(1)).state;
    expect(pinned(two, later(2))).toMatchObject({ routine: { id: evening.id } });
    const one = kit.finishRoutine(two, evening.id, later(2)).state;
    const on = kit.skipStep(one, house.id, later(3)).state;
    expect(pinned(on, later(3))).toMatchObject({ step: house.steps[1]!.title, at: 2 });
    expect(pinned(kit.finishRoutine(on, house.id, later(4)).state, later(4))).toBeUndefined();
    expect(pinned(on, later(24 * 60))).toBeUndefined();
    expect(pinned(fresh(), NOW)).toBeUndefined();
  });
});

describe('if-then plans', () => {
  it('are changed where they stand, with the id and the date they had', () => {
    let state = fresh();
    for (const [index, cue] of ['I wake', 'I sit down', 'I come in'].entries()) {
      state = kit.addPlan(state, cue, 'I drink water', later(index)).state;
    }
    const { id } = state.plans![1]!;
    state = kit.typeIn(state, `${kit.planField(id)}cue`, 'I sit at my desk');
    const next = kit.changePlan(state, id, ' I sit at my desk ', 'I open the list');
    expect(next.state.plans?.map((plan) => plan.id)).toEqual(state.plans!.map((plan) => plan.id));
    expect(next.state.plans![1]).toEqual({
      ...state.plans![1],
      cue: 'I sit at my desk',
      action: 'I open the list',
    });
    expect(kit.typedIn(next.state, `${kit.planField(id)}cue`)).toBe('');
    expect(undone(next).plans).toEqual(state.plans);
    // Half of one is not a plan, and the same words again are nothing to undo.
    expect(kit.changePlan(state, id, '', 'x').state).toBe(state);
    expect(kit.changePlan(state, id, 'I sit down', 'I drink water').undo).toBeUndefined();
  });

  it('need both halves, and are kept in the order they were made', () => {
    expect(kit.addPlan(fresh(), 'I wake', '  ', NOW).state).toEqual(fresh());
    let { state } = kit.addPlan(fresh(), ' I wake ', 'I drink water', NOW);
    state = kit.addPlan(state, 'I sit down', 'I open the post', NOW).state;
    expect(kit.plansOf(state).map((plan) => plan.cue)).toEqual(['I wake', 'I sit down']);
    const [first] = kit.plansOf(state);
    const gone = kit.removePlan(state, first!.id);
    expect(kit.plansOf(gone.state)).toHaveLength(1);
    expect(undone(gone)).toEqual(state);
  });
});

describe('routines', () => {
  const made = () => {
    const { state, id } = kit.makeRoutine(fresh(), 'Leaving the house', NOW)!;
    const steps = ['Shoes', 'Keys', 'Door'];
    return { id, state: steps.reduce((held, step) => kit.addStep(held, id, step, NOW), state) };
  };
  const stepsOf = (state: AppDomains, id: string) => kit.routineOf(state, id)!.steps;

  it('are made, named, timed, put in order, and changed back', () => {
    const { id, state } = made();
    const [shoes, keys] = stepsOf(state, id);
    expect(kit.makeRoutine(state, '  ', NOW)).toBeUndefined();
    expect(kit.routineOf(kit.nameRoutine(state, id, 'Going out'), id)?.title).toBe('Going out');
    // Emptied while it is typed, a name keeps its last words.
    expect(kit.nameRoutine(state, id, '')).toBe(state);
    expect(kit.nameStep(state, id, shoes!.id, ' ')).toBe(state);
    expect(stepsOf(kit.timeStep(state, id, shoes!.id, '2'), id)[0]?.minutes).toBe(2);
    for (const wrong of ['', '0', 'x']) {
      expect(stepsOf(kit.timeStep(state, id, shoes!.id, wrong), id)[0]?.minutes).toBeUndefined();
    }
    const titles = (held: AppDomains) => stepsOf(held, id).map((step) => step.title);
    expect(titles(kit.moveStepUp(state, id, keys!.id))).toEqual(['Keys', 'Shoes', 'Door']);
    expect(kit.moveStepUp(state, id, shoes!.id)).toBe(state);
    const less = kit.removeStep(state, id, keys!.id);
    expect(titles(less.state)).toEqual(['Shoes', 'Door']);
    expect(titles(undone(less))).toEqual(['Shoes', 'Keys', 'Door']);
  });

  it('run in any order, finish with the last step, and say nothing of what was left', () => {
    const { id, state } = made();
    const [shoes, keys, door] = stepsOf(state, id);
    let run = kit.startRoutine(state, id, NOW).state;
    expect(kit.startRoutine(run, id, NOW).state).toBe(run);
    for (const step of [door, shoes]) run = kit.tickStep(run, id, step!.id, later(1)).state;
    expect(kit.runOf(run, id, later(2))).toBeDefined();
    expect(kit.ranToday(run, id, later(2))).toBe(false);
    const last = kit.tickStep(run, id, keys!.id, later(3));
    expect(kit.runOf(last.state, id, later(3))).toBeUndefined();
    expect(kit.ranToday(last.state, id, later(3))).toBe(true);
    // The last tick taken back takes the finish with it.
    expect(kit.runOf(undone(last), id, later(3))?.ticked).toHaveLength(2);

    const early = kit.finishRoutine(run, id, later(2));
    expect(kit.ranToday(early.state, id, later(2))).toBe(true);
    expect(`${early.announce} ${early.undo?.lines.line2}`).not.toMatch(/\d|left|not/);
  });

  it('are not kept when they end with no step ticked, however they end', () => {
    const { id, state } = made();
    const begun = kit.startRoutine(state, id, NOW).state;
    const none = kit.finishRoutine(begun, id, later(1));
    expect(none.state.routines.runs).toEqual([]);
    expect(kit.ranToday(none.state, id, later(1))).toBe(false);
    expect(none.undo?.lines).toEqual({ line1: 'Stopped', line2: 'Leaving the house' });
    expect(undone(none)).toEqual(begun);
    // Every step passed is the same.
    let run = begun;
    for (let n = 0; n < 2; n += 1) run = kit.skipStep(run, id, later(1)).state;
    const past = kit.skipStep(run, id, later(2));
    expect(past.state.routines.runs).toEqual([]);
    expect(past.announce).toBe('Stopped: Leaving the house.');
    expect(undone(past)).toEqual(run);
    // One that ran earlier today still did.
    const [shoes] = stepsOf(state, id);
    const once = kit.tickStep(begun, id, shoes!.id, later(1)).state;
    const twice = kit.startRoutine(kit.finishRoutine(once, id, later(2)).state, id, later(3));
    const ended = kit.finishRoutine(twice.state, id, later(4)).state;
    expect(kit.runToday(ended, id, later(4))?.ticked).toHaveLength(1);
  });

  it('go on past 04:00 until they end, and then ran today', () => {
    const { id, state } = made();
    const [shoes, keys] = stepsOf(state, id);
    const begun = kit.startRoutine(state, id, new Date('2026-11-25T03:50:00')).state;
    const one = kit.tickStep(begun, id, shoes!.id, new Date('2026-11-25T03:55:00')).state;
    const after = new Date('2026-11-25T04:02:00');
    expect(kit.placeOf(one, kit.routineOf(one, id)!, after)).toMatchObject({ n: 2 });
    expect(pinned(one, after)).toMatchObject({ kind: 'routine', at: 2 });
    expect(kit.startRoutine(one, id, after).state).toBe(one);
    const two = kit.tickStep(one, id, keys!.id, after).state;
    expect(kit.runOf(two, id, after)?.ticked).toHaveLength(2);
    const ended = kit.finishRoutine(two, id, after).state;
    expect(kit.runToday(ended, id, after)?.ticked).toHaveLength(2);
    expect(kit.ranToday(ended, id, new Date('2026-11-26T04:02:00'))).toBe(false);
    // Left since the evening, it is not what anybody is in the middle of.
    const left = kit.startRoutine(state, id, new Date('2026-11-24T21:50:00')).state;
    expect(kit.runOf(left, id, new Date('2026-11-25T03:59:00'))).toBeDefined();
    expect(kit.runOf(left, id, after)).toBeUndefined();
  });

  it('go past a step with nothing written, and six seconds go back to it', () => {
    const { id, state } = made();
    const [shoes, keys] = stepsOf(state, id);
    const begun = kit.startRoutine(state, id, NOW).state;
    const on = kit.skipStep(begun, id, later(1));
    expect(kit.placeOf(on.state, kit.routineOf(state, id)!, later(1))).toMatchObject({ n: 2 });
    expect(on.undo?.lines).toEqual({ line1: 'Step 2 of 3', line2: 'Keys' });
    expect(on.undo?.name).toBe('Undo: go back to Shoes');
    expect(undone(on)).toEqual(begun);
    // The tick after it, taken back, comes back to the step it was on.
    const ticked = kit.tickStep(on.state, id, keys!.id, later(2));
    expect(undone(ticked)).toEqual(on.state);
    // From the last step there is nowhere to go but the end, which names no step.
    const last = kit.skipStep(ticked.state, id, later(3));
    expect(last.undo?.lines).toEqual({ line1: 'Finished', line2: 'Leaving the house' });
    expect(kit.runToday(last.state, id, later(3))?.ticked).toMatchObject([{ stepId: keys!.id }]);
    expect(JSON.stringify(last.state.routines.runs)).not.toContain(`"${shoes!.id}"`);
    expect(undone(last)).toEqual(ticked.state);
  });

  it('are over once every step still to come has been taken out, and can start again', () => {
    const { id, state } = made();
    const [shoes, keys, door] = stepsOf(state, id);
    let run = kit.startRoutine(state, id, NOW).state;
    run = kit.tickStep(run, id, shoes!.id, later(1)).state;
    for (const step of [keys, door]) run = kit.removeStep(run, id, step!.id).state;
    expect(kit.runOf(run, id, later(2))).toBeUndefined();
    expect(kit.ranToday(run, id, later(2))).toBe(true);
    const again = kit.startRoutine(run, id, later(3)).state;
    expect(kit.runOf(again, id, later(3))?.ticked).toEqual([]);
  });

  it('offer the ready ones the person has not got, by name', () => {
    const all = kit.startersLeft(fresh());
    expect(all).toHaveLength(3);
    const { title, steps } = all[1]!;
    const { state, id } = kit.starterRoutine(fresh(), title, steps, NOW);
    expect(kit.startersLeft(state)).toEqual([all[0], all[2]]);
    expect(kit.startersLeft(kit.nameRoutine(state, id, 'Mine'))).toEqual(all);
  });

  it('go with their runs, and come back with them', () => {
    const { id, state } = made();
    const begun = kit.startRoutine(state, id, NOW).state;
    const gone = kit.removeRoutine(begun, id);
    expect(gone.state.routines).toMatchObject({ routines: [], runs: [] });
    expect(undone(gone)).toEqual(begun);
  });

  it('cannot start with no steps', () => {
    const { state, id } = kit.makeRoutine(fresh(), 'Bed', NOW)!;
    expect(kit.startRoutine(state, id, NOW).state).toBe(state);
  });
});

describe('a whole tool', () => {
  it('comes off Home and back, with what is in it kept', () => {
    const { state } = kit.addPlan(fresh(), 'I wake', 'I drink water', NOW);
    const off = kit.homeSwitch(state, 'plans', NOW);
    expect(kept(off.state)).toEqual([]);
    expect(off.state.plans).toEqual(state.plans);
    expect(kept(undone(off))).toEqual(['plans']);
    expect(kept(kit.homeSwitch(off.state, 'plans', NOW).state)).toEqual(['plans']);
  });

  it('is emptied of what was written, what was being typed and its clock, and stays on Home', () => {
    let state = startClock(kit.keepTool(fresh(), 'timer'), { tool: 'timer', minutes: 5 }, NOW);
    state = kit.typeIn(stopClock(state, later(5)), 'timer-what', 'half a thought');
    state = startClock(state, { tool: 'timer', minutes: 5 }, later(6));
    const { state: after, undo } = kit.deleteAll(state, 'timer');
    expect(undo).toBeUndefined();
    expect(after.timer).toBeUndefined();
    expect(after.bench.clock).toBeUndefined();
    expect(kit.typedIn(after, 'timer-what')).toBe('');
    expect(kept(after)).toEqual(['timer']);
  });
});

describe('a backup (ADR-058)', () => {
  it('brings the timer’s days and the plans together, and does not double them', () => {
    const doc = (domains: AppDomains) => ({ ...createDocument({ now: NOW }), domains });
    const stretch = (state: AppDomains, at: Date) =>
      stopClock(startClock(state, { tool: 'timer', minutes: 5 }, at), new Date(+at + 300_000));
    const mine = kit.addPlan(stretch(fresh(), NOW), 'I wake', 'I drink water', NOW).state;
    const theirs = kit.addPlan(stretch(mine, later(24 * 60)), 'I sit', 'I write', later(1)).state;
    const once = mergeDocuments(doc(mine), doc(theirs)).document;
    const twice = mergeDocuments(once, doc(theirs)).document;
    for (const { domains } of [once, twice]) {
      expect(Object.keys(domains.timer!.days!)).toEqual([DAY, '2026-11-25']);
      expect(domains.plans?.map((plan) => plan.cue)).toEqual(['I wake', 'I sit']);
    }
  });
});

describe('the sheet to take to a first appointment', () => {
  it('holds what was written and where, and no diagnosis, score or advice', () => {
    expect(preparationReport(fresh(), NOW).empty).toBe(true);
    let { state } = kit.addExample(
      fresh(),
      DAY,
      { where: 'work', what: 'Sent the form twice', cost: 'An hour' },
      NOW,
    );
    state = kit.typeChildhood(state, 'School said I was dreaming');
    const text = JSON.stringify(preparationReport(state, NOW));
    for (const words of ['Sent the form twice', 'An hour', 'School said I was dreaming']) {
      expect(text).toContain(words);
    }
    expect(text).not.toMatch(/pre-date/);
    expect(text).not.toMatch(/\b(should|recommend|increase|decrease)\b/i);
  });
});
