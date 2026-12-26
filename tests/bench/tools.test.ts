// @vitest-environment jsdom
// An ADHD helper made of tools (docs/decisions/ADR-058): Home, Tools, Learn, and each
// tool's own pages. Medication and its sheet are in medication.test.ts and
// report.test.ts, and Tasks in screens.test.ts.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { AppDomains } from '../../src/app/state';
import { TOOLS } from '../../src/app/strings';
import { TOOLS as TOOL_IDS } from '../../src/app/tools';
import { EXCLUSIONS } from '../../src/kernel/library/exclusions';
import { PRACTICES } from '../../src/modules/mindfulness/practices';
import {
  advance,
  choices,
  goBack,
  mount,
  nameOf,
  outlastSheet,
  outlastUndo,
  press,
  reload,
  said,
  settle,
  type,
  unmount,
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
const back = (m: Mounted) => {
  goBack();
  settle(m);
};
const noTier = (m: Mounted): never => {
  throw new Error(`no tier on: ${shown(m)}`);
};
const domains = (m: Mounted) => m.store.document().domains as AppDomains;
const shown = (m: Mounted) => m.container.querySelector('.screen')?.textContent ?? '';
const title = (m: Mounted) => nameOf($(m, 'p-head'));
const write = (m: Mounted, id: string, value: string) => {
  const input = $(m, id) as HTMLInputElement;
  input.focus();
  input.value = value;
  for (const kind of ['input', 'change']) input.dispatchEvent(new Event(kind, { bubbles: true }));
  input.blur();
  settle(m);
};
const idsOf = (m: Mounted, selector: string) =>
  [...m.container.querySelectorAll(selector)].map((node) => node.id);
/** Somebody who has only just opened it. */
const fresh = () => mount(AT, 'nothing');
/** A tool's own page, opened from Tools by somebody new. */
const open = async (tool: string) => {
  const m = await fresh();
  tap(m, 't-tools', `tl-${tool}`);
  return m;
};

describe('Home', () => {
  it('is what the app opens on: what would help, and no task, list or capture', async () => {
    const m = await fresh();
    expect(title(m)).toBe('What would help right now?');
    expect(idsOf(m, '.need')).toEqual(['n-start', 'n-full', 'n-settle', 'n-forget', 'n-sleep']);
    expect([...m.container.querySelectorAll('.tabs .tab')].map((tab) => tab.textContent)).toEqual([
      'Home',
      'Tools',
      'Learn',
    ]);
    expect(shown(m)).toContain('Tools you use appear here.');
    // Where to turn is straight after what would help, and before any tool.
    expect(idsOf(m, '.body button')).toEqual([
      'n-start',
      'n-full',
      'n-settle',
      'n-forget',
      'n-sleep',
      'm-crisis',
      'm-kept',
      'tl-family',
    ]);
    expect(maybe(m, 'b-capture')?.closest('[hidden], [inert]') ?? null).toBe(
      maybe(m, 'b-capture') ? expect.anything() : null,
    );
    expect(choices(m.container)).toBeLessThanOrEqual(5);
  });

  it('opens the one tool for what was said, and keeps nothing about which', async () => {
    const m = await fresh();
    for (const [need, name] of [
      ['start', 'Focus timer'],
      ['settle', 'Mindfulness'],
      ['forget', 'If-then plans'],
      ['sleep', 'Sleep'],
    ] as const) {
      tap(m, `n-${need}`);
      expect(title(m), need).toBe(name);
      expect(nameOf($(m, 'b-back'))).toBe('Back to Home');
      back(m);
      expect(document.activeElement?.id).toBe(`n-${need}`);
    }
    // Looked at and not used: nothing is on Home for it.
    expect(idsOf(m, '.toolcard')).toEqual([]);
    expect(domains(m).bench.used).toBeUndefined();
    expect(JSON.stringify(domains(m).bench)).not.toMatch(/need|settle|forget/);
  });

  it('takes a full head down where the person is, into Tasks', async () => {
    const m = await fresh();
    tap(m, 'n-full');
    type(m, 'Ring the surgery');
    press(m.container, 'Save');
    press(m.container, 'Done');
    settle(m);
    expect(title(m)).toBe('What would help right now?');
    expect(document.activeElement?.id).toBe('n-full');
    expect(domains(m).tasks.map((task) => task.title)).toEqual(['Ring the surgery']);
    expect(idsOf(m, '.toolcard')).toEqual(['tl-tasks']);
    // It was shown as it was written, so nothing is said of it again.
    expect(m.container.querySelector('.said')).toBeNull();
  });

  /** What the sheet shows of what was just written, the newest first. */
  const wrote = (m: Mounted) =>
    [...m.container.querySelectorAll('.c-wrote li')].map((row) => row.textContent);
  const put = (m: Mounted, text: string) => {
    type(m, text);
    press(m.container, 'Save');
  };

  it('keeps going from a full head: Save empties the field and leaves it up for the next', async () => {
    const m = await fresh();
    tap(m, 'n-full');
    const field = $(m, 'c-field') as HTMLTextAreaElement;
    expect(m.container.querySelector('.csheet')?.textContent).not.toContain('Close');
    expect(wrote(m)).toEqual([]);
    put(m, 'Ring the surgery');
    // The same field, with the keyboard still up for it.
    expect($(m, 'c-field')).toBe(field);
    expect(document.activeElement).toBe(field);
    expect(field.value).toBe('');
    expect($(m, 'c-save').getAttribute('aria-disabled')).toBe('true');
    expect(said(m)).toBe('Saved in Tasks');
    // Return does the same.
    const enter = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
    type(m, 'Post the form').dispatchEvent(enter);
    expect(enter.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(field);
    put(m, 'Batteries');
    put(m, 'Bins');
    // The last three, the newest first, with Undo on it alone, and no count of them.
    expect(wrote(m)).toEqual(['BinsUndo', 'Batteries', 'Post the form']);
    expect(m.container.querySelector('.csheet')?.textContent).not.toMatch(/\d/);
    expect(domains(m).tasks.map((task) => task.title)).toEqual([
      'Ring the surgery',
      'Post the form',
      'Batteries',
      'Bins',
    ]);
    // The field, No date or Today, Save, Undo and Done.
    expect(choices(m.container)).toBeLessThanOrEqual(5);
  });

  it('takes back the newest, then the one before it, and leaves alone what is being typed', async () => {
    const m = await fresh();
    tap(m, 'n-full');
    for (const text of ['Ring the surgery', 'Post the form', 'Batteries', 'Bins']) put(m, text);
    const undo = $(m, 'c-undo');
    expect(nameOf(undo)).toBe('Undo: remove Bins from Tasks');
    undo.click();
    expect(said(m)).toBe('Undone');
    expect(domains(m).tasks.map((task) => task.title)).not.toContain('Bins');
    // Its words are back in the field, to put right or let go.
    const field = $(m, 'c-field') as HTMLTextAreaElement;
    expect(field.value).toBe('Bins');
    expect(document.activeElement).toBe(field);
    expect(wrote(m)).toEqual(['BatteriesUndo', 'Post the form', 'Ring the surgery']);
    type(m, 'Bins and boxes');
    $(m, 'c-undo').click();
    expect(field.value).toBe('Bins and boxes');
    expect(wrote(m)).toEqual(['Post the formUndo', 'Ring the surgery']);
    press(m.container, 'Save');
    expect(domains(m).tasks.map((task) => task.title)).toEqual([
      'Ring the surgery',
      'Post the form',
      'Bins and boxes',
    ]);
  });

  it('closes after one from the plus in Tasks, as it did', async () => {
    const m = await open('tasks');
    tap(m, 'tl-look', 'b-capture');
    expect(m.container.querySelector('.csheet')?.textContent).toContain('Close');
    put(m, 'Ring the surgery');
    outlastSheet();
    settle(m);
    expect(m.container.querySelector('[role="dialog"]')).toBeNull();
    expect(m.container.querySelector('.c-wrote')).toBeNull();
    expect(nameOf($(m, 'b-undo'))).toBe('Undo: remove Ring the surgery from Tasks');
  });

  it('keeps what was half written when Done is tapped, and shows it next time', async () => {
    const m = await fresh();
    tap(m, 'n-full');
    put(m, 'Ring the surgery');
    type(m, 'And something about');
    press(m.container, 'Done');
    settle(m);
    outlastSheet();
    tap(m, 'n-full');
    expect(($(m, 'c-field') as HTMLTextAreaElement).value).toBe('And something about');
    // What was written before is in Tasks, and this list is of this sitting only.
    expect(wrote(m)).toEqual([]);
  });

  it('holds the tools somebody uses, in one order, with nothing said of when', async () => {
    const m = await open('exercise');
    tap(m, 'k-kind-walk', 'k-minutes-20', 'k-add');
    tap(m, 't-tools', 'tl-timer', 'k-start');
    press(m.container, 'Home');
    expect(idsOf(m, '.toolcard')).toEqual(['tl-timer', 'tl-exercise']);
    const card = $(m, 'tl-exercise').outerHTML;
    advance(m, 24 * 60);
    expect($(m, 'tl-exercise').outerHTML).toBe(card);
  });

  it('is not put back by using it, once somebody has taken it off', async () => {
    const m = await open('exercise');
    tap(m, 'k-kind-walk', 'k-minutes-20', 'k-add', 't-home', 'm-kept', 'ch-exercise');
    tap(m, 't-tools', 'tl-exercise', 'k-kind-walk', 'k-minutes-10', 'k-add', 't-home');
    expect(idsOf(m, '.toolcard')).toEqual([]);
    tap(m, 'm-kept', 'ch-exercise');
    back(m);
    expect(idsOf(m, '.toolcard')).toEqual(['tl-exercise']);
  });

  it('is not what says a tool has been used: how sure anybody is stays until it is', async () => {
    const m = await fresh();
    tap(m, 'm-kept', 'ch-timer', 't-tools', 'tl-timer');
    expect(shown(m)).toContain('Plausible.');
    tap(m, 'k-start', 'k-stop');
    expect(shown(m)).not.toContain('Plausible.');
  });

  it('lets any be put on it or taken off, with what is in it kept', async () => {
    const m = await open('exercise');
    tap(m, 'k-minutes-20', 'k-add', 't-home', 'm-kept');
    expect($(m, 'ch-exercise').getAttribute('aria-pressed')).toBe('true');
    tap(m, 'ch-exercise', 'ch-plans');
    expect($(m, 'ch-exercise').getAttribute('aria-pressed')).toBe('false');
    back(m);
    expect(idsOf(m, '.toolcard')).toEqual(['tl-plans']);
    expect(domains(m).exercise?.days).toHaveProperty(DAY);
    // Medication is asked about first, and is on it only after a yes.
    tap(m, 'm-kept', 'ch-medication');
    expect(shown(m)).toContain('Are you currently taking medication for ADHD?');
    back(m);
    expect($(m, 'ch-medication').getAttribute('aria-pressed')).toBe('false');
  });

  it('is where the app opens after a while away, and where it was after a moment', async () => {
    let m = await open('plans');
    m = await reload(m, 5);
    expect(title(m)).toBe('If-then plans');
    m = await reload(m, 20);
    expect(title(m)).toBe('What would help right now?');
  });
});

describe('one look for every tool (ADR-064)', () => {
  it('sets what is running as Tasks does, on charcoal whatever the background', async () => {
    const m = await open('timer');
    tap(m, 'b-me', 'm-settings', 'k-display');
    press(m.container, 'White');
    tap(m, 't-tools', 'tl-timer');
    expect(m.container.dataset['places']).toBe('white');
    expect(m.container.dataset['ground']).toBe('place');
    write(m, 'k-timer-what', 'Open the letter');
    tap(m, 'k-start');
    expect(m.container.dataset['ground']).toBe('present');
    const block = m.container.querySelector('.nowblock')!;
    expect(block.querySelector('.nowtag')?.textContent).toBe('Now');
    expect(block.querySelector('.t-step')?.textContent).toBe('Open the letter');
    expect(block.querySelector('.mins')?.textContent).toMatch(/^10 min left *ends /);
    tap(m, 'k-stop');
    expect(m.container.dataset['ground']).toBe('place');
  });

  it('says what was just done on a card of its own, with nothing of a day’s list about it', async () => {
    const m = await open('exercise');
    tap(m, 'k-kind-walk', 'k-minutes-20', 'k-add');
    const said = m.container.querySelector('.said')!;
    expect(said.textContent).toBe('Saved A walk, 20 minutesUndo');
    expect(m.container.querySelector('.drawer .handle, .drawer .grab')).toBeNull();
    press(m.container, /^Undo/);
    expect(m.container.querySelector('.said')).toBeNull();
    expect(domains(m).exercise?.days ?? {}).toEqual({});
  });
});

describe('Tools', () => {
  it('lists every tool, each open to anybody now, Tasks as one of them', async () => {
    const m = await fresh();
    tap(m, 't-tools');
    expect(shown(m)).toContain('All of these are free');
    expect(idsOf(m, '.screen .rowbtn')).toEqual(TOOL_IDS.map((id) => `tl-${id}`));
    for (const id of TOOL_IDS) {
      tap(m, `tl-${id}`);
      expect(title(m)).toContain(TOOLS.names[id]);
      expect(nameOf($(m, 'b-back'))).toBe('Back to Tools');
      back(m);
      expect(document.activeElement?.id).toBe(`tl-${id}`);
    }
  });

  it('says how sure anybody is before a tool is used, and never as a letter', async () => {
    const m = await fresh();
    tap(m, 't-tools');
    for (const [id, words] of [
      ['timer', 'Plausible.'],
      ['tasks', 'Plausible.'],
      ['plans', 'Plausible.'],
      ['mindfulness', 'Promising.'],
      ['exercise', 'Promising.'],
      ['sleep', 'Promising.'],
      ['medication', 'Established.'],
      ['preparation', 'Established.'],
      ['routines', 'Nobody has yet looked at how good the evidence'],
    ] as const) {
      tap(m, `tl-${id}`);
      expect(shown(m), id).toContain(words);
      expect(shown(m), id).not.toMatch(/\bTier [ABC]\b/);
      back(m);
    }
  });

  it('says so on the page a tool opens on, under what is done there, until it has been used', async () => {
    const m = await fresh();
    tap(m, 't-tools');
    for (const [id, first] of [
      ['timer', 'k-start'],
      ['tasks', 'tl-use'],
      ['routines', 'r-new'],
      ['plans', 'k-add'],
      ['mindfulness', `pr-${PRACTICES[0]!.id}`],
      ['exercise', 'k-add'],
      ['sleep', 'l-bed'],
      ['medication', 'l-yes'],
      ['preparation', 'k-add'],
    ] as const) {
      tap(m, `tl-${id}`);
      const tier = m.container.querySelector('.screen .tier') ?? noTier(m);
      expect($(m, first).compareDocumentPosition(tier) & 4, id).toBe(4);
      back(m);
    }
    tap(m, 'tl-plans');
    write(m, 'k-plan-cue', 'I put the kettle on');
    write(m, 'k-plan-action', 'I wash up one thing');
    tap(m, 'k-add');
    expect(m.container.querySelector('.screen .tier')).toBeNull();
  });

  it('shows how Tasks goes, then its day with one being written, the way back beside it', async () => {
    const m = await open('tasks');
    tap(m, 'tl-use');
    expect(m.container.querySelector('[role="dialog"]')?.textContent).toContain('Write it down');
    goBack();
    outlastSheet();
    expect(m.container.querySelector('.screen.today')).not.toBeNull();
    expect(domains(m).bench.tools).toEqual(['tasks']);
    expect(nameOf($(m, 'b-back'))).toBe('Back to Tools');
    back(m);
    tap(m, 'tl-tasks');
    expect(m.container.querySelector('.screen.today')).not.toBeNull();
  });

  it('puts the first thing written down on the day it was written from, ready to start', async () => {
    const m = await open('tasks');
    tap(m, 'tl-use');
    expect($(m, 'c-to-today').getAttribute('aria-checked')).toBe('true');
    type(m, 'Write the school email');
    press(m.container, 'Save');
    settle(m);
    expect(shown(m)).toContain('Write the school email');
    expect(shown(m)).not.toContain('Nothing planned');
    // Nothing else is planned, so the drawer rests folded and not half up and empty.
    expect(m.container.dataset['drawer']).toBe('folded');
    press(m.container, 'Start');
    // It is all there is today, which the rest of today says and does not leave blank.
    outlastUndo();
    settle(m);
    vi.advanceTimersByTime(1000);
    tap(m, 'b-handle');
    expect(m.container.querySelector('.drawer .none')?.textContent).toBe('Nothing else planned.');
  });

  it('opens on what was written down as soon as something is, one tap from today', async () => {
    const m = await open('tasks');
    tap(m, 'tl-look', 'b-write', 'c-to-inbox');
    type(m, 'Ring the bank');
    press(m.container, 'Save');
    settle(m);
    expect(maybe(m, 'b-write')).toBeUndefined();
    expect(m.container.querySelector('.written h1')?.textContent).toBe('What you wrote down');
    press(m.container, 'Today: Ring the bank');
    settle(m);
    expect(shown(m)).toContain("First on today's list");
    press(m.container, 'Start');
    expect(shown(m)).toContain('Now');
  });

  it('has the same "⋯" as the others, on its lists: off Home and back, with Undo', async () => {
    const m = await open('tasks');
    tap(m, 'tl-look', 'b-write');
    type(m, 'Ring the bank');
    press(m.container, 'Save');
    outlastSheet();
    tap(m, 'm-lists', 'b-more');
    const sheet = () => m.container.querySelector('[role="dialog"]')?.textContent ?? '';
    expect(sheet()).toContain('Take it off Home');
    expect(sheet()).toContain('Everything you wrote in it stays, in Tools.');
    expect(sheet()).toContain('Delete data');
    tap(m, 'l-off');
    outlastSheet();
    expect(domains(m).bench.tools).toEqual([]);
    expect(domains(m).tasks).toHaveLength(1);
    press(m.container, /^Undo/);
    settle(m);
    expect(domains(m).bench.tools).toEqual(['tasks']);
    expect(document.activeElement).not.toBe(document.body);
  });

  it('offers to delete what is in Tasks only where something is, and asks first', async () => {
    const m = await open('tasks');
    tap(m, 'tl-look', 'm-lists', 'b-more');
    expect(maybe(m, 'l-delete')).toBeUndefined();
    press(m.container, 'Close');
    outlastSheet();
    tap(m, 'b-capture');
    type(m, 'Ring the bank');
    press(m.container, 'Save');
    outlastSheet();
    tap(m, 'b-more', 'l-delete');
    expect(m.container.querySelector('[role="dialog"]')?.textContent).toContain(
      'Delete all Tasks data? This cannot be undone here.',
    );
    expect(domains(m).tasks).toHaveLength(1);
    tap(m, 'l-delete-yes');
    outlastSheet();
    expect(domains(m).tasks).toEqual([]);
    expect(maybe(m, 'b-undo')).toBeUndefined();
    expect(title(m)).toBe('Tasks');
    expect(document.activeElement).not.toBe(document.body);
  });

  it('opens Tasks on its day for somebody who wants to look first', async () => {
    const m = await open('tasks');
    tap(m, 'tl-look');
    expect(m.container.querySelector('[role="dialog"]')).toBeNull();
    expect(m.container.querySelector('.screen.today')).not.toBeNull();
    // Nothing is written down either, so there is something to write and no list of it.
    expect(m.container.querySelector('.written')).toBeNull();
    tap(m, 'b-write');
    expect(m.container.querySelector('[role="dialog"]')?.textContent).toContain('Write it down');
  });
});

describe('Learn', () => {
  it('has what the words mean, what is not here, and what the evidence says of each tool', async () => {
    const m = await fresh();
    tap(m, 't-learn', 'm-words');
    for (const phrase of ['Established.', 'Promising.', 'Plausible.', 'Widely used.']) {
      expect(shown(m)).toContain(phrase);
    }
    back(m);
    tap(m, 'm-notHere');
    expect(idsOf(m, '.screen .rowbtn')).toEqual([
      ...EXCLUSIONS.map((item) => `x-${item.id}`),
      'x-child-medication',
    ]);
    tap(m, 'x-neurofeedback');
    expect(shown(m)).toContain('What the evidence says');
    back(m);
    back(m);
    // Family is several tools, each with an entry of its own, so its row opens the list.
    for (const id of [...TOOL_IDS.filter((tool) => tool !== 'family'), 'notes', 'routines']) {
      if (id === 'notes') tap(m, 'ev-family');
      tap(m, maybe(m, `ev-${id}`) ? `ev-${id}` : `fr-${id}`);
      expect(shown(m), id).toContain('What it will not do');
      expect(shown(m), id).toContain('References');
      expect(shown(m), id).toContain('not been checked against the originals');
      back(m);
    }
  });

  it('says what seeking an assessment involves, and holds no questionnaire', async () => {
    const m = await fresh();
    tap(m, 't-learn', 'm-assessing');
    expect(m.container.querySelectorAll('.screen :is(input, textarea)')).toHaveLength(0);
    tap(m, 'tl-preparation');
    expect(title(m)).toBe('Preparing for an assessment');
  });
});

describe('the Focus timer', () => {
  it('runs on one thing, with what is left of it on every page but its own', async () => {
    const m = await open('timer');
    expect($(m, 'k-length-10').getAttribute('aria-checked')).toBe('true');
    expect(shown(m)).toContain('You can leave this empty.');
    expect(shown(m)).toContain('It makes no sound at the end.');
    write(m, 'k-timer-what', 'Ring the surgery');
    tap(m, 'k-length-5', 'k-start');
    expect($(m, 'k-what').textContent).toBe('Ring the surgery');
    expect(shown(m)).toContain('5 min left');
    expect(maybe(m, 'b-clock')?.closest('[hidden]') ?? null).toBe(
      maybe(m, 'b-clock') ? expect.anything() : null,
    );
    advance(m, 2);
    expect(shown(m)).toContain('3 min left');
    tap(m, 't-learn');
    expect(nameOf($(m, 'b-clock'))).toMatch(/^Now: Ring the surgery\. 3 minutes left, ends 10:10/);
    tap(m, 'b-clock');
    expect(title(m)).toBe('Focus timer');
  });

  it('says so once when the time is up, and offers more, a break, or to finish', async () => {
    const m = await open('timer');
    tap(m, 'k-length-5', 'k-start');
    advance(m, 5);
    expect(shown(m)).toContain('Time is up');
    expect(idsOf(m, '.acts button')).toEqual(['k-again', 'k-rest', 'k-stop']);
    tap(m, 'k-rest');
    expect(domains(m).bench.clock).toMatchObject({ rest: true, minutes: 5 });
    expect(said(m)).toBe('On a break.');
    m.clock.now = new Date(m.clock.now.getTime() + 5 * 60_000);
    const heard = new Set<string>();
    for (let ms = 0; ms < 5000; ms += 100) {
      vi.advanceTimersByTime(100);
      heard.add(m.container.querySelector('.live')?.textContent ?? '');
    }
    expect([...heard]).toEqual(['On a break.', '', 'The break is over.']);
    expect(shown(m)).toContain('The break is over');
    expect(shown(m)).not.toContain('Time is up');
    tap(m, 't-home');
    expect(nameOf($(m, 'b-clock'))).toBe('The break is over.');
    tap(m, 'b-clock', 'k-stop');
    // What was kept is the stretch it was a break from: a break is written down nowhere.
    expect(shown(m)).toContain('Kept: 5 minutes.');
    expect(said(m)).toBe('Finished.');
    expect(domains(m).timer?.days?.[DAY]?.['stretches']).toHaveLength(1);
  });

  it('ends on what was kept, with the way back to Home and the same again', async () => {
    const m = await open('timer');
    write(m, 'k-timer-what', 'Open the letter');
    tap(m, 'k-length-15', 'k-start');
    advance(m, 15);
    tap(m, 'k-stop');
    expect(title(m)).toBe('That is all of it.');
    expect(document.activeElement?.id).toBe('p-head');
    expect(shown(m)).toContain('Kept: Open the letter, 15 minutes.');
    expect(idsOf(m, '.acts button')).toEqual(['k-home', 'k-redo']);
    tap(m, 'k-redo');
    expect(domains(m).bench.clock).toMatchObject({ what: 'Open the letter', minutes: 15 });
    advance(m, 2);
    tap(m, 'k-stop', 'k-home');
    expect(title(m)).toBe('What would help right now?');
    // Left, it opens ready to use.
    tap(m, 'tl-timer');
    expect(title(m)).toBe('Focus timer');
    expect($(m, 'k-start')).toBeDefined();
  });

  it('has Start straight after the lengths, before anything there may be a lot of', async () => {
    const m = await mount(AT, 'example');
    tap(m, 't-tools', 'tl-timer');
    const start = $(m, 'k-start');
    expect($(m, 'k-length-45').compareDocumentPosition(start) & 4).toBe(4);
    const tasks = m.container.querySelector('[id^="k-task-"][role="radio"]')!;
    expect(start.compareDocumentPosition(tasks) & 4).toBe(4);
    // What it says under Start is heard with Start.
    const under = $(m, start.getAttribute('aria-describedby')!).textContent;
    expect(under).toContain('It makes no sound at the end.');
    expect(under).toContain('Starting this stops the timer on Write the school email.');
  });

  it('goes on to Start from a task that is tapped, and not from one the arrows pass', async () => {
    const m = await mount(AT, 'example');
    tap(m, 't-tools', 'tl-timer');
    const ids = idsOf(m, '[id^="k-task-"][role="radio"]');
    tap(m, ids[1]!);
    expect(document.activeElement?.id).toBe('k-start');
    $(m, ids[1]!).focus();
    const right = new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true });
    $(m, ids[1]!).dispatchEvent(right);
    expect(document.activeElement?.id).toBe(ids[2]);
    expect(($(m, 'k-timer-what') as HTMLTextAreaElement).value).toBe($(m, ids[2]!).textContent);
    // Taken back, there is nothing to start on, so it stays where it is.
    tap(m, ids[2]!);
    expect(document.activeElement?.id).toBe(ids[2]);
  });

  it('starts again with no Undo left up for what was stopped before it', async () => {
    const m = await open('timer');
    write(m, 'k-timer-what', 'Open the letter');
    tap(m, 'k-start');
    advance(m, 4);
    tap(m, 'k-stop');
    expect(m.container.querySelector('.said')).not.toBeNull();
    tap(m, 'k-redo');
    expect(m.container.querySelector('.said')).toBeNull();
    expect(maybe(m, 'b-undo')).toBeUndefined();
    expect(domains(m).timer?.days?.[DAY]?.['stretches']).toHaveLength(1);
  });

  it('keeps nothing under a minute, and puts its words back in the box', async () => {
    const m = await open('timer');
    write(m, 'k-timer-what', 'Open the letter');
    tap(m, 'k-start', 'k-stop');
    expect(said(m)).toBe('Stopped.');
    expect(title(m)).toBe('Focus timer');
    expect(($(m, 'k-timer-what') as HTMLTextAreaElement).value).toBe('Open the letter');
    press(m.container, /^Undo/);
    expect($(m, 'k-what').textContent).toBe('Open the letter');
    expect(domains(m).bench.drafts.fields).toEqual({});
  });

  it('takes back out of the box only the words that Stop put in it', async () => {
    const m = await open('timer');
    write(m, 'k-timer-what', 'Leter');
    tap(m, 'k-start', 'k-stop');
    write(m, 'k-timer-what', 'Letter to the bank');
    vi.advanceTimersByTime(400);
    press(m.container, /^Undo/);
    expect($(m, 'k-what').textContent).toBe('Leter');
    expect(Object.values(domains(m).bench.drafts.fields)).toEqual(['Letter to the bank']);
  });

  it('has 5 minutes chosen for somebody who cannot get started, and 10 for anybody else', async () => {
    const m = await fresh();
    const chosen = () => idsOf(m, '[id^="k-length-"][aria-checked="true"]');
    tap(m, 'n-start');
    expect(chosen()).toEqual(['k-length-5']);
    tap(m, 'k-length-25', 't-home', 'n-start');
    expect(chosen()).toEqual(['k-length-5']);
    tap(m, 't-tools', 'tl-timer');
    expect(chosen()).toEqual(['k-length-10']);
  });

  it('fills its box from a task, which is not begun, linked or ticked off', async () => {
    const m = await mount(AT, 'example');
    tap(m, 't-tools', 'tl-timer');
    const before = domains(m).tasks;
    const ids = idsOf(m, '[id^="k-task-"][role="radio"]');
    expect(ids).toHaveLength(3);
    const words = $(m, ids[1]!).textContent;
    const box = () => ($(m, 'k-timer-what') as HTMLTextAreaElement).value;
    tap(m, ids[1]!);
    expect(box()).toBe(words);
    expect($(m, ids[1]!).getAttribute('aria-checked')).toBe('true');
    write(m, 'k-timer-what', `${words}, the first page`);
    expect($(m, ids[1]!).getAttribute('aria-checked')).toBe('false');
    tap(m, ids[0]!);
    tap(m, ids[0]!);
    expect(box()).toBe('');
    expect(domains(m).tasks).toEqual(before);
    tap(m, ids[1]!, 'k-start');
    expect(domains(m).bench.clock).toMatchObject({ what: words });
    expect(domains(m).tasks.find((task) => task.title === words)?.sessions).toEqual(
      before.find((task) => task.title === words)?.sessions,
    );
    advance(m, 10);
    tap(m, 'k-stop');
    expect(domains(m).tasks.find((task) => task.title === words)?.doneAt).toBeUndefined();
  });

  it('lists the last few timed, one tap from the same again, and adds nothing up', async () => {
    let m = await open('timer');
    for (const [what, minutes] of [
      ['Open the letter', 3],
      ['', 5],
    ] as const) {
      write(m, 'k-timer-what', what);
      tap(m, 'k-length-5', 'k-start');
      advance(m, minutes);
      tap(m, 'k-stop', 't-tools', 'tl-timer');
    }
    // The next day they are still there to be used.
    m = await reload(m, 24 * 60);
    tap(m, 't-tools', 'tl-timer');
    const rows = () => [...m.container.querySelectorAll('.qtext')].map((row) => row.textContent);
    expect(rows()).toEqual(['5 minutes', 'Open the letter, 3 minutes']);
    expect(shown(m)).not.toMatch(/total|8 minutes|24 Nov|today/i);
    // One with no words has nothing to put in the box.
    expect(idsOf(m, 'button.qtext')).toHaveLength(1);
    press(m.container, 'Use again: Open the letter, 3 minutes');
    expect(document.activeElement?.id).toBe('k-start');
    expect(($(m, 'k-timer-what') as HTMLTextAreaElement).value).toBe('Open the letter');
    press(m.container, 'Remove: 5 minutes');
    expect(rows()).toEqual(['Open the letter, 3 minutes']);
    press(m.container, /^Undo/);
    expect(rows()).toHaveLength(2);
  });

  it('stopped early, says how long it was and nothing of what was left; Undo runs it on', async () => {
    const m = await open('timer');
    tap(m, 'k-start');
    advance(m, 4);
    tap(m, 'k-stop');
    expect(title(m)).toBe('Stopped');
    expect(shown(m)).toContain('Kept: 4 minutes.');
    expect(said(m)).toBe('Stopped.');
    expect(shown(m)).not.toMatch(/\bof 10\b|left|only|early/);
    press(m.container, /^Undo/);
    expect(domains(m).bench.clock).toMatchObject({ minutes: 10 });
    expect(domains(m).timer).toBeUndefined();
  });

  it('says what starting it would stop, and stops it', async () => {
    const m = await mount(AT, 'example');
    tap(m, 't-tools', 'tl-timer');
    expect(shown(m)).toContain('Starting this stops the timer on Write the school email.');
    tap(m, 'k-start');
    expect(domains(m).tasks.some((task) => task.sessions.some((one) => !one.stop))).toBe(false);
  });

  it('is named for what it is where a practice would stop it, and not once its time is up', async () => {
    const m = await open('timer');
    const would = () => {
      tap(m, 't-tools', 'tl-mindfulness', `pr-${PRACTICES[0]!.id}`);
      return shown(m).match(/Starting this[^.]*\./)?.[0];
    };
    tap(m, 'k-start');
    expect(would()).toBe('Starting this stops the Focus timer.');
    advance(m, 10);
    expect(would()).toBeUndefined();
    tap(m, 't-tools', 'tl-timer', 'k-rest');
    expect(would()).toBe('Starting this ends the break.');
    tap(m, 'k-start', 't-tools', 'tl-timer');
    expect(shown(m)).toContain('Starting this ends the practice.');
  });

  it('is what Resume would stop, in Tasks and on the task’s own page', async () => {
    const m = await mount(AT, 'example');
    tap(m, 't-tools', 'tl-tasks');
    press(m.container, 'Pause');
    tap(m, 't-tools', 'tl-timer', 'k-start', 't-tools', 'tl-tasks');
    expect($(m, 'b-ends').textContent).toBe('Resuming this stops the Focus timer.');
    expect(shown(m)).not.toContain('Starting this');
    tap(m, 'm-lists');
    press(m.container, 'Today');
    settle(m);
    press(m.container, /^Paused: Write the school email/);
    settle(m);
    expect(shown(m)).toContain('Resuming this stops the Focus timer.');
  });
});

