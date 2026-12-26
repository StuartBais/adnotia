// @vitest-environment jsdom
// Family, the parent's side (docs/decisions/ADR-061). Its rules are in
// tests/app/family.test.ts, and what a child is handed in handed.test.ts.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FAMILY } from '../../src/app/family-words';
import { BACK } from '../../src/app/keep-words';
import { FAMILY_CRISIS_STRINGS } from '../../src/kernel/shell/crisis-words';
import type { ChildProfile } from '../../src/kernel/store';
import {
  choices,
  controls,
  goBack,
  mount,
  nameOf,
  outlastSheet,
  outlastUndo,
  press,
  reload,
  said,
  settle,
  unmount,
  visibleText,
  type Mounted,
} from './mount';

const AT = '2026-11-24T10:05:00';
const DAY = '2026-11-24';

beforeEach(() => vi.stubGlobal('print', vi.fn()));
afterEach(() => {
  unmount();
  vi.unstubAllGlobals();
});

const maybe = (m: Mounted, id: string) =>
  m.container.querySelector<HTMLElement>(`[id="${id}"]`) ?? undefined;
const shown = (m: Mounted) => m.container.querySelector('.screen')?.textContent ?? '';
const $ = (m: Mounted, id: string) => {
  const node = maybe(m, id);
  if (!node) throw new Error(`no ${id} on: ${shown(m)}`);
  return node;
};
/** Each tapped as a person does, with a moment between. */
const tap = (m: Mounted, ...ids: string[]) => {
  for (const id of ids) {
    const node = $(m, id);
    node.focus();
    node.click();
    vi.advanceTimersByTime(1);
    settle(m);
  }
};
const back = (m: Mounted, times = 1) => {
  $(m, 'b-back').focus();
  for (let i = 0; i < times; i++) goBack();
  settle(m);
};
const write = (m: Mounted, id: string, value: string) => {
  const input = $(m, id) as HTMLInputElement;
  input.focus();
  input.value = value;
  for (const kind of ['input', 'change']) input.dispatchEvent(new Event(kind, { bubbles: true }));
  input.blur();
  settle(m);
};
const title = (m: Mounted) => nameOf($(m, 'p-head'));
const kids = (m: Mounted): Record<string, ChildProfile> => m.store.document().family.children;
const only = (m: Mounted): ChildProfile => Object.values(kids(m))[0]!;
const paper = () => document.querySelector('.print-plain, .print-sheet');

/** Somebody new, on Family. */
const open = async () => {
  const m = await mount(AT, 'nothing');
  tap(m, 't-tools', 'tl-family');
  return m;
};
const adding = (m: Mounted, name: string, band = '4-11') => {
  write(m, 'k-family-name', name);
  tap(m, `k-family-age-${band}`, 'k-family-add');
};
/** Sam is added, and that child's page is open. */
const withSam = async () => {
  const m = await open();
  adding(m, 'Sam');
  return m;
};
/** What is on the page itself to press: not Back, Me, Undo or the tabs. */
const offered = (m: Mounted) => controls($(m, 'p-head').parentElement!).map((node) => node.id);
/** The one thing set large and light on the page, where there is one. */
const main = (m: Mounted) =>
  [...m.container.querySelectorAll('.screen .pill.white')]
    .filter((node) => !node.closest('[hidden]'))
    .map((node) => node.id);
const note = (m: Mounted, what: string) => {
  write(m, 'k-note-what', what);
  tap(m, 'k-add');
};

type Days = Record<string, { entries: Record<string, string>[] }>;
const days = (m: Mounted) => (only(m).observations as { days: Days }).days;
/** What the form for a note holds, and where and when it says that was. */
const form = (m: Mounted) => ({
  ...Object.fromEntries(
    ['what', 'before', 'helped'].map((field) => [
      field,
      ($(m, `k-note-${field}`) as HTMLTextAreaElement).value,
    ]),
  ),
  where: m.container.querySelector('[id^="k-where-"][aria-checked="true"]')!.id.slice(8),
  when: ($(m, 'k-when') as HTMLInputElement).value,
});
const EMPTY = { what: '', before: '', helped: '', where: 'home' };

