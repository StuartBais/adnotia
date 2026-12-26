# Lantern in the app: the medication log and sleep

Status: draft 3 · 17 December 2026 · accepted by delegation (ADR-048, ADR-049). Draft 3 applies the answers of 17 December 2026 in `design/lantern/QUESTIONS.md`; each stands until the owner says otherwise, and an answer the owner overturns takes its change here with it. What changed is listed in section 11. An area specification in the manner of `design/lantern/SPEC.md`, which it extends and never overrides. The board is `medication-sleep.html` beside this file, and its renders are `shots/medication-sleep-*.png`.

Units are points on a 390 × 844 screen. Section numbers written "SPEC 9.7" point into `design/lantern/SPEC.md`. No build route is assumed: where a control needs the platform, it says "the phone's own picker" and nothing more.

**Changed, 23 December 2026 (ADR-059).** Medication opens on today's questions and Sleep on last night's, with no index in front of either. Yes on Medication's door raises "What do you take?", one sheet with the name, the dose, the times and Done; the sheet for the times is gone. Under "Did you take it?" and "How did today go?" are four rows, "When it worked", "Side effects", "Last night" and "What happened", each open when it holds an answer, in place of "12 more questions, if they apply". "Records" is "Past days", or "Past nights" in Sleep, and "Daily record" is "For your prescriber". The tier stands under the question or the fields. The questions, their choices and what is kept are as below. The board shows the earlier pages. See `docs/decisions/ADR-059-a-tool-opens-on-the-thing-you-do.md`.

**Changed, 26 December 2026 (ADR-064).** "What do you take?" asks the name, then when, then one number for the whole day with its unit. The date line has "Yesterday" at its right, and Sleep's "The night before". A night is named by its two days, "Sunday night into Monday". "Took it late" opens "What time?" for that day only. What follows from a chip opens under the line that chip is on. Past days have the row to add one under the title. Sleep leaves hours asleep blank unless they are given, and says where a night kept there does not go. No word or figure on the sheet has changed. See `docs/decisions/ADR-064-the-light-is-for-every-tool.md`.

## 1. What this area is

Two things that the documents keep apart, and that this design keeps apart:

- **The medication log.** Its own section behind the "Medication" row in Me. Off until a person says they are taking medication for ADHD. It reads nothing from any other part of the app and nothing reads it (ADR-043, decision 7). It has its own three sleep fields for its own chart (ADR-044, decision 4).
- **Sleep.** One of the Day logs, reached from the Library's "Sleep" row. It has no door and no question in front of it.

A person who uses both writes a night twice. That cost was accepted in ADR-044. The design says so on the screen, in one sentence, and does not soften it with a quiet link.

Every field label, option and anchor below is the first build's, copied from `src/modules/medication/strings.ts`, `src/modules/sleep/strings.ts`, `src/kernel/today/` and `src/kernel/shell/baseline.ts`. Wording that had to be new is gathered in section 14. It was approved by delegation on 17 December 2026 (answer 78), to build on.

## 2. Where it lives in the five places

**Changed, 23 December 2026.** Medication and Sleep are both on the Tools tab, two taps from any screen, and on Home by name once used. Neither is on Today, which is the Tasks tool's page. Medication is not in Me. The rest of this section, and phones 1 and 9, show the earlier place. See `docs/decisions/ADR-058-help-first-and-tasks-one-tool-among-many.md`.

| Place | What is there | Dose field in sight |
|---|---|---|
| Today | Nothing, on or off | Never |
| Tasks | Nothing | Never |
| Routines | Nothing | Never |
| Library | "Sleep", as SPEC 12 lists it | Never |
| Me | "Medication", the third row, as SPEC 12 lists it | Only two taps past it, and only after Yes |

Taps, from any screen:

| To reach | Taps | Path |
|---|---|---|
| The question that turns the log on | 2 | Me, Medication |
| Today's entry, once on | 3 | Me, Medication, the date row |
| A required answer | 4 | The same, then the chip |
| Records | 3 | Me, Medication, Records |
| Before medication | 3 | Me, Medication, Before medication |
| Sleep | 2 | Library, Sleep |
| A night's entry | 3 | Library, Sleep, the date row |

**There is no real choice here, so none is drawn.** A shortcut to today's entry from Today or from the rest of today was considered and left out. SPEC 12 says Medication appears nowhere but behind its door, the brief says no other domain holds it, and a row on Today that waits until it is filled is a reminder nobody set. Three taps were accepted, to be looked at again after a fortnight of real use (answer 83). If they prove too many, the answer is a new decision by the owner, not a row added quietly.

**The Me row exists for everyone and reads the same on and off** (phone 1, answer 69). It carries no second line, no value and no mark. A person glancing at someone's Me screen learns nothing about treatment. Only Me's spoken hint changes once the log is on, as SPEC 9.10 already says.

## 3. Screens

Every screen below is a page pushed from a place: a back pill naming where it returns to, Me at the right, and a page title in 32/38 (SPEC 9.10). The capsule and capture are on the dock line as on any place, under Medication as everywhere (answer 70).

**No tab is current on Me or on any page under it** (answer 72). The Me pill shows as current instead, and tapping a tab leaves Me for that place. On a page one level under Me the back pill reads "Back", spoken "Back to Me"; a deeper page names where it returns to, "Medication". Pages under Sleep keep Library as the current tab. The Me pill's current state is SPEC 9.10's: a white fill with the label in charcoal at 700, carrying `aria-current`.

**Counts are given as answer 65 reads SPEC 3.** The back pill, "⋯", Me, the tabs and the drawer handle are the frame. A list of rows counts once, however many rows it has and whatever headings divide it. Questions answered in place on one page count once, all of them together. What counts by itself is a single control standing among the questions and not in a list: the "What you take" row, a disclosure row, an add row, a button, Close on a sheet, the capsule and capture. So that this is not a licence, a page filled in every day shows no more than three questions before its disclosure row; a page filled in once, such as Before medication, may show its four. Draft 2 counted each question by itself and found three pages over five; they now hold at 5, 4 and 4.

