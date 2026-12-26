# Lantern in the app: Family, and the child's surface

Status: draft 3, 17 December 2026, accepted by delegation (ADR-048, ADR-049).
One area of the real phone app, drawn in Lantern with the Now capsule
(`design/lantern/SPEC.md`). Draft 3 applies the answers of 17 December 2026 in
`design/lantern/QUESTIONS.md`; each stands until the owner says otherwise, and
an answer the owner overturns takes its change here with it. The board is
`family.html` beside this file; every phone on it is rendered to
`shots/family-*.png`. Numbers in this document are the numbers on the board.
Section 15 lists what changed, and section 17 says which answer settled each
question.

Nothing here assumes how the phone apps are built. Sizes are in points on a
390 by 844 screen, as in the specification.

Where this area needed words that the first build does not have, they are
gathered in section 16. They were approved by delegation on 17 December 2026
(answer 78), to build on. Wording shown to a child is the first build's,
verbatim (answer 170). Wording printed for a clinician is the first build's
with lines taken out and no word added (answers 164 and 165). No evidence tier
is assigned or changed here: the tiers drawn are the documents' standing
proposals, each with the line that it is a proposal (answers 124 and 125).

**Built, 26 December 2026:** the parent's side is in the prototype
(`docs/decisions/ADR-061-family-in-the-prototype.md`), which says where it differs from
this drawing: the door is in Tools, notes are written on their own page, and a fold at
the foot of a page does the work of "⋯". The child's surface and the gate followed the same
day (`docs/decisions/ADR-063-the-screens-a-child-is-handed.md`).

**Changed, 26 December 2026 (ADR-064).** A child's page has the parent's four tools first and
handing over under them, and for a child of 12 to 17 it leads with what was noticed, routines and
the page for that age. First and then shows the pair, with its form folded under "Change it". A
note's Save stands before the two optional questions. A routine with steps has its own way to
the printed page. At its goal the star chart puts "Start again at zero" first. Three pages have
plainer names, in `docs/review/family-wording.md`. Nothing a child sees has changed, and no word
on the two printed pages.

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
effect and no field. It is named in one place only: a row in "About these
tools" opens the Library's entry that says why a child's medication is not
recorded (14a; answer 126). The screener is absent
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

## 3. The choices, as answered

Each of these was drawn twice in draft 2. The answers of 17 December 2026
chose one of each. The other was drawn and set aside; git history holds its
phone and its shot, and its number on the board is not used again.

### 3.1 Choosing a child (3)

**A page for each child (answer 114).** Family lists the children as rows. A
row opens that child's page (5), and every tool under it returns to a back
pill that reads the child's name. There is no "showing" child.

- Costs: one more tap to every tool (Me, Family, Sam, tool is four taps). A
  family with one child still passes through a list of one, so the path does
  not change the day a second child is added.
- Buys: no mode. A note cannot be written in the wrong child's log, because
  the page is the child. The back pill says whose page it is on every screen,
  which is Lantern's existing rule and needs nothing new. Five choices.

Guidance that belongs to no one child sits on the Family page, under a label.

One page with the child in a switch, the first build's shape, was drawn as
phone 4 and set aside: it held six things to tap and a mode.

### 3.2 The Now capsule

**In the parent's Family pages: yes (answer 70).** Family is a place under Me
like any other. The capsule is the one-tap way back to the running step, and
its absence is part of the signal that nothing is running, so a room where it
vanished would tell a parent their clock had stopped when it had not. A sheet
raised from a Family page carries the capsule on its top edge as a picture
(8, 12b, 19), unless the sheet rises above y 188 (11; section 4).

Family as a quiet room with no capsule was drawn as phone 7 and set aside.

**On the child's surface: no (answer 117).** The child's surface has no dock
line, no capsule, no capture, no drawer, no tabs and no Me. Three reasons: the
capsule is a way to the parent's task, and the child's surface has no way to
anything of the parent's; capture is text entry; and a running clock that is
somebody else's is noise at a difficult moment. A timer the child started is
carried on the Timer row of the four (25): its bar and its time (answer 167).

A capsule of the child's own at the foot of the child's screens was drawn as
phone 31 and set aside.

**Handing over pauses the parent's running task (answer 118).** Nothing burns
unseen while a child holds the phone. On return through the gate the parent's
capsule reads "Paused" (38), as SPEC 4 draws a paused capsule, and it stays
paused until the parent taps Resume. It does not resume by itself.

### 3.3 The child's surface: how the four are reached (24)

**Four rows, then one thing at a time (answer 116).** The handed-over screen
is the child's name, four rows 120 tall, and "Give it back" where Me sits in
the app. A row opens its screen whole. The back pill reads the child's name.

- Costs: two taps between any two tools.
- Buys: each screen holds one thing. The first and then board has nothing on
  it but the two words (32). No screen asks a young child to read small
  labels.

The roadmap's test still applies and is a check for a real phone: watch a
child use the four rows without help.

A bar of four at the foot was drawn as phone 26 and set aside: its labels
wrapped to two lines of small words under the timer.

### 3.4 Writing one observation down (11)

**The capture sheet's shape, then a row to a question (answer 115; 11, 12a,
12b).** From the add row a sheet rises with the keyboard up and the question
that matters first: "What happened?". When and where are two pills already set
(today, at home), as the first build set them. Save this one. Three choices as
answer 65 counts: the question with its when and where, answered in place, as
one; Save this one; and Close.