describe('Family, opened for the first time', () => {
  it('asks what the child is called and how old they are, and opens their page', async () => {
    const m = await open();
    expect(title(m)).toBe('Family');
    expect(shown(m)).toContain('What do you call them?');
    expect(document.activeElement).not.toBe(document.body);
    tap(m, 'k-family-add');
    expect(shown(m)).toContain(FAMILY.needName);
    expect(kids(m)).toEqual({});
    write(m, 'k-family-name', '  Sam ');
    tap(m, 'k-family-age-12-17', 'k-family-add');
    expect(title(m)).toBe('Sam');
    expect(document.activeElement).toBe($(m, 'p-head'));
    expect(only(m)).toMatchObject({ nickname: 'Sam', ageBand: '12-17' });
    expect(Object.keys(only(m)).sort()).toEqual(['ageBand', 'createdAt', 'modules', 'nickname']);
  });

  it('is on Home from then on, with nothing there about the child', async () => {
    const m = await withSam();
    press(m.container, 'Home');
    expect(maybe(m, 'tl-family')).toBeDefined();
    expect(shown(m)).not.toContain('Sam');
    tap(m, 'tl-family');
    expect(nameOf($(m, 'b-back'))).toBe('Back to Home');
    expect(maybe(m, 'k-family-name')).toBeUndefined();
    expect(shown(m)).toContain('Sam');
  });

  it('opens a child’s page on what a parent does there, and hands the phone over below it', async () => {
    const m = await withSam();
    // The way to a passcode stands where the way to hand it over will, and leads nothing.
    expect(offered(m)).toEqual([
      'm-familyNotes',
      'm-familyRoutines',
      'm-familyPair',
      'm-familyChart',
      'm-passcode',
      'l-more-child',
    ]);
    expect(main(m)).toEqual([]);
    expect(shown(m)).toContain(FAMILY.needCode);
    const seen = [visibleText(m.container)];
    for (const id of ['m-familyRoutines', 'm-familyChart']) {
      tap(m, id);
      seen.push(visibleText(m.container));
      back(m);
    }
    expect(seen.join(' ')).not.toContain('Hand to');
    // Coming back from the page it leads to lands on it.
    tap(m, 'm-passcode');
    expect(title(m)).toBe('Passcode');
    back(m);
    expect(document.activeElement?.id).toBe('m-passcode');
  });

  it('comes back to the child whose page a passcode was set from, and from Settings stays', async () => {
    let on = false;
    const m = await mount(AT, 'nothing', undefined, {
      on: () => on,
      set: async () => {
        on = true;
        return 'done';
      },
    });
    const set = async () => {
      tap(m, 'k-set');
      write(m, 'ts-field', '135790');
      write(m, 'k-two', '135790');
      tap(m, 'k-go');
      await vi.waitFor(() => expect(maybe(m, 'k-set')).toBeUndefined());
      outlastSheet();
      settle(m);
    };
    tap(m, 't-tools', 'tl-family');
    adding(m, 'Sam');
    tap(m, 'm-passcode');
    await set();
    expect(title(m)).toBe('Sam');
    expect(said(m)).toContain('Passcode set');
    expect(document.activeElement).toBe($(m, 'p-head'));
    // There is nothing of Sam's to show yet, so handing over does not lead the page.
    expect(offered(m).slice(4)).toEqual(['k-hand', 'l-more-child']);
    expect(main(m)).toEqual([]);
    tap(m, 'm-familyPair');
    write(m, 'k-pair-first', 'Shoes');
    write(m, 'k-pair-then', 'Tablet');
    tap(m, 'k-pair');
    back(m);
    expect(main(m)).toEqual(['k-hand']);
    // One step back is Family, and not the page the passcode was set on.
    back(m);
    expect(title(m)).toBe('Family');

    on = false;
    tap(m, 'b-me', 'm-settings', 'k-passcode');
    await set();
    expect(title(m)).toBe('Passcode');
    expect(document.activeElement).toBe($(m, 'p-head'));
  });

  it('for somebody of 12 to 17 leads with what is for them, and keeps the other two in one row', async () => {
    const m = await open();
    adding(m, 'Robin', '12-17');
    const folded = ['m-familyNotes', 'm-familyRoutines', 'fr-older', 'l-more-younger'];
    expect(offered(m)).toEqual([...folded, 'm-passcode', 'l-more-child']);
    expect(nameOf($(m, 'fr-older'))).toBe('If they are thirteen or older');
    tap(m, 'fr-older');
    expect(title(m)).toBe('If they are thirteen or older');
    back(m);
    expect(document.activeElement?.id).toBe('fr-older');
    tap(m, 'l-more-younger', 'm-familyPair');
    write(m, 'k-pair-first', 'Homework');
    write(m, 'k-pair-then', 'Games');
    tap(m, 'k-pair', 'l-more-pair', 'k-pair-clear');
    back(m);
    // To its own row, which is still in view with nothing in it.
    expect(document.activeElement?.id).toBe('m-familyPair');
    expect(offered(m)).toContain('m-familyPair');
  });

  it('changes what the page holds with the age, and leaves the age open under the finger', async () => {
    const m = await withSam();
    tap(m, 'l-more-child', 'k-family-age-12-17');
    expect(offered(m)).toContain('fr-older');
    expect(document.activeElement?.id).toBe('k-family-age-12-17');
    expect($(m, 'k-family-age-12-17').getAttribute('aria-checked')).toBe('true');
    expect($(m, 'l-more-child').getAttribute('aria-expanded')).toBe('true');
    tap(m, 'k-family-age-4-11');
    expect(offered(m)).not.toContain('fr-older');
    // One with something set in either opens on them.
    tap(m, 'm-familyChart');
    write(m, 'k-earns', 'Getting dressed');
    tap(m, 'k-chart');
    back(m);
    tap(m, 'l-more-child', 'k-family-age-12-17');
    expect(offered(m)).toContain('m-familyChart');
    back(m);
    tap(m, `c-${Object.keys(kids(m))[0]}`);
    expect($(m, 'l-more-child').getAttribute('aria-expanded')).toBe('false');
  });

  it('leaves the age open under the finger where the page was gone back to', async () => {
    const m = await withSam();
    const open = (row: string) => $(m, `l-more-${row}`).getAttribute('aria-expanded');
    tap(m, 'l-more-child', 'm-familyNotes');
    back(m);
    expect(open('child')).toBe('true');
    tap(m, 'k-family-age-12-17');
    expect(open('child')).toBe('true');
    expect(document.activeElement?.id).toBe('k-family-age-12-17');
    // The same for the row an older child's page has.
    tap(m, 'l-more-younger', 'm-familyNotes');
    back(m);
    tap(m, 'l-more-younger', 'k-family-age-4-11', 'k-family-age-12-17');
    expect(open('younger')).toBe('false');
    tap(m, 'l-more-younger', 'k-family-age-4-11', 'k-family-age-12-17');
    expect(open('younger')).toBe('true');
  });

  it('gives over what the parent set up for this child, after the name is kept', async () => {
    const given: unknown[] = [];
    const handOver = async (ready: () => unknown) => {
      given.push(ready());
      return 'done' as const;
    };
    const m = await mount(AT, 'nothing', undefined, { on: () => true, handOver });
    tap(m, 't-tools', 'tl-family');
    write(m, 'k-family-name', 'Sam');
    tap(m, 'k-family-add', 'm-familyPair');
    write(m, 'k-pair-first', 'Shoes');
    write(m, 'k-pair-then', 'Tablet');
    tap(m, 'k-pair');
    back(m);
    expect(shown(m)).toContain('Showing: first Shoes, then Tablet.');
    const name = $(m, 'k-family-called') as HTMLInputElement;
    name.value = 'Sammy';
    name.dispatchEvent(new Event('input', { bubbles: true }));
    expect(nameOf($(m, 'k-hand'))).toBe('Hand to Sammy');
    tap(m, 'k-hand');
    expect(given).toEqual([
      {
        nickname: 'Sammy',
        routines: [],
        pair: { first: 'Shoes', then: 'Tablet' },
        stars: 0,
      },
    ]);
    expect(shown(m)).not.toContain(FAMILY.handPauses);
  });
});

