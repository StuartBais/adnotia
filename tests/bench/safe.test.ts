import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { exportBackup } from '../../src/kernel/backup';
import { BACK, DATA, FIRST, PASS } from '../../src/app/keep-words';
import { LOCK } from '../../src/app/lock-words';
import { HOME, KEEP } from '../../src/app/strings';
import { migrateApp, type AppDomains } from '../../src/app/state';
import { KEY, startBench, type Started } from '../../src/bench/boot';
import { loadKeys } from '../../src/bench/keys-load';
import { loadLogs } from '../../src/bench/screens/logs-load';
import { loadScenario } from '../../src/bench/scenario';
import { CHANGED } from '../../src/bench/words';
import {
  createDocument,
  memoryStorageAdapter,
  type AdnotiaDocument,
  type StorageAdapter,
} from '../../src/kernel/store';

// The passcode, the lock and the backups (ADR-060), through the app as it starts: what
// is stored, what opens it, and what is left when something goes wrong. The rounds a
// passcode is put through are few here, and nothing else is.

const ITERATIONS = 1000;
const CODE = '135790';
const PHRASE = 'violet ladder quiet harbour';

interface Tab {
  container: HTMLElement;
  started: Started;
}
let tabs: Tab[] = [];
let clock: Date;

beforeEach(async () => {
  clock = new Date('2026-11-24T10:05:00');
  await Promise.all([loadKeys(), loadLogs()]);
});
afterEach(() => {
  for (const { started, container } of tabs) {
    started.destroy();
    container.remove();
  }
  tabs = [];
  Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'visible' });
  vi.restoreAllMocks();
});

async function open(adapter: StorageAdapter): Promise<HTMLElement> {
  const container = document.createElement('div');
  document.body.append(container);
  const started = await startBench({
    container,
    adapter,
    now: () => clock,
    confirm: () => true,
    iterations: ITERATIONS,
  });
  tabs.push({ container, started });
  return container;
}

function closeAll(): void {
  for (const { started, container } of tabs) {
    started.destroy();
    container.remove();
  }
  tabs = [];
}

/** The board's day, held as this app stores it. */
async function holding(
  edit: (document: AdnotiaDocument) => AdnotiaDocument = (document) => document,
): Promise<StorageAdapter> {
  const adapter = memoryStorageAdapter();
  const document = createDocument({ now: clock });
  const domains = loadScenario(migrateApp(document.domains, clock), 'example', clock);
  await adapter.write(KEY, JSON.stringify(edit({ ...document, domains })));
  return adapter;
}

const titleOf = (at: HTMLElement) => at.querySelector('h1')?.textContent;
const find = <T extends HTMLElement = HTMLElement>(at: HTMLElement, id: string): T => {
  const found = at.querySelector<T>(`#${id}`);
  if (!found) throw new Error(`No #${id} on "${titleOf(at)}"`);
  return found;
};
const press = (at: HTMLElement, id: string) => find(at, id).click();
const until = (at: HTMLElement, title: string) =>
  vi.waitFor(() => expect(titleOf(at)).toBe(title), { timeout: 5000 });
const type = (at: HTMLElement, id: string, text: string) => {
  const field = find<HTMLInputElement>(at, id);
  field.value = text;
  field.dispatchEvent(new Event('input', { bubbles: true }));
};
const stored = async (adapter: StorageAdapter) => (await adapter.read(KEY)) ?? '';
const plainly = async (adapter: StorageAdapter) =>
  JSON.parse(await stored(adapter)) as AdnotiaDocument;

function to(at: HTMLElement, page: 'passcode' | 'backups' | 'data'): void {
  press(at, 'b-me');
  press(at, 'm-settings');
  press(at, `k-${page}`);
}
/** Something kept: the change is on the page, the sheet gone. */
const gone = (at: HTMLElement) =>
  vi.waitFor(() => expect(at.querySelector('#k-go')).toBeNull(), { timeout: 5000 });
