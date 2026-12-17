# Changes the answers imply

17 December 2026. The owner delegated the answers to the 170 questions in
`design/lantern/QUESTIONS.md` (ADR-049). This is the list of concrete changes
those answers imply. **None of it has been done.** It is the next round's
work, in this order: specifications and boards, the prototype, documents, then
the first code that depends on no build route. The numbers in brackets are the
questions behind each change.

Three things hold throughout. A change to a word a clinician reads or a child
sees is made exactly as its answer words it, and no further. No tier is
assigned or changed. An answer the owner overturns takes its changes with it.

## 1. Specifications and boards

### `design/lantern/SPEC.md`

- **Section 3, counting the five choices.** Questions answered in place count
  once; rows under several headings count once; a single control among the
  questions counts by itself; a page filled in every day shows at most three
  questions before its disclosure row (65, 26). Name the paper as the one
  exception to "one right edge" (97).
- **Section 3, compact heights.** Half drawer when two rows fit, otherwise
  folded, in place of the 740 point test (24). A second tier under 600 points
  high (61). The one-line handle carries its first part only beside Undo (63).
  Returning after 15 minutes opens on Today (47).
- **Section 4, the capsule.** The "Stopped" state and its width (16). On a
  sheet: the four things it never covers, and that nothing takes its place
  where it cannot ride (58, 59). One line at 320, and at larger text narrowed
  no further than width 90 (77).
- **Sections 5.1 and 14.** The one-second repeat guard, the half-second guard
  on the Next line, and no tap until drawn (2).
- **Section 5.3.** The note as plain text under an unopened task's steps (22).
- **Section 5.4.** Done on the last step returns to where Focus came from,
  with Undo there (5). Focus returns to the drawer position it was opened
  over, and Me opened from Focus goes back to Focus (7). Paused Focus's line
  is "Paused · title · step n of m" (17). +5 min with no estimate (49). The
  long-step rule: the clock pinned, the step smaller and then scrolling (27).
- **Sections 5.5 and 9.5.** Save's empty state (9). "Saved to today's list"
  (18).
- **Section 5.7.** A clock running at 04:00 with the app open: changes held
  until the next touch and applied with no motion (4). "Grows to 66" (28).
- **Section 5.8.** "+ Add a step" on the running task's page; choices 5 (10).
- **Section 6.** The locked form of the Lock Screen capsule: minutes and bar
  with no words, and "A reminder you set" (139).
- **Section 7.** Rewritten: every scrolling surface ends on a drawn edge with
  solid ground below, places' lists included; no fade over content; a page
  does not settle between lines (68, 33).
- **Section 8.** The reading role, 17/26 at weight 450, white on charcoal
  (75). Times follow the phone's 12 or 24-hour setting, with the fits checked
  (50). The narrow-screen exception for the width axis, floor 95 (62).
- **Section 9.7.** One size for a second line that is words, 15/20; 13/18 only
  for a short value beside a time (76). "Grows to 66" (28). "No title is cut"
  limited to a list at rest (68).
- **Section 9.8.** Undo's rows on the half handle and the Hide band when
  nothing runs; no timed rise (1). A tap while the drawer settles opens
  nothing (3). An open drawer returns to its default after 15 minutes away
  (8). Delete added to the Undo table (11). The Today row of the Undo table
  (18). The one exception to Undo: "Give a star" (123). The places the open
  drawer can be pulled from, after the phone check (14).
- **Section 9.9.** A sheet above y 188 carries no capsule, and the page dims
  under any sheet (71).
- **Sections 9.10 and 9.11.** No tab current under Me; the Me pill's current
  state; "Back" on first-level pages (72).
- **Section 10.** The contents change between half and open is a cross-fade at
  rest (29). The light fades over 150 ms; tab switches fade on both paths; a
  tap's spring is about 350 ms (30).
- **Section 11.** The narrow-screen rule for Pause and Resume as circles (60).
  The long-step rule for Focus (27).
