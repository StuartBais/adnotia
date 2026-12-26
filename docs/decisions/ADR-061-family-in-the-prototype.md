# ADR-061: Family in the prototype, the parent's side

Status: accepted, by the owner's request, 26 December 2026 · Builds the parent's half of
`design/lantern/app/family.md` on a web page, and says where it differs · Amends
ADR-058 (nine tools become ten) and `docs/06-data-model.md` ("Backup file", step 3)

## Context

Told what was left to build, the owner said "Do everything". Family is the largest part
of it. The first build has all of Family, with tests, and
Lantern has drawn it. The owner's delegated answers settle most of it (69 to 78, 119 to
132, 164 to 170), and ADR-052 says what a parent prints.

`CLAUDE.md` asks for a person's approval of anything a child is shown. The owner has not
seen those screens built.

## Decision

**Family is built in two parts.** The parent's side goes in now: the children, what was
noticed and its sheet, routines and the printed schedule, first and then, the star
chart, the pages to read, and the lines for a child on the page for when things are bad.
**The screens a child is handed are not in it.** They are built apart and stay out until
the owner has seen them and said yes. Until then nothing here says the phone can be
handed over: three sentences of the first build that do are cut short, and come back
with those screens.

**It is a tool like the others.** Family is the tenth, in Tools under "For a child you
look after", and on Home once a child is added. The drawing had one row on Me that read
the same whether or not there was a child (answer 69). ADR-058 has since moved every
tool into Tools, and a tool on Me alone would be the one nobody finds. What answer 69
was protecting is kept: Home says "Family" and never a child's name.

**Each page opens on the thing done there** (ADR-059), which moves four things from where
they were drawn:

- What was noticed is written on its own page and not on a sheet over it.
- With nobody added, Family asks for the name and the age straight away.
- There is no "⋯". A child's name, age and Remove are in a fold at the foot of that
  child's page, and a routine's name, when it happens and Delete are in a fold at the
  foot of the routine.
- How sure anybody is of a tool shows until it has been used, as with every other tool.

**A child's routine is not started or ticked** (answer 120), and offers nothing to begin
from: three ready-made routines for a stranger's child would be guesses.

**A star has no Undo** (answer 123 and the rule that the chart only ever adds). Starting
again is asked about first.

**Its sheet covers the last 30 days unless changed,** as drawn. "Since my last
appointment" is not offered, because the date held for that is the adult's own.

**Tiers are shown as the documents propose them,** each with the line that it is a
proposal (answers 124 and 125). None is assigned here.

### How it is held

A child is where schema version 3 puts them: in their own profile, with everything about
them, and nowhere else (ADR-051). There is no migration.

In memory the children sit beside the domains in one state, and are parted from them
again on the way to storage, in one write. Every tool of a child's works through a
**view**: the same state with that child's routines, notes, pair and chart in place of
the person's own. What is written through a view goes to that child and no other. It is
why a child's routine can use the same code as an adult's and not be able to reach it.

What is half typed for a child is kept apart by child as well, and goes when they do.

### Restoring a backup

The rule was that a record in the file replaces the one here with the same key. For a day
of notes the key is the date, so restoring this morning's file in the evening would have
dropped what was noticed since. For a child on both sides, the file's older name and star
count would have replaced the newer.

- **A day whose entries have ids is joined by id.** Everything on either side is kept, and
  the file's copy of an entry stands where both have it. This applies to every day log
  that holds a list, the adult's included.
- **A child's name, age band, first and then, and star chart stay as they are here** when
  the child is already here. A file fills in what is missing. A star that has been given
  is never taken back by a restore.

- **A note moved to another day here stays where it was moved.** The file has it under its
  old day, and is not allowed to put it back there as well.

This is the kernel's merge, so the first build has it too.

## The other way

**Build all of it and hide the hand-over behind a switch.** The code would be live, and
one mistake with the switch would put it in front of a child. A branch cannot do that.

**Keep each child as a separate store.** Nothing could cross by mistake. Undo, drafts,
restoring and two open tabs would each have had to be written twice.

**Put Family on Me, as drawn.** It is the more private place. The owner has asked twice
why a tool was hard to find.

## Consequences

- Family's code is loaded when Family is first opened. What the prototype loads first
  went from 149 kB to about 136 of its 150: the parts of other tools not needed to open
  the app were moved out of the first load to make room.
- The first build changes in three small ways: its observation sheet follows ADR-052, a
  few sentences about the observation log are shorter (answer 78), and a restore follows
  the rule above.
- What the first build already said to a parent is read from its own files. Every line
  that is new, and every one cut short, is listed for the owner in
  `docs/review/family-wording.md`. A clinician has not read the guidance pages, in
  either build.
- Before it was merged, it was reviewed by four agents that had not written it, and each fault
  they found was tried again by another. What they found is
  corrected, each with a test: among it, a sheet that printed blank the first time it was
  opened, and sentences of the first build's that claimed more than
  `docs/04-family-space.md` does. The wording list has those.
- The screens a child is handed are ADR-063, which the owner has approved. The three sentences
  above are whole again with it.
- Looked at in Chromium at two phone sizes, on charcoal and on white. Not tried on a
  phone or with a screen reader, and nobody who looks after a child has tried it.

## Note, 26 December 2026

A child's page now has the parent's four tools first and handing over under them, and a
different order for a child of 12 to 17. Three pages have plainer names. The words are in
`docs/review/family-wording.md`. See `ADR-064-the-light-is-for-every-tool.md`.
