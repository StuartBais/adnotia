# Adnotia roadmap

Status: draft 0.1 · September 2026 · Milestones are sequential. Each has a definition of done. Do not start the next until the current one's tests pass.

## Implementation checkpoint

**Superseded in direction, 14 November 2026.** ADR-043 and ADR-044 record the
owner's decision to rebuild as a phone app around shared domains, and what the
research settled. Everything below describes the first build and stays as its
record. Where things stand now, refreshed 26 December 2026:

- Done: the decisions (ADR-043, ADR-044), the research report and its notes,
  the full licence text, and two corrections to the evidence documents.
- Also done: the product brief (`09-product-brief.md`) and the design
  direction and palette of ADR-045. The owner tried that direction in the
  prototype and set it aside; the palette stays.
- All five handoff tasks in `docs/handoff/copilot-tasks.md` are done: the task,
  routine and options models in `src/domains/`, schema version 2 holding them
  (ADR-046), and the review packet in `docs/review/`. The prototype below is
  the only interface that uses the domains so far.
- The design is Lantern, with the Now capsule. `design/lantern/` holds its
  specification (`SPEC.md`), the board of phones and the Lock Screen
  (`board.html`) and their renders (`shots/`). ADR-047 records it, and is
  accepted by the owner's delegation (ADR-049, 17 December 2026).
- The benchmark prototype is rebuilt in that design (brief, order of work item
  3), from `design/lantern/PROTOTYPE-PLAN.md`. The code is in `src/bench/` and `src/app/`, its
  tests in `tests/bench/`, and it is served at `/bench/` on the site, merged
  into `main` on 27 November 2026. It began with Today, the rest of today, Focus, capture, Tasks, a task's own
  page and its sheets, Routines, the Library and Me, on the real task model,
  with a Reduce Motion path and an animated one; what it holds now is further down. Since 22 December 2026 it is
  what `adnotia.com` opens (ADR-056); the first build stays at `/app/`. It bundles Instrument Sans as a trial, recorded in a dated
  note on ADR-047. It is still plain web code with no framework, so trying it
  commits to nothing, and it keeps its data under its own storage key.
- A round of fixes on 16 December 2026 dealt with the rough edges that did
  not need the owner: keys and reading order, small screens, two tabs and
  damaged stored data, and the count of choices on Settings. A dated note on
  ADR-047 lists them. They are in `main` and on the site.
- The rest of the app is drawn in Lantern, 16 December 2026: the medication
  log and sleep, the report for a clinician, the Library and its evidence,
  Family and the child's surface, and first run, the lock and backups.
  `design/lantern/app/` holds a specification, a board and a picture of every
  phone for each, and `index.html` there shows them all with the
  recommendation for each choice. `BUILD-PLAN.md` beside them compares the
  three ways to build the phone apps and decides none. ADR-048 records it, accepted
  by the owner's delegation (ADR-049). It is drawings only: nothing in `src/` changed, and it adds
  questions 65 to 170 to `QUESTIONS.md`, with what a clinician is handed and
  what a child sees under "Wording to approve".
- The questions are answered, 17 December 2026. Asked to answer the 170
  questions in `design/lantern/QUESTIONS.md`, the owner said "Just answer them
  with what you think is best". Each now carries an answer and a reason, taken
  by best judgement, and ADR-049 records the ones that matter most. ADR-047
  and ADR-048 are confirmed on those terms. Every answer stands until the
  owner overturns it. `design/lantern/app/CHANGES-FROM-ANSWERS.md` lists what
  they change.
- That list is done as far as its first three sections, 18 and 22 December
  2026, and is in `main` and on the site. Lantern's specification and first board,
  and the five areas' specifications and boards, are redrawn to the answers:
  each choice shows the direction chosen, and the direction set aside is off
  its board with one line left to say it was drawn (git history holds it).
  The prototype follows the answers that reach it, each with a test. The
  decisions the answers needed are recorded: ADR-050 (the rolling average
  leaves the dose chart), ADR-051 (schema version 3), ADR-052 (what a parent
  prints), ADR-053 (one bundled font file), ADR-054 (the clinician's sheet on
  paper) and ADR-055 (the app says what it does, and two Android limits), with
  the numbered documents amended to match. Those records decide; the first
  build's report, stylesheet and data model are unchanged, and each document
  says so where it applies. The change list carries a state for every item.
