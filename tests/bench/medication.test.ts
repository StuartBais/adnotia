// @vitest-environment jsdom
// The medication log on the page (design/lantern/app/medication-sleep.md): that
// nothing of it shows before the person says yes or outside its own pages, that
// an answer is kept as it is made and can be taken back, and that a page in use
// is never rebuilt under the hand.

import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  advance,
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
  toDay,
  toTasks,
  type Mounted,
} from './mount';
import type { AppDomains } from '../../src/app/state';

const AT = '2026-11-24T10:05:00';
const TODAY = '2026-11-24';

afterEach(() => {
  unmount();
  vi.restoreAllMocks();
});

/** What is on the screen: not what is folded away, nor the words only a reader hears. */
function shown(m: Mounted): string {
  const copy = m.container.cloneNode(true) as HTMLElement;
  for (const node of copy.querySelectorAll('[hidden], [inert], .live, .sprite')) node.remove();
  return copy.textContent ?? '';
}

const $ = <T extends HTMLElement = HTMLElement>(m: Mounted, id: string): T => {
  const node = m.container.querySelector<T>(`[id="${id}"]`);
  if (!node) throw new Error(`No #${id} on: ${shown(m)}`);
  return node;
};
const has = (m: Mounted, id: string) => m.container.querySelector(`[id="${id}"]`) !== null;
const tap = (m: Mounted, ...ids: string[]) => ids.forEach((id) => $(m, id).click());
const domains = (m: Mounted) => m.store.document().domains as AppDomains;
const day = (m: Mounted, date = TODAY) => domains(m).medication?.days?.[date];

function set(m: Mounted, id: string, value: string): HTMLInputElement {
  const input = $<HTMLInputElement>(m, id);
  input.value = value;
  input.dispatchEvent(new Event('change', { bubbles: true }));
  return input;
}
function write(m: Mounted, id: string, value: string): HTMLInputElement {
  const input = $<HTMLInputElement>(m, id);
  input.focus();
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  return input;
}

const door = async (scenario: 'example' | 'empty' = 'empty'): Promise<Mounted> => {
  const m = await mount(AT, scenario);
  tap(m, 't-tools');
  // The page Tools was opened over is gone back from first.
  vi.advanceTimersByTime(1);
  tap(m, 'tl-medication');
  return m;
};
/** Typed, and stopped at for as long as it is kept after. */
function typed(m: Mounted, id: string, value: string): HTMLInputElement {
  const field = write(m, id, value);
  vi.advanceTimersByTime(400);
  return field;
}
/** One more time, as a picker opened with a tap gives it, and is left. */
function add(m: Mounted, time: string): void {
  const input = $<HTMLInputElement>(m, 'lt-add');
  input.focus();
  input.click();
  set(m, 'lt-add', time);
  input.blur();
}
/** A picker opened with a tap, taken past each of these, and left. '' is its own Clear. */
function pick(m: Mounted, id: string, ...stops: string[]): void {
  const input = $<HTMLInputElement>(m, id);
  input.focus();
  input.click();
  for (const stop of stops) {
    input.value = stop;
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }
  input.blur();
}
/** The notice, as it reads. */
const notice = (m: Mounted) => m.container.querySelector('.said')?.textContent ?? '';
/** On, taking one thing at these times. */
async function taking(...times: string[]): Promise<Mounted> {
  const m = await on();
  tap(m, 'l-take');
  write(m, 'lt-med', 'Elvanse');
  write(m, 'lt-dose', '50');
  tap(m, 'lt-unit-mg');
  for (const time of times) add(m, time);
  tap(m, 'lt-done');
  outlastSheet();
  outlastUndo();
  return m;
}
const chips = (m: Mounted, start: string) =>
  [...m.container.querySelectorAll<HTMLElement>(`[id^="${start}"]:is(button)`)]
    .filter((chip) => !chip.hidden)
    .map(nameOf);
/** Chips two to a line, since nothing here is laid out to say where a line ends. */
function twoToALine(): void {
  const at = vi.spyOn(HTMLElement.prototype, 'offsetTop', 'get');
  at.mockImplementation(function (this: HTMLElement) {
    const row = [...(this.closest('.chips')?.children ?? [])] as HTMLElement[];
    const on = row.filter((node) => !node.hidden && !node.classList.contains('follow'));
    return Math.floor(on.indexOf(this) / 2) * 52;
  });
}
/** What stands straight after a chip, on the page as it is read. */
const under = (m: Mounted, id: string) => $(m, id).nextElementSibling as HTMLElement;

/** On, with what is taken left for another time. */
const on = async (scenario: 'example' | 'empty' = 'empty'): Promise<Mounted> => {
  const m = await door(scenario);
  tap(m, 'l-yes', 'lt-done');
  outlastSheet();
  return m;
};