describe('what was noticed', () => {
  it('is written in a few words, and is under it straight away', async () => {
    const m = await withSam();
    tap(m, 'm-familyNotes', 'k-add');
    expect(shown(m)).toContain('Write what happened, and it will save.');
    write(m, 'k-note-what', 'Threw both shoes');
    tap(m, 'k-where-school', 'k-add');
    expect(said(m)).toContain('Saved');
    const [entry] = (only(m).observations as { days: Record<string, { entries: object[] }> }).days[
      DAY
    ]!.entries;
    expect(entry).toMatchObject({ what: 'Threw both shoes', where: 'school' });
    expect(Object.keys(entry!).sort()).toEqual(['id', 'what', 'where']);
    expect(m.container.querySelector('.notes')!.textContent).toBe(
      '24 Nov, Tue · At school, Threw both shoes',
    );
    // The form is empty again, on the place it starts from.
    expect(($(m, 'k-note-what') as HTMLTextAreaElement).value).toBe('');
    expect($(m, 'k-where-home').getAttribute('aria-checked')).toBe('true');
    press(m.container, /^Undo/);
    expect(m.container.querySelector('.notes')).toBeNull();
    expect(days(m)).toEqual({});
  });

  it('is kept with what helped, which is asked over Save and is empty for the next', async () => {
    const m = await withSam();
    tap(m, 'm-familyNotes');
    const at = (id: string) => offered(m).indexOf(id);
    expect(at('l-more-more')).toBe(at('k-when') + 1);
    expect(at('k-add')).toBe(at('l-more-more') + 1);
    tap(m, 'l-more-more');
    expect(at('k-add')).toBe(at('k-note-helped') + 1);
    write(m, 'k-note-before', 'Tablet had just gone off');
    write(m, 'k-note-helped', 'A snack');
    note(m, 'Threw both shoes');
    expect(shown(m)).toContain('Beforehand: Tablet had just gone off');
    expect($(m, 'l-more-more').getAttribute('aria-expanded')).toBe('false');
    expect(form(m)).toEqual({ ...EMPTY, when: DAY });
  });

  it('shows words left in the part that folds, open and over Save', async () => {
    const m = await withSam();
    tap(m, 'm-familyNotes');
    note(m, 'Ran into the road');
    tap(m, 'l-more-more');
    write(m, 'k-note-helped', 'Holding hands');
    back(m);
    tap(m, 'm-familyNotes');
    expect($(m, 'l-more-more').getAttribute('aria-expanded')).toBe('true');
    expect(form(m)).toEqual({ ...EMPTY, helped: 'Holding hands', when: DAY });
    expect(offered(m).indexOf('k-add')).toBe(offered(m).indexOf('k-note-helped') + 1);
  });

  it('starts each on the first place and today, whatever was tapped once the last was saved', async () => {
    const m = await withSam();
    tap(m, 'm-familyNotes');
    note(m, 'Ran into the road');
    // To put that one right, perhaps. It is not in the form any more.
    tap(m, 'k-where-school');
    write(m, 'k-when', '2026-11-20');
    back(m);
    tap(m, 'm-familyNotes');
    expect(form(m)).toEqual({ ...EMPTY, when: DAY });
    // Nor do they come back once there are words for them to be kept with.
    write(m, 'k-note-what', 'Threw his plate');
    back(m);
    tap(m, 'm-familyNotes');
    expect(form(m)).toEqual({ ...EMPTY, what: 'Threw his plate', when: DAY });
    tap(m, 'k-add');
    expect(Object.keys(days(m))).toEqual([DAY]);
    expect(days(m)[DAY]!.entries).toMatchObject([
      { what: 'Ran into the road', where: 'home' },
      { what: 'Threw his plate', where: 'home' },
    ]);
  });

  it('is about the day it was begun on, when it is finished on another', async () => {
    let m = await withSam();
    tap(m, 'm-familyNotes');
    write(m, 'k-note-what', 'Threw both');
    m = await reload(m, 60 * 24 * 2);
    tap(m, 't-tools', 'tl-family', `c-${Object.keys(kids(m))[0]}`, 'm-familyNotes');
    expect(form(m)).toEqual({ ...EMPTY, what: 'Threw both', when: DAY });
    write(m, 'k-note-what', 'Threw both shoes');
    tap(m, 'k-add');
    expect(Object.keys(days(m))).toEqual([DAY]);
    expect(form(m)).toEqual({ ...EMPTY, when: '2026-11-26' });
  });

  it('goes back in the form with Undo, all of it, and over nothing newer', async () => {
    const m = await withSam();
    tap(m, 'm-familyNotes', 'l-more-more', 'k-where-school');
    write(m, 'k-when', '2026-11-21');
    write(m, 'k-note-helped', 'A snack');
    note(m, 'Threw both shoes');
    const whole = { what: 'Threw both shoes', before: '', helped: 'A snack', where: 'school' };
    press(m.container, /^Undo/);
    expect(days(m)).toEqual({});
    expect(form(m)).toEqual({ ...whole, when: '2026-11-21' });
    expect($(m, 'l-more-more').getAttribute('aria-expanded')).toBe('true');
    // As it was, so it is saved again as it was, from another page too.
    tap(m, 'k-add');
    expect(days(m)['2026-11-21']!.entries).toMatchObject([
      { what: 'Threw both shoes', helped: 'A snack', where: 'school' },
    ]);
    back(m);
    press(m.container, /^Undo/);
    tap(m, 'm-familyNotes');
    expect(form(m)).toEqual({ ...whole, when: '2026-11-21' });
    // Where another has been begun, no part of the first is put in with it.
    tap(m, 'k-add');
    write(m, 'k-note-what', 'Slept late');
    press(m.container, /^Undo/);
    expect(days(m)).toEqual({});
    expect(form(m)).toEqual({ ...EMPTY, what: 'Slept late', when: DAY });
  });

  it('is changed or taken out on its own page, and going back lands on it', async () => {
    const m = await withSam();
    tap(m, 'm-familyNotes');
    note(m, 'First');
    note(m, 'Second');
    const row = m.container.querySelector('.notes .rowbtn')!.id;
    tap(m, row);
    expect(title(m)).toMatch(/Today|Tuesday/);
    write(m, 'k-note-before', 'Tablet had just gone off');
    back(m);
    expect(document.activeElement?.id).toBe(row);
    expect(shown(m)).toContain('Beforehand: Tablet had just gone off');
    tap(m, row, 'k-note-remove');
    expect(shown(m)).not.toContain('Second');
    expect(shown(m)).toContain('First');
  });

  it('keeps what is half typed for each child apart, over a reload', async () => {
    let m = await withSam();
    back(m);
    tap(m, 'm-familyNew');
    write(m, 'k-family-name', 'Ada');
    tap(m, 'k-family-add', 'm-familyNotes');
    write(m, 'k-note-what', 'About Ada');
    m = await reload(m, 2);
    expect(($(m, 'k-note-what') as HTMLTextAreaElement).value).toBe('About Ada');
    back(m, 2);
    const sam = Object.entries(kids(m)).find(([, child]) => child.nickname === 'Sam')![0];
    tap(m, `c-${sam}`, 'm-familyNotes');
    expect(($(m, 'k-note-what') as HTMLTextAreaElement).value).toBe('');
  });

  it('puts back the words it keeps where they are all deleted', async () => {
    const m = await withSam();
    tap(m, 'm-familyNotes');
    note(m, 'Threw both shoes');
    tap(m, m.container.querySelector('.notes .rowbtn')!.id);
    write(m, 'k-note-what', '');
    expect(($(m, 'k-note-what') as HTMLTextAreaElement).value).toBe('Threw both shoes');
    write(m, 'k-note-before', 'Tired');
    write(m, 'k-note-before', '');
    expect(($(m, 'k-note-before') as HTMLTextAreaElement).value).toBe('');
  });

  it('takes a day typed a digit at a time, in the same field, with one Undo for all of it', async () => {
    const m = await withSam();
    tap(m, 'm-familyNotes');
    note(m, 'Threw both shoes');
    tap(m, m.container.querySelector('.notes .rowbtn')!.id);
    const field = $(m, 'k-when') as HTMLInputElement;
    field.focus();
    // On the way to the 13th of last month, each digit is a date of its own.
    for (const date of ['2026-11-01', '2026-11-13', '2026-10-13']) {
      field.value = date;
      field.dispatchEvent(new Event('change', { bubbles: true }));
      settle(m);
      expect($(m, 'k-when')).toBe(field);
      expect(document.activeElement).toBe(field);
    }
    expect(title(m)).toContain('13 October');
    const dates = () => Object.keys((only(m).observations as { days: object }).days);
    expect(dates()).toEqual(['2026-10-13']);
    press(m.container, /^Undo/);
    expect(dates()).toEqual([DAY]);
    expect(title(m)).not.toContain('October');
    expect(($(m, 'k-when') as HTMLInputElement).value).toBe(DAY);
  });

  it('keeps the page where it is under a tap that leaves a field, until it has landed', async () => {
    const m = await withSam();
    tap(m, 'm-familyNotes');
    const room = () => m.container.dataset['typing'] !== undefined;
    const field = $(m, 'k-note-what');
    const save = $(m, 'k-add');
    const mouse = (kind: string) => save.dispatchEvent(new MouseEvent(kind, { bubbles: true }));
    field.focus();
    expect(room()).toBe(true);
    mouse('mousedown');
    save.focus();
    expect(room()).toBe(true);
    mouse('mouseup');
    expect(room()).toBe(true);
    vi.advanceTimersByTime(1);
    expect(room()).toBe(false);
    // Left any other way, it goes at once.
    field.focus();
    field.blur();
    expect(room()).toBe(false);
  });

  it('keeps the day chosen with what is half typed, and only with it', async () => {
    let m = await withSam();
    tap(m, 'm-familyNotes');
    write(m, 'k-note-what', 'Threw both shoes');
    write(m, 'k-when', '2026-11-21');
    m = await reload(m, 2);
    expect(($(m, 'k-when') as HTMLInputElement).value).toBe('2026-11-21');
    tap(m, 'k-add');
    const { days } = only(m).observations as { days: object };
    expect(Object.keys(days)).toEqual(['2026-11-21']);
    // The next one is about today, and so is one begun after a day was only looked at.
    expect(($(m, 'k-when') as HTMLInputElement).value).toBe(DAY);
    write(m, 'k-when', '2026-11-20');
    back(m);
    tap(m, 'm-familyNotes');
    expect(($(m, 'k-when') as HTMLInputElement).value).toBe(DAY);
  });

  it('goes to paper for the days chosen, with nothing of the app’s about the child', async () => {
    const m = await withSam();
    tap(m, 'm-familyNotes');
    expect(maybe(m, 'm-familySheet')).toBeUndefined();
    note(m, 'Threw both shoes');
    expect(nameOf($(m, 'm-familySheet'))).toContain('Your notes on one sheet');
    tap(m, 'm-familySheet');
    await vi.waitFor(() => expect(maybe(m, 'p-days')).toBeDefined());
    // The phone says whose they are, and the paper does not.
    expect(title(m)).toBe('Your notes about Sam');
    expect(nameOf($(m, 'p-days'))).toBe('Which days: The last 30 days');
    expect(shown(m)).toContain('Threw both shoes');
    expect(paper()?.textContent).toContain('Threw both shoes');
    expect(paper()?.textContent).not.toMatch(/Sam|4 to 11|patient/);
    tap(m, 'p-days');
    const rows = [...m.container.querySelectorAll('.ts-panel [role="radio"]')];
    expect(rows.map((node) => node.textContent)).toEqual(FAMILY.ranges.map((range) => range.text));
    (rows[0] as HTMLElement).click();
    outlastSheet();
    settle(m);
    expect(nameOf($(m, 'p-days'))).toBe(`Which days: ${FAMILY.ranges[0]!.text}`);
    back(m);
    expect(paper()?.textContent ?? '').not.toContain('Threw both shoes');
  });
});

