# Lantern: the Library and its evidence

Status: draft 3 · 17 December 2026 · Extends `design/lantern/SPEC.md` (draft 7). Proposed, like ADR-047 itself.

Draft 3 applies the answers of 17 December 2026, which the owner delegated (ADR-049). Each change names its answer by its number in `design/lantern/QUESTIONS.md`. An answer the owner overturns takes its change with it.

The board is `library.html`, and its renders are `shots/library-*.png`, one pixel to a point. Units are points on a 390 × 844 screen, as in SPEC. Nothing here assumes how the phone apps are built.

This area covers the Library tab, "How we know" and the pages under it, a tool's evidence entry, the tier sentence where a person decides to use a tool, the exclusion entries, the parent guidance pages, About, and "If things are bad right now".

## 1. What is settled elsewhere and only followed here

- **The frame, tokens, type and components** are SPEC's. The board uses `board.html`'s stylesheet unchanged and adds to it.
- **The words** of every entry, exclusion, guidance page, crisis line and tier are the first build's. The board reads them out of `src/` at build time, so none is retyped. Where an answer changed a first-build sentence, the board makes that one change on the way through and `src/` is untouched. New and changed wording is listed in section 12.
- **No tier is assigned or changed here.** Each tier drawn is the one in `src/`. Every one is still a proposal awaiting a second reader, and the pages say so.
- **Medication and Family stay behind their doors.** Their entries and the parent guidance are reached from inside them and are not in the Library tab. No page drawn in the open Library names the Medication tool (answer 106). One entry not drawn still does: the one behind "About this tool" on Preparing for an assessment, whose two sentences are in section 12 with a proposed rewording. One entry under "What is not here" says why a child's medication is not recorded (answer 126); it names no tool.
- **Reading pages are charcoal,** like every other place, and have no setting of their own (answers 46 and 74). Phone 11 keeps the white look as the alternative not taken, the one picture answer 74 names.
- **Nothing here is shown to a child or printed for a clinician.**

## 2. The map

**Changed, 23 December 2026.** The Library is two tabs. Tools holds every tool, Medication by name among them, which answer 106 had kept off it. Learn holds what the table below calls How we know, and each tool's entry as well. The pages themselves are as drawn. See `docs/decisions/ADR-058-help-first-and-tasks-one-tool-among-many.md`.

| Page | Reached from | Taps from anywhere |
|---|---|---|
| Library | The Library tab | 1 |
| How we know | Library, sixth row | 2 |
| What the words mean | How we know | 3 |
| What is not here | How we know | 3 |
| An exclusion | What is not here | 4 |
| Is a formal assessment worth seeking? | How we know | 3 |
| A tool's first page | Library | 2 |
| A tool's entry ("About this tool") | The tool's first page | 3 |
| Preparing for an assessment | Library, fifth row; the row at the end of the assessment page | 2 |
| If things are bad right now | Me, first row; the help pill on the lock and on first run (`first-run-lock-backup.md`) | 2; 1 from the lock and first run |
| About | Me, last row | 2 |
| Parent guidance list | Family's own page (the Family area's) | 3 or more |
| A guidance page | The guidance list | one more |

**The crisis page is two taps from every screen with a frame.** Me is at 58–102 on every screen, Focus included, and stays live above the capture sheet (SPEC 9.10). Two places are further away, and both are by rule:

- under a modal sheet other than capture, the sheet is closed first, so three taps;
- the child's surface has no Me, no links and no way out but the parent's code. The parent's lines are never there.

**Before unlocking, and on first run,** the page is one tap from the help pill and is drawn without the frame (section 6, phones 32 and 33). Nothing of the person's is on it or reachable from it.

Every page below is pushed from a place. It has a back pill, Me, and a page title at 32/38 (SPEC 9.10).

- **Under the Library** the back pill names where it returns to, and the Library tab stays current.
- **Under Me no tab is current** (answer 72). The Me pill shows as current instead: a white fill with charcoal text at weight 700, carrying `aria-current`. Tapping a tab leaves Me for that place.
- **One level under Me the back pill reads "Back",** spoken "Back to Me": the crisis page and About. A pill reading "Me" beside the Me pill gave Voice Control two controls with one name. Deeper pages keep naming where they return to: "Family", "Before a form".

## 3. One new component: the reading page

Every long page in this area is the same page. That is the main design decision, and there is no second direction for it: entries, exclusions, guidance, the assessment page, the crisis page and About differ only in their words.

**Parts, top to bottom.** The app is charcoal; the "On white" column describes only the alternative not taken, as phone 11 draws it.

| Part | Type | On charcoal | On white |
|---|---|---|---|
| Page title | 32/38 at 700, balanced over its lines | white | charcoal |
| Context line (entries only): the tool's name | meta 15/20 at 650, 6 under the title | ash | muted |
| Tier sentence (entries, guidance) | reading role; its opening word at 650 | white | charcoal |
| Notes: the proposal notice, the unchecked line, review dates | meta 15/20 at 500, 12 above | ash | muted |
| Part heading | Heading 22/28 at 700, 32 above and 8 below | white | charcoal |
| Text | **reading role: 17/26 at 450**, 12 between paragraphs | white | charcoal |
| A list item | reading role, 20 in from the edge behind a 6 pt dot, 12 between items | white, ash dot | charcoal, muted dot |
| A reference | 15/22 at 500, 12 between; its identifier in the note colour | white, ash | charcoal, muted |
| Rule | one hairline, 32 above and 20 below, before the closing notes | hair-dark | hair-light |
| A link out | secondary pill, 56 tall, sized to its words | ash-20, white | tint-white, charcoal |

**Measure.** The column is SPEC's, x 24 to 366, so 342 wide. Measured line by line in the render, with each paragraph's last line left out, the reading role holds about 42 characters a line at 390 wide, with lines from 33 to 48; about 32 at 320 wide, from 22 to 40; and about 30 at 135% text, from 22 to 36. The text is set ragged, so short lines come before long words. That is inside the usual range for a phone, so the column is not narrowed and no second margin is introduced.

**Line height.** 26 on 17, a ratio of 1.53. SPEC's roles stop at 1.33 because they are labels. Prose of six to twelve lines a paragraph needs more.

**The reading role is provisional** (answer 75): 17/26 at weight 450, white on charcoal only, and never ash, which turns the whole page into a footnote. SPEC 8 now lists it. The pair measures 15.3:1, and `docs/07-design-system.md` held long text near 13:1 because of pattern glare. So it waits on a phone: read a Library entry for two minutes in a dark room, and if the white lines shimmer or glare, the reading ink drops to about 13:1 on reading pages only.

