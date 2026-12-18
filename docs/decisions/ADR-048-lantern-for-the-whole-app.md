# ADR-048: Lantern for the whole app

Status: accepted by the owner's delegation, 17 December 2026 (ADR-049) ·
proposed December 2026 · Extends ADR-047. The owner delegated the answers to
the questions the boards leave; the directions taken are in the note of
17 December 2026 at the foot. It supersedes the parts of the first build's
design listed under "What it would supersede".

## Context

The owner has decided to build the phone apps, for iOS and Android, in Lantern
with the Now capsule. Until now Lantern drew only Today, Focus, capture, Tasks,
Routines, the Library's shell and Me (`design/lantern/SPEC.md`, `board.html`).
The rest of the app had no drawing: the medication log, the report a clinician
is handed, the Library's evidence, the crisis page, Family and the screen a
child is handed, first run, the lock and backups.

`design/lantern/app/` now draws all of it. There are five areas. Each has a
specification, a board and a picture of everything on the board: 186 phones,
3 sheets on paper in Family, 16 pages of the clinician's sheet on paper, and
one page that shows them all (`index.html`). Each area was
specified and drawn by one agent, reviewed by another that had not drawn it,
and repaired. The reviewers are agents, not people.

Every screen was held to the same rules: Lantern's palette and type; at most
five choices on a screen; no red, no overdue, no counts of misses, no streaks;
contrast of at least 4.5:1, targets of at least 44 pt and text of at least
12 px; sentence case; nothing that moves by itself; describe, never prescribe;
nothing computed about a person hidden from them; no medication of any kind in
Family; and a child's surface with no text entry, no links and no settings.

## Decision (proposed)

**The whole app is drawn in Lantern, as `design/lantern/app/` draws it.** Where
an area had a real choice, it is drawn both ways and one is recommended. The
recommendations are the drawing agents' and nothing more.

**Medication log and sleep** (`medication-sleep.md`). The log sits behind its
one door in Me, off until the first build's own question is answered, and
nothing about medication shows on Today or in Family. Sleep is a tool in the
Library, and the log has sleep fields of its own (ADR-044).

- Today's entry: one page with the optional questions behind one row (A), or
  one question at a time (B). **A is recommended on its merits**, three taps
  and the day seen whole. As SPEC 3 counts, A holds seven choices, over five,
  and so do "Before medication" and a night's entry. A stands only if the owner
  rules that questions answered in place count once. B holds the rule today.
- A long page ends on a drawn edge with solid ground below, not on SPEC 7's
  fade, where text measured as low as 1.2:1. This departs from SPEC 7 and is
  put to the owner.

**The report for a clinician** (`report.md`). No word printed for a clinician
was written or changed.

- The path: a Daily record page that holds Cover, Overall, Questions to ask and
  Before you go (A), or the sheet as the page (B). **A is recommended.**
- The preview: the sheet set to be read on the phone (A), or pictures of its
  pages (B). **A is recommended.**
- The rolling average: kept (direction 1), or removed with its one legend
  sentence (direction 2). **Direction 2 is recommended.** `03-scope.md` names
  the average as the item nearest the medical-device line. It changes what a
  clinician is handed, so it is the owner's to settle with a qualified
  reviewer.
- The sheet prints on four pages, A4 and US Letter, with four changes to its
  layout and none to its words.

**The Library and its evidence** (`library.md`). One new component, the reading
page.

- Where a tool's entry lives: with its tool, behind "About this tool" (A), or
  also in a list under How we know (B). **A is recommended.**
- The entry: one reading page (A), or its parts folded into rows (B). **A is
  recommended**, because B puts "What it will not do" behind a tap.
- The parent's crisis lines: on the same page once Family is in use (A), or
  behind a row (B). **A is recommended.**
- The crisis page stays one tap away before unlocking and on first run, and
  holds nothing of the person's.

**Family and the child's surface** (`family.md`). No medication of any kind.

- Choosing a child: one page with a switch (A), or a page for each child (B).
  **B is recommended.** There is no mode, so a note cannot go in the wrong
  child's log.
- The Now capsule shows on the parent's Family pages and **not on the child's
  surface**, which has no dock line, capsule, capture, drawer, tabs or Me.
  Handing over pauses the parent's running task.
- The child's surface: four rows, then one thing at a time (A), or a bar of
  four (B). **A is recommended.**
- Writing an observation: a sheet that asks "What happened?", then a row to
  each question (A), or the first build's form on one page (B). **A is
  recommended.**
- The observations sheet: as the first build prints it (P1), or with four
  lines taken out and nothing added (P2). **P2 is recommended**, and it is
  wording for a clinician, so the owner decides.

**First run, the lock and backups** (`first-run-lock-backup.md`).

- First run: one page, once, then Today (A), or the first build's three steps
  (B). **A is recommended.** The brief says first run asks for nothing it can
  ask for later.
- The lock: a field and the phone's number pad (A), or the app's own keypad
  (B). **A is recommended.**
- Settings: an index of six rows (A), or one long page (B). **A is
  recommended.**
- The fortnightly backup line: on Me (A), or on Today (B). **A is
  recommended**, if the line survives ADR-044's "raises nothing on its own
  initiative" at all.
- Three things are drawn that no record has decided: the phone's own unlock,
  a choice of when the app locks, and a way out of a forgotten passcode. Each
  is marked as proposed.

## What this does not decide

- **How the phone apps are built.** Wrapping the web code, React Native and
  native are compared in `design/lantern/app/BUILD-PLAN.md`. No screen assumes
  a route. The plan recommends trying a wrapper first and says the choice is
  the owner's, after trying the prototype on a phone.