const told = (at: HTMLElement, text: string) =>
  vi.waitFor(
    () => {
      expect(find(at, 'k-said').textContent).toBe(text);
      // The same line can be there from the last time, with the button not ready yet.
      expect(at.querySelector('#k-go[aria-disabled], #k-unlock[aria-disabled]')).toBeNull();
    },
    { timeout: 5000 },
  );

async function setCode(at: HTMLElement, code = CODE): Promise<void> {
  to(at, 'passcode');
  press(at, 'k-set');
  type(at, 'ts-field', code);
  type(at, 'k-two', code);
  press(at, 'k-go');
  await vi.waitFor(() => find(at, 'k-lock'), { timeout: 5000 });
}
async function unlock(at: HTMLElement, code = CODE): Promise<void> {
  type(at, 'k-passcode', code);
  press(at, 'k-unlock');
  await vi.waitFor(() => expect(at.querySelector('#k-unlock')).toBeNull(), { timeout: 5000 });
}

function show(state: 'hidden' | 'visible'): void {
  Object.defineProperty(document, 'visibilityState', { configurable: true, value: state });
  document.dispatchEvent(new Event('visibilitychange'));
}
/** The app is left for so many minutes and come back to. */
async function away(minutes: number): Promise<void> {
  show('hidden');
  await new Promise((resolve) => setTimeout(resolve, 0));
  clock = new Date(clock.getTime() + minutes * 60_000);
  show('visible');
}

/** What another tab with the same passcode would write. */
async function elsewhere(
  adapter: StorageAdapter,
  edit: (document: AdnotiaDocument) => void,
): Promise<void> {
  const raw = await stored(adapter);
  const codec = (await (await loadKeys()).openWith(CODE, raw))!;
  const theirs = (await codec.decode(raw)) as AdnotiaDocument;
  edit(theirs);
  await adapter.write(KEY, await codec.encode(theirs));
}
const saveOnly = (document: AdnotiaDocument): void => {
  document.kernel.lastBackup = '2026-11-20';
};
/** Whatever is on its way arrives. */
const aWhile = () => new Promise((resolve) => setTimeout(resolve, 250));

