# The report for a clinician

Status: draft 2 · 16 December 2026, after an independent review · one area of the phone app, in the manner of `design/lantern/SPEC.md`

Board: `report.html`. Renders: `shots/report-*.png`. The sheet as two printable documents: `report-sheet-with-average.html` and `report-sheet-without-average.html`.

This area covers the way to the report, the sheet read on the phone, the screen-only "Before you go", handing the sheet to the system's print sheet, and the page on paper.

The build route is not decided and nothing here assumes one. The phone screens are Lantern. The sheet is the first build's, word for word.

## 1. What is fixed, and what this area may not settle

- **The sheet's words are not touched.** Every word and figure on the sheet in this board was made by the first build's engine (`src/kernel/reports`, `src/modules/medication`, `src/modules/sleep`) from its thirty-day fixtures, moved to end on 23 November 2026. Nothing on it was typed by hand.
- **Every figure can be checked.** The sheet ends with "Day by day", which holds the entered values the figures above it come from.
- **Nothing reaches a clinician that the person has not seen first, in the same words.** So printing is offered only on the screen that shows the sheet.
- **"Before you go" never leaves the screen.** It is not printed, not copied and not in the text export.
- **Medication is linked to nothing** (ADR-043, decision 7). This area sits behind the Medication door and reads no other tool.
- **Not settled here:** anything printed for a clinician, evidence tiers, and new dependencies. New words for the person are marked "proposed, for the owner" and listed in the last two sections.

## 2. Where it is, and how many taps

| To reach | From anywhere | Path |
|---|---|---|
| Daily record | 3 | Me, Medication, Daily record |
| The sheet | 4 | then "Read the sheet" |
| The system's print sheet | 5 | then "Print or save as PDF" |
| Cover, Overall, Questions to ask, Before you go | 4 | a row on Daily record |
| A new question | 5 | Questions to ask, then New question |

The other designer's Medication page is titled "Medication log" and has a row "Daily record" with the first build's line under it. The back pill here returns to it and is labelled "Medication log".

The tab stays that of the place Me was opened from. The boards show Today.

## 3. Directions

There are three real choices. Each is drawn both ways.

### 3.1 The path

- **A, a Daily record page** (screen 1). One page holds what shapes the sheet, and one pill opens the sheet. It costs one tap more than B. Overall, the questions and Before you go are in sight before anything can be printed.
- **B, the sheet is the page** (screen 16). Medication opens straight on the paper. Cover is a pill and printing is a text button. It saves a tap. Overall, the questions and Before you go fall to the end of a long scroll, and print can be tapped before any of them is seen. "Copy as text" has no room beside the two and moves to the end of the paper. The Cover pill is Lantern's time pill set on charcoal, which SPEC 9.5 does not list.

**Recommended: A.**

**A's own cost.** The first build showed "Before you go" on the same page as the report. In A it is a row, so a person can read the sheet and print without opening it. The row sits directly under the pill and says what it is. Whether that is enough is a question for the owner.

### 3.2 The preview

- **A, the sheet set to be read** (screens 9 to 12 and 24). The same words, figures and order as the paper, at the first build's on-screen sizes, in print's greys. The person can read every word the clinician will read.
- **B, pictures of the pages** (screen 13). Exactly what the printer gets. At 342 pt wide the page's text is about 4 pt, so reading it means zooming every page.

**Recommended: A.** The system's print sheet already shows the pages (screen 15), so B's one advantage is not lost.

### 3.3 The rolling average

`docs/03-scope.md` names the 7-day rolling average of focus as the item on the sheet closest to what the MHRA's guidance warns about: a figure the person did not enter, with a legend about how to read it.

- **Direction 1, kept** (screen 10; `report-sheet-with-average.html`). As the first build prints it: a dashed line and the sentence "Dashed line: 7-day rolling average of focus. A single day’s rating moves more than the underlying picture does."
- **Direction 2, removed** (screen 11; `report-sheet-without-average.html`). The dashed line and that one sentence are gone. Nothing else on the sheet differs. Every mark left on the chart is a number the person entered.

