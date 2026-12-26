// @vitest-environment jsdom
// Writing things down, what was written down when today is empty, and the Focus
// timer's clock seen from Tasks (design/lantern/SPEC.md 5.1, 5.5, 5.7b and 5.8).

import { afterEach, describe, expect, it } from 'vitest';
import * as model from '../../src/domains/tasks';
import { migrateApp, writtenDown, type AppDomains, type Clock } from '../../src/app/state';
import { EMAIL } from '../../src/bench/example';
import { emptyDomains, type DomainsState } from '../../src/kernel/store';
import * as act from '../../src/app/actions';
import {
  advance,
  choices,
  goBack,
  hintOf,
  keyPress,
  mount,
  nameOf,
  outlastSheet,
  outlastUndo,
  press,
  pressTab,
  said,
  settle,
  stateOf,
  toDay,
  toTasks,
  type,
  unmount,
  visibleText,
  type Mounted,
} from './mount';

const AT = '2026-11-24T10:05:00';
const DAY = '2026-11-24';

afterEach(unmount);

const id = (m: Mounted, key: string) => m.container.querySelector<HTMLElement>(`[id="${key}"]`);
const titled = (state: AppDomains, title: string) =>
  state.tasks.find((task) => task.title === title)!;
const shown = (m: Mounted, selector: string) =>
  [...m.container.querySelectorAll(selector)].map((node) => node.textContent);
/** What `node` is described by, as it is read after its name. */
const describedBy = (m: Mounted, key: string) =>
  id(m, id(m, key)?.getAttribute('aria-describedby') ?? '')?.textContent;

const minutesBefore = (now: Date, minutes: number) =>
  new Date(now.getTime() - minutes * 60_000).toISOString();

/** Tasks of these titles, written one after another, with no date. */
const wroteBefore = (state: AppDomains, now: Date, ...titles: string[]): AppDomains => ({
  ...state,
  tasks: titles.reduce(
    (tasks, title, index) =>
      model.capture(tasks, title, new Date(now.getTime() - (titles.length - index) * 60_000)),
    [] as AppDomains['tasks'],
  ),
});
const withClock = (state: AppDomains, clock: Clock): AppDomains => ({
  ...state,
  bench: { ...state.bench, clock },
});
/** The Focus timer on making tea, eight of its ten minutes left. */
const tea = (now: Date): Clock => ({
  tool: 'timer',
  startedAt: minutesBefore(now, 2),
  minutes: 10,
  what: 'Make tea',
});

describe('the field words are written in (SPEC 5.5)', () => {
  const field = (m: Mounted) => id(m, 'c-field') as HTMLTextAreaElement;

  it('is one that grows with its words, over the page and from the plus alike', async () => {
    const m = await mount(AT);
    press(m.container, 'Write it down');
    expect(field(m).tagName).toBe('TEXTAREA');
    const grow = field(m).parentElement!;
    // Empty, it is as tall as its hint. The unseen copy of the words gives the height.
    expect(grow.dataset['text']).toBe("What's on your mind?");
    type(m, 'Ask the landlord about the boiler and whether the window can be done at once');
    expect(grow.dataset['text']).toBe(field(m).value);
  });

  it('turns pasted line breaks into spaces, with the caret where it was', async () => {
    const m = await mount(AT);
    press(m.container, 'Write it down');
    const node = field(m);
    node.value = 'Milk  \n\n  bread\neggs';
    const at = 'Milk  \n\n  bread'.length;
    node.setSelectionRange(at, at);
    node.dispatchEvent(new Event('input', { bubbles: true }));
    expect(node.value).toBe('Milk bread eggs');
    expect(node.selectionStart).toBe('Milk bread'.length);
    press(m.container, 'Save');
    expect(titled(stateOf(m), 'Milk bread eggs').when).toEqual({ kind: 'none' });
  });

  it('files it on Return, and on a keyboard that sends a line break in its place', async () => {
    const m = await mount(AT);
    for (const [title, event] of [
      ['Ring the dentist', new KeyboardEvent('keydown', { key: 'Enter', cancelable: true })],
      ['Post the form', new InputEvent('beforeinput', { inputType: 'insertLineBreak' })],
    ] as const) {
      press(m.container, 'Write it down');
      type(m, title).dispatchEvent(event);
      expect(titled(stateOf(m), title)).toBeDefined();
      outlastSheet();
      settle(m);
    }
  });

  it('keeps going from "My head is full" with its words kept over a reload’s worth of closing', async () => {
    const m = await mount(AT);
    press(m.container, 'Home');
    press(m.container, /^My head is full/);
    type(m, 'Ring the dentist');
    press(m.container, 'Save');
    type(m, 'Post the');
    // Back closes it, as Done does, and what was half written is kept.
    goBack();
    outlastSheet();
    settle(m);
    expect(id(m, 'c-field')).toBeNull();
    expect(titled(stateOf(m), 'Ring the dentist')).toBeDefined();
    expect(stateOf(m).bench.drafts.capture).toEqual({ text: 'Post the', to: 'inbox' });
    expect(document.activeElement?.id).toBe('n-full');
  });
});

