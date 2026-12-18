# Lantern for the whole app

December 2026. Lantern with the Now capsule (`design/lantern/`, ADR-047) drew Today, Focus, capture, Tasks, Routines, the Library's shell and Me. This folder draws the rest of the app in the same design, so the owner can see the whole of it before the phone apps are built.

It was proposed on 16 December 2026. On 17 December the owner delegated the answers to the questions it left (ADR-049), and ADR-048 is accepted on those terms. The boards have since been redrawn to those answers: each choice now shows the direction chosen, and the direction set aside has been taken off its board, with one line left to say it was drawn. Git history holds what was removed. Every answer stands until the owner overturns it. These are drawings: nothing here is built into the app.

## How to look at it

Open `index.html`. It shows every shot on one page, grouped by area, with what was chosen and what was set aside beside each choice, and links to each area's specification and board. `shots/index.png` is that page as one picture.

Then, for an area you want to judge closely, open its board (`<area>.html`), which draws the phones at full size with a caption for each, and read its specification (`<area>.md`).

The questions all of this left are in `design/lantern/QUESTIONS.md`, numbers 65 to 170, in two groups: "The whole app", and "Wording to approve" for what a clinician is handed and what a child sees. Each carries its answer. A question still names the shots it was asked about, and some of those belonged to a direction set aside and are no longer in `shots/`. `CHANGES-FROM-ANSWERS.md` lists what the answers changed and says, item by item, what is done and what is not.

## What is here

| Area | Specification | Board | Phones |
|---|---|---|---|
| Medication log and sleep | `medication-sleep.md` | `medication-sleep.html` | 24 |
| The report for a clinician | `report.md` | `report.html` | 21, and 9 pages on paper |
| The Library and its evidence | `library.md` | `library.html` | 30 |
| Family and the child's surface | `family.md` | `family.html` | 43, and 2 sheets on paper |
| First run, the lock and backups | `first-run-lock-backup.md` | `first-run-lock-backup.html` | 45 |

- `report-sheet-without-average.html` is the clinician's sheet as it prints, and the paper shots were made from it. The sheet that kept the rolling average was drawn and set aside (answers 90 and 157, ADR-050).
- `shots/` holds one picture per phone, named `<area>-NN-name.png`, one per board (`<area>-board.png`), the paper pages (`report-paper-*.png`) and `index.png`. They are the record.
- `BUILD-PLAN.md` compares three ways to build the phone apps (wrapping the web code, React Native, native) against what Lantern needs. It decides none of them, and no screen here assumes one. Answer 147 takes wrapping the web code as the provisional route; the plan itself has not yet been brought up to the answers.
- `CHANGES-FROM-ANSWERS.md` is the list of changes the answers imply, with the state of each.

## What each area chose

Where there was a real choice, it was drawn both ways and an answer chose one. The number is the question.

| Area | The choice | Chosen | Set aside |
|---|---|---|---|
| Medication log and sleep | Today's entry | One page, with the optional questions behind one row (79, 65) | One question at a time |
| The report | The path to the sheet | A Daily record page (91) | The sheet as the page |
| The report | The preview | The sheet set to be read (92) | Pictures of the pages |
| The report | The rolling average | Removed, with its legend sentence (90, 157) | Kept |
| The Library | Where a tool's entry lives | With its tool (100) | Also in a list |
| The Library | The entry | One reading page (101) | Folded into rows |
| The Library | The parent's crisis lines | On the same page (111) | Behind a row |
| Family | Choosing a child | A page for each child (114) | A switch |
| Family | The child's surface | Four rows (116) | A bar of four |
| Family | Writing an observation | A sheet, then a row to each question (115) | One form |
| Family | The observations sheet | Lines taken out and nothing added (164, 165) | As the first build prints it |
| Family | The Now capsule | On the parent's pages (70), and none on the child's surface (117) | A quiet room, and a capsule of the child's own |
| First run | First run | One page, once (132) | The first build's three steps |
| The lock | The lock | A field and the phone's number pad (133) | The app's own keypad |
| Settings | Settings | An index (134) | One long page |
| Backups | The fortnightly line | On Me, with the date (135) | On Today |
| Every area | The places | Charcoal, with no switch (46) | White places |

## What it does not settle

- **How the phone apps are built.** The route is provisional. See `BUILD-PLAN.md`.
- **Evidence tiers.** Every tier sentence drawn is the rubric's, unchanged, and every tier is still a proposal waiting on a second reader.
- **Wording printed for a clinician or shown to a child.** A word changes only as an answer words it, and each such answer is listed under "Look at these first" at the top of `QUESTIONS.md` for the owner to read. Otherwise the first build's words are reused verbatim.
- **The open questions in `docs/04-family-space.md`.** Nothing here answers them; where a drawing touches one, a question says so.
- **The new words a person or a parent reads.** Each specification lists its own, and says which an answer gave word for word and which are still proposed.
- **Anything only a phone can show.** The answers that wait on a phone are listed at the top of `QUESTIONS.md`.

## Rules every screen was held to

Lantern's palette and type. At most five choices on a screen, with the frame not counted; choices are counted by the reading of answer 65, and by it no screen passes five. No red, no overdue, no counts of misses, no streaks. Contrast at least 4.5:1, targets at least 44 pt, text at least 12 px, with chart ticks the one exception ADR-027 allows. Sentence case and no exclamation marks. Nothing moves by itself. Describe, never prescribe. Nothing computed about a person is hidden from them. No medication of any kind in Family. A child's surface with no text entry, no links and no settings.

## How it was made

Each area was specified and drawn by one agent, reviewed by another that had not drawn it, and repaired. A last pass checked that every board opens with no console error and no network request, that every shot a specification names exists, and that specifications and boards use the same screen names. The reviewers are agents, not people. Nothing here has been tried on a phone or with a screen reader.

The redrawing to the answers was done the same way, one agent to an area and a second to review it, and then one pass over the whole folder.

The pictures are rendered at 1x and compressed without loss, and `index.png` is reduced to 256 colours, which keeps the folder's pictures under 40 MB. A phone is 422 × 876.

## Fonts

Unlike `design/lantern/board.html`, these boards make no request. They load Instrument Sans from the prototype's bundled file at `src/bench/fonts/`, so they must be opened from inside the repository.
