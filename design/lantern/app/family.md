# Lantern in the app: Family, and the child's surface

Status: proposed, December 2026, draft 2. One area of the real phone app,
drawn in Lantern with the Now capsule (`design/lantern/SPEC.md`, draft 6). The
board is `family.html` beside this file; every phone on it is rendered to
`shots/family-*.png`. Numbers in this document are the numbers on the board.
Section 15 lists what changed after review.

Nothing here assumes how the phone apps are built. Sizes are in points on a
390 by 844 screen, as in the specification.

This document settles nothing that is the owner's. Where it needed words that
the first build does not have, they are marked **proposed, for the owner** and
gathered in section 16. Wording shown to a child and wording printed for a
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
  which is Lantern's existing rule and needs nothing new. Five choices.

**A: one page, the child in a switch (4).** The first build's shape. A switch
at the top holds the children; the page below is whoever is showing.

- Costs: a mode that every page under it must state. The switch holds four
  names at 390 wide and two at larger text, so a third child needs a
  different control. With guidance below, the page is 994 tall. It holds six
  things to tap as SPEC 3 counts, one over five: the switch, Hand to Sam, the
  tools, the pages to read, the capsule and capture.
- Buys: one tap fewer, and both children visible at once.

Guidance that belongs to no one child sits on the Family page in both
directions, under a label.

### 3.2 Does the Now capsule exist here?

**In the parent's Family pages: yes (5), recommended.** Family is a place
under Me like any other. The capsule is the one-tap way back to the running
step, and the answer to "is anything running?". A parent who opens Family to
write down what just happened in the hall is mid-task more often than not.
As everywhere in Lantern, a sheet raised from a Family page carries the
capsule on its top edge as a picture (8, 11, 12b, 19).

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

**The alternative: a capsule of the child's own (31).** 72 tall, resting at
the foot of every one of the child's screens (728 to 800), carrying only the
child's timer; a tap returns to it. The child sees the time below the list.
It costs a burning thing on the first and then board, which is meant to hold
two words and nothing else, and it adds a control to three screens that have
only Give it back. Not recommended for a first version.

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
  drawn for these four). The timer's screen then holds five choices if the
  bar counts once, as a list does, and eight if each of its four is counted.
- Buys: one tap, and the app's own shape in small.

### 3.4 Writing one observation down (11 and 12)

**A, recommended: the capture sheet's shape, then a row to a question (11,
12a, 12b).** From the add row a sheet rises with the keyboard up and the
question that matters first: "What happened?". When and where are two pills
already set (today, at home), as the first build set them. Save this one.
Five choices: Close, the field, when, where, Save this one.

The saved entry has a page of its own (12a). Its title is its date. The five
questions are one list, in the first build's order and words; a row opens
that one question in a sheet (12b), where what is typed or chosen is kept.
Three choices on the page: the list, the capsule and capture. Two in a
sheet: the field or the options, and Close.

- Costs: the two optional questions are a second visit, so fewer entries will
  carry "beforehand" and "what helped". Changing an answer is two taps, not
  one.
- Buys: one thing at a time while it is fresh. No screen in this direction
  holds more than five choices, and that does not depend on QUESTIONS 26.

**B: all five questions on one page (12).** The first build's form, keyboard
down. In this direction an entry opened from the list is the same form.

- Costs: eight things to tap as SPEC 3 counts, three over five: when, where,
  three fields, Save this one, the capsule and capture. QUESTIONS 26 is about
  a list of switches on Settings, and does not cover a form of fields and
  pills. Save this one is below the edge until the page is scrolled.
- Buys: every answer in one pass.

Draft 1 used one page for both the entry and direction B, which put an
eight-choice screen inside the recommended direction. It no longer does.

### 3.5 What the observations sheet prints (P1 and P2)

This is wording for a clinician, so the owner decides. Both are drawn from the
first build's own engine, run on six entries.

**P1: the first build's sheet, verbatim.** As its engine prints it today. It
carries "6 of 27 days logged (22%)" and a note that counts the days with no
entry.

**P2, recommended: the same sheet with four lines taken out and nothing
added.** The lines removed are listed in section 12 with the reason for each.
No new word is printed.

