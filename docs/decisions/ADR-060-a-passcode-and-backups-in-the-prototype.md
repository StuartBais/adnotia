# ADR-060: A passcode and backups in the prototype

Status: accepted, by the owner's request, 23 December 2026 · Builds
`design/lantern/app/first-run-lock-backup.md` on a web page, and says where it differs ·
Amends ADR-058 (what Settings holds)

## Context

The prototype holds a medication log, nights, tasks and notes for an assessment, and
had neither a passcode nor a way to save any of it. About said so. It is what
`adnotia.com` opens (ADR-056), so people can be keeping real records in it.

Lantern has drawn all of this and the owner's delegated answers settle it (112, 133 to
146). The first build has the encryption, the backup file and the merge, with tests
(ADR-007, ADR-041, `docs/10-backup-format.md`).

## Decision

**Build it as drawn, on the kernel's own code.** Nothing about the encryption, the
passphrase checks or the file changes. A backup made in the first build opens in the
prototype, and one made in the prototype opens in the first build.

**Settings becomes an index** of four rows: Passcode, Backups, Display, Your data. The
switches that were on it move to Display. Reminders and Rewards are in the drawing and
have nothing behind them yet, so they have no row.

**Delete everything moves from About to Your data**, onto a sheet that offers a backup
first. It removes the passcode too: the passcode is one of the settings.

**What a web page makes different:**

- **Reloading locks it.** The key is held in memory and nowhere else, so a reload, or
  the browser clearing the page from memory, asks for the passcode again. "When it
  locks" says so.
- **It locks on the way back in, not on the way out.** The phone's app switcher may
  show the last screen. A web page cannot promise otherwise, so nothing says it does.
- **Choosing a file is not leaving.** A phone's file picker or share sheet can hide the
  page. With "When I leave the app" chosen, that would lock it halfway through a restore,
  every time, so while either is open it takes five minutes away to lock.
- **No Face ID and no "Words on the Lock Screen".** Neither can be done from a page.
- **The file goes to the phone's share sheet where the browser allows it, and to
  Downloads where it does not.** Chrome does not share this kind of file. Safari allows
  the sheet only shortly after a tap, and making the file can take longer than that;
  then the file is kept ready, the sheet says so, and a second tap hands it over.

**Three sentences are not the ones drawn.**

- "On this phone" is "in this browser", and the sentence about the phone's own cloud
  backup is left out. A page cannot ask to be left out of one.
- The drawing said somebody with the phone's files "finds nothing they can use". A
  six-digit code does not hold against somebody with a copy of the files and the tools
  to guess it, which ADR-007 and ADR-041 both record. The page now says that.
- Backups says what Safari does. WebKit deletes what a website has stored after seven
  days of Safari use without a visit, and says it does not expect that to happen to a
  web app on the home screen
  ([WebKit, March 2020](https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/)).
  Losing everything that way is the likeliest loss there is, and the home screen is
  the way round it.

Your data also says that a browser extension can read the page, which ADR-039 asks of
anything served as one.

**It covers the prototype and not the first version.** The two keep their records apart in
the same browser (ADR-056). Where the first version has any, the Passcode page says that
it does not cover them and Delete everything says that it does not delete them.

**A restore keeps what belongs to the device:** its display settings, when it locks,
the passcode, where the person was, any clock running and any words half typed. The
tools on Home are those from both. A task that was running when the file was made does not
start again. Where what comes out of the file cannot be saved, what was here is put back.

## The other way

**Ask people to use the first build for anything they want to keep.** It works today.
It would leave a medication log open to whoever picks up the phone, and put the person
in two apps.

**Offer the passcode the first time Medication is opened.** The first build offers it
at first run (ADR-039). A question about encryption in front of "What do you take?" is
the kind of thing ADR-059 took out. The passcode is one row in Settings, and Backups
says once a fortnight, on Me only, that there is something to save.

## Consequences

- With a passcode set, a save as the page is closed is more likely to be lost than
  without one: encrypting takes a moment and a closing page does not wait. Saving still
  starts half a second after each change, so what is at risk is the last thing done.
- The code for all of it is loaded after the app has opened, and the encryption only
  when it is wanted. Opening a locked copy waits for it. What is loaded first grew by
  about 3 kB, to 149 of the 150 allowed, so the next thing the opening screen needs has
  to move something else out of it.
- Two tabs: a tab opened before a passcode was set, changed or removed in another is
  taken to what is stored now, and asks for the passcode if there is one.
- What rides on a sheet's top edge changes without the sheet being drawn again. It used to
  be, which would have emptied a passphrase half typed when a clock ran past its time.
- Where another tab saved first, a passcode, a restore or a delete is not done, and the
  screen that says so is shown rather than the newer copy opening quietly.
- Not tried on a phone. To be timed there: how long unlocking takes, and whether the
  share sheet opens on the first tap.
