# Adnotia design system

Status: draft 0.1 · September 2026 · The reference monolith implements all of this; port the CSS, do not reinvent it.

## Principles

Designed for someone who may be tired, distracted, ashamed of a gap in the record, or reading at one in the morning. Low friction over completeness. Tap over type. Optional detail hidden until wanted. Nothing that makes a gap feel like a failure.

## Colour

Derived from the logo: sage and terracotta on cool stone. The logo colours themselves are used only for the mark and for chart fills; text and controls use deepened variants that meet contrast requirements.

Sage leads and terracotta answers. Green is what the app does — buttons, links, selected chips, the tier badge — and warm orange is what it wants you to look at: a warning, a rating, the severity of a side effect. Both come out of the mark, so nothing in the interface competes with it.

```css
:root {
  --ground:     #EAECE7;   /* page */
  --paper:      #F8F9F6;   /* cards, inputs */
  --ink:        #2B2F2C;   /* primary text; soft, not hard, black */
  --ink2:       #5C6360;   /* secondary text */
  --line:       #D2D6CF;   /* input borders */
  --line2:      #E2E6DF;   /* card borders, dividers */
  --sage:       #728871;   /* logo; the mark and chart fills only */
  --terra:      #CA7F58;   /* logo; the mark and chart fills only */
  --mark:       #3F6144;   /* primary accent: selected chips, buttons, links */
  --mark-soft:  #DFE9E0;   /* hover, selected backgrounds */
  --terra-deep: #A85231;   /* the second voice: ratings, severity */
  --flag:       #8A5524;   /* warnings, cautions */
  --flag-soft:  #F6E7DA;
}
```

Checked contrast ratios (must stay ≥ 4.5:1; `npm run check` enforces):

| Pair | Ratio |
|---|---|
| ink on paper | 12.9 |
| ink2 on paper | 5.8 |
| mark on paper | 6.6 |
| white on mark | 7.0 |
| flag on flag-soft | 5.1 |
| terra-deep on paper | 5.1 |
| ink on ground | 11.4 |
| ink2 on ground | 5.2 |

### Two choices made on evidence rather than taste

Both are about glare, and both are the reason the ground is not white and the text is not black.

**Pattern glare** — the visual discomfort that comes from high-contrast text — is driven by the combination of a hard black-on-white contrast and the stripe pattern that lines of text make. **ADHD carries a raised rate of migraine** (OR ≈ 1.8 in a cross-sectional study of over 26,000 people), and the association is strongest for *migraine with visual disturbance*. So the ground is an off-white and body text sits at about 13:1 rather than the 15.6:1 it used to: comfortably past WCAG AAA's 7:1, and deliberately short of the maximum. Nothing anywhere uses zebra striping or dense hatching.

**No hue here is chosen for an effect on attention.** There is no good evidence that any particular colour helps people with ADHD. The colour-vision literature in ADHD is small and inconsistent — the study most often cited for a blue-yellow effect measured saturation discrimination in 30 adults, found a difference only in females, for both blue and red, and tested nothing on a screen. A palette built on colour psychology would fail `02-evidence-rubric.md`, so the hues are an identity choice and are described as one.

What does follow from that uncertainty is the ordinary rule, kept strictly: **nothing carries meaning by hue alone.** Chips state themselves in `aria-pressed`, the severity ramp descends in lightness as well as warming in hue, and every chart is paired with the same information in words (`decisions/ADR-027`).

Chart colours: cover band `--mark`; sleep band `#C9CFD4`, neutral because a sage band beside a sage cover band is one band; gap band `#E4E7E1`; dose ticks `--ink`; rebound `--flag`; focus dots `--terra-deep`; severity ramp `#F0DFD1` → `#D9A176` → `--terra-deep`, unrated `#DDE0DA`, absent `#EFF1EC`. Print maps everything to greys (see Print).

Dark mode: not in the first milestones. When it comes, it is a second token set, not per-component overrides.

## Typography

Two families, system-provided, no font files. **The serif is the document's voice and the sans is the interface's**, and that line is not decorative: the report is printed and handed to a clinician, and everything else is a thing you tap. A test fails the build if the serif appears anywhere but the report sheet.