The saved entry has a page of its own (12a). Its title is its date. The five
questions are one list, in the first build's order and words; a row opens
that one question in a sheet (12b), where what is typed or chosen is kept.
Three choices on the page: the list, the capsule and capture. Two in a
sheet: the field or the options, and Close.

- Costs: the two optional questions are a second visit, so fewer entries will
  carry "beforehand" and "what helped". Changing an answer is two taps, not
  one.
- Buys: one thing at a time while it is fresh. An observation is written in
  the minute after something happened, often in a hallway.

The first build's form on one page was drawn as phone 12 and set aside.

### 3.5 What the observations sheet prints (P2)

This is wording for a clinician. **P2 (answer 164), with three further cuts
and the year (answer 165).** It is the first build's sheet with lines taken
out and no word added. Section 12 lists every line and part of a line removed,
with the reason for each.

The page in the app (13) draws P2 and shows no count of days.

`docs/04-family-space.md` says the log prints "the same record-quality footer
the adult report uses". That sentence is amended by a decision record before
the sheet is built; the record is not this document's to write and is still
owed (section 17).

The first build's sheet as it prints today was drawn as P1 and set aside.

## 4. The frame in this area

Parent's pages use the app's frame unchanged: back pill at 24, Me at 366,
⋯ beside Me where a page has secondary actions, page title 32/38, rows with
no dividers and no cards, the dock line with the capsule and capture, the
folded drawer, the tabs.

**No tab is lit (answer 72).** Family is under Me, and Me is the fifth place
and not a tab. On Me and on every page in this area all four tabs are drawn as
"others", none carries `aria-current`, and the Me pill shows as current: a
white fill with charcoal text at weight 700 (SPEC 9.10, 9.11). Tapping a tab
leaves Me for that place.

**"Back" one level under Me.** The Family page (2, 3) is one level under Me,
so its back pill reads "Back", spoken "Back to Me". Deeper pages keep naming
where they return to: "Family", the child's name, "What we have noticed".
Voice Control under Me is a check for a real phone.

**A row's second line is 15/20 (answer 76)** wherever it is a phrase or a
sentence, so a row with a title and one second line is 64 tall. A step's
minutes with their track are set at 15/20 too, as the first board has them.
Two things stay at 13/18 and are not second lines of that kind: the small
question over an answer on an entry's page (12a), which is a label, and the
date and place over an entry in the log (9).

**Where a page ends (answer 68).** A page longer than the screen ends at a
drawn edge at 602, 4 above the capsule: a hairline, and below it solid ground
down to the drawer, as the open drawer's list ends in SPEC 5.2 and 9.7 and as
the other areas' boards draw it. Nothing is faded and nothing shows round the
capsule. At rest a line is whole above the edge or it is not there: the stills
are drawn so that the edge falls between lines, and a row may show its title
and part of its second line. A page scrolled by hand stops where the finger
leaves it, cut clean at full strength. A printed sheet read on the phone (13,
17) goes under the same edge.

**Sheets (answer 71).** The page behind any sheet dims and cannot be used. The
header row is left as it is, since Me stays a working button above a sheet. A
sheet raised from a page carries the capsule on its top edge, 14 above it, as
a picture only (SPEC 4 and 9.9); it lies over the rows the page holds at that
height (8, 12b). On 19 the sheet's edge is at 238, so the capsule rides at 160
to 224, just under the page's title and not over it. **A sheet that rises
above y 188 carries no capsule.** "Write down what happened" (11) rises to 184
to clear the keyboard; a capsule on its edge would stand over the page's
title, which is one of the four things the capsule never covers. Nothing takes
its place: the clock keeps running, and what is running is back in view when
the sheet closes.

**A back pill gives way to Me.** A back pill takes the room Me and ⋯ leave in
the header row: 280 at 390 wide, 226 beside ⋯; 210 and 156 at 320. A name
longer than that is cut with an ellipsis, as the capsule's step is; its
spoken name stays whole (answer 130: no shorter name of its own). Me is 52
wide and ends at the right edge on every screen (12c). The longest name here,
"What we have noticed", is 206 wide, so it is cut only at 320 beside ⋯, and at
larger text.

**Dates on screen** are written one way: "Mon 23 Nov" in a list and on a
pill, "Wednesday 28 October" as a title, the order SPEC uses for Today's
date. The printed sheet's dates stay in the device's form and gain the year
(section 12).

The child's surface uses none of the app's frame. Its own frame is one row at
56 to 104: the child's name at the left on the four rows, or a back pill
reading the child's name on a tool's screen, and "Give it back" at the right.
Both are 48 tall. The side margins are 24 at every width. It is charcoal, as
every place is (answers 46 and 74). No lamp is drawn on it.

Choices are counted as SPEC 3 counts them, with the reading of answer 65: the
frame (tabs, Me, back, ⋯, the handle) is not counted; everything else that can
be tapped is, the capsule and capture included; a list counts once, and so do
rows under several headings; questions answered in place on one page count as
one choice, and so do the options of one question; a single control standing
among the questions, such as a button, counts by itself. On the child's
surface the back pill is the frame and "Give it back" is counted, because it
is the surface's one way out.

## 5. Screens: the parent's side

Each entry gives the parts from the top, the exact words, the count, and the
reading order where it differs from top to bottom.

### 1. Me, for position