describe('a passcode', () => {
  it('encrypts what is stored, and nothing opens without it', async () => {
    const adapter = await holding();
    const app = await open(adapter);
    expect(await stored(adapter)).toContain('school');
    await setCode(app);
    expect(app.textContent).toContain(PASS.isOn);
    const sealed = await stored(adapter);
    expect(JSON.parse(sealed)).toMatchObject({ enc: 1, v: 2, iter: ITERATIONS });
    expect(sealed).not.toContain('school');

    // A reload has not the key.
    closeAll();
    const again = await open(adapter);
    expect(titleOf(again)).toBe(LOCK.title);
    expect(again.textContent).not.toContain('school');
    type(again, 'k-passcode', '999999');
    press(again, 'k-unlock');
    await told(again, LOCK.wrong);
    expect(find<HTMLInputElement>(again, 'k-passcode').value).toBe('');
    expect(document.activeElement?.id).toBe('k-passcode');
    expect(await stored(adapter)).toBe(sealed);

    await unlock(again);
    // Where the person was, with everything there.
    expect(titleOf(again)).toBe(KEEP.passcode);
    expect(again.textContent).toContain(PASS.isOn);
  });

  it('is asked for twice, by digits, and says which was wrong', async () => {
    const adapter = await holding();
    const app = await open(adapter);
    to(app, 'passcode');
    press(app, 'k-set');
    const before = await stored(adapter);
    for (const [one, two, said] of [
      ['12345', '12345', PASS.notDigits],
      ['abcdefg', 'abcdefg', PASS.notDigits],
      ['123456', '123457', PASS.notSame],
    ] as const) {
      type(app, 'ts-field', one);
      type(app, 'k-two', two);
      press(app, 'k-go');
      await told(app, said);
      // What was typed is still there to be put right.
      expect(find<HTMLInputElement>(app, 'ts-field').value).toBe(one);
    }
    expect(await stored(adapter)).toBe(before);
  });

  it('is changed and removed only by somebody who knows it', async () => {
    const adapter = await holding();
    const app = await open(adapter);
    await setCode(app);
    const sealed = await stored(adapter);

    press(app, 'k-change');
    type(app, 'ts-field', '000000');
    type(app, 'k-two', '246802');
    type(app, 'k-three', '246802');
    press(app, 'k-go');
    await told(app, PASS.wrong);
    expect(await stored(adapter)).toBe(sealed);
    type(app, 'ts-field', CODE);
    type(app, 'k-three', '246801');
    press(app, 'k-go');
    await told(app, PASS.notTwice);
    type(app, 'k-three', '246802');
    press(app, 'k-go');
    await gone(app);
    expect(app.textContent).toContain(PASS.wasChanged);
    expect(await stored(adapter)).not.toBe(sealed);

    closeAll();
    const again = await open(adapter);
    type(again, 'k-passcode', CODE);
    press(again, 'k-unlock');
    await told(again, LOCK.wrong);
    await unlock(again, '246802');

    press(again, 'k-remove');
    type(again, 'ts-field', CODE);
    press(again, 'k-go');
    await told(again, PASS.wrong);
    expect(JSON.parse(await stored(adapter))).toMatchObject({ enc: 1 });
    type(again, 'ts-field', '246802');
    press(again, 'k-go');
    await gone(again);
    expect((await plainly(adapter)).domains.tasks.length).toBeGreaterThan(0);
    expect((await plainly(adapter)).kernel.settings.passcodeEnabled).toBe(false);
    closeAll();
    expect(titleOf(await open(adapter))).toBe(KEEP.passcode);
  });

  it('that could not be saved changes nothing, and says so', async () => {
    const adapter = await holding();
    let full = false;
    const app = await open({
      ...adapter,
      write: async (key, value) => {
        if (full) throw new DOMException('full', 'QuotaExceededError');
        await adapter.write(key, value);
      },
    });
    to(app, 'passcode');
    press(app, 'k-set');
    const before = await stored(adapter);
    full = true;
    type(app, 'ts-field', CODE);
    type(app, 'k-two', CODE);
    press(app, 'k-go');
    await told(app, PASS.notSet);
    expect(await stored(adapter)).toBe(before);
    // And with room again, the same tap does it.
    full = false;
    press(app, 'k-go');
    await vi.waitFor(() => find(app, 'k-lock'), { timeout: 5000 });
    expect(JSON.parse(await stored(adapter))).toMatchObject({ enc: 1 });
  });

  it('is in its field and nowhere else, and the field is emptied as the app is left', async () => {
    const adapter = await holding();
    const app = await open(adapter);
    to(app, 'passcode');
    press(app, 'k-set');
    const field = find<HTMLInputElement>(app, 'ts-field');
    expect(field.type).toBe('password');
    expect(field.autocomplete).toBe('new-password');
    expect(document.activeElement).toBe(field);
    type(app, 'ts-field', CODE);
    await away(1);
    expect(field.value).toBe('');
    expect(await stored(adapter)).not.toContain(CODE);
    type(app, 'ts-field', CODE);
    press(app, 'ts-close');
    expect(field.value).toBe('');
  });
});

