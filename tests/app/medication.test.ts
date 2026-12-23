// The medication log's rules (src/app/medication.ts), as the design and ADR-051
// set them: what is carried and what is not, what an answer writes, what Undo
// takes back, and that nothing the log does reaches past its own record.

import { describe, expect, it } from 'vitest';
import * as log from '../../src/app/medication';
import { migrateApp, type AppDomains } from '../../src/app/state';
import { emptyDomains } from '../../src/kernel/store';

const NOW = new Date('2026-11-24T10:05:00');
const LATER = new Date('2026-11-25T22:00:00');
const MON = '2026-11-23';
const TUE = '2026-11-24';

const start = (): AppDomains => migrateApp(emptyDomains(), NOW);
const say = (state: AppDomains, date: string, what: Partial<log.LogDay>, now = NOW): AppDomains =>
  log.answer(state, date, what, 'A question', now).state;
const day = (state: AppDomains, date: string) => log.dayOf(state, date);

const taking = (): AppDomains =>
  say(start(), MON, { med: 'Elvanse', dose: '50', unit: 'mg', times: ['08:00'] });

describe('what is carried', () => {
  it('comes from the nearest earlier day, and says which in words', () => {
    const taken = log.takenOn(taking(), TUE);
    expect(taken.words).toBe('Elvanse 50mg at 8am');
    expect(taken.carried).toBe('The same as Monday 23 November.');
  });

  it('is said to be carried back when there is nothing earlier', () => {
    expect(log.takenOn(taking(), '2026-11-20').carried).toBe(
      'The same as Monday 23 November. Nothing earlier is written down.',
    );
  });

  it('names the year only when it is another one', () => {
    expect(log.takenOn(taking(), '2027-01-02').carried).toBe(
      'The same as Monday 23 November 2026.',
    );
  });

  it('is not written into a day until something about the medication is', () => {
    const state = taking();
    expect(state.medication!.days![TUE]).toBeUndefined();
    expect(day(say(state, TUE, { focus: 4 }), TUE)).toMatchObject({ dose: '50', focus: 4 });
  });

  it('is not written with a night or a sentence: neither is a day at a dose', () => {
    expect(day(say(taking(), TUE, { bed: '23:40' }), TUE)).toEqual({
      bed: '23:40',
      createdAt: NOW.toISOString(),
    });
    expect(day(log.type(taking(), TUE, { win: 'Sent it' }, NOW), TUE).dose).toBeUndefined();
  });
});

describe('an answer', () => {
  it('is stamped once, when the day is begun, and never again', () => {
    const state = say(say(start(), MON, { focus: 3 }), MON, { focus: 4 }, LATER);
    expect(day(state, MON)).toEqual({ focus: 4, createdAt: NOW.toISOString() });
  });

  it('leaves no key behind when it is taken back', () => {
    const state = say(say(start(), MON, { focus: 3, side: ['dry'] }), MON, { focus: null });
    expect(day(state, MON)).toEqual({ side: ['dry'], createdAt: NOW.toISOString() });
  });

  it('keeps what it does not know', () => {
    const state = start();
    state.medication = { days: { [MON]: { fromLater: 1 } }, alsoLater: 2 };
    const next = say(state, MON, { focus: 3 });
    expect(next.medication).toMatchObject({ alsoLater: 2 });
    expect(day(next, MON)).toMatchObject({ fromLater: 1, focus: 3 });
  });

  it('touches nothing but the log', () => {
    const before = start();
    const { medication: _log, ...rest } = say(before, MON, { focus: 3 });
    expect(rest).toEqual(before);
  });

  it('fills the hours from the two times, until the person gives their own', () => {
    let state = say(start(), MON, { bed: '23:40', wake: '07:00' });
    expect(day(state, MON).hours).toBe('7.25');
    state = log.type(state, MON, { hours: '6' }, NOW);
    state = say(state, MON, { wake: '08:00' });
    expect(day(state, MON).hours).toBe('6');
    // Taken away again, the figure goes back to following the times.
    state = log.type(state, MON, { hours: '' }, NOW);
    expect(day(state, MON).hours).toBe('8.25');
    expect(day(say(state, MON, { bed: '' }), MON).hours).toBeUndefined();
  });

  it('begins no day for a field opened and left empty', () => {
    expect(log.type(start(), MON, { win: '' }, NOW).medication?.days?.[MON]).toBeUndefined();
  });
});