describe('If-then plans', () => {
  const add = (m: Mounted, cue: string, action: string) => {
    if (maybe(m, 'k-new')) tap(m, 'k-new');
    write(m, 'k-plan-cue', cue);
    write(m, 'k-plan-action', action);
    tap(m, 'k-add');
  };
  const cards = (m: Mounted) =>
    [...m.container.querySelectorAll('.plancard')].map((card) => nameOf(card));

  it('takes both halves, and says so when one is missing', async () => {
    const m = await open('plans');
    write(m, 'k-plan-cue', 'I put the kettle on');
    tap(m, 'k-add');
    expect($(m, 'k-need').hidden).toBe(false);
    expect(document.activeElement?.id).toBe('k-plan-action');
    write(m, 'k-plan-action', 'I open the post');
    tap(m, 'k-add');
    expect(cards(m)).toEqual(['Change: If I put the kettle on, then I open the post']);
    expect(document.activeElement?.id).toBe(`pl-${domains(m).plans![0]!.id}`);
    // The form has gone: a row is there for another.
    expect(maybe(m, 'k-plan-cue')).toBeUndefined();
    expect(nameOf($(m, 'k-new'))).toBe('New plan');
    tap(m, 'k-new');
    expect(document.activeElement?.id).toBe('k-plan-cue');
    expect(($(m, 'k-plan-cue') as HTMLInputElement).value).toBe('');
  });

  it('come first, each changed where it stands and still the plan it was', async () => {
    const m = await open('plans');
    add(m, 'I put the kettle on', 'I open the post');
    add(m, 'I sit down', 'I open the list');
    const [first, second] = domains(m).plans!;
    tap(m, 't-home', 'tl-plans');
    expect($(m, `pl-${first!.id}`).compareDocumentPosition($(m, 'k-new')) & 4).toBe(4);
    expect($(m, `pl-${first!.id}`).textContent).toMatch(/^If.*kettle.*then.*post/);
    tap(m, `pl-${first!.id}`);
    const cue = `k-plan:${first!.id}:cue`;
    expect(document.activeElement?.id).toBe(cue);
    write(m, cue, '');
    tap(m, 'k-save');
    expect($(m, 'k-need').hidden).toBe(false);
    write(m, cue, 'I make the tea');
    tap(m, 'k-save');
    expect(document.activeElement?.id).toBe(`pl-${first!.id}`);
    expect(domains(m).plans).toEqual([{ ...first, cue: 'I make the tea' }, second]);
    press(m.container, /^Undo/);
    expect(domains(m).plans).toEqual([first, second]);
    // Nothing asks how one went.
    expect(shown(m)).not.toMatch(/did it|work\?|worked/i);
  });

  it('are left as they were by a way out that says so, with nothing half changed kept', async () => {
    const m = await open('plans');
    add(m, 'I put the kettle on', 'I open the post');
    const before = domains(m).plans!;
    const { id } = before[0]!;
    tap(m, `pl-${id}`);
    write(m, `k-plan:${id}:cue`, 'I make the t');
    expect(nameOf($(m, 'k-leave'))).toBe('Leave it as it was');
    tap(m, 'k-leave');
    expect(document.activeElement?.id).toBe(`pl-${id}`);
    expect(domains(m).plans).toEqual(before);
    expect(domains(m).bench.drafts.fields).toEqual({});
    tap(m, 't-home', 'tl-plans');
    expect(cards(m)).toEqual(['Change: If I put the kettle on, then I open the post']);
    tap(m, `pl-${id}`);
    expect(($(m, `k-plan:${id}:cue`) as HTMLInputElement).value).toBe('I put the kettle on');
  });

  it.each(['k-leave', 'k-save'])(
    'are put down again by %s after the page was left half way and come back to',
    async (id) => {
      const m = await open('plans');
      add(m, 'I sit down', 'I open the list');
      const [plan] = domains(m).plans!;
      const cue = `k-plan:${plan!.id}:cue`;
      tap(m, `pl-${plan!.id}`);
      write(m, cue, 'I sit down and more');
      tap(m, 't-home', 'tl-plans');
      // Still open, with what was typed.
      expect(($(m, cue) as HTMLInputElement).value).toBe('I sit down and more');
      if (id === 'k-save') write(m, cue, 'I sit down');
      tap(m, id);
      expect(maybe(m, cue)).toBeUndefined();
      expect(cards(m)).toEqual(['Change: If I sit down, then I open the list']);
      expect(domains(m).plans).toEqual([plan]);
      expect(domains(m).bench.drafts.fields).toEqual({});
    },
  );

  it('are removed from inside, and six seconds bring one back where it was', async () => {
    const m = await open('plans');
    add(m, 'I wake', 'I drink water');
    add(m, 'I sit down', 'I open the list');
    const before = domains(m).plans!;
    expect(shown(m)).not.toContain('Remove');
    tap(m, `pl-${before[0]!.id}`);
    press(m.container, 'Remove: If I wake, then I drink water');
    settle(m);
    expect(document.activeElement?.id).toBe(`pl-${before[1]!.id}`);
    press(m.container, /^Undo/);
    expect(domains(m).plans).toEqual(before);
    for (const { id } of before) tap(m, `pl-${id}`, `x-${id}`);
    expect(shown(m)).toContain('None yet.');
    expect(document.activeElement?.id).toBe('k-plan-cue');
  });

  it('keeps a half-written plan until it is wanted', async () => {
    const m = await open('plans');
    write(m, 'k-plan-cue', 'I sit down');
    tap(m, 't-home', 't-tools', 'tl-plans');
    expect(($(m, 'k-plan-cue') as HTMLInputElement).value).toBe('I sit down');
    // And one half changed, where it was left.
    write(m, 'k-plan-action', 'I open the list');
    tap(m, 'k-add');
    const { id } = domains(m).plans![0]!;
    tap(m, `pl-${id}`);
    write(m, `k-plan:${id}:action`, 'I open the post');
    tap(m, 't-home', 'tl-plans');
    expect(($(m, `k-plan:${id}:action`) as HTMLInputElement).value).toBe('I open the post');
    expect(domains(m).plans![0]).toMatchObject({ action: 'I open the list' });
  });
});

