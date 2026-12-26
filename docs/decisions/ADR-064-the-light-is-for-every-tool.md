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
today. It names the answer that was given, never the question. Preparing for an assessment
and Family's notes name only the tool or the page: what is written there is about somebody's
childhood or their child, and a notice can be read by whoever is beside them.

**One surface for what is tapped or typed in.** Chips and fields are filled and have no
ring. A chosen chip has a check and a light edge, so it is never told by colour alone.
The first question on a page is set larger than the ones after it, and every question
larger than the help under it.

**Home keeps help and tools both in sight.** The five sentences are rows, not slabs. "If
things are bad right now" stands directly under them, so no number of tools pushes it
down. "Your tools" is always there with a way to choose. A tool's card has its name and
nothing about use.

**A tool has been used when something is held in it, or when it has been started.** Being
put on Home is not using it. Until it is used, its tier sentence stays on the page it opens
on (answer 103), and "Delete data" is offered only where there is data. A tool the person
took off Home is not put back by using it. What is running in it when it is taken off runs
on, a task as much as a timer, and its bar still opens it. A restored backup brings which
tools were used and which were taken off, and one that is on Home here stays there.

**The tier sentence is whole, as it was,** set as a note under the action with its first
word on its own line. The row under it reads "What the evidence says" and opens a page
named for the tool. "Every tier here is a proposal." stays as it is: its wording is the
owner's.

**The medication log keeps what was taken.** The dose is one number for the whole day. With
more than one time a day the page asks for all of them added together, and says that this is
the figure on the sheet; the app does not add them. A dose with no unit is asked "mg or ml?"
and none is chosen for anybody. The one a person chooses is also written on the other days
with the same name and dose and no unit, and the page says so. On one day alone it would
make one dose into two on the sheet. The times are kept in order. "Took it late" opens "What
time?", which writes that day only, and the time carried to a new day is the usual one,
never a late one. A day marked late before the app asked what time goes by the nearest day
with as many doses of the same medication, and hands on its own time where there is none.
A dose is shown with no unit but the one it was given: one is never carried to it from a
day at another dose. A unit chosen wrongly is put right on every day it was given to, while
the app stays open. "Missed a dose" is not offered where there is one
time a day, since "Skipped the day" says the same; a day that already holds it still shows
it.

**Nothing on the sheet for a prescriber changes.** `tests/app/sheet-words.test.ts` holds
every word and figure of a thirty-day sheet, printed and copied, as they were before.

**"Before you go" compares the same days.** Ratings and examples are both counted over the
days at the current dose with a focus rating, and there have to be five. It says what is
written down and not that two things disagree. This continues ADR-019.

**A night says which night it is, and where it goes.** "Sunday night into Monday". One
written in Medication is on the sheet; one written in Sleep is not. Neither is copied
(ADR-044, ADR-051). Hours asleep are shown only where the person gave them.

**What was written down stays in sight.** From "My head is full" the sheet stays open and
shows the last three things, with Undo on the newest and no count. Tasks, with nothing on
today, opens on "What you wrote down", each one tap from today. What was written today comes
first, then what once had a day or was started on an earlier one, then the rest, and nothing
says why. The list without dates is called "No date" everywhere; "Inbox" is gone. "Full
screen" is the name of what was "Focus".

**One bar at the foot, for whatever is running.** In order: a timer or a practice, a task
that is running, a routine, a task that is paused. A routine's has no track, since it has
no length. Tasks says what timer is running, and that Start would stop it.

**A routine can be left.** "Skip" moves to the next step and is recorded nowhere. "Stop
here" ends it. What was ticked stays ticked until 04:00, with nothing said about the rest.
With nothing ticked it was not run, so nothing is kept and no page says that it was. One
that is under way at 04:00 goes on, if it was begun in the last six hours, and counts as run
on the day it ended. The Focus timer and a practice left on the screen count on past 04:00
too. A child's routines are as they were.

**An ending is an ending.** A timer, a practice and a routine all finish on one kind of
page: a title, one line on what was kept, the way back to Home, and a quiet "Again". The
title is "Stopped" where the person stopped it before its end and "That is all of it."
otherwise, with nothing about what was left. It has no praise in it and no count. A
practice stopped before its end goes back to its own page instead, since nothing of it is
kept unless the person says that they did it.

**The timer starts from what is already written:** up to three of the person's tasks, and
the last five things they timed, with no total. These are under Start and not over it, so
that Start is in sight on a small phone, and tapping a task fills in the words and goes to
Start. Directly under the button, and so before it is tapped, the page says that the timer
makes no sound (ADR-038). From "I can't get started" it opens at five minutes.

**In Family the parent's own work comes first.** A child's page has its four tools, and
handing over under them. For a child of 12 to 17 it leads with what fits that age. A note
keeps its own words, place and day: Save is under all of them, a place or a day tapped with
nothing written is let go, and Undo puts the whole note back in the form unless another has
been begun there.

**Back returns to where the page was left,** at the same place and with the same parts
open. It is held in memory and not kept. A page opened from more than one place names the
one it was opened from, Me and the crisis page included. A tab that is tapped again goes
to its top.

**Tabs change at once, and a sheet is one solid thing** that follows the finger down and
goes on from where it was let go. Every button answers a press, which a test holds, except
the four rows a child is handed, which are as the owner approved them (ADR-063). Changing
tabs at once replaces the fade in SPEC section 10, and is provisional until it is tried on a
phone.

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

- `design/lantern/SPEC.md` has two dated notes near its top that say what changed, and
  they win where a later section disagrees.
- The boards in `design/lantern/` show the earlier look for everything outside Tasks.
- No tier changes, no dependency is added, and nothing new leaves the device.
- Four things may be kept that were not: which tools have been used or taken off Home,
  which tasks once had a day, the usual time beside a late one, and the step a routine
  under way has reached. All are optional, so nothing is migrated and an older backup
  opens as it did (`docs/06-data-model.md`).