Lantern's Me, unchanged: "If things are bad right now", "Settings",
"Medication", "Family", "About". Drawn only to show the door. The Family row
exists for everyone and reads the same whether a child has been added or not
(answer 69). No tab is lit and the Me pill is current. 3 choices.

### 2. Family, nobody added

- Back pill "Back", spoken "Back to Me". Title "Family".
- "Everything in this space belongs to one child, so there is nowhere to put
  anything yet." (first build, with its last sentence cut; see 16)
- "A nickname and an age band, and nothing else. Nothing about a child is
  asked for here that the tools do not need."
- Label "What do you call them?", field, hint "A nickname is fine. It is only
  used to label their tools."
- Label "How old are they?", a switch of two: "4 to 11", "12 to 17".
- White pill "Add".
- 4 choices: the two questions answered in place as one, Add, capsule,
  capture.
- States: Add is the ash pill until a name is typed.
- Long nicknames: the title of the child's page wraps to two lines and is
  never cut. In a back pill, on the "Hand to …" pill and in the child's
  header the nickname is cut with an ellipsis where it would push another
  control off its place; the spoken name is whole.

### 3. Family

- Back pill "Back".
- Label "Children". One row per child: the nickname, second line the age
  band. Add row "Add a child".
- Label "To read". Rows, each with the first build's second line at 15/20:
  "Before a form, or instead of one" / "What an assessment actually involves,
  and what to do at the ages no validated form covers."; "Talking to the
  school" / "What to ask for, in the words schools use for it, and the one
  classroom tool with a decent amount of evidence behind it."; "Saying what
  you noticed"; "About these tools" / "What each tool is for, what the
  evidence says, and what it will not do."
- 5 choices: the children, Add a child, the pages to read, capsule, capture.
- States: one child is a list of one. Many children scroll; nothing changes
  shape.

### 4. Not used

Family with the child in a switch. Drawn and set aside (3.1).

### 5. A child's page

- Back pill "Family". ⋯ beside Me. Title: the nickname.
- White pill "Hand to Sam" (first build: "Hand to {nickname}").
- Under it, in ash at 15/20: "Getting back out needs your code. Adnotia
  cannot lock the phone itself. Giving it back needs your passcode, typed."
  The last sentence is the one parent-read line of answer 119: Face ID or a
  fingerprint never opens the gate, even when the phone's own unlock is turned
  on for the app. The Passcode page says nothing about it and no word is added
  to the gate, which a child sees.
- On a line of its own, only while a task is running: "Your timer pauses while
  they have it." (answer 129). There is no confirm step at the moment of
  handing over.
- Four rows, each with a second line at 15/20 that says where the tool stands
  in the tool's own words: "What we have noticed" / "Dated, specific notes about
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

### 7. Not used

Family as a quiet room with no capsule. Drawn and set aside (3.2).

### 8. Remove

A stone sheet with the capsule on its top edge; the page behind dims.
"Remove Sam? Everything
recorded about them goes too — the observation log, the routines, the chart.
It cannot be undone from inside the app, only from a backup." (first build).
"Remove" is a quiet text button, as SPEC 9.5 has destructive actions, and is
never coloured. Close. 2 choices. The sheet is the confirm step, so there is
no second question and no Undo line.

### 9. What we have noticed

- Back pill "Sam". Title "What we have noticed".
- Add row "Write down what happened".
- Row "For the appointment" / "Dated examples, from home and from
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

### 11. Write one down

Described in 3.4. A sheet from 184 over the dimmed page. It rises above y 188,
so it carries no capsule (section 4). Sheet title "Write down what happened",
Close; label "What happened?"; field; "In your own words, the way you would
tell someone who was not there."; a when pill "Today" and a place pill;
charcoal pill "Save this one", which ends 6 above the keyboard. 3 choices: the
question with its when and where as one, Save this one, Close.

Capture stays the adult's own: it offers no "about Sam" (answer 127). Five
taps from Today to start writing an observation is accepted.

The place pill opens the first build's five places, in its order: "At home",
"At school", "Out and about", "With family or friends", "Somewhere else"
(drawn on 12b).

### 12. Not used

