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
  log.answer(state, date, what, 'An answer', now).state;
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

describe('the unit', () => {
  const at = (state: AppDomains, date: string, dose: string, unit?: string) =>
    say(state, date, { med: 'Concerta', dose, ...(unit && { unit }) });

  it('is the one its own dose was given, and never another day’s', () => {
    let state = at(at(start(), '2026-11-21', '36'), MON, '54', 'mg');
    const bare = log.takenOn(state, '2026-11-21');
    expect(bare.words).toBe('Concerta 36');
    expect(log.lacksUnit(bare)).toBe(true);
    // Carried on, a dose and its unit come together.
    expect(log.takenOn(state, TUE).words).toBe('Concerta 54mg');
    state = at(at(start(), '2026-11-21', '54', 'mg'), MON, '36');
    // The day before had one, and it was at another dose.
    state.medication!.days![MON] = { ...day(state, MON), unit: '' };
    expect(log.takenOn(state, TUE).words).toBe('Concerta 36');
    expect(log.lacksUnit(log.takenOn(state, TUE))).toBe(true);
  });
});

describe('a day it was taken late', () => {
  const late = (state: AppDomains, date: string) =>
    say(state, date, log.tookIt(state, date, 'late'));
  const at = (state: AppDomains, date: string, time: string, which = 0) =>
    say(state, date, log.tookAt(state, date, which, time));

  it('has the time it was taken, while what is taken stays as it was', () => {
    const state = at(late(taking(), TUE), TUE, '10:45');
    expect(day(state, TUE)).toMatchObject({ adherence: 'late', times: ['10:45'] });
    expect(log.takenOn(state, TUE).words).toBe('Elvanse 50mg at 8am');
    expect(log.recordRow(state, TUE).parts[0]?.text).toBe('Elvanse 50mg at 10:45am');
  });

  it('hands on the time it is usually taken, and never the late one', () => {
    let state = at(late(taking(), TUE), TUE, '10:45');
    const next = log.takenOn(state, '2026-11-25');
    expect(next.words).toBe('Elvanse 50mg at 8am');
    expect(next.carried).toBe('The same as Tuesday 24 November.');
    state = say(state, '2026-11-25', { focus: 3 });
    expect(day(state, '2026-11-25').times).toEqual(['08:00']);
    // A run of late days hands on the same.
    state = at(late(state, '2026-11-26'), '2026-11-26', '12:10');
    expect(log.takenOn(state, '2026-11-27').values.times).toEqual(['08:00']);
  });

  it('is asked of each time there is, and keeps them in order', () => {
    let state = say(start(), TUE, { med: 'Elvanse', times: ['08:00', '13:00'] });
    state = late(state, TUE);
    expect(log.lateDoses(state, TUE)).toEqual([
      { usual: '08:00', at: '' },
      { usual: '13:00', at: '' },
    ]);
    expect(day(state, TUE).times).toEqual(['08:00', '13:00']);
    state = at(state, TUE, '14:20');
    expect(day(state, TUE).times).toEqual(['13:00', '14:20']);
    expect(log.lateDoses(state, TUE)[0]).toEqual({ usual: '08:00', at: '14:20' });
  });

  it('goes back to the usual times with another answer, and by Undo', () => {
    const state = at(late(taking(), TUE), TUE, '10:45');
    const { state: ontime, undo } = log.answer(
      state,
      TUE,
      log.tookIt(state, TUE, 'ontime'),
      'All on time',
      NOW,
    );
    expect(day(ontime, TUE)).toMatchObject({ adherence: 'ontime', times: ['08:00'] });
    expect(day(ontime, TUE).late).toBeUndefined();
    expect(undo!.inverse(ontime, NOW)).toEqual(state);
    const taken = log.answer(taking(), TUE, log.tookIt(taking(), TUE, 'late'), 'Late', NOW);
    expect(taken.undo!.inverse(taken.state, NOW)).toEqual(taking());
  });

  it('can have what is usual changed without losing when it was', () => {
    let state = at(late(taking(), TUE), TUE, '10:45');
    state = say(state, TUE, log.moveTime(state, TUE, '08:00', '09:00'));
    expect(day(state, TUE).times).toEqual(['10:45']);
    expect(log.takenOn(state, TUE).values.times).toEqual(['09:00']);
    expect(log.takenOn(state, '2026-11-25').values.times).toEqual(['09:00']);
    state = say(state, TUE, log.moveTime(state, TUE, undefined, '13:00'));
    expect(day(state, TUE).times).toEqual(['10:45', '13:00']);
    state = say(state, TUE, log.moveTime(state, TUE, '09:00', ''));
    expect(day(state, TUE).times).toEqual(['13:00']);
  });

  it('can be said where no usual time is written down', () => {
    let state = late(say(start(), TUE, { med: 'Elvanse' }), TUE);
    state = at(state, TUE, '10:45');
    expect(day(state, TUE).times).toEqual(['10:45']);
    expect(log.takenOn(state, TUE).words).toBe('Elvanse');
    expect(log.takenOn(state, '2026-11-25').words).toBe('Elvanse');
  });

  it('is read from a day marked late before the app asked when', () => {
    // The person had put the late time where the usual one stood.
    let state = say(taking(), TUE, { adherence: 'late', times: ['10:45'] });
    expect(log.lateDoses(state, TUE)).toEqual([{ usual: '08:00', at: '10:45' }]);
    expect(log.takenOn(state, TUE).words).toBe('Elvanse 50mg at 8am');
    expect(log.takenOn(state, '2026-11-25').words).toBe('Elvanse 50mg at 8am');
    // Or had left it, and there is nothing to say which.
    state = say(start(), TUE, { med: 'Elvanse', adherence: 'late', times: ['13:00', '08:00'] });
    expect(log.takenOn(state, TUE).words).toBe('Elvanse at 8am and 1pm');
    expect(log.lateDoses(state, TUE).map((dose) => dose.at)).toEqual(['', '']);
    // Marked something else, its own times stand.
    state = say(state, TUE, log.tookIt(state, TUE, 'ontime'));
    expect(day(state, TUE)).toMatchObject({ adherence: 'ontime', times: ['08:00', '13:00'] });
  });

  // Days as they were kept before the app asked when: marked late, with nothing beside it.
  const oldLate = (...days: [date: string, time: string][]): AppDomains =>
    days.reduce(
      (state, [date, time]) =>
        say(state, date, { med: 'Elvanse', dose: '30', adherence: 'late', times: [time] }),
      start(),
    );

  it('hands on the time of an old one, where no other day says what is usual', () => {
    const state = oldLate([MON, '08:00']);
    const next = log.takenOn(state, TUE);
    expect(next.words).toBe('Elvanse 30 at 8am');
    expect(next.carried).toBe('The same as Monday 23 November.');
    expect(day(say(state, TUE, { focus: 4 }), TUE).times).toEqual(['08:00']);
    // Every day late: the nearest of them.
    const all = oldLate(['2026-11-22', '10:45'], [MON, '11:00']);
    expect(log.takenOn(all, TUE).words).toBe('Elvanse 30 at 11am');
    expect(log.takenOn(all, '2026-11-22').words).toBe('Elvanse 30 at 10:45am');
    // One day that says it is enough for that to stand over all of them.
    const known = say(all, '2026-11-20', { med: 'Elvanse', dose: '30', times: ['08:00'] });
    expect(log.takenOn(known, TUE).words).toBe('Elvanse 30 at 8am');
  });

  it('never hands on the time given for a late one, where nothing says what is usual', () => {
    const state = at(late(say(start(), MON, { med: 'Elvanse' }), MON), MON, '10:45');
    expect(log.takenOn(state, TUE).words).toBe('Elvanse');
    // An old one further back still says what it can.
    const old = say(state, '2026-11-20', { med: 'Elvanse', adherence: 'late', times: ['08:00'] });
    expect(log.takenOn(old, TUE).words).toBe('Elvanse at 8am');
  });

  it('gives an old one its usual time again with another answer', () => {
    const before = say(taking(), TUE, { adherence: 'late', times: ['11:20'] });
    const { state, undo } = log.answer(
      before,
      TUE,
      log.tookIt(before, TUE, 'ontime'),
      'All on time',
      NOW,
    );
    expect(day(state, TUE)).toMatchObject({ adherence: 'ontime', times: ['08:00'] });
    expect(log.takenOn(state, '2026-11-25').words).toBe('Elvanse 50mg at 8am');
    expect(undo!.inverse(state, NOW)).toEqual(before);
    // Its own, where nothing else says.
    const alone = oldLate([TUE, '11:20']);
    expect(day(say(alone, TUE, log.tookIt(alone, TUE, 'ontime')), TUE).times).toEqual(['11:20']);
  });

  /** A day as it was kept then: what was taken, when, and whether it was late. */
  const kept = (state: AppDomains, date: string, med: string, times: string[], isLate: boolean) =>
    say(state, date, { med, dose: '10', times, adherence: isLate ? 'late' : 'ontime' });

  it('is put right only by a day with as many doses of the same medication', () => {
    // Another medication's time says nothing about this one's.
    let state = kept(start(), '2026-11-21', 'Elvanse', ['08:00'], false);
    state = kept(state, '2026-11-22', 'Ritalin', ['12:30', '17:00'], true);
    state = kept(state, MON, 'Ritalin', ['12:00', '17:00'], true);
    expect(log.takenOn(state, TUE).words).toBe('Ritalin 10 at 12pm and 5pm');
    expect(log.takenOn(state, TUE).carried).toBe('The same as Monday 23 November.');
    // One dose a day says nothing about two, and neither is lost.
    state = kept(start(), '2026-11-22', 'Ritalin', ['08:00'], false);
    state = kept(state, MON, 'Ritalin', ['08:30', '13:00'], true);
    expect(log.takenOn(state, TUE).words).toBe('Ritalin 10 at 8:30am and 1pm');
    // A day with as many doses says which of them was late.
    state = kept(state, '2026-11-20', 'Ritalin', ['08:00', '13:00'], false);
    expect(log.takenOn(state, TUE).words).toBe('Ritalin 10 at 8am and 1pm');
    expect(log.lateDoses(state, MON)).toEqual([
      { usual: '08:00', at: '08:30' },
      { usual: '13:00', at: '' },
    ]);
    // Put to another answer it has its usual times again, and hands those on.
    state = say(state, MON, log.tookIt(state, MON, 'ontime'));
    expect(day(state, MON).times).toEqual(['08:00', '13:00']);
    expect(log.takenOn(state, TUE).words).toBe('Ritalin 10 at 8am and 1pm');
  });

  it('leaves out what cannot be read in a damaged one', () => {
    for (const held of [[null], ['x', 3], [{ usual: 8, at: null }], []]) {
      const state = say(taking(), TUE, { adherence: 'late', times: ['10:45'] });
      state.medication!.days![TUE]!['late'] = held;
      expect(log.takenOn(state, TUE).words).toBe('Elvanse 50mg at 8am');
      expect(log.takenOn(state, '2026-11-25').words).toBe('Elvanse 50mg at 8am');
      expect(() => log.lateDoses(state, TUE)).not.toThrow();
    }
  });
});

