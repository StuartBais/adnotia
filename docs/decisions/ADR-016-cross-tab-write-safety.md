# ADR-016: Two tabs, one document

Status: accepted · September 2026 · Extends `05-architecture.md` "Store"

## Context

Every write persists the whole document (`06-data-model.md`), because there are
no partial writes. That is simple and it is safe within one tab, where the store
chains writes so two cannot interleave.

Across tabs it is not safe. Two tabs of the same origin share one `localStorage`
key and each holds its own in-memory document. The second tab to write wins, and
it writes a document that never saw the first tab's changes. A person with the
app open on a laptop and again in another window loses whichever they wrote
first, silently, with no error and nothing to notice.

This is not exotic. It is what happens when someone opens the app from a bookmark
having left it open in another window a week ago.

## Decision

The `localStorage` adapter is wrapped by `guardedStorageAdapter`, which:

- remembers the exact string it last wrote for the document key;
- before every write, reads the key back and compares. If what is stored is not
  what this tab last wrote, the write is refused with `StorageChangedError`
  rather than completing;
- takes the Web Locks lock `<key>:write` around the read-and-write pair where
  `navigator.locks` exists, so the check and the write are atomic between tabs.

The refusal surfaces through the store's persistence state, which the shell
already shows: the write stays pending, the person is told the data changed in
another tab, and is told to download a backup of the changes in this tab before
reloading. Nothing is discarded on their behalf.

## What this does and does not guarantee

**With Web Locks** — Chrome, Edge, Firefox, and Safari 16 onwards — the check and
the write happen inside one lock, so a conflicting write cannot land between
them. The guarantee is real.

**Without Web Locks** the check is best-effort and **not atomic**. Two tabs can
still read the same value, both find it as expected, and both write. The window
is small but it exists. The fallback catches the ordinary case — a tab that has
been open a long while — and does not catch a genuine race.

Neither mode merges. Detection is not reconciliation: the person is told, and the
existing backup-and-restore path, which merges rather than replaces, is how the
two versions are brought back together. Automatic merging on every write would
mean resolving conflicts inside a debounce with no one watching, which is how
data quietly goes missing rather than loudly failing.

## Alternatives rejected

- **`storage` events to keep tabs in step.** They fire in the *other* tab, after
  the fact, and say nothing about what a tab is about to write. They would let a
  tab notice it was overwritten; they would not stop it.
- **Last-write-wins, as before.** That is the bug.
- **A single-tab lock that refuses to open a second tab.** Hostile, and a person
  legitimately reopens the app all the time.
- **Automatic merge on conflict.** Rejected above.

## Consequences

- Losing a write is now visible instead of silent, which `05-architecture.md`
  calls the one thing this app must not do quietly.
- The refusal is a real failure state the shell has to render, which is why the
  store carries `persistence()` of `saved`, `pending` or `error` and a retry.
- A person genuinely working in two tabs will hit this and have to reconcile by
  backup and restore. That is inconvenient and honest.
- The non-atomic fallback should be re-examined when Web Locks are available
  everywhere the app supports; the guard can then become unconditional.

## Note, 27 November 2026: the prototype uses the guard without the lock

The benchmark prototype at `/bench/` (ADR-047) keeps its own document under
`adnotia-bench`, and two Safari tabs of it share that key. It uses this guard,
with `{ lock: false }`, and the app is unchanged.

- **Why without the lock.** The prototype writes where the person was when
  the page is hidden or left, so a reload opens where they were. A Web Lock's
  callback is a task, and in Chromium a reload within 200 ms of a tap came
  back without that write. With the prototype's plain codec, the check and the
  write finish within the event instead. This is the non-atomic mode described
  above, taken on purpose: two tabs writing in the same instant can still both
  pass the check.
- **What a refusal shows.** The prototype has no backup to offer. It stops
  saving and shows one plain screen that says the prototype was changed in
  another tab, with a button that opens the newer copy.