- **Evidence tiers.** Every tier sentence drawn is the rubric's, unchanged.
  Every tier is still a proposal waiting on a second reader, and the boards
  say so wherever a tier is shown. The fourth tier of ADR-044 is drawn with
  its draft sentence and no entries.
- **Wording printed for a clinician.** The sheets carry the first build's
  words. What the boards would change in what a clinician is handed is listed
  in `design/lantern/QUESTIONS.md` under "Wording to approve": the rolling
  average's legend sentence, the layout on paper, the typeface, and the four
  lines P2 removes.
- **Wording shown to a child.** The child's surface carries the first build's
  words. Three things on it are new and are not words of the app's: the
  child's nickname in the back pill, the time left on the Timer row, and a dot
  beside each step. Each is the owner's to allow.
- **The open questions in `04-family-space.md`.** None is answered. Where a
  drawing touches one, such as whether a child's routine is ever ticked, a
  question says so.
- **The new words a person or a parent reads.** Each specification lists its
  own, marked as proposed.
- **Cloud backup.** The boards draw what ADR-043, ADR-044 and the brief
  describe: the app asks the phone to leave its data out of the phone's own
  cloud backup, and a backup is an encrypted file the person saves. A cloud
  backup the person chooses would be a new decision.
- **The rules SPEC would have to take.** The drawn edge in place of SPEC 7's
  fade, how choices are counted, and the capsule on a tall sheet each touch
  `design/lantern/SPEC.md`, which is unchanged.

The questions are in `design/lantern/QUESTIONS.md`, numbers 65 to 170.

## What it would supersede

If accepted, and only then:

- **The first build's interface for these areas**: the shell, first run, the
  check-in assembler's page, the Library's pages, the report's page, the
  Family space's pages and the child surface, as built in `src/kernel/shell/`,
  `src/kernel/today/`, `src/kernel/library/`, `src/kernel/family/` and the
  modules' own views. ADR-043 already says these are rebuilt; this record says
  what they are rebuilt as. The first build's rules, words and figures are
  kept.
- **`docs/07-design-system.md`** for the phone apps: its colour, type, layout
  and components. Its Voice section stands. Its Print section stands for the
  words and the greys, and would take the four layout changes if the owner
  approves them.
- **The first build's first run** (three steps, in `05-architecture.md` and
  `03-scope.md`, "The home screen is not the medication log"), by one page
  that asks nothing. Tools are met at their own doors.
- **The split into two spaces** as a thing a person chooses at first run.
  Family is a door in Me, as ADR-043 has it.
- **ADR-030's Tools index and ADR-034's report page** for the phone apps:
  tools live in the Library and behind the two doors, and the report is
  reached from the medication log.

It does not supersede ADR-047, which it extends, or anything in
`03-scope.md`'s hard exclusions, `02-evidence-rubric.md` or the exclusions of
`04-family-space.md`.

## What this is not

- It is not a claim that this design helps attention.
- It has not been tried on a phone, by a parent, by a child or with a screen
  reader. The boards are drawings. Sizes, contrast and counts were measured in
  headless Chromium and nowhere else.
- It is not complete. Each specification lists what it left out, among them a
  larger view of a chart on the phone, the pickers the phone itself draws,
  running a routine, and Exercise and Mindfulness.

## Consequences

- The owner has one page to look at (`design/lantern/app/index.html`) and one
  list to answer (`QUESTIONS.md`, 65 to 170). The questions the rest hang on
  are how choices are counted (65), cloud backup (66), the end of a long page
  (68), the rolling average (90) and the build route (147).
- Nothing in `src/` changed, and nothing is built from these boards until the
  owner has answered. The work that depends on no answer is listed in
  `BUILD-PLAN.md` under "Before the fork".
- The boards make no request: they load the prototype's bundled font. Their
  pictures add just under 40 MB to the repository.
- A person is still needed for the same things as before: a second reader for
  tiers, a clinician for the guidance pages, confirmation of the crisis
  numbers, and the regulatory and store review for an app with a child's
  surface. Drawing the screens moved none of them.

## Note, 17 December 2026: accepted by delegation, with these directions

Asked to answer questions 65 to 170, the owner said "Just answer them with
what you think is best". ADR-049 records the answers. The body above is left
as written; where it says "proposed" or "recommended", these are the
directions taken:

- **Across areas.** Questions answered in place count as one choice (65). A
  long page ends on a drawn edge (68). The capsule shows behind both doors
  (70) and gives way to a tall sheet (71). No tab is current under Me (72).
- **Medication log and sleep.** Entry A (79).
- **The report.** Path A (91), preview A (92), and direction 2: the rolling
  average and its legend sentence are removed (90, 157). The four layout
  changes on paper are approved (158). The sheet stays in the system's sans
  (159), not the Instrument Sans the board drew, and gains the year and page
  numbers (161). The mark prints in colour, and `docs/07-design-system.md`
  "Print" is to name that one exception (160).
- **The Library.** Entry with its tool (100, A), one reading page (101, A),
  the parent's crisis lines on the same page once a child is added (111, A).
  The crisis page's order changes, with no word changed (108).
- **Family.** A page for each child (114, B), the child's four rows (116, A),
  the observation sheet (115, A), and the observations sheet as P2 (164).
- **First run, the lock and backups.** First run A (132), lock A (133),
  Settings A (134), the backup line on Me (135). The three new decisions are
  taken: the phone's own unlock (136), when it locks, with "After five
  minutes away" as the default and not the one drawn (137), and "Start again"
  for a forgotten passcode (138).
- **The build route** is provisional: wrap the web code, pending the phone
  (147, 148). A throwaway Capacitor trial still needs the owner's own yes,
  because it adds dependencies (149).

Tiers are still not decided by anything here. The boards have not been
redrawn; `design/lantern/app/CHANGES-FROM-ANSWERS.md` lists what the answers
change in them.