describe('locking', () => {
  it('locks after five minutes away and not before, and again only while it is on', async () => {
    const adapter = await holding();
    const app = await open(adapter);
    await away(60);
    expect(app.querySelector('#k-unlock')).toBeNull();
    await setCode(app);
    await away(4);
    expect(app.querySelector('#k-unlock')).toBeNull();
    await away(5);
    // Before anything else could be drawn, there is nothing to read.
    expect(app.textContent).not.toContain('school');
    await until(app, LOCK.title);
    await unlock(app);
    expect(titleOf(app)).toBe(KEEP.passcode);
  });

  it('locks each time, or only when asked, where that was chosen', async () => {
    const adapter = await holding();
    const app = await open(adapter);
    await setCode(app);
    press(app, 'k-locks');
    press(app, 'k-asked');
    await away(9);
    expect(app.querySelector('#k-unlock')).toBeNull();
    press(app, 'k-leave');
    await away(0);
    await until(app, LOCK.title);
    await unlock(app);
    // The choice is kept with everything else.
    expect(find(app, 'k-leave').getAttribute('aria-checked')).toBe('true');
    press(app, 'b-back');
    press(app, 'k-lock');
    await until(app, LOCK.title);
  });

  it('locks after being left while it was being unlocked, whenever that finishes', async () => {
    for (const finished of [false, true]) {
      const adapter = await holding();
      await setCode(await open(adapter));
      closeAll();
      const app = await open(adapter);
      type(app, 'k-passcode', CODE);
      press(app, 'k-unlock');
      show('hidden');
      if (finished) await aWhile();
      clock = new Date(clock.getTime() + 600 * 60_000);
      show('visible');
      await aWhile();
      expect(titleOf(app), String(finished)).toBe(LOCK.title);
      // And it opens the next time, with nobody going anywhere.
      await unlock(app);
      expect(app.textContent).toContain(HOME.question);
      closeAll();
    }
  });

  it('locks after being left on the screen that says another tab changed it', async () => {
    const adapter = await holding();
    const app = await open(adapter);
    await setCode(app);
    press(app, 'k-locks');
    await elsewhere(adapter, saveOnly);
    press(app, 'k-asked');
    press(app, 'k-away');
    window.dispatchEvent(new Event('pagehide'));
    await until(app, CHANGED.title);
    await away(600);
    [...app.querySelectorAll('button')].find((b) => b.textContent === CHANGED.again)!.click();
    await until(app, LOCK.title);
  });

  it('does not take choosing a file for leaving, and does the next time', async () => {
    const adapter = await holding();
    const app = await open(adapter);
    await setCode(app);
    press(app, 'k-locks');
    press(app, 'k-leave');
    to(app, 'backups');
    press(app, 'k-restore');
    await away(1);
    expect(titleOf(app)).toBe(KEEP.backups);
    await away(0);
    await until(app, LOCK.title);
    await unlock(app);
    // Left at the picker for long enough, it is leaving.
    press(app, 'k-restore');
    await away(6);
    await until(app, LOCK.title);
  });

  it('takes the next time for leaving where the picker never hid the page', async () => {
    const adapter = await holding();
    const app = await open(adapter);
    await setCode(app);
    press(app, 'k-locks');
    press(app, 'k-leave');
    for (const answer of ['cancel', 'change']) {
      to(app, 'backups');
      press(app, 'k-restore');
      app.querySelector('.screen .keepfile')!.dispatchEvent(new Event(answer));
      await away(0);
      await until(app, LOCK.title);
      await unlock(app);
    }
  });

  it('saves what was just done before it locks', async () => {
    const adapter = await holding();
    const app = await open(adapter);
    await setCode(app);
    press(app, 'k-locks');
    press(app, 'k-leave');
    press(app, 'b-back');
    press(app, 'k-lock');
    await until(app, LOCK.title);
    await unlock(app);
    press(app, 'k-locks');
    expect(find(app, 'k-leave').getAttribute('aria-checked')).toBe('true');
  });

  it('stays open where what is here cannot be saved, and says why', async () => {
    const adapter = await holding();
    let full = false;
    const app = await open({
      ...adapter,
      write: async (key, value) => {
        if (full) throw new DOMException('full', 'QuotaExceededError');
        await adapter.write(key, value);
      },
    });
    await setCode(app);
    full = true;
    press(app, 'k-locks');
    press(app, 'k-leave');
    press(app, 'b-back');
    press(app, 'k-lock');
    await vi.waitFor(() => expect(app.textContent).toContain(PASS.notLocked), { timeout: 5000 });
    expect(app.dataset['covered']).toBeUndefined();
    await away(1);
    await vi.waitFor(() => expect(app.dataset['covered']).toBeUndefined());
    expect(app.querySelector('#k-unlock')).toBeNull();
  });

  it('has a way to the crisis page and to starting again, and back by the phone’s own', async () => {
    const adapter = await holding();
    await setCode(await open(adapter));
    closeAll();
    const app = await open(adapter);
    press(app, 'k-crisis');
    await until(app, 'If things are bad right now');
    expect(app.querySelector('a[href^="tel:"]')).not.toBeNull();
    history.back();
    await until(app, LOCK.title);
    expect(document.activeElement?.id).toBe('k-crisis');

    press(app, 'k-forgotten');
    expect(titleOf(app)).toBe(LOCK.forgottenTitle);
    for (const line of LOCK.forgottenLines) expect(app.textContent).toContain(line);
    press(app, 'k-again');
    const sealed = await stored(adapter);
    press(app, 'ts-close');
    expect(await stored(adapter)).toBe(sealed);
    press(app, 'k-again');
    press(app, 'k-again-yes');
    await until(app, HOME.question);
    await vi.waitFor(async () => expect(await stored(adapter)).not.toContain('"enc"'));
  });
});

