# ADR-049: The open questions, answered by delegation

Status: accepted by the owner's delegation · 17 December 2026 · Follows ADR-047
and ADR-048, and moves both from proposed to accepted on the same terms. Every
answer in it stands until the owner says otherwise.

## Context

`design/lantern/QUESTIONS.md` held 170 questions for the owner. Questions 1 to
64 came from the prototype at `/bench/` (ADR-047). Questions 65 to 170 came
from the drawings of the rest of the app (ADR-048). Nothing could be built
from either record while they waited.

On 17 December 2026 the owner was asked to answer them and said:

> Just answer them with what you think is best

So they were answered by best judgement on the owner's behalf. Each was
answered by one agent with the specifications, the boards and the named
pictures in front of it, checked by others for answers that broke a rule or
contradicted one another, and settled into one consistent set. The agents are
agents, not people.

The answers were judged for the person who uses this: an adult with ADHD who
may be tired, distracted or ashamed of a gap; a parent; a child handed a
phone. They prefer fewer choices, plainer words, less on screen, nothing that
counts misses, and nothing that moves or speaks by itself. Where the first
build has reviewed wording for a clinician or a child, it was kept word for
word unless it is untrue. On anything near the medical-device line the side
further from it was taken. A recommendation in a specification was taken
where nothing argued against it, and not otherwise.

## Decision

**Every question from 1 to 170 has an answer, written under it in
`design/lantern/QUESTIONS.md`, with one sentence of why.** That file is the
record of each answer. The ones that matter most are stated here.

1. **ADR-047 is confirmed** (43). The direction is Lantern with the Now
   capsule, as the board draws it. SPEC 14's proposed behaviours are taken as
   they stand (55).
2. **ADR-048 is confirmed, with the directions below.** The whole app is drawn
   in Lantern.
3. **The five choices** (65, 26). Questions answered in place on one page
   count as one choice, and rows under several headings count once, as a list
   already does. A single control standing among the questions counts by
   itself. A page filled in every day shows no more than three questions
   before its disclosure row.
4. **The rolling average is removed** from the dose chart, with its one legend
   sentence (90, 157). Nothing else on the sheet changes. `03-scope.md` names
   it as the item nearest the medical-device line. Putting it back would need
   a qualified reviewer; taking it out does not.
5. **Charcoal, as one look, with no switch in the app** (46, 74). The
   prototype keeps its White setting so the two can be compared on a phone.
6. **The typeface is Instrument Sans, bundled with its licence** (44). The
   clinician's sheet stays in the system's sans with its serif headings (159).
7. **The Lock Screen with a passcode set shows no words by default** (139):
   the timer shows its minutes and bar, and a reminder reads "A reminder you
   set". One switch lets the person show the words and says that they are then
   kept unencrypted.
8. **The phone's own unlock is offered, off until turned on** (136). The
   passcode itself is typed after a restart, once every fourteen days, to
   change or remove the passcode, and at the child's gate. Face ID or a
   fingerprint never opens the child's gate (119).
9. **The app locks after five minutes away by default** (137), not on every
   leave as drawn. A forgotten passcode has a way out on the lock, "Start
   again", which deletes what is stored (138).
10. **Privacy wording says only what the app does** (67, 113), before and
    after the build is checked on both platforms. There is no cloud backup in
    the app (66).
11. **Nothing moves by itself.** The drawer does not rise after Undo (1), the
    screen does not change at 04:00 until the next touch (4), and a repeat tap
    that comes too soon is ignored (2). Delete gains six seconds of Undo (11).
12. **One wording for a clock the app closed** (16, 48): "Timer stopped" on
    Today and "Stopped" on the capsule, with no setting.
13. **Every scrolling surface ends on a drawn edge** with solid ground below,
    and no text rests in a fade (68).
14. **The app's clock follows the phone's 12 or 24-hour setting** (50). The
    plan's default of a fixed 24-hour clock was not taken.