- **Section 12.** The when sheet: never a passed time, the five-minute
  fallback, the row hidden when nothing is left (12); "Pick a day" takes
  effect when a day is picked (13); system pickers (37); "How long" is the
  estimate and the slot's length (51). The crisis page: no "in" or "until" on
  the Next line there (15, 109). Library: six rows with their second lines
  (21, 73, 105). Me: the two doors read the same on and off, and "appear
  nowhere else" means outside Me and the pages behind each door (69);
  Settings is one list (26). The nine undrawn pieces written in (52). What
  Pause means for a routine (53).
- **Section 14.** Mark answered: charcoal (46); the clock left running and its
  one wording (16, 48); Undo's length, the passed slot, routines stopping the
  task, the time box (55). Note that the no-count rule does not reach the
  sheet's record-quality lines (162).

### `design/lantern/board.html` and `shots/`

- Page 8 redrawn with "+ Add a step" (10). Pages 3a and 3b redrawn with a
  note (22). Pages 3b and 6b marked as the alternative not taken (46).

### `design/lantern/PROTOTYPE-PLAN.md`

- The Wake Lock held "while the clock runs" (6). The coming-back row gains the
  drawer's default (8). Section 21 and the Android question updated (54, 153).

### `medication-sleep.md`, its board and shots

- A marked as chosen; B kept as the record; B's undrawn sheets no longer owed
  (79). Counts redone: entry A 5, Before medication 4, a night 4 (65).
- "What actually happened" and "Notes" move behind the disclosure row and stay
  open on a day where one is answered; redraw `05a-entry-end` (82).
- Second lines at 15/20 with rows 64 tall; re-measure every first view (76).
- Inside Sleep, the tier moves out of a row's second line into text under the
  summary, with "Every tier here is a proposal." under each tier drawn
  (103, 104).
- The index row's second line becomes "What you logged, set out for your
  prescriber to read." (94).
- The year rule for the carried date (85). No tab lit under Me and "Back" on
  first-level pages, phones 02 to 04 (72).
- Mark settled: 69, 70, 71, 80, 83, 84, 86, 87, 88, 89. Remove the "proposed"
  marks in section 14, as approved by delegation (78).

### `report.md`, its board, the two sheet files and paper shots

- `report-sheet-without-average.html` becomes the sheet; the with-average
  sheet and phone 10 are kept as the record only (90, 157).
- Path A and preview A marked as chosen; drop screens 16 and 13 and "Page 1 of
  4" for the preview (91, 92).
- The sheet's body in the system's sans; re-render both sheet files, phones 9
  to 12 and 24, and the paper shots (159).
- The year in the range and the Generated line, and "Page n of N" at the foot
  (161).
- Overall gains "Leave this out" as an eighth row; redraw screen 3 (95).
- Before you go: the flat-focus note's new ending; redraw screen 4 (96).
- Daily record's line reworded on screens 1, 17, 20, 21 and 23 (94). The row
  to Before you go is absent under seven days, said in 4.1 (93).
- The fade at a long page's end replaced by the drawn edge (68). Second lines
  at 15/20 (76). No tab lit under Me (72).
- Mark settled: the Sleep section as two lines (81, 163), 97, 98, 99, 158,
  160, 162.

### `library.md`, its board and shots

- Six rows in the Library, with the proposed second line for "Preparing for an
  assessment" and the new line for How we know; redraw phones 1 and 2
  (73, 105, 21).
- A marked as chosen for where an entry lives and for the entry; drop phones
  5, 6 and 12 (100, 101).
- The crisis page reordered and the emergency numbers raised to white 17/26;
  redraw phones 21 to 25, 29 and 31 to 35, and re-measure that a dial number
  rests on the first screen (108, 15). The parent's groups show when a child
  profile exists; drop phone 25 (111). The reading order on the lock (112).
- The assessment page leads with "What seeking an assessment involves"; redraw
  phone 17 and the row's second line (107).