- Finished on 22 December 2026: `BUILD-PLAN.md` opens with what the answers
  settle, `QUESTIONS.md` says what has been built and which pictures have gone,
  and `docs/review/notes-from-the-answers.md` gives the reviewers what the
  answers add. The three faults this page listed as known and not corrected are
  corrected too (below). The last thing owed from the list, the larger-text layout in
  the prototype (148), was built on 26 December. It decides nothing until a phone has
  been tried.
- Found in doing it, for the owner: on the clinician's sheet the system's
  sans and "four pages" do not both hold on every machine (answers 158 and
  159), so the page count wants taking from a real phone; answers 52 and 72
  disagree on whether a tab is current under Me, and the specification follows
  72; and each area's specification lists the wording that no answer gave
  word for word, marked as proposed.
- Waiting on the owner: reading the answers listed under "Look at these first"
  at the top of `QUESTIONS.md`, which change what a clinician is handed, what a
  child sees, a privacy claim or the reading of a hard rule; and trying
  `/bench/` on the iPhone, in Safari and from the home screen. Three facts were
  answered on the owner's behalf and stand until corrected: no Android phone to
  hand (54), no Mac (152), and Capacitor not installed for now (149).
- The build route is provisional: wrap the web code (item 2, question 147).
  It holds if the home-screen copy feels like an app and the text follows the
  phone's text size (148); otherwise React Native. What a web page cannot show
  at all is listed in About this prototype and in section 20 of the plan.
- The clinician's report is done, 22 December 2026: no rolling average (ADR-050),
  the print rules, the year and page numbers (ADR-054), and no heart-rate line.
- Schema version 3 is written (ADR-051), 22 December 2026. The medication log
  holds everything its report reads, including a night of its own, and reads no
  other tool; the Sleep section is two lines. Nights kept only in Sleep are no
  longer on the clinician's sheet, which is what ADR-044 decided.
- The code that is the same on every route is done, 22 December 2026
  (`BUILD-PLAN.md` section 10, A to F). The report is assembled as data and
  drawn from it. The backup file is specified in `10-backup-format.md`, with
  fixed files to open. `src/app/` holds the app's rules, words and design values,
  moved out of the prototype, and `phone.ts`, the list of what the app asks a
  phone for. `npm run check` reads Swift and Kotlin once there is any, and
  fails on a GPL or AGPL dependency.
- The medication log is in the prototype, 22 December 2026, the first area of the
  rest of the app built in Lantern (`design/lantern/app/medication-sleep.md`). It
  is behind Medication in Tools and off until the person says yes. (It had no passcode
  then. ADR-060 gave it one.)
- The clinician's sheet is in the prototype, 22 December 2026, under Daily record in
  the log (`design/lantern/app/report.md`). It is the first build's report engine and
  prints the same document: on A4 and on Letter, in Chromium, the text and the page
  count matched the first build's exactly. Both have been printed only from Chromium.
  On Letter the cover chart does not fit under the dose chart and starts page two,
  in both builds; ADR-054 aimed for page one. The area is loaded when Medication is
  opened and not before, which is how the next areas can be added within the budget.
- An ADHD helper made of tools, 23 December 2026 (ADR-058), which replaces most of
  ADR-057 of the day before. The owner said it still felt like a task app with tools
  added to it. The app opens on what would help right now; Tools holds nine, all free
  and open from the start, with Tasks as one; Learn holds the evidence. Built with it:
  the Focus timer, If-then plans, Mindfulness, Exercise, Preparing for an assessment
  with its sheet, and making and running a routine. It was not drawn first, so the
  boards in `design/lantern/` show the earlier front. Not built: thinking through a
  problem, which has no tier. (Family was not either, until ADR-061.) Routines has no evidence tier for adults, and the app says so.
- Every tool gone over for somebody opening it for the first time, 23 December 2026
  (ADR-059), after the owner found each a little confusing and Medication the most.
  Each now opens on the thing done there. Medication asks what is taken once and then
  opens on today; the clinician's sheet has not changed. Looked at in Chromium at two
  phone sizes; not tried on a phone or with a screen reader, nor by anybody new to it.
- A passcode and backups in the prototype, 23 December 2026 (ADR-060), as
  `design/lantern/app/first-run-lock-backup.md` draws them and on the kernel's own
  encryption. Tried in Chromium on charcoal and white at two phone sizes. Not tried on a
  phone: how long unlocking takes there, and whether iPhone's share sheet opens on the
  first tap, are both unknown.
