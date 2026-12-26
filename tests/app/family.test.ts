import { beforeEach, describe, expect, it } from 'vitest';
import * as family from '../../src/app/family';
import { apart, held } from '../../src/app/held';
import { addStep, makeRoutine, typeIn, typedIn } from '../../src/app/kit';
import { observationsReport } from '../../src/app/observations-report';
import { migrateApp, type AppDomains } from '../../src/app/state';
import { mergeDocuments } from '../../src/kernel/backup';
import { createDocument, type AdnotiaDocument } from '../../src/kernel/store';

const NOW = new Date('2026-11-24T10:05:00');
const DAY = '2026-11-24';
const fresh = (): AppDomains => migrateApp(createDocument({ now: NOW }).domains, NOW);

let state: AppDomains;
let sam: string;
let ada: string;
beforeEach(() => {
  const one = family.addChild(fresh(), ' Sam ', '4-11', NOW)!;
  const two = family.addChild(one.state, 'Ada', '12-17', new Date(NOW.getTime() + 1000))!;
  [sam, ada] = [one.id, two.id];
  state = two.state;
});

/** A change to one child's tools, as the pages make it. */
const inView = (id: string, change: (view: family.View) => AppDomains): AppDomains =>
  family.withView(state, id, change(family.viewOf(state, id)) as family.View);
const note = (what: string, more = {}) => ({ where: 'home', what, ...more });

describe('the children', () => {
  it('are a nickname and an age band, in the order they were added', () => {
    expect(family.childrenOf(state).map((child) => child.nickname)).toEqual(['Sam', 'Ada']);
    expect(Object.keys(family.childOf(state, sam)!).sort()).toEqual([
      'ageBand',
      'createdAt',
      'modules',
      'nickname',
    ]);
    expect(family.addChild(state, '   ', '4-11', NOW)).toBeUndefined();
    expect(state.bench.tools).toContain('family');
  });

  it('keep the last name they had while the field is empty', () => {
    expect(family.childOf(family.nameChild(state, sam, ' '), sam)!.nickname).toBe('Sam');
    expect(family.childOf(family.nameChild(state, sam, 'Sammy '), sam)!.nickname).toBe('Sammy');
  });

  it('go with everything about them: what is kept, what is half typed, and their pages', () => {
    state = inView(sam, (view) => family.addNote(view, DAY, note('Shoes'), NOW).state);
    state = inView(sam, (view) => typeIn(view, 'note-what', 'half a sentence'));
    state = inView(ada, (view) => typeIn(view, 'note-what', 'Ada’s'));
    const ui = {
      at: NOW.toISOString(),
      tab: 'tools' as const,
      stack: [{ kind: 'family' }, { kind: 'familyNotes', id: sam }] as never,
      list: 'inbox' as const,
      scroll: {},
    };
    state = { ...state, bench: { ...state.bench, ui } };
    const { state: after } = family.removeChild(state, sam);
    expect(family.childrenOf(after).map((child) => child.nickname)).toEqual(['Ada']);
    expect(JSON.stringify(after)).not.toMatch(/Shoes|half a sentence|Sam/);
    expect(JSON.stringify(after)).not.toContain(sam);
    expect(typedIn(family.viewOf(after, ada), 'note-what')).toBe('Ada’s');
    // The last one takes the key with them, as if there had never been one.
    expect('children' in family.removeChild(after, ada).state).toBe(false);
  });
});

