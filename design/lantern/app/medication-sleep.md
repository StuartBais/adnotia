# Lantern in the app: the medication log and sleep

Status: draft 1 · 16 December 2026 · proposed, for the owner. An area specification in the manner of `design/lantern/SPEC.md`, which it extends and never overrides. The board is `medication-sleep.html` beside this file, and its renders are `shots/medication-sleep-*.png`.

Units are points on a 390 × 844 screen. Section numbers written "SPEC 9.7" point into `design/lantern/SPEC.md`. No build route is assumed: where a control needs the platform, it says "the phone's own picker" and nothing more.

## 1. What this area is

Two things that the documents keep apart, and that this design keeps apart:

- **The medication log.** Its own section behind the "Medication" row in Me. Off until a person says they are taking medication for ADHD. It reads nothing from any other part of the app and nothing reads it (ADR-043, decision 7). It has its own three sleep fields for its own chart (ADR-044, decision 4).
- **Sleep.** One of the Day logs, reached from the Library's "Sleep" row. It has no door and no question in front of it.

A person who uses both writes a night twice. That cost was accepted in ADR-044. The design says so on the screen, in one proposed sentence, and does not soften it with a quiet link.

Every field label, option and anchor below is the first build's, copied from `src/modules/medication/strings.ts`, `src/modules/sleep/strings.ts`, `src/kernel/today/` and `src/kernel/shell/baseline.ts`. Wording that had to be new is marked **proposed** where it appears and gathered in section 12.

## 2. Where it lives in the five places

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

**There is no real choice here, so none is drawn.** A shortcut to today's entry from Today or from the rest of today was considered and left out. SPEC 12 says Medication appears nowhere but behind its door, the brief says no other domain holds it, and a row on Today that waits until it is filled is a reminder nobody set. If three taps prove too many in use, the answer is a new decision by the owner (question 5 in section 13), not a row added quietly.

**The Me row reads the same on and off** (phone 1). It carries no second line, no value and no mark. A person glancing at someone's Me screen learns nothing about treatment. Only Me's spoken hint changes once the log is on, as SPEC 9.10 already says.

## 3. Screens

Every screen below is a page pushed from a place: a back pill naming where it returns to, Me at the right, and a page title in 32/38 (SPEC 9.10). The tab stays that of the place the page was pushed from: Today for pages under Me, Library for Sleep. The capsule and capture are on the dock line as on any place.

Counts follow SPEC 3. The back pill, "⋯", Me, the tabs and the drawer handle are the frame. A list counts once. **The options of one question count once**, as the five option rows of the when sheet do in SPEC 12. Whether a list of questions counts once is QUESTIONS 26 and is the hinge of section 4.

### 3.1 Me, for position (phone 1)

SPEC 12's five rows, unchanged. Drawn only to show the door. It belongs to its own area.

### 3.2 Medication, off (phone 2)

Reached by Me, then Medication, when the log is off.

| Part | Words | Type |
|---|---|---|
| Back pill | "Me" | frame |
| Title | "Medication log" | page title |
| Summary | "A daily record of dose, cover, side effects and sleep, summarised into one page for your prescriber." | meta, ash |
| Tier, in words | "Established. This is based on treatments with repeated trial evidence in adults with ADHD." | meta, ash |
| Question | "Are you currently taking medication for ADHD?" | heading 22/28, white |
| Answers | "Yes" (white pill, 56 tall), "No" (ash-20 pill) | control |
| Note | "You can turn this on later if that changes." | meta, ash |
| Row | "About this tool" over "What it is, what the evidence says, and what it will not do" (**both proposed**) | routine row with chevron |

- **Choices: 5.** Yes, No, About this tool, the capsule, capture. With nothing running, 4.
- **Yes** turns the log on and lands on 3.3. **No** returns to Me and changes nothing. Neither is undone by a timer; Yes is reversed under "⋯" on 3.3.
- **No field about a dose exists anywhere before Yes.** The page has no preview of the check-in.
- **About this tool** opens the log's Library entry (what it is, what the evidence says, what it will not do, references), which sits behind this door and is not in the Library's list. That page is the Library area's to draw; its text is `src/modules/medication/library.ts`, unchanged.
- **Reading order:** back, Me, title, summary, tier, question, Yes, No, note, About this tool, capsule, capture, the Next line, tabs.
- **States:** there is one. At 320 wide the question takes three lines and the two pills stay side by side (96 wide each). At the largest text sizes the pills stack, Yes first.