**Where a page ends.** Most pages here are longer than the screen. They do not end on SPEC 7's fade, because text resting in a fade falls below 4.5:1. They end on a drawn edge, as the open drawer's list does (SPEC 5.2 and 9.7): at y 602, 4 above the capsule, a hairline (`hair-dark`), and below it the ground is solid down to the drawer. Nothing shows behind or round the capsule. A line above the edge is at full strength and a line below it is not there. Once a page has moved, the same hairline sits under the header row at 104. The stills are drawn at positions where both edges fall between lines. In use a page does not settle between lines: it stops where the finger leaves it, with a line cut clean at full strength, and it ends with enough padding for its last line to clear the edge (answer 68, which takes the drawn edge for every scrolling surface in the app).

### 3.1 Me, for position (phone 1)

SPEC 12's five rows, unchanged. Drawn only to show the door. It belongs to its own area.

### 3.2 Medication, off (phone 2)

Reached by Me, then Medication, when the log is off.

| Part | Words | Type |
|---|---|---|
| Back pill | "Back", spoken "Back to Me" | frame |
| Title | "Medication log" | page title |
| Summary | "A daily record of dose, cover, side effects and sleep, summarised into one page for your prescriber." | meta, ash |
| Tier, in words | "Established. This is based on treatments with repeated trial evidence in adults with ADHD." | meta 15/20, ash; its opening word at 650 in white |
| Under the tier | "Every tier here is a proposal." | meta 15/20, ash, 4 under the tier |
| Question | "Are you currently taking medication for ADHD?" | heading 22/28, white |
| Answers | "Yes" (white pill, 56 tall), "No" (ash-20 pill) | control |
| Note | "You can turn this on later if that changes." | meta, ash |
| Row | "About this tool" over "What it is, what the evidence says, and what it will not do" | routine row with chevron |

- **Choices: 5.** Yes, No, About this tool, the capsule, capture. With nothing running, 4. Yes and No are counted each by itself, as buttons, because each leaves the page.
- **Yes** turns the log on and lands on 3.3. **No** returns to Me and changes nothing. Neither is undone by a timer; Yes is reversed under "⋯" on 3.3.
- **No field about a dose exists anywhere before Yes.** The page has no preview of the check-in.
- **About this tool** opens the log's Library entry (what it is, what the evidence says, what it will not do, references), which sits behind this door and is not in the Library's list. That page is the Library area's to draw; its text is `src/modules/medication/library.ts`, unchanged.
- **The tier is text of its own, directly under the summary and before anything can be switched on** (answer 103). Under it stands the first sentence of the first build's notice, until a second reader has confirmed the tiers (answer 104). The whole notice is on the entry behind "About this tool". No tier is assigned or changed here: the one drawn is the one in `src/`.
- **Reading order:** back, Me, title, summary, tier, the proposal line, question, Yes, No, note, About this tool, capsule, capture, the Next line, tabs.
- **States:** there is one. At 320 wide the question takes three lines and the two pills stay side by side (96 wide each). At the largest text sizes the pills stack, Yes first.

### 3.3 Medication log, on (phones 3 and 4)

| Part | Words |
|---|---|
| Back pill | "Back", spoken "Back to Me" |
| "⋯" | Opens 3.9 |
| Title | "Medication log" |
| Tier, in words | "Established. This is based on treatments with repeated trial evidence in adults with ADHD." In meta 15/20, ash, its opening word at 650 in white, 12 under the title |
| Under the tier | "Every tier here is a proposal." In meta 15/20, ash, 4 under the tier |
| Label | "So far today" |
| Row 1 | The logging day's date, "Tuesday 24 November", over what is written so far in the record's own words: "Elvanse 50mg at 8am · All on time". With nothing written: "Nothing to record yet" |
| Row 2 | "Records" |
| Row 3 | "Daily record" over "What you logged, set out for your prescriber to read." |
| Row 4 | "Before medication" over "Not set", or "focus 2 · mood 2 · 6h" |
| Row 5 | "About this tool" over "What it is, what the evidence says, and what it will not do" |

- **Choices: 3.** The list, the capsule, capture.
- Rows are routine rows (SPEC 9.7): no ring, a title in 17/22 at 500, a second line in ash 15/20, a 20 pt chevron whose ink ends at 366. A second line here is always a phrase or a sentence, so it is 15/20 and a row whose second line fits on one line is 64 tall (answer 76). A row grows with its second line; nothing is truncated. The one two-line row that is not 64 is "When you take it" in the sheet of 3.5, 62 tall: it is a 13/18 label over a 17/22 value, not a title over a line of words, so answer 76 does not reach it.
- **Row 1's date follows the after-midnight rule** of the first build: before 04:00 it is still yesterday's date.
- **The tier is never a letter, a badge or a row's second line** (answer 103; `library.md` 5.1). The person met it as text of its own at the door (3.2), before turning the log on. Here it is the full sentence again, as text of its own under the title, with the proposal line under it (answer 104), so that this page and Sleep (3.8) are one shape. The page has no summary line, so the tier stands where the summary would. Draft 3 first left it as the second line of the last row; a review found that against `library.md` 5.1, and it was moved. No tier is assigned or changed here: the one drawn is the one in `src/`.
- **The first view holds all five rows** at 390 by 844: the last row's words end 8 above the drawn edge. To fit them, "So far today" sits 12 under the proposal line, here and in Sleep.
- **Row 3's second line makes no claim about pages or minutes** (answer 94). The first build's "A single page your prescriber can read in under a minute." is untrue of a sheet that runs to four pages. The row keeps its name, "Daily record", because that is the sheet's printed title (answer 87).
- **"Questions to ask" is not a row here.** In the first build it sat on the report's screen, and it stays with the report, which this area does not draw.
- **Empty (phone 4):** the same five rows. Nothing asks for the baseline or for an entry.
- **Reading order:** back, More, Me, title, tier, the proposal line, "So far today", the five rows top to bottom (title, then second line), capsule, capture, the Next line, tabs.

### 3.4 Today's entry

One page, set out in section 4. Every answer is saved as it is made, with six seconds of Undo on the Next line (SPEC 9.8). There is no Save button. A sheet (3.5) holds what you take.

