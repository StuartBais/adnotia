// The store.
//
// Modules see one namespaced slice and never the path to it. Where that is
// depends on the module and the space: ./addresses.ts holds the map. In the
// Family space everything is inside the child's own profile, so two children's
// data never mix and a profile deletes cleanly.
//
// Every write persists the whole document, debounced. See
// docs/05-architecture.md "Store" and docs/01-module-contract.md "State".

import {
  createDocument,
  isDocumentShaped,
  DOCUMENT_KEY,
  type AdnotiaDocument,
  type KernelState,
  type FamilyState,
  type ChildProfile,
  type Space,
} from './document';
import { plainJsonCodec, type DocumentCodec } from './codec';
import { memoryStorageAdapter, type StorageAdapter } from './adapters';
import type { DomainsState } from './domains';
import { isObject, readSlice, writeSlice } from './addresses';
import { gatherLog, readLog, writeLog, type LogState } from './log';

/** What a module is handed. Anything not here is not available to a module. */
export interface Store {
  get<T>(sliceId: string): Readonly<T> | undefined;
  set<T>(sliceId: string, next: T): void;
  subscribe(sliceId: string, listener: () => void): () => void;
}

/** The parts of a document that the phone app writes. */
type Held = Pick<AdnotiaDocument, 'domains' | 'family'>;

export interface KernelStore extends Store {
  /** The whole document, frozen. For the kernel, backups and reports. */
  document(): Readonly<AdnotiaDocument>;
  /** Read from storage. Creates a document when there is nothing stored. */
  load(): Promise<void>;
  /** Persist now rather than on the debounce. */
  flush(): Promise<void>;
  setCodec(next: DocumentCodec, passcodeEnabled: boolean): Promise<void>;
  replaceDocument(next: AdnotiaDocument): void;
  persistence(): 'saved' | 'pending' | 'error';
  subscribePersistence(listener: () => void): () => void;
  persistenceError(): unknown;
  space(): Space;
  useSpace(space: Space): void;
  profile(): string | undefined;
  /** Choose the child profile that Family-space slices resolve against. */
  useProfile(profileId: string | undefined): void;
  /** Kernel-only writes. Modules never write outside their slice. */
  updateKernel(update: (kernel: Readonly<KernelState>) => KernelState): void;
  /**
   * Kernel-only writes to the child profiles. A module never sees this: it sees
   * one slice, scoped to the profile in use, and cannot tell there are others.
   */
  updateFamily(update: (family: Readonly<FamilyState>) => FamilyState): void;
  /**
   * Writes to the shared domains (ADR-046). Subscribers to `'domains'` are told.
   * With `persist: false` the change is held in memory and schedules no save
   * of its own: it goes with the next save anything else asks for. For a
   * change that is not worth a write, where a write has a cost: a second tab
   * saving as it opens makes the first one stale (ADR-016).
   */
  updateDomains(
    update: (domains: Readonly<DomainsState>) => DomainsState,
    options?: { persist?: boolean },
  ): void;
  /** The same for the domains and the children together, as one write (ADR-061). */
  updateHeld(update: (held: Readonly<Held>) => Held, options?: { persist?: boolean }): void;
  /** What the report reads beside the days, wherever this document keeps it. */
  log(): LogState;
  /** Kernel-only writes to the same. A key left out of the result is removed. */
  updateLog(update: (log: LogState) => LogState): void;
  /** Remove a slice entirely. Explicit and separate from disabling a module. */
  deleteSlice(sliceId: string): void;
  /** Stop the debounce timer, for good: nothing changed after this is saved by itself. */
  dispose(): void;
}

export interface CreateStoreOptions {
  adapter?: StorageAdapter;
  codec?: DocumentCodec;
  key?: string;
  /** docs/05-architecture.md: persistence is debounced 500 ms. */
  debounceMs?: number;
  now?: () => Date;
  /**
   * Storage can fail: a full quota, a private window, a host that refuses.
   * Losing a write silently is the one thing this app must not do.
   */
  onPersistError?: (error: unknown) => void;
}

