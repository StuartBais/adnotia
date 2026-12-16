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

import {
  createStore,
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
import { mountBench, type Bench, type BenchPlace } from './app';
import {
  draftsSince,
  migrateBench,
  sameButPlace,
  sameButPlaceAndDrafts,
  wake,
  withDrafts,
  type BenchDrafts,
} from './state';
import { h } from './ui';

export const KEY = 'adnotia-bench';

/** The codec the prototype stores with: plain JSON, migrated on the way in. */
export const migratingCodec: DocumentCodec = {
  encode: (document) => plainJsonCodec.encode(document),
  decode: async (raw) => migrateDocument(await plainJsonCodec.decode(raw)),
};

/** The domains in a stored string, as this build reads them. None where it cannot. */
async function domainsOf(raw: string | null): Promise<DomainsState | undefined> {
  if (raw === null) return undefined;
  try {
    const decoded = (await migratingCodec.decode(raw)) as { domains?: unknown } | null;
    const domains = decoded?.domains;
    return typeof domains === 'object' && domains !== null ? (domains as DomainsState) : undefined;
  } catch {
    return undefined;
  }
}

export const FAILED = {
  title: 'This prototype could not read what it saved',
  body:
    'Nothing has been changed. Start again clears what the prototype keeps in this ' +
    'browser, and nothing else.',
  again: 'Start again',
  confirm: 'Clear what the prototype keeps in this browser and start again?',
} as const;

/**
 * Another tab of the prototype saved after this one read what was stored.
 * This tab stops saving rather than write its older copy over that, and says so.
 */
export const CHANGED = {
  title: 'This prototype was changed in another tab',
  body:
    'This tab has stopped saving, so that it does not write over that change. ' +
    'What was done in this tab since it last saved is not kept.',
  again: 'Open the newer copy',
} as const;

export interface StartOptions {
  container: HTMLElement;
  /** Where the document is kept. The browser's own storage unless a test says otherwise. */
  adapter?: StorageAdapter;
  now?: () => Date;
  confirm?: (question: string) => boolean;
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
   * the other tab's person was. The prototype writes nothing but the domains.
   */
  async function onlyMoved(stored: string | null): Promise<boolean> {
    const base = await domainsOf(seen);
    const theirs = await domainsOf(stored);
    return base !== undefined && theirs !== undefined && sameButPlace(base, theirs);
  }

  async function open(place?: BenchPlace, drafts?: BenchDrafts): Promise<void> {
    let candidate: KernelStore | undefined;
    try {
      const source = await adapter.read(KEY);
      seen = source;
      candidate = createStore({
        // Without the guard's Web Lock: its callback is a task, and the write
        // app.ts starts on pagehide, which keeps where the person was across a
        // reload, has to land before the page goes. The plain codec checks and
        // writes within the event (src/kernel/store/adapters.ts).
        adapter: guardedStorageAdapter(tracked, KEY, source, { lock: false }),
        key: KEY,
        codec: migratingCodec,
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
    // Words this tab had typed and not yet saved go into the copy it opens.
    if (drafts) candidate.updateDomains((domains) => withDrafts(domains, drafts));
    // The prototype writes where the person was and flushes when the page is
    // hidden or left (app.ts). A document that reads but has the wrong shape
    // inside throws here instead: mountBench takes down what it built, and
    // disposing the store drops the write it had waiting, so nothing changes.
    try {
      bench = mountBench({
        store: candidate,
        container,
        now,
        confirm,
        keepsNothing: !keeps,
        ...(place ? { place } : {}),
      });
    } catch {
      candidate.dispose();
      if (!destroyed) failed();
      return;
    }
    store = candidate;
  }

  /** A copy as the prototype leaves it by itself at this moment, with nothing done by a person. */
  function inOrder(domains: DomainsState): DomainsState | undefined {
    try {
      const t = now();
      return wake(migrateBench(domains, t), t).state;
    } catch {
      return undefined;
    }
  }

  /**
   * Takes the prototype down and opens what is stored now, without a word,
   * where this tab was: the stored copy says where the other tab was.
   */
  function reopen(drafts?: BenchDrafts): Promise<void> {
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
    const base = await domainsOf(seen);
    const theirs = await domainsOf(await adapter.read(KEY).catch(() => null));
    if (destroyed || store !== at) return;
    if (base && theirs && sameButPlace(base, theirs)) return;
    // What is in an open field counts as this tab's, typed a moment ago or not.
    if (!held) bench?.keepTyped();
    const mine = held ?? at.document().domains;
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
        if (!confirm(FAILED.confirm)) return;
        void adapter
          .remove(KEY)
          .catch(() => undefined)
          .then(() => open());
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
    if (destroyed || !at || document.visibilityState === 'hidden') return;
    bench?.keepTyped();
    const held = at.document().domains;
    void adapter
      .read(KEY)
      .catch(() => seen)
      .then((stored) => {
        if (destroyed || store !== at || stored === seen) return;
        return settle(at, false, held);
      });
  }
  document.addEventListener('visibilitychange', onShow);
  window.addEventListener('pageshow', onShow);
  window.addEventListener('focus', onShow);

  await open();

  return {
    destroy() {
      destroyed = true;
      document.removeEventListener('visibilitychange', onShow);
      window.removeEventListener('pageshow', onShow);
      window.removeEventListener('focus', onShow);
      bench?.destroy();
      store?.dispose();
    },
  };
}