### 3.3 Medication log, on (phones 3 and 4)

| Part | Words |
|---|---|
| Back pill | "Me" |
| "⋯" | Opens 3.9 |
| Title | "Medication log" |
| Label | "So far today" |
| Row 1 | The logging day's date, "Tuesday 24 November", over what is written so far in the record's own words: "Elvanse 50mg at 8am · All on time". With nothing written: "Nothing to record yet" |
| Row 2 | "Records" |
| Row 3 | "Daily record" over "A single page your prescriber can read in under a minute." |
| Row 4 | "Before medication" over "Not set", or "focus 2 · mood 2 · 6h" |
| Row 5 | "About this tool" (**proposed**) over the tier's full wording |

- **Choices: 3.** The list, the capsule, capture.
- Rows are routine rows (SPEC 9.7): no ring, a title in 17/22 at 500, a second line in ash 13/18, a 20 pt chevron whose ink ends at 366. A row grows with its second line; nothing is truncated.
- **Row 1's date follows the after-midnight rule** of the first build: before 04:00 it is still yesterday's date.
- **The tier is never a letter or a badge.** It is the full sentence, as the second line of the last row.
- **"Questions to ask" is not a row here.** In the first build it sat on the report's screen, and it stays with the report, which this area does not draw.
- **Empty (phone 4):** the same five rows. Nothing asks for the baseline or for an entry.
- **Reading order:** back, More, Me, title, "So far today", the five rows top to bottom (title, then second line), capsule, capture, the Next line, tabs.

### 3.4 Today's entry

Two directions are drawn. Section 4 sets them side by side and recommends one. Both share 3.5 (the sheet for what you take) and both save every answer as it is made, with six seconds of Undo on the Next line (SPEC 9.8). Neither has a Save button.

### 3.5 What you take (phone 6)

A stone sheet (SPEC 9.9) raised from the first row of the entry.

| Field | Label | Control |
|---|---|---|
| Name | "What you take" | white field, radius 16, 56 tall |
| Amount | "Dose" | white field, number keys |
| Unit | "Units" | switch on stone, "mg" and "ml" |
| Times | "When you take it" | a pill for each time, opening the phone's own time picker; then "Add another time" |
| Under them | "Carried from Monday 23 November." | meta, muted |

- **Choices: 5.** Four fields and Close. The capsule rides the sheet's edge as a picture and is not a choice while the sheet is open (SPEC 4).
- All four are carried from the nearest earlier day that had them, as in the first build, and the sheet says so. When the value had to come from a later day the first build's other sentence is used: "Carried back from Monday 23 November, because there is nothing earlier." The first build printed the date as 2026-11-23; here it is in words (question 9).
- A time is removed from inside the phone's picker sheet for that time, not by a swipe. The words for that control are not settled (section 14).
- **Empty:** the three fields are blank and the list of times holds only "Add another time". Nothing is marked as required.

### 3.6 Records (phone 7)

| Part | Words |
|---|---|
| Back pill | "Medication" |
| Title | "Records" |
| Rows | One per day that has an entry, newest first |
| Add row | "Add a day" (**proposed**) |

- **A row** is the first build's history line, part for part and in its order: the title "24 Nov, Tue", then in ash 13/18 the parts joined by "·": prescription, how taking it went, "focus 4", "mood 3", "Cover 9:30am to 4:30pm, about 7h", "mild crash", then heart if not Fine, eating if not Ate normally, each side effect as "Jittery (moderate) at 10am — Worst in the first hour". After them, the log's own night in the sleep record's format: "11:40pm to 7am", "7.25h asleep". On a second small line, the first build's "Better: …", "Fell apart: …" and the note.
- A part never breaks inside itself; the line breaks between parts.
- **A day with nothing written is not in the list.** Nothing says a day is missing, nothing counts days, and the list has no total.
- A row opens that day's entry (3.4), titled with its date. Changing an old day is allowed and is not marked on screen. The report's own footer already says how many entries were written later, in words the person sees first.
- "Add a day" opens the phone's own date picker, with future days unavailable, and then that day's entry.
- **Choices: 4.** The list, Add a day, the capsule, capture.
- **Empty:** the title, then "Nothing recorded yet" in white 17/22 over "What you fill in on Today shows up here, day by day." The second sentence is the first build's and is no longer true, because nothing is filled in on Today. A replacement is **proposed**: "What you write in an entry shows up here, day by day."
- **One row:** the row, then Add a day. **Many:** the list scrolls under the dock line; the row at the edge is covered, not cut (SPEC 9.7).