describe('routines, and the schedule on paper', () => {
  const made = async () => {
    const m = await withSam();
    tap(m, 'm-familyRoutines', 'r-new');
    write(m, 'k-routine-name', 'Getting out in the morning');
    tap(m, 'r-make');
    for (const step of ['Shoes on', 'Coat']) {
      write(m, 'k-step-title', step);
      tap(m, 'r-add');
    }
    return m;
  };

  it('are the child’s own, with no Start, nothing to tick, and none of the adult’s', async () => {
    const m = await made();
    tap(m, 'r-changed');
    expect(shown(m)).toMatch(/Shoes on.*Coat/);
    expect(controls(m.container).map(nameOf).join(' ')).not.toMatch(/Start|Tick|Done/);
    // From here to paper, and back to here.
    tap(m, 'm-familySchedule');
    expect(document.querySelector('.print-plain')?.textContent).toContain('Shoes on');
    back(m);
    expect(title(m)).toBe('Getting out in the morning');
    expect(document.activeElement?.id).toBe('m-familySchedule');
    expect(only(m).routines!.routines[0]!.title).toBe('Getting out in the morning');
    expect(m.store.document().domains.routines.routines).toEqual([]);
    tap(m, 't-tools', 'tl-routines');
    expect(shown(m)).not.toContain('Getting out in the morning');
  });

  it('say when they happen, a time or after something else', async () => {
    const m = await made();
    m.container.querySelector<HTMLElement>('.folds button[aria-expanded]')!.click();
    settle(m);
    tap(m, 'k-when-event');
    write(m, 'k-after', 'After breakfast');
    tap(m, 'r-changed');
    expect(shown(m)).toContain('After breakfast');
    expect(only(m).routines!.routines[0]!.anchor).toEqual({
      kind: 'event',
      text: 'After breakfast',
    });
  });

  it('keep what is chosen, and not what was chosen before it', async () => {
    const m = await made();
    m.container.querySelector<HTMLElement>('.folds button[aria-expanded]')!.click();
    settle(m);
    const kept = () => only(m).routines!.routines[0]!.anchor;
    tap(m, 'k-when-time');
    expect(kept()).toBeUndefined();
    write(m, 'k-at-time', '07:45');
    expect(kept()).toEqual({ kind: 'time', time: '07:45' });
    // Chosen, and nothing said yet: the time is no longer shown, and no longer kept.
    tap(m, 'k-when-event');
    expect(kept()).toBeUndefined();
    write(m, 'k-after', 'After breakfast');
    expect(kept()).toEqual({ kind: 'event', text: 'After breakfast' });
    // Back to the time, which is still in its own field.
    tap(m, 'k-when-time');
    expect(kept()).toEqual({ kind: 'time', time: '07:45' });
    tap(m, 'k-when-time');
    expect(kept()).toBeUndefined();
  });

  it('have nothing to print until there is a step', async () => {
    const m = await withSam();
    tap(m, 'm-familyRoutines', 'r-new');
    write(m, 'k-routine-name', 'Bedtime');
    tap(m, 'r-make');
    back(m);
    tap(m, m.container.querySelector('[id^="rt-"]')!.id);
    expect(title(m)).toBe('Bedtime');
    expect(maybe(m, 'm-familySchedule')).toBeUndefined();
  });

  it('put back a name or a step that is all deleted', async () => {
    const m = await made();
    m.container.querySelector<HTMLElement>('.folds button[aria-expanded]')!.click();
    settle(m);
    const step = m.container.querySelector<HTMLInputElement>('[id^="rn-"]')!;
    for (const [id, words] of [
      ['r-name', 'Getting out in the morning'],
      [step.id, 'Shoes on'],
    ] as const) {
      write(m, id, '');
      expect(($(m, id) as HTMLInputElement).value).toBe(words);
    }
    expect(title(m)).toBe('Getting out in the morning');
  });

  it('print as the parent’s words alone: the nickname, each name and its steps', async () => {
    const m = await made();
    tap(m, 'r-changed');
    back(m);
    tap(m, 'm-familySchedule');
    const page = document.querySelector('.print-plain')!;
    const words = [...page.querySelectorAll('*:not(style)')]
      .filter((node) => node.children.length === 0)
      .map((node) => node.textContent);
    expect(words).toEqual(['Sam', 'Getting out in the morning', 'Shoes on', 'Coat']);
    expect(page.querySelector('input, img, svg')).toBeNull();
    tap(m, 's-print');
    expect(window.print).toHaveBeenCalledTimes(1);
    back(m);
    expect(document.querySelector('.print-plain')?.textContent ?? '').toBe('');
  });
});