**Length.** The Sleep entry is 1,648 pt, about three and a third screens of the 498 pt that show between the header row and the edge. The longest page drawn is the crisis page with the parent's lines, at 3,021. The page scrolls; nothing is paged, folded or truncated.

**The foot of a reading page: a drawn edge, never a fade** (answer 68, SPEC 7).

- **Every place and pushed page in this area ends on the drawn edge at y 602,** 4 above the capsule and capture. It is a 1 pt hairline of hair-dark across the screen, with solid charcoal below it down to the drawer. Nothing is behind the capsule, behind the disc, or in the gaps around them, and no text rests in a fade.
- **Drafts 1 and 2 ended a page in a fade** from 582 to 606. Text resting in it measured as low as 1.2:1. Draft 2 also drew SPEC 7's older alternative, a column that kept capture's lane clear (phone 34). Both are set aside; git history holds them.
- **A page does not settle between lines.** It stops where the finger leaves it, and a line part-way under the edge is cut clean at full strength (phones 9 and 19). This holds for a dial row on the crisis page as well (phone 32).
- **Once a page has moved,** the same hairline sits under the header row at 104, so what has scrolled up goes under an edge there too.
- **A page ends with 40 pt of padding,** so its last line always clears the edge (phones 10, 20, 23 and 27).
- **The Library place** (phones 1 and 2) ends on the same edge. Its six rows end at 506, so the whole list shows and the edge is only its hairline.
- **With no capsule the edge does not move.** On the crisis page the slot beside capture stays empty.

**What is on it.** No cards, no dividers between parts, no icons, no colour beyond the tokens above. Nothing is collapsed. Nothing is italic: the first build set a journal's name in italics, and SPEC has none, so a reference is one upright sentence.

**References are text, not links.** A reference can be selected and copied. It cannot be tapped. So a reference list adds no choice, and reading the evidence never leaves the app.

**Same as Lantern:** the frame, title, back pill, meta, Heading, pills, rows, the reading role (SPEC 8) and the drawn edge (SPEC 7). The reading role is shared with `first-run-lock-backup.md`. **New:** the list item, the reference, the rule, and the dial row in section 6.

**States that apply to every reading page:**

| State | What happens |
|---|---|
| Nothing running | The capsule is absent and capture stands alone. The page still stops at 602. Phones 21 to 24 show this frame |
| White places | Not taken (answers 46 and 74). Phone 11 is kept as the record: ground and text colours change; sizes and measure do not |
| 320 wide | Phone 28. Same sizes. More lines |
| Larger text | Phone 30 at about 135%, which is the largest size before the accessibility sizes. The page: text 23/34, headings 30/36, notes 20/26, title 43/50. SPEC 8 caps only the step sizes, so the title is not capped. The frame, as SPEC 8 and 11 say in words: the back pill and Me at 20/26, growing with their words; the capsule 88 tall, grown upward, its step at 23/28 on one line, narrowed no further than width 90 and then ended with an ellipsis (answer 77), the task's name dropped; the Next line at 18/24 over 23/28, without "Rest of today" and with its chevron, 82 tall; the dock line 12 higher; tab labels still 12. The edge is then at 566, 4 above the grown capsule, or at 590 when there is no capsule (phone 31). On phone 30 the step reads "Write the questi…"; the whole step is in the capsule's spoken label. Sizes beyond this one are not drawn |
| A long title | Wraps, balanced, to two or three lines at 32/38. Never cut. Phone 15 has three lines |

## 4. The Library and "How we know"

### 4.1 Library (phones 1 and 2)

SPEC 12. Six rows (answers 21, 73 and 105). Each row's second line is a plain line of words at 15/20, and a two-line row is 64 tall, which answer 76 makes the one size for the whole app.

| Part | Words | Notes |
|---|---|---|
| Place title | "Library" | 28/34 |
| Row 1 | "Sleep" over "Bedtimes, waking and winding down" | the prototype's lines, kept (answer 21) |
| Row 2 | "Exercise" over "Moving more, in small ways" | |
| Row 3 | "Mindfulness" over "Short practices, a few minutes each" | |
| Row 4 | "Thinking tools" over "If-then phrases and problem-solving" | |
| Row 5 | "Preparing for an assessment" over "Examples to take to a first appointment" | the row is answer 73's; its second line is **proposed** here, as SPEC 12 asks, from the first build's own description of the tool |
| Row 6 | "How we know" over "Why each tool is here, and how sure we are" | answer 105: the line no longer borrows the word "evidence" |

- **"Preparing for an assessment" is open with no question first** (answer 73). Its own page belongs to the tool and is not drawn here.
- **"Planning and getting started" has no row.** Its tools are Tasks, Routines, Focus and Thinking tools, and its evidence entry sits behind "About this tool" in Thinking tools.
- **Choices: 3.** The list, the capsule, capture. A sixth row costs nothing, because a list counts once.
- **No row carries a tier,** a letter, a mark or a count. Rows are in SPEC's order and are never sorted by evidence.
- **States.** The list is fixed at six; there is no empty or single state. When domains are added (the brief sends growth here), it stays one list and goes under the edge on a covered row (SPEC 9.7).
- **Reading order:** "Library" (a heading), Me, the six rows, the capsule, Capture, the handle, tabs.
- **Same as Lantern:** everything. It is the Routines place without "Ran today" and without an add row.

### 4.2 How we know (phone 3)

**A tool's entry lives with its tool** (answer 100). It is reached by "About this tool". How we know holds only what belongs to no single tool.