The page in the app (13) draws P2. If the owner chooses P1, that page shows
the count of days without an entry, on screen and on paper, and the line in
section 11 stops being true. That is the weight of the choice.

## 4. The frame in this area

Parent's pages use the app's frame unchanged: back pill at 24, Me at 366,
⋯ beside Me where a page has secondary actions, page title 32/38, rows with
no dividers and no cards, the dock line with the capsule and capture, the
folded drawer, the tabs.

**Where a page ends.** A page longer than the screen ends at a drawn edge at
602, 4 above the capsule: a hairline, and below it solid ground down to the
drawer, as the open drawer's list ends in SPEC 5.2 and 9.7 and as the other
areas' boards draw it. Nothing is faded and nothing shows round the capsule.
A line or a row is whole above the edge or it is not there. The stills are
drawn so that the edge falls between lines. A printed sheet read on the phone
(13, 17) goes under the same edge.

**Sheets.** A sheet raised from a page carries the capsule on its top edge,
14 above it, as a picture only (SPEC 4 and 9.9). It lies over whatever the
page holds at that height. On the tall sheet with the keyboard up (11, 19)
that is the page's title.

**A back pill gives way to Me.** A back pill takes the room Me and ⋯ leave in
the header row: 280 at 390 wide, 226 beside ⋯; 210 and 156 at 320. A name
longer than that is cut with an ellipsis, as the capsule's step is; its
spoken name stays whole. Me is 52 wide and ends at the right edge on every
screen (12c). The longest name here, "What we have noticed", is 206 wide, so
it is cut only at 320 beside ⋯, and at larger text.

**Dates on screen** are written one way: "Mon 23 Nov" in a list and on a
pill, "Wednesday 28 October" as a title, the order SPEC uses for Today's
date. The printed sheet's dates are the first build's and are the owner's
(section 12).

The child's surface uses none of the app's frame. Its own frame is one row at
56 to 104: the child's name at the left on the four rows, or a back pill
reading the child's name on a tool's screen, and "Give it back" at the right.
Both are 48 tall. The side margins are 24 at every width. It is charcoal
whatever the owner chooses for places, as Today and Focus are. No lamp is
drawn on it.

Choices are counted as SPEC 3 counts them: the frame (tabs, Me, back, ⋯, the
handle) is not counted; everything else that can be tapped is, the capsule
and capture included; a list counts once; and the options of one question
count once. Two lists of different things on one page count as two. On the
child's surface the back pill is the frame and "Give it back" is counted,
because it is the surface's one way out.

## 5. Screens: the parent's side

Each entry gives the parts from the top, the exact words, the count, and the
reading order where it differs from top to bottom.

### 1. Me, for position

Lantern's Me, unchanged: "If things are bad right now", "Settings",
"Medication", "Family", "About". Drawn only to show the door. 3 choices.

### 2. Family, nobody added

- Back pill "Me". Title "Family".
- "Everything in this space belongs to one child, so there is nowhere to put
  anything yet." (first build, with its last sentence cut; see 16)
- "A nickname and an age band, and nothing else. Nothing about a child is
  asked for here that the tools do not need."
- Label "What do you call them?", field, hint "A nickname is fine. It is only
  used to label their tools."
- Label "How old are they?", a switch of two: "4 to 11", "12 to 17".
- White pill "Add".
- 5 choices: the name, the band, Add, capsule, capture.
- States: Add is the ash pill until a name is typed.
- Long nicknames: the title of the child's page wraps to two lines and is
  never cut. In a back pill, on the "Hand to …" pill and in the child's
  header the nickname is cut with an ellipsis where it would push another
  control off its place; the spoken name is whole.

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
- 5 choices: the children, Add a child, the pages to read, capsule, capture.
- States: one child is a list of one. Many children scroll; nothing changes
  shape.

### 4. Family, direction A

The switch of children, then everything on 5 with the same sentence under
Hand to Sam, then "To read". 6 things to tap, one over five (3.1).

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
lines: "No routines yet.", "Nothing set.", "No chart set up yet." 4 choices.

### 7. The capsule alternative

5 without the capsule. 3 choices.

### 8. Remove