- The two exclusions reworded, and the other lines that point at Medication
  from outside its door; redraw phone 16 (106, 78).
- About: the new point 1, the version line, no mention of anything paid, no
  mention of the two doors; redraw phones 26 and 27 (113, 67).
- A new entry under "What is not here" for why a child's medication is absent
  (126).
- Section 3 drops its 24 pt fade (68). Phone 30 redrawn with the capsule's
  floor at width 90 (77). The reading role on charcoal only (74, 75).
- The notice reads "the person who wrote the tool" (104, 78). Review dates in
  words (78). "Call or text." taken off the list of wording that no longer
  fits (110). The fourth-tier entry stays undrawn (105).

### `family.md`, its board and shots

- B marked as chosen for choosing a child; drop phone 4 (114). A for writing
  an observation; drop phone 12 (115). A for the child's surface; drop phone
  26 (116). No capsule for the child; drop phone 31 (117). `family-07` kept
  only as the record (70).
- Under "Hand to Sam": the second sentence becomes "Your timer pauses while
  they have it."; redraw `family-05`, `-39` and `-41` (129). Add the
  parent-read line "Giving it back needs your passcode, typed." on the
  hand-over page, as proposed wording (119).
- The pause on handing over loses "(proposed)" and gains "does not resume by
  itself" (118). The Reduce Motion sentences for the timer and its row
  (122, 167).
- The Routines page carries its tier sentence and the proposal notice; the
  entry behind "About these tools" prints the documents' proposed tiers with
  the notice (124, 125). The link to the Library's entry on a child's
  medication (126).
- The observations sheet: P2 chosen, with the three further cuts and the year;
  redraw P2 (164, 165).
- Second lines at 15/20 (76). No tab lit under Me, phones 02 to 04 (72).
- Mark settled or closed: 120, 121, 123, 127, 128, 130, 131, 166, 168, 169,
  170. "No sleep mark in the first version" in sections 14 and 16 (124).

### `first-run-lock-backup.md`, its board and shots

- A marked as chosen for first run, the lock and Settings (132, 133, 134).
  First open holds no example data (45).
- The lock's sentence becomes "Adnotia sends nothing anywhere." (67).
- Backups: one line, shown only when a child profile exists, that a backup
  holds what is written about a child; a state for phone 22 (66). Shown as
  typed, with the keyboard rule (141).
- The backup line on Me reworded to give the date; redraw phone 11; strike
  direction B, phone 30 (135).
- Passcode: the phone's own unlock with its fortnightly rule and the places
  the passcode is always typed, and a sentence for the lock on those days
  (136). "After five minutes away" as the default, first in the list; redraw
  phone 20 (137). The Lock Screen switch and its sentence (139). "Six digits
  or more." on both sheets; redraw phone 19 (146).
- "Forgotten it?" loses "proposed, a new decision" from the structure (138).
- Delete everything: remove phone 47, its paragraph, its row in the taps and
  choices tables and the 300 sheet (145). Tasks and routines are deleted where
  they live (144).
- Words for "some of what was saved could not be read", as proposed wording
  (57).
- The fade at a long page's end replaced by the drawn edge (68). Second lines
  at 15/20 (76). No tab lit under Me on Settings pages (72). "Exercise" (73).
- Mark settled: 71, 140, 142, 143.

### `BUILD-PLAN.md`

- Route 1 recorded as the provisional choice, with its two conditions
  (147, 148). The plugins decision (150). The key store and biometrics in the
  first version's native work (136). The note outside the encrypted record
  exists only when the Lock Screen switch is on (139).
- Android: no internet permission, with a build check that fails if the
  finished app lists it (154); exact-time reminders and the fallback, with a
  device check (155); the back gesture against the drawer (153).
- The sheet from the existing report HTML on every route (156).
- A wrapped app must never run two copies against one store (56), must honour
  Reduce Transparency (33), can hold the screen upright (25), and follows the
  phone's clock format (50). Record what the phone checks find (31, 39,
  40, 41).