| Part | Words |
|---|---|
| Back pill | "Library" |
| Title | "How we know" |
| Notice | "Every tier here is a proposal. The rubric requires that a tier is assigned by someone other than the person who wrote the tool, and that has not happened yet." (first build, with "module" now "tool"; answer 104) |
| Row 1 | "What the words mean" over "The four phrases a tool can carry" |
| Row 2 | "What is not here" over "Things people ask about that this app does not include, and why." (first build, its last sentence left off the row) |
| Row 3 | "Is a formal assessment worth seeking?" over "What seeking an assessment involves" (both first build; the second line is the page's own first heading, answer 107) |

- **Choices: 3.** The list, the capsule, capture.
- **Cost:** there is no one page listing every entry. A person reads about a tool at the tool.
- **Drawn and set aside:** a fourth row, "About each tool", opening a list of every entry (phones 5 and 6 of draft 2). It put a list of tools one tap from the tiers, which is where a ranking would grow. Git history holds it.

**Reading order:** Back to Library, Me, "How we know" (a heading), the notice, the three rows, the capsule, Capture, the handle, tabs.

### 4.3 What the words mean (phone 4)

| Part | Words |
|---|---|
| Back pill | "How we know" |
| Title | "What the words mean" |
| Lead | "Every tool carries one of four phrases. Three of them say how far trials support it. The fourth says that people report it helps, and that no trial has tested it. None is a mark out of anything, and a tool is not better for you because of its phrase." (accepted provisionally, answer 105) |
| 1 | "Established. This is based on treatments with repeated trial evidence in adults with ADHD." |
| 2 | "Promising. There is trial evidence for this in adults with ADHD, but the studies are small or have methodological weaknesses. Treat it as worth trying, not as proven." |
| 3 | "Plausible. This tool comes from techniques used in evidence-based treatment, but this specific tool has not itself been tested in trials. Some people find it useful." |
| 4 | "Widely used. Many people with ADHD say this helps them. It has not been tested in trials." (ADR-044's draft; provisional, answer 105) |
| Rule, then notice | The proposal notice, as on How we know |

**The fourth phrase is provisional and belongs to no tool** (answer 105). It needs the owner and a second reader, who assign tiers and must gather real first-person sources. No tool is given this tier here and none is named as its first entry.

- **How a tier is drawn, everywhere.** It is the whole sentence, set as prose. Its opening word is at weight 650 and the rest at the weight of the text around it. The word never appears without its sentence. There is no letter, badge, colour, icon, scale, or order of merit, in any list or on any row.
- The four are in the rubric's order because that is the order of the sentences' own claims. No tool is listed under them.
- **"Widely used" never borrows the word "evidence"** (the brief, and ADR-043 decision 5). Draft 1's lead said every phrase "is about the evidence", and its row listed the four words under "how strong it is", which did borrow it. The lead and the row were reworded in draft 2. The last borrowing, the Library row's "The evidence, and how strong it is", is gone: the row now reads "Why each tool is here, and how sure we are" (answer 105).
- **Choices: 2.** The capsule and capture.
- **Reading order:** Back to How we know, Me, the title (a heading), the lead, the four sentences, the notice, the capsule, Capture, the handle, tabs.

### 4.4 What is not here (phones 14, 15, 16 and 36)

**The list (phone 14).**

| Part | Words |
|---|---|
| Back pill | "How we know" |
| Title | "What is not here" |
| Line | "Things people ask about that this app does not include, and why. Each was considered." |
| Rows | "Brain training and working-memory games"; "Neurofeedback"; "Elimination diets and supplements"; "\"Which ADHD type are you\" quizzes"; "Anything that says it rewires, retrains or cures"; "Anything that works out a dose"; "A record of a child's medication" |

- The first six and the line above them are the first build's. The seventh is new (answer 126) and its title is **proposed**. Titles wrap to two lines; a wrapped row is 66 tall. All seven show above the edge.
- **Choices: 3.** The list, the capsule, capture.

**An exclusion (phones 15 and 16).** The reading page with the exclusion's name as its title and four parts: "What it is", "What the evidence says", "What would change this", "References". It has no tier and no context line, because nothing was built.

- **References, many or some:** the list, then "These references have not been checked against the originals."
- **References, none (phone 16):** "No reference is claimed for this. It is a scope decision, not an evidence one." stands in place of the list.
- **Choices: 2.**
- **Reading order:** Back to What is not here, Me, the title (a heading), each part's heading and text in order, References, the capsule, Capture, the handle, tabs.

**Two exclusions are reworded** (answer 106). Each change is one sentence, and nothing else in either entry moves.

| Entry | Was | Is |
|---|---|---|
| "Anything that works out a dose", under "What the evidence says" (phone 16) | "… The medication log exists to bring your own record to the person who prescribes; it never stands in for them." | "… Nothing here stands in for the person who prescribes." |
| "\"Which ADHD type are you\" quizzes", under "What the evidence says" (not drawn) | "They also compete for attention with the one instrument here that is validated, the ASRS, which is why they are named rather than ignored." | "They also compete for attention with validated screening instruments such as the ASRS, which this app does not include. That is why they are named rather than ignored." |

The first now ends exactly as answer 106 words it. The second follows the answer's sense; its exact sentence is this draft's and is **proposed**.

**Why a child's medication is not recorded (phone 36, new; answer 126).** `docs/04-family-space.md` asks the Library to say this in plain words, so that the absence reads as a choice.

| Part | Words |
|---|---|
| Back pill | "What is not here" |
| Title | "A record of a child's medication" (**proposed**; the answer gives no title) |
| Text | "Adnotia does not keep a record of a child's medication. That is on purpose. A child's medication is adjusted by their clinic, with reports from school and checks on growth, heart rate and blood pressure. A log kept by a parent without those is the wrong tool. If you want one, ask the clinic for its own forms." (answer 126's provisional words, unchanged) |

- **It has no parts and no references.** The answer gives one paragraph, and nothing is added to it: no "What the evidence says", no "What would change this", and no claim that would need a citation.
- **Where it sits.** In the Library under "What is not here", and "About these tools" in Family links to it. It is never a row on a child's page and never on the child's surface.
- **It names no tool.** It says what Adnotia does not keep. The Medication tool behind its door is not mentioned.
- **Who reads it first.** The clinician who reads the guidance pages reads this too, before it ships.
- **Choices: 2.**

### 4.5 Is a formal assessment worth seeking? (phones 17 and 37)

No instrument ships (ADR-023). The page leads with what helps (answer 107).

| Part | Words |
|---|---|
| Back pill | "How we know" |
| Title | "Is a formal assessment worth seeking?" |
| Heading, list | "What seeking an assessment involves", then the first build's four points |
| Heading, text | "The screening questions are being checked", then the first build's paragraph beginning "A screening instrument is only worth anything in its own published wording" |
| Row | "Preparing for an assessment" over "Examples to take to a first appointment": the Library's fifth row, in its own words |

- **The order is answer 107's.** With no instrument offered, the plain information on how to seek an assessment is the only thing on the page that helps a person. No word of either part changes.
- **The row is how the page "points to" the notebook** (answer 73). The answer does not say how; a row in the Library row's own words adds no wording beyond that row's. It sits at the end of the page (phone 37), as a list of one, 64 tall.
- Nothing is asked, scored or stored. **Choices: 3.** The row, the capsule, capture.
- If an instrument is ever offered, its screens are a new piece of work under `03-scope.md`'s presentation rules. They are not designed here.

## 5. A tool's evidence

### 5.1 The tier where a person decides (phone 7, drawn for position)

The tool's page belongs to its own area. Three lines on it belong to this one. The page is titled as its Library row is, "Mindfulness"; the first build's name, "Mindfulness practice", is retired (answer 73).

| Part | Rule |
|---|---|
| The tier sentence | In full, as text of its own, at meta 15/20 directly under the tool's summary. Its opening word at 650 in the title colour. It comes before anything on the page can be started, switched on or answered |
| The proposal line | "Every tier here is a proposal.", the first sentence of the first build's notice, at meta 15/20, 4 under the tier sentence. The whole notice is on the entry, one tap away |
| "About this tool" | A row with a chevron. Second line: "What it is, what the evidence says, and what it will not do" (the words the medication-sleep board already uses) |

- This holds for a tool with a door and a question (Medication, the Family tools) and for one with none (Sleep, Mindfulness).
- **This is the rule for every tool** (answers 103 and 104). The tier is never a row's second line. The notice stands under the tier wherever one is assigned, until a second reader has confirmed the tiers.
- A tool that carries a lower tier than its group says so on itself in the same way (first build, ADR-025).

### 5.2 The entry (phones 8 to 11 and 13)

**One reading page, top to bottom, nothing folded** (answer 101).

| Part | Words (Sleep) |
|---|---|
| Back pill | The tool's name: "Sleep" |
| Title | "About this tool" |
| Context line | "Sleep" |
| Tier | "Promising. There is trial evidence for this in adults with ADHD, but the studies are small or have methodological weaknesses. Treat it as worth trying, not as proven." |
| Notice | "Every tier here is a proposal. …", in full, with "tool" for "module" |
| Heading, text | "What it is" |
| Heading, text | "What the evidence says" |
| Heading, text | "What it will not do" |
| Heading, list (some entries) | "Tools here that carry less than the module does": each tool's name at 650, then its tier sentence. Described, not drawn |
| Heading, list | "References": authors (year). Title. Venue. Identifier |
| Note | "These references have not been checked against the originals.", or "References checked against the originals in {when}." once someone has |
| Note | "Reviewed September 2026. Next review March 2027." (dates in words, answer 78) |

- **Order of honesty.** The tier leads and the proposal notice sits directly under it, so nobody reads the sentence without also reading that it is unconfirmed. This holds wherever a tier is assigned to something: in full on an entry and on a guidance page, and as its first sentence on a tool's first page (5.1). The other boards that draw a tier at a door should carry the same line. "What the words mean" defines the phrases and assigns none; it carries the notice at its foot. The unchecked line follows the references, where the first build put it.
- **The heading says which tool.** Every entry is titled "About this tool", with the tool's name as the quiet line under it. So that the headings differ for a screen reader's rotor, the title is spoken with the name, "About this tool: Sleep", and the context line is not read a second time. Answer 102 keeps it so: a second page titled "Sleep" would look like the tool itself.
- **Choices: 2.** The capsule and capture. The page has no control of its own.
- **Cost:** length. About three and a third screens for Sleep, and a little under four for the longest entry drawn (1,826 pt).
- **Reading order:** Back to Sleep, Me, "About this tool" (a heading), "Sleep", the tier sentence, the notice, then each part as a heading and its text, the references as a list, the two closing notes, the capsule, Capture, the handle, tabs. Each part heading is a heading, so the rotor steps part to part.

**Drawn and set aside:** the parts folded into three rows (phone 12 of draft 2). It put "What it will not do" behind a tap, so a person could leave with the tier and the description and no limits. Git history holds it.

**The entry behind a door (phone 13).** The same page for "What we have noticed", reached inside Family. The tier sentence is the Family one: "Established. This is based on treatments with repeated trial evidence in children with ADHD and their parents." The parent reads it. It is not in the Library tab and not on the child's surface. Family is under Me, so no tab is lit, the Me pill shows as current, and the back pill names "Family". The medication log's entry is the same page behind the Medication door, with `src/modules/medication/library.ts` unchanged.

**Two clauses of that entry are taken out** (answer 78: the lines that point at Medication from outside its door). Nothing is added.

| Part | Was | Is |
|---|---|---|
| What the evidence says | "… something a clinician can work with, and it is the same idea as the daily log this app offers adults." | "… something a clinician can work with." |
| What it will not do | "… those exist, they are filled in with a clinician, and the Library says which one is usually used." | "… those exist, and they are filled in with a clinician." |

The answer says to reword these lines and gives no words, so each is reworded by deletion only. A parent reads both, and both are **proposed**.

**The fourth tier's entry.** None exists yet. The brief requires such an entry to name the independent first-person sources it rests on. That needs one more part, between "What the evidence says" and "What it will not do", headed "Who says so" (accepted provisionally, answer 105). It stays undrawn, because no sources have been gathered and none may be invented.

## 6. If things are bad right now (phones 21 to 24, 29 and 31 to 33)

Me's first row, and the help pill on the lock and on first run. The reading page, with one new row.

**The order is answer 108's, and answer 15's, for the prototype and the app alike.** A person in danger needs a number before a disclaimer. No word changes.

| Part | Words |
|---|---|
| Back pill | "Back", spoken "Back to Me" (answer 72) |
| Title | "If things are bad right now" |
| Text at 650 | "If you are in immediate danger, call your local emergency number." |
| Text | "If you do not know it, it is worth looking up now rather than later. In much of Europe it is 112, in the UK 999, in the US and Canada 911, in Australia 000." |
| Heading, note | "Somewhere to talk"; "A few lines that are free and answered by a person." |
| Five dial rows | Samaritans, 116 123; Suicide and Crisis Lifeline, 988; Lifeline, 13 11 14; Need to talk?, 1737; Emotional support helplines, 116 123. Each with its place and note |
| Heading, text | "Somewhere else, or none of these fit"; "findahelpline.com lists free lines by country. Opening it leaves Adnotia and uses the internet; nothing about you goes with you." |
| Link out | "Open findahelpline.com" |
| Text | "Adnotia cannot help in a crisis. It is a notebook. It has no connection to anyone and nobody is reading what you write in it." |
| Rule, notes | "This list was last checked in September 2026."; "These numbers have not yet been confirmed against each organisation's own site. Treat your local emergency number as the reliable one." |

All first build. Two things differ from it:

- **The order.** The first build opened with "Adnotia cannot help in a crisis". That paragraph now follows the link out, 32 under it, and is still on the page in full, as scope requires. This reorders reviewed safety wording, so it is among the first things for the owner to look at.
- **The date is in words** (answer 78): "September 2026" for the stored "2026-09".

**Emphasis.** The emergency sentence is white at 17/26 and weight 650. The note with the emergency numbers is in the reading role, white at 17/26, as strongly as anything on the page; draft 2 set it in ash at 15/20, the quietest text on the first screen. "Adnotia cannot help in a crisis" is in the same reading role.

**A dial number rests on the first screen** at the default text size (phone 21, measured). "Samaritans" and its whole row end at 602, on the edge, and its number's pill is at 526 to 570. Draft 2 needed one scroll to reach any number. Before unlocking there is no frame, and three whole numbers are on the first screen (phone 32); a fourth row is cut part-way by the edge at 810, through its number's pill at 778 to 822.

**That holds at 390 × 844 and no smaller.** Answer 108 asks for a dial number on the first screen at the default text size, and two frames this board draws do not give one. Phones 29 and 31 are drawn scrolled down, so these figures are measured with their pages set to the top:

- **At 320 × 568, default text size, inside the frame,** the edge is at 380. The emergency note runs from 272 to 402, so its last line, which carries the last of the emergency numbers, is cut by the edge. The first number's pill is at 623 to 667, 243 below the edge.
- **At 135% text on 390 × 844,** the edge is at 590, the emergency note ends whole at 522, and the first number's pill is at 787 to 839.

No layout is proposed here for either. On a small phone answer 108 is not met as the page is drawn, and that goes to the owner.

**The dial row (new).**

- Who answers, at 17/22 and 600. Under it the place, then the note, each at 15/20.
- The number in a pill at the right: 44 tall, ash-20 on charcoal, figures at 17/22 and 650, never wrapped or cut.
- The whole row is one link. It hands the number to the phone's own dialler. What the phone does next is the phone's.
- Spoken as "Samaritans, 116 123. United Kingdom and Ireland. Free, day or night. You do not have to be suicidal to call.", a link.
- **"Call or text." stays** on the two lines that carry it, because it is true of the line, and the row stays one link that calls (answer 110). A second link on a row adds a choice and a chance of a wrong tap on the one page where that matters most. A separate way to text is looked at again once each number has been confirmed against its organisation's own site, texting included.
- **Under 360 wide, or at larger text,** the pill sits under the words at the left edge (phones 29 and 31), and grows to 52 tall at 135%. The board switches this by the width itself.
- A line with no number ("Your local child protection or social services line", "Varies") is the same row with no pill, and is not a link.
- The emergency numbers in the note are text, not links: the app does not know which country it is in, and a mistaken tap there rings an emergency service.

**What the page never shows.**

- No capsule, no minutes, no bar, even while something runs (SPEC 4 and 12). Capture stays.
- **The Next line reads "Next" without "· in 25 min"** on this page and any page under it (answers 15 and 109; SPEC 12). A figure that counts down is a clock running beside a person in distress.
- No tab is lit, and the Me pill shows as current (answer 72).
- It asks nothing, records nothing and reacts to nothing. It is the same page whatever the person has written.

**Choices: 3.** The dial rows as one list, the link out, capture.

**The foot.** The page ends on the drawn edge at 602 like every pushed page here (section 3), though it never has a capsule. A dial row part-way under the edge is cut clean at full strength, as a line of text is.

### Before unlocking, and on first run (phones 32 and 33)

Confirmed by answer 112: one tap from the lock and from first run, no passcode, nothing of the person's on it, the general lines only, always charcoal, and the link out kept.

| Part | Before unlocking or setting up |
|---|---|
| Frame | None: no tabs, no Me, no capture, no capsule, no drawer and no Next line. Each would show or reach what is locked |
| Header row | One back pill at x 24, reading "Back". It returns to the lock or to first run. It does not name the lock: "Unlock" on a pill would read as the action |
| Words | The page of the table above, unchanged, to its last note |
| Lines | The general five only. **The parent's lines never show here,** because they would tell anyone holding the phone that a child has been added |
| Ground | Charcoal, as the lock is |
| Foot | The page runs to a drawn edge at 810, above the home indicator, with solid charcoal below it. Draft 2 faded its last 24 pt |
| The link out and the dial rows | Unchanged. Neither holds anything of the person's |

- **Choices: 2.** The dial rows as one list, and the link out. Back is the frame's.
- **Android's back** returns to the lock or to first run, as the pill does.
- **Reading order on this page:** Back, the title (a heading), then the page as below, without Capture, the handle or the tabs.
- **Reading order on the lock** (answer 112): the help pill comes last, after the title and the passcode field. Putting help first would make every unlock begin by hearing "If things are bad right now". The lock is drawn in `first-run-lock-backup.md`.
- Nothing is recorded: not that the page was opened, and not from where.
- **A check for a real phone:** whether a dial link works before unlocking, on both platforms.

**Reading order, inside the frame:** Back to Me, Me (current), the title (a heading), the emergency sentence and its note, "Somewhere to talk" (a heading), its note, the five lines, "Somewhere else, or none of these fit" (a heading), its text, Open findahelpline.com, "Adnotia cannot help in a crisis", the two closing notes, Capture, the handle, tabs.

### The parent's lines (phone 24)

The first build showed three more groups when the space was Family. There are no spaces now.

**They show on the same page once a child has been added** (answer 111). When a child profile exists and the app is unlocked, the three groups follow the general lines, in the first build's order and words: "Lines for you", "If you are worried about a child's safety", "Lines a child can ring themselves". "Somewhere else, or none of these fit" and its link out come after all four groups, then "Adnotia cannot help in a crisis". The closing notes gain "Nothing in this app reads what you have written and decides whether a child is at risk. No entry sets anything off, and this page is the same page for every family whatever is in the log. It is here because it is always here."

- **What switches them on is a child profile,** a fact the app already holds. "Family opened once" would mean recording that a door was looked behind. The groups go again if the last child is removed.
- **They never show before unlocking.**
- **Cost:** length, 3,021 pt. The top of the page is the same for everyone, so the emergency number and the general lines do not move.
- **Choices: 3:** the dial rows, the link out, capture. The rows are one run in four headed groups, and rows under several headings count once (answer 65).
- No new words. Nothing from this page appears on the child's surface.
- **Drawn and set aside:** a row, "If this is about a child", opening the three groups on a page of their own (phone 25 of draft 2). It needed wording nobody had written and put one more tap between a worried parent and a number. Git history holds it.

## 7. About (phones 26 and 27)

Me's last row. The reading page. Answer 113 settles it.

| Part | Words | Source |
|---|---|---|
| Back pill | "Back", spoken "Back to Me" | answer 72 |
| Title | "About Adnotia" | first build |
| Text | "Tools for adults with ADHD, and for parents of children who may have it, built on treatments with published evidence and honest about how strong that evidence is. It records what you tell it about your own days and makes that easier to use — by you, and where you choose, by the people who treat you." | accepted (answer 113): the first build's sentence without "Free, open-source" and with parents added |
| Heading, five points | "What it is not"; "It does not diagnose. …" to "It is not a substitute for a clinician, a therapist or a coach." | first build |
| Heading | "What happens to what you write" | first build |
| Point 1 | "There is no server and no account. The app sends nothing you enter anywhere, including anonymised or aggregated versions of it. A backup leaves this phone only when you save one yourself." | answer 113, word for word. The first build's "because there is nothing in the app that could send it" is no longer exactly true with an export, dial links and links out |
| Point 2 | "There is no analytics of any kind and no advertising. The app's own code makes no request to anything." | accepted (answers 67 and 113) |
| Point 3 | "A passcode, if you set one, encrypts everything on this device with a key worked out from the code you chose. It cannot be recovered." | first build |
| Point 4 | "Backups are yours to make, encrypted with a passphrase you choose, and restorable onto any copy of the app." | first build |
| Point 5 | "Adnotia keeps one copy of what you enter, on this phone, and sends it nowhere. It asks the phone to leave that copy out of the phone's own cloud backup, and cannot make the phone do so. Deleting the app deletes all of it, and so does losing the phone without a backup you saved." | the Backups statement in `first-run-lock-backup.md`, word for word (answer 67, ADR-055). It replaces "Clearing your browser data deletes all of it." The sentence first accepted here under answer 113 ended "so the only copy is the one on this phone", which stated an outcome: leaving the copy out of the phone's cloud backup is a request the phone may not honour |
| Heading, text | "Checking any of this"; "The source is public, so none of the promises above has to be taken on trust. …" | first build |
| Link out | "Read the source" | first build. The one link out |
| Note | "Opening this leaves Adnotia and uses the internet." | accepted (answer 113) |
| Rule, note | "Version 0.0.0" | answer 113: a plain line at the foot, above the notice. The word "Version" is **proposed**; the number is the build's own, read from `package.json`, and 0.0.0 is no release's number: it is drawn only to show where the line sits |
| Note | "In development. This is an unreleased version. Breaking changes are possible." | first build's notice, without its changelog link |

- **Privacy wording says only what the app does** (answer 67), and stays that way after the build has been checked on both platforms, because the next system update can change what the phone does.
- **About names neither Medication nor Family** (answer 113; SPEC 12). "Parents of children who may have it" names who the app is for, not a door. "It does not prescribe. It never says to start, stop, raise, lower, skip or time a medication." is what the app is not, and names no tool.
- **About says nothing about anything paid.** It says what is paid and what never is only once something paid exists.
- **Left off, as browser-only:** "What a browser extension can see", "The website is a different thing from the app", "Your data belongs to the address, not to the app", "The one-file version", and "Releases and downloads".
- **Choices: 3.** The link out, the capsule, capture.
- **Reading order:** Back to Me, Me (current), the title (a heading), the text, each heading with its points, Read the source, its note, the version, the closing note, the capsule, Capture, the handle, tabs.

## 8. Parent guidance, inside Family (phones 18, 19 and 20)

These pages are the parent's, behind the Family door. Where the list hangs on Family's own page is the Family area's. Family is under Me, so no tab is lit and the Me pill shows as current on all three.

**The list (phone 18).**

| Part | Words |
|---|---|
| Back pill | "Family" |
| Title | "Before a form, or instead of one" |
| Line | "What an assessment actually involves, and what to do at the ages no validated form covers." |
| Rows | "What an assessment involves"; "If they are under six"; "If they are thirteen or older"; "Talking to the school" |

- All first build. The first build's "Read" at the end of each row is replaced by the chevron every Lantern row has.
- **Choices: 3.** Nothing routes by the child's age band, and nothing reads the log.

**A page (phones 19 and 20).** The reading page: title, the first build's opening line as text, its points and sections, then a rule, the tier sentence for children and parents, the proposal notice in full with "tool" for "module", "References" and the unchecked line.

- The back pill reads "Before a form": the list's full title does not fit a pill.
- **Choices: 2.**
- The words of the page drawn are unchanged, and no clinician has read them.
- **Two sentences on pages not drawn lose "in this space"** (answer 78): on "If they are under six", "The log in this space is for collecting exactly that." becomes "The log is for collecting exactly that." There are no spaces now. On "If they are thirteen or older", "The observation log in this space is the preparation tool for this age." becomes "The observation log is the preparation tool for this age." Both are deletions only.
- Medication takes no part in any of them.

## 9. Left out

- **The fourth-tier entry.** No entry and no sources exist, and answer 105 keeps it undrawn.
- **"Tools here that carry less than the module does".** Described in 5.2 and never drawn or measured. The one entry that has it, planning, has an evidence paragraph ADR-044 records as wrong, and its two wrong sentences stay out (answer 78). The heading still says "module"; answer 104 changed that word in the notice only, so the heading is listed in section 12 for the owner.
- **The medication log's entry behind its door.** `medication-sleep.md` hands it to this area. It is the page of phone 8 with `src/modules/medication/library.ts` unchanged; it is not drawn here, so its length and its "Tools here" part are unmeasured.
- **The other entries, exclusions and guidance pages.** Each is the same page with other words: four more first-build exclusions, three more guidance pages, and the entries for exercise, mindfulness, planning, preparation, routines and the child's tools. The preparation entry has two sentences to reword before it is drawn (section 12).
- **The page behind "Preparing for an assessment".** The row is this area's; the tool is its own.
- **Larger text beyond about 135%,** on every page.
- **Me.** Drawn on the medication-sleep board. Settings, Medication and Family belong to other areas.
- **The white look** beyond phone 11, which is kept only as the alternative not taken.
- **Search in the Library.** Six rows do not need it. If the Library grows past a screen, that is a new question.
- **Printing an entry,** a left-handed dock, landscape and right-to-left text.
- **Checks only a phone can make:** a Library entry read for two minutes in a dark room (answer 75); the capsule at 320 and at the largest ordinary text size (answer 77); what each platform does when a dial link is tapped, and whether one works before unlocking on both (answer 112); Voice Control under Me (answer 72); VoiceOver and TalkBack on real devices; and Dynamic Type beyond the one size drawn.
- **Drawn in earlier drafts and set aside,** with their shots deleted; git history holds them: phones 2 and 35 (the Library and the crisis lines on white; answer 74 keeps one white picture, phone 11), 5 and 6 (a list of every entry under How we know), 12 (the entry folded into rows), 25 (the parent's lines behind a row) and 34 (SPEC 7's older foot, a column that kept capture's lane clear, which answer 68 replaced with the drawn edge everywhere). The numbers of the phones that remain are unchanged, so 2, 5, 6, 12, 25, 34 and 35 are gaps.

## 10. Measured in the render

Measured in Chromium at one pixel to a point from `library.html`, across all 30 phones. The script is kept outside the repository. It checks targets in the header row and the contrast of text hidden from screen readers as well.

| Check | Result |
|---|---|
| Requests other than local files | 0. Instrument Sans loaded from `src/bench/fonts` |
| Text under 12 px | None. The smallest text is the tab label at 12; the smallest on a page is 15/20 |
| Targets under 44 pt | None, the header row included. Rows are 44 or more, dial rows 62 or more, link pills 56 |
| Contrast under 4.5:1 | None. Pairs used: white on charcoal 15.3; ash on charcoal 6.9; white on ash-20 10.4; charcoal on white 15.3, which is also the current Me pill; and, on the one white phone only, muted on white 6.8 and charcoal on tint-white 13.2 |
| Text resting in a fade | None. There is no fade on the board. Every place and page ends on the drawn edge at 602 (810 before unlocking, 380 at 320 by 568, 566 or 590 at larger text) |
| A list row cut by an edge at rest | None on a list page. On reading pages a line or a dial row part-way under the edge is cut clean (phone 32's fourth line, 756 to 844 against the edge at 810) |
| A page's last line | Clears the edge by 40 on every page drawn at its end (phones 10, 16, 20, 23, 27, 33 and 37) |
| A dial number on the first screen | At 390 × 844 and default text, yes. Phone 21: the first number's pill is at 526 to 570, above the edge at 602. Phone 32: three whole numbers. At 320 × 568, no: pill at 623 to 667, edge at 380, and the emergency note (272 to 402) is cut by the edge. At 135% text, no: pill at 787 to 839, edge at 590 |
| Choices | 2 on 15 phones, 3 on 15. Never more. Counted by answer 65: a list counts once, and so does a run of dial rows under several headings |
| Characters a line, reading role | Line by line, last lines left out. 390 wide: 33 to 48, mean 41 to 46. 320 wide: 22 to 40, mean 32 to 35. 135% text: 22 to 36, mean 30 |
| Page lengths | Sleep entry 1,648; "What we have noticed" 1,826; About 1,883; a guidance page 2,267; the crisis page 1,409, and 3,021 with the parent's lines |
| Child's surface | None in this area |

## 11. Shots

Phone numbers are draft 2's, so that references elsewhere still point at the same pictures. 2, 5, 6, 12, 25, 34 and 35 were set aside and their shots deleted. 36 and 37 are new.

| File | Phone |
|---|---|
| `library-01-library` | Library, six rows |
| `library-03-how-we-know-a` | How we know |
| `library-04-the-words` | What the words mean |
| `library-07-tool-first-page` | A tool's first page, for position |
| `library-08-entry-a-top` | An entry |
| `library-09-entry-a-middle` | An entry, further down |
| `library-10-entry-a-end` | An entry, the end |
| `library-11-entry-white` | An entry, white places: the alternative not taken |
| `library-13-entry-family` | An entry behind the Family door |
| `library-14-what-is-not-here` | What is not here, seven rows |
| `library-15-exclusion` | An exclusion |
| `library-16-exclusion-no-reference` | An exclusion with no reference, reworded |
| `library-36-not-here-childs-medication` | Why a child's medication is not recorded |
| `library-17-assessment` | Is a formal assessment worth seeking? |
| `library-37-assessment-end` | The same, the end, with the row to Preparing for an assessment |
| `library-18-guidance-list` | Parent guidance, inside Family |
| `library-19-guidance-page` | A guidance page |
| `library-20-guidance-end` | A guidance page, the end |
| `library-21-crisis-top` | If things are bad right now |
| `library-22-crisis-lines` | The lines |
| `library-23-crisis-end` | The end of the page |
| `library-24-crisis-family-a` | With a child added: the parent's lines |
| `library-26-about` | About |
| `library-27-about-end` | About, the end |
| `library-28-entry-320` | An entry at 320 wide |
| `library-29-crisis-320` | The lines at 320 wide |
| `library-30-entry-larger-text` | An entry, larger text, with the frame scaled |
| `library-31-crisis-larger-text` | The lines, larger text, with the frame scaled |
| `library-32-crisis-before-unlock` | The crisis page opened from the lock or first run |
| `library-33-crisis-before-unlock-end` | The same, the end |
| `library-board` | The whole board |

## 12. Wording: what the answers settled, and what is still proposed

**Nothing in this area is shown to a child or printed for a clinician,** so no word here is one a child or a clinician would read. Some is read by a parent, inside Family or on the crisis page; it is marked.

Answer 78 approves this area's wording to build on, with the changes the tables below record. Approved is not final: an answer the owner overturns takes its words with it.

**Changed by an answer, word for word.**

| Words | Where | Answer |
|---|---|---|
| "… someone other than the person who wrote the tool …" | The proposal notice, on How we know, every entry and every guidance page. One word changed. Read by the person and by a parent. The sentence goes to the second reader with `docs/review/claims.md`, since it sits beside a tier | 104, 78 |
| "… Nothing here stands in for the person who prescribes." | Exclusion "Anything that works out a dose" (phone 16) | 106 |
| "There is no server and no account. The app sends nothing you enter anywhere, including anonymised or aggregated versions of it. A backup leaves this phone only when you save one yourself." | About, point 1 | 113, 67 |
| "Why each tool is here, and how sure we are" | Library, the How we know row | 105 |
| "What seeking an assessment involves" | How we know, the assessment row's second line. The first build's heading, reused | 107 |
| "Adnotia does not keep a record of a child's medication. That is on purpose. A child's medication is adjusted by their clinic, with reports from school and checks on growth, heart rate and blood pressure. A log kept by a parent without those is the wrong tool. If you want one, ask the clinic for its own forms." | The new entry under What is not here (phone 36). Provisional in the answer itself. Read by a parent, and by a clinician before it ships | 126 |
| "Reviewed September 2026. Next review March 2027."; "This list was last checked in September 2026." | Every entry; the crisis page. Dates in words | 78 |
| "Back", spoken "Back to Me" | The back pill on the crisis page and About | 72 |
| The crisis page's order | No word changed; "Adnotia cannot help in a crisis" moved from first to after the link out. Read by anyone, a parent included | 108, 15 |

**Accepted as drawn** (answers 21, 78, 102, 103, 104, 105, 109, 112 and 113).

| Words | Where | Read by |
|---|---|---|
| "Bedtimes, waking and winding down"; "Moving more, in small ways"; "Short practices, a few minutes each"; "If-then phrases and problem-solving" | Library rows | The person |
| "What the words mean"; "The four phrases a tool can carry" | Row and page title | The person |
| "Every tool carries one of four phrases. Three of them say how far trials support it. The fourth says that people report it helps, and that no trial has tested it. None is a mark out of anything, and a tool is not better for you because of its phrase." | What the words mean. Provisional with the fourth tier | The person |
| "Widely used. Many people with ADHD say this helps them. It has not been tested in trials." | What the words mean (ADR-044's draft). Provisional; given to no tool | The person |
| "Who says so" | Part heading for a fourth-tier entry; not drawn. Provisional | The person |
| "Things people ask about that this app does not include, and why." | How we know, row 2 (the first build's line, shortened) | The person |
| "About this tool"; "What it is, what the evidence says, and what it will not do" | Row on a tool; the entry's title | The person; a parent in Family |
| "Every tier here is a proposal." | A tool's first page, under the tier sentence | The person; a parent in Family |
| "Before a form" | Back pill on a guidance page | A parent |
| "Back" | The pill on the crisis page before unlocking and on first run | Anyone holding the phone |
| "Next" (without "· in 25 min") | The handle on the crisis page | The person |
| The About paragraph; "There is no analytics of any kind and no advertising. The app's own code makes no request to anything."; "Adnotia keeps one copy of what you enter, on this phone, and sends it nowhere. It asks the phone to leave that copy out of the phone's own cloud backup, and cannot make the phone do so. Deleting the app deletes all of it, and so does losing the phone without a backup you saved."; "Opening this leaves Adnotia and uses the internet." | About | The person |
| "Back to Library" and the like; "About this tool: Sleep" as the entry's spoken heading | Spoken labels | Screen reader users |
| "Sit for a few minutes" over "Pick one, read the steps, start the timer."; the page title "Mindfulness" | Phone 7, for position only; the tool is another area's | The person |

**Still proposed: words this draft had to choose because an answer asked for a change and gave no wording.** Each needs the owner.

| Words | Where | Why it had to be chosen | Read by |
|---|---|---|---|
| "Examples to take to a first appointment" | Library, second line of "Preparing for an assessment"; the same row at the end of the assessment page | Answers 21 and 73 ask for a proposed line and SPEC 12 leaves its wording to this document. Taken from the first build's description of the tool | The person |
| "A record of a child's medication" | Title of the new entry and its row (phones 14 and 36) | Answer 126 gives the paragraph and no title | The person; a parent |
| "They also compete for attention with validated screening instruments such as the ASRS, which this app does not include. That is why they are named rather than ignored." | Exclusion on "type" quizzes (not drawn) | Answer 106 gives the sense and not the sentence | The person |
| "… something a clinician can work with." and "… those exist, and they are filled in with a clinician." | Entry for "What we have noticed" (phone 13). Two clauses taken out, nothing added | Answer 78 says to reword the lines that point at Medication from outside its door, and gives no words | A parent |
| "The log is for collecting exactly that." | Guidance, "If they are under six" (not drawn) | Answer 78: the sentence loses "in this space" | A parent |
| "The observation log is the preparation tool for this age." | Guidance, "If they are thirteen or older" (not drawn) | Answer 78: the sentence loses "in this space" | A parent |
| "It replaces recollection with a record." and "It is not a screening questionnaire — validated ones exist." | Entry for "Preparing for an assessment" (not drawn), reached from the open Library. The first build has "What this does is the same thing the medication log does at the other end of treatment: it replaces recollection with a record." and "… validated ones exist, and the Library says which and where they are published." Words taken out, nothing added but a capital | Answer 78 says to reword the lines that point at Medication from outside its door, and gives no words. The second names a Library statement that does not exist, as on phone 13 | The person |
| "Version" | About, before the build's number | Answer 113 asks for a plain line and gives no words | The person |

**First-build wording that still does not fit, and no answer changed.** None was altered.

| Words | Where | Why |
|---|---|---|
| "Tools here that carry less than the module does" | A part heading on some entries (not drawn) | "Module" is the build's word. Answer 104 changed it in the notice and nothing else |
| "… a 2025 network meta-analysis of 37 trials found it the most effective non-pharmacological approach …" and "there is no sound and no notification anywhere in this app" | The planning entry | ADR-044 records the first as wrong; alerts a person sets make the second untrue. Answer 78 keeps both out, so the entry is not drawn and needs rewriting before it is |
| "These questions are for adults. If you are asking about a child, the Family space has a form made for that and this one would not mean anything." | The assessment page's instrument state (not shown while no instrument ships) | Says "space", and names a form that does not ship (ADR-023) |

"Call or text." is no longer on this list: answer 110 keeps the note, because it is true of the line. The names "Moving" and "Mindfulness practice" are retired by answer 73.

## 13. The questions, and how they were answered

Draft 2 put 21 questions to the owner. On 17 December 2026 the owner delegated the answers (ADR-049). Each is answered in `design/lantern/QUESTIONS.md` under the number given here, with one sentence of why.

| Draft 2's question | Answer | In short |
|---|---|---|
| 1. Where entries live | 100 | With each tool |
| 2. The entry | 101 | One reading page, nothing folded |
| 3. Charcoal or white, for reading | 46, 74 | Charcoal; no setting |
| 4. The reading role | 75 | Provisional: white 17/26 at 450. Needs a phone |
| 5. The tier on a tool's first page | 103 | Text of its own at 15/20, on every tool |
| 6. The proposal notice | 104 | Stands under every tier; "module" becomes "tool" |
| 7. The crisis page's order and emphasis | 108, 15 | A number first; the emergency numbers in white |
| 8. The Next line on the crisis page | 109 | "Next", no countdown |
| 9. "Call or text." | 110 | Nothing changes for now |
| 10. The parent's lines | 111, 65 | On the same page once a child is added; three choices |
| 11. Exclusions that name Medication and the ASRS | 106 | Both reworded |
| 12. About | 113, 67 | New point 1; a version line; nothing paid, neither door named |
| 13. The fourth tier | 105 | Provisional; needs the owner and a second reader. The row's line changed |
| 14. Names | 73 | "Exercise", "Mindfulness"; a sixth row for Preparing for an assessment |
| 15. The foot of a pushed page | 68 | A drawn edge everywhere; SPEC 7 takes it |
| 16. The assessment page | 107 | Keeps the list, and leads with it |
| 17. A row's second line | 76 | 15/20 wherever it is words |
| 18. The entry's title | 102 | "About this tool" over the tool's name |
| 19. Two controls reading "Me" | 72 | "Back" one level under Me; no tab lit; Me current |
| 20. Before unlocking | 112 | Confirmed; help last in the lock's spoken order |
| 21. Larger text | 77 | One line, narrowed no further than width 90, then an ellipsis |

**Still open after the answers:**

- the eight pieces of wording in section 12 that this draft had to choose;
- a dial number on the first screen of the crisis page at 320 × 568 and at 135% text, where answer 108 is not met as drawn (section 6);
- the fourth tier, which waits on the owner and a second reader (answer 105);
- the reading role, which waits on a phone in a dark room (answer 75);
- the phone checks listed in section 9.

For a qualified person, not the owner: the crisis numbers are still unconfirmed, texting included; no clinician has read the guidance pages or the new entry on a child's medication; and no tier has a second reader. The pages say the first and third in the first build's words.