**Recommended: direction 2.** It costs the clinician a smoothed line they can draw by eye from the dots. This is clinician-facing content, so it is the owner's to decide, with the qualified reviewer the scope document asks for.

## 4. The screens

Units are points on a 390 by 844 screen. The frame, header row, dock line, drawer and tabs are Lantern's and are not described again. A count of choices follows Lantern's rule: the tabs, Me, a back control and the drawer handle are not counted; the capsule and capture are; a list counts once.

### 4.1 Daily record (screens 1, 17, 20, 21, 23)

A page on charcoal under the back pill "Medication log".

| Part | Where | Words |
|---|---|---|
| Page title | 122 | "Daily record" |
| Helper line | 168 | "A single page your prescriber can read in under a minute." Once an appointment is marked: "Your last appointment was 3 Nov." Both are the first build's. |
| Primary pill | below, 56 tall, white on charcoal | "Read the sheet" (proposed, for the owner) |
| List | below | four rows, each a title, a second line and a chevron |

The rows:

| Title | Second line | Opens |
|---|---|---|
| "Cover" | the range in force, such as "the last 30 days" | the Cover sheet |
| "Overall, compared with before you started" | the answer, such as "Much better"; no second line when unanswered | the Overall page |
| "Questions to ask" | "They print at the end of the report." | the Questions page |
| "Before you go" | "This is for you only and is not part of what prints." | the Before you go page |

**Choices: 4** (the pill, the list, the capsule, capture). 3 when nothing runs.

**States.**
- **Nothing logged** (17). Heading "Nothing to summarise yet" and "Log a few days first. Aim for at least a week at each dose before the appointment — that is usually the shortest stretch a prescriber can read a pattern from." There is no pill. The list has one row, "Questions to ask". 2 choices.
- **One to six days in range.** The "Before you go" row is absent, because the first build shows it from seven days. Nothing explains the absence.
- **White places** (20). The pill is charcoal and the capsule is the one dark object.
- **320 pt wide** (21). Titles and second lines wrap whole. The list stops where the dock's fade begins, so no row shows beside or under the capsule. Two of the four rows rest above the capsule and two are a scroll away. The capsule drops the task's name whole and its step ends in an ellipsis ("Write the ques…"), as SPEC section 4 allows for a step too long for line 1.
- **Larger text** (23). Rows and the pill grow with their text. The page scrolls.

**Reading order.** Back, Me, the title, the helper line, the pill, each row as "title, second line, button", the capsule, capture, the Next line, the tabs.

**Same as Lantern:** the page title under a back pill, the helper line, the primary pill, Routines' row metric. **New:** a row whose title may wrap to two lines.

### 4.2 Cover (screen 2)

A stone sheet raised from Daily record. Title "Cover", "Close" at the right.

Five option rows, 52 tall, in the first build's words: "since 3 Nov", "the last 14 days", "the last 30 days", "the last 90 days", "everything logged". The chosen row is at weight 700 with a check. A tap chooses and closes.

- At 320 pt the rows keep their height and no label wraps. Not drawn.
- "since …" is shown only once an appointment has been marked. The first build showed it disabled as "since your last appointment". A row that cannot be used and does not say why is left out here instead.
- The range runs from the first to the last logged day inside it, as in the first build.

**Choices: 1** (the list). The capsule rides the sheet's top edge as a picture, as Lantern rules.

**Reading order.** The title, Close, then the group "Cover" with each row as a radio button.

**Same as Lantern:** the sheet, the prototype's option row.

### 4.3 Overall (screen 3)

A page, not a sheet. Seven answers and a title this long do not fit a sheet with the capsule above it.

- Title, 28/34 so that it sits on two lines: "Overall, compared with before you started".
- Helper line: "Prescribers record this at every titration visit. Yours goes at the top of the report."
- Seven option rows, 48 tall on this page so that all seven rest above the capsule: "Very much better", "Much better", "A little better", "No change", "A little worse", "Much worse", "Very much worse".

The answer is the person's own. Nothing is worked out from the record. It prints as the row "Overall" in the sheet's first table: "Self-rated much better than before medication."