describe('first and then, and the star chart', () => {
  it('takes both halves, shows them large, and clears them with Undo', async () => {
    const m = await withSam();
    tap(m, 'm-familyPair');
    expect(shown(m)).toContain('Plausible.');
    write(m, 'k-pair-first', 'Shoes');
    tap(m, 'k-pair');
    expect(only(m).firstThen).toBeUndefined();
    write(m, 'k-pair-then', 'Tablet');
    tap(m, 'k-pair');
    expect(only(m).firstThen).toEqual({ first: 'Shoes', then: 'Tablet' });
    expect(m.container.querySelector('.pair')!.textContent).toBe('FirstShoesThenTablet');
    // It is said once, and what changes it is folded under it.
    expect(offered(m)).toEqual(['l-more-pair']);
    expect(nameOf($(m, 'l-more-pair'))).toBe('Change it');
    expect(document.activeElement).toBe($(m, 'p-head'));
    // Changing one half leaves the other as it is.
    tap(m, 'l-more-pair');
    write(m, 'k-pair-first', 'Bath');
    tap(m, 'k-pair');
    expect(only(m).firstThen).toEqual({ first: 'Bath', then: 'Tablet' });
    expect(offered(m)).toEqual(['l-more-pair']);
    // Kept as it was, it folds away the same.
    tap(m, 'l-more-pair', 'k-pair');
    expect(offered(m)).toEqual(['l-more-pair']);
    expect(document.activeElement).toBe($(m, 'p-head'));
    tap(m, 'l-more-pair', 'k-pair-clear');
    expect(only(m).firstThen).toBeUndefined();
    press(m.container, /^Undo/);
    expect(only(m).firstThen).toEqual({ first: 'Bath', then: 'Tablet' });
    outlastUndo();
  });

  it('opens on what is half typed, where one is being changed', async () => {
    const m = await withSam();
    tap(m, 'm-familyPair');
    write(m, 'k-pair-first', 'Shoes');
    write(m, 'k-pair-then', 'Tablet');
    tap(m, 'k-pair', 'l-more-pair');
    write(m, 'k-pair-first', 'Bath');
    back(m);
    tap(m, 'm-familyPair');
    expect(offered(m)).toContain('k-pair');
    expect(($(m, 'k-pair-first') as HTMLTextAreaElement).value).toBe('Bath');
    expect(m.container.querySelector('.pair')!.textContent).toBe('FirstShoesThenTablet');
  });

  it('gives a star when a parent presses it, and has no control that takes one away', async () => {
    const m = await withSam();
    tap(m, 'm-familyChart');
    write(m, 'k-earns', 'Getting dressed');
    write(m, 'k-goal', '3');
    tap(m, 'k-chart');
    expect(shown(m)).toContain('0 of 3 so far.');
    tap(m, 'k-star', 'k-star');
    expect(shown(m)).toContain('2 of 3 so far.');
    expect(m.container.querySelectorAll('.star')).toHaveLength(2);
    expect(controls(m.container).map(nameOf).join(' ')).not.toMatch(/undo|remove|take/i);
    expect(main(m)).toEqual(['k-star']);
    tap(m, 'k-star');
    expect(shown(m)).toContain('The goal has been reached.');
    // It is out of nothing now, and what comes next leads. Another can still be given.
    expect(m.container.querySelector('.starcount')!.textContent).toBe('3 stars');
    expect(main(m)).toEqual(['k-again']);
    expect(offered(m).slice(0, 2)).toEqual(['k-again', 'k-star']);
    expect(document.activeElement?.id).toBe('k-star');
    back(m);
    expect(nameOf($(m, 'm-familyChart'))).toBe('Star chart, 3 stars');
    tap(m, 'm-familyChart');
    // Starting again is asked about first.
    tap(m, 'k-again', 'ts-close');
    outlastSheet();
    expect(only(m).chart).toMatchObject({ points: 3 });
    tap(m, 'k-again', 'k-again-yes');
    outlastSheet();
    expect(only(m).chart).toMatchObject({ points: 0, earns: 'Getting dressed' });
    expect(shown(m)).toContain('0 of 3 so far.');
    expect(main(m)).toEqual(['k-star']);
  });
});