describe('the door', () => {
  it('asks one question, says the tier in words, and holds no field at all', async () => {
    const m = await door();
    const text = shown(m);
    expect(text).toContain('Are you currently taking medication for ADHD?');
    expect(text).toContain('Established. This is based on');
    expect(text).toContain('Every tier here is a proposal.');
    expect(m.container.querySelectorAll('.screen :is(input, textarea)')).toHaveLength(0);
    expect(domains(m).medication).toBeUndefined();
  });

  it('No goes back to Tools and changes nothing', async () => {
    const m = await door();
    const before = structuredClone({ ...domains(m), bench: null });
    tap(m, 'l-no');
    expect(nameOf($(m, 'p-head'))).toBe('Tools');
    expect({ ...domains(m), bench: null }).toEqual(before);
    expect(domains(m).bench.medicationOn).toBeUndefined();
  });

  it('opens the evidence before anything is answered', async () => {
    const m = await door();
    tap(m, 'm-logAbout');
    const text = shown(m);
    for (const part of ['What it is', 'What the evidence says', 'What it will not do']) {
      expect(text).toContain(part);
    }
    expect(text).toContain('References');
    expect(text).toContain('These references have not been checked against the originals.');
    expect(text).toContain('Reviewed September 2026. Next review September 2027.');
    expect(nameOf($(m, 'p-head'))).toBe('Medication');
  });

  it('is on Home from Yes, and not before', async () => {
    const m = await door();
    press(m.container, 'Home');
    expect(has(m, 'tl-medication')).toBe(false);
    vi.advanceTimersByTime(1);
    tap(m, 't-tools', 'tl-medication', 'l-yes', 'lt-done');
    outlastSheet();
    press(m.container, 'Home');
    expect(has(m, 'tl-medication')).toBe(true);
    press(m.container, 'Me');
    expect(shown(m)).not.toMatch(/medication/i);
  });
});

describe('nothing about it is anywhere else', () => {
  it('in Tasks, nor by its contents on Home, Tools or Learn, with a full log', async () => {
    const m = await on('example');
    tap(m, 'l-take');
    write(m, 'lt-med', 'Elvanse');
    write(m, 'lt-dose', '50');
    tap(m, 'lt-done', 'l-adherence-partial', 'l-focus-1');
    for (const tab of ['Home', 'Tools', 'Learn']) {
      press(m.container, tab);
      settle(m);
      expect(shown(m), tab).not.toMatch(/elvanse|dose|Saved|filled|recorded/i);
    }
    for (const open of [toDay, toTasks]) {
      open(m.container);
      settle(m);
      expect(shown(m)).not.toMatch(/elvanse|dose|Saved|filled|recorded|medication/i);
    }
  });

  it('nor in Focus: its Undo goes when Focus opens over it', async () => {
    const m = await on('example');
    tap(m, 'l-focus-4');
    expect(has(m, 'b-undo')).toBe(true);
    settle(m);
    tap(m, 'b-capsule');
    expect(shown(m)).not.toMatch(/Focus and follow-through|Saved/);
    expect(has(m, 'b-undo')).toBe(false);
  });
});