- Family is in the prototype, the parent's side, 26 December 2026 (ADR-061): the children,
  what was noticed and its sheet, routines and the printed schedule, first and then, the
  star chart, and the pages to read. It is the tenth tool. Everything new it says
  to a parent is in `docs/review/family-wording.md`, as a proposal. A restored backup no
  longer drops what was written since it was made, in both builds. Room was made in what
  the prototype loads first. Looked at in Chromium at two phone sizes; not tried on a phone,
  with a screen reader, or by anybody who looks after a child.
- The screens a child is handed are in the prototype, 26 December 2026 (ADR-063), approved by
  the owner that day. `docs/review/child-screens.md` shows every one. Handing over seals
  everything as the lock does, so what a child holds is a copy of their own four things and
  nothing else. Seen in Chromium at three phone sizes and four sizes of text. Not tried on a
  phone, with a screen reader, or by a child.
- The prototype's text and layout follow the phone's own text size, 26 December 2026
  (ADR-062), up to about twice the ordinary size. Seen only in Chromium with the size set
  by hand. Five faults were corrected the same day (the note on ADR-047): the one that
  mattered is that the app now says so when the browser will not save what was entered.
- Every tool in the prototype has one look and one way of behaving, 26 December 2026
  (ADR-064), after the owner asked for it to be improved. Each opens on its first question,
  what is running is lit, and a timer, a practice and a routine end the same way. Medication
  asks for one dose for the day and what time a late one was taken; the sheet for a
  prescriber is held to what it was by a test. Tasks opens on what was written down. Back
  returns to the place left. AI agents that had not built it went over it before it went
  live; no person has. Seen in Chromium only: not tried on a phone, with a screen reader, on
  paper, or by anybody new to it.
- Next: the route. It needs the owner to try `/bench/` on the iPhone. The owner has
  said yes to a Capacitor trial for Android (149); it is on a branch of its own and
  builds, and has not been seen running: the only emulator available here cannot run
  Android's web view, which crashes in a one-line test app as well. It needs a real
  Android phone. Until then, the next code that wastes nothing is another area.
- Waiting on a person: a second reader for evidence tiers, who now has
  `docs/review/claims.md` to work through, and for the tier Family's routines
  entry prints (125) and the fourth tier's first entries (105); someone to confirm the crisis
  numbers in `docs/review/crisis-numbers.md`; and the regulatory and
  store-policy review for an app with a child's surface.

Milestones 0 to 7 and 9 are built and their gates pass. Milestone 8 is partly
done, and what remains of it is mostly review by a person rather than code.
Refreshed 2026-09-09.

**No figures are quoted here on purpose.** This section has carried a test count,
a bundle size and a list of unsigned commits twice, and been wrong about all
three within a day both times — a roadmap that says a thing is unbuilt when it is
built is worse than one that says nothing. The current numbers come from
`npm run check`, `npm test` and `npm run budget`, which are three commands and
cannot go stale.

### Done since the last checkpoint

- A persistent development notice on the welcome page and adult/parent shell,
  including first run, states that the version is unreleased and breaking changes
  are possible, with a link to the changelog. It does not print or add links to the
  handed-over child surface.
- Report parity against the monolith was reached, every remaining difference
  recorded and argued, and none left open. The tests that proved it were then
  removed with the rest of the v0 compatibility (ADR-042).
- The Library, the exclusion entries, About, the crisis page, and the parent
  guidance pages. The screeners are built and **not offered**: they are not ours
  to reproduce, see ADR-023.
- The whole Family space: profiles, the parent gate, the handed-over surface,
  the observation log, routines and the reward chart.
- Planning, mindfulness, exercise and preparation.
- The accessibility audit, the performance budget in CI, the regulatory and
  children's-code review, and the citation identifier pass.
- Milestone 9's navigation and check-in rework.
- A focus timer in `planning`, and linking between its tools, which Milestone 3
  did not ask for. The timer is the first thing in the build that needed an
  argument for why it is not a guilt mechanic rather than an assurance that it is
  not one; ADR-038 is that argument, and the test that holds it is named there.
- The clinician's sheet: a letterhead carrying the mark, the name and the
  provenance line, and a page of its own rather than the foot of the Records tab
  (ADR-034).
- What a browser extension can see is said, not detected: on the welcome page,
  in About, and as a third first-run step that offers a passcode. ADR-039,
  amending ADR-007.
- The store persists when the page is hidden or unloaded, so the last
  half-second of edits before a tab closes or a phone suspends the app is no
  longer lost. Best effort, and the limit is written in the handler.
