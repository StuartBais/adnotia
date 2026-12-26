# ADR-047: Lantern, with the Now capsule

Status: accepted by the owner's delegation, 17 December 2026 (ADR-049) ·
proposed November 2026 · The owner chose this direction and, asked to confirm
the board, delegated the answer. It supersedes ADR-045's direction and type and
keeps ADR-045's palette. See the note of 17 December 2026 at the foot.

## Context

ADR-045 chose the Bookmark Edition, and the benchmark prototype was built in it
so the owner could try it (`src/bench/`, at `/bench/` on the site). The owner
tried it and set it aside: "Not sold", and then "the design is not what I
really want". The palette was liked. The look was not.

Ten new directions were drawn (`design/explore/`). Each was briefed from four
research sweeps, built and reviewed by two different agents, and scored by
three agent judges. The judges are agents, not people, so the scores were a
first sort and nothing more. The owner looked at all ten and chose:

> Lantern, but with Glasshouse's pinned now capsule.

Lantern ranked first overall. Its weaknesses were that Today and Focus looked
almost the same, and that the rest of the day was hidden in a drawer, which
risks out of sight, out of mind. Glasshouse was the easiest to use and the
least distinctive. Its idea was a "Now" capsule docked above the tabs on every
screen, which answers what is happening now and how long is left, in the same
place wherever the person is.

`design/lantern/` develops the combination: a specification (`SPEC.md`), a
board of phones and the Lock Screen (`board.html`), and their renders
(`shots/`). It was written, drawn, and judged through several rounds by agents
for faithfulness to the owner's words, ease of use for an adult with ADHD, and
craft.

## Decision (proposed)

**The direction is Lantern, with the Now capsule.**

