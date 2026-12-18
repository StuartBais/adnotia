# ADR-052: What a parent prints

Status: accepted by the owner's delegation, 17 December 2026 (ADR-049) ·
Follows answers 164, 165, 169 and 124 in `design/lantern/QUESTIONS.md` ·
Amends `04-family-space.md` and the print rule in `07-design-system.md`

## Context

Three sentences in `04-family-space.md` no longer match what was decided for
Family, and each was written before the product brief.

**The observation log's footer.** The document says the log prints "with a
coverage line … and the same record-quality footer the adult report uses".
The first build did that literally, and the result on six entries was drawn
and read (`design/lantern/app/family.md`, section 12). The adult report's
footer and header put these lines on a sheet about a child:

- "6 of 27 days logged (22%)", and "Note: 21 days in this range have no entry,
  so the figures below rest on a partial record." Both count days on which a
  parent wrote nothing about a child. An observation log is not a daily
  record, and a count of its empty days is the app having a view about how
  often a parent ought to write.
- "About this record" over "These entries pre-date this version of the log, so
  their timing was not recorded." That is untrue of observations, which carry
  no time of writing at all.
- "Kept in Adnotia, a self-managed daily log on the patient's phone,
  unverified. Ratings are self-reported and recalled at the end of each day.
  This section is shown to the patient too." There is no patient, no rating
  and no end-of-day recall here.

**The printed schedule.** Exclusion 7 says the Family space never "exports or
shares a child's data except by the parent printing a form or the observation
log", and `07-design-system.md` says only the three named reports print. The
brief, which is later, says "A printed schedule is a first-class output" and
that "routines print". The schedule was drawn as a page for the fridge or the
bedroom door.

**The sleep routine.** The document describes it as a "Bedtime routine builder
plus the child sleep observations in the log", which reads as two pieces of
machinery: a builder of its own, and observations marked as being about sleep.

## Decision

**1. The observation log prints a header and footer of its own** (answer 164,
the sheet drawn as P2, with the cuts of answer 165). It does not carry the
adult report's record-quality footer, and neither the sheet nor the page in
the app shows a count of days.

Only lines and parts of lines are removed from what the first build prints.
No word is added. What is left around the entries is:

- the range, in the device's form with the year, and nothing after it;
- "Generated Tuesday, November 24, 2026 from a self-kept log.", which was
  "from a self-kept daily log.";
- the coverage line, "6 entries across 4 weeks: at home, at school, out and
  about and with family or friends.", which read "from at home". The colon is
  the one mark the first build did not print;
- "Nothing here is scored or rated, and the entries are chosen by the parent
  rather than prompted by the app." The sentence before it, "Written by a
  parent at the time or shortly after.", is removed, because an entry can be
  dated a month back.

The child's nickname stays off the sheet. A clinic needs a real name, which
the app does not hold, and a parent writes it by hand.

**2. A parent may print the child's schedule** (answer 169). Exclusion 7
becomes: "Exports or shares a child's data except by the parent printing a
form, the observation log or the child's schedule."

The printed schedule carries the nickname, each routine's name and its steps.
Every word on it is the parent's, and none is the app's. It has no letterhead,
no footer, no date, no minutes or times, and no ring to tick: a printed ring
is a tick, and whether anything is ticked for a child is a question the
answers left closed for the first version (120). A family that wants ticks can
draw them. It is not a report, and it is not a clinician's page.

**3. The sleep routine is a routine named Bedtime** (answer 124). It has no
builder of its own. An observation is not markable as about sleep in the first
version; a parent who wants the two read together writes "at bedtime" in their
own words. A sleep mark would be a new field on the log, and a field invites a
tally.

## What this does not decide

- Any tier. The sleep routine's proposed tier and the aids' are as
  `04-family-space.md` and ADR-044 state them, awaiting a second reader, and
  this record does not touch the table.
- The first open question in `04-family-space.md` about a child's own
  check-in, and whether a step is ever ticked.
- That a saved backup holds a child's profile. That was always so, and answer
  66 has the Backups page say it. It is the parent's own encrypted file, and
  exclusion 7's wording is left to cover printing only.

## Consequences

- `04-family-space.md` is edited in four places: the observation log's footer
  sentence, the note on the sleep routine, exclusion 7 and the architecture
  note on the schedule. The coverage example quoted beside the footer
  sentence is reworded to the form of answer 165's line, "14 entries across 6
  weeks: at home and at school".
- `07-design-system.md`'s print rule names the schedule as the one thing that
  prints without being a report.
- When Family is rebuilt, the observations report gets its own header and
  footer in the report engine, with tests for the lines above and for the
  absence of every line removed. The first build's sheet still prints the
  adult footer until then.
- A schedule on a fridge is a child's nickname and routine on paper in a
  shared room. That is the parent's choice each time they print, and nothing
  prints by itself.