describe('two tabs', () => {
  it('locks the other when a passcode is set in one', async () => {
    const adapter = await holding();
    const one = await open(adapter);
    const two = await open(adapter);
    await setCode(one);
    await away(0);
    await until(two, LOCK.title);
    expect(two.textContent).not.toContain('school');
    expect(titleOf(one)).toBe(KEEP.passcode);
    await unlock(two);
    expect(titleOf(two)).toBe(HOME.question);
  });

  it('opens the other without one when it is removed, and asks for the new one when it is changed', async () => {
    const adapter = await holding();
    const one = await open(adapter);
    await setCode(one);
    const two = await open(adapter);
    await unlock(two);
    press(one, 'k-change');
    type(one, 'ts-field', CODE);
    type(one, 'k-two', '246802');
    type(one, 'k-three', '246802');
    press(one, 'k-go');
    await gone(one);
    await away(0);
    await until(two, LOCK.title);
    type(two, 'k-passcode', CODE);
    press(two, 'k-unlock');
    await told(two, LOCK.wrong);
    await unlock(two, '246802');

    // The two share this window's one history here, so the first has been taken Home.
    to(one, 'passcode');
    press(one, 'k-remove');
    type(one, 'ts-field', '246802');
    press(one, 'k-go');
    await gone(one);
    await away(0);
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(two.querySelector('#k-unlock')).toBeNull();
    to(two, 'passcode');
    expect(two.textContent).toContain(PASS.set);
    // And what it saves from here is as plain as what it opened.
    await away(0);
    expect(two.textContent).not.toContain(CHANGED.title);
    expect(await stored(adapter)).not.toContain('"enc"');
  });
});

describe('a tab come back to after another has saved', () => {
  it('locks all the same, and shows nothing on the way', async () => {
    const adapter = await holding();
    const app = await open(adapter);
    await setCode(app);
    press(app, 'k-locks');
    await elsewhere(adapter, saveOnly);

    // This one has a change of its own on its way to storage when it is left, and is
    // come back to before that has been refused.
    press(app, 'k-asked');
    press(app, 'k-away');
    show('hidden');
    clock = new Date(clock.getTime() + 10 * 60_000);
    show('visible');
    const seen = new Set<string>();
    for (let i = 0; i < 40; i++) {
      if (app.dataset['covered'] === undefined) seen.add(titleOf(app) ?? '');
      await new Promise((resolve) => setTimeout(resolve, 10));
    }
    // The change could not be kept, and it says so. Behind that is the lock.
    seen.delete('');
    expect([...seen]).toEqual([CHANGED.title]);
    [...app.querySelectorAll('button')].find((b) => b.textContent === CHANGED.again)!.click();
    await until(app, LOCK.title);
  });
});