### `QUESTIONS.md`

- Phone checks to add as numbered items: a Library entry read in a dark room
  (75); the capsule at 320 and at the largest ordinary text size (77); a dial
  link from the lock on both platforms (112); "a child uses the four rows
  without help" (116); the time "Opening your data." takes on the oldest
  phones (137); whether Android's share sheet reports a cancel (142); Voice
  Control under Me (72).
- "Known, and left for later": update for 200% zoom and for sideways (23, 25).

## 2. The prototype (`src/bench/`, `tests/bench/`)

Each with a test.

- **Undo and taps.** No fold and no timed rise when idle; Undo on the half
  handle and on the Hide band (1). Repeat-tap guards and the not-yet-drawn
  guard (2). A tap on a settling drawer opens nothing (3). Delete held for six
  seconds, with the new confirm wording (11). The one-line handle drops its
  second part beside Undo (63).
- **The day and time.** Boundary changes held until the next touch (4). The
  when sheet's default time across midnight, the five-minute fallback and the
  hidden row, tested at 23:40, 01:10 and 03:58 (12).
- **Focus.** Wake Lock released on Pause (6). Return to the open drawer and
  back from Me to Focus (7). "Paused · title · step n of m" (17). The clock
  pinned under a long step (27).
- **The drawer.** Default position after 15 minutes away (8). The fit test in
  place of 740 points, tested at 375 × 667 and a short tab (24). A tap's
  spring at about 350 ms, and the light fading in three places (30).
- **Capture.** Save's empty state (9).
- **Tasks.** "+ Add a step" on the running task's page (10). The note shown on
  an unopened task's page (22).
- **Words.** "Timer stopped" on Today and "Stopped" on the capsule, and the
  Settings row for it removed (16, 48). Routines' helper line and the one
  sentence on a routine's page (20). The Library's sixth row and How we know's
  new line (21, 73, 105).
- **The crisis page.** The order of answer 108, the "Somewhere else" paragraph
  and link word for word from `src/kernel/shell/crisis.ts`, and no countdown
  on the Next line there or under it (15, 108, 109).
- **Layout.** At 200%: stacked pills, the circle Pause, the block scrolling
  from its top, Save inside the right edge; one line under "Left out" that
  other screens crowd past 150% (23). Sideways: the block starts at the top
  and scrolls (25). Resume's circle keeps the white fill (60). The drawn edge
  in place of the dock-line fade (68). Sentence second lines at 15/20 (76).
  No `aria-current` tab under Me, and "Back" (72).
- **Stored data.** Runs that are not a list load as an empty list (57).
- **Android.** A manifest for `/bench/` only, kept out of the main app's
  build, and a line in About's tries (54, 153).
- **Trials for the route.** Root type size from Apple's system-font keyword,
  with the larger-text layout still owed (148).
- **After the phone checks, only if seen:** drop the Hide band's drag (14);
  skip the app's slide on a browser-driven back (31); VoiceOver fixes (32);
  stop the page scrolling under a sheet (34); a touch rule on text (35); drop
  the capsule's name whole (36); restore a cleared picker's value (37); guard
  return on composition (38); remove the two faint effects (41); font loading
  (42); set the focus ring by the last kind of input (64); tune the drawer's
  slop and suppress the tap after a drag (40).
- **Not changed:** 13, 18, 19, 29, 45, 47, 49, 51, 52, 53, 56, 58, 59, 61, 62.

## 3. Documents

Decision records first, before the code that needs them.

- **A record for removing the rolling average** from the dose chart, with a
  dated note in `docs/03-scope.md`'s review: item 1 is gone, and the questions
  for a reviewer now start at the dose chart's juxtaposition. Add the
  Before you go sentence, old and new, to the reviewer's list (90, 157, 96).