describe('Mindfulness', () => {
  it('is words to read with a clock, and is written down only when the person says so', async () => {
    const m = await open('mindfulness');
    expect(idsOf(m, '.screen .rowbtn').slice(0, PRACTICES.length)).toEqual(
      PRACTICES.map((one) => `pr-${one.id}`),
    );
    const first = PRACTICES[0]!;
    tap(m, `pr-${first.id}`);
    for (const step of first.steps) expect(shown(m)).toContain(step);
    tap(m, 'k-start');
    advance(m, first.minutes);
    expect(shown(m)).toContain('Time is up');
    expect(domains(m).mindfulness).toBeUndefined();
    tap(m, 'k-did');
    expect(domains(m).bench.clock).toBeUndefined();
    expect(title(m)).toBe('That is all of it.');
    expect(shown(m)).toContain(`Kept: ${first.name}`);
    expect(idsOf(m, '.acts button')).toEqual(['k-home', 'k-redo']);
    tap(m, 'k-redo');
    expect(domains(m).bench.clock).toMatchObject({ practice: first.id });
    // Stopped, it is not written down, and the page is as it opened.
    tap(m, 'k-stop');
    expect(said(m)).toBe('Stopped.');
    expect(maybe(m, 'k-start')).toBeDefined();
    back(m);
    expect(shown(m)).toContain('24 Nov, Tue');
    expect(domains(m).mindfulness?.days?.[DAY]?.['sessions']).toHaveLength(1);
  });
});

