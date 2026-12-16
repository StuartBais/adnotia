# Lantern in the app: Family, and the child's surface

Status: proposed, December 2026. One area of the real phone app, drawn in
Lantern with the Now capsule (`design/lantern/SPEC.md`, draft 6). The board is
`family.html` beside this file; every phone on it is rendered to
`shots/family-*.png`. Numbers in this document are the numbers on the board.

Nothing here assumes how the phone apps are built. Sizes are in points on a
390 by 844 screen, as in the specification.

This document settles nothing that is the owner's. Where it needed words that
the first build does not have, they are marked **proposed, for the owner** and
gathered in section 14. Wording shown to a child and wording printed for a
clinician is the first build's, verbatim, everywhere it exists.

## 1. What this area is

The part of the app a parent or carer uses about a child, and the small screen
they hand over. It holds:

- child profiles: a nickname and an age band, and nothing else;
- for each child: the observation log, routines, first and then, the star
  chart, and the hand-over;
- for the whole family, to read: should-I-seek-advice guidance, talking to the
  school, praise, and the Library entries for these tools;
- the child's surface: timer, today's schedule, first and then, the chart to
  look at;
- the parent gate, and the two things that print: the observations sheet and
  the schedule.

It holds no medication of any kind: no dose, no time of a dose, no side
effect, no row, no field and no mention in a list. The screener is absent
(ADR-023) and its absence is said in the first build's words (22).

## 2. What the documents already settle

No choice was invented for these.

- **There is no Adult or Family switch and no first-run question.** SPEC 12
  gives Me five rows, and Family is the fourth. The door is the choice (1).
  ADR-043 supersedes the two-space shell.
- **Adding a child is what turns Family on.** Until a child exists there is
  nothing in Family but the two questions (2). The first build's own words
  say so.
- **A profile is a nickname and one of two age bands**, "4 to 11" and
  "12 to 17", the first chosen, as the first build had it.
- **The hand-over is refused without a passcode**, in the first build's words
  (6).
- **The child's surface has four things**, in the first build's order and
  names: Timer, What is happening, First and then, Your stars.
- **The chart only adds.** No control removes a star; nothing reminds.
- **Guidance pages are prose**, read-only, and nothing on them reads the log.
- **Printing is offered only on the page that shows the sheet**, the rule the
  report area uses, so nothing reaches a clinician that the parent has not
  read first in the same words.

## 3. The real choices, each drawn twice

### 3.1 Choosing a child (3 and 4)

**B, recommended: a page for each child (3).** Family lists the children as
rows. A row opens that child's page (5), and every tool under it returns to a
back pill that reads the child's name. There is no "showing" child.

- Costs: one more tap to every tool (Me, Family, Sam, tool is four taps;
  A is three). A family with one child still passes through a list of one.
- Buys: no mode. A note cannot be written in the wrong child's log, because
  the page is the child. The back pill says whose page it is on every screen,
  which is Lantern's existing rule and needs nothing new.

**A: one page, the child in a switch (4).** The first build's shape. A switch
at the top holds the children; the page below is whoever is showing.

- Costs: a mode that every page under it must state. The switch holds four
  names at 390 wide and two at larger text, so a third child needs a
  different control. With guidance below, the page is 934 tall.
- Buys: one tap fewer, and both children visible at once.

Guidance that belongs to no one child sits on the Family page in both
directions, under a label.

### 3.2 Does the Now capsule exist here?

**In the parent's Family pages: yes (5), recommended.** Family is a place
under Me like any other. The capsule is the one-tap way back to the running
step, and the answer to "is anything running?". A parent who opens Family to
write down what just happened in the hall is mid-task more often than not.

**The alternative: Family as a quiet room, no capsule (7).** As the crisis
page is. It gives one choice back on every page and keeps the parent's work
out of a page about a child. It costs the way back, and it makes a running
clock invisible in a place a person may stay for ten minutes. Not
recommended.

**On the child's surface: no (24, 25), recommended.** The child's surface has
no dock line, no capsule, no capture, no drawer, no tabs and no Me. Three
reasons: the capsule is a way to the parent's task, and the child's surface
has no way to anything of the parent's; capture is text entry; and a running
clock that is somebody else's is noise at a difficult moment. Handing over
pauses the parent's running task (proposed), so nothing burns unseen. A timer
the child started is carried on the Timer row of the four (25): its bar and
its time.

