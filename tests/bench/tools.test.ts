// @vitest-environment jsdom
// The person chooses their tools (docs/decisions/ADR-057): the first open's
// question, Tools, Today's row of names, and Sleep.

import { afterEach, describe, expect, it } from 'vitest';
import type { AppDomains } from '../../src/app/state';
import { choices, goBack, mount, nameOf, press, settle, unmount, type Mounted } from './mount';

const AT = '2026-11-24T10:05:00';
afterEach(unmount);

const maybe = (m: Mounted, id: string) =>
  m.container.querySelector<HTMLElement>(`[id="${id}"]`) ?? undefined;
const tap = (m: Mounted, ...ids: string[]) => {
  for (const id of ids) {
    const node = maybe(m, id);
    if (!node) throw new Error(`no ${id}`);
    node.click();
    settle(m);
  }
};
const domains = (m: Mounted) => m.store.document().domains as AppDomains;
const shown = (m: Mounted) => m.container.querySelector('.screen')?.textContent ?? '';
const tabNames = (m: Mounted) =>
  [...m.container.querySelectorAll('.tabs .tab')].map((tab) => tab.textContent);
const write = (m: Mounted, id: string, value: string) => {
  const input = maybe(m, id) as HTMLInputElement;
  input.focus();
  input.value = value;
  for (const type of ['input', 'change']) input.dispatchEvent(new Event(type, { bubbles: true }));
  input.blur();
  settle(m);
};
/** Somebody new who picks these. */
const picking = async (...picks: string[]) => {
  const m = await mount(AT, 'nothing');
  tap(m, ...picks.map((id) => `ch-${id}`), 'ch-done');
  return m;
};

describe('the first open', () => {
  it('asks one question, with how sure we are under every tool, and nowhere else to go', async () => {
    const m = await mount(AT, 'nothing');
    expect(shown(m)).toContain('What would you like help with?');
    for (const word of ['Plausible.', 'Promising.', 'Established.', 'Nobody has yet looked']) {
      expect(shown(m)).toContain(word);
    }
    for (const part of ['.tabs', '.dock', '.drawer']) {
      expect(m.container.querySelector(part)?.hasAttribute('inert'), part).toBe(true);
    }
    expect(choices(m.container)).toBeLessThanOrEqual(5);
  });

  it('can be left for help, and comes back as it was', async () => {
    const m = await mount(AT, 'nothing');
    tap(m, 'ch-sleep', 'b-me', 'm-crisis');
    expect(shown(m)).toContain('If things are bad right now');
    goBack();
    // No tabs here, so Me has a way back of its own.
    tap(m, 'b-back');
    expect(maybe(m, 'ch-sleep')!.getAttribute('aria-pressed')).toBe('true');
  });

  it('says Skip until something is picked, and is not asked again', async () => {
    const m = await mount(AT, 'nothing');
    expect(maybe(m, 'ch-done')!.textContent).toBe('Skip');
    tap(m, 'ch-tasks');
    expect(maybe(m, 'ch-done')!.textContent).toBe('Done');
    tap(m, 'ch-tasks', 'ch-done');
    expect(shown(m)).toContain('Nothing here yet');
    expect(tabNames(m)).toEqual(['Today', 'Tools']);
    tap(m, 'b-open-tools', 'ch-sleep');
    goBack();
    expect(maybe(m, 'td-sleep')).toBeDefined();
  });

  it('leads to Medication’s own question when that was picked, and is not a yes to it', async () => {
    const m = await picking('sleep', 'medication');
    expect(shown(m)).toContain('Are you currently taking medication for ADHD?');
    expect(domains(m).bench.medicationOn).toBeUndefined();
    tap(m, 'l-yes');
    press(m.container, 'Today');
    expect(shown(m)).toBe('Tuesday 24 NovemberMeSleepMedication');
  });
});