- **The report sheet only:** `--doc-serif`, `Charter, "Bitstream Charter", Cambria, "Noto Serif", Georgia, serif`, weight normal. Report h2 22 px, h3 16 px. Charter on Apple systems, Cambria on Windows, Noto Serif on Android, Georgia as the safety net — all four sturdier and quieter than an old-style, and Charter in particular was drawn to survive low-resolution printing, which is what happens to this report.
- **Everything else:** `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`. Masthead 30 px / 600, page title 22 px / 600, card heading 19 px / 600, body 16 px, labels 14 px, hints 12.5 px, chips 14 px, table cells 12.5 px.

Interface headings carry weight and negative tracking, between −0.012 and −0.023 em by size. What the serif did by its shape, the sans has to do by weight: a system sans set at 30 px and weight normal reads as an operating system dialog rather than as a heading.

**Note, 17 December 2026: the phone app bundles one font file.** Lantern, the design of the phone app (ADR-047), is set in Instrument Sans, and the app carries that one file with its licence beside it and requests it from nowhere. "No font files" above describes the first build, and still holds for anything a clinician is handed: the report and the observations sheet keep the system's sans for their body and the serif stack for their headings, on paper and on the phone. See `decisions/ADR-053-one-bundled-font-file.md`.

Line height 1.45 body, 1.5 for anything a clinician reads. Minimum 12.5 px on screen. Tabular numerals on anything numeric.

## Layout

Single column, max width 680 px, 14 px side padding. Cards: `--paper`, 1 px `--line2` border, 10 px radius, 16 px padding, 12 px between cards. Sections stack; nothing side-by-side below 480 px except paired time inputs.

Tabs: a pill strip with the active tab lifted onto `--paper`. Off-tab pages (baseline, passcode) open with a Back button and return to the originating tab.

## Components

All live in `src/kernel/ui/`. Modules do not build their own controls.

| Primitive | Behaviour |
|---|---|
| `scale5` | Five equal chips 1–5, `aria-pressed`, end labels beneath, selected anchor text beneath that in `--mark`. Tapping the selected value clears it. |
| `chips` / `chipsMulti` | Pill buttons, wrap freely, `aria-pressed`. Selected: `--mark` fill, white text. Flag variant uses `--flag`. |
| `detailRow` | Follow-up block revealed by a chip: 2 px left border in the chip's colour, warm tint background, optional severity chips, time, number, and a one-line note. Never shown unconditionally. |
| `timeInput`, `numberInput`, `textInput` | Native inputs, 16 px text to stop iOS zooming, 8 px radius, `--line` border, `--mark` focus ring. |
| `calendar` | Custom month grid. One tap selects and closes. Dots mark logged days. Future days disabled. "Jump to today" respects the after-midnight rule. Locale-aware first weekday. |
| `linkRow` | Full-width row with a label left and a status or action word right in `--mark`. Used for off-tab pages. |
| `card` | As above. A card opens at its required fields; unanswered optional ones sit behind one native `<details>` whose summary counts them ("6 more questions, if they apply"). Anything already answered stays open, and a card that is entirely optional shows itself rather than folding. See `decisions/ADR-032`. |
| `nag` | `--flag-soft` panel with one action. The kernel shows it at most once per fourteen days per topic. Copy is plain and unalarmed. |
| `mirror` | Screen-only reflection list. Never printed. |
| `rewardChart` | Family only. Positive-only, parent-initiated, no reminders, no streaks. |
| `parentGate` | Passcode to enter and to leave. Large targets for the child surface. |

Buttons: 8 px radius, 11 px 16 px padding, 15 px text. Primary is `--mark` fill; secondary is `--paper` with `--line` border. Destructive actions are secondary buttons with a confirm step, never red.

Focus: 2 px `--mark` outline with 1 px offset on every interactive element.

## Motion

Almost none. Save confirmation fades its colour over 200 ms. Everything else is instant. Respect `prefers-reduced-motion`.

## Print

`print.css` is part of the design system, not an afterthought. The `clinical`, `screening` and `observations` reports print. One other thing does, since December 2026: a child's schedule, which is not a report (below). Nothing else prints. The schedule is in the phone app and not the first build, and has a stylesheet of its own (`src/bench/screens/schedule.css`, ADR-061).