- A backup download's object URL outlives the click by a second.
- The welcome page's screenshots are reproducible run to run; ADR-037 records
  the claim and the measurement that made it true.
- The deploy is gated on CI. Cloudflare builds from `release`, which only the
  `promote` job moves, by fast-forward, after every gate passes. No Cloudflare
  credential exists in GitHub. ADR-040, amending ADR-009, which now also records
  how the deploy runs and why `wrangler` is a devDependency.
- The README describes what is built, by space, and what is not.
- Backups can no longer be sealed with a passphrase that would not survive being
  stolen, the work of turning a passcode into a key roughly doubled, and the
  envelope header is authenticated so a stolen file cannot be edited to make
  attacking it cheaper. ADR-041, amending ADR-007.
- The v0 import, the v1 envelope and the parity suite are gone, before release
  and while there was no data anywhere in either format. ADR-042.
- The edge was checked against the source for the first time, and was wrong:
  Cloudflare's Bot Fight Mode was injecting a script into every page. The CSP
  refused to run it, so nothing executed, but the served document was not the
  built one. It is off, and both documents are now byte-identical to `dist/`.
  ADR-009 records the method, which is a two-line `curl | diff` anyone can rerun.
- ADR-040's gate is configured as well as written: Workers Builds' production
  branch is `release` and its build command no longer re-runs the gates.
  Confirmed 2026-09-09.

### Known wrong, and corrected 22 December 2026

Three faults found in the September 2026 review.

- **About said the passcode does not work from disk.** It does. Confirmed in
  Firefox 162 and in Chromium, and by setting a passcode in the built single file
  opened from disk, reloading and unlocking. Safari has not been tried. See the
  note on ADR-003.
- **The extension claim about file URLs was Chrome's alone.** About now names
  Chrome. See the note on ADR-039.
- **A reload just after setting a passcode at first run** could leave an
  encrypted document with first run unfinished, and the step then said, untruly,
  that nothing had been encrypted. First run is now saved at once, and the step
  is not offered when a passcode is already set. A test holds each.

### Still incomplete

- **Blocked on a person, not on code.** No evidence tier has been confirmed by
  anyone other than its author, which the rubric requires. No citation has been
  read against its original — the September 2026 pass resolved every identifier
  and checked no claim. The crisis numbers have not been confirmed against each
  organisation's own site. The paediatric guidance has not been read by a
  clinician. Permission to reproduce either screener has not been sought.
- **The site's own launch review.** The host itself is done: `adnotia.com` is
  live and ADR-040's gate is configured. What is unfinished is the paperwork the
  site rather than the app owes. ADR-035 lists the operator confirmations the
  About page's site statement depends on, and `03-scope.md` asks for a
  standard-by-standard Children's Code assessment of the distribution site before
  launch. Neither is code, and neither has been started.
- **Release tagging and publishing both artefacts.** `05-architecture.md`
  "Release" says: tag, CI builds both outputs, attach `adnotia.html` to the
  release. CI uploads the single file as a workflow artefact and nothing yet
  turns a tag into a GitHub release. `package.json` is at 0.0.0, About links to
  `/releases`, which is empty, and `CHANGELOG.md` has one "Unreleased" section
  waiting for a version.
- Screen-reader testing on real iOS and Android devices. No automated check
  substitutes for it.
- **Verified by hand, and holding.** The three paths where a defect costs most
  were driven end to end through the built single file in September 2026: the
  passcode round trip (encrypted at rest, wrong code rejected with nothing
  changed, right code restores everything), the backup round trip (encrypted
  file, storage cleared, restored into a fresh app, and a wrong passphrase
  leaving the document byte-identical), and the child hand-over (refused without
  a passcode, four cards, no tabs, no text input, no route to adult data, and a
  wrong code keeping you in). Nothing was found. The kernel suite already covers
  all of it; this was a check that the assembled build agrees.

### Decisions waiting on a person

None of these is for an agent to take. Each is a "stop and ask" item under
`CLAUDE.md`, written here so the question is not rediscovered from scratch.

- **The dependency list.** `CLAUDE.md` permits five and `package.json` holds
  ten. jsdom, prettier and the two `@types` packages are implied elsewhere in
  the same file, and `wrangler` is argued in ADR-009. Widen the list, or not. A
  linter is the piece of `npm run check` still missing, and it is a dependency.
- **The screener items in git history.** ADR-023 removed the ASRS items from
  the tree; they remain in history. Purging is a rewrite of `main`, and under
  ADR-040 a rewritten `main` makes the promote job fail on purpose, so it needs
  doing deliberately and once, with `release` reset by hand afterwards.