describe('what was written down, when today is empty (SPEC 5.7b)', () => {
  /** One to Five, written the evening before. Two was started then, and Three had a day. */
  const yesterdays = (now: Date): AppDomains => {
    const evening = new Date('2026-11-23T20:00:00');
    const empty = migrateApp(emptyDomains(), now);
    const state = wroteBefore(empty, evening, 'One', 'Two', 'Three', 'Four', 'Five');
    const sessions = [{ start: '2026-11-23T19:00:00.000Z', stop: '2026-11-23T19:05:00.000Z' }];
    return {
      ...state,
      tasks: state.tasks.map((task) => (task.title === 'Two' ? { ...task, sessions } : task)),
      bench: { ...state.bench, dated: [titled(state, 'Three').id] },
    };
  };
  const titles = (state: AppDomains, now: Date) =>
    writtenDown(state, now).map((task) => task.title);

  it('has what was planned or started on an earlier day first, then the newest', () => {
    const now = new Date(AT);
    const state = yesterdays(now);
    expect(titles(state, now)).toEqual(['Three', 'Two', 'Five', 'Four', 'One']);
    // Started today is today's own business and moves nothing.
    const today = {
      ...state,
      tasks: state.tasks.map((task) =>
        task.title === 'One'
          ? { ...task, sessions: [{ start: minutesBefore(now, 9), stop: minutesBefore(now, 5) }] }
          : task,
      ),
    };
    expect(titles(today, now)[2]).toBe('Five');
  });

  it('has what was written today over all of those, the newest first, until 04:00', () => {
    const now = new Date(AT);
    const state = yesterdays(now);
    const add = (tasks: AppDomains['tasks'], title: string, at: string) =>
      model.capture(tasks, title, new Date(at));
    const tasks = add(add(state.tasks, 'Bins', '2026-11-24T04:00:00'), 'Ring Sam', AT);
    const later = { ...state, tasks };
    const rest = ['Three', 'Two', 'Five', 'Four', 'One'];
    expect(titles(later, now)).toEqual(['Ring Sam', 'Bins', ...rest]);
    expect(titles(later, new Date('2026-11-25T03:59:00'))).toEqual(['Ring Sam', 'Bins', ...rest]);
    // The day after, they are where anything else with no date is.
    const after = ['Three', 'Two', 'Ring Sam', 'Bins', 'Five', 'Four', 'One'];
    expect(titles(later, new Date('2026-11-25T04:00:00'))).toEqual(after);
  });

  it('shows what "My head is full" has just taken, whatever was planned before', async () => {
    const m = await mount(AT, 'empty', (_state, now) => {
      const state = yesterdays(now);
      return { ...state, bench: { ...state.bench, dated: state.tasks.map((task) => task.id) } };
    });
    press(m.container, 'Home');
    press(m.container, /^My head is full/);
    type(m, 'Bins');
    press(m.container, 'Save');
    press(m.container, 'Done');
    outlastSheet();
    settle(m);
    toDay(m.container);
    expect(shown(m, '.rrow .rt')).toEqual(['Bins', 'Five', 'Four']);
    // And from the plus, on the page itself.
    press(m.container, 'Write it down');
    type(m, 'Ring Sam');
    press(m.container, 'Save');
    outlastSheet();
    settle(m);
    expect(shown(m, '.rrow .rt')).toEqual(['Ring Sam', 'Bins', 'Five']);
  });

  it('reads what somebody already has, and drops a mark that is not one', () => {
    const now = new Date(AT);
    const state = wroteBefore(migrateApp(emptyDomains(), now), now, 'One');
    const { dated: _none, ...bench } = state.bench;
    const old = JSON.parse(JSON.stringify({ ...state, bench })) as DomainsState;
    expect(migrateApp(old, now).bench.dated).toBeUndefined();
    const odd = (dated: unknown) =>
      migrateApp({ ...old, bench: { ...bench, dated } } as unknown as DomainsState, now).bench
        .dated;
    expect(odd('One')).toBeUndefined();
    expect(odd(['a', 3, null])).toEqual(['a']);
  });

  it('is one tap from today, once: a repeat tap does not take the row that moved up', async () => {
    const m = await mount(AT, 'empty', (state, now) =>
      wroteBefore(state, now, 'One', 'Two', 'Three', 'Four'),
    );
    toTasks(m.container);
    pressTab(m.container, 'No date');
    expect(shown(m, '.rrow .rt')).toEqual(['Four', 'Three', 'Two', 'One']);
    id(m, `d-${titled(stateOf(m), 'Three').id}`)!.focus();
    press(m.container, 'Today: Three');
    // The next row's button is where the finger is, and has the keyboard's place too.
    expect(nameOf(document.activeElement!)).toBe('Today: Two');
    (document.activeElement as HTMLElement).click();
    expect(stateOf(m).tasks.filter((task) => task.when.kind === 'anytime')).toHaveLength(1);
    settle(m);
    press(m.container, 'Today: Two');
    expect(shown(m, '.rrow .rt')).toEqual(['Four', 'One']);
    expect(said(m)).toBe("On today's list: Two");
    press(m.container, "Undo: remove Two from today's list");
    expect(titled(stateOf(m), 'Two').when).toEqual({ kind: 'none' });
    expect(titled(stateOf(m), 'Three').when).toEqual({ kind: 'anytime', date: DAY });
    // Only what has no date has the button.
    pressTab(m.container, 'Today');
    expect(m.container.querySelector('.rrow .today')).toBeNull();
  });
});

