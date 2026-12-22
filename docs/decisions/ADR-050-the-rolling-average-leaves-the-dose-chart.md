# ADR-050: The rolling average leaves the dose chart

Status: accepted by the owner's delegation, 17 December 2026 (ADR-049) ·
Follows answers 90, 157 and 96 in `design/lantern/QUESTIONS.md` · Adds a dated
note to the review in `03-scope.md`

## Context

The clinician's report has a chart, "Dose over time", that plots the daily
dose as a solid line and each day's focus rating as a dot. When there are
enough days it also draws a dashed line, the 7-day rolling average of focus,
and its legend gains one sentence:

> Dashed line: 7-day rolling average of focus. A single day's rating moves
> more than the underlying picture does.

The review of September 2026 in `03-scope.md` named this line first among the
"features that enhance the data presented", which is the phrase the MHRA's
guidance uses for what can turn a symptom diary into a medical device. It is
the one series on the sheet that the person did not enter, and its legend says
something about how to weigh it. The review asked for it to be put to a
qualified person by name. Nobody has been found.

The predecessor's legend read "read this, not the dots". The first build had
already softened that to the sentence above. The line itself stayed.

The boards drew the sheet both ways (`design/lantern/app/report.md`). The
owner delegated the choice on 17 December 2026 (ADR-049).

## Decision

**The dashed line and its one legend sentence are removed from "Dose over
time", on screen, on paper and in the text export. Nothing else on the sheet
changes, and no word is added.**

Every mark left on the chart is a number the person entered: the dose, the
focus rating of each day, and the bar for a rough crash day. The legend reads
as it did without the sentence:

> Solid line: daily dose (left scale). Dots: each day's focus rating (right
> scale). Bars below the axis: rough crash days.

Putting the line back would need a qualified reviewer to say so first. Taking
it out does not, because removal is the side further from the line the review
drew.

**One sentence in Before you go changes with it** (answer 96). The note on
flat focus is shown to the person only, on screen, and is never printed. Its
last sentence was:

> If it feels like more has changed than that, it is worth deciding whether
> what you want adjusted is the dose or the timing.

It becomes:

> If it feels like more has changed than that, it is worth saying so at the
> appointment.

The first ending presumed the person wanted something adjusted and named dose
and timing as the things to choose between. Both versions go on the list for
the qualified reviewer, as a courtesy and not a gate.

## What this does not decide

- Whether the app is a medical device. The review's assessment stands, and its
  remaining questions are still owed to a qualified person. They now start at
  the dose chart's juxtaposition of dose and focus.
- The averages in "Where things stand" and in the comparison of doses. They
  are arithmetic on what was entered, stated in words beside the days they
  rest on, and the answers did not touch them.

## Consequences

- `03-scope.md` carries a dated note in its review: item 1 is gone, and the
  reviewer's list changes as above.
- In the code, when the report is rebuilt: the dashed series, the legend
  sentence and the constant for the seven days go from
  `src/modules/medication/reports/doses.ts`, with their tests and the print
  snapshot; and the flat-focus note in `reports/mirror.ts` takes its new
  ending. None of that is done by this record.
- `design/lantern/app/report-sheet-without-average.html` becomes the sheet.
  The sheet with the average is kept only as the record of what was drawn.
- A clinician loses a line they could see by eye from the dots.

## Note, 22 December 2026: done

The dashed series, its legend sentence and its styles are gone from the code,
and the flat-focus note has its new ending. The chart helper lost its trend line
altogether, so nothing else can draw one by accident.