describe('a backup', () => {
  /** What a browser with no share sheet for files does: a download, with its bytes kept. */
  function downloads(): { name: string; blob: Blob }[] {
    const had: { name: string; blob: Blob }[] = [];
    let blob: Blob;
    URL.createObjectURL = (from) => {
      blob = from as Blob;
      return 'blob:backup';
    };
    URL.revokeObjectURL = () => {};
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      had.push({ name: this.download, blob });
    });
    return had;
  }
  const words = (blob: Blob): Promise<string> =>
    new Promise((done) => {
      const reader = new FileReader();
      reader.onload = () => done(String(reader.result));
      reader.readAsText(blob);
    });
  async function save(at: HTMLElement): Promise<void> {
    press(at, 'k-save');
    type(at, 'ts-field', PHRASE);
    press(at, 'k-go');
  }
  async function choose(at: HTMLElement, text: string, name = 'adnotia.json'): Promise<void> {
    const file = new File([text], name, { type: 'application/json' });
    if (typeof file.text !== 'function') file.text = async () => text;
    const input = at.querySelector<HTMLInputElement>('.screen .keepfile')!;
    Object.defineProperty(input, 'files', { configurable: true, value: [file] });
    input.dispatchEvent(new Event('change'));
    await vi.waitFor(() => find(at, 'k-go'));
  }
  afterEach(() => {
    delete (navigator as { share?: unknown }).share;
    delete (navigator as { canShare?: unknown }).canShare;
  });

  it('goes to a file, encrypted, and comes back onto another phone', async () => {
    const had = downloads();
    const adapter = await holding();
    const app = await open(adapter);
    to(app, 'backups');
    expect(app.textContent).toContain(BACK.none);
    press(app, 'k-save');
    type(app, 'ts-field', 'short');
    press(app, 'k-go');
    await vi.waitFor(() => expect(find(app, 'k-said').className).toContain('told'));
    expect(had).toEqual([]);
    type(app, 'ts-field', PHRASE);
    press(app, 'k-go');
    await gone(app);
    expect(had.map(({ name }) => name)).toEqual(['adnotia-2026-11-24.json']);
    expect(app.textContent).toContain(BACK.handed('adnotia-2026-11-24.json'));
    expect(app.textContent).toContain('Today, 24 November');
    await vi.waitFor(async () =>
      expect((await plainly(adapter)).kernel.lastBackup).toBe('2026-11-24'),
    );
    const text = await words(had[0]!.blob);
    expect(text).not.toContain('school');
    expect(await stored(adapter)).not.toContain(PHRASE);
    closeAll();

    const other = memoryStorageAdapter();
    const phone = await open(other);
    to(phone, 'backups');
    await choose(phone, text, 'adnotia-2026-11-24.json');
    expect(find(phone, 'k-file').textContent).toBe('adnotia-2026-11-24.json');
    const before = await stored(other);
    press(phone, 'k-go');
    await told(phone, BACK.needs);
    type(phone, 'ts-field', 'some other words entirely');
    press(phone, 'k-go');
    await told(phone, BACK.notOpened);
    expect(await stored(other)).toBe(before);
    type(phone, 'ts-field', PHRASE);
    press(phone, 'k-go');
    await gone(phone);
    const [was, is] = [await plainly(adapter), await plainly(other)];
    expect(is.domains.tasks.map((task) => task.id).sort()).toEqual(
      was.domains.tasks.map((task) => task.id).sort(),
    );
    // Nothing starts running because a file from when it was running was opened.
    const open_ = is.domains.tasks.flatMap((task) => task.sessions).filter((s) => !s.stop);
    expect(open_).toEqual([]);
    expect((is.domains as AppDomains).bench.tools).toContain('tasks');
    expect(titleOf(phone)).toBe(KEEP.backups);
  });

  it('whose passphrase was right is not said to have the wrong one', async () => {
    const adapter = await holding();
    const app = await open(adapter);
    const odd = {
      ...createDocument({ now: clock }),
      family: { children: { c_1: { nickname: 7, ageBand: '4-11', modules: {} } } },
    } as unknown as AdnotiaDocument;
    const { content } = await exportBackup(odd, { passphrase: PHRASE, iterations: 1000 });
    to(app, 'backups');
    const before = await stored(adapter);
    await choose(app, content);
    type(app, 'ts-field', PHRASE);
    press(app, 'k-go');
    await told(app, BACK.unreadable);
    expect(await stored(adapter)).toBe(before);
  });

  it('that is not one is said to be not one', async () => {
    const adapter = await holding();
    const app = await open(adapter);
    to(app, 'backups');
    const before = await plainly(adapter);
    await choose(app, 'a shopping list');
    press(app, 'k-go');
    await told(app, BACK.notBackup);
    expect((await plainly(adapter)).domains.tasks).toEqual(before.domains.tasks);
  });

  it('from the first build brings its log and its tools', async () => {
    const adapter = memoryStorageAdapter();
    const app = await open(adapter);
    to(app, 'backups');
    // Written by the first build's own exporter, and held to its format (docs/10).
    await choose(app, readFileSync(resolve('tests/fixtures/backups/schema-1.json'), 'utf8'));
    type(app, 'ts-field', 'four ordinary words here');
    press(app, 'k-go');
    await gone(app);
    const { domains } = await plainly(adapter);
    const { bench } = domains as AppDomains;
    expect(Object.keys(domains.medication?.days ?? {}).length).toBeGreaterThan(0);
    expect(bench.medicationOn).toBe(true);
    expect(bench.tools).toContain('sleep');
  });

  it('uses the phone’s share sheet, and a sheet put away moves no date', async () => {
    const adapter = await holding();
    const app = await open(adapter);
    to(app, 'backups');
    const shared: string[] = [];
    let refuse: string | undefined = 'AbortError';
    Object.assign(navigator, {
      canShare: ({ files }: { files: File[] }) => files.length === 1,
      share: async ({ files }: { files: File[] }) => {
        shared.push(files[0]!.name);
        if (refuse) throw new DOMException('no', refuse);
      },
    });
    await save(app);
    await vi.waitFor(() => expect(shared).toHaveLength(1), { timeout: 5000 });
    await vi.waitFor(() => expect(find(app, 'k-go').getAttribute('aria-disabled')).toBeNull());
    expect((await plainly(adapter)).kernel.lastBackup).toBeUndefined();
    // Safari counts a tap for a second or so. The file is kept for the next one.
    refuse = 'NotAllowedError';
    press(app, 'k-go');
    await told(app, BACK.ready);
    expect((await plainly(adapter)).kernel.lastBackup).toBeUndefined();
    refuse = undefined;
    press(app, 'k-go');
    await gone(app);
    expect(shared).toHaveLength(3);
    await vi.waitFor(async () =>
      expect((await plainly(adapter)).kernel.lastBackup).toBe('2026-11-24'),
    );
  });

  it('is said not to have been done when another tab saved first, whatever was asked for', async () => {
    const plain = JSON.stringify(createDocument({ now: clock }));
    for (const what of ['set', 'restore'] as const) {
      const adapter = await holding();
      const app = await open(adapter);
      to(app, what === 'set' ? 'passcode' : 'backups');
      if (what === 'set') {
        press(app, 'k-set');
        type(app, 'ts-field', CODE);
        type(app, 'k-two', CODE);
      } else await choose(app, plain);
      const theirs = await plainly(adapter);
      saveOnly(theirs);
      await adapter.write(KEY, JSON.stringify(theirs));
      press(app, 'k-go');
      await until(app, CHANGED.title);
      expect((await plainly(adapter)).kernel.lastBackup, what).toBe('2026-11-20');
      closeAll();
    }
  });

  it('leaves no passphrase to read when the app is left while the file is being made', async () => {
    const adapter = await holding();
    const app = await open(adapter);
    to(app, 'backups');
    const shared: string[] = [];
    let refuse = true;
    Object.assign(navigator, {
      canShare: () => true,
      share: async ({ files }: { files: File[] }) => {
        shared.push(files[0]!.name);
        if (refuse) throw new DOMException('no', 'NotAllowedError');
      },
    });
    await save(app);
    await away(1);
    await told(app, BACK.ready);
    expect(find<HTMLInputElement>(app, 'ts-field').value).toBe('');
    // The file it made is still ready, as it says.
    refuse = false;
    press(app, 'k-go');
    await gone(app);
    expect(shared).toHaveLength(2);
  });

  it('that cannot be saved here leaves what was here as it was', async () => {
    const had = downloads();
    const first = await open(await holding());
    to(first, 'backups');
    await save(first);
    await gone(first);
    const text = await words(had[0]!.blob);
    closeAll();
    const adapter = memoryStorageAdapter();
    let full = false;
    const app = await open({
      ...adapter,
      write: async (key, value) => {
        if (full) throw new DOMException('full', 'QuotaExceededError');
        await adapter.write(key, value);
      },
    });
    to(app, 'backups');
    await choose(app, text);
    full = true;
    type(app, 'ts-field', PHRASE);
    press(app, 'k-go');
    await told(app, BACK.notSaved);
    full = false;
    window.dispatchEvent(new Event('pagehide'));
    await vi.waitFor(async () => expect(await stored(adapter)).toContain('"tasks"'));
    expect((await plainly(adapter)).domains.tasks).toEqual([]);
  });
});