**The alternative: a capsule of the child's own (31).** 72 tall, on every one
of the child's screens, carrying only the child's timer; a tap returns to it.
The child sees the time beside the schedule. It costs a burning thing on the
first and then board, which is meant to hold two words and nothing else, and
it adds a control to three screens that have none. Not recommended for a
first version.

On return through the gate the parent's capsule reads "Paused" (38), as
SPEC 4 draws a paused capsule.

### 3.3 The child's surface: how the four are reached (24 and 26)

**A, recommended: four rows, then one thing at a time (24).** The handed-over
screen is the child's name, four rows 120 tall, and "Give it back" where Me
sits in the app. A row opens its screen whole. The back pill reads the
child's name.

- Costs: two taps between any two tools.
- Buys: each screen holds one thing. The first and then board has nothing on
  it but the two words (32). No screen asks a young child to read small
  labels.

**B: a bar of four at the foot (26).** The child's own bar, one tap between
any two.

- Costs: at 16 px the first build's names take two lines each
  ("What is happening", "First and then"). A bar of words asks a
  four-year-old to read. It sits under the board at a difficult moment.
  Pictures would mend it; there are none (ADR-045's Pocket Props are not
  drawn for these four).
- Buys: one tap, and the app's own shape in small.

### 3.4 Writing one observation down (11 and 12)

**A, recommended: the capture sheet's shape (11).** From the add row a sheet
rises with the keyboard up and the question that matters first:
"What happened?". When and where are two pills already set (today, at home),
as the first build set them. Save this one. The two optional questions wait
on the entry's own page (12). Five choices: Close, the field, when, where,
Save this one.

- Costs: the two optional questions are a second visit, so fewer entries will
  carry "beforehand" and "what helped".
- Buys: one thing at a time while it is fresh, and the five-choice rule holds
  without argument.

**B: all five questions on one page (12).** The first build's order, keyboard
down.

- Costs: eight controls on the page unless a list of questions counts once
  (QUESTIONS 26, the owner's).
- Buys: every answer in one pass.

### 3.5 What the observations sheet prints (P1 and P2)

This is wording for a clinician, so the owner decides. Both are drawn from the
first build's own engine, run on six entries.

**P1: the first build's sheet, verbatim.** As its engine prints it today.

**P2, recommended: the same sheet with four lines taken out and nothing
added.** The lines removed are listed in section 12 with the reason for each.
No new word is printed.

## 4. The frame in this area

Parent's pages use the app's frame unchanged: back pill at 24, Me at 366,
⋯ beside Me where a page has secondary actions, page title 32/38, rows with
no dividers and no cards, the dock line with the capsule and capture, the
folded drawer, the tabs.

The child's surface uses none of it. Its own frame is one row at 56 to 104:
the child's name at the left on the four rows, or a back pill reading the
child's name on a tool's screen, and "Give it back" at the right. Both are 48
tall. It is charcoal whatever the owner chooses for places, as Today and
Focus are. No lamp is drawn on it.

Choices are counted as SPEC 13 counts them: the frame (tabs, Me, back, ⋯, the
handle) is not counted, the capsule and capture are, a list counts once, and
the options of one question count once. On the child's surface "Give it back"
is counted, because it is the surface's one way out.

## 5. Screens: the parent's side

Each entry gives the parts from the top, the exact words, the count, and the
reading order where it differs from top to bottom.

### 1. Me, for position

Lantern's Me, unchanged: "If things are bad right now", "Settings",
"Medication", "Family", "About". Drawn only to show the door. 3 choices.

### 2. Family, nobody added

- Back pill "Me". Title "Family".
- "Everything in this space belongs to one child, so there is nowhere to put
  anything yet." (first build, with its last sentence cut; see 14)
- "A nickname and an age band, and nothing else. Nothing about a child is
  asked for here that the tools do not need."
- Label "What do you call them?", field, hint "A nickname is fine. It is only
  used to label their tools."
- Label "How old are they?", a switch of two: "4 to 11", "12 to 17".
- White pill "Add".
- 5 choices: the name, the band, Add, capsule, capture.
- States: Add is the ash pill until a name is typed. A long nickname wraps to two lines as the title
  of the child's page; it is never cut.

### 3. Family, direction B (recommended)

- Label "Children". One row per child: the nickname, second line the age
  band. Add row "Add a child" (proposed).
- Label "To read" (proposed). Rows, each with the first build's second line:
  "Before a form, or instead of one" / "What an assessment actually involves,
  and what to do at the ages no validated form covers."; "Talking to the
  school" / "What to ask for, in the words schools use for it, and the one
  classroom tool with a decent amount of evidence behind it."; "Saying what
  you noticed"; "About these tools" (proposed) / "What each tool is for, what
  the evidence says, and what it will not do."
- 4 choices: the list, Add a child, capsule, capture.
- States: one child is a list of one. Many children scroll; nothing changes
  shape.

### 4. Family, direction A

The switch of children, then everything on 5, then "To read". 5 choices.

### 5. A child's page

- Back pill "Family". ⋯ beside Me. Title: the nickname.
- White pill "Hand to Sam" (first build: "Hand to {nickname}").
- Under it, in ash: "Getting back out needs your code. Adnotia cannot lock
  the phone itself." and, when a task is running, "Handing over pauses the
  timer on Write the school email. It keeps its place at step 2." (all
  proposed).
