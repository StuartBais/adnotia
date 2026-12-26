# ADR-063: The screens a child is handed

Status: accepted by the owner, 26 December 2026, who was asked about these screens and
said "All approved merge to main" · Builds the
child's half of `design/lantern/app/family.md` (section 6) · Follows ADR-061 and ADR-060 ·
Adds one small key to storage, which `docs/06-data-model.md` ("One document") did not allow

## Context

ADR-061 built the parent's side of Family and kept these screens out, because `CLAUDE.md`
asks for a person's approval of anything a child is shown. The owner's delegated answers
settle how they work (116 to 122, 128, 129, 166 to 168, 170). What was left was to build
them, and to show them to the owner before anybody else sees them.

## Decision

**What a child gets is what `docs/04-family-space.md` lists, and nothing more:** a timer,
the parent's lists, first and then, and their stars to look at. There is no text to type, no
link, no setting and no picture. The only thing a child can change is the timer, and what
they do with it is not written down anywhere.

**Every word is the first build's, unchanged.** They are read from its own files. A test
holds the whole list, so that a word cannot be added without somebody being asked. What the
drawings add is the child's own nickname on the back button (answer 166), the time left on
the Timer row (167) and a dot beside each step (168). One thing is taken away: the first
build showed the time of a step that had one, and these do not. Answer 168 decided that, and
was wrong to say the first build had shown none. `docs/review/child-screens.md` shows every
screen and every word.

**Handing over is a lock, with the child's screens in front of it.** The whole app is taken
down, what is stored is sealed under the passcode, and the key to it is dropped from memory,
exactly as when the app locks itself. What the child's screens are given is a copy of that
child's four things and their nickname. So a fault in a child's screen could show a child
their own lists and nothing else, because nothing else is there. It costs the parent the
second or so that unlocking takes.

It follows that it needs a passcode, as the first build does. With none set, the button on
the child's page is the way to set one, and says why.

**Nothing is changed until everything it needs is here.** The screens come in a file of their
own. While that is on its way the parent can go on, and leaving the page takes the press
back. If it does not come, or what is here cannot be saved, or the key below cannot be
written, the phone is not handed over and the page says so.

**The way back is the app's passcode, typed** (answer 119). A wrong one says so, and counts
nothing. A right one opens the app on the child's page, where it was handed over. A task that
was running is paused when the phone is handed over, and stays paused (answer 118). The Focus
timer goes on: all that is kept of it is when it started.

**Its field is not a password field.** Chrome fills a password field in with what it has
saved, whatever the page asks of it. A parent who had let it save the passcode would have
handed over a phone that two taps opened. So it is a plain field that shows dots, and what a
browser puts there is not taken. Tried in Chrome with the passcode saved: nothing was filled
in, and nothing was offered. It has a cost. A screen reader may read the digits aloud as they
are typed, where in a password field it would not.

**Closing the app is not a way out.** A page loaded again while a child has the phone opens
on the way back, and not on the ordinary lock, which has a button that deletes everything.
To know that, one small key is written beside the document when the phone is handed over, and
removed when it comes back. It holds the day and the passcode's salt, which is stored in the
open already. It does not say there is a child. Another tab of the app that is open is shut at
the same moment, one that was opened before there was a passcode among them.

What the child had is not kept, so after that they have only the way back until the parent
types the code. The page for when things are bad is not on it, as it is on none of a child's
screens (`docs/04-family-space.md`).

**From the next day the way back is the ordinary lock.** A parent who has forgotten the
passcode has to be able to start again, and that is on the ordinary lock. The day turns at
four in the morning, as everywhere in the app. A child who still has their four things keeps
them until somebody asks for the way back. Until the phone has been given back, the ordinary
lock takes no saved passcode either: it may still be the child who is holding it.

**It keeps a child from reading, and not from deleting.** The day is the phone's own. A child
who can change its date, or clear the browser's data, can delete what is here without a code.
They cannot read it. A backup is what protects against that.

**The timer** is five minutes until another length is chosen. It goes on while the child looks
at something else, and while the phone is asleep, and says "Time is up." once. There is no
sound, no flash and no notification. Where the phone or the app is set to less motion the bar
moves in steps.

**What a parent is told first,** on the child's page: that getting back out needs the code, that
Adnotia cannot lock the phone itself, and that giving it back needs the passcode typed. The
sentences of the first build that ADR-061 cut short are whole again.

## The other way

**Keep the app open underneath, behind a gate,** as the first build does. Coming back would be
instant. Everything the parent has written would be in the page a child is holding, with one
component between them.

**Offer "Start again" on the way back too.** It would save a parent who has forgotten the
passcode a night's wait. It would also put a button that deletes everything in front of a
child.

**Keep the marker inside the document.** The document is sealed, and what the page has to know
it has to know before anything is opened.

## Consequences

- The screens are in a file of their own, fetched when a child's page is opened with a passcode
  set. What the prototype loads first is about half a kilobyte larger.
- **It cannot hold the phone.** A child can leave Safari, or the app on the home screen, as they
  can leave any app. On iPhone, Guided Access stops that, and only a parent can turn it on. An
  installed app has the same limit.
- Before it was merged, it was reviewed by four agents that had not written it, and each fault
  they found was tried again by another. Two mattered most: the saved passcode above, and that
  a slow connection could undo or stop saving what a parent entered while they waited. All are
  corrected, each with a test or a check in a real browser.
- One of them was wider than this. The style sheet of any tool that failed to load once was
  never asked for again, so the tool came undressed. It is asked for again now.
- Each hand-over leaves three entries in the browser's history that do nothing, so the phone's
  own back has to be pressed that many more times to leave the app. The ordinary lock does the
  same with fewer. Not corrected.
- Seen in Chromium at three phone sizes, on its side, and at four sizes of text. Not tried on a phone, with a
  screen reader, or by a child. The roadmap asks for that last one: a child can use it without
  help.
- To check on a phone: that the number pad comes up for the code, that Safari does not offer to
  fill the passcode in for a child, and that locking the phone with the timer running and
  opening it again shows the right time.