describe('the times', () => {
  it('are kept in order, however they were added', () => {
    let state = start();
    for (const time of ['13:00', '08:00']) {
      state = say(state, MON, log.moveTime(state, MON, undefined, time));
    }
    expect(day(state, MON).times).toEqual(['08:00', '13:00']);
    state = say(state, MON, log.moveTime(state, MON, '08:00', '15:00'));
    expect(day(state, MON).times).toEqual(['13:00', '15:00']);
  });

  it('are shown in order where they were written in another', () => {
    const state = say(start(), MON, { med: 'Elvanse', times: ['13:00', '08:00'] });
    expect(log.takenOn(state, MON).words).toBe('Elvanse at 8am and 1pm');
    expect(log.recordRow(state, MON).parts[0]?.text).toBe('Elvanse at 8am and 1pm');
  });

  it('leave out Missed a dose where there is one, unless the day says it already', () => {
    expect(log.mayMissOne(start(), MON)).toBe(true);
    expect(log.mayMissOne(taking(), TUE)).toBe(false);
    expect(log.mayMissOne(say(taking(), TUE, { adherence: 'partial' }), TUE)).toBe(true);
    const twice = say(taking(), TUE, { times: ['08:00', '13:00'] });
    expect(log.mayMissOne(twice, TUE)).toBe(true);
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
    ]);
    expect(row.words).toEqual(['Better: Sent it']);
  });

  it('says the hours asleep only where the person gave them, in hours and minutes', () => {
    const night = say(start(), MON, { bed: '23:40', wake: '07:00' });
    const texts = (state: AppDomains) => log.recordRow(state, MON).parts.map((part) => part.text);
    expect(texts(night)).toEqual(['11:40pm to 7am', '7h 20m between those']);
    expect(texts(log.type(night, MON, { hours: '6.5' }, NOW)).at(-1)).toBe('6h 30m asleep');
    expect(texts(log.type(night, MON, { hours: '7' }, NOW)).at(-1)).toBe('7h asleep');
  });

  it('says one time of a night where the other is not there', () => {
    const state = say(start(), MON, { bed: '23:40' });
    expect(log.recordRow(state, MON).parts.map((part) => part.text)).toEqual([
      'Lights out 11:40pm',
    ]);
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