### 3.7 Before medication (phone 8)

The first build's baseline page, word for word.

| Part | Words |
|---|---|
| Title | "Before medication" |
| Sub | "A typical week from before you started, as you remember it. Fill it in once and leave it — every average in the report gets read against these numbers." |
| Scale | "Focus and follow-through", ends "Scattered" and "Locked in" |
| Scale | "Mood and irritability", ends "Short-fused, low" and "Steady" |
| Number | "Hours slept on a typical night" |
| Text | "What a typical day looked like", placeholder "Could not start anything without a deadline" |
| Caveat | "Recalled after the fact, so treat it as a rough marker rather than a measurement. The report labels it as self-rated wherever it appears." |
| Text button | "Clear this", then "Cleared. The report will stop comparing against it." on the Next line with Undo |

- **Choices: 4.** The fields as one list, Clear this, the capsule, capture. If each field counts, 7; see section 4.
- Every field is optional. Saving is as the entry's. "Saved." is spoken, not shown.
- The mood label here is "Mood and irritability" and the daily one is "Mood and temper". Both are the first build's and both are kept.
- A chosen value on this scale shows the daily anchor for that number ("Patchy, a couple of good stretches" for 2), as the first build's shared scale does.

### 3.8 Sleep, in the Library (phones 9, 10 and 10b)

**Sleep (phone 9)** has the shape of 3.3 so that one learnt page serves both.

| Part | Words |
|---|---|
| Back pill | "Library" |
| Title | "Sleep" |
| Helper | "When you went to bed, when you woke, and how the night went." |
| Label | "So far today" |
| Row 1 | The date, over "11:40pm to 7am · 7h 20m between those · 7.25h asleep", or "Nothing to record yet" |
| Row 2 | "Records" |
| Row 3 | "About this tool" (**proposed**) over "Promising. There is trial evidence for this in adults with ADHD, but the studies are small or have methodological weaknesses. Treat it as worth trying, not as proven." |

- **Choices: 3.**
- **There is no door.** The first build asked "Would you like to keep a note of how you sleep?" before showing the tool. The brief says the five places exist from the start and first run asks for nothing, so the question is dropped here (question 6).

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
- **Choices: 3.** The questions as one list, the capsule, capture.
- Records for Sleep is 3.6 with the sleep record's line: "11:40pm to 7am · 7h 20m between those · 7.25h asleep · about 45 minutes to drop off · Took ages to drop off · Woke in the night", and the night's note on its own line.

### 3.9 "⋯" on the log (phone 12)

A stone sheet titled "Medication log" with two option rows and one line between them.

