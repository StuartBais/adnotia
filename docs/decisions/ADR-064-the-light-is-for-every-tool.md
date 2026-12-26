# ADR-064: The light is for every tool

Status: accepted, by the owner's request, 26 December 2026 · Amends ADR-047 (where the
lantern's light, the lit block and the stone tab bar stand), ADR-058 (the order of
Home, and what counts as having used a tool) and ADR-059 (what is carried forward in
the medication log, and where a follow-up question opens)

## Context

The owner has said that the app still feels like a task app with tools added to it,
that each section is a little confusing, and, on 26 December, "Improve it".

Seven reviews were made of the app as it stands, six by using it and one to check the
others against the code. The full list is long. Four causes stand behind most of it:

- **Only Tasks looks like Lantern.** The light, the large words, the bar and the
  minutes in terracotta are on Today and in Focus. A running timer, a routine and a
  practice are a form with a line of text. The tab bar is stone because it is the foot
  of the drawer that holds the rest of today, and outside Tasks there is no drawer.
- **What was just written goes out of sight.** Saving a thought closes the sheet and
  sends it to a list inside Tasks. Tasks then opens on "Nothing planned today".
- **A few controls gave wrong records.** Two doses of 10 and 5 were kept as 105. A
  dose taken late could not say when, and its time would have been carried to the next
  day as though it were the usual one.
- **A few sentences told a person what to do,** which hard rule 2 does not allow.

## Decision

**What is running is lit, in every tool.** The Focus timer, a routine and a practice are
drawn as a running task is: the tool's name small, "Now", the words at the step's size,
the bar, the minutes in terracotta with when it ends, and the buttons, with the
lantern's light behind. There is no bar where there is no length to draw. Nothing is
counted that was not counted before.

**The light also stands behind Home and behind a tool's opening question,** where the
person is being asked something now. It is not behind records, reading or settings. It
is the one falloff SPEC 7 describes, at rest; it does not move or pulse, and it is not
drawn on white places.

**Outside Tasks the tabs are charcoal.** Stone means the rest of today, and there is
none there. In Tasks, and on white places, the tabs stay stone.

**A notice outside Tasks is a card, not a drawer.** What was just done, with Undo, stands
over the tabs with no grab bar. It cannot be pulled, and it is not spoken as the rest of
today. It names the answer that was given, never the question.

**One surface for what is tapped or typed in.** Chips and fields are filled and have no
ring. A chosen chip has a check and a light edge, so it is never told by colour alone.
The first question on a page is set larger than the ones after it, and every question
larger than the help under it.

**Home keeps help and tools both in sight.** The five sentences are rows, not slabs. "If
things are bad right now" stands directly under them, so no number of tools pushes it
down. "Your tools" is always there with a way to choose. A tool's card has its name and
nothing about use.

**A tool has been used when something is held in it, or when it has been started.**
Being put on Home is not using it. Until it is used, its tier sentence stays on the page
it opens on (answer 103), and "Delete data" is offered only where there is data. A tool
the person took off Home is not put back by using it.

**The tier sentence is whole, as it was,** set as a note under the action with its first
word on its own line. The row under it reads "What the evidence says" and opens a page
named for the tool. "Every tier here is a proposal." stays as it is: its wording is the
owner's.

**The medication log keeps what was taken, once.** Two doses in one day are added
together by the person and the page says that this is the figure on the sheet. The times
are kept in order. "Took it late" opens "What time?", which writes that day only, and
the time carried to a new day is taken from the nearest day that was not late.
"Missed a dose" is not offered where there is one time a day, since "Skipped the day"
says the same.

**Nothing on the sheet for a prescriber changes.** A test holds its text.

**"Before you go" compares the same days.** Its two notes about ratings and examples are
drawn from days that have both, need five of them, and say what is there and not that
two things disagree. This continues ADR-019.

**An ending is an ending.** A timer, a practice and a routine all finish on one kind of
page: that it is finished, one line on what was kept, the way back to Home, and a quiet
"Again". It has no praise in it and no count.

**Back returns to where the page was left,** at the same place in the page and with the
same parts open. A page opened from more than one place names the one it was opened from.

## What this does not decide

- **The words "Every tier here is a proposal."** Somebody new cannot know what a tier
  is. Answer 104 fixes the words, so the owner is asked.
- **Whether a dose is recorded one at a time.** That changes the figure a prescriber
  reads, so it is not done here.
- **Words on the screens a child is handed.** None is added or changed.
- **Anything a parent reads that is new** is a proposal, in
  `docs/review/family-wording.md`.
- **Opening without a connection.** The live site's own policy stops a service worker
  from being fetched. That is written up for the owner rather than changed.

## Consequences

- SPEC sections 2, 5.7, 5.8, 9.10, 9.11 and 10 carry a dated note pointing here.
- The boards in `design/lantern/` show the earlier look for everything outside Tasks.
- No tier changes, no dependency is added, and nothing new leaves the device.