A stone sheet with the capsule on its top edge. "Remove Sam? Everything
recorded about them goes too — the observation log, the routines, the chart.
It cannot be undone from inside the app, only from a backup." (first build).
"Remove" is a quiet text button, as SPEC 9.5 has destructive actions, and is
never coloured. Close. 2 choices. The sheet is the confirm step, so there is
no second question and no Undo line.

### 9. What we have noticed

- Back pill "Sam". Title "What we have noticed".
- Add row "Write down what happened".
- Row "For the appointment" (proposed) / "Dated examples, from home and from
  school, to take to the appointment."
- Label "What you have written down". Entries newest first. Each is a row:
  date and place in ash ("Mon 23 Nov · At home"), what happened in white,
  then "Beforehand: …" and "What helped: …" when given. A row opens the
  entry's page (12a).
- 5 choices: the add row, For the appointment, the list, capsule, capture.
- Nothing is counted, scored, charted or grouped on screen. A week with
  nothing written is not shown as anything.
- Long text: an entry shows in full; the list grows.

### 10. The log, empty

The first build's guidance and "Nothing yet. The first one is the hardest and
they get quicker." The way to the sheet is absent until there is an entry.
3 choices.

### 11. Write one down, direction A

Described in 3.4. A sheet from 184 with the capsule at 106 to 170. Sheet
title "Write down what happened", Close; label "What happened?"; field; "In
your own words, the way you would tell someone who was not there."; a when
pill "Today" and a place pill; charcoal pill "Save this one", which ends 6
above the keyboard. 5 choices.

The place pill opens the first build's five places, in its order: "At home",
"At school", "Out and about", "With family or friends", "Somewhere else"
(drawn on 12b).

### 12. Write one down, direction B

Back pill "What we have noticed". Title "Write down what happened". The five
questions in the first build's order and words: "When did it happen?",
"Where?", "What happened?", "What was going on beforehand?" with "Tired,
hungry, just come off a screen, a change of plan, or nothing in particular.",
"Did anything help?" with 'Including "nothing did". That is worth knowing
too.' Pill "Save this one", below the edge. 8 things to tap, three over five.
Not recommended.

### 12a. An entry's own page

- Back pill "What we have noticed". ⋯ beside Me, holding Remove. Title: the
  entry's date, "Wednesday 28 October".
- One list of five rows, the first build's questions in its order. An
  answered row has the question in ash above and the answer in white. An
  unanswered row has the question in white and the first build's hint under
  it. No new word says "not answered".
- 3 choices: the list, capsule, capture.
- Long text: an answer shows in full and its row grows.
- Reading order: each row reads as its question, then its answer or its
  hint.

### 12b. One question, in a sheet

A row on 12a opens its question alone, in a stone sheet with the capsule on
its edge. "Where?" is drawn: the five places as option rows 52 tall, the
chosen one at weight 700 with a check. "When did it happen?" opens the
phone's own date picker. The three text questions open a field with the
keyboard up and their hint beneath. What is typed or chosen is kept; there is
no Save. 2 choices: the options or the field, and Close.

### 12c. An entry's page at 320 wide

The back pill is cut to "What we ha…" beside ⋯ and Me (section 4). Me ends at
296, the right edge. 3 choices.

### 13. For the appointment

- Back pill "What we have noticed". Title "For the appointment".
- A when pill for the range: "the last 30 days".
- White pill "Print or save as PDF". Ash pill "Copy as text".
- The sheet itself, on white, exactly as it prints. It goes under the drawn
  edge at 602 and scrolls.
- 5 choices.
- The sheet drawn is the recommended one (P2). It carries no count of days.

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
5 choices. The when and the minutes are the parent's, on the parent's page.
Neither is shown to the child (30, P3).

The sleep routine is this page. A bedtime routine is a routine named
"Bedtime". No separate builder is drawn, because the first build has no
wording for one and the technique is the routine. `04-family-space.md` pairs
the routine with "the child sleep observations in the log"; no screen here
marks an observation as being about sleep, and that half is a question for
the owner (section 17).

### 17. Print the schedule

White pill "Print or save as PDF" and the sheet (P3). 3 choices.

### 18 and 19. First and then