15. **The crisis page leads with numbers** (15, 108). The order is the
    emergency sentence, its note, the lines, "Somewhere else, or none of these
    fit", then "Adnotia cannot help in a crisis". No word changes. It shows no
    countdown (109), and stays one tap from the lock (112).

The directions chosen in each area:

- **Medication log and sleep.** The check-in on one page (79, A), with the
  log's sleep fields, "What actually happened" and "Notes" behind its one
  disclosure row (80, 82). No heart rate is asked for (86). Sleep is open from
  the Library with no question first (84).
- **The report for a clinician.** A Daily record page (91, A), the sheet set
  to be read on the phone (92, A), four layout changes on paper (158), the
  year and page numbers added (161), and the Sleep section printing two lines
  (81, 163). "Leave this out" takes back an Overall answer (95).
- **The Library.** A tool's entry lives with its tool (100, A) as one reading
  page (101, A), with the full tier sentence and the proposal notice on every
  tool (103, 104). "Preparing for an assessment" becomes a sixth row (73).
- **Family and the child's surface.** A page for each child (114, B), an
  observation written in a sheet (115, A), four rows for the child with no
  capsule (116, 117), nothing ticked (120), no pictures yet (128), the
  observations sheet as P2 with three more small cuts (164, 165), and the
  printed schedule kept (169). The first build's words for a child carry over
  unchanged (170).
- **First run, the lock and backups.** One page, once (132, A), a field and
  the phone's number pad (133, A), Settings as an index (134, A), and the
  fortnightly backup line on Me only, giving a date and no count (135).

**The build route is provisional: wrap the web code** (147). It holds only if
the home-screen copy of `/bench/` feels like an app on the iPhone (capture and
the keyboard, the drawer, fast lists, a drag on the capsule, first touch), and
if the whole type scale follows the phone's text size at its largest settings
(148). If either fails, the route is React Native. Whatever the route, the
clinician's sheet is drawn from the existing report HTML (156), Android ships
without the internet permission (154), and the work that is the same on every
route starts now.

## What this does not decide

- **Evidence tiers.** No answer assigns or changes one. The rubric requires a
  reader other than the author. Where the first build's manifest and the
  documents disagree (125), the provisional build prints the documents'
  standing proposals from ADR-044 with "Every tier here is a proposal." under
  them, and the entry goes first in the second reader's packet. The fourth
  tier has no entries (105).
- **What only a phone can show.** Questions 14, 30 to 42, 64, 75, 147 and 148
  each carry a provisional answer and say what to look for. They are settled
  when the owner has tried them.
- **What only a person can say.** Whether an Android phone (54) or a Mac (152)
  is to hand. Whether Capacitor may be installed on a branch that is never
  merged (149): `CLAUDE.md` asks for the owner's say on a dependency, and a
  general instruction to answer questions was not read as that say.
- **What the project was already waiting on.** A second reader for the tiers,
  confirmation of the crisis numbers, a clinician for the guidance pages, and
  a qualified reviewer for the regulatory questions. The reviewer's list is
  shorter by the rolling average and longer by one sentence (96).
- **The open questions in `04-family-space.md`.** Answers 120 and 128 say "not
  in the first version" and leave the questions open.
- **The records the answers call for.** Several answers need a decision record
  of their own before code: schema version 3 (151), removing the rolling
  average (90), and amending `04-family-space.md` for the observations
  footer (164) and the printed schedule (169).

## Consequences

- Nothing was built or redrawn by this record. The changes the answers imply
  are listed in `design/lantern/app/CHANGES-FROM-ANSWERS.md`, grouped as
  specifications and boards, the prototype, documents, and the first code that
  depends on no route. That list is the next round's work.
- Wording for a clinician and for a child was decided here without the owner
  reading it. `QUESTIONS.md` lists those answers first, under "Look at these
  first", so that reading them is short.
- ADR-047 and ADR-048 each carry a dated note and a new status line.

## Overturning an answer

Any answer may be overturned by the owner at any time. It is recorded as a
dated note under that answer in `QUESTIONS.md` and as a dated note at the foot
of this record. An answer that has already been built is changed by new work,
not by rewriting history.