The first build's form on one page. Drawn and set aside (3.4).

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
its edge, over the dimmed page. "Where?" is drawn: the five places as option rows 52 tall, the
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
- The sheet drawn is P2 (3.5, section 12). It carries no count of days. Its
  body is in the system's sans and its headings in the serif, as the first
  build prints, and its mark keeps its colours (answers 159 and 160, which the
  report area settled for the same engine's sheet).

### 14a. About these tools

- Back pill "Family". Title "About these tools". Under it the row's own
  second line from 3: "What each tool is for, what the evidence says, and what
  it will not do."
- One row for each Family entry, by the first build's name, with the first
  build's summary as its second line: "What we have noticed" / "A dated note
  of specific things, from home and from school, to take to an appointment.";
  "Routines and the chart" / "Set up what happens in a morning, what comes
  first and next, and a star chart you run yourself."; "For your child" / "The
  screen you hand over: a timer, today's list, first and then, and their
  stars."
- Label "What is not here", the Library's own heading. One row, "A record of a
  child's medication", which opens the Library's entry of that name
  (answer 126). The title is the Library area's and is proposed there; this
  row repeats it and adds no word. It is the only place Family points at the
  absence: there is no row for it on a child's page and nothing on the child's
  surface.
- 3 choices: the list, capsule, capture.

### 14. About these tools: one entry

A Library entry reached inside Family. Drawn: "Routines and the chart", the
first build's entry for routines, first and then, the star chart and praise.

**The tier it prints (answers 124 and 125).** This is provisional, to build
on. A second reader alone settles a tier, and nothing here assigns one. The
entry follows the documents, not the first build's manifest, which says
Established for the whole entry: `docs/04-family-space.md` and ADR-044
decision 6 carry the standing proposals, and `docs/02-evidence-rubric.md`
says the default on a credible challenge is to lower the tier until it is
resolved. So the entry opens with three parts, each a label in ash over its
sentence in white, with the proposal line directly under each:

| Label, from `04-family-space.md`'s table | Sentence |
|---|---|
| "Visual schedule, first / then board, visual timer and reward chart, as aids on their own" | The rubric's Plausible wording: "Plausible. This tool comes from techniques used in evidence-based treatment, but this specific tool has not itself been tested in trials. Some people find it useful." |
| "Sleep routine" | The rubric's Promising wording for the Family space: "Promising. There is trial evidence for this in children with ADHD and their parents, but the studies are small or have methodological weaknesses. Treat it as worth trying, not as proven." |
| "Routines, clear instructions, praise and rewards, as parent-training techniques" | "Established for parenting and conduct outcomes. Blinded effects on core symptoms are small.", from the table's "A for parenting and conduct outcomes; honest that blinded effects on core symptoms are small" |

Under the first stands the notice in full, with "tool" for "module" and
nothing else changed (answer 104): "Every tier here is a proposal. The rubric
requires that a tier is assigned by someone other than the person who wrote
the tool, and that has not happened yet." Under the second and the third
stands its first sentence, "Every tier here is a proposal."

Then the first build's "What it is" and "What the evidence says", what it
will not do and references, unchanged. 2 choices.

This entry goes first in the second reader's packet, with the old Established
and the proposed tiers side by side. That packet is `docs/review/claims.md`,
which is not this area's file.

No tier appears on the child's surface.

### 15. A child's routines

- The first build's lead: "A short list for a part of the day, in order.
  Three or four steps is usually better than eight — the point is that it is
  the same every time, not that it is complete."
- The tier as text of its own at 15/20, directly under the lead and before
  anything can be started (answers 103 and 124): the rubric's Plausible
  wording, its first word at weight 650 in white, and under it "Every tier
  here is a proposal." It is the proposed tier for the aids on their own
  (14), and is provisional in the same way.
- Rows: the routine's name, second line "3 steps · 7:30" or "3 steps · after
  tea". Add row "New routine".
- Row "Print the schedule" / "On paper, for the fridge or the bedroom door."
- 5 choices.

### 16. One routine

Title, context "Sam · 3 steps", a when pill that holds a time or the parent's
own words ("After tea"), label "Steps", the steps with minutes in Lantern's
duration mark, add row "Add a step". There is no Start: in the first version
a child's routine is a list to look at, on the phone and on paper, and nobody
ticks it in the app, parent or child (answer 120). The open question in
`04-family-space.md` stays open for a later decision record. 5 choices. The when and the minutes are the parent's, on the parent's page.
Neither is shown to the child (30, P3).

The sleep routine is this page (answer 124). A bedtime routine is a routine
named "Bedtime"; there is no builder of its own, because the technique is the
routine. `04-family-space.md` pairs the routine with "the child sleep
observations in the log". There is no sleep mark in the first version: an
observation cannot be marked as being about sleep, and a parent writes "at
bedtime" in their own words. A mark would be a new field that invites tallying
the log. The sleep routine's proposed tier is stated in the entry (14).

### 17. Print the schedule

White pill "Print or save as PDF" and the sheet (P3). Kept, as drawn
(answer 169). 3 choices.

### 18 and 19. First and then

- 18: the first build's lead ("The simplest one, and often the only one
  needed in a difficult moment. Set it here and it shows on the handed-over
  screen."), the pair drawn as the child will see it, "Showing: first Shoes,
  then Tablet.", text button "Clear it". 4 choices.
- 19: a sheet over the dimmed page with the capsule on its edge, two fields
  labelled "First" and "Then" and a charcoal pill "Set it". 3 choices: the two
  fields answered in place as one, Set it, Close.
- Words only: no pictures in the first version (answer 128).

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
- No Undo line follows "Give a star" (answer 123): Lantern's six-second Undo
  would be a control that removes a star. This is the one exception to Undo. A
  star given by a slip costs nothing, and "Start again at zero" exists and
  asks first.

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

### 38, 39, 41. States of the child's page

- 38: after the code. The capsule reads "Paused" and stays so until the parent
  taps Resume. The timer's line is not shown, since nothing is running.
- 39: 320 wide. The compact frame. The sentence under the pill takes four
  lines and the timer's line one. The first tool's name and the first line
  under it are above the edge; the other three rows are reached by scrolling.
  The capsule's step is cut with an ellipsis, "Write the qu…", and stays one
  line (answer 77). No text shrinks.
- 41: larger text, about 135%. The page is longer and scrolls. Two of the
  four rows are above the edge, their second lines at 20/26.
- 37 is not used: the child's page on white places was drawn and set aside
  when the places were answered charcoal with no switch (answer 46).

## 6. Screens: the child's surface

Every word here is the first build's and carries over exactly as it is
(answer 170): "Timer", "What is happening", "First and then", "Your stars",
the timer's words, the empty lines and "Give it back". Nothing is shown that
the first build did not show a child, with the three exceptions listed in
section 16, each allowed (answers 166, 167 and 168). Text is 16 px or more,
every target is 48 or more, there is no text entry, no link, no settings and
no way out but the parent's passcode. There are no pictures in the first
version (answer 128), no tier, and no capsule.

### 24. The four rows

The child's nickname at 28/34. "Give it back". Four rows 120 tall, 26/32:
"Timer", "What is happening", "First and then", "Your stars". 2 choices as
SPEC 3 counts, the list and Give it back; 5 if each row is counted. Reading
order: the name, the four rows, then Give it back, so the way out is last.

### 25. The four rows, a timer running

The Timer row carries a bar and "3:48" in terracotta (answer 167). It is the
same time the timer's own face shows, with no word and no sound, and it tells
the child which row is running. Under Reduce Motion the bar changes in steps,
as on the timer itself. 2 choices.

### 26. Not used

The four as a bar at the foot. Drawn and set aside (3.3).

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
- **It counts, and that is inside "nothing moves by itself" (answer 122).**
  The child pressed Start, and it stops by itself only by reaching zero. A
  clock somebody started is content, not decoration.
- **Under Reduce Motion** the numbers still change each second, the bar moves
  in plain steps with no easing or flourish, and "Time is up." appears with no
  flash and no sound.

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

Every routine the parent built, in the parent's order (answer 121): its name,
and its steps in order on a plain rail with a dot at each. There is no chooser
and nothing is picked by the time of day. That is what the first build showed
a child. The dots only hold the list together (answer 168). A child sees no
step numbers, no minutes and no time of day, and nothing is ticked (answer
120). View only. Empty: "Nothing on the list." 1 choice: Give it back. The
page scrolls.

### 32, 33, 42. First and then

"First" in ash, the first word in white at 64; a hairline; "Then" in ash, the
second word in ash at 64. Empty: the title "First and then" and "Nothing
set." Long words and larger text step down to 44 and wrap; they are never
cut. Words only, no pictures (answer 128). 1 choice.

### 34. Your stars

The stars the parent has given, in white, and "2 of 5 so far." when a goal is
set. Only earned stars are drawn: no empty places. Empty: "No stars yet."
Nothing can be pressed but Give it back. 1 choice.

### 35, 36, 36a. Give it back

"Enter your code to give the phone back." A field (accessible name "Parent
code"), "Continue", and the phone's own number pad. A wrong code: "That code
did not match. Try again." in the same place, in white. Nothing turns red,
shakes, counts tries or locks for a time. New: a back pill reading the
child's name, so a child who taps Give it back is not left at a locked door
(answer 166). 2 choices.

The code is the app's passcode, as in the first build; there is no second
code (answer 119). The gate takes the typed passcode only. Face ID or a
fingerprint never opens it, even when the phone's own unlock is turned on for
the app, because a child can hold the phone up to a parent's face. No word on
the gate says so; the parent reads it on the child's page (5).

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

- **P2** The observations sheet: the first build's sheet with lines taken out
  and the year added to its dates (3.5, section 12). Its body is in the
  system's sans, its headings in the serif, and its mark in its own colours.
- **P3** The schedule: the nickname, each routine's name and its steps, set
  large. It carries only what the parent wrote, only what the first build
  showed a child, and no word of the app's. No minutes, no time, no ring to
  tick, no mark, no date and no footer. Instrument Sans, black on white: it is
  not a clinician's page and keeps Lantern's face (answer 159).
- P1, the observations sheet as the first build prints it today, was drawn
  and set aside (3.5).

**The printed schedule is kept (answer 169),** as drawn, with no ring to tick:
a printed ring is a tick that prejudges answer 120, and a family that wants
ticks can draw them. It rests on `09-product-brief.md` ("A printed schedule is
a first-class output"; "routines print"). Two older documents say otherwise:
`04-family-space.md` exclusion 7 lets a child's data leave only by "printing a
form or the observation log", and `07-design-system.md` says only the three
reports print. A decision record amends both before the schedule is built. It
is not this area's file and is still owed (section 17).

## 8. Taps

From Today.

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

Five taps to start writing an observation is the long one, and it is accepted
(answer 127): capture stays the adult's own and offers no "about Sam", because
one wrong tap would file a note about a child among the adult's tasks or the
reverse.

## 9. Components

Existing Lantern components, unchanged: header pills, page title, context
line, rows with a second line, add row, when pill, white, ash and charcoal
pills, text button, switch, stone sheet with Close, fields, the keyboard, the
capsule, its paused form and its picture on a sheet's edge, the dimmed page
behind a sheet, the Me pill's current form, capture disc, drawer, tabs, the
bar and its running, paused and used-up forms, the duration mark, the drawn
edge a page ends at.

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
- **The tier as text**: the rubric's sentence at 15/20 in ash with its first
  word at weight 650 in white, and the proposal line 4 under it (15). On an
  entry (14) each tier is a label in ash over its sentence in white at 17/22
  and weight 600.

## 10. Measured

Measured in the browser on every phone and paper, after the redraw of 17
December 2026 (the scripts are kept outside the repository). Each render is
one phone at 1x, 422 by 876 (352 by 600 at 320 wide).

- No text under 12 px on a parent's page; the smallest is the tab labels at
  12. None under 16 px on the child's surface.
- No target under 44 on a parent's page; none under 48 on the child's
  surface.
- Every text and background pair is 4.5:1 or better. The lowest is 4.72,
  terracotta on the lifted capsule fill, as SPEC states: "Now" on the
  parent's pages. On the child's surface the lowest is 5.46, the terracotta
  time on the Timer row. A dimmed page behind a sheet cannot be used and is
  not measured.
- No line of text is cut by an edge on any still.
- No text runs outside a screen, at 390 or on the phones drawn at 320. Two
  things are cut on purpose, both with an ellipsis: the capsule's step at 320
  ("Write the qu…") and the back pill on 12c.
- Choices, by the reading of answer 65: no screen has more than five. The
  counts that changed with that reading are 2 (four), 11 (three) and 19
  (three).
- The font loads from `src/bench/fonts`; the board makes no network request.

Not measured: the phones not drawn at 320 were not forced to 320. The rules in
section 4 are what is meant to hold there.

## 11. What nothing here does

No red. No count of days without an entry on any screen or on the sheet
(answer 164). No streak, no "so far this week", no reminder.
Nothing is computed from the log: no pattern, no most common place, no
tally. Nothing reads the log to suggest advice. The app never awards,
removes or prompts a star. The app sends nothing about a child anywhere. What
is recorded about a child leaves by the parent's own hand: a sheet they have
read, printed or copied, or a backup they save, which holds every child's
profile (answer 66). What the phone does with the app's files is the phone's,
and the app claims nothing about it (ADR-055).

## 12. The first build's observations sheet, and what P2 takes out

Running the first build's report engine on six entries prints the lines
below. P2 removes what is listed and adds no word (answers 164 and 165).

| The first build prints | P2 | Why |
|---|---|---|
| "Wednesday, October 28 to Monday, November 23 · 6 of 27 days logged (22%)" | "Wednesday, October 28, 2026 to Monday, November 23, 2026" | A log of things noticed is not a daily record; the figure counts days on which a parent wrote nothing about a child. The dates stay in the device's form and gain the year |
| "Note: 21 days in this range have no entry, so the figures below rest on a partial record." | removed | The same count |
| "About this record" and "These entries pre-date this version of the log, so their timing was not recorded." | both removed | Not true of observations: the footer reads the adult's daily record, and an observation carries no time of writing |
| "Kept in Adnotia, a self-managed daily log on the patient's phone, unverified. Ratings are self-reported and recalled at the end of each day. This section is shown to the patient too." | removed | The adult report's legend. There is no patient, no rating and no end-of-day recall here |
| "Generated Tuesday, November 24 from a self-kept daily log." | "Generated Tuesday, November 24, 2026 from a self-kept log." | "daily" is not what this is; the year is added |
| "6 entries across 4 weeks, from at home, at school, out and about and with family or friends." | "6 entries across 4 weeks: at home, at school, out and about and with family or friends." | It read "from at home". "from" is taken out and the comma before it becomes a colon |
| "Written by a parent at the time or shortly after. Nothing here is scored or rated, and the entries are chosen by the parent rather than prompted by the app." | "Nothing here is scored or rated, and the entries are chosen by the parent rather than prompted by the app." | An entry can be dated a month back, so the first sentence can be untrue |

Left as they are: the dates of the entries ("Nov 9"), in the device's form;
and the child's nickname, which stays off the sheet. A clinic needs a real
name, which the app does not hold, and a parent writes it by hand.

Two things follow the report area's answers for the same engine's sheet, and
change no word: the body is in the system's sans with the headings in the
serif (answer 159), and the letterhead's mark prints in its own colours
(answer 160). Draft 2 drew the body in the serif and the mark in grey.

The colon in the sixth row is the one mark on the sheet that the first build
did not print. Answer 165 gives the line with it.

Before the sheet is built, a decision record amends the sentence in
`04-family-space.md` that says the log prints the adult report's footer.

Not re-run for this draft: the lines are the engine's output as captured for
draft 1. The body text of the guidance pages (22, 23) and the Library entry
(14) was taken from the first build's files and has not been compared line by
line a second time.

Also found, outside the sheet: the first build's gate has no way back for a
child who taps "Give it back" (mended by the back pill, answer 166); and the
`family-routines` manifest says tier A while ADR-044 proposes C for the aids
on their own and B for the sleep routine (answer 125; section 5, phone 14).

## 13. Reading order for a screen reader

Parent's pages follow the app: back pill, Me, ⋯, the title, the page from the
top, then the capsule, capture, the handle and the tabs. The Me pill is
announced as current and no tab is. The back pill on Family is spoken "Back to
Me". A sheet takes the order while it is up and the page behind is hidden from
the reader. The
capsule on a sheet's edge is a picture and is not in the order.

- The child's page (5): the pill is announced with its sentence as its
  description, so "Hand to Sam" is never heard without what it does.
- The log (9): each entry is one row, read as date, place, what happened,
  beforehand, what helped.
- An entry's page (12a): each row is its question, then its answer or hint.
- A back pill cut with an ellipsis is spoken whole.
- The sheet preview (13, 17) is read as a document, after the buttons.
- A tier (14, 15) is read as its sentence, then "Every tier here is a
  proposal."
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
  older" and the other two Family entries ("What we have noticed", "For your
  child"): same shape as 21, 23 and 14.
- The text questions' sheets from 12a, the date picker, and removing an
  entry.
- The range sheet on 13 and the copied text.
- The gate and the other child's screens at larger text, and every phone but
  five at 320: the rules are in sections 4 and 6.
- The crisis page for parents: it belongs to the Library area. The parent's
  groups show there once a child has been added (answer 111).
- The Library's entry on why a child's medication is not recorded: the Library
  area's page. Family only links to it (14a).
- No sleep mark in the first version: an observation is not markable as being
  about sleep (answer 124).
- The first and then and star chart pages do not yet carry a tier line of
  their own; the list of changes for this round names the Routines page only.
- The child's surface in landscape, on a tablet, with the phone's own guided
  access, and what the phone's lock screen shows.
- Setting a passcode: Settings' area.
- Pictures for first and then, and for the four rows: not in the first
  version (answer 128).
- Where first and then and the chart live in the stored record: inside the
  child's profile, always. For now they stay where the first build keeps them,
  in the child's family-routines slice; if the decision record for question
  151 moves the document to version 3, they go beside the child's routines in
  the same profile (answer 131).

## 15. What changed

### Draft 3, from the answers of 17 December 2026

| Answer | What was done |
|---|---|
| 114, 115, 116, 117 | One direction for each: a page for each child, the sheet for an observation, four rows for the child, no capsule for the child. Phones 4, 12, 26 and 31 removed with their shots |
| 70 | The capsule shows on the parent's Family pages. Phone 7, the quiet room, removed with its shot |
| 46, 74 | Charcoal with no switch. Phone 37, the child's page on white, removed with its shot |
| 164, 165 | P2 is the sheet, with "daily", "from" and one sentence taken out and the year added. Redrawn on paper and on 13. P1 removed with its shot |
| 159, 160 | The sheet's body in the system's sans and its mark in colour, as the report area's sheet |
| 129 | Under "Hand to Sam" the second sentence is "Your timer pauses while they have it."; 5, 8, 39 and 41 redrawn |
| 119 | "Giving it back needs your passcode, typed." under "Hand to Sam"; the gate takes the typed passcode only |
| 118 | The pause on handing over is settled, and does not resume by itself |
| 122, 167 | The Reduce Motion sentences for the timer and its row |
| 124, 125 | Routines carries its tier sentence and the proposal line (15). The entry behind "About these tools" prints the documents' proposed tiers, each with the line (14). Both provisional; no tier is assigned |
| 126 | "About these tools" is drawn (14a) with one row to the Library's entry on a child's medication |
| 76 | Second lines at 15/20, rows 64 tall; every parent's phone re-rendered and its edge set between lines again |
| 72 | No tab lit; the Me pill current; "Back" on the Family page (2, 3) |
| 71 | The page dims behind a sheet (8, 11, 12b, 19). The sheet on 11 rises above 188 and lost its capsule |
| 65 | Counts by the new reading: 2 is four, 11 is three, 19 is three |
| 120, 121, 123, 127, 128, 130, 131, 166, 168, 169, 170 | Marked settled where each is described; nothing redrawn |

The board is regrouped in rows of four. Each render is one phone at 1x.

### Draft 2, after review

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

## 16. New wording

Every word below is new: the first build does not have it. It was approved by
delegation on 17 December 2026 (answer 78), to build on, and stands until the
owner says otherwise.

**Printed for a clinician: no new words.** P2 only removes lines and parts of
lines from the first build's sheet and adds the year to two dates (section
12).

**Shown to a child: no new words.** Three things on the child's surface are
new and are not words of the app's. Each is allowed:

| New on the child's surface | Where | Answer |
|---|---|---|
| The back pill reads the child's own nickname | every tool's screen, and the gate (27 to 36a) | 166 |
| The Timer row shows a bar and the time left, "3:48" | the four rows, while the child's timer runs (25) | 167 |
| A dot on a rail beside each step | What is happening (30) | 168 |

Everything else on the child's surface is verbatim from
`src/modules/child-tools/strings.ts`, `src/kernel/family/childSurface.ts`,
`src/kernel/ui/timer.ts` and the gate in `src/kernel/ui/family.ts`
(answer 170). Not shown, though the app holds them: a step's minutes, a
routine's time, and step numbers.

**Printed for a child (the schedule, P3): no words of the app's.** The
nickname, the routines' names and the steps are the parent's.

**Read by the parent:**

| Words | Where |
|---|---|
| "Add a child" | add row on Family (3) |
| "To read" | label on Family (3) |
| "About these tools" | row on Family (3), title of 14a and back pill on 14 |
| "Getting back out needs your code. Adnotia cannot lock the phone itself." | under Hand to Sam (5) |
| "Giving it back needs your passcode, typed." | under Hand to Sam, after the sentence above (5); answer 119 |
| "Your timer pauses while they have it." | under Hand to Sam when a task runs (5); answer 129. It replaces draft 2's "Handing over pauses the timer on Write the school email. It keeps its place at step 2." |
| "For the appointment" | row on the log (9) and title of 13 |
| "Print the schedule" | row on Routines (15) and title of 17 |
| "On paper, for the fridge or the bedroom door." | second line of that row (15) |
| "3 steps · 7:30", "3 steps · after tea", "Sam · 3 steps" | routine rows and context (15, 16); the word "steps" is Lantern's |
| "Before a form" | back pill on 23, shortened from the page's title |
| "Everything in this space belongs to one child, so there is nowhere to put anything yet." | 2; the first build's text with "Children is in the bar at the top." cut, since there is no bar. It still says "space", though there are no spaces now; answer 78 takes that word out of two other sentences and does not name this one, so it is left and listed in section 17 |
| "Mon 23 Nov", "Wednesday 28 October" | the form of dates in the log, on pills and as an entry's title (9, 11, 12a) |
| The first build's hint standing as an unanswered row's second line | 12a; the words are the first build's, the use is new |
| The three labels over the tiers: "Visual schedule, first / then board, visual timer and reward chart, as aids on their own", "Sleep routine", "Routines, clear instructions, praise and rewards, as parent-training techniques" | the entry (14); each is a row label from `04-family-space.md`'s table, shown to a parent for the first time |
| "Established for parenting and conduct outcomes. Blinded effects on core symptoms are small." | the entry (14); from `04-family-space.md`'s "A for parenting and conduct outcomes; honest that blinded effects on core symptoms are small". Provisional, for the second reader (answer 125) |
| "Every tier here is a proposal." standing alone | under the tier on Routines (15) and under the second and third tiers of the entry (14); the first sentence of the first build's notice |
| "… the person who wrote the tool …" | the notice in full on the entry (14); "module" became "tool" and nothing else changed (answer 104) |
| "What is not here" and "A record of a child's medication" | label and row on 14a; both are the Library area's words, repeated |

Reused from Lantern or the other areas without change: "Print or save as
PDF", "Copy as text", "the last 30 days", "Close", "New routine", "Add a
step", "Steps", "Paused", "Now", "Back". The rubric's Plausible and Promising
sentences are `docs/02-evidence-rubric.md`'s own.

## 17. The questions, as answered

Draft 2 ended with 28 questions for the owner. Each was answered by
delegation on 17 December 2026; the numbers are the questions in
`design/lantern/QUESTIONS.md`. Each stands until the owner says otherwise.

| Draft 2's question | Answer | Settled as |
|---|---|---|
| 1. Choosing a child | 114 | A page for each child |
| 2. Writing an observation | 115, 65 | The sheet, then a row to a question |
| 3. The capsule on the parent's Family pages | 70 | It shows |
| 4. A capsule for the child | 117 | None; the timer on its own row |
| 5. Handing over pauses the parent's task | 118 | Yes, and nothing resumes by itself |
| 6. The code that gives it back | 119 | The app's passcode, typed; never Face ID or a fingerprint |
| 7. The child's surface | 116 | Four rows |
| 8. The observations sheet and its lines | 164, 165 | P2, three further cuts, the year; no nickname |
| 9. Running a child's routine | 120 | Not in the first version; nothing is ticked |
| 10. What a child sees of a routine | 168 | Its name, its steps and the dots; no numbers, minutes or times |
| 11. Which routines a child sees | 121 | All of them, in the parent's order |
| 12. The child's timer counts seconds | 122 | Inside the rule; Reduce Motion as in section 6 |
| 13. Undo after "Give a star" | 123 | None |
| 14. The sleep routine | 124 | A routine named Bedtime; no sleep mark in the first version |
| 15. Which tier the Family entry prints | 125 | Provisional: the documents' proposals. Needs a second reader |
| 16. Why a child's medication is absent | 126 | An entry in the Library; "About these tools" links to it |
| 17. The parent's crisis lines | 111 | On the crisis page once a child has been added |
| 18. The Family row in Me | 69 | For everyone, reading the same on and off |
| 19. An observation from capture | 127 | No |
| 20. The child's surface always charcoal | 74 | Yes, as every place is |
| 21. Pictures | 128 | Not in the first version |
| 22. The printed schedule | 169 | Kept, with no ring |
| 23. Under "Hand to Sam" at 320 | 129 | One short line for the timer |
| 24. A long back pill | 130 | Cut with an ellipsis |
| 25. The dots, the nickname and the time | 166, 167, 168 | Each allowed |
| 26. First and then and the chart in the stored record | 131 | Inside the child's profile |
| 27. Cloud backup | 66 | None in the app; a saved backup holds every child's profile, and the Backups page says so |
| 28. The store and regulatory review | none | Still waiting on a person |

**Still owed, and not this area's to do:**

- A second reader for the tiers the entry (14) and Routines (15) print. Until
  then both are provisional and say so on the screen.
- A clinician's reading of the guidance pages and of the Library's words on a
  child's medication.
- A decision record amending `04-family-space.md`: exclusion 7, so the parent
  may also print the schedule; the sentence that the log prints the adult
  report's footer; and a dated note that the sleep routine pairs with sleep
  observations by the parent's own words. With it, the print rule in
  `07-design-system.md`.
- The phone check of answer 116: a child uses the four rows without help. And
  Voice Control under Me (answer 72).

**Found in this round and left for the owner:**

- At 320 wide the tools still do not all start above the edge (39). Answer 129
  shortened the timer's line, and answer 119 added a sentence to the same
  place. Together they take five lines, as before; the first tool's name is
  now above the edge and the other three are below it.
- "Everything in this space belongs to one child…" (2) still says "space".
  Answer 78 takes the word out of two sentences in other areas and does not
  name this one. Changing it would be new wording.
- Answer 103 puts the tier on every tool's first page. This round's list names
  the Routines page only, so the log (9), first and then (18) and the star
  chart (20) carry no tier line yet.
- `design/lantern/app/index.html` and `QUESTIONS.md` still name the shots of
  the phones removed here (4, 7, 12, 26, 31, 37 and P1).
