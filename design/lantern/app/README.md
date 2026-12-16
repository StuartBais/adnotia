# Lantern for the whole app

December 2026. Lantern with the Now capsule (`design/lantern/`, ADR-047) drew Today, Focus, capture, Tasks, Routines, the Library's shell and Me. This folder draws the rest of the app in the same design, so the owner can see the whole of it before the phone apps are built.

It is proposed and it waits on the owner. Nothing here is decided, nothing here is built, and no file in `src/` was changed to make it. ADR-048 records it as proposed.

## How to look at it

Open `index.html`. It shows every shot on one page, grouped by area and by direction, with the recommendation beside each choice and links to each area's specification and board. `shots/index.png` is that page as one picture.

Then, for an area you want to judge closely, open its board (`<area>.html`), which draws the phones at full size with a caption for each, and read its specification (`<area>.md`).

The questions all of this leaves are in `design/lantern/QUESTIONS.md`, numbers 65 to 170, in two groups: "The whole app", and "Wording to approve" for what a clinician is handed and what a child sees. Each question names the shot to look at.

## What is here

| Area | Specification | Board | Phones |
|---|---|---|---|
| Medication log and sleep | `medication-sleep.md` | `medication-sleep.html` | 29 |
| The report for a clinician | `report.md` | `report.html` | 25, and 16 pages on paper |
| The Library and its evidence | `library.md` | `library.html` | 35 |
| Family and the child's surface | `family.md` | `family.html` | 48, and 3 sheets on paper |
| First run, the lock and backups | `first-run-lock-backup.md` | `first-run-lock-backup.html` | 49 |

- `report-sheet-with-average.html` and `report-sheet-without-average.html` are the clinician's sheet as it prints, in the two directions for the rolling average. The paper shots were made from them.
- `shots/` holds one picture per phone, named `<area>-NN-name.png`, one per board (`<area>-board.png`), the paper pages (`report-paper-*.png`) and `index.png`. They are the record.
- `BUILD-PLAN.md` compares three ways to build the phone apps (wrapping the web code, React Native, native) against what Lantern needs. It decides none of them, and no screen here assumes one.

## What each area chose between

Where there was a real choice, it is drawn both ways. The recommendation is the drawing agents' and nothing more.

| Area | The choice | Recommended |
|---|---|---|
| Medication log and sleep | Today's entry: one page (A) or one question at a time (B) | A on its merits, and only with the owner's ruling on how choices are counted; B holds the five-choice rule today |
| The report | The path to the sheet: a Daily record page (A) or the sheet as the page (B) | A |
| The report | The preview: the sheet set to be read (A) or pictures of the pages (B) | A |
| The report | The rolling average: kept (1) or removed with its legend sentence (2) | 2, for the owner and a qualified reviewer |
| The Library | Where a tool's entry lives: with its tool (A) or also in a list (B) | A |
| The Library | The entry: one reading page (A) or folded into rows (B) | A |
| The Library | The parent's crisis lines: on the same page (A) or behind a row (B) | A |
| Family | Choosing a child: a switch (A) or a page for each child (B) | B |
| Family | The child's surface: four rows (A) or a bar of four (B) | A |
| Family | Writing an observation: a sheet, then a row to each question (A), or one form (B) | A |
| Family | The observations sheet: as the first build prints it (P1) or with four lines taken out (P2) | P2, and the owner's to decide |
| Family | The Now capsule: on the parent's pages, and none on the child's surface | As drawn |
| First run | One page, once (A) or the first build's three steps (B) | A |
| The lock | A field and the phone's number pad (A) or the app's own keypad (B) | A |
| Settings | An index (A) or one long page (B) | A |
| Backups | The fortnightly line: on Me (A) or on Today (B) | A, if the line survives at all |

## What it does not settle

- **How the phone apps are built.** See `BUILD-PLAN.md`.
- **Evidence tiers.** Every tier sentence drawn is the rubric's, unchanged, and every tier is still a proposal waiting on a second reader.
- **Wording printed for a clinician or shown to a child.** No new word was written for either. The first build's words are reused verbatim. What the boards would still change for a clinician or a child is listed under "Wording to approve" in `QUESTIONS.md`.
- **The open questions in `docs/04-family-space.md`.** Nothing here answers them; where a drawing touches one, a question says so.
- **The new words a person or a parent reads.** Each specification lists its own, marked as proposed.

## Rules every screen was held to

Lantern's palette and type. At most five choices on a screen, with the frame not counted; the screens that pass five are named in their specifications and in question 65. No red, no overdue, no counts of misses, no streaks. Contrast at least 4.5:1, targets at least 44 pt, text at least 12 px, with chart ticks the one exception ADR-027 allows. Sentence case and no exclamation marks. Nothing moves by itself. Describe, never prescribe. Nothing computed about a person is hidden from them. No medication of any kind in Family. A child's surface with no text entry, no links and no settings.

## How it was made

Each area was specified and drawn by one agent, reviewed by another that had not drawn it, and repaired. A last pass checked that every board opens with no console error and no network request, that every shot a specification names exists, and that specifications and boards use the same screen names. The reviewers are agents, not people. Nothing here has been tried on a phone or with a screen reader.

The pictures were first rendered at twice the size and came to 126 MB. They were rendered again at 1x and compressed without loss, and `index.png` was reduced to 256 colours, which brought the folder's pictures to just under 40 MB. A phone is 422 × 876.

## Fonts

Unlike `design/lantern/board.html`, these boards make no request. They load Instrument Sans from the prototype's bundled file at `src/bench/fonts/`, so they must be opened from inside the repository.