/** Recursively freeze, so a caller cannot mutate the document by holding a slice. */
function deepFreeze<T>(value: T): T {
  if (typeof value !== 'object' || value === null || Object.isFrozen(value)) return value;
  for (const held of Object.values(value as Record<string, unknown>)) deepFreeze(held);
  return Object.freeze(value);
}

/** A defensive copy, so what a caller keeps is never what the document holds. */
function clone<T>(value: T): T {
  return structuredClone(value);
}

export function createStore(options: CreateStoreOptions = {}): KernelStore {
  const {
    adapter = memoryStorageAdapter(),
    codec: initialCodec = plainJsonCodec,
    key = DOCUMENT_KEY,
    debounceMs = 500,
    now = () => new Date(),
    onPersistError,
  } = options;

  let codec = initialCodec;
  let document = createDocument({ now: now() });
  let profileId: string | undefined;
  let persistenceError: unknown;

  const listeners = new Map<string, Set<() => void>>();
  const persistenceListeners = new Set<() => void>();
  let persistence: 'saved' | 'pending' | 'error' = 'saved';
  let timer: ReturnType<typeof setTimeout> | undefined;
  let writing: Promise<void> = Promise.resolve();
  let disposed = false;

  function notify(sliceId: string): void {
    for (const listener of listeners.get(sliceId) ?? []) listener();
  }

  function setPersistence(next: typeof persistence): void {
    if (persistence === next) return;
    persistence = next;
    for (const listener of persistenceListeners) listener();
  }

  function enqueueWrite(operation: () => Promise<void>): Promise<void> {
    setPersistence('pending');
    // Chained so two writes cannot interleave and leave a torn document.
    const pending = writing.then(async () => {
      try {
        await operation();
      } catch (error) {
        persistenceError = error;
        setPersistence('error');
        onPersistError?.(error);
        throw error;
      }
    });
    writing = pending.catch(() => undefined);
    return pending;
  }

  function persistNow(): Promise<void> {
    return enqueueWrite(async () => {
      const snapshot = document;
      await adapter.write(key, await codec.encode(snapshot));
      if (document === snapshot) setPersistence('saved');
    });
  }

  function schedulePersist(): void {
    // Taken down. Whatever is open now has read what is stored since, and a late write
    // from here would go over what is entered there.
    if (disposed) return;
    setPersistence('pending');
    if (timer !== undefined) clearTimeout(timer);
    timer = setTimeout(() => {
      timer = undefined;
      void persistNow().catch(() => undefined);
    }, debounceMs);
  }

  /** The child in use, or undefined in the Adult space. Throws where there is none to use. */
  function childOf(doc: AdnotiaDocument): ChildProfile | undefined {
    if (doc.space === 'adult') return undefined;
    if (profileId === undefined) {
      throw new Error(
        'No child profile is selected, so there is no Family slice to read or write. ' +
          'Call useProfile() first.',
      );
    }
    const child = doc.family.children[profileId];
    if (child === undefined) throw new Error(`No child profile ${profileId}.`);
    return child;
  }

  function updateHeld(
    update: (held: Readonly<Held>) => Held,
    options: { persist?: boolean } = {},
  ): void {
    const doc = clone(document);
    const { domains, family } = update(doc);
    replace({ ...doc, domains, family });
    notify('domains');
    if (options.persist ?? true) schedulePersist();
  }

  function replace(next: AdnotiaDocument): void {
    document = deepFreeze(next);
  }

  return {
    document() {
      return document;
    },

    persistence() {
      return persistence;
    },

    persistenceError() {
      return persistenceError;
    },

    subscribePersistence(listener) {
      persistenceListeners.add(listener);
      return () => {
        persistenceListeners.delete(listener);
      };
    },

    async load() {
      let raw: string | null = null;
      try {
        raw = await adapter.read(key);
      } catch (error) {
        onPersistError?.(error);
        throw error;
      }

      if (raw === null) {
        replace(createDocument({ now: now() }));
        return;
      }

      const decoded = await codec.decode(raw);
      // Anything unrecognisable is left alone rather than overwritten: a
      // document this build cannot read may still be readable by another.
      if (!isDocumentShaped(decoded)) {
        throw new Error(`What is stored under ${key} is not an Adnotia document.`);
      }
      replace(decoded);
    },

    async flush() {
      if (timer !== undefined) {
        clearTimeout(timer);
        timer = undefined;
      }
      await persistNow();
    },

    setCodec(next, passcodeEnabled) {
      if (timer !== undefined) {
        clearTimeout(timer);
        timer = undefined;
      }
      return enqueueWrite(async () => {
        const snapshot = document;
        const secured = clone(snapshot);
        secured.kernel.settings.passcodeEnabled = passcodeEnabled;
        await adapter.write(key, await next.encode(secured));
        codec = next;
        if (document === snapshot) {
          replace(secured);
          setPersistence('saved');
        } else {
          const latest = clone(document);
          latest.kernel.settings.passcodeEnabled = passcodeEnabled;
          replace(latest);
          schedulePersist();
        }
        notify('kernel');
      });
    },

    replaceDocument(next) {
      if (!isDocumentShaped(next)) throw new Error('That is not an Adnotia document.');
      replace(clone(next));
      if (
        document.space === 'adult' ||
        (profileId !== undefined && !document.family.children[profileId])
      ) {
        profileId = undefined;
      }
      for (const sliceId of listeners.keys()) notify(sliceId);
      schedulePersist();
    },

    space() {
      return document.space;
    },

    useSpace(space) {
      if (document.space === space) return;
      replace({ ...clone(document), space });
      // A space change invalidates the profile, which belongs to the Family space.
      if (space === 'adult') profileId = undefined;
      schedulePersist();
    },

    profile() {
      return profileId;
    },

    useProfile(next) {
      profileId = next;
    },

    get<T>(sliceId: string) {
      return readSlice(document, sliceId, childOf(document)) as Readonly<T> | undefined;
    },

    set<T>(sliceId: string, next: T) {
      const doc = clone(document);
      const child = childOf(doc);
      const starting = sliceId === 'medication' && !isObject(doc.domains['medication']);
      writeSlice(doc, sliceId, clone(next) as Record<string, unknown>, child);
      // A medication log holds everything its report reads, so what `kernel`
      // held for want of one goes into it as it begins.
      replace(starting ? gatherLog(doc) : doc);
      notify(sliceId);
      schedulePersist();
    },

    deleteSlice(sliceId) {
      const doc = clone(document);
      writeSlice(doc, sliceId, undefined, childOf(doc));
      replace(doc);
      notify(sliceId);
      schedulePersist();
    },

    log() {
      return readLog(document);
    },

    updateLog(update) {
      const doc = clone(document);
      writeLog(doc, clone(update(readLog(document))));
      replace(doc);
      notify('medication');
      notify('kernel');
      schedulePersist();
    },

    updateFamily(update) {
      const doc = clone(document);
      doc.family = update(doc.family);
      replace(doc);
      // Every slice in the current space may have moved, and the profile in use
      // may have been deleted out from under the caller.
      if (profileId !== undefined && doc.family.children[profileId] === undefined) {
        profileId = undefined;
      }
      for (const sliceId of listeners.keys()) notify(sliceId);
      schedulePersist();
    },

    updateDomains(update, options) {
      updateHeld((held) => ({ family: held.family, domains: update(held.domains) }), options);
    },

    updateHeld,

    updateKernel(update) {
      const doc = clone(document);
      doc.kernel = update(doc.kernel);
      replace(doc);
      notify('kernel');
      schedulePersist();
    },

    subscribe(sliceId, listener) {
      let set = listeners.get(sliceId);
      if (set === undefined) {
        set = new Set();
        listeners.set(sliceId, set);
      }
      set.add(listener);
      return () => {
        set.delete(listener);
        if (set.size === 0) listeners.delete(sliceId);
      };
    },

    dispose() {
      disposed = true;
      if (timer !== undefined) {
        clearTimeout(timer);
        timer = undefined;
      }
    },
  };
}
