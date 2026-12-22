# ADR-054: What the clinician's sheet does on paper

Status: accepted by the owner's delegation, 17 December 2026 (ADR-049) ·
Follows answers 158 and 160 in `design/lantern/QUESTIONS.md` · Amends the
Print section of `07-design-system.md`

## Context

Printing the clinician's sheet for the boards (ADR-048) showed where the
first build's `print.css` and the Print section of `07-design-system.md`
disagree, and four faults on paper that neither mentions.

- The document says "All colour goes to greys". `print.css` prints the mark
  in the letterhead in its own sage and terracotta, with a comment that it
  carries no information.
- The same rule was not applied to the focus dots on "Dose over time", which
  `print.css` leaves terracotta.
- "Cover across the day" at full width could not follow "Dose over time" on
  page one, and left most of that page empty.
- A legend could be parted from its chart by a page break, and "What changed
  in daily life" could be split from its heading.

None of these is a word. Each changes what a clinician is handed, so it is
recorded.

## Decision

**1. The mark in the letterhead is the one exception to greys** (answer 160).
It prints in its own colours where the printer has colour. It carries no
information, so it loses nothing on a grey printer. `print.css` was right and
the document is corrected to name the exception. Everything that carries
meaning still goes to grey.

**2. Four layout rules on paper** (answer 158), none of them to words:

1. "Cover across the day" is held to 82 mm tall.
2. A legend stays with the chart or paragraph above it, and a heading stays
   with what follows it.
3. The focus dots on "Dose over time" print dark grey.
4. "What changed in daily life" is kept whole with its heading and its two
   column headings.

## What this does not decide, and one thing found

- **How many pages the sheet is.** Answer 158 says "the sheet is still four
  pages". That was measured with the body in Instrument Sans. Answer 159 then
  set the body in the system's sans, which is a different face on each phone.
  `design/lantern/app/report.md` measured it again: four pages on A4 and on US
  Letter in a face with Arial's widths, and five on A4 in Inter, where the
  "Day by day" table wraps its times. The two answers cannot both be promised,
  so no page count is written into `07-design-system.md`. The four rules hold
  either way. The count on an iPhone and on an Android phone is to be checked
  on each, and is the owner's to settle if it is five.
- **A record with more daily notes than one page holds.** Rule 4 keeps the
  section whole only while it fits a page. Past that it must break, and its
  column headings must repeat, which the first build's markup cannot do. That
  case is not designed.
- **The year and page numbers** (answer 161) and **the typeface** (answer 159,
  ADR-053). They are specified in `design/lantern/app/report.md`.

## Consequences

- `07-design-system.md`'s Print section gains the exception and the four
  rules.
- `src/styles/print.css` changes when the report is rebuilt, with the print
  snapshot updated on purpose. Nothing in `src/` is changed by this record.

## Note, 22 December 2026: done, with the year and page numbers

The four rules are in `src/styles/print.css`. So are the page numbers of answer
161, as a page margin box, which a browser that does not support one leaves out.
The year is on the three dates of the letterhead, and so on the Family space's
reports, which share it. The heart-rate clause no field could fill is removed
(answer 86).

The Sleep section still prints its table in the first build, because the first
build still asks the questions that fill it. A record holding only times prints
the two lines of answers 81 and 163, and a test holds that. The table goes when
the medication log has its own night (ADR-051).