- **The open questions** at the end of `01-module-contract.md` and
  `04-family-space.md`: an adolescent space, a child's own check-in, a second
  carer merging entries, and country-specific instruments.
- A stray `copilot/fetch-cloudflare-setup-instructions` branch on the remote,
  to delete or keep.

### Next steps, as options

In the recommended order, and each sized so it can be picked up cold. The
dashboard settings that made ADR-040 true were the entry above this one and are
done; what is left is a choice.

1. **Close "Known wrong".** Done, 22 December 2026.
2. **A release workflow.** An agent, a session. On a `v*` tag: run the gates,
   build both outputs, create a GitHub release with `adnotia.html` and a zip of
   `dist/` attached, and move the changelog's "Unreleased" under the version.
   Then tag `v0.1.0`. This finishes the code side of Milestone 8.
3. **Review packets.** An agent prepares, a person reviews. The human-blocked
   items stall because nobody has been handed something to review. From the
   Library entries as built, produce: a claim-by-claim list with its citation for
   the second reader; the crisis numbers beside the URL each was taken from; the
   paediatric guidance pages as one document for a clinician; and a draft
   permission request for ASRS v1.1 Part A, addressed as ADR-023 describes.
4. **A device accessibility script.** An agent prepares, a person runs. A
   checklist for VoiceOver and TalkBack against the built single file, so the
   real-device testing is repeatable and its result can be recorded here.
5. **Dark mode as a second token set.** `07-design-system.md` reserves it for
   later, and it is the first feature work worth doing once the above is
   closed.

Not on this list: anything on the exclusion list, and anything that needs the
network.

## Milestone 0 — foundations

Goal: an empty, correct shell that proves the architecture.

- Repository scaffold: Vite, TypeScript strict, Vitest, both build targets, CI running `npm run check` and `npm test`.
- `index.html` with the CSP from `05-architecture.md`. A test that asserts the CSP is present and contains `connect-src 'none'`.
- Kernel store with document, slices, debounced persist, `localStorage` adapter, and a host-storage adapter interface.
- Kernel migrations framework with `schemaVersion` 1 and the v0 → v1 import from `06-data-model.md`.
- Crypto: envelope, passcode set/change/remove, unlock screen, backup passphrase. Round-trip and wrong-key tests.
- Backup export and merge-restore with counts.
- Shell: first run, space choice, navigation, off-tab page pattern, settings.
- Design system: `tokens.css`, `base.css`, `print.css` ported from the monolith; every UI primitive in `src/kernel/ui/` with a test; the contrast check script.
- Dates: logging day, midnight-crossing arithmetic, `nearestPrior` lookup.
- Module registry with validation and every failure mode tested.
- The no-network test harness.

Done when: a fresh clone runs `npm install && npm test && npm run build && npm run build:single` green, and the app opens to first run with zero modules and nothing broken.

## Milestone 1 — the medication log as a module

Goal: parity with the monolith, proven by tests. (Reached. The tests were removed by ADR-042 once it was; see the checkpoint.)

- `modules/medication` against the contract: manifest, `today` fields with follow-ups and `nearestPrior` carry, `records`, five `clinical` report sections (where things stand, dose over time, cover across the day drawn by the kernel from medication + sleep, per-dose comparison, side-effect grid), `library` entry with citations, fixtures, smoke test.
- `modules/sleep` split out: bed, wake, hours auto-computed, night-quality chips with the latency follow-up, `records`, its `clinical` section, `library` entry.
- Kernel-level wins/misses in Today and in the `clinical` report.
- Kernel-owned `clinical` header (identity, range, coverage), footer (about this record, questions), print and text export, "I have had the appointment", the fortnightly backup nag, the screen-only mirror.
- Parity tests: for the thirtyDays fixture, the monolith and the module build produce the same report text modulo whitespace, the same history lines, and the same text export.

Done when: parity tests pass, a real v0 export imports cleanly, and a person who used the monolith notices nothing missing. **All three held, and none is checkable now** — ADR-042 removed the parity tests and the v0 import before release, on the grounds that nobody had used v0 and the port was finished. The report, history and text export are covered directly instead.

## Milestone 2 — Library and the adult screener