**Choices: 3** (the list, the capsule, capture). Whether seven rows in one list count once is Lantern's open question 26.

At 320 pt the title takes three lines and the list scrolls. Not drawn.

**Not settled:** how an answer is taken back. In the first build a second tap on the chosen answer clears it. That is a hidden step. A row that clears it would need new words.

### 4.4 Before you go (screen 4)

A page. Title "Before you go". Helper line: "Things worth knowing about your own record. This is for you only and is not part of what prints."

Then up to four notes, each a line in white 17/22 at 600 and a paragraph in ash 15/20. The words are the first build's and come from its engine. On this record there are two: "Your focus rating has been flat" and "What the report is for".

It has no buttons of its own. **Choices: 2** (the capsule, capture).

**Reading order.** Back, Me, the title, the helper line, each note as its line then its paragraph.

**Same as Lantern:** the prototype's prose page.

### 4.5 Questions to ask (screens 5 to 8)

A page. Title "Questions to ask". Helper line: "Add them as they occur to you. They print at the end of the report." Once an appointment is marked: "Since your appointment on 3 Nov. Add them as they occur to you."

- **The list.** Each question in white 17/22, wrapping whole, with "Remove" at its right in ash 15/20 at 600 in a 64 by 44 target. The first build's visible control is "×"; the word is proposed, for the owner. At 320 pt the question wraps in the 196 pt left of it (screen 25, behind the sheet). Spoken: "Remove question: " and the question. Removing leaves six seconds of Undo on the Next line, reading "Question removed" (proposed, for the owner).
- **"New question"**, Lantern's add row.
- **"I have had the appointment"**, a secondary pill.

**Choices: 5** (the list, New question, I have had the appointment, the capsule, capture).

**New question** (6). The capture sheet's shape. Title "New question". A white field that grows to a second line. Under it: "They print at the end of the report." The button is "Add", a charcoal pill 44 tall, because terracotta stays for capture's Save. The placeholder is the first build's: "Could we try splitting the dose?". A draft is kept when the sheet closes. 2 choices.

**I have had the appointment** (7). A stone sheet. The first build's confirmation is split at its own full stop: the title is "Mark today as your appointment?" and the line under it is "Your current questions will be cleared and the report will start covering the time since today." The button is "Mark today" (proposed, for the owner). Close leaves everything as it was. 1 choice.

**A sheet's title and Close.** The title stops 12 pt short of Close and takes a second line when it must. What is under it moves down and the sheet grows upward. At 390 pt this title fits on one line. At 320 pt it takes two (screen 25). This holds for every sheet in this area. "Cover" and "New question" fit on one line at 320 pt.

**Just after marking** (8). The questions are cleared, Cover moves to "since", and the Next line reads "Appointment marked" (proposed, for the owner) with Undo for six seconds. Undo brings back the questions and the earlier appointment date.

**States.** None: the helper line, the add row and the pill. One, many, and a long question are in screen 5.

**Reading order.** Back, Me, the title, the helper line, each question then its Remove, New question, I have had the appointment.

### 4.6 The sheet (screens 9 to 12, 14, 18, 19, 22, 24)

A page under the back pill "Daily record". It has no title of its own: the paper carries one.

| Part | Where | Words |
|---|---|---|
| Primary pill | 114, 56 tall | "Print or save as PDF" |
| Text button | right edge, ash, 44 tall | "Copy as text" |
| Status line | 180, only after a copy | "Copied. Paste it into an email or your patient portal." or "Couldn't copy automatically — try Print instead." |
| The paper | from 186 to the dock line; from 226 while the status line shows | the sheet |

**The paper** is the one object in the app that is not Lantern's. It is white, 358 wide from x 16 to 374, square at the foot, with a hair edge. It scrolls under the two buttons, which stay.

- It stands 8 pt outside Lantern's 24 and 366 edges on purpose. Its own text starts at x 32 and ends at 358. This is the one break of SPEC section 3's "one right edge" in this area. A paper held to 342 wide would cost each table 16 pt.

