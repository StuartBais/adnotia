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
  historyDepth,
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

afterEach(unmount);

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
const on = async (scenario: 'example' | 'empty' = 'empty'): Promise<Mounted> => {
  const m = await door(scenario);
  tap(m, 'l-yes');
  return m;
};
const entry = async (): Promise<Mounted> => {
  const m = await on();
  tap(m, 'm-logDay');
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
    expect(nameOf($(m, 'p-head'))).toBe('About this tool: Medication log');
  });

  it('is on Home from Yes, and not before', async () => {
    const m = await door();
    press(m.container, 'Home');
    expect(has(m, 'tl-medication')).toBe(false);
    vi.advanceTimersByTime(1);
    tap(m, 't-tools', 'tl-medication', 'l-yes');
    press(m.container, 'Home');
    expect(has(m, 'tl-medication')).toBe(true);
    press(m.container, 'Me');
    expect(shown(m)).not.toMatch(/medication/i);
  });
});

describe('nothing about it is anywhere else', () => {
  it('in Tasks, nor by its contents on Home, Tools or Learn, with a full log', async () => {
    const m = await on('example');
    tap(m, 'm-logDay', 'l-take');
    write(m, 'lt-med', 'Elvanse');
    write(m, 'lt-dose', '50');
    tap(m, 'ts-close', 'l-adherence-partial', 'l-focus-1');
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
    tap(m, 'm-logDay', 'l-focus-4');
    expect(has(m, 'b-undo')).toBe(true);
    settle(m);
    tap(m, 'b-capsule');
    expect(shown(m)).not.toMatch(/Focus and follow-through|Saved/);
    expect(has(m, 'b-undo')).toBe(false);
  });
});

describe('the entry', () => {
  it('shows three questions, and the rest behind one row', async () => {
    const m = await entry();
    const text = shown(m);
    expect(text).toContain('Tuesday 24 November');
    expect(text).toContain('12 more questions, if they apply');
    expect(text).not.toContain('Still fell apart');
    expect($(m, 'l-more').getAttribute('aria-expanded')).toBe('false');
    tap(m, 'l-more');
    expect($(m, 'l-more').getAttribute('aria-expanded')).toBe('true');
    expect(shown(m)).toContain('Still fell apart');
  });

  it('keeps an answer as it is made, says so once, and takes it back', async () => {
    const m = await entry();
    tap(m, 'l-focus-4');
    expect(day(m)?.['focus']).toBe(4);
    expect(said(m)).toBe('Saved.');
    expect(shown(m)).toContain('Mostly on task');
    press(m.container, 'Undo: Focus and follow-through');
    expect(day(m)).toBeUndefined();
    expect($(m, 'l-focus-4').getAttribute('aria-checked')).toBe('false');
  });

  it('takes an answer back when it is tapped again', async () => {
    const m = await entry();
    tap(m, 'l-adherence-ontime', 'l-adherence-ontime');
    expect(day(m)?.['adherence']).toBeUndefined();
  });

  it('never rebuilds the page in use', async () => {
    const m = await entry();
    const chip = $(m, 'l-adherence-ontime');
    chip.focus();
    chip.click();
    advance(m, 1);
    outlastUndo();
    expect($(m, 'l-adherence-ontime')).toBe(chip);
    expect(document.activeElement).toBe(chip);
  });

  it('moves between the parts of a scale with the arrow keys', async () => {
    const m = await entry();
    tap(m, 'l-focus-4');
    $(m, 'l-focus-4').focus();
    $(m, 'l-focus-4').dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }),
    );
    expect(day(m)?.['focus']).toBe(3);
    expect(document.activeElement?.id).toBe('l-focus-3');
  });

  it('asks a follow-up only while its chip is chosen, and keeps what was typed', async () => {
    const m = await entry();
    tap(m, 'l-more', 'l-side-dry');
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
    const m = await entry();
    tap(m, 'l-more', 'l-rebound-mild');
    expect(said(m)).toBe('Saved. Roughly when, time, not set.');
  });

  it('fills in the hours, and undoes a picker’s stops as one', async () => {
    const m = await entry();
    tap(m, 'l-more');
    set(m, 'l-bed', '23:40');
    set(m, 'l-wake', '06:00');
    set(m, 'l-wake', '07:00');
    expect($<HTMLInputElement>(m, 'l-hours').value).toBe('7.25');
    press(m.container, 'Undo: Awake for the day');
    expect(day(m)).toMatchObject({ bed: '23:40' });
    expect(day(m)?.['wake']).toBeUndefined();
    expect($<HTMLInputElement>(m, 'l-hours').value).toBe('');
  });

  it('keeps words a moment after typing stops, and at once on leaving', async () => {
    const m = await entry();
    tap(m, 'l-more');
    write(m, 'l-win', 'Sent the invoice');
    expect(day(m)).toBeUndefined();
    vi.advanceTimersByTime(400);
    expect(day(m)?.['win']).toBe('Sent the invoice');
    write(m, 'l-miss', 'Lost the keys');
    goBack();
    expect(day(m)?.['miss']).toBe('Lost the keys');
    expect(has(m, 'b-undo')).toBe(false);
  });

  it('puts what is answered outside the row the next time, with the number left', async () => {
    const m = await entry();
    tap(m, 'l-more');
    set(m, 'l-onset', '09:30');
    expect(shown(m)).toContain('12 more questions');
    goBack();
    tap(m, 'm-logDay');
    expect($(m, 'l-onset').closest('[hidden]')).toBeNull();
    expect(shown(m)).toContain('11 more questions');
  });

  it('survives a reload, as it was left', async () => {
    let m = await entry();
    tap(m, 'l-more');
    write(m, 'l-win', 'Sent the invoice');
    m = await reload(m, 2);
    expect(nameOf($(m, 'p-head'))).toBe('Tuesday 24 November');
    expect($<HTMLTextAreaElement>(m, 'l-win').value).toBe('Sent the invoice');
  });
});