describe('Your data', () => {
  it('deletes everything where another tab has only moved about', async () => {
    const adapter = await holding();
    const app = await open(adapter);
    await setCode(app);
    to(app, 'data');
    await elsewhere(adapter, (document) => {
      const { bench } = document.domains as AppDomains;
      (bench as { ui?: unknown }).ui = {
        at: clock.toISOString(),
        tab: 'learn',
        stack: [],
        list: 'inbox',
        scroll: {},
      };
    });
    press(app, 'k-all');
    press(app, 'k-all-yes');
    await vi.waitFor(async () => expect(await stored(adapter)).not.toContain('"enc"'));
    expect((await plainly(adapter)).domains.tasks).toEqual([]);
    expect(titleOf(app)).toBe(HOME.question);
  });

  it('takes away what cannot be written over', async () => {
    const adapter = await holding();
    let full = false;
    const app = await open({
      ...adapter,
      write: async (key, value) => {
        if (full) throw new DOMException('full', 'QuotaExceededError');
        await adapter.write(key, value);
      },
    });
    await setCode(app);
    to(app, 'data');
    full = true;
    press(app, 'k-all');
    press(app, 'k-all-yes');
    await vi.waitFor(async () => expect(await adapter.read(KEY)).toBeNull());
    await until(app, HOME.question);
  });

  it('says where the first version’s records are, only where it has some', async () => {
    const adapter = await holding();
    const without = await open(adapter);
    to(without, 'data');
    press(without, 'k-all');
    expect(without.textContent).not.toContain(FIRST.data);
    closeAll();
    await adapter.write('adnotia-v1', 'the first version’s own');
    const app = await open(adapter);
    to(app, 'data');
    press(app, 'k-all');
    expect(app.textContent).toContain(FIRST.data);
    press(app, 'ts-close');
    await setCode(app);
    expect(app.textContent).toContain(FIRST.passcode);
    expect(await adapter.read('adnotia-v1')).toBe('the first version’s own');
  });

  it('deletes everything, and the passcode with it', async () => {
    const adapter = await holding();
    const app = await open(adapter);
    await setCode(app);
    to(app, 'data');
    press(app, 'k-all');
    expect(app.textContent).toContain(DATA.allLine);
    press(app, 'k-all-yes');
    expect(titleOf(app)).toBe(HOME.question);
    await vi.waitFor(async () => expect(await stored(adapter)).not.toContain('"enc"'));
    const left = await plainly(adapter);
    expect(left.domains.tasks).toEqual([]);
    expect(left.kernel.lastBackup).toBeUndefined();
    closeAll();
    expect(titleOf(await open(adapter))).toBe(HOME.question);
  });
});
