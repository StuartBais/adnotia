# ADR-059: A tool opens on the thing you do in it

Status: accepted, by the owner's request, 23 December 2026 · Amends ADR-058 (where
a tool's tier stands) and ADR-048 (the medication log's and Sleep's first page, and
the names of their pages in the app)

## Context

The owner used the nine tools of ADR-058 and said: "Each section can be a little
confusing. Make it more intuitive to use. Medication was the one that was the most
difficult to use off the bat."

Every tool was walked again as somebody opening it for the first time. The same four
things were wrong in most of them:

- **A paragraph about evidence stood between a tool's name and anything to do.**
- **Medication and Sleep opened on a list of pages, not on a question.** The day's
  entry was one row of five, beside "Records", "Daily record" and "Before
  medication", which do not say how they differ. What is taken was a sheet inside
  the entry, and its times were a second sheet inside that.
- **What was put away did not say what it was.** "12 more questions, if they apply"
  is a number, not a reason to open something.
- **An empty tool did not say how to begin.** Tasks opened on an empty day whose one
  button led to an empty inbox. Routines offered a blank name.

## Decision

**A tool opens on what is done there.** Its name, one line on how it goes, and then
the doing. What is looked at less often is under that.

**The tier moves under the action, on the same page.** Until a tool has been used the
whole sentence is still shown on the page it opens on, with "Every tier here is a
proposal.", never as a letter and never only behind a tap. ADR-058 put it above
anything that could be started. It now stands directly after the main action, and in
Medication after the question that turns it on. Once the tool has been used it is
under About this tool, as before. No tier changes, and no tool is offered without one
or without the plain statement that nobody has assessed it.

**Medication asks what you take first, once.** Yes turns the log on and opens "What do
you take?": the name, the dose and the times on one sheet, with Done. It can be left
empty. After that Medication opens on today: what you take, with Change beside it; "Did
you take it?"; "How did today go?"; and four rows that say what they hold: When it
worked, Side effects, Last night, What happened. A row with an answer in it is open
when the page opens, so nothing written is ever put away. Under them is "Your record".

**Three pages have plainer names in the app.**

| Was | Is |
|---|---|
| Records | Past days, and in Sleep, Past nights |
| Daily record | For your prescriber |
| Cover (the days on the sheet) | Which days |

"Cover" also means the hours a dose worked, on the sheet itself, which is why it goes.

**Sleep opens on last night,** with how the night went behind one row.

**Routines offers three to begin from:** Leaving the house, Getting up, and End of the
day. Tapping one makes a routine that is the person's own to change. Its steps are
written first; what can be done to a step shows on the step being changed.

**Tasks says how it goes in three lines,** and its button writes the first one down. A
day with nothing planned offers the inbox only when something is in it.

**One word for one act.** Every form saves with "Save".

## What does not change

- **The clinician's sheet.** Not a word or a figure on paper is different. It is still
  headed "Daily record", and its copy and its PDF are as they were.
- **The questions.** Every question the log and Sleep asked is still asked, with the
  same choices, and kept under the same names. Two read differently on the screen:
  "How today went with taking it" is "Did you take it?", and "When you take it" is
  "When do you take it?".
- **What is stored.** There is no migration.
- **The hard rules.** Nothing counts what was not answered. No row says that something
  is missing. Nothing says what to do about a dose.

## Consequences

The boards in `design/lantern/app/` show the earlier pages. The specifications carry a
dated note, and the wording here is new and stands until the owner says otherwise.

The three starting routines are examples and make no claim. Routines still has no tier
for adults, and its page still says so.

## Note, 23 December 2026: Tasks from the inside, and Settings

The same look was taken at the screens this record had not reached: Home, Tools, Learn,
Me, Settings, and Tasks once it is open.

**The first task went missing.** "Write one down" saved to the inbox, and the day it
came back to still said "Nothing planned for today", with nothing to start. Now what is
written from the first page, or from a day with nothing on it, starts out set to Today.
It can still be sent to the inbox. The + goes to the inbox, as it did.

**Nothing opens empty.** The list under the day no longer stands half open when the only
task is the one shown above it. The rest of today says "Nothing else planned." where it
showed a blank sheet.

**Four labels.** "Capture" is "Write it down", in its title and in its name to a screen
reader. In Settings, "Places" is "Background", and each switch says what it does in a
line. In Learn, "Each tool" is "What the evidence says about each tool". A task with no
estimate says how long it has been once, not twice.

`design/lantern/SPEC.md` and its boards still say Capture. This record is what the app says.

## Note, 26 December 2026

`ADR-064-the-light-is-for-every-tool.md` changes three things here. "Took it late" asks what
time, and a time carried forward in the medication log is the usual one: a day marked late
hands on when its dose is usually taken, and not when it was. One marked late before the app
asked hands on its own time only where no other day says what is usual. The row for a tool's
evidence reads "What the evidence says", not "About this tool". And a question that follows
from an answer opens directly under that answer.

It also changes two things in the note above. A day with nothing on it opens on what was
written down, each one tap from today, and no longer offers the inbox. The + saves in
Tasks with no date, and "Inbox" is not a word the app uses.