- 18: the first build's lead ("The simplest one, and often the only one
  needed in a difficult moment. Set it here and it shows on the handed-over
  screen."), the pair drawn as the child will see it, "Showing: first Shoes,
  then Tablet.", text button "Clear it". 4 choices.
- 19: a sheet with the capsule on its edge, two fields labelled "First" and
  "Then" and a charcoal pill "Set it". 4 choices.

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
  2 choices.
- 22 "Before a form, or instead of one": three rows ("What an assessment
  involves", "If they are under six", "If they are thirteen or older"); the
  parent picks, the app does not route by age. Under them, the first build's
  "The screening questions are being checked" and its paragraph, verbatim.
  3 choices.
- 23 "What an assessment involves": the first build's text. 2 choices.
- "Talking to the school" has the same shape as 21 and is not drawn.

### 37 to 39, 41. States of the child's page

- 37: white places. "Hand to Sam" is the charcoal pill, and the edge at 602
  is the white cover with its faint shadow.
- 38: after the code. The capsule reads "Paused".
- 39: 320 wide. The compact frame. The sentence under the pill takes five
  lines, so the four rows start below the edge and are reached by scrolling.
  The capsule's step is cut with an ellipsis, "Write the qu…", as SPEC 4
  allows. No text shrinks.
- 41: larger text, about 135%. The page is longer and scrolls. Two of the
  four rows are above the edge.

## 6. Screens: the child's surface

Every word here is the first build's, and nothing is shown that the first
build did not show a child, with the three exceptions listed in section 16.
Text is 16 px or more, every target is 48 or more, there is no text entry,
no link, no settings and no way out but the parent's code.

### 24. The four rows (direction A)

The child's nickname at 28/34. "Give it back". Four rows 120 tall, 26/32:
"Timer", "What is happening", "First and then", "Your stars". 2 choices as
SPEC 3 counts, the list and Give it back; 5 if each row is counted. Reading
order: the name, the four rows, then Give it back, so the way out is last.

### 25. The four rows, a timer running

The Timer row carries a bar and "3:48" in terracotta. 2 choices.

### 26. Direction B

A tool's screen with the bar of four at the foot. 5 or 8 choices (3.3).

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
- 4 choices: how long, Start or Pause, Reset, Give it back.

**When the five lengths do not fit one switch.** The words may not go under
16 px, so the switch gives way, not the type. The lengths are one switch only
while every label has 8 clear either side of it in a fifth of the track. At
390 that holds: a fifth is 68.4 and "20 min" is 51. Otherwise they are five
separate pills that wrap to two rows, three and two, the chosen one filled:

- **27a, 320 wide.** A fifth of a 272 track is 54.4. Five pills 48 tall at
  162 to 266. The face steps down to 72, the bar is at 368, and Start and
  Reset sit at 480 to 544, 24 above the foot. Nothing scrolls.
- **27b, larger text, about 135%.** Labels at 22 px are 69 wide. Five pills
  56 tall. The title, the label, the header's two pills and the buttons
  grow; the face stays at 104, which is as large as the screen allows.

### 30. What is happening

Each routine the parent built: its name, and its steps in order on a plain
rail with a dot at each. That is what the first build showed a child. No
step numbers, no time of day and no minutes are shown, and nothing is
ticked; each is a question for the owner. View only. Empty: "Nothing on the
list." 1 choice: Give it back. The page scrolls.

### 32, 33, 42. First and then

"First" in ash, the first word in white at 64; a hairline; "Then" in ash, the
second word in ash at 64. Empty: the title "First and then" and "Nothing
set." Long words and larger text step down to 44 and wrap; they are never
cut. 1 choice.

### 34. Your stars

The stars the parent has given, in white, and "2 of 5 so far." when a goal is
set. Only earned stars are drawn: no empty places. Empty: "No stars yet."
Nothing can be pressed but Give it back. 1 choice.

### 35, 36, 36a. Give it back

"Enter your code to give the phone back." A field (accessible name "Parent
code"), "Continue", and the phone's own number pad. A wrong code: "That code
did not match. Try again." in the same place, in white. Nothing turns red,
shakes, counts tries or locks for a time. New: a back pill reading the
child's name, so a child who taps Give it back is not left at a locked door.
2 choices.

- **36a, 320 wide.** The message steps down from 26/32 to 22/28 and wraps in
  272. The field and Continue are 56 tall at 160 and 228, inside the 24
  margins. The pad starts at 322.
- **Larger text**, not drawn: the message grows and wraps, and the field and
  Continue move down under it. The pad is the phone's and does not change.
  Where the message, the field and Continue no longer fit above the pad, the
  part above the pad scrolls.

### 40. The four rows at 320 wide

Rows 96 tall, names still 26 pt, margins 24. "What is happening" takes two
lines, which the row holds. Nothing scrolls. 2 choices.

## 7. Paper

- **P1** The observations sheet as the first build prints it.
- **P2** The same with four lines removed (recommended; the owner decides).
- **P3** The schedule: the nickname, each routine's name and its steps, set
  large. It carries only what the parent wrote, only what the first build
  showed a child, and no word of the app's. No minutes, no time, no ring to
  tick, no mark, no date and no footer. Instrument Sans, black on white.

The printed schedule rests on `09-product-brief.md` ("A printed schedule is a
first-class output"; "routines print"). Two older documents say otherwise and
have not been amended: `04-family-space.md` exclusion 7 lets a child's data
leave only by "printing a form or the observation log", and
`07-design-system.md` says only the three reports print. If the schedule is
kept, those two need an ADR; that is listed in section 17.

## 8. Taps

From Today, direction B for the parent and A for the child.

| To reach | Path | Taps |
|---|---|---|
| Family | Me, Family | 2 |
| A child's page | Me, Family, Sam | 3 |
| Hand over | Me, Family, Sam, Hand to Sam | 4 |
| Start writing an observation | …Sam, What we have noticed, add row | 5 |
| Add what was going on beforehand | after Save: the entry's row, the question's row | 2 more |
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
17), not something to solve with a sixth choice on Today.

## 9. Components

Existing Lantern components, unchanged: header pills, page title, context
line, rows with a second line, add row, when pill, white, ash and charcoal
pills, text button, switch, stone sheet with Close, fields, the keyboard, the
capsule, its paused form and its picture on a sheet's edge, capture disc,
drawer, tabs, the bar and its running, paused and used-up forms, the duration
mark, the drawn edge a page ends at.

Shared with the medication area's board: the answered row (the question
small above, the answer below) and the option row (52 tall, a check and
weight 700 when chosen).

New in this area:

- **The child's header**: the name at 28/34 or a back pill, and "Give it
  back", 48 tall.
- **The child's row**: 120 tall, radius 32, on the lifted charcoal, 26/32.
- **The child's timer face**: 104 pt tabular numerals; the bar at 20 tall.
- **The length pills**: the timer's five lengths where one switch will not
  hold them. 48 tall (56 at larger text), a 1 pt ash edge, the chosen one
  filled with ash-20 and set in white at 700.
- **The child's rail**: a hairline with a 10 pt ash dot at each step. No
  number and no ring, so nothing on it looks like something to tick.
- **The pair**: two labels and two words at 64, the second in ash. Also drawn
  at 22/28 inside a card on the parent's page (18).
- **A star**: a new glyph. Lantern's set has none.
- **The sheet preview**: a white page inside a parent's page, used by 13 and
  17. The report area draws the same thing.
- **The number pad** on the gate is the phone's own, drawn as a stand-in.

## 10. Measured

Measured in the browser on every phone and paper (the scripts are kept
outside the repository):

- No text under 12 px on a parent's page; none under 16 px on the child's
  surface.
- No target under 44 on a parent's page; none under 48 on the child's
  surface.
- Every text and background pair is 4.5:1 or better. The lowest is 4.72,
  terracotta on the lifted capsule fill, as SPEC states: "Now" on the
  parent's pages, and the time on the child's own capsule in the alternative
  (31). On the recommended child's surface the lowest is 5.46, the terracotta
  time on the Timer row.
- No text runs outside a screen, at 390 or on the phones drawn at 320. One
  thing is cut on purpose: the capsule's step at 320 ("Write the qu…"), and
  the back pill on 12c, both with an ellipsis.
- Choices, as SPEC 3 counts: no screen in the recommended directions has
  more than five. Two alternatives do, and say so on the board: Family in
  direction A (4) has six, and writing an observation in direction B (12)
  has eight. The child's bar of four (26) has five or eight.
- The font loads from `src/bench/fonts`; the board makes no network request.

Not measured: the phones not drawn at 320 were not forced to 320 in this
draft. The rules in section 4 are what is meant to hold there.

## 11. What nothing here does

No red. No count of days without an entry on any screen, as long as the
owner chooses P2 (3.5). No streak, no "so far this week", no reminder.
Nothing is computed from the log: no pattern, no most common place, no
tally. Nothing reads the log to suggest advice. The app never awards,
removes or prompts a star. Nothing about a child leaves the phone except by
the parent printing or copying a sheet they have read.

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
4. "Generated Tuesday, November 24 from a self-kept daily log." For the same
   reason as 1, "daily log" is not what this is. Left as it is in both P1 and
   P2, because mending it is new wording.
5. "6 entries across 4 weeks, from at home, at school, out and about and with
   family or friends." reads "from at home". Left as it is in both; mending
   it is new wording.
6. "Written by a parent at the time or shortly after." is printed whatever
   the dates say; an entry can be dated a month back. Left as it is.
7. Dates print in the device's locale ("Wednesday, October 28"), which is
   not the form the screens use.
8. The child's nickname is nowhere on the sheet. Whether it should be is the
   owner's: a nickname on a page handed to a clinician identifies less than a
   name and still says whose page it is.

Not re-run for this draft: P1 is the engine's output as captured for draft 1.
The body text of the guidance pages (22, 23) and the Library entry (14) was
taken from the first build's files and has not been compared line by line a
second time.

Also found, outside the sheet: the first build's gate has no way back for a
child who taps "Give it back"; the `family-routines` manifest says tier A
while ADR-044 proposes C for the aids on their own and B for the sleep
routine; and no Library text says why a child's medication is absent, which
`04-family-space.md` asks for.

## 13. Reading order for a screen reader

Parent's pages follow the app: back pill, Me, ⋯, the title, the page from the
top, then the capsule, capture, the handle and the tabs. A sheet takes the
order while it is up and the page behind is hidden from the reader. The
capsule on a sheet's edge is a picture and is not in the order.

- The child's page (5): the pill is announced with its sentence as its
  description, so "Hand to Sam" is never heard without what it does.
- The log (9): each entry is one row, read as date, place, what happened,
  beforehand, what helped.
- An entry's page (12a): each row is its question, then its answer or hint.
- A back pill cut with an ellipsis is spoken whole.
- The sheet preview (13, 17) is read as a document, after the buttons.
- The star chart: the stars are one image, "2 stars". "2 of 5 so far." is
  text.
- The child's surface: the name, the page, then "Give it back" last. The
  timer's face is announced on request and when it finishes ("Time is up."),
  not every second. The bar is hidden from the reader; the face says it. The
  rail's dots are hidden; the steps are a list. The pair reads "First: Shoes.
  Then: Tablet."
- The gate: the message, the field ("Parent code"), Continue, then the back
  pill.

## 14. Left out

- Rename, changing the age band, and the ⋯ sheet itself.
- The chart's settings sheet (what earns a star, the goal, the reward) and
  the "Start again at zero" confirmation.
- The routine editor's sheets: a step's name and minutes, the when pill's
  sheet, reordering, removing a routine.
- "Talking to the school", "If they are under six", "If they are thirteen or
  older" and the other three Library entries: same shape as 21, 23 and 14.
- The text questions' sheets from 12a, the date picker, and removing an
  entry.
- The range sheet on 13 and the copied text.
- The gate and the other child's screens at larger text, and every phone but
  five at 320: the rules are in sections 4 and 6.
- The crisis page for parents: it belongs to the Me and crisis area. With no
  spaces, where the child- and parent-specific lines show is a question.
- A statement of why a child's medication is absent: no wording exists.
- Marking an observation as being about sleep.
- The child's surface in landscape, on a tablet, with the phone's own guided
  access, and what the phone's lock screen shows.
- Setting a passcode: Settings' area.
- Pictures for first and then.
- Where first and then and the chart live in schema version 2: ADR-046 holds
  a child's routines; the other two have no home yet.

## 15. Changed in draft 2, after review

Each of the reviewer's ten points was checked against the board and the
first build before it was changed. All ten were real.

| Found | What was done |
|---|---|
| 13 drew the P1 sheet, with its count of days without an entry | 13 draws P2. P1 stays on paper as the alternative, and 3.5 and 11 say what choosing it would put on screen |
| The entry's page held eight choices inside the recommended direction | The entry has a page of rows (12a) and a sheet for one question (12b). The form is direction B only (12), and its eight are stated |
| Sheets 8, 11 and 19 had no capsule | All four sheets carry it on their top edge, as a picture |
| The child's schedule and the printed one showed minutes, a time and numbered or tick rings the first build never showed a child | Removed from 30, 31, 17 and P3. Each is a question for the owner |
| The back pill pushed Me off a 320 screen | A back pill gives way and is cut with an ellipsis (section 4, drawn on 12c) |
| The timer and the gate were 342 wide at any width | Drawn at 320 (27a, 36a); the timer also at larger text (27b); the rule for the switch is stated |
| Counts on the child's screens left out Give it back | Recounted on every phone; spec and board agree |
| "Somewhere else" was dropped from the places | Restored: five places, drawn on 12b |
| Sizes and one sentence differed between spec and board | 28/34 and 22/28 in the spec; 4 carries 5's sentence |
| "Nothing is cut" on 39 | Corrected: the capsule's step is cut with an ellipsis, as SPEC allows |

Also changed: pages end at a drawn edge at 602 with no fade, so no row or
line of a printed sheet is half covered (3, 13, 17); Remove is a quiet text
button; the child's own capsule rests at the foot (31); Family in direction A
is counted as six; dates on screen are written one way; the child's surface
keeps 24 pt margins at 320; and the conflict between the printed schedule and
two older documents is stated.

Not done: the reviewer's scratch files were not looked for or removed.

## 16. Proposed wording, for the owner

Every word below is new: the first build does not have it. None of it is
settled.

**Printed for a clinician: no new words.** P2 only removes lines from the
first build's sheet (section 12). P1 adds and removes nothing.

**Shown to a child: no new words.** Three things on the child's surface are
new and are not words of the app's; each is the owner's to allow:

| New on the child's surface | Where |
|---|---|
| The back pill reads the child's own nickname | every tool's screen, and the gate (27 to 36a) |
| The Timer row shows a bar and the time left, "3:48" | the four rows, while the child's timer runs (25) |
| A dot on a rail beside each step | What is happening (30) |

Everything else on the child's surface is verbatim from
`src/modules/child-tools/strings.ts`, `src/kernel/family/childSurface.ts`,
`src/kernel/ui/timer.ts` and the gate in `src/kernel/ui/family.ts`. Not
shown, though the app holds them: a step's minutes, a routine's time, and
step numbers.

**Printed for a child (the schedule, P3): no words of the app's.** The
nickname, the routines' names and the steps are the parent's.

**Read by the parent:**

| Words | Where |
|---|---|
| "Add a child" | add row on Family (3) |
| "To read" | label on Family (3, 4) |
| "About these tools" | row on Family (3, 4) and back pill on 14 |
| "Getting back out needs your code. Adnotia cannot lock the phone itself." | under Hand to Sam (4, 5) |
| "Handing over pauses the timer on Write the school email. It keeps its place at step 2." | under Hand to Sam when a task runs (4, 5) |
| "For the appointment" | row on the log (9) and title of 13 |
| "Print the schedule" | row on Routines (15) and title of 17 |
| "On paper, for the fridge or the bedroom door." | second line of that row (15) |
| "3 steps · 7:30", "3 steps · after tea", "Sam · 3 steps" | routine rows and context (15, 16); the word "steps" is Lantern's |
| "Before a form" | back pill on 23, shortened from the page's title |
| "Everything in this space belongs to one child, so there is nowhere to put anything yet." | 2; the first build's text with "Children is in the bar at the top." cut, since there is no bar |
| "Mon 23 Nov", "Wednesday 28 October" | the form of dates in the log, on pills and as an entry's title (9, 11, 12a) |
| The first build's hint standing as an unanswered row's second line | 12a; the words are the first build's, the use is new |

Reused from Lantern or the other areas without change: "Print or save as
PDF", "Copy as text", "the last 30 days", "Close", "New routine", "Add a
step", "Steps", "Paused", "Now".

## 17. Questions for the owner

1. Choosing a child: a page for each (B, recommended) or one page with a
   switch (A, six things to tap)?
2. Writing an observation: the sheet, then a row to a question (A,
   recommended), or the first build's form on one page (B, eight things to
   tap)? If B, does a form of fields count as one choice? QUESTIONS 26 asks
   that only of switches.