describe('a child’s name, age and removal', () => {
  const unfold = (m: Mounted) => tap(m, 'l-more-child');

  it('are at the foot of the child’s page, and an empty name keeps the last one', async () => {
    const m = await withSam();
    unfold(m);
    write(m, 'k-family-called', 'Sammy');
    tap(m, 'k-family-age-12-17');
    back(m);
    expect(shown(m)).toContain('Sammy, 12 to 17');
    tap(m, `c-${Object.keys(kids(m))[0]}`);
    unfold(m);
    write(m, 'k-family-called', 'Josie');
    expect(title(m)).toBe('Josie');
    expect($(m, 'k-family-remove').textContent).toBe('Remove Josie');
    write(m, 'k-family-called', ' ');
    expect(($(m, 'k-family-called') as HTMLTextAreaElement).value).toBe('Josie');
    back(m);
    expect(only(m).nickname).toBe('Josie');
  });

  it('removes everything about the child in one place, asked first', async () => {
    const m = await withSam();
    tap(m, 'm-familyNotes');
    note(m, 'Threw both shoes');
    back(m);
    unfold(m);
    tap(m, 'k-family-remove');
    expect(m.container.querySelector('.ts-panel')!.textContent).toContain(
      'Everything recorded about them goes too',
    );
    tap(m, 'ts-close');
    outlastSheet();
    expect(kids(m)).not.toEqual({});
    tap(m, 'k-family-remove', 'k-family-gone');
    outlastSheet();
    settle(m);
    expect(kids(m)).toEqual({});
    expect(title(m)).toBe('Family');
    expect(JSON.stringify(m.store.document())).not.toMatch(/Sam|Threw both/);
    expect(paper()?.textContent ?? '').not.toContain('Threw');
  });
});