describe('the entry', () => {
  it('is what Medication opens on, with the rest behind four rows that say what they hold', async () => {
    const m = await on();
    const text = shown(m);
    expect(nameOf($(m, 'p-head'))).toBe('Medication');
    expect(text).toContain('Tuesday 24 November. Saved as you go.');
    expect(text).toContain('Did you take it?');
    expect(text).not.toContain('Still fell apart');
    const rows = ['worked', 'effects', 'night', 'life'].map((id) => $(m, `l-more-${id}`));
    expect(rows.map(nameOf)).toEqual([
      'When it worked, When it started, and when it wore off',
      'Side effects, Eating, heart, headaches and anything else',
      'Last night, When you went to bed, and when you woke',
      'What happened, What went better, what fell apart, and notes',
    ]);
    for (const row of rows) expect(row.getAttribute('aria-expanded')).toBe('false');
    tap(m, 'l-more-life');
    expect($(m, 'l-more-life').getAttribute('aria-expanded')).toBe('true');
    expect($(m, 'l-more-worked').getAttribute('aria-expanded')).toBe('false');
    expect(shown(m)).toContain('Still fell apart');
  });

  it('keeps an answer as it is made, says so once, and takes it back', async () => {
    const m = await on();
    settle(m);
    tap(m, 'l-focus-4');
    expect(day(m)?.['focus']).toBe(4);
    expect(said(m)).toBe('Saved.');
    expect(shown(m)).toContain('Mostly on task');
    press(m.container, 'Undo: Focus 4, mostly on task');
    expect(day(m)).toBeUndefined();
    expect($(m, 'l-focus-4').getAttribute('aria-checked')).toBe('false');
    // The handle in the drawer is put away here, and the title is what can take it.
    expect(document.activeElement).toBe($(m, 'p-head'));
  });

  it('takes an answer back when it is tapped again, and says which', async () => {
    const m = await on();
    tap(m, 'l-adherence-ontime', 'l-adherence-ontime');
    expect(day(m)?.['adherence']).toBeUndefined();
    expect(m.container.querySelector('.said')?.textContent).toContain('Taken back All on time');
  });

  it('names the answer that was given, and not the question', async () => {
    const m = await on();
    const names = (...ids: string[]) => {
      tap(m, ...ids);
      return nameOf($(m, 'b-undo'));
    };
    const times = (id: string, time: string) => {
      set(m, id, time);
      return nameOf($(m, 'b-undo'));
    };
    expect(names('l-adherence-late')).toBe('Undo: Took it late');
    expect(names('l-mood-2')).toBe('Undo: Mood 2, short-fused most of the day');
    expect(names('l-focus-5')).toBe('Undo: Focus 5, locked in');
    tap(m, 'l-more-worked', 'l-more-effects', 'l-more-night');
    expect(times('l-onset', '09:30')).toBe('Undo: Started working 9:30am');
    expect(times('l-woreOff', '16:30')).toBe('Undo: Wore off 4:30pm');
    expect(names('l-rebound-rough')).toBe('Undo: Rough as it wore off');
    expect(names('l-heart-fine')).toBe('Undo: Heart fine');
    expect(names('l-side-headache')).toBe('Undo: Headache');
    expect(names('l-detail.headache.sev-mild')).toBe('Undo: Headache, mild');
    expect(times('l-bed', '23:40')).toBe('Undo: Lights out 11:40pm');
    expect(times('l-wake', '07:00')).toBe('Undo: Awake 7am');
  });

  it('never rebuilds the page in use', async () => {
    const m = await on();
    const chip = $(m, 'l-adherence-ontime');
    chip.focus();
    chip.click();
    advance(m, 1);
    outlastUndo();
    expect($(m, 'l-adherence-ontime')).toBe(chip);
    expect(document.activeElement).toBe(chip);
  });

  it('moves between the parts of a scale with the arrow keys', async () => {
    const m = await on();
    tap(m, 'l-focus-4');
    $(m, 'l-focus-4').focus();
    $(m, 'l-focus-4').dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }),
    );
    expect(day(m)?.['focus']).toBe(3);
    expect(document.activeElement?.id).toBe('l-focus-3');
  });

  it('asks a follow-up only while its chip is chosen, and keeps what was typed', async () => {
    const m = await on();
    tap(m, 'l-more-effects', 'l-side-dry');
    const names = () => controls(m.container).map(nameOf);
    expect(names()).toContain('Dry mouth: Roughly when');
    set(m, 'l-detail.dry.time', '11:00');
    tap(m, 'l-side-dry');
    expect($(m, 'l-detail.dry.time').closest('[hidden]')).not.toBeNull();
    expect(day(m)).toMatchObject({ detail: { dry: { time: '11:00' } } });
    tap(m, 'l-side-dry');
    expect($(m, 'l-detail.dry.time').closest('[hidden]')).toBeNull();
    expect($<HTMLInputElement>(m, 'l-detail.dry.time').value).toBe('11:00');
  });

  it('says a follow-up has appeared', async () => {
    const m = await on();
    tap(m, 'l-more-worked', 'l-rebound-mild');
    expect(said(m)).toBe('Saved. Roughly when, time, not set.');
  });

  it('opens a follow-up under the line its chip is on, and not under them all', async () => {
    twoToALine();
    const m = await on();
    tap(m, 'l-more-effects', 'l-side-headache');
    // Headache and Dry mouth are one line.
    const more = under(m, 'l-side-dry');
    expect(more.className).toContain('follow');
    expect(more.textContent).toContain('Headache: How bad');
    const rest = [...more.parentElement!.children].slice(
      [...more.parentElement!.children].indexOf(more) + 1,
    );
    expect((rest.find((node) => !(node as HTMLElement).hidden) as HTMLElement).id).toBe(
      'l-side-jitters',
    );
    tap(m, 'l-side-dry');
    expect(under(m, 'l-side-dry')).toBe(more);
    expect(more.nextElementSibling?.textContent).toContain('Dry mouth: How bad');
    // Put away again, and the chips are as they were.
    tap(m, 'l-side-headache', 'l-side-dry');
    expect(m.container.querySelectorAll('.chips > .follow:not([hidden])')).toHaveLength(0);
  });

  it('fills in the hours, and undoes a picker’s stops as one', async () => {
    const m = await on();
    tap(m, 'l-more-night');
    set(m, 'l-bed', '23:40');
    set(m, 'l-wake', '06:00');
    set(m, 'l-wake', '07:00');
    expect($<HTMLInputElement>(m, 'l-hours').value).toBe('7.25');
    press(m.container, 'Undo: Awake 7am');
    expect(day(m)).toMatchObject({ bed: '23:40' });
    expect(day(m)?.['wake']).toBeUndefined();
    expect($<HTMLInputElement>(m, 'l-hours').value).toBe('');
  });

  it('keeps words a moment after typing stops, and at once on leaving', async () => {
    const m = await on();
    tap(m, 'l-more-life');
    write(m, 'l-win', 'Sent the invoice');
    expect(day(m)).toBeUndefined();
    vi.advanceTimersByTime(400);
    expect(day(m)?.['win']).toBe('Sent the invoice');
    write(m, 'l-miss', 'Lost the keys');
    goBack();
    expect(day(m)?.['miss']).toBe('Lost the keys');
    expect(has(m, 'b-undo')).toBe(false);
  });

  it('opens with a row that holds something already open, and leaves the others shut', async () => {
    const m = await on();
    tap(m, 'l-more-worked');
    set(m, 'l-onset', '09:30');
    goBack();
    tap(m, 'tl-medication');
    expect($(m, 'l-onset').closest('[hidden]')).toBeNull();
    expect($(m, 'l-more-worked').getAttribute('aria-expanded')).toBe('true');
    expect($(m, 'l-more-effects').getAttribute('aria-expanded')).toBe('false');
  });

  it('survives a reload, as it was left', async () => {
    let m = await on();
    tap(m, 'l-more-life');
    write(m, 'l-win', 'Sent the invoice');
    m = await reload(m, 2);
    expect(nameOf($(m, 'p-head'))).toBe('Medication');
    expect($<HTMLTextAreaElement>(m, 'l-win').value).toBe('Sent the invoice');
  });
});

