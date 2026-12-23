# The report for a clinician

Status: draft 3 · 17 December 2026, after the answers of that day (ADR-049) · one area of the phone app, in the manner of `design/lantern/SPEC.md`

Board: `report.html`. Renders: `shots/report-*.png`. The sheet as one printable document: `report-sheet-without-average.html`.

This area covers the way to the report, the sheet read on the phone, the screen-only "Before you go", handing the sheet to the system's print sheet, and the page on paper.

The build route is provisional and nothing here assumes one. The phone screens are Lantern. The sheet is the first build's, changed only where an answer says so (section 1).

The questions this area asked are answered in `design/lantern/QUESTIONS.md`, by delegation. Section 11 lists each with its number. Every answer stands until the owner says otherwise.

**Changed, 23 December 2026 (ADR-059).** In the app the page called "Daily record" below is "For your prescriber", its button is "See the sheet", and "Cover" is "Which days". The sheet, its heading and every word on paper are as they were. See `docs/decisions/ADR-059-a-tool-opens-on-the-thing-you-do.md`.

## 1. What is fixed

- **The sheet's words are the first build's, with three changes.** Every word and figure on the sheet in this board was made by the first build's engine (`src/kernel/reports`, `src/modules/medication`, `src/modules/sleep`) from its thirty-day fixtures, moved to end on 23 November 2026. The answers change three things and no other:
  1. The 7-day rolling average and its one legend sentence are taken out (answers 90 and 157).
  2. The year is added to the dates of the range and of the Generated line (answer 161).
  3. "Page n of N" is printed at the foot of each page (answer 161).
- **Every figure can be checked.** The sheet ends with "Day by day", which holds the entered values the figures above it come from. Since the rolling average went, every mark on the dose chart is a number the person entered.
- **Nothing reaches a clinician that the person has not seen first, in the same words.** So printing is offered only on the screen that shows the sheet.
- **"Before you go" never leaves the screen.** It is not printed, not copied and not in the text export.
- **Medication is linked to nothing** (ADR-043, decision 7). This area sits behind the Medication door and reads no other tool.
- **Nothing about backups is raised here** (answer 99). The backup line lives on Me and never appears on Daily record or the sheet.
- **Not settled here:** evidence tiers and new dependencies. No word on the sheet changes beyond the three above without a new answer.

## 2. Where it is, and how many taps

| To reach | From anywhere | Path |
|---|---|---|
| Daily record | 3 | Me, Medication, Daily record |
| The sheet | 4 | then "Read the sheet" |
| The system's print sheet | 5 | then "Print or save as PDF" |
| Cover, Overall, Questions to ask, Before you go | 4 | a row on Daily record |
| A new question | 5 | Questions to ask, then New question |

The Medication page is titled "Medication log" and has a row "Daily record" over "What you logged, set out for your prescriber to read." (`medication-sleep.md`, section 3.3). The back pill here returns to it and reads "Medication", as that specification names the pill on every page under it.

**No tab is current on these pages** (answer 72). They are under Me, so the Me pill shows as current: a white fill with charcoal text at weight 700, as the tab bar draws a current tab. All four tabs are drawn as "others". Tapping a tab leaves Me for that place. These pages are two or more levels under Me, so each back pill names where it returns to.

## 3. Directions, as settled

Three choices were each drawn both ways. All three are answered.

- **The path: a Daily record page** (answer 91; screen 1). One page holds what shapes the sheet, and one pill opens the sheet. Overall, the questions and Before you go are in sight before anything can be printed. A second path, where the sheet was the page, was drawn and set aside; git history holds it.
- **The preview: the sheet set to be read** (answer 92; screens 9, 11, 12 and 24). The same words, figures and order as the paper, at the first build's on-screen sizes, in print's greys. The person can read every word the clinician will read. Pictures of the pages were drawn and set aside; git history holds them. The system's print sheet still shows the pages (screen 15).
- **The rolling average: removed** (answers 90 and 157; screen 11). The dashed line and the sentence "Dashed line: 7-day rolling average of focus. A single day’s rating moves more than the underlying picture does." are gone. Nothing else on the sheet differs. Putting it back would need a qualified reviewer to say so first. The sheet with the average was drawn and set aside; git history holds it.

