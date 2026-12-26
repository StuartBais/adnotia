// Starting the prototype (design/lantern/PROTOTYPE-PLAN.md section 5, main.ts).
//
// The store is built on its own key, `adnotia-bench`, so the prototype never
// reads or writes the first build's document and a passcode set there cannot
// lock it. Its codec brings what was stored up to the current schema on the
// way in, as the app's does (src/kernel/shell/application.ts), so a document
// written by an older build opens rather than failing on a missing `domains`.
//
// If what is stored cannot be read at all, one plain screen says so and
// changes nothing. Its "Start again" clears the prototype's own key, after a
// confirm, and nothing else.
//
// Two tabs of the prototype share that key. Its writes go through the app's
// guard (ADR-016), so a tab that read an older copy cannot write it over a
// newer one: it stops, and one plain screen says so. That screen is kept for
// a tab that would lose something a person did. Where the person was is each
// tab's own, so a tab that only moved neither stops another nor is stopped:
// it opens the newer copy quietly, at its own place, with any words it had
// in a field (ADR-016, the notes of 27 November and 16 December 2026).
//
// With a passcode set, what is stored is sealed and the key is held here, in memory,
// and nowhere else (ADR-060). A copy that is sealed under a key this tab does not hold
// opens on the lock, and nothing of the prototype is built until it has been opened.

import { FAILED, CHANGED, NOT_LOADED } from './words';
import {
  DOCUMENT_KEY,
  createDocument,
  createStore,
  emptyDomains,
  isLocalStorageAvailable,
  localStorageAdapter,
  memoryStorageAdapter,
  migrateDocument,
  plainJsonCodec,
  type DocumentCodec,
  type DomainsState,
  type KernelStore,
  type StorageAdapter,
} from '../kernel/store';
import { guardedStorageAdapter, StorageChangedError } from '../kernel/store/adapters';
import { loggingDay, toIsoDate } from '../kernel/dates';
import { mountBench, type Bench, type BenchPlace } from './app';
import { loadKeys } from './keys-load';
import type { HandedProps, HandedScreen } from './screens/handed';
import { loadHanded } from './screens/handed-load';
import type { LockScreen } from './keys';
import { held as heldOf, type Children } from '../app/held';
import { lockDue, type LockRule, type Safe } from '../app/safe';
import {
  draftsSince,
  migrateApp,
  sameButPlace,
  sameButPlaceAndDrafts,
  wake,
  withDrafts,
  type AppDomains,
  type AppDrafts,
} from '../app/state';
import { h } from './ui';

export const KEY = 'adnotia-bench';
/**
 * That the phone was handed to a child and has not been given back: under which passcode,
 * by its salt, and on which day, and nothing about the child. A page loaded again while a
 * child has it then opens on the way back, and not on a lock that can delete everything.
 */
export const OUT = 'adnotia-bench-handed';

/** The codec the prototype stores with: plain JSON, migrated on the way in. */
export const migratingCodec: DocumentCodec = {
  encode: (document) => plainJsonCodec.encode(document),
  decode: async (raw) => migrateDocument(await plainJsonCodec.decode(raw)),
};

/** What a sealed copy is sealed under, by its salt. Undefined for a plain one. */
function sealOf(raw: string | null): string | undefined {
  return raw !== null && /^\s*\{\s*"enc"\s*:\s*1\b/.test(raw)
    ? (/"salt"\s*:\s*"([^"]+)"/.exec(raw)?.[1] ?? '')
    : undefined;
}

/** What two tabs are set against each other by. */
interface Copy {
  /** The domains, and the children with them (src/app/held.ts). */
  domains: DomainsState;
  /** The last backup, and when the line about it was put away. */
  dates: string;
  seal: string | undefined;
}

/** Whether nothing differs but where the person was. */
const onlyPlace = (a: Copy, b: Copy): boolean =>
  a.seal === b.seal && a.dates === b.dates && sameButPlace(a.domains, b.domains);

/** What goes with the phone when a child is handed it. */
type Handed = Pick<HandedProps, 'child' | 'still'>;