describe('the first question', () => {
  it('is set larger once something is being taken, and not before', async () => {
    const m = await on();
    const larger = () => [...m.container.querySelectorAll('.opener > .qlabel')].map(nameOf);
    expect(larger()).toEqual([]);
    tap(m, 'l-take');
    write(m, 'lt-med', 'Elvanse');
    tap(m, 'lt-done');
    outlastSheet();
    expect(larger()).toEqual(['Did you take it?']);
    tap(m, 'l-yesterday');
    expect(larger()).toEqual(['Did you take it?']);
  });
});

describe('what you take', () => {
  it('is asked first of all, over the page it is for, and can be left', async () => {
    const m = await door();
    tap(m, 'l-yes');
    const sheet = m.container.querySelector('[role="dialog"]')!;
    expect(sheet.textContent).toContain('What do you take?');
    expect(sheet.textContent).toContain('Fill this in once.');
    tap(m, 'lt-done');
    outlastSheet();
    expect(m.container.querySelector('[role="dialog"]')).toBeNull();
    expect(nameOf($(m, 'l-take'))).toBe(
      'What do you take?, Add the name, the dose and the time, Add',
    );
    expect(domains(m).medication?.days ?? {}).toEqual({});
  });

  it('is not asked again of a log turned back on', async () => {
    const m = await on();
    tap(m, 'l-take');
    write(m, 'lt-med', 'Elvanse');
    tap(m, 'lt-done');
    outlastSheet();
    tap(m, 'b-more', 'l-off');
    outlastSheet();
    tap(m, 'l-yes');
    expect(m.container.querySelector('[role="dialog"]')).toBeNull();
    expect(nameOf($(m, 'l-take'))).toContain('Elvanse');
  });

  it('holds the name, the amount and the times on one sheet', async () => {
    const m = await on();
    tap(m, 'l-take');
    write(m, 'lt-med', 'Elvanse');
    write(m, 'lt-dose', '50 mg');
    tap(m, 'lt-unit-mg');
    expect(day(m)?.['dose']).toBe('50');
    add(m, '08:00');
    add(m, '13:00');
    expect(day(m)?.['times']).toEqual(['08:00', '13:00']);
    set(m, 'lt-time-0', '');
    expect(day(m)?.['times']).toEqual(['13:00']);
    expect(m.container.querySelectorAll('[id^="lt-time-"]:is(input)')).toHaveLength(1);
    tap(m, 'lt-done');
    outlastSheet();
    expect(nameOf($(m, 'l-take'))).toBe('Elvanse 50mg at 1pm, Change');
  });

  it('starts a new time with each tap, and never moves the one before', async () => {
    const m = await on();
    tap(m, 'l-take');
    // The picker is still where the last tap left it, as Android leaves it.
    const input = $<HTMLInputElement>(m, 'lt-add');
    for (const time of ['13:00', '08:00', '20:00']) {
      input.focus();
      input.click();
      set(m, 'lt-add', time);
    }
    expect(day(m)?.['times']).toEqual(['08:00', '13:00', '20:00']);
    const pills = [...m.container.querySelectorAll('[id^="lt-time-"]:is(input)')];
    expect(pills.map((pill) => (pill as HTMLInputElement).value)).toEqual([
      '08:00',
      '13:00',
      '20:00',
    ]);
  });

  it('follows one picker through its stops as one time', async () => {
    const m = await on();
    tap(m, 'l-take');
    $(m, 'lt-add').click();
    set(m, 'lt-add', '09:00');
    set(m, 'lt-add', '14:00');
    expect(day(m)?.['times']).toEqual(['14:00']);
  });

  it('keeps focus on the sheet when a time is taken away', async () => {
    const m = await on();
    tap(m, 'l-take');
    add(m, '08:00');
    $(m, 'lt-time-0').focus();
    set(m, 'lt-time-0', '');
    expect(day(m)?.['times']).toBeUndefined();
    expect(document.activeElement).toBe($(m, 'ts-title'));
  });

  it('keeps the last good number, and says there is one here', async () => {
    const m = await on();
    tap(m, 'l-take');
    typed(m, 'lt-dose', '10');
    const field = typed(m, 'lt-dose', '10 and 5');
    expect(day(m)?.['dose']).toBe('10');
    expect(shown(m)).toContain('One number here.');
    expect($(m, 'lt-dose').getAttribute('aria-describedby')).toContain('lt-dose-n');
    // What was typed stands while it is being typed, and the number comes back on leaving.
    expect(field.value).toBe('10 and 5');
    field.blur();
    expect(field.value).toBe('10');
    typed(m, 'lt-dose', '15');
    expect(shown(m)).not.toContain('One number here.');
    expect(day(m)?.['dose']).toBe('15');
    typed(m, 'lt-dose', '');
    expect(day(m)?.['dose']).toBeUndefined();
  });

  it('asks for the dose last, and for the whole day once there are two times', async () => {
    const m = await on();
    tap(m, 'l-take');
    const sheet = m.container.querySelector<HTMLElement>('[role="dialog"]')!;
    const fields = [...sheet.querySelectorAll('input')].map((field) => field.id);
    expect(fields).toEqual(['lt-med', 'lt-add', 'lt-dose']);
    typed(m, 'lt-dose', '15');
    add(m, '08:00');
    expect(shown(m)).not.toContain('Dose for the whole day');
    add(m, '13:00');
    expect(sheet.textContent).toContain('Dose for the whole day');
    expect(shown(m)).toContain(
      'All your times added together. This is the figure on the sheet for your prescriber.',
    );
    expect(nameOf($(m, 'lt-dose'))).toBe('Dose for the whole day');
    // It is the person's own sum: nothing here is worked out.
    expect(day(m)?.['dose']).toBe('15');
  });

  it('asks mg or ml while a dose has neither, and picks neither', async () => {
    const m = await on();
    tap(m, 'l-take');
    expect(shown(m)).not.toContain('mg or ml?');
    typed(m, 'lt-dose', '15');
    expect(shown(m)).toContain('mg or ml?');
    for (const unit of ['mg', 'ml']) {
      expect($(m, `lt-unit-${unit}`).getAttribute('aria-checked')).toBe('false');
    }
    tap(m, 'lt-done');
    outlastSheet();
    expect(nameOf($(m, 'l-take'))).toContain('mg or ml?');
    tap(m, 'l-take', 'lt-unit-ml');
    expect(shown(m)).not.toContain('mg or ml?');
    expect(day(m)).toMatchObject({ dose: '15', unit: 'ml' });
  });

  /** Days written before a unit was asked for, up to yesterday. */
  const before = (...days: [date: string, med: string, dose: string][]) =>
    mount(AT, 'empty', (state) => ({
      ...state,
      medication: {
        days: Object.fromEntries(
          days.map(([date, med, dose]) => [
            date,
            { med, dose, times: ['08:00'], focus: 4, createdAt: `${date}T20:00:00.000Z` },
          ]),
        ),
      },
      bench: { ...state.bench, medicationOn: true },
    }));
  const units = (m: Mounted) =>
    Object.entries(domains(m).medication?.days ?? {})
      .sort()
      .map(([date, held]) => `${date.slice(8)} ${String(held['dose'])}${String(held['unit'])}`);
  const openTake = (m: Mounted) => {
    tap(m, 't-tools');
    vi.advanceTimersByTime(1);
    tap(m, 'tl-medication', 'l-take');
  };
  const ALSO = 'Also added to the other days with this dose.';

  it('gives a unit to the other days with the same dose, says so, and takes it all back', async () => {
    const m = await before(
      ['2026-11-19', 'Concerta', '18'],
      ['2026-11-20', 'Ritalin', '36'],
      ['2026-11-21', 'Concerta', '36'],
      ['2026-11-22', 'Concerta', '36'],
      ['2026-11-23', 'Concerta', '36'],
    );
    const was = structuredClone(domains(m).medication);
    openTake(m);
    expect(shown(m)).not.toContain(ALSO);
    tap(m, 'lt-unit-mg');
    const others = ['19 18undefined', '20 36undefined'];
    expect(units(m)).toEqual([...others, '21 36mg', '22 36mg', '23 36mg', '24 36mg']);
    expect(shown(m)).toContain(ALSO);
    expect(said(m)).toBe(`Saved. ${ALSO}`);
    tap(m, 'lt-done');
    outlastSheet();
    press(m.container, 'Undo: 36mg');
    expect(domains(m).medication).toEqual(was);
  });

  it('moves it on the same days when it is chosen again there, or taken away', async () => {
    const m = await before(['2026-11-22', 'Concerta', '36'], ['2026-11-23', 'Concerta', '36']);
    openTake(m);
    tap(m, 'lt-unit-mg');
    outlastUndo();
    tap(m, 'lt-unit-ml');
    expect(units(m)).toEqual(['22 36ml', '23 36ml', '24 36ml']);
    expect(shown(m)).toContain(ALSO);
    tap(m, 'lt-unit-ml');
    expect(units(m)).toEqual(['22 36undefined', '23 36undefined', '24 36undefined']);
    expect(shown(m)).not.toContain(ALSO);
    expect(shown(m)).toContain('mg or ml?');
    // Another dose by now: the days it was given to are not at this one.
    tap(m, 'lt-unit-mg');
    typed(m, 'lt-dose', '54');
    expect(shown(m)).not.toContain(ALSO);
    tap(m, 'lt-unit-ml');
    expect(units(m)).toEqual(['22 36mg', '23 36mg', '24 54ml']);
  });

  it('moves it on the same days when the sheet is opened again to put it right', async () => {
    const m = await before(['2026-11-22', 'Concerta', '36'], ['2026-11-23', 'Concerta', '36']);
    openTake(m);
    tap(m, 'lt-unit-ml', 'lt-done');
    outlastSheet();
    outlastUndo();
    tap(m, 'l-take');
    // It was said as it was done, and is said again only with the next.
    expect(shown(m)).not.toContain(ALSO);
    tap(m, 'lt-unit-mg');
    expect(units(m)).toEqual(['22 36mg', '23 36mg', '24 36mg']);
    expect(shown(m)).toContain(ALSO);
  });

  it('is asked of a day at another dose, and given to the days at that one', async () => {
    const m = await before(
      ['2026-11-20', 'Concerta', '36'],
      ['2026-11-21', 'Concerta', '36'],
      ['2026-11-23', 'Concerta', '54'],
    );
    openTake(m);
    tap(m, 'lt-unit-mg', 'lt-done');
    outlastSheet();
    outlastUndo();
    expect(units(m)).toEqual(['20 36undefined', '21 36undefined', '23 54mg', '24 54mg']);
    tap(m, 'm-logRecords', 'ld-2026-11-21', 'l-take');
    expect(shown(m)).toContain('mg or ml?');
    tap(m, 'lt-unit-mg');
    expect(units(m)).toEqual(['20 36mg', '21 36mg', '23 54mg', '24 54mg']);
  });

  it('changes this day alone where a unit was there already, or no other day has the dose', async () => {
    const m = await before(['2026-11-23', 'Concerta', '18']);
    openTake(m);
    typed(m, 'lt-dose', '36');
    tap(m, 'lt-unit-mg');
    expect(units(m)).toEqual(['23 18undefined', '24 36mg']);
    expect(shown(m)).not.toContain(ALSO);
    expect(said(m)).toBe('Saved.');
    tap(m, 'lt-done');
    outlastSheet();
    outlastUndo();
    tap(m, 'l-take', 'lt-unit-ml');
    expect(units(m)).toEqual(['23 18undefined', '24 36ml']);
    expect(shown(m)).not.toContain(ALSO);
  });

  it('is carried to the next day, and says from when', async () => {
    const m = await on();
    tap(m, 'l-take');
    write(m, 'lt-med', 'Elvanse');
    tap(m, 'lt-done');
    outlastSheet();
    advance(m, 24 * 60);
    m.container.dispatchEvent(new Event('pointerdown'));
    expect(shown(m)).toContain('Wednesday 25 November. Saved as you go.');
    expect(shown(m)).toContain('The same as Tuesday 24 November.');
    expect(day(m, '2026-11-25')).toBeUndefined();
  });
});