3. Does the Now capsule show on the parent's Family pages (recommended) or
   is Family a quiet room as the crisis page is?
4. On the child's surface: no capsule and the timer on its own row
   (recommended), or a capsule of the child's own at the foot?
5. Does handing over pause the parent's running task? It is drawn so.
6. Is the code that leaves the child's surface the app's passcode, as in the
   first build, or a code of its own? May Face ID or a fingerprint open the
   gate? A child can hold a phone up to a parent's face.
7. The child's surface: four rows (A, recommended) or a bar of four (B)?
8. The observations sheet: as the first build prints it (P1), which puts a
   count of days with no entry on the page and on paper, or with the four
   lines removed (P2)? And "daily log" in the Generated line, "from at
   home", the nickname on the sheet, and dates in the device's locale.
9. Is a child's routine ever run and ticked, by the parent or the child?
   This is an open question in `04-family-space.md`; nothing is ticked here.
10. What does a child see of a routine beyond its name and steps? Not drawn,
    and each would be new on the child's surface: step numbers, when the
    routine happens ("7:30", "After tea"), and a step's minutes ("20 min").
    The first build showed an optional clock time beside a step; the new
    routine model has no such field.
11. Do all of a child's routines show on the child's screen, or the ones the
    parent chooses, or the one for this part of the day?