describe('one child’s view', () => {
  it('holds nothing of another child, nor the person’s own routines', () => {
    state = makeRoutine(state, 'My own evening', NOW)!.state;
    state = inView(ada, (view) => family.addNote(view, DAY, note('About Ada'), NOW).state);
    const seen = JSON.stringify(family.viewOf(state, sam));
    expect(seen).not.toMatch(/Ada|My own evening/);
    expect(family.viewOf(state, sam).routines.routines).toEqual([]);
  });

  it('writes only that child, and leaves the person’s own as it was', () => {
    state = makeRoutine(state, 'My own evening', NOW)!.state;
    const before = { mine: state.routines, ada: family.childOf(state, ada) };
    state = inView(sam, (view) => {
      const made = makeRoutine(view, 'Bedtime', NOW)!;
      return addStep(made.state, made.id, 'Teeth', NOW);
    });
    expect(family.childOf(state, sam)!.routines!.routines[0]).toMatchObject({
      title: 'Bedtime',
      steps: [{ title: 'Teeth' }],
    });
    expect(state.routines).toBe(before.mine);
    expect(family.childOf(state, ada)).toBe(before.ada);
  });

  it('gives back the same child when nothing in it changed', () => {
    const after = inView(sam, (view) => typeIn(view, 'pair-first', 'Sho'));
    expect(family.childOf(after, sam)).toEqual(family.childOf(state, sam));
    expect(typedIn(family.viewOf(after, sam), 'pair-first')).toBe('Sho');
    expect(typedIn(family.viewOf(after, ada), 'pair-first')).toBe('');
  });

  it('writes nothing for a child who has gone', () => {
    const view = family.viewOf(state, sam);
    const { state: gone } = family.removeChild(state, sam);
    expect(family.withView(gone, sam, family.setPair(view, PAIR).state as family.View)).toBe(gone);
  });
});

const PAIR = { first: 'Shoes', then: 'Tablet' };

describe('what was noticed', () => {
  const add = (date: string, what: string, more = {}, at = NOW) =>
    inView(sam, (view) => family.addNote(view, date, note(what, more), at).state);
  const notes = () => family.notesOf(family.viewOf(state, sam));

  it('is newest first, the last written first within a day', () => {
    state = add('2026-11-23', 'Monday');
    state = add(DAY, 'Morning');
    state = add(DAY, 'Later');
    expect(notes().map((held) => held.what)).toEqual(['Later', 'Morning', 'Monday']);
  });

  it('keeps no answer that was left blank, and nothing with no words', () => {
    state = add(DAY, ' Threw both shoes ', { before: '  ', helped: ' Stairs ' });
    expect(notes()[0]).toMatchObject({ what: 'Threw both shoes', helped: 'Stairs' });
    expect(notes()[0]).not.toHaveProperty('before');
    expect(add(DAY, '   ')).toEqual(state);
  });

  it('is changed on its own page, and keeps its words if they are all deleted', () => {
    state = add(DAY, 'Shoes', { before: 'Tired' });
    const [{ id }] = notes() as [family.Note];
    const change = (given: object) =>
      (state = inView(sam, (view) => family.changeNote(view, id, given)));
    change({ what: '' });
    change({ before: '', where: 'school' });
    expect(notes()[0]).toEqual({ id, date: DAY, what: 'Shoes', where: 'school' });
  });

  it('moves to another day, and Undo puts it back where it stood', () => {
    state = add(DAY, 'One');
    state = add(DAY, 'Two');
    state = add(DAY, 'Three');
    const before = family.childOf(state, sam)!.observations;
    const view = family.viewOf(state, sam);
    const two = notes()[1]!;
    const moved = family.moveNote(view, two.id, '2026-11-20', new Date('2026-11-25T09:00:00'));
    expect(family.notesOf(moved.state).map(({ what, date }) => [what, date])).toEqual([
      ['Three', DAY],
      ['One', DAY],
      ['Two', '2026-11-20'],
    ]);
    // Something written in between is kept.
    const later = family.addNote(moved.state, DAY, note('Four'), new Date('2026-11-25T09:01:00'));
    const back = moved.undo!.inverse(later.state, NOW);
    expect(family.notesOf(back).map((held) => held.what)).toEqual(['Four', 'Three', 'Two', 'One']);
    expect(moved.undo!.inverse(moved.state, NOW).observations).toEqual(before);
  });

  it('is taken out with Undo to put it back', () => {
    state = add(DAY, 'One');
    state = add(DAY, 'Two');
    const view = family.viewOf(state, sam);
    const gone = family.removeNote(view, family.notesOf(view)[1]!);
    expect(family.notesOf(gone.state).map((held) => held.what)).toEqual(['Two']);
    expect(gone.undo!.inverse(gone.state, NOW).observations).toEqual(view.observations);
  });

  it('prints in the parent’s words, with no name, no age and no count of days', () => {
    state = add(DAY, 'Threw both shoes');
    const { observations } = family.childOf(state, sam)!;
    const sheet = observationsReport(observations, 30, NOW);
    expect(sheet.html).toContain('Threw both shoes');
    expect(sheet.text).not.toMatch(/Sam|11|patient|days logged|no entry/);
    expect(observationsReport(undefined, 30, NOW).empty).toBe(true);
  });
});

