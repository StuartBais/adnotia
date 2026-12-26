import { describe, expect, it } from 'vitest';
import { OPEN_TOOLS, migrateApp, present, type AppDomains } from '../../src/app/state';
import { TOOLS } from '../../src/app/strings';
import { PLANS_ENTRY, ROUTINES_ENTRY, TASKS_ENTRY, TIMER_ENTRY } from '../../src/app/tool-library';
import { startClock } from '../../src/app/clocks';
import * as sleep from '../../src/app/sleep';
import * as tools from '../../src/app/tools';
import { emptyDomains } from '../../src/kernel/store';
import { library as exercise } from '../../src/modules/exercise/library';
import { library as medication } from '../../src/modules/medication/library';
import { library as mindfulness } from '../../src/modules/mindfulness/library';
import { library as preparation } from '../../src/modules/preparation/library';
import { library as sleepEntry } from '../../src/modules/sleep/library';
import { loadScenario } from '../../src/bench/scenario';

const NOW = new Date('2026-11-24T10:05:00');
const ENTRIES = {
  timer: TIMER_ENTRY,
  tasks: TASKS_ENTRY,
  plans: PLANS_ENTRY,
  sleep: sleepEntry,
  mindfulness,
  exercise,
  medication,
  preparation,
};
const fresh = () => migrateApp(emptyDomains(), NOW);

describe('the tools (ADR-058)', () => {
  it('are each listed once, under one heading, and every one can be put on Home', () => {
    expect(new Set(tools.TOOLS).size).toBe(10);
    expect([...tools.TOOLS].sort()).toEqual([...OPEN_TOOLS, 'medication'].sort());
    expect(Object.keys(TOOLS.names).sort()).toEqual([...tools.TOOLS].sort());
  });

  it('start with none on Home, and asks nobody to choose', () => {
    expect(tools.kept(fresh())).toEqual([]);
  });

  it('are on Home for somebody who had something in them before, and stay as they were left', () => {
    const { tools: _none, ...bench } = loadScenario(fresh(), 'example', NOW).bench;
    const before = { ...loadScenario(fresh(), 'example', NOW), bench } as AppDomains;
    expect(tools.kept(migrateApp(before, NOW))).toEqual(['tasks', 'routines']);
    const emptied = { ...before, bench: { ...bench, tools: [] } } as AppDomains;
    expect(tools.kept(migrateApp(emptied, NOW))).toEqual([]);
    const log = migrateApp({ ...emptyDomains(), bench: { medicationOn: true } }, NOW);
    expect(tools.kept(log)).toEqual(['medication']);
  });

  it('are kept in one order, and one this build does not know is left out', () => {
    const odd = { ...emptyDomains(), bench: { tools: ['sleep', 'astrology', 'timer'] } };
    expect(tools.kept(migrateApp(odd, NOW))).toEqual(['timer', 'sleep']);
    expect(tools.kept(tools.keep(tools.keep(fresh(), 'preparation'), 'tasks'))).toEqual([
      'tasks',
      'preparation',
    ]);
  });

  it('come off Home with everything in them kept', () => {
    const state = sleep.answer(fresh(), '2026-11-24', { bed: '23:40' }, 'Lights out', NOW).state;
    expect(tools.kept(state)).toEqual(['sleep']);
    const away = tools.remove(state, 'sleep');
    expect(tools.kept(away)).toEqual([]);
    expect(away.sleep).toEqual(state.sleep);
    expect(tools.keep(away, 'sleep')).toEqual(state);
  });

  it('go on with what they were doing when they come off Home, Tasks as the others do', () => {
    const task = loadScenario(fresh(), 'example', NOW);
    expect(present(task, NOW).kind).toBe('running');
    const away = tools.remove(task, 'tasks');
    expect(tools.has(away, 'tasks')).toBe(false);
    expect(present(away, NOW)).toEqual(present(task, NOW));
    expect(away.tasks).toBe(task.tasks);
    const clock = startClock(fresh(), { tool: 'timer', minutes: 10 }, NOW);
    expect(tools.remove(clock, 'timer').bench.clock).toEqual(clock.bench.clock);
  });

  it('say the tier each one’s own entry has, and none where nobody has given one', () => {
    for (const [id, entry] of Object.entries(ENTRIES)) {
      expect(tools.TIER_OF[id as keyof typeof tools.TIER_OF], id).toBe(entry.tier);
    }
    expect(tools.TIER_OF.routines).toBeUndefined();
    expect(ROUTINES_ENTRY.tier).toBeUndefined();
  });
});

describe('a night (ADR-044, ADR-051)', () => {
  const night = (state: AppDomains) => sleep.dayOf(state, '2026-11-24');
  const answer = (state: AppDomains, change: Partial<sleep.Night>) =>
    sleep.answer(state, '2026-11-24', change, 'x', NOW).state;

  it('fills in the hours from the two times until a figure is typed', () => {
    let state = answer(answer(fresh(), { bed: '23:40' }), { wake: '07:00' });
    expect(night(state).hours).toBe('7.25');
    state = sleep.type(state, '2026-11-24', { hours: '6' }, NOW);
    expect(night(answer(state, { wake: '08:00' })).hours).toBe('6');
    state = sleep.type(state, '2026-11-24', { hours: '' }, NOW);
    expect(night(state).hours).toBe('7.25');
  });

  it('is never written to the medication log, nor read from it', () => {
    const state = answer(fresh(), { bed: '23:40' });
    expect(state.medication).toBeUndefined();
    const other = { ...fresh(), medication: { days: { '2026-11-24': { bed: '22:00' } } } };
    expect(night(other as AppDomains)).toEqual({});
  });

  it('carries nothing from another night', () => {
    const state = answer(fresh(), { bed: '23:40' });
    expect(sleep.dayOf(state, '2026-11-25')).toEqual({});
  });

  it('reads as one line, with the note apart', () => {
    let state = answer(answer(fresh(), { bed: '23:40' }), { wake: '07:00' });
    state = answer(state, { quality: ['latency'], latency: '45', note: ' Hot. ' });
    const row = sleep.nightRow(state, '2026-11-24');
    expect(row.parts.map((part) => part.text)).toEqual([
      '11:40pm to 7am',
      '7h 20m between those',
      'about 45 minutes to drop off',
      'Took ages to drop off',
    ]);
    expect(row.note).toBe('Hot.');
    expect(sleep.writtenDays(state)).toEqual(['2026-11-24']);
  });

  it('says the hours asleep where the person gave them, and one time on its own by name', () => {
    const texts = (state: AppDomains) =>
      sleep.nightRow(state, '2026-11-24').parts.map((part) => part.text);
    const state = answer(answer(fresh(), { bed: '23:40' }), { wake: '07:00' });
    expect(texts(sleep.type(state, '2026-11-24', { hours: '6.5' }, NOW)).at(-1)).toBe(
      '6h 30m asleep',
    );
    expect(texts(answer(fresh(), { bed: '23:40' }))).toEqual(['Lights out 11:40pm']);
  });
});