**Before you go can be passed by, and that is intended** (answer 93). It is a row under the pill, and the sheet page does not point to it. It is private reflection, not a gate.

**The ground is charcoal** (answer 46). Daily record on white places was drawn and set aside; git history holds it.

## 4. The screens

Units are points on a 390 by 844 screen. The frame, header row, dock line, drawer and tabs are Lantern's and are not described again.

**Counting choices** follows SPEC section 3 and answer 65: the tabs, Me, a back control and the drawer handle are not counted; the capsule and capture are; a list of rows counts once, whatever each row opens; a single control standing outside a list counts by itself.

**Where a page ends** (answer 68). A page longer than the screen ends on a drawn edge at y 602, 4 above the capsule: a hairline, and below it solid ground down to the drawer. Nothing rests in a fade. A page stops where the finger leaves it, so a line can be cut clean at the edge at full strength. The paper ends on the same edge. At 320 pt wide the edge is at 416. With nothing running there is no capsule and no edge is drawn.

**A row's second line** is 15/20 wherever it is words, and a two-line row is 64 tall (answer 76).

### 4.1 Daily record (screens 1, 17, 21, 23)

A page on charcoal under the back pill "Medication".

| Part | Where | Words |
|---|---|---|
| Page title | 122 | "Daily record" |
| Helper line | 168 | "What you logged, set out for your prescriber to read." (answer 94). Once an appointment is marked, the first build's "Your last appointment was 3 Nov." takes its place, as in the first build. |
| Primary pill | below, 56 tall, white on charcoal | "Read the sheet" |
| List | below | four rows, each a title, a second line in ash 15/20 and a chevron |

The helper line makes no claim about pages or minutes. The first build's "A single page your prescriber can read in under a minute." was untrue of a sheet that runs to several pages.

The rows:

| Title | Second line | Opens |
|---|---|---|
| "Cover" | the range in force, such as "the last 30 days" | the Cover sheet |
| "Overall, compared with before you started" | the answer, such as "Much better"; no second line when left out | the Overall page |
| "Questions to ask" | "They print at the end of the report." | the Questions page |
| "Before you go" | "This is for you only and is not part of what prints." | the Before you go page |

**Choices: 4** (the pill, the list, the capsule, capture). 3 when nothing runs.

**States.**
- **Nothing logged** (17). The helper line, then the heading "Nothing to summarise yet" and "Log a few days first. Aim for at least a week at each dose before the appointment — that is usually the shortest stretch a prescriber can read a pattern from." There is no pill. The list has one row, "Questions to ask". 2 choices. No appointment is marked on this screen, so it is where the board shows the helper line's new words; the other Daily record screens show the example's appointment line.
- **Days logged, but none in the range** (added 22 December 2026, when it was built). This is what stands just after "Mark today" once the Undo has gone. The heading and body are the ones above, and the Cover row stays, so the person can choose earlier days again. Without it the sheet they had just handed over could not be opened.
- **One to six days in range.** The "Before you go" row is absent, because there is nothing to reflect on yet. That is intended, and nothing explains the absence (answer 93).
- **320 pt wide** (21). Titles and second lines wrap whole. Two of the four rows rest above the edge and two are a scroll away. The capsule stays one line and one height: it drops the task's name whole and its step ends in an ellipsis ("Write the ques…"), with the whole step in its spoken label and one tap away in Focus (answer 77).
- **Larger text** (23). Rows and the pill grow with their text. The page scrolls under the edge.

**Reading order.** Back, Me (current), the title, the helper line, the pill, each row as "title, second line, button", the capsule, capture, the Next line, the tabs.

**Same as Lantern:** the page title under a back pill, the helper line, the primary pill, Routines' row metric. **New:** a row whose title may wrap to two lines.

### 4.2 Cover (screen 2)

A stone sheet raised from Daily record. Title "Cover", "Close" at the right.

Five option rows, 52 tall, in the first build's words: "since 3 Nov", "the last 14 days", "the last 30 days", "the last 90 days", "everything logged". The chosen row is at weight 700 with a check. A tap chooses and closes.

