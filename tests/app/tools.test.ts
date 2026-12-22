import { describe, expect, it } from 'vitest';
import { migrateApp, present, type AppDomains } from '../../src/app/state';
import * as sleep from '../../src/app/sleep';
import * as tools from '../../src/app/tools';
import { emptyDomains } from '../../src/kernel/store';
import { library as medication } from '../../src/modules/medication/library';
import { library as sleepEntry } from '../../src/modules/sleep/library';
import { loadScenario } from '../../src/bench/scenario';

const NOW = new Date('2026-11-24T10:05:00');
const fresh = () => migrateApp(emptyDomains(), NOW);

describe('which tools are here (ADR-057)', () => {
  it('asks once: none is an answer', () => {
    expect(tools.asked(fresh())).toBe(false);
    const skipped = tools.choose(fresh(), []);
    expect(tools.asked(skipped)).toBe(true);
    expect(tools.asked(migrateApp(skipped, NOW))).toBe(true);
    expect(tools.tabsOf(skipped)).toEqual(['today', 'tools']);
  });

  it('does not ask somebody who had something here, and keeps what they had', () => {
    const { tools: _none, ...bench } = loadScenario(fresh(), 'example', NOW).bench;
    const before = { ...loadScenario(fresh(), 'example', NOW), bench } as AppDomains;
    const after = migrateApp(before, NOW);
    expect(tools.chosen(after)).toEqual(['tasks', 'routines']);
    const log = migrateApp({ ...emptyDomains(), bench: { medicationOn: true } }, NOW);
    expect(tools.chosen(log)).toEqual(['tasks', 'routines', 'medication']);
  });

  it('keeps only tools it knows, in one order', () => {
    const odd = migrateApp(
      { ...emptyDomains(), bench: { tools: ['sleep', 'astrology', 'tasks'] } },
      NOW,
    );
    expect(odd.bench.tools).toEqual(['tasks', 'sleep']);
  });

  it('takes a tool away and leaves everything in it', () => {
    let state = tools.choose(fresh(), ['sleep']);
    state = sleep.answer(state, '2026-11-24', { bed: '23:40' }, 'Lights out', NOW).state;
    const away = tools.remove(state, 'sleep', NOW);
    expect(tools.onToday(away)).toEqual([]);
    expect(away.sleep).toEqual(state.sleep);
    expect(tools.add(away, 'sleep')).toEqual(state);
  });

  it('leaves no clock running where nobody can see it', () => {
    const state = loadScenario(fresh(), 'example', NOW);
    expect(present(state, NOW).kind).toBe('running');
    const away = tools.remove(state, 'tasks', NOW);
    expect(present(away, NOW).kind).toBe('none');
    expect(away.tasks).toHaveLength(state.tasks.length);
    expect(tools.inView(away).tasks).toEqual([]);
  });

  it('states the tier each tool’s own entry has, and gives none that nobody gave', () => {
    expect(tools.TIER_OF.sleep).toBe(sleepEntry.tier);
    expect(tools.TIER_OF.medication).toBe(medication.tier);
    expect(tools.TIER_OF.routines).toBeUndefined();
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
      '7.25h asleep',
      'about 45 minutes to drop off',
      'Took ages to drop off',
    ]);
    expect(row.note).toBe('Hot.');
    expect(sleep.writtenDays(state)).toEqual(['2026-11-24']);
  });
});