describe('what is ticked on What you wrote down', () => {
  /** Tasks with nothing for today, which opens on what is written down. */
  const opened = async () => {
    const m = await mount(AT, 'empty', (state, now) =>
      wroteBefore(state, now, 'One', 'Two', 'Three'),
    );
    toDay(m.container);
    settle(m);
    expect(titles(m)).toEqual(['Three', 'Two', 'One']);
    return m;
  };
  const titles = (m: Mounted) => shown(m, '.screen .rrow .rt');
  /** The ring of the row that stands first, or its disc once it is ticked. */
  const first = (m: Mounted) =>
    [...m.container.querySelectorAll<HTMLElement>('.screen .rrow:first-of-type button')].find(
      (node) => /done: /.test(nameOf(node)),
    )!;
  const doneNow = (m: Mounted) =>
    stateOf(m)
      .tasks.filter((task) => task.doneAt)
      .map((task) => task.title);

  it('stays where it was, so a second tap there unticks it and marks no other done', async () => {
    const m = await opened();
    first(m).click();
    expect(doneNow(m)).toEqual(['Three']);
    expect(titles(m)).toEqual(['Three', 'Two', 'One']);
    first(m).click();
    expect(doneNow(m)).toEqual([]);
    expect(titles(m)).toEqual(['Three', 'Two', 'One']);
  });

  it('is still there once the notice has gone, and leaves with the page', async () => {
    const m = await opened();
    first(m).click();
    settle(m);
    outlastUndo();
    expect(titles(m)).toEqual(['Three', 'Two', 'One']);
    expect(nameOf(first(m))).toBe('Undo done: Three');
    id(m, 't-home')!.click();
    settle(m);
    toDay(m.container);
    expect(titles(m)).toEqual(['Two', 'One']);
  });
});