- Library page rendering every module's entry with tier wording, enabled or not.
- Exclusion-list entries (cognitive training, neurofeedback, diets and supplements, "type" quizzes, cure claims), each short, each cited.
- The ASRS-5 exactly as specified in `03-scope.md`: the instrument's own wording, threshold only, route to assessment, adults, Library-only, never stored as a diagnosis.
- "About Adnotia" page: what it is, what it is not, the privacy commitments, the single-file download, licence, source link.
- The "if things are bad right now" page reachable in two taps from anywhere.

Done when: every shipped module has a complete Library entry that has been read by a human, and the screener has been checked item-for-item against the WHO form.

## Milestone 3 — planning and organisation (Tier A)

- `modules/planning`: the CBT-derived toolkit. Task breaking, time estimation with a reality check against recorded actuals, a today-plan sheet, implementation-intention prompts. `tools` contributions primarily; a small `today` footprint (did the plan hold, one line).
- Library entry that is honest that these derive from protocols with trial evidence and that the specific tools are Tier C where that is true.

Done when: a person can plan a morning in under a minute and the module's `today` cost is under 10 seconds.

## Milestone 4 — mindfulness and exercise (Tier B)

- `modules/mindfulness`: short guided practices as text and timer, no audio files (they are network or bundle weight), session log, Library entry with the low-confidence framing from the rubric.
- `modules/exercise`: prompts and a light log. Tier B wording.

Done when: both entries make their evidence limits clear in the first paragraph.

## Milestone 5 — Family space foundations

- Profiles: nickname, age band, create, switch, delete-with-confirm.
- `parentGate` primitive and the child surface host.
- `family.children[p].modules.<id>` slice routing in the store.
- Reserved-field rejection tested against a deliberately bad manifest.
- `screening` and `observations` reports in the engine with their own headers and footers.

Done when: a parent can create a profile, enter and leave child mode, and nothing from the Adult space is reachable from the child surface.

## Milestone 6 — should I seek advice

- Vanderbilt parent form, item-for-item against the NICHQ original, threshold only, no subscale labels, printed completed form plus blank teacher form, under-6 and 13–17 guidance pages.
- `modules/family-observations`: dated concrete entries, no scores, printed log with coverage footer.
- Parent Library entries: what assessment involves, how routes differ, the pipeline concern stated plainly.

Done when: the completed printed form has been compared side by side with the NICHQ PDF and a paediatric clinician has read the guidance pages.

## Milestone 7 — parent tools and the child surface

- `modules/family-routines`: schedules, first/then, praise prompts, the positive-only reward chart via the kernel primitive, sleep routine builder.
- `modules/child-tools`: visual timer, today's schedule, first/then board, chart view. `audience: "child"`, validated by the registry.
- School guidance page.
- Parent-facing crisis and safeguarding page.

Done when: a child can use the surface without help, and a parent cannot accidentally leave it open.

## Milestone 8 — launch readiness

- Regulatory and children's-code review recorded in `03-scope.md`.
- Citation verification pass on every Library entry, recorded with dates.
- Accessibility audit with a screen reader on iOS and Android.
- Performance budget check.
- `CHANGELOG.md`, release tagging, both artefacts published.
- Static host with a dedicated origin; the About page states the origin-scoping caveat.

## Milestone 9 — how the app is found

Added after Milestone 8 was under way, because the shape of the app turned out to
be wrong in a way no amount of launch readiness would fix. It read as a
medication log with other things bolted on, and three measurements said why:
medication contributed 14 of the 21 `today` fields; the assembler built a card
only for modules declaring `today` fields, so three of the six adult modules
appeared nowhere on the landing tab whatever a person enabled; and the Tools tab
mounted all nine tools expanded into one scroll with no index.

The separation that fixes it was already in `01-module-contract.md` — `today` is
the daily check-in, `tools` are things a person opens deliberately. The shell did
not express it.

- **Areas.** A closed vocabulary the kernel owns, on the module. ADR-030.
- **The tool index.** One card per area, an area page, a tool on its own page.
  Two taps to anything.
- **Navigation.** The index comes first; Today is a tab and is written as the
  day's record.
- **`log`.** A screen-only contribution so a module that asks no question can
  still say what happened. ADR-031.
- **The check-in.** A card opens at its required fields; unanswered optional ones
  sit behind one disclosure, and nothing answered is ever put away. ADR-032.

Done when: a person can find every tool they have enabled without scrolling past
the ones they have not, and the record of a day shows the whole day rather than
the parts that happen to be questions. Both hold.

## Deliberately not on the roadmap

Accounts. Sync. Notifications. Dark mode (later, as tokens). Audio. Any data leaving the device. Anything on the exclusion list.