describe('a practice under way', () => {
  it('goes by its own name in the bar and in what is said of it', async () => {
    const m = await open('mindfulness');
    const noting = PRACTICES.find(({ name }) => name === 'Noting')!;
    tap(m, `pr-${noting.id}`, 'k-start', 't-home');
    expect(nameOf($(m, 'b-clock'))).toMatch(/^Now: Noting\. 5 minutes left/);
    tap(m, 'b-clock', 'k-stop');
    expect(m.container.querySelector('.said')?.textContent).toBe('Stopped NotingUndo');
  });

  it('leaves the words waiting in the Focus timer alone, stopped or taken back', async () => {
    const m = await open('timer');
    write(m, 'k-timer-what', 'Write to the landlord');
    tap(m, 't-tools', 'tl-mindfulness', `pr-${PRACTICES[0]!.id}`, 'k-start', 'k-stop');
    press(m.container, /^Undo/);
    expect(domains(m).bench.clock).toMatchObject({ practice: PRACTICES[0]!.id });
    tap(m, 't-tools', 'tl-timer');
    expect(($(m, 'k-timer-what') as HTMLTextAreaElement).value).toBe('Write to the landlord');
  });
});

describe('Exercise', () => {
  it('notes what was done and for how long, and has no target', async () => {
    const m = await open('exercise');
    tap(m, 'k-add');
    expect($(m, 'k-need').hidden).toBe(false);
    tap(m, 'k-kind-walk');
    write(m, 'k-other', '25');
    write(m, 'k-move-note', 'To the shops');
    tap(m, 'k-add');
    expect(domains(m).exercise?.days?.[DAY]?.['moved']).toMatchObject([
      { kind: 'walk', minutes: 25, note: 'To the shops' },
    ]);
    expect(shown(m)).toContain('To the shops');
    expect(shown(m)).not.toMatch(/\bgoal\b|this week|total/i);
  });
});