- At 320 pt the rows keep their height and no label wraps. Not drawn.
- "since …" is absent until an appointment has been marked (answer 98). The first build showed it disabled as "since your last appointment".
- The range runs from the first to the last logged day inside it, as in the first build.

**Choices: 1** (the list). The capsule rides the sheet's top edge as a picture, as Lantern rules, and the page behind the sheet is dimmed (SPEC 9.9, answer 71). The dimming's strength is SPEC 9.9's to give; the board uses the stand-in the medication board uses.

**Reading order.** The title, Close, then the group "Cover" with each row as a radio button.

**Same as Lantern:** the sheet, the prototype's option row.

### 4.3 Overall (screen 3)

A page, not a sheet. Eight rows and a title this long do not fit a sheet with the capsule above it.

- Title, 28/34 so that it sits on two lines: "Overall, compared with before you started".
- Helper line: "Prescribers record this at every titration visit. Yours goes at the top of the report."
- Eight option rows, 44 tall on this page so that all eight rest above the edge: "Very much better", "Much better", "A little better", "No change", "A little worse", "Much worse", "Very much worse", then "Leave this out".

**"Leave this out" takes an answer back** (answer 95). It is the chosen row until an answer is given. Choosing it clears the answer, and the "Overall" row is then not printed, as the first build already leaves it out when there is no answer. The first build's hidden second tap on the chosen answer is gone.

The answer is the person's own. Nothing is worked out from the record. It prints as the row "Overall" in the sheet's first table: "Self-rated much better than before medication."

**Choices: 3** (the list, the capsule, capture). Eight rows in one list count once (answer 65).

At 320 pt the title takes three lines and the list scrolls under the edge. Not drawn.

### 4.4 Before you go (screen 4)

A page. Title "Before you go". Helper line: "Things worth knowing about your own record. This is for you only and is not part of what prints."

Then up to four notes, each a line in white 17/22 at 600 and a paragraph in ash 15/20. The words are the first build's and come from its engine, with one sentence changed. On this record there are two notes: "Your focus rating has been flat" and "What the report is for".

**The note on flat focus has a new last sentence** (answer 96). It reads: "It averaged 3.1 over the first half of your time on Elvanse 50mg and 3.0 over the second. If it feels like more has changed than that, it is worth saying so at the appointment." The first build ended it "…it is worth deciding whether what you want adjusted is the dose or the timing." That ending presumed the person wanted something adjusted and named dose and timing as the things to choose between. Both versions go to the qualified reviewer `docs/03-scope.md` asks for, as a courtesy and not a gate.

It has no buttons of its own. **Choices: 2** (the capsule, capture).

**Reading order.** Back, Me, the title, the helper line, each note as its line then its paragraph.

**Same as Lantern:** the prototype's prose page.

### 4.5 Questions to ask (screens 5 to 8)

A page. Title "Questions to ask". Helper line: "Add them as they occur to you. They print at the end of the report." Once an appointment is marked: "Since your appointment on 3 Nov. Add them as they occur to you."

- **The list.** Each question in white 17/22, wrapping whole, with "Remove" at its right in ash 15/20 at 600 in a 64 by 44 target. The first build's visible control is "×". At 320 pt the question wraps in the 196 pt left of it (screen 25, behind the sheet). Spoken: "Remove question: " and the question. Removing leaves six seconds of Undo on the Next line, reading "Question removed".
- **"New question"**, Lantern's add row.
- **"I have had the appointment"**, a secondary pill.

**Choices: 5** (the list, New question, I have had the appointment, the capsule, capture).

**New question** (6). The capture sheet's shape. Title "New question". A white field that grows to a second line. Under it: "They print at the end of the report." The button is "Add", a charcoal pill 44 tall, because terracotta stays for capture's Save. The placeholder is the first build's: "Could we try splitting the dose?". A draft is kept when the sheet closes. 2 choices.

**I have had the appointment** (7). A stone sheet. The first build's confirmation is split at its own full stop: the title is "Mark today as your appointment?" and the line under it is "Your current questions will be cleared and the report will start covering the time since today." The button is "Mark today". Close leaves everything as it was. 1 choice.