12. The child's timer counts seconds. Is that inside "nothing moves by
    itself", given the child pressed Start? And under Reduce Motion?
13. After "Give a star", is there Lantern's six-second Undo? It would be a
    control that removes a star. Drawn without.
14. Is the sleep routine a routine named Bedtime, as drawn, or a builder of
    its own? `04-family-space.md` pairs it with "the child sleep observations
    in the log": should an observation be markable as about sleep, and how?
    The routine's tier (B, proposed in ADR-044) is not written on any screen.
15. The `family-routines` Library entry says Established; ADR-044 proposes
    Plausible for the aids on their own. Which does 14's shape print?
16. The statement that a child's medication is deliberately absent: there is
    no wording. Should it be written, and where does it sit?
17. With no spaces, where do the child- and parent-specific crisis lines
    show?
18. Do the Family row in Me and its pages exist for everyone, or only once
    asked for (QUESTIONS 19)?
19. Five taps from Today to start writing an observation. Should capture
    offer "about Sam" to a person who has a child added? It would be a new
    control on the capture sheet.
20. Is the child's surface always charcoal, whatever places are?
21. Pictures for first and then, and for the four rows (ADR-045's Pocket
    Props): wanted, and who draws them?
22. The printed schedule. Is it kept? If so `04-family-space.md` exclusion 7
    and the print rule in `07-design-system.md` need an ADR, since both
    predate the brief. And should a printed step carry a ring to tick by
    hand? It is drawn without; a ring would record nothing in the app.
23. On a 320 by 568 phone the two sentences under "Hand to Sam" fill the
    screen above the edge and the four tools start below it (39). Should the
    sentences be shorter, or the second one shown only at the moment of
    handing over?
24. A back pill cut with an ellipsis ("What we ha…") or a shorter name of its
    own for the log's back pill? A shorter name is new wording.
25. The dots on the child's rail, the nickname in the child's back pill and
    the time on the Timer row (section 16): each allowed?
26. Where do first and then and the chart live in schema version 2?
27. The step's brief says nothing leaves the device "unless the person chose
    cloud backup". The documents read for this area describe only an
    encrypted export. If a cloud backup exists, does it carry a child's
    profile, and is the parent told so in Family?
28. The store and regulatory review for an app with a child's surface is
    still waiting on a person; nothing here stands in for it.