- The words, the order and the figures are the first build's sheet, unchanged. That is the requirement. How a build produces them is not set here.
- **What the screens show.** 9 is the letterhead and "Where things stand". 10 and 11 are "Dose over time". 12 is "Day by day", the table every figure is checked against. 24 is the foot: "About this record", which is the record's own account of its quality, then "Questions for this appointment". The person meets record quality here before anyone else does.
- Sizes are the first build's on-screen sizes: title 22, section headings 16, text 13, tables and legends 12.5.
- The headings keep the first build's serif. The body is Instrument Sans (proposed, for the owner).
- Colour is print's greys, so the phone shows what the printer will give. The one exception is the mark in the letterhead, which keeps its sage and terracotta on the phone and on paper, as the first build's `print.css` keeps it on purpose: it carries no information. There is no Lantern mapping for chart colours and this draft does not invent one.
- Wide tables scroll sideways inside the paper, as in the first build.
- Charts fit the paper's width.

**Choices: 4** (Print or save as PDF, Copy as text, the capsule, capture).

**After each button.**
- "Print or save as PDF" hands the document to the system's print sheet (15). Paper size, the printer and saving as a PDF are chosen there. When it closes the app says nothing, because it cannot know whether anything printed.
- "Copy as text" copies the first build's plain-text export and shows the status line (14). The line is a polite live region and stays until the page is left.

**States.**
- **One day** (18). The engine leaves out the sections that need more days. The letterhead says "1 of 1 days logged (100%)".
- **A partial record** (19). Under 70% the letterhead carries "Note: 10 days in this range have no entry, so the figures below rest on a partial record." with a rule beside it.
- **Nothing logged.** This page is not reachable.
- **320 pt wide** (22). The two buttons stack and the paper starts lower. The paper keeps its sizes.
- **Larger text.** The buttons grow. The paper follows the system text size, and its tables scroll sideways sooner.

**Reading order.** Back, Me, Print or save as PDF, Copy as text, the status line when present, then the paper as an article named "Daily record, as it will print": its headings are headings, its tables are tables, and each chart is one image with the first build's label.

**One floor is not met.** Text inside the charts scales with the chart and is about 4.6 px on the phone. `docs/05-architecture.md` and ADR-027 accept this for a graphic on one condition, which holds: each chart has a spoken label, a legend in body text and its figures in words beside it. A larger view of a chart is not designed (section 9).

### 4.7 The system's print sheet (screen 15)

It is the system's, drawn as a stand-in in the system's face. None of its words are ours. Both iOS and Android offer a printer, a paper size and saving as a PDF from it. Where a saved PDF goes after that is the person's choice, and the app does not follow it.

## 5. The page on paper

The board's pages were drawn by printing the two sheet documents to PDF at A4 and US Letter, both directions at both sizes. That is how the pictures were made, not how the app must print. What follows are requirements on the printed page, whatever produces it.

- Portrait, 13 mm margins. Body 10 pt, tables 7.6 pt, title 16 pt, section headings 11.5 pt. These are the first build's printed sizes.
- All greys, with one exception: cover band #333, sleep band #c9c9c9, gap band #eee, grid #ccc, lines black, severity #ddd, #999 and #333. The exception is the mark in the letterhead. It prints in its sage and terracotta where the printer has colour, and survives a grey printer because it carries no information. The first build's `print.css` says so, and `docs/07-design-system.md` says "all colour goes to greys" without naming it. The owner may want that sentence corrected.
- **The letterhead** opens the sheet: the mark and "Adnotia", "Daily record", the medication, the dates and "28 of 29 days logged (97%)", then "Generated Tuesday 24 November from a self-kept daily log." A rule closes it.
- **Record quality** closes it: "About this record", in the reviewed words, then "Questions for this appointment".
- Column headings repeat on every page a table crosses. Rows, dose blocks and note lines do not split.
- At thirty days the sheet is **four pages** on A4 and four on US Letter, in both directions. Directions 1 and 2 differ on page 1 only.