**A sheet's title and Close.** The title stops 12 pt short of Close and takes a second line when it must. What is under it moves down and the sheet grows upward. At 390 pt this title fits on one line. At 320 pt it takes two (screen 25). This holds for every sheet in this area. "Cover" and "New question" fit on one line at 320 pt.

**Just after marking** (8). The questions are cleared, Cover moves to "since", and the Next line reads "Appointment marked" with Undo for six seconds. Undo brings back the questions and the earlier appointment date.

**States.** None: the helper line, the add row and the pill. One, many, and a long question are in screen 5.

**Reading order.** Back, Me, the title, the helper line, each question then its Remove, New question, I have had the appointment.

### 4.6 The sheet (screens 9, 11, 12, 14, 18, 19, 22, 24)

A page under the back pill "Daily record". It has no title of its own: the paper carries one.

| Part | Where | Words |
|---|---|---|
| Primary pill | 114, 56 tall | "Print or save as PDF" |
| Text button | right edge, ash, 44 tall | "Copy as text" |
| Status line | 180, only after a copy | "Copied. Paste it into an email or your patient portal." or "Couldn't copy automatically — try Print instead." |
| The paper | from 186 to the edge at 602; from 226 while the status line shows | the sheet |

**The paper** is the one object in the app that is not Lantern's. It is white, 358 wide from x 16 to 374, square at the foot, with a hair edge. It scrolls under the two buttons, which stay, and ends on the drawn edge above the capsule.

- It stands 8 pt outside Lantern's 24 and 366 edges on purpose (answer 97). Its own text starts at x 32 and ends at 358. This is the one exception to SPEC section 3's "one right edge". A paper held to 342 wide would make wide tables scroll sideways sooner.
- The words, the order and the figures are the sheet's, as section 1 leaves them. On any build route the sheet is drawn and printed from the existing report HTML (answer 156).
- **What the screens show.** 9 is the letterhead and "Where things stand". 11 is "Dose over time". 12 is "Day by day", the table every figure is checked against. 24 is the foot: "About this record", which is the record's own account of its quality, then "Questions for this appointment". The person meets record quality here before anyone else does.
- **The letterhead carries the year** (answer 161): "Monday 26 October 2026 to Monday 23 November 2026" and "Generated Tuesday 24 November 2026 from a self-kept daily log." The year follows each of the three dates. Short dates elsewhere on the sheet, such as "26 Oct" in a table, are unchanged.
- **Page numbers are on paper only.** The paper on the phone is one scroll and has no pages.
- Sizes are the first build's on-screen sizes: title 22, section headings 16, text 13, tables and legends 12.5.
- **The body is the system's sans, as the first build prints it, and the headings keep its serif** (answer 159). No font file is used for the sheet, on the phone or on paper. The board was drawn on a machine with neither San Francisco nor Charter, so it shows Inter and a serif fallback in their place.
- Colour is print's greys, so the phone shows what the printer will give. The one exception is the mark in the letterhead, which keeps its sage and terracotta on the phone and on paper (answer 160): it carries no information. There is no Lantern mapping for chart colours.
- Wide tables scroll sideways inside the paper, as in the first build.
- Charts fit the paper's width.

**Choices: 4** (Print or save as PDF, Copy as text, the capsule, capture).

**After each button.**
- "Print or save as PDF" hands the document to the system's print sheet (15). Paper size, the printer and saving as a PDF are chosen there. When it closes the app says nothing, because it cannot know whether anything printed.
- "Copy as text" copies the first build's plain-text export and shows the status line (14). The line is a polite live region and stays until the page is left. The text export loses the rolling average's sentence and gains the year, as the sheet does.

**States.**
- **One day** (18). The engine leaves out the sections that need more days. The letterhead says "1 of 1 days logged (100%)".
- **A partial record** (19). Under 70% the letterhead carries "Note: 10 days in this range have no entry, so the figures below rest on a partial record." with a rule beside it. It stands, word for word (answer 162): it is the record saying how complete it is, on the sheet only, and the person reads it before the clinician does. Lantern's rule against counting misses is about the app's screens and tasks.
- **Nothing logged.** This page is not reachable.
- **320 pt wide** (22). The two buttons stack and the paper starts lower. The paper keeps its sizes.
- **Larger text.** The buttons grow. The paper follows the system text size, and its tables scroll sideways sooner.