describe('what you take', () => {
  it('holds the name, the amount and the times, and closes the times back to it', async () => {
    const m = await entry();
    expect(shown(m)).toContain('Not set');
    tap(m, 'l-take');
    write(m, 'lt-med', 'Elvanse');
    write(m, 'lt-dose', '50 mg');
    expect($<HTMLInputElement>(m, 'lt-dose').value).toBe('50');
    tap(m, 'lt-unit-mg', 'lt-times');
    set(m, 'lt-add', '08:00');
    $(m, 'lt-add').dispatchEvent(new Event('blur'));
    set(m, 'lt-add', '13:00');
    $(m, 'lt-add').dispatchEvent(new Event('blur'));
    expect(day(m)?.['times']).toEqual(['08:00', '13:00']);
    set(m, 'lt-time-0', '');
    expect(day(m)?.['times']).toEqual(['13:00']);
    const depth = historyDepth();
    tap(m, 'ts-close');
    expect(historyDepth()).toBe(depth);
    expect($<HTMLInputElement>(m, 'lt-med').value).toBe('Elvanse');
    tap(m, 'ts-close');
    outlastSheet();
    expect(nameOf($(m, 'l-take'))).toBe('Elvanse 50mg at 1pm');
  });

  it('is carried to the next day, and says from when', async () => {
    const m = await entry();
    tap(m, 'l-take');
    write(m, 'lt-med', 'Elvanse');
    tap(m, 'ts-close', 'b-back', 'b-back');
    advance(m, 24 * 60);
    m.container.dispatchEvent(new Event('pointerdown'));
    tap(m, 'tl-medication', 'm-logDay');
    expect(shown(m)).toContain('Carried from Tuesday 24 November.');
    expect(day(m, '2026-11-25')).toBeUndefined();
  });
});

describe('Records and Before medication', () => {
  it('lists what was written, opens it, and says nothing of days without any', async () => {
    const m = await on();
    tap(m, 'm-logRecords');
    expect(shown(m)).toContain('Nothing recorded yet');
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

  it('takes no day still to come, nor half a year', async () => {
    const m = await on();
    tap(m, 'm-logRecords');
    for (const date of ['2026-11-25', '0002-11-20']) {
      set(m, 'l-addday', date);
      expect(nameOf($(m, 'p-head'))).toBe('Records');
    }
  });

  it('keeps the four answers, shows them on the index, and clears them', async () => {
    const m = await on();
    tap(m, 'm-logBefore', 'l-b-focus-2');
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
    const m = await entry();
    tap(m, 'l-focus-4');
    goBack();
    tap(m, 'b-more', 'l-off');
    outlastSheet();
    expect(shown(m)).toContain('Are you currently taking medication for ADHD?');
    expect(shown(m)).toContain('Its data is still here.');
    expect(day(m)?.['focus']).toBe(4);
    press(m.container, /^Undo/);
    expect(shown(m)).toContain('So far today');
  });

  it('deletes only after a second, plain question', async () => {
    const m = await entry();
    tap(m, 'l-focus-4');
    goBack();
    tap(m, 'b-more', 'l-delete');
    expect(shown(m)).toContain('Delete all Medication log data? This cannot be undone here.');
    tap(m, 'ts-close');
    expect(day(m)?.['focus']).toBe(4);
    tap(m, 'b-more', 'l-delete', 'l-delete-yes');
    expect(domains(m).medication).toBeUndefined();
    expect(said(m)).toBe('Data deleted.');
    expect(has(m, 'b-undo')).toBe(false);
  });
});