- **Today is the lantern.** A dark charcoal canvas is lit by one sentence: the
  step the person is on, in very large white type. One terracotta bar burns
  down beneath it, with the minutes in words ("18 min left of 25 · ends
  10:23"). The rest of today waits on a light stone drawer below, folded to
  one Next line that is always visible.
- **Everywhere else, the same step travels as a capsule.** On Tasks, Routines,
  Library, Me, a task opened and the open drawer, the step is folded into a
  charcoal capsule holding the step, the bar and the minutes left. One tap
  opens Focus. The capsule is hidden wherever the lit step is already on
  screen, and when nothing is running.
- **The capsule has one fixed place.** It sits on a dock line above the drawer
  and the tabs, with the capture button beside it, the same on every screen.
  Capture is one tap from anywhere and never moves.
- **Focus is told apart from Today.** Focus has no tabs and no drawer, a bar
  that runs the full width, "+5 min", and a context line that names it.
- **Outside the app it is the same object.** The Lock Screen Live Activity and
  the Dynamic Island carry the step, the bar and the minutes, with Step done
  available without unlocking.

**The palette is ADR-045's, with charcoal promoted.** In the Bookmark Edition,
charcoal was ink on white paper. Here it is the ground of the present: Today,
Focus, the running task's page, the capsule and the Live Activity. Stone holds
the rest of the day. Lantern's ash, and mixes of ash over charcoal, carry
secondary text and controls on the dark ground. The measured ratios include
white on charcoal 15.3, ash on charcoal 6.9, terracotta on charcoal 6.3,
charcoal on stone 13.4 and muted on stone 5.9. Terracotta is never text on a
light ground and never carries white text. The full token table, with every
pairing measured, is section 7 of the specification.

**Type is one sans face, and the serif is gone.** The board uses Instrument
Sans (SIL Open Font License, variable width and weight). It is proposed, not
confirmed. The app will bundle the font file with its licence beside it and
make no request for it.

**The rules from the product brief stand.** They came from guidance and
findings rather than taste:

- time is a bar, a number and an end time;
- the step outranks the clock;
- capture never loses a person's place;
- there is no red, no "overdue", no count of what was not done, and no streak;
- nothing is carried by colour alone;
- text contrast is at least 4.5:1, measured from pixels;
- touch targets are at least 44 pt;
- a screen offers no more than five main choices.

The specification shows each of these screen by screen.

## Still the owner's to decide

- **Charcoal or white for the other places.** Tasks and a task's page are drawn
  both ways (3a and 3b, 6a and 6b). Charcoal leads, because it is Lantern as
  chosen. White makes the capsule the one dark thing on screen.
- **How the app behaves.** Section 14 of the specification lists each decision
  with a proposed answer:
  - what happens to a timer that is left running;
  - how long Undo stays;
  - where a timed item goes when its slot passes;
  - whether starting a routine stops the running task;
  - whether the time box belongs to the task or the step.
- **The typeface.**

## What this is not

- It is not a claim that a dark screen, this palette or this typeface helps
  attention. The research found no evidence that any of them does, and the
  Library and the store listing must not say so.
- It has not been tried on a phone or with a screen reader. The board is a
  drawing, and the judges who scored it are agents.
- It is not a finished design system. The specification lists the screens it
  describes but does not draw, and the things it leaves out on purpose.

## Consequences

- The benchmark prototype is rebuilt in this direction, so the owner can hold
  it rather than look at a picture of it. It stays plain web code under its own
  storage key, linked from nowhere, and building it commits to nothing,
  including how the phone apps are built (`09-product-brief.md`, "The phone").
- When this record is accepted, the Design section of `09-product-brief.md` is
  rewritten from the specification, and `CLAUDE.md` points here instead of at
  ADR-045. Until then the brief carries a note pointing here.
- The design boards in `design/` load their typefaces from Google Fonts when
  opened, and the PNGs are the record. Nothing in `design/` is built or shipped,
  and the app makes no request.

## Note, 27 November 2026: the prototype follows this design

The status above stands: this direction is proposed, and the owner has not
confirmed it. What changed is that it can now be held.

- **`/bench/` follows this design.** The benchmark prototype was rebuilt
  from `design/lantern/SPEC.md` (draft 6) and the board, in chunks 0 to 7 of
  `design/lantern/PROTOTYPE-PLAN.md`: Today, the rest of today, Focus,
  capture, Tasks, a task's own page and its sheets, Routines, the Library and
  Me, on the real task model, with the Reduce Motion path and the animated
  one. Running a routine (chunk 8) is left out by the plan's default 10. It is
  still plain web code under its own storage key and linked from nowhere.
  What it leaves for the owner is in `design/lantern/QUESTIONS.md`.
- **The font is vendored as a trial**, as the decision above said it would be.
  - File: `src/bench/fonts/InstrumentSans-latin.woff2`, Instrument Sans
    version 4 as served by Google Fonts, the `latin` subset as one variable
    file with a width axis (75 to 100) and a weight axis (400 to 700).
  - Source: Google Fonts' own file for that subset, downloaded on
    25 November 2026; the URL and the steps are in
    `src/bench/fonts/README.md`.
  - sha256: `19f8ec3200550a11859c7e52d7378354bf71bc6dd0441fdde79b9a660513f5e4`.
  - Size: 57,100 bytes.
  - Licence: SIL Open Font License 1.1, in `OFL.txt` beside the file. The
    build copies it to `/bench/OFL.txt`, so the deployed copy carries it too.
  - It is served from the site's own origin under `font-src 'self'`, and
    nothing outside `src/bench/` uses it. The typeface is still proposed.
- **The prototype's budget.** `npm run budget` reports `/bench/` at 123.4 kB
  gzipped, fonts as served, against a budget of 150.0 kB: the font 55.8 kB,
  the script 52.2 kB, the stylesheet 9.0 kB, the crisis lines it shares with
  the app 5.9 kB and the page 0.6 kB. The home-screen icon is not counted,
  because it is fetched only when the page is added to the home screen.

## Note, 16 December 2026: a round of fixes to the prototype

The status above stands, and nothing in the design changed. This round fixed
rough edges in `/bench/` that did not need the owner's decision. The note
above is left as it was written.

- **Keys and screen readers.** After a sheet closes, the focus ring shows for
  a person using keys and not after a tap. A row's name now comes before its
  tick ring. A ticked row in the rest of today says "done", as Tasks does,
  and Home and End work on a switch.
- **Small screens.** Every screen holds at 320 by 568 points, by rules the
  specification does not draw: Pause as a circle, Today without its note
  line, a smaller step in Focus. A long title is cut with an ellipsis and
  keeps its Now tag. A capsule riding a sheet stays off the header row, a
  page's title, the Tasks switcher and a place's helper line. Nothing at rest
  moved at 390 by 844.
- **Two tabs and stored data.** A tab that only went from page to page no
  longer stops another, and a tab opening another's change keeps its own
  place and the words being typed. Each stored task and routine is read on
  the way in, so a damaged copy opens. The dated note on ADR-016 has the
  detail.
- **Settings.** The page is one list of four rows, which keeps it within
  five choices, and a test now counts the choices on every screen.
- **The prototype's budget.** `npm run budget` reports `/bench/` at 125.8 kB
  gzipped, fonts as served, against a budget of 150.0 kB: the font 55.8 kB,
  the script 54.2 kB, the stylesheet 9.3 kB, the crisis lines it shares with
  the app 5.9 kB and the page 0.6 kB.

What it leaves for the owner is in `design/lantern/QUESTIONS.md`, questions
56 to 64, and what is still rough is under "Known, and left for later" there.
Not checked in WebKit, with VoiceOver or on a phone.

## Note, 17 December 2026: confirmed by delegation

Asked to answer the questions in `design/lantern/QUESTIONS.md`, the owner said
"Just answer them with what you think is best". ADR-049 records the answers.
For this record they mean:

- **The direction is confirmed** (question 43), as the board draws it. The
  word "proposed" in the body above is left as it was written.
- **Charcoal for the other places, with no switch in the app** (46). The white
  pages (3b, 6b) stay on the board as the alternative not taken, and the
  prototype keeps its White setting for comparing.
- **The typeface is Instrument Sans, bundled** (44), subject to the phone
  check in question 42.
- **How the app behaves** follows section 14's proposals (55), with one
  wording for a clock the app closed and no setting for it (16, 48).

The owner has still not tried it on a phone, and may overturn any of this with
a dated note here and on ADR-049.

## Note, 26 December 2026: five faults corrected in the prototype

- **When storage refuses what was entered, the app says so on every screen** until it has been
  saved: "Not saved yet. Keep this open." Where the browser keeps nothing at all it says
  "Nothing here is being saved." Me offers to try again, and a backup. Before, a full or
  blocked browser lost what was typed and said "Saved". Storage that is only full is
  recognised as holding what is already in it.
- **Beside Undo, a bare "Saved" says what was saved** on a short screen (the note on answer 63).
- **The choice between Inbox and Today in the capture sheet is whole** on a phone 320 wide.
- **The entry for planning gives the evidence `docs/02-evidence-rubric.md` gives.** It had cited
  another review, and more than that one supports.
- **The clinician's record is no longer called one page.** It is several.

The words of the first are proposals, and so are the sentences of the last two.

## Note, 26 December 2026: the light outside Tasks

This record puts the lantern's light on Today and in Focus, and the rest of the app was
drawn without it. `ADR-064-the-light-is-for-every-tool.md` lights what is running in every
tool, and Home and a tool's opening question, and makes the tab bar charcoal outside
Tasks. The palette, the type and the capsule are as they are here.