**Reading order.** Back, Me, Print or save as PDF, Copy as text, the status line when present, then the paper as an article named "Daily record, as it will print": its headings are headings, its tables are tables, and each chart is one image with the first build's label.

**One floor is not met.** Text inside the charts scales with the chart and is about 4.6 px on the phone. `docs/05-architecture.md` and ADR-027 accept this for a graphic on one condition, which holds: each chart has a spoken label, a legend in body text and its figures in words beside it. A larger view of a chart is not designed (section 9).

### 4.7 The system's print sheet (screen 15)

It is the system's, drawn as a stand-in in the system's face. None of its words are ours. Both iOS and Android offer a printer, a paper size and saving as a PDF from it. Where a saved PDF goes after that is the person's choice, and the app does not follow it.

## 5. The page on paper

The board's pages were drawn by printing the sheet document to PDF at A4 and US Letter. That is how the pictures were made, not how the app must print. What follows are requirements on the printed page, whatever produces it.

- Portrait, 13 mm margins. Body 10 pt, tables 7.6 pt, title 16 pt, section headings 11.5 pt. These are the first build's printed sizes.
- The body in the system's sans and the headings in the first build's serif (answer 159).
- All greys, with one exception: cover band #333, sleep band #c9c9c9, gap band #eee, grid #ccc, lines black, severity #ddd, #999 and #333. The exception is the mark in the letterhead. It prints in its sage and terracotta where the printer has colour, and survives a grey printer because it carries no information (answer 160). `docs/07-design-system.md` is to be corrected to name this one exception.
- **The letterhead** opens the sheet: the mark and "Adnotia", "Daily record", the medication, the dates with their year and "28 of 29 days logged (97%)", then "Generated Tuesday 24 November 2026 from a self-kept daily log." A rule closes it.
- **Record quality** closes it: "About this record", in the reviewed words, then "Questions for this appointment".
- **"Page n of N" is at the foot of every page** (answer 161), such as "Page 2 of 4", where the print route can make it. In the sheet document it is the page's own bottom margin box, at the right, 8 pt, in black. Chromium prints it.
- **No name** (answer 161). The app holds none, and the person can write theirs on the page.
- **The Sleep section prints two lines and no table** (answers 81 and 163): the nights recorded, and the typical lights out, awake and hours, from the log's own three fields, with the grey band on "Cover across the day". The log does not ask the questions a table would need.
- Column headings repeat on every page a table crosses. Rows, dose blocks and note lines do not split.

**Four layout changes from the first build, none of them to words** (answer 158).
1. "Cover across the day" is held to 82 mm tall on paper. At full width it could not follow "Dose over time" on page one, and left most of that page empty.
2. A legend stays with the chart or paragraph above it, and a heading stays with what follows it.
3. The focus dots print dark grey. `print.css` leaves them terracotta, which `docs/07-design-system.md` says should not survive to paper.
4. "What changed in daily life" is kept whole, with its heading and its two column headings, "Went better than usual" and "Still fell apart". It opens page 3 whole on both paper sizes. A record with more notes than one page holds would still break; then the two column headings must repeat, which the first build's markup cannot do. That case is not designed.

**How many pages.** The count follows the face, and the system's sans is a different face on each phone. Measured here by printing the sheet document:

| Face | A4 | US Letter |
|---|---|---|
| Inter, this machine's system sans | 5 | 4 |
| Liberation Sans, which has Arial's widths | 4 | 4 |

In Inter the "Day by day" table wraps its times on A4's narrower page, and "About this record" and the questions fall to a fifth page. Answer 158 says the sheet stays four pages; that was measured in Instrument Sans, before answer 159 moved the sheet to the system's sans. The four layout changes hold either way. The count on an iPhone and on an Android phone is to be checked on each (section 11).

## 6. Measured

Measured in Chromium on the board, each phone at 390 by 844 (three at 320 by 640: Daily record, the sheet, and the appointment sheet). Renders are at one pixel to the point.