describe('first and then', () => {
  const view = () => family.viewOf(state, sam);

  it('is both halves or neither, and each change can be taken back', () => {
    expect(family.setPair(view(), { first: 'Shoes', then: ' ' }).state).toEqual(view());
    const set = family.setPair(view(), PAIR);
    expect((set.state as family.View).firstThen).toEqual(PAIR);
    expect((set.undo!.inverse(set.state, NOW) as family.View).firstThen).toBeUndefined();
    const cleared = family.clearPair(set.state as family.View);
    expect((cleared.state as family.View).firstThen).toBeUndefined();
    expect((cleared.undo!.inverse(cleared.state, NOW) as family.View).firstThen).toEqual(PAIR);
  });
});

describe('the star chart', () => {
  const FORM = { earns: 'Getting dressed', goal: '5', reward: 'Friday’s film' };
  const chart = () => family.viewOf(state, sam).chart;
  const change = (given: (view: family.View) => { state: AppDomains }) =>
    (state = inView(sam, (view) => given(view).state));

  it('goes up by one when a parent presses it, and offers no way to take one back', () => {
    change((view) => family.setChart(view, FORM));
    expect(chart()).toEqual({
      earns: 'Getting dressed',
      goal: 5,
      reward: 'Friday’s film',
      points: 0,
    });
    const given = family.giveStar(family.viewOf(state, sam));
    expect(given.undo).toBeUndefined();
    change(() => given);
    expect(chart()!.points).toBe(1);
  });

  it('keeps its stars when what it is for is changed, and starts again only when asked', () => {
    change((view) => family.setChart(view, FORM));
    change(family.giveStar);
    change((view) => family.setChart(view, { earns: 'Teeth', goal: '', reward: '' }));
    expect(chart()).toEqual({ earns: 'Teeth', points: 1 });
    change(family.chartAgain);
    expect(chart()!.points).toBe(0);
  });

  it('takes a goal of one to a hundred, or none', () => {
    for (const [goal, kept] of [
      ['0', undefined],
      ['-3', undefined],
      ['abc', undefined],
      ['2.4', 2],
      ['5000', 100],
    ] as const) {
      change((view) => family.setChart(view, { ...FORM, goal }));
      expect(chart()!.goal, goal).toBe(kept);
    }
  });
});

describe('where a child is kept', () => {
  const document = (from = state): AdnotiaDocument => {
    const empty = createDocument({ now: NOW });
    return { ...empty, ...apart(from, empty.family) };
  };

  it('is in the child’s own profile, and in none of the domains', () => {
    state = inView(sam, (view) => family.addNote(view, DAY, note('Shoes'), NOW).state);
    const { domains, family: kept } = document();
    expect(domains).not.toHaveProperty('children');
    expect(JSON.stringify(domains)).not.toContain('Shoes');
    expect(kept.children[sam]).toMatchObject({ nickname: 'Sam', observations: {} });
    expect(held(document())).toEqual(state);
  });

  it('leaves behind no words about a child who has gone, whichever window had them', () => {
    state = inView(sam, (view) => typeIn(view, 'note-what', 'About Sam'));
    state = inView(ada, (view) => typeIn(view, 'note-what', 'About Ada'));
    const { [sam]: _gone, ...children } = state.children!;
    const { fields } = migrateApp({ ...state, children }, NOW).bench.drafts;
    expect(Object.values(fields)).toEqual(['About Ada']);
  });

  it('is not there at all with no child', () => {
    expect('children' in held(createDocument({ now: NOW }))).toBe(false);
    expect(document(fresh()).family.children).toEqual({});
  });

  it('takes nothing off this phone when an older backup is restored', () => {
    const add = (what: string, at: string) =>
      (state = inView(sam, (view) => family.addNote(view, DAY, note(what), new Date(at)).state));
    const FORM = { earns: 'Getting dressed', goal: '5', reward: '' };
    state = inView(sam, (view) => family.setChart(view, FORM).state);
    add('Before the backup', '2026-11-24T10:05:00');
    const older = document();

    add('After the backup', '2026-11-24T18:00:00');
    for (let i = 0; i < 3; i++) state = inView(sam, (view) => family.giveStar(view).state);
    state = inView(sam, (view) => family.setPair(view, PAIR).state);
    state = family.nameChild(state, sam, 'Sammy');

    const merged = held(mergeDocuments(document(), older).document);
    const view = family.viewOf(merged, sam);
    expect(family.notesOf(view).map((held) => held.what)).toEqual([
      'After the backup',
      'Before the backup',
    ]);
    expect(view.chart!.points).toBe(3);
    expect(view.firstThen).toEqual(PAIR);
    expect(family.childOf(merged, sam)!.nickname).toBe('Sammy');
    // And the file fills in what this phone never had.
    const onto = held(mergeDocuments(createDocument({ now: NOW }), older).document);
    expect(family.childrenOf(onto).map((child) => child.nickname)).toEqual(['Sam', 'Ada']);
  });
});