describe('the page for when things are bad', () => {
  const lines = async (m: Mounted) => {
    tap(m, 'b-me', 'm-crisis');
    const text = shown(m);
    back(m, 2);
    return text;
  };

  it('has the lines for a child only while there is one', async () => {
    const m = await withSam();
    const sentence = FAMILY_CRISIS_STRINGS.neverReads;
    expect(await lines(m)).toContain(sentence);
    expect(await lines(m)).toContain('Childline');
    const id = Object.keys(kids(m))[0]!;
    m.store.updateHeld((held) => ({ ...held, family: { ...held.family, children: {} } }));
    expect(kids(m)[id]).toBeUndefined();
    const none = await reload(m, 1);
    tap(none, 't-home');
    expect(await lines(none)).not.toContain('Childline');
  });
});

describe('restoring a backup, with a child here', () => {
  it('says what of the child’s stays as it is, and only then', async () => {
    const hint = async (m: Mounted) => {
      tap(m, 'b-me', 'm-settings', 'k-backups', 'k-restore');
      const file = new File(['{}'], 'adnotia-2026-11-24.json');
      const picker = m.container.querySelector<HTMLInputElement>('.keepfile')!;
      Object.defineProperty(picker, 'files', { configurable: true, value: [file] });
      picker.dispatchEvent(new Event('change'));
      settle(m);
      return m.container.querySelector('.ts-panel')!.textContent;
    };
    expect(await hint(await mount(AT, 'nothing'))).not.toContain(BACK.addsChild);
    unmount();
    expect(await hint(await withSam())).toContain(`${BACK.adds} ${BACK.addsChild}`);
  });
});