- **Text size.** Nothing under 12 px, except text inside the sheet's charts (4.6 px, section 4.6). The system's status bar, keyboard and print sheet are stand-ins and were not measured.
- **Targets.** None under 44 by 44. Overall's rows are 44 tall.
- **Contrast.** The lowest pair on every running screen is Lantern's own terracotta on the lifted capsule, 4.72. On the paper the lowest is muted on the stone note, 5.9. The Me pill when current is charcoal on white, 15.3. Nothing is drawn in a fade. The page behind a sheet is dimmed and cannot be read or used, so its text is not one of these pairs.
- **Choices,** by the reading of answer 65. The most on any screen is 5: Questions to ask, and the moment after marking an appointment.
- **Above the edge at 390 by 844.** Daily record's four rows end at 572. Overall's eight rows end at 600, 2 above the edge. Questions to ask, with three questions, ends at 564.
- **At 320 pt.** Cover, Overall, Questions to ask and New question are specified and not drawn. Their rules are in sections 4.2, 4.3 and 4.5.

## 7. What is Lantern's and what is new

| Lantern's, unchanged | New in this area |
|---|---|
| The frame, the capsule, capture, the drawer, the tabs, Me | The paper |
| Page title under a back pill; helper line | A menu row whose title may wrap |
| Primary and secondary pills; the text button | A question row with "Remove" |
| The sheet and the capture sheet's field; the dimmed page behind a sheet | A charcoal "Add" pill in a sheet |
| The prototype's option row and prose page | A status line under the buttons |
| Undo on the Next line | A sheet title that wraps clear of Close |
| The drawn edge where a page ends (SPEC 7) | Option rows 44 tall on Overall |
| The Me pill as current, and no tab current, under Me (SPEC 9.10, 9.11) | |
| A row's second line at 15/20 (SPEC 9.7) | |

## 8. Found while drawing, and what became of each

1. **"A single page" was not true at thirty days.** The helper line is reworded (answer 94).
2. **The sheet carried no year.** The year is added to the range and the Generated line (answer 161).
3. **The sheet carried no name and no page numbers.** Page numbers are added; a name is not (answer 161).
4. **"1 of 1 days logged" and "crash on 0 of 1 days"** are what the engine prints for one day. Unchanged.
5. **The "Sleep" section prints two lines and no table.** That is the intended sheet (answers 81 and 163).
6. **"Kept in Adnotia, a self-managed daily log on the patient's phone"** is now literally true. Unchanged.
7. **The partial-record note counts days with no entry.** It stands, word for word (answer 162).
8. **"Your focus rating has been flat"** has a new last sentence (answer 96).
9. **At 320 pt the capsule's step ends in an ellipsis.** Accepted (answer 77).
10. **New in this draft: the page count follows the system's face** (section 5). Five pages on A4 in Inter, four in a face of Arial's widths.
11. **New in this draft: the range of one day reads "Monday 23 November 2026 to Monday 23 November 2026".** It is what the engine prints for one day, with the year added. Unchanged.

## 9. Not designed

- A larger view of a chart on the phone.
- The frame at larger text, and the compact handle at 320 pt, which the SPEC gives only in outline.
- Sending the PDF by the share sheet as a separate button. Saving as a PDF from the print sheet covers it.
- The observation log's and routines' printed pages, which belong to Family.
- Cover, Overall, Questions to ask and New question drawn at 320 pt. Their rules are written; only the appointment sheet is drawn.
- "What changed in daily life" when it is longer than one page.
- Page numbers on a print route that cannot make them. Answer 161 asks for them "where the print route can".
- The year on a range that crosses a year's end. The rule here puts the year after every date in the letterhead, so it needs no special case.

## 10. Wording

The words a person reads in this area were approved by area, to build on (answer 78). Words a clinician reads were answered one by one.

**Changed on the sheet, which a clinician reads.** Nothing else on it was written or changed.

| Change | Where | Answer |
|---|---|---|
| The dashed line and "Dashed line: 7-day rolling average of focus. A single day’s rating moves more than the underlying picture does." removed | "Dose over time" | 90, 157 |
| The year after each date: "Monday 26 October 2026 to Monday 23 November 2026", "Generated Tuesday 24 November 2026 from a self-kept daily log." | the letterhead | 161 |
| "Page n of N", such as "Page 2 of 4" | the foot of each printed page | 161 |
| The body in the system's sans, with no font file | the whole sheet | 159 |
| The four layout changes in section 5 | paper | 158 |