- Four rows, each with a second line that says where the tool stands in the
  tool's own words: "What we have noticed" / "Dated, specific notes about
  your child, for an appointment."; "Routines" / the routine names; "First
  and then" / "Showing: first Shoes, then Tablet."; "Star chart" / "2 of 5 so
  far."
- 4 choices: Hand to Sam, the list, capsule, capture.
- ⋯ opens a sheet: Rename, the age band, Remove. Not drawn except Remove (8).
- Reading order: back, Me, ⋯, title, the pill, its sentence, the rows, then
  the dock line.

### 6. A child's page with no passcode

The pill reads "Set a passcode" and the sentence is the first build's
refusal: "Set a passcode first. Handing the phone over is only safe if
getting back out needs a code, and there is no code yet." Empty second
lines: "No routines yet.", "Nothing set.", "No chart set up yet."

### 7. The capsule alternative

5 without the capsule. 3 choices.

### 8. Remove

A stone sheet. "Remove Sam? Everything recorded about them goes too — the
observation log, the routines, the chart. It cannot be undone from inside the
app, only from a backup." (first build). An ash pill "Remove", never
coloured. Close. 2 choices. There is no Undo line: the sheet is the
confirmation.

### 9. What we have noticed

- Back pill "Sam". Title "What we have noticed".
- Add row "Write down what happened".
- Row "For the appointment" (proposed) / "Dated examples, from home and from
  school, to take to the appointment."
- Label "What you have written down". Entries newest first. Each is a row:
  date and place in ash ("Nov 23, Mon · At home"), what happened in white,
  then "Beforehand: …" and "What helped: …" when given.
- 5 choices: the add row, For the appointment, the list, capsule, capture.
- Nothing is counted, scored, charted or grouped on screen. A week with
  nothing written is not shown as anything.
- Long text: an entry shows in full; the list grows.

### 10. The log, empty

The first build's guidance and "Nothing yet. The first one is the hardest and
they get quicker." The way to the sheet is absent until there is an entry.
3 choices.

### 11. Write one down, direction A

Described in 3.4. Sheet title "Write down what happened", Close; label "What
happened?"; field; "In your own words, the way you would tell someone who was
not there."; pills "Today" and the place ("At home", "At school", "Out and
about", "With family or friends"); charcoal pill "Save this one".

### 12. An entry's page, and direction B

Back pill "What we have noticed". The five questions in the first build's
order and words: "When did it happen?", "Where?", "What happened?", "What was
going on beforehand?" with "Tired, hungry, just come off a screen, a change
of plan, or nothing in particular.", "Did anything help?" with
'Including "nothing did". That is worth knowing too.' Pill "Save this one".
Remove is under ⋯ (not drawn).

### 13. For the appointment

- Back pill "What we have noticed". Title "For the appointment".
- A when pill for the range: "the last 30 days".
- White pill "Print or save as PDF". Ash pill "Copy as text".
- The sheet itself, on white, exactly as it prints.
- 5 choices.
- The sheet drawn is the first build's as its engine prints it today (P1).