describe('Tasks while the Focus timer or a practice runs (SPEC 5.1)', () => {
  /** "Order printer ink" is today's only task, and has been started by nobody. */
  const withInk = (state: AppDomains, now: Date): AppDomains => {
    const wrote = wroteBefore(state, now, 'Order printer ink');
    return {
      ...wrote,
      tasks: model.schedule(wrote.tasks, wrote.tasks[0]!.id, { kind: 'anytime', date: DAY }),
    };
  };

  it('says what runs, and what Start does to it before it is tapped', async () => {
    const m = await mount(AT, 'empty', (state, now) => withClock(withInk(state, now), tea(now)));
    const line = id(m, 'b-clockline')!;
    expect(visibleText(m.container)).toMatch(/Now ?Make tea ?· ?8 min left/);
    expect(visibleText(m.container)).not.toContain('Nothing running');
    expect(nameOf(line)).toBe('Now: Make tea. 8 minutes left, ends 10:13.');
    expect(visibleText(m.container)).toContain('Starting this stops the timer on Make tea.');
    expect(describedBy(m, 'b-start')).toBe('Starting this stops the timer on Make tea.');
    expect(choices(m.container)).toBeLessThanOrEqual(5);
    advance(m, 1);
    expect(visibleText(m.container)).toMatch(/Now ?Make tea ?· ?7 min left/);
    // The line opens it, as its pill does on every other page.
    id(m, 'b-clockline')!.click();
    settle(m);
    expect(m.container.querySelector('.screen h1')?.textContent).toBe('Focus timer');
  });

  it('stops it on Start, writing down what it came to, and Undo runs it on', async () => {
    const m = await mount(AT, 'empty', (state, now) => withClock(withInk(state, now), tea(now)));
    const clock = stateOf(m).bench.clock;
    press(m.container, 'Start');
    expect(stateOf(m).bench.clock).toBeUndefined();
    expect(stateOf(m).timer?.days?.[DAY]?.['stretches']).toHaveLength(1);
    expect(m.container.querySelector('.lit-block')).not.toBeNull();
    expect(id(m, 'b-clockline')).toBeNull();
    press(m.container, 'Undo start: Order printer ink');
    expect(stateOf(m).bench.clock).toEqual(clock);
    expect(stateOf(m).timer?.days?.[DAY]?.['stretches'] ?? []).toEqual([]);
    expect(model.running(stateOf(m).tasks)).toBeUndefined();
    expect(visibleText(m.container)).toMatch(/Now ?Make tea ?· ?8 min left/);
  });

  it('names what it would end, and says nothing once the time is up', async () => {
    for (const [clock, words] of [
      [{ tool: 'timer', minutes: 10 }, 'Starting this stops the Focus timer.'],
      [{ tool: 'timer', minutes: 5, rest: true }, 'Starting this ends the break.'],
      [
        { tool: 'mindfulness', minutes: 3, practice: 'three-minutes' },
        'Starting this ends the practice.',
      ],
    ] as const) {
      const m = await mount(AT, 'empty', (state, now) =>
        withClock(withInk(state, now), { ...clock, startedAt: minutesBefore(now, 1) }),
      );
      expect(describedBy(m, 'b-start')).toBe(words);
      advance(m, 10);
      expect(describedBy(m, 'b-start')).toBeUndefined();
      expect(visibleText(m.container)).not.toContain('Starting this');
      unmount();
    }
  });

  it('says it on a task’s own page as well, under Start this instead', async () => {
    const m = await mount(AT, 'empty', (state, now) => withClock(withInk(state, now), tea(now)));
    press(m.container, /^First on today's list: Order printer ink/);
    expect(visibleText(m.container)).toContain('Starting this stops the timer on Make tea.');
    const start = [...m.container.querySelectorAll<HTMLElement>('.screen button')].find(
      (node) => node.getAttribute('aria-describedby') === 'p-instead',
    )!;
    expect(start.textContent).toContain('Start');
    start.click();
    expect(stateOf(m).bench.clock).toBeUndefined();
    expect(model.running(stateOf(m).tasks)?.title).toBe('Order printer ink');
  });

  it('is over a paused task too, where Resume is what would stop it', async () => {
    const m = await mount(AT, 'example', (state, now) =>
      withClock(
        { ...state, tasks: act.pause(state, titled(state, EMAIL).id, now).state.tasks },
        tea(now),
      ),
    );
    expect(visibleText(m.container)).toMatch(/Now ?Make tea ?· ?8 min left/);
    expect(visibleText(m.container)).toContain('Paused');
    expect(describedBy(m, 'b-pause')).toBe('Resuming this stops the timer on Make tea.');
    expect(choices(m.container)).toBeLessThanOrEqual(5);
    press(m.container, 'Resume');
    expect(stateOf(m).bench.clock).toBeUndefined();
    expect(visibleText(m.container)).not.toContain('Make tea');
  });
});

describe('the running task, from its own page (SPEC 5.8)', () => {
  const ownPage = async (change?: (state: AppDomains, now: Date) => AppDomains) => {
    const m = await mount(AT, 'example', change);
    toTasks(m.container);
    pressTab(m.container, 'Today');
    press(m.container, `Now: ${EMAIL}`);
    settle(m);
    return m;
  };

  it('is paused, resumed and moved to its next step there, without leaving the page', async () => {
    const m = await ownPage();
    keyPress(m.container, 'Pause');
    expect(model.running(stateOf(m).tasks)).toBeUndefined();
    expect(nameOf(document.activeElement!)).toBe('Resume');
    expect(m.container.querySelector('.screen h1')?.textContent).toBe(EMAIL);
    settle(m);
    press(m.container, 'Resume');
    expect(model.running(stateOf(m).tasks)?.title).toBe(EMAIL);
    settle(m);
    press(m.container, 'Step done: Write the question');
    expect(id(m, 'b-stepdone') && nameOf(id(m, 'b-stepdone')!)).toBe('Done: Read it once and send');
    expect(m.container.querySelector('.screen h1')?.textContent).toBe(EMAIL);
    expect(document.activeElement).not.toBe(document.body);
    expect(choices(m.container)).toBeLessThanOrEqual(5);
  });

  it('says the task is done with its last step, by the task’s own name, and Undo opens both', async () => {
    const m = await ownPage();
    press(m.container, 'Step done: Write the question');
    settle(m);
    press(m.container, 'Done: Read it once and send');
    expect(said(m)).toBe(`Done: ${EMAIL}`);
    expect(titled(stateOf(m), EMAIL).doneAt).toBeDefined();
    expect(m.container.querySelector('.handle .h-l1')?.textContent).toBe('Done');
    expect(m.container.querySelector('.handle .h-l2')?.textContent).toBe(EMAIL);
    press(m.container, `Undo done: ${EMAIL}`);
    expect(titled(stateOf(m), EMAIL).doneAt).toBeUndefined();
    expect(titled(stateOf(m), 'Read it once and send').doneAt).toBeUndefined();
    expect(titled(stateOf(m), 'Write the question').doneAt).toBeDefined();
    expect(model.running(stateOf(m).tasks)?.title).toBe(EMAIL);
  });

  it('has no bar where there is no estimate, and one as soon as there is', async () => {
    const m = await ownPage((state) => ({
      ...state,
      tasks: model.setEstimate(state.tasks, titled(state, EMAIL).id, undefined),
    }));
    expect(m.container.querySelector('.screen .bar')).toBeNull();
    expect(visibleText(m.container)).toContain('7 min so far');
    expect(hintOf(id(m, 'b-focus')!)).toBe('Opens full screen.');
    press(m.container, 'Full screen');
    press(m.container, 'Add 5 minutes');
    press(m.container, 'Back to Tasks');
    settle(m);
    expect(m.container.querySelector('.screen .bar')).not.toBeNull();
  });
});

describe('Tasks off Home, and back (ADR-058)', () => {
  it('leaves a running task running, with its bar over Home, and Undo puts Tasks back', async () => {
    const m = await mount(AT);
    const before = stateOf(m);
    toTasks(m.container);
    press(m.container, 'More');
    press(m.container, 'Take it off Home');
    outlastSheet();
    settle(m);
    expect(stateOf(m).bench.tools).not.toContain('tasks');
    expect(stateOf(m).tasks).toEqual(before.tasks);
    expect(stateOf(m).bench.setAside).toBeUndefined();
    press(m.container, /^Undo/);
    expect(stateOf(m).bench.tools).toEqual(before.bench.tools);
    expect(stateOf(m).tasks).toEqual(before.tasks);

    press(m.container, 'More');
    press(m.container, 'Take it off Home');
    outlastSheet();
    press(m.container, 'Home');
    settle(m);
    expect(id(m, 'tl-tasks')).toBeNull();
    // What is running is about now, not about what is on Home (ADR-058).
    press(m.container, /^Now: .*Write the school email/);
    settle(m);
    expect(m.container.dataset['focus']).toBe('open');
    expect(stateOf(m).bench.tools).not.toContain('tasks');
  });

  it('leaves it running when it is taken off under What is on Home as well', async () => {
    const m = await mount(AT);
    const { tasks } = stateOf(m);
    press(m.container, 'Home');
    press(m.container, 'Choose your tools');
    id(m, 'ch-tasks')!.click();
    expect(stateOf(m).bench.tools).not.toContain('tasks');
    expect(stateOf(m).tasks).toEqual(tasks);
  });
});