### 3.5 What you take (phones 6, 6b and 6c)

A stone sheet (SPEC 9.9) raised from the first row of the entry.

| Field | Label | Control |
|---|---|---|
| Name | "What you take" | white field, radius 16, 56 tall |
| Amount | "Dose" | white field, number keys |
| Unit | "Units" | switch on stone, "mg" and "ml" |
| Times | "When you take it" over the times, "8am" | a row with a chevron; raises the second sheet |
| Under them | "Carried from Monday 23 November." | meta, muted |

- **Choices: 3.** Close, the three fields answered in place (the name, the dose and the units) as one, and the row for times.
- **When you take it (phone 6b)** is a second stone sheet with the same header. It holds a pill for each time, each opening the phone's own time picker, then "Add another time". Close returns to What you take. **Choices: 3:** the times as one list, Add another time and Close.
- **The capsule rides each sheet's top edge as a picture,** 14 above it, as SPEC 9.9 has it and as the prototype draws it. It cannot be tapped and has no spoken label while a sheet is open (SPEC 4).
- **The page behind a sheet dims** (answer 71), so the capsule on the edge reads as part of the sheet and not as something lying on the page. The header row is drawn undimmed, because Me stays a working button above a sheet (SPEC 5.5). How strong the dim is belongs to SPEC 9.9; the board draws 45% black as a stand-in.
- All four values are carried from the nearest earlier day that had them, as in the first build, and the sheet says so. When the value had to come from a later day the first build's other sentence is used: "Carried back from Monday 23 November, because there is nothing earlier." The first build printed the date as 2026-11-23; here it is in words (answer 85). The year is added only when the carried day is in a different year from the entry's: "Carried from Wednesday 30 December 2026." on an entry in January 2027. "Carried back from …" takes the same form.
- A time is removed from inside the phone's picker sheet for that time, not by a swipe. The words for that control are not settled (section 12).
- **The first time (phone 6c):** the name and dose are blank, neither unit is chosen, and the row reads "When you take it" over "Not set". There is no carried line. Nothing is marked as required, and Close keeps whatever is there.

### 3.6 Records (phone 7)

| Part | Words |
|---|---|
| Back pill | "Medication" |
| Title | "Records" |
| Rows | One per day that has an entry, newest first |
| Add row | "Add a day" |

- **A row** is the first build's history line, part for part and in its order: the title "24 Nov, Tue", then in ash 15/20 the parts joined by "·": prescription, how taking it went, "focus 4", "mood 3", "Cover 9:30am to 4:30pm, about 7h", "mild crash", then heart if not Fine, eating if not Ate normally, each side effect as "Jittery (moderate) at 10am — Worst in the first hour". After them, the log's own night in the sleep record's format, whole: "11:40pm to 7am", "7h 20m between those", "7.25h asleep". On a line of its own under them, also 15/20, the first build's "Better: …", "Fell apart: …" and the note, joined by "·" as the first build joined them and each given in full. Phone 7 shows the same day as phone 5a's end, word for word.
- A part made by the app (a time, a dose, "focus 4") never breaks inside itself; the line breaks between parts. A part the person typed (a side effect's note, a medication's name) wraps at its own spaces, so nothing runs past x 296 at 320 wide. Measured: with every phone forced to 320, no text or control passes the margins.
- **A day with nothing written is not in the list.** Nothing says a day is missing, nothing counts days, and the list has no total.
- A row opens that day's entry (3.4), titled with its date. Changing an old day is allowed and is not marked on screen. The report's own footer already says how many entries were written later, in words the person sees first.
- "Add a day" opens the phone's own date picker, with future days unavailable, and then that day's entry.
- **Choices: 4.** The list, Add a day, the capsule, capture.
- **Empty (phone 7b):** the title, then "Nothing recorded yet" in white 17/22 over "What you fill in on Today shows up here, day by day." The second sentence is the first build's and is no longer true, because nothing is filled in on Today. It is replaced by: "What you write in an entry shows up here, day by day."
- **One row:** the row, then Add a day. **Many:** the list scrolls under the drawn edge of section 3.

### 3.7 Before medication (phone 8)

The first build's baseline page, word for word.

| Part | Words |
|---|---|
| Title | "Before medication" |
| Sub | "A typical week from before you started, as you remember it. Fill it in once and leave it — every average in the report gets read against these numbers." |
| Scale | "Focus and follow-through", with two end labels only: "Scattered" and "Locked in" |
| Scale | "Mood and irritability", with two end labels only: "Short-fused, low" and "Steady" |
| Number | "Hours slept on a typical night" |
| Text | "What a typical day looked like", placeholder "Could not start anything without a deadline" |
| Caveat | "Recalled after the fact, so treat it as a rough marker rather than a measurement. The report labels it as self-rated wherever it appears." |
| Text button | "Clear this", then "Cleared. The report will stop comparing against it." on the Next line with Undo |

- **Choices: 4.** The four questions answered in place as one, Clear this, the capsule and capture (answer 65). It is filled in once, so it may show its four questions with no disclosure row.
- Every field is optional. Saving is as the entry's. "Saved." is spoken, not shown.
- The mood label here is "Mood and irritability" and the daily one is "Mood and temper". Both are the first build's and both are kept.
- **This scale has end labels only, as in the first build** (`src/kernel/shell/baseline.ts`, which says so in a comment). The two ends stay in view whatever is chosen. Choosing 2, 3 or 4 shows no other words, and the daily anchors are never shown or spoken here (answer 89 keeps this). Each part is spoken as the first build's label: "1: Scattered", "2", "3", "4", "5: Locked in".
- Phone 8 is drawn scrolled past the opening sentence so that the scales, the caveat and Clear this are in one view.

### 3.8 Sleep, in the Library (phones 9, 10 and 10b)

**Sleep (phone 9)** has the shape of 3.3 so that one learnt page serves both.