**Four layout changes from the first build, none of them to words.**
1. "Cover across the day" is held to 82 mm tall on paper. At full width it could not follow "Dose over time" on page one, and left most of that page empty.
2. A legend stays with the chart or paragraph above it, and a heading stays with what follows it.
3. The focus dots print dark grey. `print.css` leaves them terracotta, which `docs/07-design-system.md` says should not survive to paper.
4. "What changed in daily life" is kept whole, with its heading and its two column headings, "Went better than usual" and "Still fell apart". In draft 1 it broke across pages, and its last lines opened page 3 under no heading, where a win and a miss differed only by sitting left or right. It now opens page 3 whole on both paper sizes. The cost is a shorter page 2. A record with more notes than one page holds would still break; then the two column headings must repeat, which the first build's markup cannot do. That case is not designed.

## 6. Measured

Measured in Chromium on the board after the repairs, each phone at 390 by 844 (three at 320 by 640: Daily record, the sheet, and the appointment sheet).

- **Text size.** Nothing under 12 px, except text inside the sheet's charts (4.6 px, section 4.6). The system's status bar, keyboard and print sheet are stand-ins and were not measured.
- **Targets.** None under 44 by 44.
- **Contrast.** The lowest pair on every running screen is Lantern's own terracotta on the lifted capsule, 4.72. On the paper the lowest is muted on the stone note, 5.9.
- **Choices.** The most on any screen is 5: Questions to ask, the moment after marking an appointment, and preview B.
- **At 320 pt.** Cover, Overall, Questions to ask and New question are specified and not drawn. Their rules are in sections 4.2, 4.3 and 4.5.

## 7. What is Lantern's and what is new

| Lantern's, unchanged | New in this area |
|---|---|
| The frame, the capsule, capture, the drawer, the tabs, Me | The paper |
| Page title under a back pill; helper line | A menu row whose title may wrap |
| Primary and secondary pills; the text button | A question row with "Remove" |
| The sheet and the capture sheet's field | A charcoal "Add" pill in a sheet |
| The prototype's option row and prose page | A status line under the buttons |
| Undo on the Next line | A sheet title that wraps clear of Close |
| | Option rows 48 tall on Overall |

## 8. Found while drawing

These are facts about the first build's sheet. None is changed here.

1. **"A single page" is not true at thirty days.** The helper line says "A single page your prescriber can read in under a minute." The sheet is four pages.
2. **The sheet carries no year.** "Monday 26 October to Monday 23 November" and "Generated Tuesday 24 November".
3. **The sheet carries no name and no page numbers.** Four loose pages cannot be put back in order or tied to a person.
4. **"1 of 1 days logged" and "crash on 0 of 1 days"** are what the engine prints for one day.
5. **The "Sleep" section and the sleep band need sleep fields.** Under ADR-044 they come from Medication's own. This board feeds them lights out, awake and hours asleep only, so the section prints two lines and no table.
6. **"Kept in Adnotia, a self-managed daily log on the patient's phone"** is now literally true.
7. **The partial-record note counts days with no entry.** It is reviewed wording and is the same on paper. It sits beside Lantern's rule against counts of misses.
8. **"Your focus rating has been flat"** ends "it is worth deciding whether what you want adjusted is the dose or the timing." It is shown to the person only. It is close to the line on describing.
9. **At 320 pt the capsule's step ends in an ellipsis** ("Write the ques…"). SPEC section 4 allows that for a longer step, with the whole step in the spoken label. The SPEC does not give the capsule at 320 pt, where an ordinary step becomes a "longer" one. The review read this as a break of "the step is never cut off", which the SPEC says of Today and Focus, not of the capsule. It is left as drawn and is a question for the owner.

## 9. Not designed

- A larger view of a chart on the phone.
- A way to take back an Overall answer.
- The charcoal-or-white choice for the sheet page beyond one white Daily record.
- The frame at larger text, and the compact handle at 320 pt, which the SPEC does not give.
- Sending the PDF by the share sheet as a separate button. Saving as a PDF from the print sheet covers it.
- The backup reminder that the first build showed beside the report. Its words name a browser, and whether the app may raise it at all is the owner's (ADR-044, decision 2).
- The observation log's and routines' printed pages, which belong to Family.
- Cover, Overall, Questions to ask and New question drawn at 320 pt. Their rules are written; only the appointment sheet is drawn.
- "What changed in daily life" when it is longer than one page.
- Path B and preview B beyond one screen each. Neither is recommended.