- **A record for schema version 3**, setting out both ways first, naming first
  and then and the star chart inside the child's profile, and where the log's
  own win, miss and note live; then a version 3 section in
  `docs/06-data-model.md` (151, 131, 82).
- **A record amending `docs/04-family-space.md`:** exclusion 7, so the parent
  may also print the schedule (169); the sentence that the observation log
  prints the adult report's footer (164); and a dated note that the sleep
  routine pairs with sleep observations by the parent's own words, not a
  field (124).
- **`docs/07-design-system.md`.** Print: the mark in the letterhead is the one
  exception to greys (160); the four layout rules (158); the schedule prints,
  with no letterhead or footer (169). Typography: a dated note that the phone
  app bundles one font file (44).
- **`docs/09-product-brief.md`.** "Everything a person enters stays on their
  phone" and "your data never leaves the device" reworded to what the app
  does (67). Alerts: exact timing on Android and the "about that time"
  fallback (155). Paid extensions: none on Android if the purchase library
  needs the internet permission (154).
- **`docs/review/claims.md`.** The family-routines entry first, with the old
  Established and ADR-044's proposals side by side (125). The tier notice's
  sentence (78, 104). "First entries for Widely used" (105).
- **`docs/review/crisis-numbers.md`.** For each line: takes texts, yes or no,
  and on which number (110). The page's new order, for whoever confirms the
  numbers (15, 108).
- **The paediatric guidance packet in `docs/review/`.** The paragraph on why a
  child's medication is absent (126).
- **A dated note on ADR-048** when the owner answers 149, recording the
  permission and its limits.
- **The roadmap checkpoint.** Whether Android was tried (54); a Mac and two
  developer accounts, asked by name (152); the results of the phone checks.

## 4. The first route-independent code

These are `BUILD-PLAN.md` section 10's steps A to F, with what the answers add
to them. None starts before its decision record.

- **The report.** Remove the dashed series and the sentence "Dashed line:
  7-day rolling average of focus. A single day's rating moves more than the
  underlying picture does." from print and the text export, with their tests
  and the print snapshot (90, 157). Remove the unreachable heart-rate clause
  in `src/modules/medication/reports/levels.ts` and `records.ts`, with its
  tests and any fixture value (86). The year in the header's dates, and page
  numbers (161). The four print rules in `src/styles/print.css`, with the
  snapshot updated on purpose (158). The Sleep section in its two-line form
  from the log's own fields, tested with and without nights (81, 163). Tests
  for days with no name, dose, unit or time in "Dose over time", "Where things
  stand" and "Day by day"; any new wording they force goes to the owner (88).
  The report as data with HTML as its one drawing (156).
- **The data model.** The 2 to 3 migration, keeping keys it does not
  recognise, with tests (151, 131).
- **Strings, when each area is built.** The flat-focus note's ending (96).
  Daily record's line (94). The two exclusions (106). The tier notice, "tool"
  for "module" (104). About (113) and the lock's sentence (67). "Six digits or
  more." (146). The first build's names "Moving" and "Mindfulness practice"
  retired (73), and the eligibility questions for Sleep, Exercise, Mindfulness
  and Preparing for an assessment not carried over (84). The backup nag beside
  the report not carried over (99).
- **Family, when built.** The observations report with its own header and
  footer and the three cuts, with tests (164, 165). The family-routines
  manifest brought into line with `docs/04-family-space.md`, citing ADR-044
  decision 6 (125). A test that the child's surface draws its words from the
  first build's strings unchanged (170). The gate takes the typed passcode
  only (119). Entering the child's surface pauses the running task, and
  nothing resumes by itself (118).
- **The lock and backups, when built.** A failed passcode change leaves the
  document byte-identical (140). The backup date moves on hand-over, not on
  cancel (142). The app never drops what it cannot read (57).
- **Interfaces for the native side.** Printing, the Lock Screen bridge and the
  key store with biometrics, as small plugins written here (150).
- **Waiting on the owner's yes:** the Capacitor trial on a branch that is
  never merged, Android first (149).