describe('Sleep', () => {
  it('records a night, and shows it on its page and in its records', async () => {
    const m = await open('sleep');
    write(m, 'l-bed', '23:40');
    write(m, 'l-wake', '07:00');
    // The hours are the person's own to give. What is between the two times is said beside it.
    expect(($(m, 'l-hours') as HTMLInputElement).value).toBe('');
    expect(shown(m)).toContain('7h 20m between those two times.');
    tap(m, 'l-more-how', 'l-quality-latency');
    expect($(m, 'l-latency').closest('[hidden]')).toBeNull();
    write(m, 'l-latency', '45');
    write(m, 'l-note', 'Too hot');
    tap(m, 'm-sleepRecords');
    expect(shown(m)).toContain('about 45 minutes to drop off');
    expect(shown(m)).toContain('Too hot');
    expect(domains(m).medication).toBeUndefined();
    tap(m, 't-home');
    expect(idsOf(m, '.toolcard')).toEqual(['tl-sleep']);
  });

  it('shows the hours asleep only once they are given, in hours and minutes', async () => {
    const m = await open('sleep');
    write(m, 'l-bed', '23:40');
    write(m, 'l-wake', '07:00');
    tap(m, 'm-sleepRecords');
    expect(shown(m)).toContain('11:40pm to 7am');
    expect(shown(m)).not.toContain('asleep');
    back(m);
    write(m, 'l-hours', '6.5');
    tap(m, 'm-sleepRecords');
    expect(shown(m)).toContain('6h 30m asleep');
    back(m);
    expect(($(m, 'l-hours') as HTMLInputElement).value).toBe('6.5');
  });

  it('names the night, and the one before it is a tap away', async () => {
    const m = await open('sleep');
    expect(shown(m)).toContain('Monday night into Tuesday.');
    expect(nameOf($(m, 'l-yesterday'))).toBe('The night before');
    tap(m, 'l-yesterday');
    expect(title(m)).toBe('Monday 23 November');
    expect(shown(m)).toContain('Sunday night into Monday.');
    write(m, 'l-bed', '23:00');
    expect(domains(m).sleep?.days).toHaveProperty('2026-11-23');
    expect(domains(m).sleep?.days).not.toHaveProperty(DAY);
  });

  it('is still last night at ten past one, for somebody not yet asleep', async () => {
    const m = await mount('2026-11-24T01:10:00', 'empty');
    tap(m, 't-tools', 'tl-sleep');
    expect(shown(m)).toContain('Sunday night into Monday.');
  });

  it('says where its night goes only where Medication keeps one too, and copies neither', async () => {
    const m = await open('sleep');
    expect(shown(m)).not.toMatch(/stays in Sleep|prescriber|Medication/);
    back(m);
    tap(m, 'tl-medication', 'l-yes', 'lt-done');
    outlastSheet();
    back(m);
    tap(m, 'tl-sleep');
    expect(shown(m)).toContain('This night stays in Sleep.');
    write(m, 'l-bed', '23:40');
    expect(domains(m).medication).toBeUndefined();
  });

  it('ends with two things that are there, and says nothing about what they do for sleep', async () => {
    const m = await open('sleep');
    expect(idsOf(m, '[id^="m-also-"]')).toEqual(['m-also-mindfulness', 'm-also-routines']);
    const links = $(m, 'm-also-mindfulness').closest('[data-list]')!;
    expect(links.textContent).not.toMatch(/sleep|night|help|evidence/i);
    tap(m, 'm-also-mindfulness');
    expect(title(m)).toBe('Mindfulness');
    back(m);
    expect(title(m)).toBe('Sleep');
  });

  it('gives an answer six seconds to be taken back', async () => {
    const m = await open('sleep');
    write(m, 'l-bed', '23:40');
    press(m.container, /^Undo/);
    expect(domains(m).sleep?.days).toEqual({});
  });

  it('comes off Home with its nights kept, and is deleted only after a second question', async () => {
    const m = await open('sleep');
    write(m, 'l-bed', '23:40');
    tap(m, 'b-more', 'l-off');
    expect(domains(m).sleep?.days).toHaveProperty(DAY);
    expect(domains(m).bench.tools).toEqual([]);
    press(m.container, /^Undo/);
    expect(domains(m).bench.tools).toEqual(['sleep']);
    tap(m, 'b-more', 'l-delete');
    expect(m.container.textContent).toContain('Delete all Sleep data?');
    tap(m, 'l-delete-yes');
    expect(domains(m).sleep).toBeUndefined();
  });
});