describe('an older backup, once a note has been moved to another day', () => {
  const file = (from = state): AdnotiaDocument => {
    const empty = createDocument({ now: NOW });
    return { ...empty, ...apart(from, empty.family) };
  };
  const YESTERDAY = '2026-11-23';
  const moved = (more: string[] = []) => {
    for (const what of ['Shoes', ...more]) {
      state = inView(sam, (view) => family.addNote(view, DAY, note(what), NOW).state);
    }
    const older = file();
    const { id } = family.notesOf(family.viewOf(state, sam)).find((held) => held.what === 'Shoes')!;
    state = inView(sam, (view) => family.moveNote(view, id, YESTERDAY, NOW).state);
    return older;
  };
  const after = (older: AdnotiaDocument, onto = file()) => {
    const merged = held(mergeDocuments(onto, older).document);
    const view = family.viewOf(merged, sam);
    return {
      notes: family.notesOf(view).map(({ what, date }) => [what, date]),
      days: Object.keys(view.observations?.days ?? {}),
    };
  };

  it('leaves it on the day it was moved to, once, and brings back no empty day', () => {
    expect(after(moved())).toEqual({ notes: [['Shoes', YESTERDAY]], days: [YESTERDAY] });
  });

  it('still brings back what else that day held', () => {
    const older = moved(['Coat']);
    const { id } = family.notesOf(family.viewOf(state, sam)).find((held) => held.what === 'Coat')!;
    state = inView(sam, (view) => family.removeNote(view, family.noteOf(view, id)!).state);
    expect(after(older).notes).toEqual([
      ['Coat', DAY],
      ['Shoes', YESTERDAY],
    ]);
  });

  it('is all of it, on the days it had, where there is nothing here', () => {
    const older = moved(['Coat']);
    expect(after(older, createDocument({ now: NOW })).notes).toEqual([
      ['Coat', DAY],
      ['Shoes', DAY],
    ]);
  });
});

describe('reading a damaged copy of a child', () => {
  const read = (child: object) =>
    migrateApp({ ...fresh(), children: { [sam]: child } } as unknown as AppDomains, NOW).children![
      sam
    ]!;
  const whole = { nickname: 'Sam', ageBand: '4-11', createdAt: NOW.toISOString(), modules: {} };

  it('repairs the chart and the pair, and keeps what it can of them', () => {
    const kept = read({ ...whole, chart: { earns: 'Teeth', points: 'x', goal: -1 }, firstThen: 5 });
    expect(kept.chart).toEqual({ earns: 'Teeth', points: 0 });
    expect(kept).not.toHaveProperty('firstThen');
  });

  it('never guesses at what a parent wrote down', () => {
    const wrong = { days: { [DAY]: { entries: [{ id: 'a' }] } } };
    expect(() => read({ ...whole, observations: wrong })).toThrow('notes about a child');
    expect(() => read({ ...whole, nickname: 7 })).toThrow('children');
  });

  it('hands back a whole one as it was', () => {
    state = inView(sam, (view) => family.addNote(view, DAY, note('Shoes'), NOW).state);
    expect(migrateApp(state, NOW).children).toBe(state.children);
  });
});