**The sheet opens with a letterhead**: the mark, the app name, the title, what the record is about with its date range and coverage, and the reviewed provenance line. Before that existed, a clinician was handed a page that opened straight into "Daily record" and a line of dates — nothing said what the document was or that it is self-report, and the app was named exactly once, in the last paragraph. Somebody reading top to bottom met every figure before they met the caveat. The wording did not change; where it sits did.

- "Page 2 of 4" stands at the foot of each page, at the right, 8 pt, where the browser can print it. Dates in the letterhead carry their year. There is no name: the app holds none.
- Page margin 13 mm, portrait. Body 10 pt, tables 7.6 pt, headings 16 / 11.5 pt.
- All colour goes to greys: cover band `#333`, sleep band `#C9C9C9`, severity ramp `#DDD` → `#999` → `#333`, the focus dots dark grey, lines black. The one exception is the mark in the letterhead, which prints in its own colours: it carries no information, so it loses nothing on a grey printer. See `decisions/ADR-054-what-the-clinicians-sheet-does-on-paper.md`.
- "Cover across the day" is held to 82 mm tall, so that it follows "Dose over time" on the first page.
- A legend stays with the chart or paragraph above it, and a heading stays with what follows it. "What changed in daily life" is kept whole with its heading and its two column headings.
- Rows and dose blocks do not break across pages. Column headings repeat on every page a table spans (`thead { display: table-header-group }`): the day-by-day table runs to thirty rows and will break, and page two without headings is a grid of unlabelled numbers. Headings never strand at the foot of a page.
- Everything that is not the report is `display: none`, including the mirror, the tabs, the masthead and the off-tab pages.
- Text export mirrors print structure: `=` under h2, `-` under h3, tables as ` | `-separated rows, charts replaced by a bracketed note.
- **A child's schedule prints as a plain page**, for the fridge or the bedroom door: the nickname, each routine's name and its steps, set large, in the parent's words. It has no letterhead, no footer, no date, no times and nothing to tick, and no word on it is the app's. It is not a clinician's page, so it may be set in the app's own face. See `decisions/ADR-052-what-a-parent-prints.md`.

## Iconography

The logo mark is the only graphic **in the app**. It is an inline SVG in the masthead (34 × 31 px) and the lock screen (44 × 40 px), and a 180 px PNG for the home screen icon. `assets/logo.svg` is canonical; do not embed the original raster.

The welcome page at `/` is a different document with different obligations (ADR-035, ADR-036) and it carries pictures of the app: screenshots, generated from a real build by `scripts/shots.mjs` and committed. Nothing else — no illustration, no stock photography, no decorative shapes. See `decisions/ADR-037-the-welcome-page-carries-screenshots.md`, which also records why there is no photograph of a person on it.

One copy of the artwork exists. `src/kernel/ui/logo.ts` imports that file with `?raw` and `vite.config.ts` inlines it into `index.html` as the tab icon at build time, so nothing is pasted into a second place to go stale. Inline rather than `<link href>` because the single-file build has to work saved to a disk with nothing beside it. The mark is `aria-hidden`: the word Adnotia is always next to it, and announcing both makes a screen reader say the name twice. Each copy's clip-path ids are rewritten per instance, because SVG ids are document-global and two marks sharing them clip to whichever resolved first.

Two clip-path halves, one shared path. When embedding, use two full `<path>` elements, never `<use>` referencing a path that already carries a `clip-path` — the clone inherits it and the second half disappears. This bit us once.

## Voice

Written for the person described in Principles.

- Sentence case everywhere, including headings and chip labels.
- Short sentences. Plain words. No jargon a Library entry has not explained.
- Forgiving. "A day missing", not "you forgot". "Filled in later", not "backfilled late".
- No exclamation marks. No "great job". No cheerleading.
- Anchors and chips are phrased the way a person would say them: "Took ages to drop off", "Couldn't switch my brain off", "Locked in, followed things through".
- Anything a clinician reads is descriptive and specific: "Cover 9:30am to 4:30pm, about 7h of a 17h waking day." Never "should", "increase", "decrease", "recommend".
- Anything a child reads is concrete and present-tense: "First shoes, then tablet."
- Evidence wording is fixed by the rubric: "Established", "Promising", "Plausible". "Evidence-based" appears only for Tier A.