describe('the day it was taken late', () => {
  it('asks what time, writes that day only, and hands on the usual one', async () => {
    twoToALine();
    const m = await taking('08:00');
    expect(shown(m)).not.toContain('What time?');
    tap(m, 'l-adherence-late');
    const more = under(m, 'l-adherence-late');
    expect(more.textContent).toContain('What time?');
    expect(said(m)).toContain('Saved. What time?');
    set(m, 'l-late-0', '10:45');
    expect(day(m)).toMatchObject({ adherence: 'late', times: ['10:45'] });
    expect(nameOf($(m, 'b-undo'))).toBe('Undo: 10:45am, when you took it');
    expect(nameOf($(m, 'l-take'))).toBe('Elvanse 50mg at 8am, Change');
    advance(m, 24 * 60);
    m.container.dispatchEvent(new Event('pointerdown'));
    expect(nameOf($(m, 'l-take'))).toContain('Elvanse 50mg at 8am');
    tap(m, 'l-focus-3');
    expect(day(m, '2026-11-25')?.['times']).toEqual(['08:00']);
    expect(day(m)?.['times']).toEqual(['10:45']);
  });

  it('asks it of each of two times, and takes it all back with another answer', async () => {
    twoToALine();
    const m = await taking('08:00', '13:00');
    tap(m, 'l-adherence-late');
    const more = under(m, 'l-adherence-late');
    expect(more.textContent).toContain('Instead of 8am');
    expect(more.textContent).toContain('Instead of 1pm');
    set(m, 'l-late-1', '15:10');
    expect(day(m)?.['times']).toEqual(['08:00', '15:10']);
    tap(m, 'l-adherence-ontime');
    expect(more.hidden).toBe(true);
    expect(day(m)?.['times']).toEqual(['08:00', '13:00']);
    press(m.container, /^Undo/);
    expect(day(m)?.['times']).toEqual(['08:00', '15:10']);
    expect(more.hidden).toBe(false);
  });
});

