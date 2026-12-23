// The rules behind the tools of ADR-058: the clock, what is written down by the day,
// if-then plans and routines.

import { describe, expect, it } from 'vitest';
import {
  LINGER,
  clockFacts,
  clockTurns,
  oneThing,
  settleClock,
  startClock,
  stopClock,
  type Stretch,
} from '../../src/app/clocks';
import { allEntries, entriesOn, removeEntry } from '../../src/app/entries';
import * as kit from '../../src/app/kit';
import { start as startTask, type Changed } from '../../src/app/actions';
import { migrateApp, type AppDomains } from '../../src/app/state';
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
    const less = removeEntry(state, 'exercise', DAY, first!.id, 'A walk');
    expect(entriesOn(less.state, 'exercise', DAY)).toHaveLength(1);
    expect(undone(less)).toEqual(state);
    const only = moved().state;
    const none = removeEntry(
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
    const { state } = kit.didPractice(sitting, three, later(3));
    expect(state.bench.clock).toBeUndefined();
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

describe('if-then plans', () => {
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