describe('Preparing for an assessment', () => {
  it('takes an example in the person’s own words, on the day it happened', async () => {
    const m = await open('preparation');
    tap(m, 'k-add');
    expect($(m, 'k-need').hidden).toBe(false);
    write(m, 'k-prep-what', 'Paid the same bill twice');
    write(m, 'k-when', '2026-11-20');
    tap(m, 'k-where-work', 'k-add');
    expect(domains(m).preparation?.days?.['2026-11-20']?.['entries']).toMatchObject([
      { what: 'Paid the same bill twice', where: 'work' },
    ]);
    expect(shown(m)).toContain('Paid the same bill twice');
    // The Next line stands under whatever page comes after, so it does not repeat them.
    expect(m.container.querySelector('.drawer')?.textContent).not.toContain('bill');
    expect(said(m)).not.toContain('bill');
  });

  it('starts the next on today, whatever day was tapped once the last was saved', async () => {
    const m = await open('preparation');
    write(m, 'k-prep-what', 'Paid the same bill twice');
    tap(m, 'k-add');
    write(m, 'k-when', '2026-11-20');
    const again = () => (back(m), tap(m, 'tl-preparation'));
    again();
    write(m, 'k-prep-what', 'Missed the train');
    again();
    expect(($(m, 'k-prep-what') as HTMLTextAreaElement).value).toBe('Missed the train');
    expect(($(m, 'k-when') as HTMLInputElement).value).toBe(DAY);
    tap(m, 'k-add');
    expect(Object.keys(domains(m).preparation!.days!)).toEqual([DAY]);
  });

  it('sets it out to take to an appointment, as it will print', async () => {
    const m = await open('preparation');
    tap(m, 'm-prepSheet');
    expect(maybe(m, 's-print')).toBeUndefined();
    back(m);
    write(m, 'k-prep-what', 'Paid the same bill twice');
    tap(m, 'k-add', 'm-childhood');
    write(m, 'k-childhood', 'School reports said I was dreaming');
    back(m);
    tap(m, 'm-prepSheet');
    const paper = m.container.querySelector('.paper')!;
    expect(paper.textContent).toContain('Paid the same bill twice');
    expect(paper.textContent).toContain('School reports said I was dreaming');
    const copy = document.querySelector('body > .print-sheet')!.cloneNode(true) as HTMLElement;
    copy.querySelector('style')!.remove();
    expect(copy.textContent).toBe(paper.textContent);
    tap(m, 's-print');
    expect(globalThis.print).toHaveBeenCalledOnce();
    back(m);
    expect(document.querySelector('body > .print-sheet')).toBeNull();
  });
});