export interface StartOptions {
  container: HTMLElement;
  /** Where the document is kept. The browser's own storage unless a test says otherwise. */
  adapter?: StorageAdapter;
  now?: () => Date;
  confirm?: (question: string) => boolean;
  /** Rounds in turning a passcode into a key. Lowered in tests only. */
  iterations?: number;
}

export interface Started {
  destroy(): void;
}

export async function startBench(options: StartOptions): Promise<Started> {
  const { container } = options;
  // A browser that lets the prototype keep nothing (Safari blocking all
  // cookies) gets memory, and About says so rather than promising otherwise.
  const keeps = options.adapter !== undefined || isLocalStorageAvailable();
  const adapter = options.adapter ?? (keeps ? localStorageAdapter() : memoryStorageAdapter());
  const now = options.now ?? (() => new Date());
  const confirm = options.confirm ?? ((question: string) => window.confirm(question));

  let store: KernelStore | undefined;
  let bench: Bench | undefined;
  let destroyed = false;
  /** Whether the first version has something of its own here, which this never opens. */
  let first = false;
  /** The key this tab holds, by the salt of what it opens. */
  let held: { codec: DocumentCodec; seal: string } | undefined;
  let locked: LockScreen | HandedScreen | undefined;
  /** What a child is handed, or the way back from it, and the day it was put there. */
  let handed: { screen: HandedScreen; day: string } | undefined;
  /** Where the lock opens on, and the words that go with it. */
  let after: { place?: BenchPlace | undefined; drafts?: AppDrafts | undefined } = {};
  /** The last lock to be asked for is the one that stands. */
  let turns = 0;
  /** A passcode is being tried. */
  let trying = false;
  /** It is to lock, whatever else is on its way to being opened. */
  let due = false;
  /** When the app was left, until it is come back to. */
  let left: Date | undefined;
  /** When it locks, as last chosen: it can be left while nothing is open to ask. */
  let rule: LockRule | undefined;
  /** The phone's own file picker or share sheet was asked for, which can hide the page. */
  let outside = false;
  /** The person has asked for everything to be written: a passcode, a restore, a delete. */
  let asking = false;
  /** What this tab last read or saved under its key: what the guard expects to find. */
  let seen: string | null = null;
  const tracked: StorageAdapter = {
    // What the guard checks before a save. Another tab that saved only where
    // it was has changed nothing this tab's save would lose, so the guard is
    // told nothing changed, and this tab's save goes over it. Only promises
    // stand between this and the write, so a save on pagehide still lands.
    async read(key) {
      const stored = await adapter.read(key);
      if (key !== KEY || stored === seen) return stored;
      return (await onlyMoved(stored)) ? seen : stored;
    },
    async write(key, value) {
      await adapter.write(key, value);
      if (key === KEY) seen = value;
    },
    async remove(key) {
      await adapter.remove(key);
      if (key === KEY) seen = null;
    },
  };

  /**
   * Whether what is stored differs from this tab's last save only in where
   * the other tab's person was. The prototype writes the domains and the children.
   */
  async function onlyMoved(stored: string | null): Promise<boolean> {
    const base = await copyOf(seen);
    const theirs = await copyOf(stored);
    return base !== undefined && theirs !== undefined && onlyPlace(base, theirs);
  }

  /** A stored string, as this build reads it. None where it cannot, or has not the key. */
  async function copyOf(raw: string | null): Promise<Copy | undefined> {
    if (raw === null) return undefined;
    const seal = sealOf(raw);
    if (seal !== undefined && seal !== held?.seal) return undefined;
    try {
      const codec = seal === undefined ? migratingCodec : held!.codec;
      const read = (await codec.decode(raw)) as {
        domains?: DomainsState;
        family?: { children?: Children };
        kernel?: Record<string, unknown>;
      } | null;
      if (typeof read?.domains !== 'object' || read.domains === null) return undefined;
      const dates = [read.kernel?.['lastBackup'], read.kernel?.['lastBackupNagDismissed']];
      return {
        domains: heldOf({ ...read, domains: read.domains }),
        dates: JSON.stringify(dates),
        seal,
      };
    } catch {
      return undefined;
    }
  }

  async function open(place?: BenchPlace, drafts?: AppDrafts): Promise<void> {
    let candidate: KernelStore | undefined;
    try {
      const source = await adapter.read(KEY);
      seen = source;
      const seal = sealOf(source);
      if (seal === undefined) {
        held = undefined;
        due = false;
      } else if (due || seal !== held?.seal) return await lock(place, drafts);
      candidate = createStore({
        // Without the guard's Web Lock: its callback is a task, and the write
        // app.ts starts on pagehide, which keeps where the person was across a
        // reload, has to land before the page goes. The plain codec checks and
        // writes within the event (src/kernel/store/adapters.ts).
        adapter: guardedStorageAdapter(tracked, KEY, source, { lock: false }),
        key: KEY,
        codec: held?.codec ?? migratingCodec,
        now,
        onPersistError: (error) => {
          if (error instanceof StorageChangedError && candidate && store === candidate) {
            void settle(candidate, true);
          }
        },
      });
      await candidate.load();
    } catch {
      candidate?.dispose();
      if (!destroyed) failed();
      return;
    }
    if (destroyed) {
      candidate.dispose();
      return;
    }
    // It came due while this was being read.
    if (due && held) {
      candidate.dispose();
      return lock(place, drafts);
    }
    // Words this tab had typed and not yet saved go into the copy it opens.
    if (drafts) candidate.updateDomains((domains) => withDrafts(domains, drafts));
    // The prototype writes where the person was and flushes when the page is
    // hidden or left (app.ts). A document that reads but has the wrong shape
    // inside throws here instead: mountBench takes down what it built, and
    // disposing the store drops the write it had waiting, so nothing changes.
    // What the first drawing says of backups and of a child is asked of it through `safe`.
    store = candidate;
    try {
      bench = mountBench({
        store: candidate,
        container,
        now,
        safe,
        ...(place ? { place } : {}),
      });
    } catch {
      candidate.dispose();
      store = undefined;
      if (!destroyed) failed();
    }
  }

  /** A copy as the prototype leaves it by itself at this moment, with nothing done by a person. */
  function inOrder(domains: DomainsState): DomainsState | undefined {
    try {
      const t = now();
      return wake(migrateApp(domains, t), t).state;
    } catch {
      return undefined;
    }
  }

  /**
   * Takes the prototype down and opens what is stored now, without a word,
   * where this tab was: the stored copy says where the other tab was.
   */
  function reopen(drafts?: AppDrafts): Promise<void> {
    const place = bench?.place();
    bench?.destroy();
    bench = undefined;
    store?.dispose();
    store = undefined;
    return open(place, drafts);
  }

  /**
   * What is stored is not what this tab last read or saved: another tab saved.
   * Found when a save of this tab's is refused, and when the tab is come back
   * to. If the other tab saved only where it was, there is nothing of its to
   * take, and this tab carries on: its next save goes over that (see
   * `tracked`). Otherwise what this tab holds is set against its own last
   * save:
   *
   * - nothing but where the person was: it has nothing to lose, and the newer
   *   copy is opened without a word, at this tab's own place;
   * - that and words typed into a field: the same, and the words go with it,
   *   whether or not a slot passed or the day turned while they were typed;
   * - anything else: a refused save says so on one plain screen. A tab come
   *   back to is left as it is, and its save will be refused in its turn.
   */
  async function settle(at: KernelStore, refused: boolean, held?: DomainsState): Promise<void> {
    // What was asked for has not been done, so it is never passed over in silence.
    if (refused && asking && store === at) return changed();
    const was = await copyOf(seen);
    const stored = await copyOf(await adapter.read(KEY).catch(() => null));
    if (destroyed || store !== at) return;
    if (!due && was && stored && onlyPlace(was, stored)) return;
    const base = was?.domains;
    const theirs = stored?.domains;
    // What is in an open field counts as this tab's, typed a moment ago or not.
    if (!held) bench?.keepTyped();
    const mine = held ?? heldOf(at.document());
    // The second covers what the prototype does by itself as time passes (a
    // slot passing, the day turning at 04:00): the newer copy is put in order
    // the same way as it opens. The third covers two tabs that made the same
    // change, as two opened together for the first time both do.
    const ordered = base && inOrder(base);
    const nothingToLose =
      (base !== undefined && sameButPlace(base, mine)) ||
      (ordered !== undefined && sameButPlace(ordered, mine)) ||
      (theirs !== undefined && sameButPlace(theirs, mine));
    // Words typed into a field go with the tab, on top of its own last save
    // or of that save as time alone has left it: a slot can pass while a
    // person is typing.
    const onlyTyped =
      base !== undefined &&
      theirs !== undefined &&
      (sameButPlaceAndDrafts(base, mine) ||
        (ordered !== undefined && sameButPlaceAndDrafts(ordered, mine)));
    if (nothingToLose) await reopen();
    else if (base && onlyTyped) await reopen(draftsSince(base, mine));
    else if (refused) changed();
  }

  // ------------------------------------------------------------ the lock

  /**
   * Handed to a child from another tab: what is open in this one is shut as well, and a
   * lock that offers to start again gives way to the one that does not.
   */
  async function heed(): Promise<void> {
    if (trying) return;
    if (handed) return void (handed.screen.atGate() && nextDay());
    if (!(await isOut(await adapter.read(KEY).catch(() => null)))) return;
    if (destroyed || trying || handed) return;
    // One opened before there was a passcode has no key to shut with. It opens what is
    // stored now, which it cannot, or says so where that would lose something.
    if (store) return void (await (held ? shut() : settle(store, true)));
    if (locked) await relock();
  }

  /**
   * From the next day the way back is the ordinary lock, for a parent who has forgotten the
   * code. The child's own things stay in front of it until it is asked for.
   */
  function nextDay(): boolean {
    if (!handed || handed.day === loggingDay(now())) return false;
    void relock();
    return true;
  }

  function relock(): Promise<void> {
    unlocked();
    return lock(after.place, after.drafts);
  }

  /** What is written while a child has the phone, for what is sealed under this and today. */
  const outAs = (seal: string): string => `${loggingDay(now())} ${seal}`;
  const isOut = async (raw: string | null): Promise<boolean> =>
    (await adapter.read(OUT).catch(() => null)) === outAs(sealOf(raw) ?? '');

  /**
   * The lock, in place of whatever is here, or what a child is handed, which is a lock
   * with their four things in front of it. What it opens on is where `place` says.
   */
  async function lock(place?: BenchPlace, drafts?: AppDrafts, out?: Handed): Promise<void> {
    const turn = ++turns;
    held = undefined;
    due = false;
    after = { place, drafts };
    // Nothing can be read while the lock's own code is on its way.
    container.replaceChildren();
    const raw = await adapter.read(KEY).catch(() => null);
    const area = await loadKeys().catch(() => undefined);
    const screens =
      out !== undefined || (await isOut(raw)) ? await loadHanded().catch(() => null) : undefined;
    if (destroyed || store || turn !== turns) return;
    if (!area || screens === null) return plain(NOT_LOADED, () => void open(place, drafts));
    async function onUnlock(passcode: string): Promise<'opened' | 'wrong'> {
      // From here, being away counts again: this can take a second, and be left.
      due = false;
      trying = true;
      try {
        const raw = await adapter.read(KEY);
        const seal = sealOf(raw);
        // Another tab may have taken the passcode off, and then there is no lock.
        if (raw !== null && seal !== undefined) {
          const codec = await area!.openWith(passcode, raw);
          if (!codec) return 'wrong';
          held = { codec, seal };
        }
        await adapter.remove(OUT).catch(() => undefined);
        unlocked();
        await open(place, drafts);
        // What had focus has gone with the lock.
        if (bench && (document.activeElement ?? document.body) === document.body) {
          const title = container.querySelector<HTMLElement>('[data-focus-title]');
          title?.focus({ preventScroll: true });
        }
      } catch {
        unlocked();
        if (!destroyed) failed();
      } finally {
        trying = false;
      }
      return 'opened';
    }
    if (screens) {
      const props = { container, now, onCode: onUnlock, onGate: nextDay };
      handed = { screen: screens.handedScreen({ ...props, ...out }), day: loggingDay(now()) };
      locked = handed.screen;
      return;
    }
    // Not given back yet, on a later day: what the browser has saved does not open it either.
    const mark = await adapter.read(OUT).catch(() => null);
    if (destroyed || store || turn !== turns) return;
    locked = area.lockScreen({
      container,
      typed: mark?.endsWith(` ${sealOf(raw)}`) ?? false,
      onUnlock,
      onStartAgain() {
        unlocked();
        void startAgain();
      },
    });
  }

  function unlocked(): void {
    locked?.destroy();
    locked = undefined;
    handed = undefined;
  }

  function startAgain(): Promise<void> {
    return adapter
      .remove(KEY)
      .then(() => adapter.remove(OUT))
      .catch(() => undefined)
      .then(() => open());
  }

  /**
   * Takes the prototype down and puts the lock in its place. What is waiting to be saved
   * is saved first, and where it cannot be, what is here stays open: false. With `out`, a
   * child is handed theirs in front of it.
   */
  async function shut(out?: Handed): Promise<boolean> {
    const at = store;
    if (!at || !held) return false;
    const { seal } = held;
    due = true;
    if (at.persistence() !== 'saved') {
      container.dataset['covered'] = '';
      try {
        await at.flush();
      } catch (error) {
        if (!(error instanceof StorageChangedError)) {
          due = false;
          return false;
        }
        // Another tab saved first. `settle` has been told, and says so or opens what is
        // stored now, and with the lock due either way comes to it.
        if (store === at) {
          bench?.destroy();
          bench = undefined;
          container.replaceChildren();
        }
        return true;
      } finally {
        delete container.dataset['covered'];
      }
      if (destroyed || store !== at) return true;
    }
    if (out) {
      try {
        await adapter.write(OUT, outAs(seal));
      } catch {
        // Loaded again, it would open on the lock that can delete everything.
        due = false;
        return false;
      }
      if (destroyed || store !== at) return true;
    }
    const place = out && bench?.place();
    bench?.destroy();
    bench = undefined;
    at.dispose();
    store = undefined;
    await lock(place, undefined, out);
    return true;
  }

  /** Whether a passcode is the one that opens what is stored now. */
  async function opens(passcode: string): Promise<boolean> {
    const raw = await adapter.read(KEY);
    if (raw === null || sealOf(raw) === undefined) throw new Error('Nothing here is sealed.');
    return (await (await loadKeys()).openWith(passcode, raw)) !== undefined;
  }

  /** One write the person asked for by name. */
  async function asked(write: () => Promise<void>): Promise<void> {
    asking = true;
    try {
      await write();
    } finally {
      asking = false;
    }
  }

  /** Seals everything under a passcode. What is stored is as it was until all of it is written. */
  async function seal(at: KernelStore, passcode: string): Promise<void> {
    const codec = await (await loadKeys()).sealWith(passcode, options.iterations);
    if (destroyed || store !== at) throw new Error('What was open has gone.');
    await asked(() => at.setCodec(codec, true));
    held = { codec, seal: sealOf(seen) ?? '' };
  }

  const safe: Safe = {
    able: !keeps
      ? 'keepsNothing'
      : globalThis.crypto?.subtle === undefined
        ? 'cannotEncrypt'
        : 'yes',
    on: () => held !== undefined,
    async set(passcode) {
      if (!store || held) return 'failed';
      return seal(store, passcode).then(
        () => 'done' as const,
        () => 'failed' as const,
      );
    },
    async change(current, next) {
      const at = store;
      if (!at || !held) return 'failed';
      try {
        if (!(await opens(current))) return 'wrong';
        await seal(at, next);
        return 'done';
      } catch {
        return 'failed';
      }
    },
    async remove(current) {
      const at = store;
      if (!at || !held) return 'failed';
      try {
        if (!(await opens(current))) return 'wrong';
        if (store !== at) return 'failed';
        await asked(() => at.setCodec(migratingCodec, false));
        held = undefined;
        return 'done';
      } catch {
        return 'failed';
      }
    },
    lock() {
      // As when the app is left: where the person was goes with the save.
      bench?.leave();
      return shut();
    },
    readyToHand: () => void loadHanded().catch(() => undefined),
    async handOver(ready) {
      const at = store;
      // Both are here before anything is changed or taken down, so that it cannot stop half
      // way. While they come the parent can go on, or this can lock.
      const here = await Promise.all([loadKeys(), loadHanded()]).catch(() => undefined);
      if (!at || store !== at || !held) return 'gone';
      if (!here) return 'notLoaded';
      const child = ready();
      if (!child) return 'gone';
      bench?.keepTyped();
      const { motion } = (at.document().domains as AppDomains).bench.settings;
      return (await shut({ child, still: motion === 'reduced' })) ? 'done' : 'notSaved';
    },
    lastBackup: () => store?.document().kernel.lastBackup,
    putAway: () => store?.document().kernel.lastBackupNagDismissed,
    notNow: () => date('lastBackupNagDismissed'),
    async backup(passphrase) {
      bench?.keepTyped();
      const at = store;
      if (!at) throw new Error('Nothing is open.');
      const area = await loadKeys();
      return area.makeBackup(at.document(), passphrase, now(), options.iterations);
    },
    outside(there) {
      // Where it hid the page, coming back clears it.
      if (there || left === undefined) outside = there;
    },
    async hand(file) {
      const area = await loadKeys();
      safe.outside(true);
      const came = await area.hand(file).finally(() => safe.outside(false));
      if (came === 'handedOver' || came === 'unknown') date('lastBackup');
      return came;
    },
    async restore(text, passphrase) {
      const at = store;
      if (!at) return { kind: 'notSaved' };
      const area = await loadKeys();
      bench?.keepTyped();
      const { said, document } = await area.readBackup(
        () => at.document(),
        text,
        passphrase,
        now(),
      );
      if (!document) return said;
      if (store !== at) return { kind: 'notSaved' };
      const before = at.document();
      at.replaceDocument(document);
      const merged = at.document();
      try {
        await asked(() => at.flush());
        return said;
      } catch {
        // As it was, unless it has been taken down or written in since.
        if (store === at && at.document() === merged) at.replaceDocument(before);
        return { kind: 'notSaved' };
      }
    },
    first: () => first,
    aboutChild: () => Object.keys(store?.document().family.children ?? {}).length > 0,
    async clear() {
      const at = store;
      if (!at) return false;
      const t = now();
      at.replaceDocument({
        ...createDocument({ now: t }),
        domains: migrateApp(emptyDomains(), t),
      });
      try {
        await asked(() => (held ? at.setCodec(migratingCodec, false) : at.flush()));
        held = undefined;
        return true;
      } catch (error) {
        if (error instanceof StorageChangedError || store !== at) return false;
        // It could not be written over, so it is taken away instead.
        bench?.destroy();
        bench = undefined;
        at.dispose();
        store = undefined;
        await startAgain();
        return false;
      }
    },
  };

  function date(which: 'lastBackup' | 'lastBackupNagDismissed'): void {
    store?.updateKernel((kernel) => ({ ...kernel, [which]: toIsoDate(now()) }));
    void store?.flush().catch(() => undefined);
  }

  // ------------------------------------------------------------ one plain screen

  /** One plain screen in place of the prototype; its button opens what is stored now. */
  function changed(): void {
    if (destroyed) return;
    bench?.destroy();
    bench = undefined;
    store?.dispose();
    store = undefined;
    const again = h('button', {
      class: 'pill white pad',
      type: 'button',
      text: CHANGED.again,
      onclick: () => void open(),
    });
    const title = h('h1', { class: 't-idle', tabindex: '-1', text: CHANGED.title });
    container.replaceChildren(
      h('main', { class: 'fail' }, title, h('p', { class: 't-row', text: CHANGED.body }), again),
    );
    // What had focus has gone with the prototype. Focus goes to the title,
    // not the button: the screen can come while a person is typing, and
    // their next space or Return would press the button before it was read.
    title.focus();
  }

  function failed(): void {
    const again = h('button', {
      class: 'pill white pad',
      type: 'button',
      text: FAILED.again,
      onclick: () => {
        if (confirm(FAILED.confirm)) void startAgain();
      },
    });
    container.replaceChildren(
      h(
        'main',
        { class: 'fail' },
        h('h1', { class: 't-idle', text: FAILED.title }),
        h('p', { class: 't-row', text: FAILED.body }),
        again,
      ),
    );
  }

  /** A line, and a way to try again. */
  function plain(text: string, again: () => void): void {
    container.replaceChildren(
      h(
        'main',
        { class: 'fail' },
        h('p', { class: 't-row', text }),
        h('button', {
          class: 'pill white pad',
          type: 'button',
          text: FAILED.retry,
          onclick: again,
        }),
      ),
    );
  }

  /**
   * Coming back to this tab. When what is stored has moved on, another tab
   * saved over this tab's last save, which the guard only lets a tab do from
   * that save or later: the newer copy holds everything this tab had saved.
   * If the tab holds nothing more than its place and words in a field, the
   * newer copy is opened without a word. The prototype's own wake may have
   * queued a write by the time the read comes back; that write comes from
   * the older copy and goes with it.
   *
   * Registered before the prototype mounts, so this runs before the
   * prototype's own wake on the same three events (clock.ts). What the tab
   * holds is taken here, before that wake: what the wake puts in order in an
   * older copy (a forgotten clock, a new day) is not something the person
   * did, and the newer copy is put in order as it opens. Words in an open
   * field are taken into memory first, so they are part of what it holds. By
   * the time the read comes back the wake has run, and has put this tab
   * where the restore rule says.
   */
  function onShow(): void {
    const at = store;
    if (destroyed) return;
    if (at) rule = (at.document().domains as AppDomains).bench.settings.locks;
    if (document.visibilityState === 'hidden') {
      left ??= now();
      return;
    }
    const since = left;
    left = undefined;
    // Choosing a file is not leaving, unless it is left at that.
    const locks = lockDue(outside && rule === 'leave' ? 'away' : rule, since, now());
    outside = false;
    void heed();
    if (!at) {
      // Something is being opened, or nothing is: it comes to the lock.
      due ||= locks;
      return;
    }
    // Before anything is drawn: the prototype's own wake is after this on the same event.
    if (held && locks) return void shut();
    bench?.keepTyped();
    const domains = heldOf(at.document());
    void adapter
      .read(KEY)
      .catch(() => seen)
      .then((stored) => {
        if (destroyed || store !== at || stored === seen) return;
        return settle(at, false, domains);
      });
  }
  /** The other tab's, as it happens. A tab that was asleep looks as it is come back to. */
  function onStorage(event: StorageEvent): void {
    if (event.key === OUT) void heed();
  }
  document.addEventListener('visibilitychange', onShow);
  window.addEventListener('pageshow', onShow);
  window.addEventListener('focus', onShow);
  window.addEventListener('storage', onStorage);

  first = (await adapter.read(DOCUMENT_KEY).catch(() => null)) !== null;
  await open();

  return {
    destroy() {
      destroyed = true;
      document.removeEventListener('visibilitychange', onShow);
      window.removeEventListener('pageshow', onShow);
      window.removeEventListener('focus', onShow);
      window.removeEventListener('storage', onStorage);
      locked?.destroy();
      bench?.destroy();
      store?.dispose();
    },
  };
}