### 14. About these tools: one entry

A Library entry reached inside Family. The tier in the rubric's words
("Established. This is based on treatments with repeated trial evidence in
children with ADHD and their parents."), the first build's notice that every
tier is a proposal, then "What it is", "What the evidence says", what it will
not do and references. 2 choices.

### 15. A child's routines

- The first build's lead: "A short list for a part of the day, in order.
  Three or four steps is usually better than eight — the point is that it is
  the same every time, not that it is complete."
- Rows: the routine's name, second line "3 steps · 7:30" or "3 steps · after
  tea". Add row "New routine".
- Row "Print the schedule" / "On paper, for the fridge or the bedroom door."
  (proposed).
- 5 choices.

### 16. One routine

Title, context "Sam · 3 steps", a when pill that holds a time or the parent's
own words ("After tea"), label "Steps", the steps with minutes in Lantern's
duration mark, add row "Add a step". There is no Start: whether a child's
routine is run and ticked is an open question in `04-family-space.md`.
5 choices.

The sleep routine is this page. A bedtime routine is a routine named
"Bedtime". No separate builder is drawn, because the first build has no
wording for one and the technique is the routine.

### 17. Print the schedule

White pill "Print or save as PDF" and the sheet (P3). 3 choices.

### 18 and 19. First and then

- 18: the first build's lead ("The simplest one, and often the only one
  needed in a difficult moment. Set it here and it shows on the handed-over
  screen."), the pair drawn as the child will see it, "Showing: first Shoes,
  then Tablet.", text button "Clear it". 4 choices.
- 19: a sheet with two fields labelled "First" and "Then" and a charcoal pill
  "Set it". 4 choices.

### 20. Star chart

- "You run this, not the app. Nothing here awards a star on its own, sends a
  reminder, or takes one back."
- "Sam's chart", the stars, "2 of 5 so far.".
- Row "A star for: Getting dressed before breakfast", which opens what earns
  one, the goal and the reward.
- White pill "Give a star". Text button "Start again at zero", which asks
  first in the first build's words.
- "There is no button here that removes a star, on purpose. Charts that take
  points away work less well and feel worse, so this one only ever adds."
- 5 choices.
- No Undo line follows "Give a star": Lantern's six-second Undo would be a
  control that removes a star. This is the one place the two rules meet, and
  it is a question for the owner.

### 21, 22, 23. Pages to read

- 21 "Saying what you noticed": the first build's praise prompts as prose.
- 22 "Before a form, or instead of one": three rows ("What an assessment
  involves", "If they are under six", "If they are thirteen or older"); the
  parent picks, the app does not route by age. Under them, the first build's
  "The screening questions are being checked" and its paragraph, verbatim.
- 23 "What an assessment involves": the first build's text.
- "Talking to the school" has the same shape as 21 and is not drawn.

### 37 to 39, 41. States of the child's page

- 37: white places. "Hand to Sam" is the charcoal pill.
- 38: after the code. The capsule reads "Paused".
- 39: 320 wide. The compact frame; the list starts lower and scrolls.
- 41: larger text, about 135%. The page is longer and scrolls; nothing is
  cut.

## 6. Screens: the child's surface

Every word here is the first build's. Text is 16 px or more, every target is
48 or more, there is no text entry, no link, no settings and no way out but
the parent's code.

### 24. The four rows (direction A)

The child's nickname at 26/32. "Give it back". Four rows 120 tall, 26/32:
"Timer", "What is happening", "First and then", "Your stars". 5 choices.
Reading order: the name, the four rows, then Give it back, so the way out is
last.

### 25. The four rows, a timer running

The Timer row carries a bar and "3:48" in terracotta.

### 26. Direction B

A tool's screen with the bar of four at the foot.

### 27, 28, 29. Timer

- Label "How long?". One switch of five, 56 tall: "1 min", "2 min", "5 min",
  "10 min", "20 min"; five minutes chosen, as the first build had it.
- The face, 104 pt, minutes and seconds. A bar 20 tall: ash and whole before
  Start; terracotta with the white tick while running; an empty outline when
  done.
- Pills on the line the app keeps its main buttons on: "Start" and "Reset";
  running, "Pause" and "Reset"; paused, "Resume".
- Done: "Time is up." in white. No sound, nothing flashes, nothing is
  recorded.
- 3 choices.

### 30. What is happening

Each routine the parent built, in order of when it happens: its name, when,
and its steps on the rail the running task's page uses, with minutes at the
right. View only; nothing is ticked. Empty: "Nothing on the list." 0 choices.

### 32, 33, 42. First and then

"First" in ash, the first word in white at 64; a hairline; "Then" in ash, the
second word in ash at 64. Empty: the title "First and then" and "Nothing
set." Long words and larger text step down to 44 and wrap; they are never
cut. 0 choices.

### 34. Your stars

The stars the parent has given, in white, and "2 of 5 so far." when a goal is
set. Only earned stars are drawn: no empty places. Empty: "No stars yet."
Nothing can be pressed. 0 choices.

### 35, 36. Give it back

"Enter your code to give the phone back." A field (accessible name "Parent
code"), "Continue", and the phone's own number pad. A wrong code: "That code
did not match. Try again." in the same place, in white. Nothing turns red,
shakes, counts tries or locks for a time. New: a back pill reading the
child's name, so a child who taps Give it back is not left at a locked door.
2 choices.

### 40. The four rows at 320 wide

Rows 96 tall, names still 26 pt; nothing scrolls.

## 7. Paper

- **P1** The observations sheet as the first build prints it.
- **P2** The same with four lines removed (recommended; the owner decides).
- **P3** The schedule: the nickname, each routine's name, when, its steps
  with a ring beside each and minutes at the right. It carries only what the
  parent wrote and no word of the app's. Instrument Sans, black on white.

## 8. Taps

From Today, direction B for the parent and A for the child.

| To reach | Path | Taps |
|---|---|---|
| Family | Me, Family | 2 |
| A child's page | Me, Family, Sam | 3 |
| Hand over | Me, Family, Sam, Hand to Sam | 4 |
| Start writing an observation | …Sam, What we have noticed, add row | 5 |
| The observations sheet | …Sam, What we have noticed, For the appointment | 5 |
| Print it | …For the appointment, Print or save as PDF | 6 |
| Give a star | …Sam, Star chart, Give a star | 5 |
| Set first and then | …Sam, First and then, the pair | 5 |
| A guidance page | Me, Family, Before a form, a page | 4 |
| On the child's surface, any tool | a row | 1 |
| Between two of the child's tools | back, a row | 2 |
| Out of the child's surface | Give it back, the code, Continue | 2 and the code |

Direction A for the parent takes one tap off every row from the third down.
Five taps to start writing an observation is the long one. A parent who uses
the log daily would want it nearer; that is a question for the owner (section
15), not something to solve with a sixth choice on Today.

## 9. Components

Existing Lantern components, unchanged: header pills, page title, context
line, rows with a second line, add row, when pill, white, ash and charcoal
pills, text button, switch, stone sheet with Close, fields, the keyboard, the
capsule and its paused form, capture disc, drawer, tabs, the bar and its
running, paused and used-up forms, the duration mark, the rail and its
numbered rings, the fade.

New in this area:

- **The child's header**: the name or a back pill, and "Give it back", 48
  tall.
- **The child's row**: 120 tall, radius 32, on the lifted charcoal, 26/32.
- **The child's timer face**: 104 pt tabular numerals; the bar at 20 tall.
- **The pair**: two labels and two words at 64, the second in ash. Also drawn
  at 26 inside a card on the parent's page (18).
- **A star**: a new glyph. Lantern's set has none.
- **The sheet preview**: a white page inside a parent's page, used by 13 and
  17. The report area draws the same thing.
- **The number pad** on the gate is the phone's own, drawn as a stand-in.

## 10. Measured

Measured in the browser on every phone and paper (the script is kept outside
the repository):

- No text under 12 px on a parent's page; none under 16 px on the child's
  surface.
- No target under 44 on a parent's page; none under 48 on the child's
  surface.
- Every text and background pair is 4.5:1 or better. The lowest is 4.72,
  terracotta "Now" on the lifted capsule, as SPEC states. The lowest on the
  child's surface is 5.46, the terracotta time on the Timer row.
- No text runs outside a screen.
- No screen has more than five choices, with one exception stated on the
  board: 12 as direction B has three or eight depending on QUESTIONS 26.
- The font loads from `src/bench/fonts`; the board makes no network request.

## 11. What nothing here does

No red. No count of days without an entry on any screen. No streak, no
"so far this week", no reminder. Nothing is computed from the log: no
pattern, no most common place, no tally. Nothing reads the log to suggest
advice. The app never awards, removes or prompts a star. Nothing about a
child leaves the phone except by the parent printing or copying a sheet they
have read.

## 12. Found in the first build's observations sheet

Running the first build's report engine on six entries prints these. Each is
for the owner, because each is wording for a clinician.

1. "Wednesday, October 28 to Monday, November 23 · 6 of 27 days logged (22%)"
   and "Note: 21 days in this range have no entry, so the figures below rest
   on a partial record." A log of things noticed is not a daily record, and
   this is a count of days on which a parent wrote nothing about a child.
   **P2 removes both.**
2. "These entries pre-date this version of the log, so their timing was not
   recorded." It is not true: the footer reads the adult's daily record, and
   an observation carries no time of writing. **P2 removes it**, and the
   "About this record" heading it stood under.
3. "Kept in Adnotia, a self-managed daily log on the patient's phone,
   unverified. Ratings are self-reported and recalled at the end of each day.
   This section is shown to the patient too." The adult report's legend.
   There is no patient, no rating and no end-of-day recall here. **P2 removes
   it.**
4. "6 entries across 4 weeks, from at home, at school, out and about and with
   family or friends." reads "from at home". Left as it is in both; mending
   it is new wording.
5. "Written by a parent at the time or shortly after." is printed whatever
   the dates say; an entry can be dated a month back. Left as it is.
6. Dates print in the device's locale ("Wednesday, October 28").
7. The child's nickname is nowhere on the sheet. Whether it should be is the
   owner's: a nickname on a page handed to a clinician identifies less than a
   name and still says whose page it is.

Also found, outside the sheet: the first build's gate has no way back for a
child who taps "Give it back"; the `family-routines` manifest says tier A
while ADR-044 proposes C for the aids on their own and B for the sleep
routine; and no Library text says why a child's medication is absent, which
`04-family-space.md` asks for.

## 13. Reading order for a screen reader

Parent's pages follow the app: back pill, Me, ⋯, the title, the page from the
top, then the capsule, capture, the handle and the tabs. A sheet takes the
order while it is up and the page behind is hidden from the reader.

- The child's page (5): the pill is announced with its sentence as its
  description, so "Hand to Sam" is never heard without what it does.
- The log (9): each entry is one row, read as date, place, what happened,
  beforehand, what helped.
- The sheet preview (13, 17) is read as a document, after the buttons.
- The star chart: the stars are one image, "2 stars". "2 of 5 so far." is
  text.
- The child's surface: the name, the page, then "Give it back" last. The
  timer's face is announced on request and when it finishes ("Time is up."),
  not every second. The bar is hidden from the reader; the face says it. The
  pair reads "First: Shoes. Then: Tablet."
- The gate: the message, the field ("Parent code"), Continue, then the back
  pill.

## 14. Wording: proposed, for the owner

Read by the parent:

| Words | Where |
|---|---|
| "Add a child" | add row on Family (3) |
| "To read" | label on Family (3, 4) |
| "About these tools" | row on Family (3, 4) and back pill on 14 |
| "Getting back out needs your code. Adnotia cannot lock the phone itself." | under Hand to Sam (5) |
| "Handing over pauses the timer on Write the school email. It keeps its place at step 2." | under Hand to Sam when a task runs (5) |
| "For the appointment" | row on the log (9) and title of 13 |
| "Print the schedule" | row on Routines (15) and title of 17 |
| "On paper, for the fridge or the bedroom door." | second line of that row (15) |
| "3 steps · 7:30", "3 steps · after tea", "Sam · 3 steps" | routine rows and context (15, 16); the word "steps" is Lantern's |
| "Before a form" | back pill on 23, shortened from the page's title to fit |
| "Everything in this space belongs to one child, so there is nowhere to put anything yet." | 2; the first build's text with "Children is in the bar at the top." cut, since there is no bar |

Reused from Lantern or the report area without change: "Print or save as
PDF", "Copy as text", "the last 30 days", "Close", "New routine", "Add a
step", "Steps", "Paused".

Shown to a child: no new words. Two things are new and are not words of the
app's: the back pill reads the child's own nickname, and the Timer row shows
a bar and the time. Everything else on the child's surface is verbatim from
`src/kernel/family/childSurface.ts` and the gate.

Printed for a clinician: no new words. P2 only removes lines.

Printed for a child (the schedule): no words of the app's.

## 15. Questions only the owner can answer

1. Choosing a child: a page for each (B, recommended) or one page with a
   switch (A)?
2. Does a list of questions count as one choice (QUESTIONS 26)? Direction B
   for writing an observation depends on it.
3. Does the Now capsule show on the parent's Family pages (recommended) or
   is Family a quiet room as the crisis page is?
4. On the child's surface: no capsule and the timer on its own row
   (recommended), or a capsule of the child's own?
5. Does handing over pause the parent's running task? It is drawn so.
6. Is the code that leaves the child's surface the app's passcode, as in the
   first build, or a code of its own? May Face ID or a fingerprint open the
   gate? A child can hold a phone up to a parent's face.
7. The child's surface: four rows (A, recommended) or a bar of four (B)?
8. The observations sheet: as the first build prints it (P1) or with the
   four lines removed (P2)? And "from at home", the nickname on the sheet,
   and dates in the device's locale.
9. Is a child's routine ever run and ticked, by the parent or the child?
   This is an open question in `04-family-space.md`; nothing is ticked here.
10. Do all of a child's routines show on the child's screen, or the ones the
    parent chooses, or the one for this part of the day?
11. The child's timer counts seconds. Is that inside "nothing moves by
    itself", given the child pressed Start? And under Reduce Motion?
12. After "Give a star", is there Lantern's six-second Undo? It would be a
    control that removes a star. Drawn without.
13. Is the sleep routine a routine named Bedtime, as drawn, or a builder of
    its own? Its tier (B, proposed in ADR-044) is not written on any screen.
14. The `family-routines` Library entry says Established; ADR-044 proposes
    Plausible for the aids on their own. Which does 14's shape print?
15. The statement that a child's medication is deliberately absent: there is
    no wording. Should it be written, and where does it sit?
16. With no spaces, where do the child- and parent-specific crisis lines
    show?
17. Do the Family row in Me and its pages exist for everyone, or only once
    asked for (QUESTIONS 19)?
18. Five taps from Today to start writing an observation. Should capture
    offer "about Sam" to a person who has a child added? It would be a new
    control on the capture sheet.
19. Is the child's surface always charcoal, whatever places are?
20. Pictures for first and then, and for the four rows (ADR-045's Pocket
    Props): wanted, and who draws them?
21. The printed schedule has a ring beside each step, to tick on paper. Is a
    ring a child ticks on the fridge inside the rules? It records nothing in
    the app.
22. Where do first and then and the chart live in schema version 2?
23. The step's brief says nothing leaves the device "unless the person chose
    cloud backup". The documents read for this area describe only an
    encrypted export. If a cloud backup exists, does it carry a child's
    profile, and is the parent told so in Family?
24. The store and regulatory review for an app with a child's surface is
    still waiting on a person; nothing here stands in for it.

## 16. Left out

- Rename, changing the age band, and the ⋯ sheet itself.
- The chart's settings sheet (what earns a star, the goal, the reward) and
  the "Start again at zero" confirmation.
- The routine editor's sheets: a step's name and minutes, the when pill's
  sheet, reordering, removing a routine.
- "Talking to the school", "If they are under six", "If they are thirteen or
  older" and the other three Library entries: same shape as 21, 23 and 14.
- The observation log's date and place pickers, and removing an entry.
- The range sheet on 13 and the copied text.
- The crisis page for parents: it belongs to the Me and crisis area. With no
  spaces, where the child- and parent-specific lines show is a question.
- A statement of why a child's medication is absent: no wording exists.
- The child's surface in landscape, on a tablet, with the phone's own guided
  access, and what the phone's lock screen shows.
- Setting a passcode: Settings' area.
- Pictures for first and then.
- Where first and then and the chart live in schema version 2: ADR-046 holds
  a child's routines; the other two have no home yet.