describe('a time that is cleared', () => {
  const night = (m: Mounted) => domains(m).sleep?.days?.[TODAY];
  async function asleep(): Promise<Mounted> {
    const m = await mount(AT, 'empty');
    tap(m, 't-tools');
    vi.advanceTimersByTime(1);
    tap(m, 'tl-sleep');
    return m;
  }

  it('is named as it stood, and Undo puts it back', async () => {
    const m = await asleep();
    pick(m, 'l-bed', '23:40');
    // Opened again before the notice has gone.
    pick(m, 'l-bed', '');
    expect(night(m)?.['bed']).toBeUndefined();
    expect(notice(m)).toContain('Taken back Lights out 11:40pm');
    press(m.container, /^Undo/);
    expect(night(m)?.['bed']).toBe('23:40');
  });

  it('is so on a picker that never let go of the field, as Android leaves it', async () => {
    const m = await asleep();
    const input = $<HTMLInputElement>(m, 'l-bed');
    input.focus();
    input.click();
    set(m, 'l-bed', '23:40');
    input.click();
    set(m, 'l-bed', '');
    press(m.container, /^Undo/);
    expect(night(m)?.['bed']).toBe('23:40');
  });

  it('is named as it stood before the picker was opened, not as it was passed', async () => {
    const m = await asleep();
    pick(m, 'l-bed', '23:40');
    outlastUndo();
    pick(m, 'l-bed', '23:00', '22:00', '');
    expect(notice(m)).toContain('Taken back Lights out 11:40pm');
    press(m.container, /^Undo/);
    expect(night(m)?.['bed']).toBe('23:40');
  });

  it('is nothing done where the picker ends as it began', async () => {
    const m = await asleep();
    pick(m, 'l-bed', '23:00', '');
    expect(has(m, 'b-undo')).toBe(false);
    expect(night(m)).toBeUndefined();
    pick(m, 'l-bed', '23:40');
    outlastUndo();
    const before = structuredClone(night(m));
    pick(m, 'l-bed', '23:00', '23:40');
    expect(has(m, 'b-undo')).toBe(false);
    expect(night(m)).toEqual(before);
    // The stops of one opening are still one act.
    pick(m, 'l-bed', '23:00', '22:30');
    press(m.container, 'Undo: Lights out 10:30pm');
    expect(night(m)).toEqual(before);
  });

  it('is the same for a late dose, and for one of the times in what is taken', async () => {
    const m = await taking('08:00');
    tap(m, 'l-adherence-late');
    pick(m, 'l-late-0', '15:30');
    pick(m, 'l-late-0', '');
    expect(day(m)?.['times']).toEqual(['08:00']);
    expect(notice(m)).toContain('3:30pm');
    press(m.container, /^Undo/);
    expect(day(m)?.['times']).toEqual(['15:30']);
    pick(m, 'l-late-0', '16:00', '15:30');
    expect(day(m)?.['times']).toEqual(['15:30']);
    expect(has(m, 'b-undo')).toBe(false);
    tap(m, 'l-adherence-ontime', 'l-take');
    pick(m, 'lt-time-0', '09:00');
    pick(m, 'lt-time-0', '');
    expect(day(m)?.['times']).toBeUndefined();
    tap(m, 'lt-done');
    outlastSheet();
    expect(notice(m)).toContain('Taken back 9am');
    press(m.container, /^Undo/);
    expect(day(m)?.['times']).toEqual(['09:00']);
  });
});