| Part | Words |
|---|---|
| Back pill | "Library" |
| Title | "Sleep" |
| Helper | "When you went to bed, when you woke, and how the night went." |
| Tier, in words | "Promising. There is trial evidence for this in adults with ADHD, but the studies are small or have methodological weaknesses. Treat it as worth trying, not as proven." In meta 15/20, ash, its opening word at 650 in white, 12 under the helper |
| Under the tier | "Every tier here is a proposal." In meta 15/20, ash, 4 under the tier |
| Label | "So far today" |
| Row 1 | The date, over "11:40pm to 7am · 7h 20m between those · 7.25h asleep", or "Nothing to record yet" |
| Row 2 | "Records" |
| Row 3 | "About this tool" over "What it is, what the evidence says, and what it will not do" |

- **Choices: 3.**
- **The tier is text of its own under the summary** (answer 103), in full, with the proposal line under it (answer 104). Draft 2 set it as the second line of "About this tool" at 13/18, the least readable form of the most important sentence on the page. No tier is assigned or changed here: the one drawn is the one in `src/`.
- **There is no door.** The first build asked "Would you like to keep a note of how you sleep?" before showing the tool. The brief says the five places exist from the start and first run asks for nothing, so the question is dropped (answer 84).

**A night (phones 10 and 10b).**

| Field | Label | Control | Required |
|---|---|---|---|
| `bed` | "Lights out" | time pill | yes |
| `wake` | "Awake for the day" | time pill | yes |
| `hours` | "Hours actually asleep" | number pill, with "Filled in from the times above. Change it if time in bed was not time asleep." | no |
| `quality` | "How the night went" | eleven chips, any number | no |
| `latency` | "Roughly how long to drop off, in minutes" | number pill, only while "Took ages to drop off" is ticked | no |
| `note` | "Anything worth remembering about the night" | text field | no |

- The eleven chips, in the first build's order: "Took ages to drop off", "Couldn't switch my brain off", "Wired but exhausted", "Woke in the night", "Woke too early", "Restless legs", "Vivid or bad dreams", "Lost track of time, went to bed late", "Slept far longer than usual", "Rough to wake up", "Took something to help me sleep".
- Hours is filled in from the two times, to a quarter of an hour, and a typed value wins. Because it then holds a value it stays in view, as ADR-032 has it. The other two questions sit behind "2 more questions, if they apply".
- **Choices: 4,** on the first view and open: the questions answered in place as one, the row for more, the capsule and capture (answer 65). It is filled in every day and shows three questions before its disclosure row, which is the most such a page may.
- Records for Sleep (phone 9b) is 3.6 with the sleep record's line: "11:40pm to 7am · 7h 20m between those · 7.25h asleep · about 45 minutes to drop off · Took ages to drop off · Woke in the night", and the night's note on its own line.

### 3.9 "⋯" on the log (phones 12 and 12b)

A stone sheet titled "Medication log".