describe('Routines', () => {
  const routines = (m: Mounted) => domains(m).routines;
  /** The example's four, with Leaving the house open. */
  const house = async () => {
    const m = await mount(AT, 'example');
    tap(m, 't-tools', 'tl-routines');
    const row = [...m.container.querySelectorAll<HTMLElement>('.screen .rowbtn[id^="rt-"]')].find(
      (one) => nameOf(one).startsWith('Leaving the house'),
    )!;
    tap(m, row.id);
    return m;
  };

  it('lists each with its steps, and says only that one ran today', async () => {
    const m = await mount(AT, 'example');
    tap(m, 't-tools', 'tl-routines');
    const rows = [...m.container.querySelectorAll('.screen .rowbtn[id^="rt-"]')].map(nameOf);
    expect(rows).toEqual([
      'Morning, 6 steps. Ran today',
      'Leaving the house, 4 steps',
      'Evening wind-down, 5 steps',
      'Sunday reset, 7 steps',
    ]);
    // The day turns at the next touch after 04:00, not under somebody reading it.
    advance(m, 24 * 60);
    m.container.dispatchEvent(new Event('pointerdown'));
    expect(shown(m)).not.toContain('Ran today');
  });

  it('makes one, step by step, and keeps a step left typed when it is done', async () => {
    const m = await open('routines');
    tap(m, 'r-new', 'r-make');
    expect(document.activeElement?.id).toBe('k-routine-name');
    write(m, 'k-routine-name', 'End of the day');
    tap(m, 'r-make');
    write(m, 'k-step-title', 'Shut the laptop');
    tap(m, 'r-add');
    expect(document.activeElement?.id).toBe('k-step-title');
    write(m, 'k-step-title', 'Put it in the drawer');
    tap(m, 'r-changed');
    expect(title(m)).toBe('End of the day');
    expect(routines(m).routines[0]?.steps.map((step) => step.title)).toEqual([
      'Shut the laptop',
      'Put it in the drawer',
    ]);
    back(m);
    expect(shown(m)).toContain('2 steps');
  });

  it('can be started from one that is ready, which is then the person’s own to change', async () => {
    const m = await open('routines');
    const ready = idsOf(m, '[id^="st-"]');
    expect(ready).toHaveLength(3);
    tap(m, ready[0]!);
    const [made] = routines(m).routines;
    expect(title(m)).toBe(made!.title);
    expect(made!.steps.length).toBeGreaterThan(1);
    tap(m, 'r-change');
    tap(m, `x-${made!.steps[0]!.id}`);
    expect(routines(m).routines[0]!.steps).toHaveLength(made!.steps.length - 1);
    tap(m, 'r-changed');
    back(m);
    expect(idsOf(m, '[id^="st-"]')).toEqual([]);
    // The other two are where another is made.
    tap(m, 'r-new');
    expect(idsOf(m, '[id^="st-"]')).toHaveLength(2);
    expect(shown(m)).not.toContain(made!.title);
    tap(m, idsOf(m, '[id^="st-"]')[0]!);
    expect(routines(m).routines).toHaveLength(2);
    expect(title(m)).toBe(routines(m).routines[1]!.title);
    // Back is the list, not an empty form.
    back(m);
    expect(title(m)).toBe('Routines');
  });

  it('takes a ready one back in six seconds, and offers all three again', async () => {
    const m = await open('routines');
    const before = domains(m).routines;
    tap(m, 'st-up');
    press(m.container, /^Undo/);
    settle(m);
    expect(domains(m).routines).toEqual(before);
    expect(idsOf(m, '[id^="st-"]')).toHaveLength(3);
  });

  it('shows what can be done to a step only on the one being changed', async () => {
    const m = await house();
    tap(m, 'r-change');
    const open = () => idsOf(m, '.editrow:not([hidden]) .qremove');
    const [first, second] = routines(m).routines[1]!.steps;
    expect(open()).toEqual([]);
    $(m, `rn-${first!.id}`).focus();
    expect(open()).toEqual([`x-${first!.id}`]);
    $(m, `rn-${second!.id}`).focus();
    expect(open()).toEqual([`x-${second!.id}`]);
  });

  it('runs with the next step large, takes any step in any order, and finishes with the last', async () => {
    const m = await house();
    tap(m, 'r-start');
    const steps = idsOf(m, '[id^="rs-"]');
    expect(m.container.querySelector('.nowline')?.textContent).toContain('step 1 of 4');
    tap(m, steps[2]!);
    expect($(m, steps[2]!).getAttribute('aria-checked')).toBe('true');
    expect(document.activeElement?.id).toBe(steps[2]);
    expect(m.container.querySelector('.nowline')?.textContent).toContain('step 1 of 4');
    // A tick taken back.
    tap(m, steps[2]!);
    expect($(m, steps[2]!).getAttribute('aria-checked')).toBe('false');
    tap(m, 'r-done', 'r-done', 'r-done', 'r-done');
    expect(title(m)).toBe('That is all of it.');
    expect(shown(m)).toContain('Kept: Leaving the house, ran today.');
    expect(maybe(m, 'r-done')).toBeUndefined();
    expect(document.activeElement?.id).toBe('p-head');
    press(m.container, /^Undo/);
    expect(m.container.querySelector('.nowline')?.textContent).toContain('step 4 of 4');
    tap(m, 'r-done', 'k-redo');
    expect(m.container.querySelector('.nowline')?.textContent).toContain('step 1 of 4');
    expect(m.container.querySelectorAll('[aria-checked="true"]')).toHaveLength(0);
  });

  it('goes past a step, which is then listed as it was and named nowhere', async () => {
    const m = await house();
    tap(m, 'r-start');
    const now = () => m.container.querySelector('.rsteps [aria-current="step"]')?.textContent;
    const steps = [...m.container.querySelectorAll('.rsteps .s')].map((step) => step.textContent!);
    expect(now()).toContain(steps[0]);
    tap(m, 'r-skip');
    expect(document.activeElement?.id).toBe('r-skip');
    expect(now()).toContain(steps[1]);
    expect(m.container.textContent).not.toMatch(/skipped/i);
    press(m.container, `Undo: go back to ${steps[0]}`);
    expect(now()).toContain(steps[0]);
    tap(m, 'r-skip', 'r-done', 'r-done', 'r-skip');
    expect(title(m)).toBe('That is all of it.');
    expect(shown(m)).not.toMatch(new RegExp(`${steps[0]}|of 4|skip|not `, 'i'));
    outlastUndo();
    expect(m.container.textContent).not.toMatch(/skip/i);
  });

  it('keeps today’s ticks on its page until the day turns, with no word of the rest', async () => {
    let m = await house();
    tap(m, 'r-start', 'r-done', 'r-finish', 'k-home', 't-tools', 'tl-routines');
    const opened = () => tap(m, idsOf(m, '.screen .rowbtn[id^="rt-"]')[1]!);
    opened();
    const rows = () => [...m.container.querySelectorAll('.rsteps li')];
    expect(rows().map((row) => row.classList.contains('done'))).toEqual([
      true,
      false,
      false,
      false,
    ]);
    expect(rows()[0]!.textContent).toContain(', done');
    expect(rows()[1]!.textContent).not.toMatch(/done|not/);
    expect(shown(m)).not.toMatch(/\d\d:\d\d/);
    m = await reload(m, 24 * 60);
    tap(m, 't-tools', 'tl-routines');
    opened();
    expect(rows().some((row) => row.classList.contains('done'))).toBe(false);
    expect(shown(m)).not.toContain('Ran today');
  });

  it('has the bar at the foot on every page but its own, and its place there', async () => {
    const m = await house();
    tap(m, 'r-start', 'r-done');
    // The example has a task running, and that is timed: it has the bar.
    tap(m, 't-home');
    expect(maybe(m, 'b-clock')).toBeUndefined();
    tap(m, 'b-capsule');
    press(m.container, 'Pause');
    outlastUndo();
    back(m);
    const bar = $(m, 'b-clock');
    const second = routines(m).routines[1]!.steps[1]!.title;
    expect(bar.textContent).toBe(`Now${second}Step 2 of 4·Leaving the house`);
    expect(nameOf(bar)).toBe(`Now: ${second}. Step 2 of 4 of Leaving the house.`);
    expect(maybe(m, 'b-capsule')).toBeUndefined();
    tap(m, 'b-clock');
    expect(title(m)).toBe('Leaving the house');
    expect(maybe(m, 'b-clock')?.closest('[hidden]') ?? null).toBe(
      maybe(m, 'b-clock') ? expect.anything() : null,
    );
    // Over, the paused task has it back.
    tap(m, 'r-finish', 'k-home');
    expect(maybe(m, 'b-clock')).toBeUndefined();
    expect($(m, 'b-capsule')).toBeDefined();
  });

  it('keeps its place, and can be finished where it is with nothing said of the rest', async () => {
    let m = await house();
    tap(m, 'r-start', 'r-done');
    m = await reload(m, 60);
    tap(m, 't-tools', 'tl-routines');
    expect(shown(m)).toContain('Step 2 of 4');
    tap(m, idsOf(m, '.screen .rowbtn[id^="rt-"]')[1]!);
    expect(m.container.querySelector('.nowline')?.textContent).toContain('step 2 of 4');
    expect(nameOf($(m, 'r-finish'))).toBe('Stop here');
    tap(m, 'r-finish');
    expect(said(m)).toBe('Stopped: Leaving the house.');
    expect(title(m)).toBe('Stopped');
    expect(shown(m)).toContain('Kept: Leaving the house, ran today.');
    expect(shown(m)).not.toMatch(/skipped|left|of 4/);
  });

  it('stopped with nothing ticked is as it was before it was started', async () => {
    const m = await house();
    const before = routines(m);
    tap(m, 'r-start', 'r-finish');
    expect(title(m)).toBe('Leaving the house');
    expect(document.activeElement?.id).toBe('p-head');
    expect(shown(m)).not.toMatch(/ran today|kept|all of it/i);
    expect(nameOf($(m, 'r-start'))).toBe('Start');
    expect(routines(m)).toEqual(before);
    press(m.container, /^Undo/);
    expect(m.container.querySelector('.nowline')?.textContent).toContain('step 1 of 4');
    tap(m, 'r-finish');
    back(m);
    expect(shown(m)).toContain('Leaving the house, 4 steps');
    expect(shown(m).match(/Ran today/g)).toHaveLength(1);
  });

  it('goes on after 04:00 with the page still open, from the tap that turns the day', async () => {
    const m = await mount('2026-11-25T03:50:00', 'nothing');
    tap(m, 't-tools', 'tl-routines', 'st-down', 'r-start', 'r-done', 'r-done');
    advance(m, 12);
    const done = $(m, 'r-done');
    done.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    settle(m);
    expect($(m, 'r-done')).toBe(done);
    done.click();
    settle(m);
    expect(m.container.querySelector('.nowline')?.textContent).toContain('step 4 of 4');
    expect(routines(m).runs[0]?.ticked).toHaveLength(3);
    tap(m, 'r-done');
    expect(shown(m)).toContain('ran today');
  });

  it('is changed in place: its name, and a step’s words, minutes, order and place', async () => {
    const m = await house();
    tap(m, 'r-change');
    const [first, second] = routines(m).routines[1]!.steps;
    write(m, 'r-name', 'Going out');
    write(m, `rn-${first!.id}`, 'Shoes');
    write(m, `rm-${first!.id}`, '3');
    tap(m, `ru-${second!.id}`);
    expect(routines(m).routines[1]).toMatchObject({ title: 'Going out' });
    expect(routines(m).routines[1]!.steps[1]).toMatchObject({ title: 'Shoes', minutes: 3 });
    tap(m, `x-${first!.id}`);
    expect(routines(m).routines[1]!.steps).toHaveLength(3);
    press(m.container, /^Undo/);
    expect(routines(m).routines[1]!.steps[1]).toMatchObject({ title: 'Shoes' });
  });

  it('is deleted with its runs, back to the list, and six seconds bring it back', async () => {
    const m = await house();
    const before = routines(m);
    tap(m, 'r-change', 'r-delete');
    expect(routines(m).routines).toHaveLength(3);
    expect(title(m)).toBe('Routines');
    press(m.container, /^Undo/);
    expect(routines(m)).toEqual(before);
  });
});

describe('a tool’s “⋯”', () => {
  it('deletes what is in it only after a second question, and says which tool', async () => {
    const m = await open('plans');
    write(m, 'k-plan-cue', 'I wake');
    write(m, 'k-plan-action', 'I drink water');
    tap(m, 'k-add', 'b-more', 'l-delete');
    expect(m.container.textContent).toContain('Delete all If-then plans data?');
    expect(domains(m).plans).toHaveLength(1);
    tap(m, 'l-delete-yes');
    expect(domains(m).plans).toBeUndefined();
    expect(title(m)).toBe('If-then plans');
    expect(shown(m)).toContain('None yet.');
  });
});