describe('Missed a dose', () => {
  it('is not offered where there is one time a day, and is where there are two', async () => {
    let m = await taking('08:00');
    expect(chips(m, 'l-adherence-')).toEqual(['All on time', 'Took it late', 'Skipped the day']);
    // The arrow keys go past it.
    tap(m, 'l-adherence-late');
    $(m, 'l-adherence-late').focus();
    $(m, 'l-adherence-late').dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
    );
    expect(document.activeElement?.id).toBe('l-adherence-none');
    expect(day(m)?.['adherence']).toBe('none');
    unmount();
    m = await taking('08:00', '13:00');
    expect(chips(m, 'l-adherence-')).toEqual([
      'All on time',
      'Took it late',
      'Missed a dose',
      'Skipped the day',
    ]);
  });

  it('stays where a day says it already', async () => {
    const m = await taking('08:00', '13:00');
    tap(m, 'l-adherence-partial', 'l-take');
    set(m, 'lt-time-1', '');
    tap(m, 'lt-done');
    outlastSheet();
    expect(chips(m, 'l-adherence-')).toContain('Missed a dose');
    expect($(m, 'l-adherence-partial').getAttribute('aria-checked')).toBe('true');
  });
});

describe('Yesterday', () => {
  it('is one tap from the date, and says nothing of whether it was filled in', async () => {
    const m = await taking('08:00');
    expect(nameOf($(m, 'l-yesterday'))).toBe('Yesterday');
    tap(m, 'l-yesterday');
    expect(nameOf($(m, 'p-head'))).toBe('Monday 23 November');
    expect(has(m, 'l-yesterday')).toBe(false);
    expect(shown(m)).not.toMatch(/missing|not filled|no entry/i);
    tap(m, 'l-focus-2');
    expect(day(m, '2026-11-23')?.['focus']).toBe(2);
    goBack();
    expect(nameOf($(m, 'p-head'))).toBe('Medication');
    expect(nameOf($(m, 'l-yesterday'))).toBe('Yesterday');
  });
});