| Row | Words | What follows |
|---|---|---|
| 1 | "Turn this off" (**proposed**) | The log's rows and its spoken hint go; its data stays. "Tool disabled. Its data is still here." on the Next line, with Undo |
| Line | "Its data is still here if you turn it on again." (**proposed**, from the first build's sentence) | |
| 2 | "Delete data" | A confirm step with the first build's words, less "in this space": "Delete all Medication log data? This cannot be undone here." (**proposed** trim). Then "Data deleted." |

- **Choices: 2.** The two rows as one list, and Close.
- Neither row is coloured (SPEC 9.5). Deleting is never one tap.

## 4. Today's entry: two directions

### Direction A, one page (phones 5a, four of them; recommended)

The check-in is one page, as it was one card in the first build (ADR-032).

| Order | Part | Control |
|---|---|---|
| 1 | Title: the entry's date | |
| 2 | What you take, as one row: "Elvanse 50mg at 8am" over "Carried from Monday 23 November." | Opens 3.5 |
| 3 | "How today went with taking it" | Four chips, one chosen: "All on time", "Took it late", "Missed a dose", "Skipped the day" |
| 4 | "Focus and follow-through" | Scale 1 to 5 |
| 5 | "Mood and temper" | Scale 1 to 5 |
| 6 | "9 more questions, if they apply" | One disclosure row |
| 7 | "What actually happened", with its sub, "Went better than it usually does" and "Still fell apart" | Two text fields |
| 8 | "Notes", with its sub, and "Anything else about today" | One text field |

Behind the disclosure, in order:

| Field | Label | Control | Follow-up |
|---|---|---|---|
| `onset` | "When you felt it start working" | time pill | |
| `woreOff` | "When you felt it wear off" | time pill | |
| `rebound` | "Anything as it wore off" | "None", "Mild", "Rough" | "Roughly when", only for Mild or Rough |
| `appetite` | "Eating" | "Ate normally", "Ate less", "Barely ate" | |
| `heart` | "Heart" | "Fine", "Racing or fast", "Skipped beats" | |
| `side` | "Anything else you noticed" | eight chips, any number: "Headache", "Dry mouth", "Jittery", "Anxious", "Emotionally flat", "Nausea", "Tics or twitches", "Sweaty" | For each ticked effect: "Dry mouth: How bad" ("Mild", "Moderate", "Severe"), "Dry mouth: Roughly when", "Dry mouth: Anything worth adding" |
| the log's own night | "Last night" (**proposed** label and sentence, section 12) | "Lights out", "Awake for the day", "Hours actually asleep" with its hint | |

- **On opening, all three daily questions are on the first screen** with nothing answered beyond what was carried (phone 5a, first). The disclosure row is one short scroll below, at the covered edge.
- **Anything already answered stays open** on returning to the page, as ADR-032 has it. The count in the disclosure row is the first build's sentence with its number: nine here, because the log's three sleep fields join the first build's six.
- **Groups 7 and 8 are not behind the disclosure**, because ADR-032 leaves a wholly optional card unfolded. They moved here from the first build's shared check-in: under ADR-043 the log shares nothing, and the report's "What changed in daily life" and "In their words" are built from them.
- **Choices: 3**, if a list of questions counts once: the questions, the capsule, capture. If each question counts, the first screen alone holds 4 and the open page far more.
- **Taps on an ordinary day:** three, one for each daily question.
- **Reading order:** back, Me, title, the prescription row with its carried line, then each question as label, options in order, and its follow-ups directly after the option that raised them; then the disclosure row with its state; then the two groups; capsule, capture, the Next line, tabs.

### Direction B, one question at a time (phones 5b, three of them)

Each daily question has a page to itself.

| Page | Top line | Title | Body | Button |
|---|---|---|---|---|
| 1 of 4 | "Tuesday 24 November · 1 of 4" | "What you take" | The four values as rows, each opening 3.5 | "Next" |
| 2 of 4 | "… · 2 of 4" | "How today went with taking it" | Four option rows | "Next" |
| 3 of 4 | "… · 3 of 4" | "Focus and follow-through" | Five option rows, "1 Scattered all day" to "5 Locked in, followed things through" | "Next" |
| 4 of 4 | "… · 4 of 4" | "Mood and temper" | Five option rows | "Next" |
| After | | The date | The day as a list: each question in small type over its answer, a chevron to change it; then "9 more questions, if they apply", whose rows each raise a sheet | |

- "Next" and "1 of 4" are **proposed**. Next moves on whether or not anything is chosen; there is no Skip.
- **Choices: 4** on a question page (the options, Next, the capsule, capture) and 3 on the day's page, on any reading of the rule.
- **Taps on an ordinary day:** eight. One for each answer, four on Next.

### What each costs

| | A, one page | B, one at a time |
|---|---|---|
| Taps for the three daily answers | 3 | 8 |
| Five choices | Holds only if a list of questions counts once (QUESTIONS 26) | Holds on any reading |
| The scale's anchors | Two end labels until a value is chosen, then that value's anchor. All five are in each part's spoken label | All five on the page before choosing |
| Seeing the day whole | The page is the day | Only on the last page |
| Filling in several earlier days | Quick | Eight taps a day |
| Follow-ups | Appear in place under the chip that raised them | Need a page or a sheet each |
| How it sits in Lantern | Denser than any screen SPEC draws; closest to the prototype's Settings | Closest to Lantern's own idea of one lit sentence |
| Kept from the first build | The card, its fold and its logic as they are | The fields, in a new flow |

### Recommendation: A

The first build's contract asks for the whole check-in in about ninety seconds, and its design principles put low friction ahead of everything else for a person who is tired at the end of a day. A is three taps and shows the day as one thing. B more than doubles the taps to protect a count, and makes putting right an earlier day slow.

A depends on one ruling, and it should be asked plainly rather than assumed: **does a list of questions, each answered in place, count once?** The prototype's Settings page already takes that reading and QUESTIONS 26 already asks it. If the owner's answer is no, B is drawn and ready, and 3.7 and the night's entry in 3.8 take B's shape too.

One thing from B is worth keeping whichever is chosen: the option row, for any question raised in a sheet.

## 5. Components

### The same as existing Lantern

| Used here | From |
|---|---|
| Frame, dock line, capsule, capture, drawer handle, tabs, Me | SPEC 3, 4 |
| Back pill, "⋯", page title | SPEC 9.10 |
| Routine row with second line and chevron | SPEC 9.7 |
| Section label, helper line | SPEC 8 |
| Switch, on charcoal, white and stone ("mg" and "ml"; the scale) | SPEC 9.6 |
| When pill, as the pill that holds a time or a number | SPEC 5.3 |
| Add row ("Add another time", "Add a day") | SPEC 5.3 |
| White and ash-20 pills, 56 tall ("Yes", "No", "Next") | SPEC 9.5 |
| Sheet, sheet title, Close, white field | SPEC 9.9 |
| Option row, 52 tall, a check at the right and weight 700 when chosen | The when sheet, SPEC 12, and the prototype's `.opt` |
| Text field on charcoal: ash-8, white text | The note card, SPEC 5.8 |
| Fade and covered row at the dock line | SPEC 9.7 |

### New, and built only from Lantern's tokens

**The choice chip.** For a question with a few named answers.

- 44 tall at least, radius 22, padding 12 left and 16 right, label 15/20.
- Not chosen: no fill, a 1 pt edge of ash at 36% (the when pill's edge), a 16 pt ring in ash at 1.5, the label white at 600.
- Chosen: ash-20 fill, no edge, a 16 pt check where the ring was, the label white at 700.
- The choice is shown by three things at once, glyph, fill and weight, never by fill alone. The label is measured at 700 and the glyph's place is always kept, so nothing shifts when a chip is tapped.
- Chips wrap freely with 8 between them. A chip never truncates; a long one takes a row.
- Tapping a chosen chip clears it, as in the first build.
- On white places: stone fill with a hairline, a muted ring, charcoal label; chosen, tint-stone fill and the check.
- Spoken as a radio button in a group named by the question, or as a checkbox where any number may be ticked.

**The scale.** Lantern's switch with five equal parts, "1" to "5", each at least 44 by 44.

- The line under it holds the first and last anchors in ash 13/18 until a value is chosen, then that value's anchor in white 15/20 at 600. The line's height is kept either way.
- This differs from the first build in one way: there the two end labels stayed while the chosen anchor showed beneath them. Here the chosen anchor takes their place, to keep three daily questions on one screen. No anchor's words change.
- Each part's spoken label is the first build's: "4: Mostly on task".
- Tapping the chosen part clears it.

**The value row.** A label at the left and a 44 pt pill at the right holding a time or a number. The pill opens the phone's own picker or number keys. Not set, the pill holds a plus and "Set a time" (**proposed**) in ash.

**The follow-up rail.** Follow-ups sit directly under the question that raised them, inset 14 behind a 2 pt rail in ash-30. They exist only while their chip is chosen. Un-ticking the chip takes them away and keeps what was typed, so ticking it again brings it back.

**The disclosure row.** 44 tall, the first build's sentence in ash 17/22 at 500, a down chevron at the right that turns up when open. Its state is spoken ("collapsed", "expanded").

## 6. Colour and contrast

No new colour. Pairs used, with the ratio from SPEC 7's table:

| Text | Ground | Ratio | Where |
|---|---|---|---|
| white | charcoal | 15.3 | titles, row titles, chip labels, values |
| ash | charcoal | 6.9 | labels, helper lines, second lines, end labels, the disclosure row |
| white | ash-20 | 10.4 | a chosen chip, a chosen part of the scale, "No" |
| white | ash-8 | 13.2 | text in a field |
| ash | ash-8 | 5.9 | a placeholder; parts of the scale not chosen |
| charcoal | white | 15.3 | "Yes", "Next"; fields in a sheet |
| charcoal | stone | 13.4 | sheet titles, option rows; chips on white places |
| muted | stone | 5.9 | labels and Close in a sheet |
| charcoal | tint-stone | 11.5 | a chosen chip on white places |
| muted | white | 6.8 | labels on white places |

There is no red, no colour for a missed dose, and no colour for severity. "Missed a dose", "Skipped the day" and "Severe" are chips like any other. Terracotta appears only where SPEC 7 allows it: the capsule and the capture disc.

## 7. States

| State | What happens |
|---|---|
| Empty, just turned on | 3.3 with "Nothing to record yet" and "Not set". The first entry has an empty prescription row reading "What you take" with no second line |
| One day | Records holds one row. Nothing is carried yet on that day; from the next day the prescription is carried |
| Many | Records scrolls; the entry is unchanged |
| A day left out | The next entry carries from the nearest earlier day and says which. Nothing else is said |
| Long text | A field grows with its text and never truncates (phone 5a, the end). A long medication name wraps the prescription row to two lines. A long Records line wraps between its parts |
| 320 wide (phone 13) | Compact frame, SPEC 3. The date title takes two lines. Chips wrap to three rows. The scale's parts are 54 wide. End labels wrap under each other. The capsule shows its minutes and drops the task's name, as SPEC 4 has it |
| Larger text (phone 14) | Everything in the page grows with the phone's setting: at about 135% labels are 17/22, chips 20/26 and taller than 44, the scale 52 tall. Chips go one to a row when two do not fit. Value rows stack, label over pill, when the label no longer fits beside it. The frame keeps SPEC 11's rules |
| Keyboard up | Only the page moves; the dock line, drawer and tabs stay behind the keys (SPEC 3) |
| Nothing running | The capsule's slot is empty, there is no fade, and capture stands alone. Text beside the disc ends by x 286 (SPEC 9.7) |
| Log turned off with data kept | Me's row opens 3.2 again. Yes brings everything back as it was |

## 8. What is never shown

- No count of days, entries, doses or gaps, and no "last written". The index says only what is written today.
- No mark on a day that has no entry, in Records or anywhere else.
- No reminder to fill anything in. The app raises nothing by itself (ADR-044, decision 2). The first build's fortnightly line about backups is not drawn here; whether it survives is the Settings area's question.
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
- Android: the back gesture returns one page; in a sheet it closes the sheet and keeps what was typed.

## 11. What was measured

In headless Chromium at 2x, on the 22 phones of the board:

- **Text size:** none under 12 px inside any screen.
- **Targets:** none under 44 pt in either direction among buttons, links, chips, scale parts and fields that are in view.
- **Contrast:** every text and ground pair at or above 4.5:1, worked out from the computed colours. The lowest is ash on ash-8 at 5.9. Text passing under the dock line's fade was not measured: it is the covered row of SPEC 9.7, and it scrolls clear.
- **Network:** the board made no request other than its own file and the bundled font.
- **Choices,** counted by hand on SPEC 3's rule:

| Phone | Choices |
|---|---|
| 1 Me | 3 |
| 2 Medication, off | 5 |
| 3, 4 Medication log | 3 |
| 5a Today's entry, A | 3 (see section 4) |
| 5b A question, B | 4 |
| 5b The day, B | 3 |
| 6 What you take | 5 |
| 7 Records | 4 |
| 8 Before medication | 4 (see section 4) |
| 9 Sleep | 3 |
| 10, 10b A night | 3 (see section 4) |
| 12 "⋯" | 2 |

## 12. Wording proposed, for the owner

Everything not listed here is the first build's, unchanged. None of this is printed for a clinician or shown to a child.

| Words | Where | Who reads it |
|---|---|---|
| "About this tool" | Row on 3.2, 3.3 and Sleep | The person |
| "What it is, what the evidence says, and what it will not do" | Second line of that row on 3.2 | The person |
| "Last night" | Label over the log's own sleep fields, in the entry | The person |
| "For this log's own chart. It is kept apart from Sleep in the Library, so a night written there is not copied here." | Under that label | The person |
| "Set a time" | A time pill with no value | The person |
| "Add a day" | Records | The person |
| "What you write in an entry shows up here, day by day." | Records, empty, replacing "What you fill in on Today shows up here, day by day." | The person |
| "Turn this off" | "⋯" sheet | The person |
| "Its data is still here if you turn it on again." | "⋯" sheet | The person |
| "Delete all Medication log data? This cannot be undone here." | Confirm step; the first build's sentence less "in this space" | The person |
| "Next" and "1 of 4" | Direction B only | The person |
| "Carried from Monday 23 November." | The first build's sentence with the date in words instead of 2026-11-23 | The person |
| Back pills "Medication" and "Sleep" | Pages under each | The person |

Also a change that is not wording: the scale shows the chosen anchor in place of the two end labels (section 5).

## 13. Questions only the owner can answer

1. **Does a list of questions, each answered in place, count as one choice?** This is QUESTIONS 26 again, and it decides between A and B.
2. **Are the log's own sleep fields optional, behind the disclosure, as drawn?** In the first build's sleep tool "Lights out" and "Awake for the day" were asked every day. Here they exist only for the chart.
3. **Does the clinician's sheet keep its "Sleep" section** (night-quality table, time to fall asleep, night notes) now that the log has only three sleep fields of its own? As drawn, the log does not collect what that section prints. This changes what a clinician reads, so it is yours.
4. **May "What actually happened" and "Notes" live inside the medication log?** They were shared fields in the first build. Their sub-line names "your prescriber", and two sections of the sheet are built from them.
5. **Is three taps to today's entry acceptable?** If not, the only shorter path is something outside the door, which SPEC 12 and ADR-043 rule out as they stand.
6. **Is Sleep open to everyone from the Library with no question first,** as drawn?
7. **Does the "Medication" row show in Me before the log is on?** SPEC 12 lists it; QUESTIONS 19 reads SPEC as saying the word appears nowhere until then. Drawn as SPEC 12 has it, since otherwise the log cannot be found.
8. **Should the capsule show on pages under Medication at all?** Drawn with it, as on any page. Leaving it off, as on the crisis page, would give every screen here one more choice to spend.
9. **Is the carried date better in words** ("Monday 23 November") than as the first build printed it?
10. **Is a heart rate ever asked for?** The first build's report prints "96 bpm" and "highest heart rate noted", and no field asks for it. None is drawn.
11. **Does "Daily record" stay the name of the sheet** on the index, beside a page whose rows are also daily records? Kept, because it is the sheet's printed title.

## 14. What this leaves

- **The clinician's sheet,** its controls ("Export", "Overall, compared with before you started", "Questions to ask", "I have had the appointment"), the mirror ("Before you go") and print. Row 3 of the index leads to them. None is drawn here, and no word of the sheet was touched.
- **The Library entry pages** for the medication log and for Sleep ("About this tool" leads to them). Their text exists and is unchanged.
- **The phone's own pickers** for a time, a number and a date, and the control that removes one of several dose times.
- **The confirm step** for Delete data, described in 3.9 and not drawn.
- **Records, empty,** and Records for Sleep: described in 3.6 and 3.8, not drawn.
- **Direction B's sheets** for the optional questions, and B's forms of Before medication and a night.
- **The charcoal set at night** for sheets, and white places for every screen but one (phone 11).
- **Chart colours on screen** for the log's own charts. The first build's were sage and terracotta; Lantern keeps terracotta for a running clock, so they need new tokens. That belongs with the sheet.
- **Exercise and Mindfulness,** the other Day logs. The shape of 3.8 is meant to serve them.

## 15. Phones on the board

| Shot | Screen | Direction |
|---|---|---|
| `medication-sleep-01-me` | Me, for position | |
| `medication-sleep-02-turn-on` | Medication, off | |
| `medication-sleep-03-index` | Medication log | |
| `medication-sleep-04-index-first-day` | Medication log, just turned on | |
| `medication-sleep-05a-entry` | Today's entry, first view | A |
| `medication-sleep-05a-entry-answered` | Answered, the rest open | A |
| `medication-sleep-05a-entry-body` | Side effects and their follow-ups | A |
| `medication-sleep-05a-entry-night` | The log's own night | A |
| `medication-sleep-05a-entry-end` | What actually happened, long text | A |
| `medication-sleep-06-what-you-take` | What you take, sheet | A and B |
| `medication-sleep-05b-step-taking` | A question with four options | B |
| `medication-sleep-05b-step-focus` | A scale with five anchors | B |
| `medication-sleep-05b-day` | The day as a list of answers | B |
| `medication-sleep-07-records` | Records | |
| `medication-sleep-08-baseline` | Before medication | |
| `medication-sleep-09-sleep` | Sleep, in the Library | |
| `medication-sleep-10-sleep-entry` | A night, first view | A |
| `medication-sleep-10b-sleep-entry-open` | A night, the rest open | A |
| `medication-sleep-11-entry-white` | Today's entry, white places | A |
| `medication-sleep-12-more` | "⋯" on the log | |
| `medication-sleep-13-entry-320` | Today's entry at 320 by 568 | A |
| `medication-sleep-14-entry-larger-text` | Today's entry, larger text | A |

`shots/medication-sleep-board.png` is the whole board. The script that renders them is kept outside the repository.