## 10. Proposed wording, for the owner

Nothing printed for a clinician was written or changed. Every word on the sheet is the first build's. No child reads anything in this area.

Every new word a person would read:

| Words | Where | Read by | The first build has |
|---|---|---|---|
| "Read the sheet" | the primary pill on Daily record | the person | nothing; the report was on the page |
| "Remove" | the visible word on each question | the person | "×" |
| "Remove question: " and the question | spoken label of that control | the person, by screen reader | "Remove question" |
| "Mark today" | the button on the appointment sheet | the person | the browser's own OK |
| "Appointment marked" | the Next line, six seconds after marking | the person | nothing |
| "Question removed" | the Next line, six seconds after Remove | the person | nothing |
| "Daily record, as it will print" | spoken name of the paper | the person, by screen reader | nothing |
| "Page 1 of 4" | preview B only, which is not recommended | the person | nothing |

Reused and re-cut, not rewritten:

- The first build's one confirmation, "Mark today as your appointment? Your current questions will be cleared and the report will start covering the time since today.", is split at its own full stop into a sheet title and a line.
- "since 3 Nov" is the first build's "since " and the date. The disabled row "since your last appointment" is left out.

Proposed, and not words, but they change what a clinician is handed:

- The sheet's body in Instrument Sans, on the phone and on paper. The first build prints in the system's sans.
- The four layout changes in section 5.
- Direction 2, which removes the rolling average and one legend sentence. No word is added.

## 11. Questions for the owner

For the owner, and for the qualified reviewer `docs/03-scope.md` asks for where marked.

1. **The rolling average.** Keep it (direction 1) or remove it with its legend sentence (direction 2)? Direction 2 is recommended. For the reviewer too.
2. **The path.** A, a Daily record page (recommended), or B, the sheet as the page?
3. **Before you go in path A.** A person can read the sheet and print without opening it. Is a row under the pill enough, or should the sheet page say once that it is there?
4. **"A single page your prescriber can read in under a minute."** The sheet is four pages at thirty days. The line is the first build's and is untrue. Should it change, and to what?
5. **The sheet has no year, no name and no page numbers.** Four loose pages cannot be put back in order or tied to a person. Should any of the three be added? A name is new data the app does not hold.
6. **Taking back an Overall answer.** It prints to the clinician. The first build clears it by a second tap on the chosen answer, which is hidden. Should there be a visible way, and in what words?
7. **"It is worth deciding whether what you want adjusted is the dose or the timing."** This ends the "Before you go" note on flat focus. It is for the person only. Does it sit on the right side of describe, never prescribe? For the reviewer too.
8. **The partial-record note counts days with no entry.** It is reviewed wording and prints. Does it stand beside Lantern's rule against counts of misses, as a fact about the record?
9. **Instrument Sans on the printed page.** It changes the face of a clinician's document and puts a bundled font into print. Keep the first build's system sans on paper instead?
10. **The mark in colour on paper.** `docs/07-design-system.md` says all colour goes to greys; `print.css` keeps the mark. Which is right, and should the document be corrected?
11. **"Remove" as a word,** in place of the first build's "×".
12. **"Read the sheet", "Mark today", "Appointment marked", "Question removed".** Are these the words?
13. **The capsule's step at 320 pt.** May it end in an ellipsis there, as SPEC section 4 allows for a longer step, or should line 1 take two lines as it does at larger text?
14. **The paper's width.** It stands 8 pt outside Lantern's edges on each side. Accept this one break, or hold it to 342?
15. **The "since" row before any appointment.** Left out here; the first build showed it disabled. Agreed?
16. **Sleep on the sheet.** Under ADR-044 the sleep fields are Medication's own. Until they are designed, the "Sleep" section prints two lines and no table. Is that the intended sheet?
17. **The backup reminder** that the first build showed beside the report. May the app raise it here at all (ADR-044, decision 2)?