describe('the night the log keeps', () => {
  it('is named by its two days, and says that it goes on the sheet', async () => {
    const m = await on();
    tap(m, 'l-more-night');
    expect(shown(m)).toContain('Monday night into Tuesday.');
    expect(shown(m)).toContain('goes on the sheet');
    tap(m, 'l-yesterday');
    expect(nameOf($(m, 'l-more-night'))).toContain('Sunday night into Monday');
  });
});

describe('Past days and Before medication', () => {
  it('lists what was written, opens it, and says nothing of days without any', async () => {
    const m = await on();
    tap(m, 'm-logRecords');
    expect(shown(m)).toContain('Nothing written down yet');
    set(m, 'l-addday', '2026-11-20');
    expect(nameOf($(m, 'p-head'))).toBe('Friday 20 November');
    tap(m, 'l-focus-2');
    goBack();
    const text = shown(m);
    expect(text).toContain('20 Nov, Fri');
    expect(text).toContain('focus 2');
    expect(text).not.toMatch(/missing|no entry|\bdays\b/i);
    tap(m, 'ld-2026-11-20');
    expect($(m, 'l-focus-2').getAttribute('aria-checked')).toBe('true');
  });

  it('has the way to add one under its title, before the days', async () => {
    const m = await on();
    tap(m, 'l-focus-2', 'm-logRecords');
    const order = [...m.container.querySelectorAll('.screen :is(h1, #l-addday, [id^="ld-"])')];
    expect(order.map((node) => node.id)).toEqual(['p-head', 'l-addday', `ld-${TODAY}`]);
  });

  it('takes no day still to come, nor half a year', async () => {
    const m = await on();
    tap(m, 'm-logRecords');
    for (const date of ['2026-11-25', '0002-11-20']) {
      set(m, 'l-addday', date);
      expect(nameOf($(m, 'p-head'))).toBe('Past days');
    }
  });

  it('keeps the four answers, shows them on their row, and clears them', async () => {
    const m = await on();
    tap(m, 'm-logBefore', 'l-b-focus-2');
    expect(nameOf($(m, 'b-undo'))).toBe('Undo: Focus 2');
    write(m, 'l-b-sleep', '6');
    write(m, 'l-b-note', 'Slow');
    goBack();
    expect(nameOf($(m, 'm-logBefore'))).toContain('focus 2 · 6h');
    tap(m, 'm-logBefore');
    expect(shown(m)).toContain('Locked in');
    tap(m, 'l-clear');
    expect(domains(m).medication?.baseline).toBeUndefined();
    expect($<HTMLTextAreaElement>(m, 'l-b-note').value).toBe('');
    press(m.container, /^Undo/);
    expect(domains(m).medication?.baseline).toMatchObject({ focus: 2, sleep: '6', note: 'Slow' });
  });
});

describe('off, and deleted', () => {
  it('turned off, only the door is left, and the data stays', async () => {
    const m = await on();
    tap(m, 'l-focus-4');
    tap(m, 'b-more', 'l-off');
    outlastSheet();
    expect(shown(m)).toContain('Are you currently taking medication for ADHD?');
    expect(shown(m)).toContain('Its data is still here.');
    expect(day(m)?.['focus']).toBe(4);
    press(m.container, /^Undo/);
    expect(shown(m)).toContain('Did you take it?');
  });

  it('offers Delete data only where something is written', async () => {
    const m = await on();
    const offered = () => {
      tap(m, 'b-more');
      const text = shown(m);
      tap(m, 'ts-close');
      outlastSheet();
      return /Delete data/.test(text);
    };
    expect(offered()).toBe(false);
    tap(m, 'b-more');
    expect(shown(m)).not.toContain('Its data is still here');
    tap(m, 'ts-close');
    outlastSheet();
    tap(m, 'l-focus-4');
    expect(offered()).toBe(true);
    // Tapped away again, there is nothing in the day.
    tap(m, 'l-focus-4');
    expect(offered()).toBe(false);
    tap(m, 'm-logBefore', 'l-b-focus-2');
    goBack();
    expect(offered()).toBe(true);
  });

  it('deletes only after a second, plain question', async () => {
    const m = await on();
    tap(m, 'l-focus-4');
    tap(m, 'b-more', 'l-delete');
    expect(shown(m)).toContain('Delete all Medication data? This cannot be undone here.');
    tap(m, 'ts-close');
    expect(day(m)?.['focus']).toBe(4);
    tap(m, 'b-more', 'l-delete', 'l-delete-yes');
    expect(domains(m).medication).toBeUndefined();
    expect(said(m)).toBe('Data deleted.');
    expect(has(m, 'b-undo')).toBe(false);
  });
});