**Changed for the person.**

| Words | Where | Was | Answer |
|---|---|---|---|
| "What you logged, set out for your prescriber to read." | the helper line on Daily record | "A single page your prescriber can read in under a minute." | 94 |
| "Leave this out" | the eighth row on Overall | nothing; a hidden second tap | 95 |
| "If it feels like more has changed than that, it is worth saying so at the appointment." | the end of the note on flat focus, in Before you go | "If it feels like more has changed than that, it is worth deciding whether what you want adjusted is the dose or the timing." | 96 |

**New words, approved to build on** (answer 78).

| Words | Where | Read by | The first build has |
|---|---|---|---|
| "Read the sheet" | the primary pill on Daily record | the person | nothing; the report was on the page |
| "Remove" | the visible word on each question | the person | "×" |
| "Remove question: " and the question | spoken label of that control | the person, by screen reader | "Remove question" |
| "Mark today" | the button on the appointment sheet | the person | the browser's own OK |
| "Appointment marked" | the Next line, six seconds after marking | the person | nothing |
| "Question removed" | the Next line, six seconds after Remove | the person | nothing |
| "Daily record, as it will print" | spoken name of the paper | the person, by screen reader | nothing |

Reused and re-cut, not rewritten:

- The first build's one confirmation, "Mark today as your appointment? Your current questions will be cleared and the report will start covering the time since today.", is split at its own full stop into a sheet title and a line.
- "since 3 Nov" is the first build's "since " and the date. The disabled row "since your last appointment" is left out (answer 98).

No child reads anything in this area.

## 11. The questions, and their answers

Each question this area asked, with the number it carries in `design/lantern/QUESTIONS.md` and what was answered there on 17 December 2026.

| Asked | Number | Answered |
|---|---|---|
| The rolling average: keep or remove? | 90, 157 | Removed, with its legend sentence |
| The path | 91 | A Daily record page |
| The preview | 92 | The sheet set to be read |
| Before you go can be passed by | 93 | A row is enough; absent under seven days on purpose |
| "A single page your prescriber can read in under a minute." | 94 | Reworded |
| No year, no name, no page numbers | 161 | The year and page numbers added; no name |
| Taking back an Overall answer | 95 | "Leave this out", an eighth row |
| "…the dose or the timing." | 96 | Replaced; both versions go to the reviewer |
| The partial-record note counts days | 162 | It stands, word for word |
| Instrument Sans on the printed page | 159 | The system's sans, on paper and on the phone |
| The mark in colour on paper | 160 | It stays in colour; the design document is corrected |
| "Remove", "Read the sheet", "Mark today", "Appointment marked", "Question removed" | 78 | Approved to build on |
| The capsule's step at 320 pt | 77 | An ellipsis is accepted |
| The paper's width | 97 | 358, the one exception |
| The "since" row before any appointment | 98 | Left out |
| Sleep on the sheet | 81, 163 | Two lines and no table |
| The backup reminder beside the report | 99 | Not raised here |
| The four layout changes on paper | 158 | Approved |
| Counting choices | 65 | A list counts once |
| The end of a long page | 68 | A drawn edge |
| Pages under Me | 72 | No tab current; the Me pill is |
| A row's second line | 76 | 15/20 |

**Still owed to a person, and not answered by any of these.**

- The qualified reviewer `docs/03-scope.md` asks for: the remaining questions there, which now start at the dose chart's juxtaposition, and the two versions of the Before you go sentence (answers 90 and 96).
- A decision record for removing the rolling average, before the code that removes it (ADR-049).

**New in this draft, for the owner.**

1. **The page count in the system's sans.** In Inter the sheet is five pages on A4; in a face of Arial's widths it is four (section 5). Answer 158 expected four. Count the pages printed from an iPhone and from an Android phone before deciding whether anything should be tightened.
2. **The year's form.** Drawn as the year after each date in the letterhead: "Monday 26 October 2026 to Monday 23 November 2026". Answer 161 says to add the year and does not give the form.
3. **Where the page number sits.** Drawn at the foot, at the right, 8 pt. Answer 161 says "at the foot".