describe('Today and the tabs', () => {
  it('without Tasks, are the person’s tools: no task, no Tasks tab, no capture', async () => {
    const m = await picking('sleep');
    expect(tabNames(m)).toEqual(['Today', 'Tools']);
    expect(maybe(m, 'b-capture')).toBeUndefined();
    expect(shown(m)).toBe('Tuesday 24 NovemberMeSleep');
  });

  it('with Tasks, have the names above what is running', async () => {
    const m = await mount(AT, 'example', (state) => ({
      ...state,
      bench: { ...state.bench, tools: ['tasks', 'sleep'] },
    }));
    expect(tabNames(m)).toEqual(['Today', 'Tasks', 'Tools']);
    expect(maybe(m, 'td-sleep')).toBeDefined();
    expect(maybe(m, 'b-lit')).toBeDefined();
  });

  it('say the same of a tool whether or not its day is filled in', async () => {
    const m = await picking('sleep');
    const before = maybe(m, 'td-sleep')!.outerHTML;
    tap(m, 'td-sleep');
    write(m, 'l-bed', '23:40');
    maybe(m, 'b-back')!.focus();
    tap(m, 'b-back');
    expect(maybe(m, 'td-sleep')!.outerHTML).toBe(before);
    expect(document.activeElement?.id).toBe('td-sleep');
  });

  it('put a running task away when Tasks is taken away, and bring its list back', async () => {
    const m = await mount(AT);
    const held = domains(m).tasks.length;
    tap(m, 't-tools', 'tl-choose', 'ch-tasks');
    expect(tabNames(m)).toEqual(['Today', 'Routines', 'Tools']);
    expect(m.container.querySelector('.capsule')).toBeNull();
    press(m.container, 'Today');
    expect(shown(m)).toContain('Nothing here yet');
    tap(m, 't-tools', 'tl-tasks', 'tl-add');
    expect(maybe(m, 't-tasks')?.getAttribute('aria-current')).toBe('page');
    expect(domains(m).tasks).toHaveLength(held);
  });
});

describe('Tools', () => {
  it('lists what was chosen, then the rest with how sure we are, then what is coming', async () => {
    const m = await picking('sleep');
    press(m.container, 'Tools');
    const [yours, more] = [...m.container.querySelectorAll('.tools ul')];
    const names = (list?: Element) =>
      [...(list?.querySelectorAll('.rt > span') ?? [])].map((node) => node.textContent);
    expect(names(yours)).toEqual(['Sleep', 'Add or remove tools']);
    expect(names(more)).toEqual(['Tasks', 'Routines', 'Medication']);
    expect(more?.textContent).toContain('Established. This is based on');
    expect(shown(m)).toContain('Mindfulness, Exercise');
    expect(shown(m)).not.toMatch(/\bTier [ABC]\b/);
  });

  it('says what a tool is before it is added, then opens it', async () => {
    const m = await picking();
    tap(m, 't-tools', 'tl-sleep');
    expect(shown(m)).toContain('Promising.');
    expect(shown(m)).toContain('Every tier here is a proposal.');
    tap(m, 'tl-add');
    expect(shown(m)).toContain('So far today');
    expect(nameOf(maybe(m, 'b-back')!)).toBe('Back to Tools');
    goBack();
    expect(nameOf(maybe(m, 'p-head')!)).toBe('Tools');
  });
});

describe('Sleep', () => {
  it('records a night, and shows it on its page and in its records', async () => {
    const m = await picking('sleep');
    tap(m, 'td-sleep');
    expect(nameOf(maybe(m, 'b-back')!)).toBe('Back to Today');
    expect(maybe(m, 'l-rest')!.hidden).toBe(true);
    write(m, 'l-bed', '23:40');
    write(m, 'l-wake', '07:00');
    expect((maybe(m, 'l-hours') as HTMLInputElement).value).toBe('7.25');
    tap(m, 'l-more', 'l-quality-latency');
    expect(maybe(m, 'l-latency')!.closest('[hidden]')).toBeNull();
    write(m, 'l-latency', '45');
    write(m, 'l-note', 'Too hot');
    press(m.container, 'Tools');
    tap(m, 'tl-sleep');
    expect(shown(m)).toContain('about 45 minutes to drop off');
    tap(m, 'm-sleepRecords');
    expect(shown(m)).toContain('Too hot');
    expect(domains(m).medication).toBeUndefined();
  });

  it('gives an answer six seconds to be taken back', async () => {
    const m = await picking('sleep');
    tap(m, 'td-sleep');
    write(m, 'l-bed', '23:40');
    press(m.container, /^Undo/);
    expect(domains(m).sleep?.days).toEqual({});
  });

  it('can be turned off with its nights kept, and deleted only after a second question', async () => {
    const m = await picking('sleep');
    tap(m, 'td-sleep');
    write(m, 'l-bed', '23:40');
    press(m.container, 'Tools');
    tap(m, 'tl-sleep', 'b-more', 'l-off');
    expect(nameOf(maybe(m, 'p-head')!)).toBe('Tools');
    expect(domains(m).sleep?.days).toHaveProperty('2026-11-24');
    press(m.container, /^Undo/);
    tap(m, 'tl-sleep', 'b-more', 'l-delete');
    expect(m.container.textContent).toContain('Delete all Sleep data?');
    tap(m, 'l-delete-yes');
    expect(domains(m).sleep).toBeUndefined();
    expect(shown(m)).toContain('Nothing to record yet');
  });
});