- **Coming back to a tab.** When a tab that has nothing waiting to be saved
  is shown again and finds the stored copy has moved on, it opens the newer
  copy without a word. Under the guard, storage can only have moved on from
  that tab's last save, so nothing of the tab's is lost, and the screen is
  left for the case it is for: two tabs changed at once.
- **Known limits.** Found by the independent check of this change, in
  Chromium, and not measured on a phone:
  - The screen can show when nothing was lost. If a tab is shown again
    before the tab being left has finished its last write, the returning
    tab reopens quietly, its own next save is refused, and the screen
    shows. The other tab's change is kept and the button opens it.
  - Opening a second tab of the prototype in the background makes the
    visible tab stale, because every tab saves once as it opens. The
    visible tab gets no event to reopen on, so its next change is refused,
    the screen shows, and that one change is not kept.
  - A quiet reopen brings back the place the other tab was at, not this
    tab's own, because the other tab's last write is what is stored.
  - On a desktop with two windows, focusing a window may reopen it before
    text typed into capture has been kept, and that text would be dropped.
    This is read from the code and has not been seen happen.

## Note, 16 December 2026: where the person was is each tab's own

The four limits above were worked through. This note says what changed and
what is still true. The note above is left as it was written.

**What changed.** The prototype's stored copy holds two kinds of thing: what
the person did (tasks, routines, drafts, settings) and where they were (the
place `ui`, when they went away, where the drawer rested). Only the first is
something a tab can lose to another. So two copies are now compared leaving
the second out, and:

- **A tab saves nothing as it opens** unless opening changed something: a
  first open, a forgotten clock, a new day, a passed slot, or a stored copy
  made whole. The store's `updateDomains` takes `persist: false` for this. A
  second tab opened in the background no longer makes the first one stale.
- **A tab that only moved stops nobody.** Before a save, the guard is told
  nothing changed when what is stored differs from this tab's last save only
  in where the other tab was. The save goes over it and the tab is not
  rebuilt. This is the one place the prototype writes over another tab's
  save, and what it writes over is a place.
- **A refused save is set against the tab's own last save.** If the tab
  holds nothing more than its place, or what the prototype does by itself as
  time passes, it opens the newer copy without a word. If it also holds
  words typed into a field, they go into the newer copy with it. Otherwise
  the screen shows, as before.
  Typed words are also set against that last save as time alone has left
  it, so a slot passing while a person types in one window, after another
  window has saved, does not stop the tab.
- **The screen puts focus on its title**, not on its button. It can come
  while a person is typing, and their next space or Return would otherwise
  press "Open the newer copy" before the screen was read.
- **A quiet reopen keeps the tab's own place**, and where its drawer rested.
  If a page it was on has gone from the newer copy, it opens on Today.
- **Coming back to a tab** takes what is in an open field into memory first,
  so words typed a moment ago are part of what the tab holds.

Checked in jsdom (`tests/bench/boot.test.ts`) and with two real tabs in one
Chromium context against the built site. Not checked in WebKit, and not on a
phone.

**Still true.**

- Nothing is merged. When two tabs have each changed something a person
  did, the second to save is stopped, the screen shows, and what was done in
  that tab since its last save is not kept.
- A tab that changes something as it opens (a forgotten clock closed, a new
  day, a passed slot, a damaged copy repaired) still saves, and still makes
  another open tab stale. That tab opens the newer copy quietly if it has
  only moved, and is stopped if it has a change of its own.
- A note or a new name being typed is a change to a task, not a draft. If
  the other tab saved a change meanwhile, that tab is stopped and the note
  or name is not kept. Capture's words and a step being added are drafts,
  and are kept.
- A quiet reopen rebuilds the screen. An open sheet closes, an Undo that was
  showing goes, and focus lands as on a fresh open. The place, the scroll
  and the drawer are kept.
- If both tabs hold a capture draft, the reopening tab's goes over the
  other's.
- When the newer copy opens while capture is being typed into, the words
  typed so far are kept as the draft and the sheet closes under the person.
- The check and the write are still not atomic between tabs, as the note
  above says. The check now reads and compares two copies when they differ,
  still with only promises between it and the write.