describe('every page of Family', () => {
  /** Walks each one, and says what it is. */
  async function each(visit: (m: Mounted, where: string) => void) {
    const m = await open();
    visit(m, 'Family, with nobody');
    write(m, 'k-family-name', 'Sam');
    tap(m, 'k-family-add');
    visit(m, 'a child');
    for (const id of ['familyNotes', 'familyRoutines', 'familyPair', 'familyChart']) {
      tap(m, `m-${id}`);
      visit(m, id);
      back(m);
      expect(document.activeElement?.id, id).toBe(`m-${id}`);
    }
    back(m);
    visit(m, 'Family, with Sam');
    tap(m, 'm-familyNew');
    adding(m, 'Robin', '12-17');
    visit(m, 'a child of 12 to 17');
    back(m);
    for (const id of ['before', 'school', 'praise', 'about']) {
      tap(m, `fr-${id}`);
      visit(m, id);
      const under = { before: ['involves', 'younger', 'older'], about: ['notes', 'routines'] };
      for (const next of under[id as keyof typeof under] ?? []) {
        tap(m, `fr-${next}`);
        visit(m, next);
        back(m);
        expect(document.activeElement?.id).toBe(`fr-${next}`);
      }
      back(m);
      expect(document.activeElement?.id).toBe(`fr-${id}`);
    }
  }

  it('offers five things or fewer, and puts focus back where it was opened from', async () => {
    await each((m, where) => {
      expect(choices(m.container), where).toBeLessThanOrEqual(5);
      expect(title(m).length, where).toBeGreaterThan(2);
    });
  });

  it('has no field for a dose, a medication or its times', async () => {
    await each((m, where) => {
      for (const field of m.container.querySelectorAll('input, textarea, button')) {
        expect(field.id, where).not.toMatch(/\b(?:dose|med|times|onset|woreOff|rebound)\b/);
      }
    });
  });
});
