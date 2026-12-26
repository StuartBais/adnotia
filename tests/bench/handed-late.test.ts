// @vitest-environment jsdom
// The screens a child is handed come in a file of their own (handed-load.ts). What happens
// when it is slow, or does not come: nothing is changed until it is here, and nothing the
// parent has done meanwhile is lost (ADR-063).

import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { FAMILY } from '../../src/app/family-words';
import { migrateApp, type AppDomains } from '../../src/app/state';
import { KEY, startBench, type Started } from '../../src/bench/boot';
import { loadKeys } from '../../src/bench/keys-load';
import { loadScenario } from '../../src/bench/scenario';
import { loadFamily } from '../../src/bench/screens/family-load';
import { loadLogs } from '../../src/bench/screens/logs-load';
import { running } from '../../src/domains/tasks';
import { createDocument, memoryStorageAdapter, type StorageAdapter } from '../../src/kernel/store';

/** Settled by the test: the file comes, or it does not. */
const file = vi.hoisted(() => ({
  waits: undefined as Promise<void> | undefined,
  comes: () => {},
  fails: () => {},
}));
vi.mock('../../src/bench/screens/handed-load', async () => {
  const real = await import('../../src/bench/screens/handed');
  return {
    loadHanded: async () => {
      await file.waits;
      return real;
    },
  };
});

const CODE = '135790';
const NOTE = 'Ring the school about Friday';
let clock: Date;
let started: Started;
let at: HTMLElement;
let adapter: StorageAdapter;

const maybe = (id: string) => at.querySelector<HTMLElement>(`[id="${id}"]`);
const press = (...ids: string[]) => {
  for (const id of ids) {
    const node = maybe(id);
    if (!node) throw new Error(`No ${id} on: ${at.textContent!.slice(0, 200)}`);
    node.click();
  }
};
const until = (id: string) => vi.waitFor(() => expect(maybe(id)).not.toBeNull(), { timeout: 5000 });
const type = (id: string, text: string) => {
  const field = maybe(id) as HTMLInputElement;
  field.value = text;
  field.dispatchEvent(new Event('input', { bubbles: true }));
};
const soon = (ms = 30) => new Promise((done) => setTimeout(done, ms));
const visible = (state: string) => {
  Object.defineProperty(document, 'visibilityState', { configurable: true, value: state });
  document.dispatchEvent(new Event('visibilitychange'));
};
/** What is stored, opened with the code. */
async function stored(): Promise<AppDomains> {
  const raw = (await adapter.read(KEY))!;
  const codec = await (await loadKeys()).openWith(CODE, raw);
  return ((await codec!.decode(raw)) as { domains: AppDomains }).domains;
}
const writtenDown = async (text: string) => {
  press('b-capture');
  type('c-field', text);
  press('c-save');
  // Longer than a save waits.
  await soon(650);
  return (await stored()).tasks.some((task) => task.title === text);
};

/** On Sam's page with a passcode and a task running, and the file still to come. */
beforeEach(async () => {
  clock = new Date('2026-11-24T16:10:00');
  file.waits = undefined;
  await Promise.all([loadKeys(), loadLogs(), loadFamily()]);
  adapter = memoryStorageAdapter();
  const document_ = createDocument({ now: clock });
  const domains = loadScenario(migrateApp(document_.domains, clock), 'example', clock);
  const bench = { ...domains.bench, settings: { ...domains.bench.settings, locks: 'leave' } };
  const Sam = { nickname: 'Sam', ageBand: '6-11', createdAt: clock.toISOString(), modules: {} };
  const family = { children: { c_1: Sam } };
  await adapter.write(
    KEY,
    JSON.stringify({ ...document_, domains: { ...domains, bench }, family }),
  );
  at = document.createElement('div');
  document.body.append(at);
  started = await startBench({ container: at, adapter, now: () => clock, iterations: 1000 });
  press('b-me', 'm-settings', 'k-passcode', 'k-set');
  type('ts-field', CODE);
  type('k-two', CODE);
  press('k-go');
  await until('k-lock');
  press('t-tools', 'tl-family', 'c-c_1');
  await soon();
  file.waits = new Promise<void>((come, fail) => {
    file.comes = come;
    file.fails = () => fail(new Error('offline'));
  });
  file.waits.catch(() => undefined);
});
afterEach(() => {
  started.destroy();
  at.remove();
});

it('changes nothing until the file is here, and shows that it is on its way', async () => {
  press('k-hand');
  await soon();
  expect(maybe('k-hand')!.getAttribute('aria-disabled')).toBe('true');
  expect(at.textContent).toContain(FAMILY.handPauses);
  // Pressed again, it is still the one press.
  press('k-hand');
  file.comes();
  await until('h-timer');
  expect(running((await stored()).tasks)).toBeUndefined();
});

it('says so where it does not come, with the task going on, and can be tried again', async () => {
  press('k-hand');
  await soon();
  file.fails();
  await until('k-hand-not');
  expect(maybe('k-hand-not')!.textContent).toBe(FAMILY.handNotLoaded);
  expect(maybe('k-hand')!.hasAttribute('aria-disabled')).toBe(false);
  await soon(650);
  expect(running((await stored()).tasks)).toBeDefined();
  file.waits = undefined;
  press('k-hand');
  await until('h-timer');
});

it.each(['comes', 'fails'] as const)(
  'is taken back by leaving the page, and keeps what was written there when it %s',
  async (how) => {
    press('k-hand');
    await soon();
    press('t-tools', 'tl-tasks');
    expect(await writtenDown(NOTE)).toBe(true);
    file[how]();
    await soon(650);
    expect(maybe('h-timer')).toBeNull();
    const { tasks } = await stored();
    expect(tasks.some((task) => task.title === NOTE)).toBe(true);
    expect(running(tasks)).toBeDefined();
    // Nothing is said about it on a page that has nothing to do with it, or later on Sam's.
    press('t-tools', 'tl-family', 'c-c_1');
    expect(maybe('k-hand-not')).toBeNull();
    expect(maybe('k-hand')!.hasAttribute('aria-disabled')).toBe(false);
  },
);

it.each(['comes', 'fails'] as const)(
  'writes nothing from the app that has locked since, when it %s',
  async (how) => {
    press('k-hand');
    await soon();
    visible('hidden');
    clock = new Date(clock.getTime() + 10_000);
    visible('visible');
    await until('k-passcode');
    type('k-passcode', CODE);
    press('k-unlock');
    await until('t-tools');
    file[how]();
    await soon(650);
    expect(maybe('h-timer')).toBeNull();
    press('t-tools', 'tl-tasks');
    expect(await writtenDown(NOTE)).toBe(true);
    expect(await writtenDown('A second thing')).toBe(true);
  },
);