describe('Undo', () => {
  it('takes back the answer, and the day it began', () => {
    const before = taking();
    const { state, undo } = log.answer(before, TUE, { focus: 4 }, 'Focus', NOW);
    expect(undo!.inverse(state, NOW)).toEqual(before);
  });

  it('leaves what was typed since', () => {
    const { state, undo } = log.answer(taking(), TUE, { focus: 4 }, 'Focus', NOW);
    const after = undo!.inverse(log.type(state, TUE, { win: 'Sent it' }, NOW), NOW);
    expect(day(after, TUE)).toMatchObject({ win: 'Sent it' });
    expect(day(after, TUE).focus).toBeUndefined();
    expect(day(after, TUE).dose).toBeUndefined();
  });

  it('goes back past every stop of one picker', () => {
    const before = taking();
    const one = log.answer(before, TUE, { onset: '09:00' }, 'Start', NOW);
    const two = log.answer(one.state, TUE, { onset: '09:30' }, 'Start', NOW, before);
    expect(two.undo!.inverse(two.state, NOW)).toEqual(before);
  });
});

describe('Records', () => {
  it('lists the days with something written, newest first, and no others', () => {
    let state = say(taking(), TUE, { focus: 4 });
    state.medication!.days!['2026-11-20'] = { createdAt: NOW.toISOString() };
    state = log.type(state, '2026-11-22', { notes: 'Slow' }, NOW);
    expect(log.writtenDays(state)).toEqual([TUE, MON, '2026-11-22']);
  });

  it('says a day in the first build’s words and order', () => {
    const state = say(taking(), MON, {
      adherence: 'ontime',
      focus: 4,
      onset: '09:30',
      woreOff: '16:30',
      rebound: 'mild',
      side: ['dry'],
      detail: { dry: { sev: 'mild', time: '11:00' } },
      bed: '23:40',
      wake: '07:00',
      win: 'Sent it',
    });
    const row = log.recordRow(state, MON);
    expect(row.parts.map((part) => part.text)).toEqual([
      'Elvanse 50mg at 8am',
      'All on time',
      'focus 4',
      'Cover 9:30am to 4:30pm, about 7h',
      'mild crash',
      'Dry mouth (mild) at 11am',
      '11:40pm to 7am',
      '7h 20m between those',
      '7.25h asleep',
    ]);
    expect(row.words).toEqual(['Better: Sent it']);
  });
});

describe('the four rows', () => {
  it('hold every question the page does not ask at once, each in one of them', () => {
    const asked = log.GROUPS.flatMap((group) => [...group.asks]);
    expect(new Set(asked).size).toBe(asked.length);
    expect(asked).toEqual([
      'onset',
      'woreOff',
      'rebound',
      'appetite',
      'heart',
      'side',
      'bed',
      'wake',
      'hours',
      'win',
      'miss',
      'notes',
    ]);
  });

  it('know which of them holds something', () => {
    const open = (day: log.LogDay) =>
      log.GROUPS.filter((group) => log.anyIn(day, group)).map((group) => group.id);
    expect(open({})).toEqual([]);
    expect(open({ focus: 4, side: [], win: '' })).toEqual([]);
    expect(open({ onset: '09:30', win: 'Sent it' })).toEqual(['worked', 'life']);
  });
});

describe('on, off and deleted', () => {
  it('keeps everything when it is turned off, and can be turned back on', () => {
    const on = log.turnOn(taking());
    const { state, undo } = log.turnOff(on);
    expect(log.isOn(state)).toBe(false);
    expect(state.medication).toEqual(on.medication);
    expect(undo!.inverse(state, NOW)).toEqual(on);
  });

  it('deletes the log and nothing else, with no Undo', () => {
    const { state, undo } = log.deleteLog(log.turnOn(taking()));
    expect('medication' in state).toBe(false);
    expect(undo).toBeUndefined();
    expect(log.isOn(state)).toBe(true);
  });

  it('refuses a log whose days are not whole rather than guess at them', () => {
    for (const days of [{ [MON]: 'x' }, 'x', { [MON]: null }]) {
      const stored = { ...start(), medication: { days } };
      expect(() => migrateApp(stored as never, NOW)).toThrow(TypeError);
    }
  });
});

describe('before medication', () => {
  it('is set one answer at a time, and Clear this can be taken back', () => {
    const one = log.answerBaseline(start(), { focus: 2 }, 'Focus');
    const two = log.setBaseline(one.state, { note: 'Slow' });
    expect(two.medication!.baseline).toEqual({ focus: 2, mood: null, sleep: '', note: 'Slow' });
    expect(log.baselineOf(one.undo!.inverse(two, NOW))).toMatchObject({
      focus: null,
      note: 'Slow',
    });
    const cleared = log.clearBaseline(two);
    expect(cleared.state.medication!.baseline).toBeUndefined();
    expect(cleared.undo!.inverse(cleared.state, NOW)).toEqual(two);
  });
});