| Part | Words | What follows |
|---|---|---|
| Option row | "Turn this off" | The log's rows and its spoken hint go; its data stays. "Tool disabled. Its data is still here." on the Next line, with Undo |
| Line | "Its data is still here if you turn it on again." (from the first build's sentence) | |
| Quiet text button, muted 17/22 at 600 | "Delete data" | The confirm step |

- **Choices: 3.** Turn this off, Delete data and Close.
- **The confirm step (phone 12b)** is the same sheet retitled "Delete data": the first build's sentence, less "in this space" (answer 78), "Delete all Medication log data? This cannot be undone here.", then one quiet pill, "Delete data". Close leaves everything as it was. After it, "Data deleted." **Choices: 2.**
- Nothing is coloured, and Delete is a quiet text button, as SPEC 9.5 has destructive actions. Deleting is never one tap.
- The capsule rides both sheets' top edge as a picture, and the page behind dims (3.5).

## 4. Today's entry: one page (phones 5a, six of them)

The check-in is one page, as it was one card in the first build (ADR-032). This is the direction chosen on 17 December 2026 (answer 79).

| Order | Part | Control |
|---|---|---|
| 1 | Title: the entry's date | |
| 2 | What you take, as one row: "Elvanse 50mg at 8am" over "Carried from Monday 23 November." | Opens 3.5 |
| 3 | "How today went with taking it" | Four chips, one chosen: "All on time", "Took it late", "Missed a dose", "Skipped the day" |
| 4 | "Focus and follow-through" | Scale 1 to 5 |
| 5 | "Mood and temper" | Scale 1 to 5 |
| 6 | "12 more questions, if they apply" | One disclosure row |

Behind the disclosure, in order:

| Field | Label | Control | Follow-up |
|---|---|---|---|
| `onset` | "When you felt it start working" | time pill | |
| `woreOff` | "When you felt it wear off" | time pill | |
| `rebound` | "Anything as it wore off" | "None", "Mild", "Rough" | "Roughly when", only for Mild or Rough |
| `appetite` | "Eating" | "Ate normally", "Ate less", "Barely ate" | |
| `heart` | "Heart" | "Fine", "Racing or fast", "Skipped beats" | |
| `side` | "Anything else you noticed" | eight chips, any number: "Headache", "Dry mouth", "Jittery", "Anxious", "Emotionally flat", "Nausea", "Tics or twitches", "Sweaty" | For each ticked effect: "Dry mouth: How bad" ("Mild", "Moderate", "Severe"), "Dry mouth: Roughly when", "Dry mouth: Anything worth adding" |
| the log's own night | "Last night", with its sentence (section 14) | "Lights out", "Awake for the day", "Hours actually asleep" with its hint | |
| what happened | The heading "What actually happened", with its sub | Two text fields: "Went better than it usually does" and "Still fell apart" | |
| the day's note | The heading "Notes", with its sub | One text field: "Anything else about today" | |

- **On opening, all three daily questions and the disclosure row are on the first screen** at 390 by 844, with nothing answered beyond what was carried (phone 5a, first). The row's words end 13 above the drawn edge. To fit it, questions sit 14 apart with 5 between a label and its control. On a shorter screen the row is below the edge; the edge itself is what says the page goes on.
- **The first entry (phone 5a, the first entry).** With no earlier day to carry from, the first row reads "What you take" over "Not set". It is first on the page, as the four required fields were first in the first build, and it raises 3.5 blank (phone 6c). It is not marked as required and the other questions can be answered before it. The row is enough (answer 88): a day with no dose is printed as what it is, with nothing invented to fill it, and from the second day the value is carried.
- **Anything already answered stays open** on returning to the page, as ADR-032 has it. The count in the disclosure row is the first build's sentence with its number: twelve here, because the log's three sleep fields and the three text fields join the first build's six. As in the first build, the number is the count of optional questions not yet answered when the page is opened, and it is not recounted while the page is in use. So the stills further down the page (5a answered, body, night and the end) keep "12": they show the sitting in which the row was opened and the answers written. On coming back to that day the answered questions stand outside the row and the number is what is left; with nothing left there is no row.
- **The log's three sleep fields are optional and behind the disclosure** (answer 80). They exist only for the log's own chart (ADR-044, decision 4).
- **A heart rate is never asked for** (answer 86). The three "Heart" chips are the whole of it.
- **"What actually happened" and "Notes" live inside the log, behind the same one disclosure row, with the first build's words unchanged** (answer 82). They moved here from the first build's shared check-in: under ADR-043 the log shares nothing, and the report's "What changed in daily life" and "In their words" are built from them. Draft 2 left them open under the row, as ADR-032 leaves a wholly optional card unfolded. They are now folded with the rest, so that a tired person does not meet "Still fell apart" open every night, and they stay open on any day where one of the three has been answered (phone 5a, the end).
- **Choices: 5,** on the first view and with everything open: the row for what you take, the questions answered in place as one, the disclosure row, the capsule and capture (answer 65). It is filled in every day and shows three questions before its disclosure row.
- **Taps on an ordinary day:** three, one for each daily question.
- **Reading order:** back, Me, title, the prescription row with its carried line, then each question as label, options in order, and its follow-ups directly after the option that raised them; then the disclosure row with its state, and what it holds in the order above; capsule, capture, the Next line, tabs.

**A second direction was drawn and set aside:** one question at a time over four pages, with "Next" beneath each. It cost seven taps a day against three. Git history holds its pages and shots. One thing from it is kept: the option row, for any question raised in a sheet (section 5).

## 5. Components

### The same as existing Lantern

| Used here | From |
|---|---|
| Frame, dock line, capsule, capture, drawer handle, tabs, Me | SPEC 3, 4 |
| Back pill, "⋯", page title | SPEC 9.10 |
| Routine row with second line and chevron; the second line 15/20, the row 64 tall | SPEC 9.7, answer 76 |
| Section label, helper line | SPEC 8 |
| Switch, on charcoal and stone ("mg" and "ml"; the scale) | SPEC 9.6 |
| When pill, as the pill that holds a time or a number | SPEC 5.3 |
| Add row ("Add another time", "Add a day") | SPEC 5.3 |
| White and ash-20 pills, 56 tall ("Yes", "No") | SPEC 9.5 |
| Sheet, sheet title, Close, white field | SPEC 9.9 |
| Option row, 52 tall, a check at the right and weight 700 when chosen. Kept for any question raised in a sheet (answer 79) | The when sheet, SPEC 12, and the prototype's `.opt` |
| Text field on charcoal: ash-8, white text | The note card, SPEC 5.8 |
| The cover and its drawn edge, here on a page as well as on the drawer | SPEC 5.2, 9.7 |
| Hairline on charcoal (`hair-dark`) | Focus's foot, SPEC 7 |
| The capsule as a picture on a sheet's top edge, and the page dimmed behind the sheet | SPEC 4, 9.9, answer 71 |
| The Me pill as current, and no tab current, under Me | SPEC 9.10 and 9.11, answer 72 |
| The tier as text of its own with the proposal line under it | `library.md` 5.1, answers 103 and 104 |
| Quiet text button for Delete, quiet pill for its confirm | SPEC 9.5 |

### New, and built only from Lantern's tokens

**The choice chip.** For a question with a few named answers.

- 44 tall at least, radius 22, padding 12 left and 16 right, label 15/20.
- Not chosen: no fill, a 1 pt edge of ash at 36% (the when pill's edge), a 16 pt ring in ash at 1.5, the label white at 600.
- Chosen: ash-20 fill, no edge, a 16 pt check where the ring was, the label white at 700.
- The choice is shown by three things at once, glyph, fill and weight, never by fill alone. The label is measured at 700 and the glyph's place is always kept, so nothing shifts when a chip is tapped.
- Chips wrap freely with 8 between them. A chip never truncates; a long one takes a row.
- Tapping a chosen chip clears it, as in the first build.
- Spoken as a radio button in a group named by the question, or as a checkbox where any number may be ticked.

**The scale.** Lantern's switch with five equal parts, "1" to "5", each at least 44 by 44.

- The line under it holds the first and last anchors in ash 13/18 until a value is chosen, then that value's anchor in white 15/20 at 600. The line's height is kept either way.
- This differs from the first build in one way: there the two end labels stayed while the chosen anchor showed beneath them. Here the chosen anchor takes their place, to keep three daily questions and the disclosure row on one screen (answer 89). No anchor's words change, and all five anchors stay in each part's spoken label.
- **On Before medication the scale has end labels only** and they never give way (section 3.7).
- Each part's spoken label is the first build's: "4: Mostly on task".
- Tapping the chosen part clears it and brings the two end labels back.

**The value row.** A label at the left and a 44 pt pill at the right holding a time or a number. The pill opens the phone's own picker or number keys. Not set, the pill holds a plus and "Set a time" in ash.

**The follow-up rail.** Follow-ups sit directly under the question that raised them, inset 14 behind a 2 pt rail in ash-30. They exist only while their chip is chosen. Un-ticking the chip takes them away and keeps what was typed, so ticking it again brings it back.

**The disclosure row.** 2 below the last question, 44 tall, the first build's sentence in ash 17/22 at 500, a down chevron at the right that turns up when open. Its state is spoken ("collapsed", "expanded").

## 6. Colour and contrast

No new colour. Pairs used, with the ratio from SPEC 7's table:

| Text | Ground | Ratio | Where |
|---|---|---|---|
| white | charcoal | 15.3 | titles, row titles, chip labels, values |
| ash | charcoal | 6.9 | labels, helper lines, second lines, end labels, the disclosure row |
| white | ash-20 | 10.4 | a chosen chip, a chosen part of the scale, "No" |
| white | ash-8 | 13.2 | text in a field |
| ash | ash-8 | 5.9 | a placeholder; parts of the scale not chosen |
| charcoal | white | 15.3 | "Yes"; fields in a sheet; the Me pill when current |
| charcoal | stone | 13.4 | sheet titles, option rows |
| muted | stone | 5.9 | labels and Close in a sheet |

Nothing is drawn in a fade. Draft 1 let text rest in the dock line's fade, where the render measured as low as 1.2:1; with the drawn edge of section 3 every line on screen is one of the pairs above. The page behind a sheet is dimmed and cannot be read or tapped while the sheet is up, so its text is not one of these pairs.

The places are charcoal, as one look with no switch (answer 46). The entry on white places was drawn and set aside; git history holds it.

There is no red, no colour for a missed dose, and no colour for severity. "Missed a dose", "Skipped the day" and "Severe" are chips like any other. Terracotta appears only where SPEC 7 allows it: the capsule and the capture disc.

## 7. States

| State | What happens |
|---|---|
| Empty, just turned on | 3.3 with "Nothing to record yet" and "Not set" (phone 4). The first entry's first row reads "What you take" over "Not set" (phone 5a, the first entry) and raises the blank sheet (phone 6c) |
| One day | Records holds one row. Nothing is carried yet on that day; from the next day the prescription is carried |
| Many | Records scrolls; the entry is unchanged |
| A day left out | The next entry carries from the nearest earlier day and says which. Nothing else is said |
| Long text | A field grows with its text and never truncates (phone 5a, the end). A long medication name wraps the prescription row to two lines. A long Records line wraps between its parts, and inside a part the person typed |
| 320 wide (phone 13) | Compact frame, SPEC 3, with the drawn edge 4 above the capsule. Phone 13 is drawn a little way down the page. The date title takes two lines. Chips wrap to three rows. The scale's parts are 54 wide. End labels wrap under each other. The capsule shows its minutes and drops the task's name, as SPEC 4 has it. It stays one line and one height; a longer step ends in an ellipsis (answer 77) |
| Larger text (phone 14) | Everything in the page grows with the phone's setting: at about 135% labels are 17/22, a row's second line and chips 20/26, chips taller than 44, the scale 52 tall. Chips go one to a row when two do not fit. Value rows stack, label over pill, when the label no longer fits beside it. The frame keeps SPEC 11's rules. Phone 14 is drawn a little way down the page, with the answer just given whole above the edge |
| Keyboard up | Only the page moves; the dock line, drawer and tabs stay behind the keys (SPEC 3) |
| Nothing running | The capsule's slot is empty, there is no edge and no cover, and capture stands alone. Text beside the disc ends by x 286 (SPEC 9.7) |
| Log turned off with data kept | Me's row opens 3.2 again. Yes brings everything back as it was |

## 8. What is never shown

- No count of days, entries, doses or gaps, and no "last written". The index says only what is written today.
- No mark on a day that has no entry, in Records or anywhere else.
- No reminder to fill anything in. The app raises nothing by itself (ADR-044, decision 2). The first build's fortnightly line about backups is not drawn here, and is not raised here: nothing about backups appears beside the report or on Daily record (answer 99), and what answer 135 keeps is a standing line on Me.
- No colour, glyph or order that ranks an answer as good or bad.
- No advice. Nothing on these screens says what a dose should be, when to take it, or whether today's should be taken.
- Nothing worked out from the answers is kept from the person. The entry holds only what was typed and what was carried, and carried values say that they are.
- Nothing from here appears in Family, on a child's surface, on Today, on the Lock Screen or in a notification.

## 9. Motion

Nothing moves by itself. A follow-up appears under its chip when the chip is tapped and at no other time. With Reduce Motion, the follow-up and the opened disclosure cross-fade in 200 ms; without it, the content below slides down by their height in the same 200 ms (SPEC 10). A sheet rises and falls as any Lantern sheet.

## 10. Accessibility

- Every chip, part of a scale, pill, row and field is at least 44 by 44. Measured on the board: nothing interactive under 44 in either direction.
- No text under 12 pt. The smallest here is 13/18.
- Groups are named by their question. A follow-up is announced when it appears: "Roughly when, time, not set."
- Focus stays on the chip that was tapped. It does not jump to a follow-up.
- An answer saved is announced once, "Saved.", not for every tap in a run of taps.
- A time or number pill is spoken with its label and value: "Lights out, 11:40pm, button."
- The Records line is read as one sentence per day, with its parts in order.
- Android: the back gesture returns one page; in a sheet it closes the sheet and keeps what was typed; in When you take it, it returns to What you take.
- A sheet is modal. The capsule on its edge is not in the reading order.

## 11. What was measured, and what each draft changed

In headless Chromium at 1x, on the 24 phones of the board, after draft 3's changes:

- **Text size:** none under 12 px inside any screen. The smallest on a page is 13/18, for labels and a scale's end labels; a row's second line and every helper sentence are 15/20 (the two helper sentences on the entry and a night were 13/18 until a review of draft 3, and SPEC 8 puts a helper line at 15/20).
- **Targets:** none under 44 pt in either direction among buttons, links, chips, scale parts and fields that are in view.
- **Contrast:** every text and ground pair at or above 4.5:1, worked out from the computed colours. The lowest is ash on ash-8 at 5.9. No text lies in a fade, because there is none.
- **Edges:** on every phone, no line of text and no control is cut by the edge above the capsule or the one under the header. Each ends at least 5 above the lower edge and 2 below the upper.
- **First views,** re-measured with second lines at 15/20: on Medication off, the index, the entry, the first entry, Sleep and a night, everything the first view is meant to hold is whole above the edge at 390 by 844. On the entry the disclosure row's words end 13 above it. Records' first view ends between two days.
- **320 wide:** with every phone forced to 320, no text and no control passes x 24 to 296.
- **Network:** the board made no request other than its own file and the bundled font.
- **Choices,** counted by hand as answer 65 reads SPEC 3:

| Phone | Choices | What is counted |
|---|---|---|
| 1 Me | 3 | the list, the capsule, capture |
| 2 Medication, off | 5 | Yes, No, About this tool, the capsule, capture |
| 3, 4 Medication log | 3 | the list, the capsule, capture |
| 5a Today's entry, first view and open; 13 and 14 | 5 | the row for what you take, the questions as one, the disclosure row, the capsule, capture |
| 6, 6c What you take | 3 | Close, the fields as one, the row for times |
| 6b When you take it | 3 | the times as one list, Add another time, Close |
| 7 Records, 9b Sleep's Records | 4 | the list, Add a day, the capsule, capture |
| 7b Records, empty | 3 | Add a day, the capsule, capture |
| 8 Before medication | 4 | the questions as one, Clear this, the capsule, capture |
| 9 Sleep | 3 | the list, the capsule, capture |
| 10, 10b A night, first view and open | 4 | the questions as one, the disclosure row, the capsule, capture |
| 12 "⋯" | 3 | Turn this off, Delete data, Close |
| 12b Delete data, the confirm step | 2 | Delete data, Close |

Every screen is within five.

**What draft 3 changed, from the answers of 17 December 2026.**

| Answer | What was done |
|---|---|
| 79 | The one-page entry is the entry. The one-question-at-a-time direction and its four phones are removed, with one line left in section 4 |
| 65 | Counts redone: the entry 5, Before medication 4, a night 4; the sheet for what you take 3 |
| 82 | "What actually happened" and "Notes" are behind the disclosure row, which now reads "12 more questions, if they apply", and stay open on a day where one is answered (phone 5a, the end, redrawn) |
| 76 | A row's second line is 15/20 and a two-line row 64 tall, on every page here; every first view re-measured |
| 103, 104 | The tier is text of its own on all three first pages: under the summary at the door and in Sleep, and under the title on the log's index (phones 3, 4, 12 and 12b, redrawn after review). "Every tier here is a proposal." stands under each. "About this tool" has the same second line on all three |
| 94 | The index row for the sheet reads "What you logged, set out for your prescriber to read." |
| 85 | The carried date's year rule is written into 3.5 |
| 72 | No tab is current under Me and the Me pill is; "Back" on the pages one level under Me (phones 2 to 4, 12 and 12b) |
| 71 | The page dims behind each of the five sheets |
| 46 | The entry on white places is removed, with one line left in section 6 |
| 78 | The "proposed" marks are gone from section 14 and from the screens' tables |

Settled with no change to a drawing: 68, 69, 70, 80, 83, 84, 86, 87, 88 and 89. Each is noted where it applies and in section 15.

**What draft 2 changed, against the review of draft 1.** Every finding was checked against the source and the render, and each was right.

| Finding | What was done |
|---|---|
| The baseline scale showed the daily anchors | End labels only, as `baseline.ts` has it; they stay when a value is chosen (3.7, phone 8) |
| Direction A's count was understated | Counted as SPEC 3 was then written, 7 and up. Answer 65 has since settled the reading |
| The sheet for what you take held six | The times moved to their own sheet (3.5, phones 6 and 6b) |
| The disclosure row was hidden on the first view | It is whole above the edge at 390 by 844 (phone 5a) |
| Text and controls sat cut and faded behind the dock line | No fade; a drawn edge and a solid cover (3, every phone) |
| A Records line ran off a 320 screen | A typed part wraps at its spaces (3.6) |
| The sheets lacked the capsule | It rides the top edge of all five sheets, as a picture |
| Records contradicted the entry for the same day | The same words in full, with "Fell apart:" (phone 7) |
| The first entry was not drawn | Phones 5a the first entry and 6c |

## 12. What this leaves

- **The clinician's sheet,** its controls ("Export", "Overall, compared with before you started", "Questions to ask", "I have had the appointment"), the mirror ("Before you go") and print. Row 3 of the index leads to them. None is drawn here, and no word of the sheet was touched.
- **The Library entry pages** for the medication log and for Sleep ("About this tool" leads to them). Their text exists and is unchanged.
- **The phone's own pickers** for a time, a number and a date, and the control that removes one of several dose times.
- **The charcoal set at night** for sheets.
- **Chart colours on screen** for the log's own charts. The first build's were sage and terracotta; Lantern keeps terracotta for a running clock, so they need new tokens. That belongs with the sheet.
- **Exercise and Mindfulness,** the other Day logs. The shape of 3.8 is meant to serve them.
- **The board at 320.** Forcing a 390 phone to 320 reflows the page correctly, but the frame's parts keep their 390 places. That is a limit of the board; phone 13 draws the compact frame by hand.
- **How strong the dim behind a sheet is.** SPEC 9.9 says the page behind any sheet dims and gives no strength. The board draws it at 45% black and leaves the header row as it is, since SPEC 5.5 keeps Me working above a sheet. The number is a stand-in.

Draft 2 also listed the second direction's sheets for the optional questions. They are no longer owed, because that direction was set aside (answer 79).

## 13. Phones on the board

| Shot | Screen |
|---|---|
| `medication-sleep-01-me` | Me, for position |
| `medication-sleep-02-turn-on` | Medication, off |
| `medication-sleep-03-index` | Medication log |
| `medication-sleep-04-index-first-day` | Medication log, just turned on |
| `medication-sleep-05a-entry` | Today's entry, first view |
| `medication-sleep-05a-entry-first-day` | The first entry, nothing carried |
| `medication-sleep-05a-entry-answered` | Answered, the rest open |
| `medication-sleep-05a-entry-body` | Side effects and their follow-ups |
| `medication-sleep-05a-entry-night` | The log's own night |
| `medication-sleep-05a-entry-end` | What actually happened, long text |
| `medication-sleep-06-what-you-take` | What you take, sheet |
| `medication-sleep-06b-when-you-take-it` | When you take it, sheet |
| `medication-sleep-06c-what-you-take-first` | What you take, the first time |
| `medication-sleep-07-records` | Records |
| `medication-sleep-07b-records-empty` | Records, nothing yet |
| `medication-sleep-08-baseline` | Before medication |
| `medication-sleep-09-sleep` | Sleep, in the Library |
| `medication-sleep-09b-sleep-records` | Sleep's Records |
| `medication-sleep-10-sleep-entry` | A night, first view |
| `medication-sleep-10b-sleep-entry-open` | A night, the rest open |
| `medication-sleep-12-more` | "⋯" on the log |
| `medication-sleep-12b-delete-confirm` | Delete data, the confirm step |
| `medication-sleep-13-entry-320` | Today's entry at 320 by 568 |
| `medication-sleep-14-entry-larger-text` | Today's entry, larger text |

Each render is one phone at 1x, 422 by 876 (352 by 600 for phone 13). The numbers 5b and 11 are not used: they were the second direction's four pages and the entry on white places, drawn and set aside. Git history holds them.

`shots/medication-sleep-board.png` is the whole board. The scripts that build, measure and render it are kept outside the repository.

## 14. New wording

**Nothing on these screens is printed for a clinician, and nothing is shown to a child.** No word of the clinician's sheet was touched. One thing here bears on what a clinician later reads: the two scales on Before medication feed the report's baseline, and they are exactly the first build's, with end labels only.

Everything not listed below is the first build's, unchanged. All of it is read by the person alone. The list was approved by delegation on 17 December 2026 (answer 78), to build on, and stands until the owner says otherwise.

| Words | Where |
|---|---|
| "About this tool" | Row on 3.2, 3.3 and Sleep |
| "What it is, what the evidence says, and what it will not do" | Second line of that row on 3.2, 3.3 and in Sleep |
| "Every tier here is a proposal." | Under each tier drawn: 3.2, 3.3 and Sleep. The first sentence of the first build's notice, used alone (answer 104) |
| "What you logged, set out for your prescriber to read." | Second line of "Daily record" on 3.3, replacing "A single page your prescriber can read in under a minute." (answer 94) |
| "Last night" | Label over the log's own sleep fields, in the entry |
| "For this log's own chart. It is kept apart from Sleep in the Library, so a night written there is not copied here." | Under that label |
| "Set a time" | A time pill with no value |
| "Not set" | The first entry's row for what you take, and the times row in its sheet. The first build used the words on the baseline's row only |
| "Add a day" | Records |
| "What you write in an entry shows up here, day by day." | Records, empty, replacing "What you fill in on Today shows up here, day by day." |
| "Turn this off" | "⋯" sheet |
| "Its data is still here if you turn it on again." | "⋯" sheet |
| "Delete all Medication log data? This cannot be undone here." | Confirm step; the first build's sentence less "in this space" |
| "Delete data", as the confirm step's title and its pill | The first build's button label, used twice more |
| "Carried from Monday 23 November." | The first build's sentence with the date in words instead of 2026-11-23, and the year only when it differs (answer 85) |
| "12 more questions, if they apply" | The first build's sentence with a new number |
| Back pills "Back", "Medication" and "Sleep" | "Back" one level under Me; the others on the pages under each |
| "So far today" and "Nothing to record yet" | The first build's words from Today, used on the two index pages instead |
| "11:40pm to 7am · 7h 20m between those · 7.25h asleep" | The sleep record's own line, used for the log's own night in its Records |

Spoken only, never on screen:

| Words | Where |
|---|---|
| "Back to Me" | The back pill that reads "Back" |
| "Roughly when, time, not set." | A follow-up as it appears |
| "Lights out, 11:40pm, button." | A value pill |
| "collapsed", "expanded" | The disclosure row's state; the platform's own words are used where it has them |
| "1: Scattered", "2", "3", "4", "5: Locked in" | The baseline's scale; the first build spoke "2: " with nothing after it |

Changes that are not wording: the daily scale shows the chosen anchor in place of the two end labels (section 5, answer 89), the dose times have a sheet of their own (3.5), and the three text fields are behind the disclosure row (section 4, answer 82).

## 15. The questions, as answered

Draft 2 ended on fifteen questions for the owner. Each was answered by delegation on 17 December 2026. The number in brackets is the answer in `design/lantern/QUESTIONS.md`, which gives the reason.

1. **Do questions answered in place on one page count as one choice?** Yes, with a limit of three questions before the disclosure row on a page filled in every day (65). The entry holds at 5, Before medication at 4 and a night at 4.
2. **Are the log's own sleep fields optional, behind the disclosure?** Yes (80).
3. **Does the clinician's sheet keep its "Sleep" section?** It keeps it and prints only what the log holds, two lines and no table (81). The log does not gain the night-quality questions. That is the report area's to draw.
4. **May "What actually happened" and "Notes" live inside the medication log?** Yes, behind the one disclosure row, open on a day where one is answered (82).
5. **Is three taps to today's entry acceptable?** Yes, with no shortcut outside the door, to be looked at again after a fortnight of real use (83).
6. **Is Sleep open to everyone from the Library with no question first?** Yes (84).
7. **Does the "Medication" row show in Me before the log is on?** Yes, for everyone, reading the same on and off (69).
8. **Should the capsule show on pages under Medication?** Yes, as on every place (70).
9. **Is the carried date better in words?** Yes, with the year only when it differs (85).
10. **Is a heart rate ever asked for?** No (86). The report's unused clause for one goes when the report is rebuilt, which is not this area's work.
11. **Does "Daily record" stay the name of the sheet on the index?** Yes (87). Its second line changes (94).
12. **Is a first row reading "Not set" enough on the first day?** Yes (88).
13. **May a long page end on a drawn edge?** Yes, on every scrolling surface in the app, and a page does not settle between lines (68).
14. **May the daily scale show the chosen anchor in place of its two end labels?** Yes (89).
15. **Which tab is current on pages under Me?** None. The Me pill is current, and a page one level under Me reads "Back" (72).

Also answered, and applied here: the entry is one page (79); a sheet that rises above y 188 carries no capsule, every lower one carries it, and the page dims behind any sheet (71), all five sheets here being lower; a row's second line is 15/20 (76); the tier is text of its own on every tool, with the proposal line under it (103, 104); the places are charcoal (46).

Still owed by a person, and not settled by any answer: a second reader for the two tiers drawn here and for the sentence that stands under them (78, 104).
