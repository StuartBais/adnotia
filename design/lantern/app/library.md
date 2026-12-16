# Lantern: the Library and its evidence

Status: draft 2 · 16 December 2026 · Extends `design/lantern/SPEC.md` (draft 6). Proposed, like ADR-047 itself.

The board is `library.html`, and its renders are `shots/library-*.png`. Units are points on a 390 × 844 screen, as in SPEC. Nothing here assumes how the phone apps are built.

This area covers the Library tab, "How we know" and the pages under it, a tool's evidence entry, the tier sentence where a person decides to use a tool, the exclusion entries, the parent guidance pages, About, and "If things are bad right now".

## 1. What is settled elsewhere and only followed here

- **The frame, tokens, type and components** are SPEC's. The board uses `board.html`'s stylesheet unchanged and adds to it.
- **The words** of every entry, exclusion, guidance page, crisis line and tier are the first build's. The board reads them out of `src/` at build time, so none is retyped. New wording is listed in section 12 and marked **proposed** where it appears below.
- **No tier is assigned or changed here.** Each tier drawn is the one in `src/`. Every one is still a proposal awaiting a second reader, and the pages say so.
- **Medication and Family stay behind their doors.** Their entries and the parent guidance are reached from inside them and are not in the Library tab.
- **Nothing here is shown to a child or printed for a clinician.**

## 2. The map

| Page | Reached from | Taps from anywhere |
|---|---|---|
| Library | The Library tab | 1 |
| How we know | Library, fifth row | 2 |
| What the words mean | How we know | 3 |
| What is not here | How we know | 3 |
| An exclusion | What is not here | 4 |
| Is a formal assessment worth seeking? | How we know | 3 |
| A tool's first page | Library | 2 |
| A tool's entry ("About this tool") | The tool's first page | 3 |
| If things are bad right now | Me, first row; the help pill on the lock and on first run (`first-run-lock-backup.md`) | 2; 1 from the lock and first run |
| About | Me, last row | 2 |
| Parent guidance list | Family's own page (the Family area's) | 3 or more |
| A guidance page | The guidance list | one more |

**The crisis page is two taps from every screen with a frame.** Me is at 58–102 on every screen, Focus included, and stays live above the capture sheet (SPEC 9.10). Two places are further away, and both are by rule:

- under a modal sheet other than capture, the sheet is closed first, so three taps;
- the child's surface has no Me, no links and no way out but the parent's code. The parent's lines are never there.

**Before unlocking, and on first run,** the page is one tap from the help pill and is drawn without the frame (section 6, phones 32 and 33). Nothing of the person's is on it or reachable from it.

Every page below is pushed from a place. It has a back pill naming where it returns to, Me, and a page title at 32/38 (SPEC 9.10). The tab stays that of the place it was pushed from: Library for pages under the Library, Today for pages under Me.

## 3. One new component: the reading page

Every long page in this area is the same page. That is the main design decision, and there is no second direction for it: entries, exclusions, guidance, the assessment page, the crisis page and About differ only in their words.

**Parts, top to bottom:**

| Part | Type | On charcoal | On white |
|---|---|---|---|
| Page title | 32/38 at 700, balanced over its lines | white | charcoal |
| Context line (entries only): the tool's name | meta 15/20 at 650, 6 under the title | ash | muted |
| Tier sentence (entries, guidance) | reading role; its opening word at 650 | white | charcoal |
| Notes: the proposal notice, the unchecked line, review dates | meta 15/20 at 500, 12 above | ash | muted |
| Part heading | Heading 22/28 at 700, 32 above and 8 below | white | charcoal |
| Text | **reading role, new: 17/26 at 450**, 12 between paragraphs | white | charcoal |
| A list item | reading role, 20 in from the edge behind a 6 pt dot, 12 between items | white, ash dot | charcoal, muted dot |
| A reference | 15/22 at 500, 12 between; its identifier in the note colour | white, ash | charcoal, muted |
| Rule | one hairline, 32 above and 20 below, before the closing notes | hair-dark | hair-light |
| A link out | secondary pill, 56 tall, sized to its words | ash-20, white | tint-white, charcoal |

**Measure.** The column is SPEC's, x 24 to 366, so 342 wide. Measured line by line in the render, with each paragraph's last line left out, the reading role holds about 42 characters a line at 390 wide, with lines from 33 to 48; about 32 at 320 wide, from 22 to 40; and about 30 at 135% text, from 22 to 36. The text is set ragged, so short lines come before long words. That is inside the usual range for a phone, so the column is not narrowed and no second margin is introduced.

**Line height.** 26 on 17, a ratio of 1.53. SPEC's roles stop at 1.33 because they are labels. Prose of six to twelve lines a paragraph needs more.

**Length.** The Sleep entry is 1,628 pt, about three and a half screens of the 472 pt that show between the header row and the fade. The longest page drawn is the crisis page with the parent's lines, at 2,977. The page scrolls; nothing is paged, folded or truncated.

**The foot of a reading page.**

- **A pushed page in this area stops at the top of the dock line, y 606.** Its text fades out between 582 and 606, and from 606 down to the drawer the ground is solid. Nothing is behind the capsule, behind the disc, or in the gaps around them. This holds for the list pages under How we know and inside Family as well as for the reading pages.
- **This differs from SPEC 7 in two ways, and both are put to the owner (section 13, question 15).** SPEC's fade is 94% from 606 down, so a list passes faintly behind the dock line; draft 1 drew that, and prose showed through at about 1.2:1 in the gaps beside the capsule. And SPEC draws no fade when there is no capsule, keeping capture's lane clear instead; on the crisis page, which never has a capsule, that would mean either unreadable lines resting beside capture or a narrower column. Phone 34 draws SPEC's way for comparison.
- The cost is 78 pt of height on the crisis page, where the slot beside capture stays empty.
- A page ends with 40 pt of padding, so its last line stops 16 above the fade.
- The Library place itself (phones 1 and 2) is SPEC's place and keeps SPEC's own fade. Its five rows end well above it.

**What is on it.** No cards, no dividers between parts, no icons, no colour beyond the tokens above. Nothing is collapsed. Nothing is italic: the first build set a journal's name in italics, and SPEC has none, so a reference is one upright sentence.

**References are text, not links.** A reference can be selected and copied. It cannot be tapped. So a reference list adds no choice, and reading the evidence never leaves the app.

**Same as Lantern:** the frame, title, back pill, meta, Heading, pills, rows. The reading role is shared with `first-run-lock-backup.md`. **New:** the list item, the reference, the rule, the solid foot above, and the dial row in section 6.

**States that apply to every reading page:**

| State | What happens |
|---|---|
| Nothing running | The capsule is absent and capture stands alone. The page still stops at 606. Phones 21 to 25 show this frame |
| White places | Phones 11 and 35. Ground and text colours change; sizes and measure do not |
| 320 wide | Phone 28. Same sizes. More lines |
| Larger text | Phone 30 at about 135%, which is the largest size before the accessibility sizes. The page: text 23/34, headings 30/36, notes 20/26, title 43/50. SPEC 8 caps only the step sizes, so the title is not capped. The frame, as SPEC 8 and 11 say in words: the back pill and Me at 20/26, growing with their words; the capsule 88 tall, grown upward, its step at 23/28 narrowed to width 87.5 so it stays on one line, the task's name dropped; the Next line at 18/24 over 23/28, without "Rest of today" and with its chevron, 82 tall; the dock line 12 higher; tab labels still 12. The page then stops at 570. Sizes beyond this one are not drawn |
| A long title | Wraps, balanced, to two or three lines at 32/38. Never cut. Phone 15 has three lines |

## 4. The Library and "How we know"

### 4.1 Library (phones 1 and 2)

SPEC 12. Each row's second line is at 15/20, as SPEC 12 says and as the prototype draws it. SPEC 9.7 gives a list row's second line 13/18. Draft 1 drew 13/18 and called it SPEC 12 as written, which it was not. On this board every row's second line is a plain line of words, so every one is at 15/20 and a two-line row is 64 tall. Which size holds across the app is question 17.

| Part | Words | Notes |
|---|---|---|
| Place title | "Library" | 28/34 |
| Row 1 | "Sleep" over "Bedtimes, waking and winding down" | second lines are the prototype's, **proposed** (QUESTIONS 21) |
| Row 2 | "Exercise" over "Moving more, in small ways" | |
| Row 3 | "Mindfulness" over "Short practices, a few minutes each" | |
| Row 4 | "Thinking tools" over "If-then phrases and problem-solving" | |
| Row 5 | "How we know" over "The evidence, and how strong it is" | |

- **Choices: 3.** The list, the capsule, capture.
- **No row carries a tier,** a letter, a mark or a count. Rows are in SPEC's order and are never sorted by evidence.
- **States.** The list is fixed at five; there is no empty or single state. When domains are added (the brief sends growth here), it stays one list and scrolls under the fade.
- **Reading order:** "Library" (a heading), Me, the five rows, the capsule, Capture, the handle, tabs.
- **Same as Lantern:** everything but the second line's size, above. It is the Routines place without "Ran today" and without an add row.

### 4.2 How we know: two directions (phones 3, 5 and 6)

The real choice is where a tool's entry lives.

**Direction A, recommended (phone 3).** Each entry lives with its tool and is reached by "About this tool". How we know holds only what belongs to no single tool.

| Part | Words |
|---|---|
| Back pill | "Library" |
| Title | "How we know" |
| Notice | "Every tier here is a proposal. The rubric requires that a tier is assigned by someone other than the person who wrote the module, and that has not happened yet." (first build) |
| Row 1 | "What the words mean" over "The four phrases a tool can carry" (**both proposed**) |
| Row 2 | "What is not here" over "Things people ask about that this app does not include, and why." (first build, its last sentence left off the row) |
| Row 3 | "Is a formal assessment worth seeking?" over "The screening questions are being checked" (both first build) |

- **Choices: 3.** The list, the capsule, capture.
- **Cost:** there is no one page listing every entry. A person reads about a tool at the tool.

**Direction B (phones 5 and 6).** The same page with a fourth row, "About each tool" (**proposed**) over "What each tool is for, what the evidence says, and what it will not do." (first build). It opens a list of the adult entries by name, in build order.

- **Cost:** two routes to every entry and one more page that holds nothing of its own. The list must leave out Medication and Family, or name them outside their doors. A list of tools one tap from a page about tiers is the place a ranking would grow.

**Recommendation: A.** The brief asks for the tier "where a person decides to use it". That place is the tool.

**Reading order (A):** Back to Library, Me, "How we know" (a heading), the notice, the three rows, the capsule, Capture, the handle, tabs.

### 4.3 What the words mean (phone 4)

| Part | Words |
|---|---|
| Back pill | "How we know" |
| Title | "What the words mean" (**proposed**) |
| Lead | "Every tool carries one of four phrases. Three of them say how far trials support it. The fourth says that people report it helps, and that no trial has tested it. None is a mark out of anything, and a tool is not better for you because of its phrase." (**proposed**) |
| 1 | "Established. This is based on treatments with repeated trial evidence in adults with ADHD." |
| 2 | "Promising. There is trial evidence for this in adults with ADHD, but the studies are small or have methodological weaknesses. Treat it as worth trying, not as proven." |
| 3 | "Plausible. This tool comes from techniques used in evidence-based treatment, but this specific tool has not itself been tested in trials. Some people find it useful." |
| 4 | "Widely used. Many people with ADHD say this helps them. It has not been tested in trials." (ADR-044's draft, not yet confirmed) |
| Rule, then notice | The proposal notice, as on How we know |

- **How a tier is drawn, everywhere.** It is the whole sentence, set as prose. Its opening word is at weight 650 and the rest at the weight of the text around it. The word never appears without its sentence. There is no letter, badge, colour, icon, scale, or order of merit, in any list or on any row.
- The four are in the rubric's order because that is the order of the sentences' own claims. No tool is listed under them.
- **"Widely used" never borrows the word "evidence"** (the brief, and ADR-043 decision 5). Draft 1's lead said every phrase "is about the evidence", and its row listed the four words under "how strong it is", which did borrow it. The lead and the row are reworded. One borrowing is left and is the owner's: the Library row "How we know" over "The evidence, and how strong it is" is the prototype's, and a fourth-tier tool will sit behind it (question 13).
- **Choices: 2.** The capsule and capture.
- **Reading order:** Back to How we know, Me, the title (a heading), the lead, the four sentences, the notice, the capsule, Capture, the handle, tabs.

### 4.4 What is not here (phones 14, 15 and 16)

**The list (phone 14).**

| Part | Words |
|---|---|
| Back pill | "How we know" |
| Title | "What is not here" |
| Line | "Things people ask about that this app does not include, and why. Each was considered." |
| Rows | "Brain training and working-memory games"; "Neurofeedback"; "Elimination diets and supplements"; "\"Which ADHD type are you\" quizzes"; "Anything that says it rewires, retrains or cures"; "Anything that works out a dose" |

- All first build. Titles wrap to two lines; a wrapped row is 66 tall.
- **Choices: 3.** The list, the capsule, capture.

**An exclusion (phones 15 and 16).** The reading page with the exclusion's name as its title and four parts: "What it is", "What the evidence says", "What would change this", "References". It has no tier and no context line, because nothing was built.

- **References, many or some:** the list, then "These references have not been checked against the originals."
- **References, none (phone 16):** "No reference is claimed for this. It is a scope decision, not an evidence one." stands in place of the list.
- **Choices: 2.**
- **Reading order:** Back to What is not here, Me, the title (a heading), each part's heading and text in order, References, the capsule, Capture, the handle, tabs.

### 4.5 Is a formal assessment worth seeking? (phone 17)

No instrument ships (ADR-023), so the page is its unavailable state and nothing else.

| Part | Words |
|---|---|
| Back pill | "How we know" |
| Title | "Is a formal assessment worth seeking?" |
| Heading, text | "The screening questions are being checked", then the first build's paragraph beginning "A screening instrument is only worth anything in its own published wording" |
| Heading, list | "What seeking an assessment involves", then the first build's four points |

- Nothing is asked, scored or stored. **Choices: 2.**
- If an instrument is ever offered, its screens are a new piece of work under `03-scope.md`'s presentation rules. They are not designed here.

## 5. A tool's evidence

### 5.1 The tier where a person decides (phone 7, drawn for position)

The tool's page belongs to its own area. Three lines on it belong to this one. The page is titled as its Library row is, "Mindfulness"; the first build's name was "Mindfulness practice" (question 14).

| Part | Rule |
|---|---|
| The tier sentence | In full, as text of its own, at meta 15/20 directly under the tool's summary. Its opening word at 650 in the title colour. It comes before anything on the page can be started, switched on or answered |
| The proposal line | "Every tier here is a proposal.", the first sentence of the first build's notice, at meta 15/20, 4 under the tier sentence. The whole notice is on the entry, one tap away |
| "About this tool" | A row with a chevron. Second line: "What it is, what the evidence says, and what it will not do" (**both proposed**, the words the medication-sleep board already uses) |

- This holds for a tool with a door and a question (Medication, the Family tools) and for one with none (Sleep, Mindfulness).
- **One difference to settle.** The medication-sleep board draws the tier at a door as text, which matches this, and inside Sleep as the second line of "About this tool" at 13/18, which does not. A four-line sentence at 13/18 is the least readable form of the most important sentence on the page. The recommendation is the rule above for every tool.
- A tool that carries a lower tier than its group says so on itself in the same way (first build, ADR-025).

### 5.2 The entry: two directions (phones 8 to 13)

**Direction A, recommended (phones 8, 9, 10, 11, 13).** One reading page.

| Part | Words (Sleep) |
|---|---|
| Back pill | The tool's name: "Sleep" |
| Title | "About this tool" (**proposed**) |
| Context line | "Sleep" |
| Tier | "Promising. There is trial evidence for this in adults with ADHD, but the studies are small or have methodological weaknesses. Treat it as worth trying, not as proven." |
| Notice | "Every tier here is a proposal. …" |
| Heading, text | "What it is" |
| Heading, text | "What the evidence says" |
| Heading, text | "What it will not do" |
| Heading, list (some entries) | "Tools here that carry less than the module does": each tool's name at 650, then its tier sentence. Described, not drawn |
| Heading, list | "References": authors (year). Title. Venue. Identifier |
| Note | "These references have not been checked against the originals.", or "References checked against the originals in {when}." once someone has |
| Note | "Reviewed 2026-09. Next review 2027-03." |

- **Order of honesty.** The tier leads and the proposal notice sits directly under it, so nobody reads the sentence without also reading that it is unconfirmed. This holds wherever a tier is assigned to something: in full on an entry and on a guidance page, and as its first sentence on a tool's first page (5.1). The other boards that draw a tier at a door should carry the same line. "What the words mean" defines the phrases and assigns none; it carries the notice at its foot. The unchecked line follows the references, where the first build put it.
- **The heading says which tool.** Every entry is titled "About this tool", with the tool's name as the quiet line under it. So that the headings differ for a screen reader's rotor, the title is spoken with the name, "About this tool: Sleep", and the context line is not read a second time. Whether the tool's name should be the visible title instead is question 18.
- **Choices: 2.** The capsule and capture. The page has no control of its own.
- **Cost:** length. About three and a half screens for Sleep, four for the longest entry drawn (1,884 pt).
- **Reading order:** Back to Sleep, Me, "About this tool" (a heading), "Sleep", the tier sentence, the notice, then each part as a heading and its text, the references as a list, the two closing notes, the capsule, Capture, the handle, tabs. Each part heading is a heading, so the rotor steps part to part.

**Direction B (phone 12).** The tier, the notice and "What it is", then three rows: "What the evidence says", "What it will not do", "References" over the review dates. Each opens its own page.

- **Gain:** less text at once; the first page is about a screen and a half.
- **Choices: 3.** The three rows as one list, the capsule, capture.
- **Cost:** three more pages and a fourth tap to the limits. "What it will not do" goes behind a row, and the module contract says an entry is never without it. A person can come away with the tier and the description and nothing else.

**Recommendation: A.** The headings already do the folding's job without hiding anything.

**The entry behind a door (phone 13).** The same page for "What we have noticed", reached inside Family. The tier sentence is the Family one: "Established. This is based on treatments with repeated trial evidence in children with ADHD and their parents." The parent reads it. It is not in the Library tab and not on the child's surface. The medication log's entry is the same page behind the Medication door, with `src/modules/medication/library.ts` unchanged.

**The fourth tier's entry.** None exists yet. The brief requires such an entry to name the independent first-person sources it rests on. That needs one more part, between "What the evidence says" and "What it will not do", headed "Who says so" (**proposed**). It is not drawn, because no sources have been gathered and none may be invented.

## 6. If things are bad right now (phones 21 to 25, 29, 31 to 35)

Me's first row, and the help pill on the lock and on first run. The reading page, with one new row.

| Part | Words |
|---|---|
| Back pill | "Me" |
| Title | "If things are bad right now" |
| Text | "Adnotia cannot help in a crisis. It is a notebook. It has no connection to anyone and nobody is reading what you write in it." |
| Text at 650 | "If you are in immediate danger, call your local emergency number." |
| Note | "If you do not know it, it is worth looking up now rather than later. In much of Europe it is 112, in the UK 999, in the US and Canada 911, in Australia 000." |
| Heading, note | "Somewhere to talk"; "A few lines that are free and answered by a person." |
| Five dial rows | Samaritans, 116 123; Suicide and Crisis Lifeline, 988; Lifeline, 13 11 14; Need to talk?, 1737; Emotional support helplines, 116 123. Each with its place and note |
| Heading, text | "Somewhere else, or none of these fit"; "findahelpline.com lists free lines by country. Opening it leaves Adnotia and uses the internet; nothing about you goes with you." |
| Link out | "Open findahelpline.com" |
| Rule, notes | "This list was last checked in 2026-09."; "These numbers have not yet been confirmed against each organisation's own site. Treat your local emergency number as the reliable one." |

All first build, in the first build's order. The emphasis is this design's: "Adnotia cannot help in a crisis" is white at 17/26 and the emergency numbers are ash at 15/20, the quietest text on the first screen (question 7). QUESTIONS 15 asks whether the prototype's order should stand instead; that stays the owner's.

**The dial row (new).**

- Who answers, at 17/22 and 600. Under it the place, then the note, each at 15/20.
- The number in a pill at the right: 44 tall, ash-20 on charcoal (tint-white on white), figures at 17/22 and 650, never wrapped or cut.
- The whole row is one link. It hands the number to the phone's own dialler. What the phone does next is the phone's.
- Spoken as "Samaritans, 116 123. United Kingdom and Ireland. Free, day or night. You do not have to be suicidal to call.", a link.
- **Under 360 wide, or at larger text,** the pill sits under the words at the left edge (phones 29 and 31), and grows to 52 tall at 135%. The board switches this by the width itself.
- **On white places** the pill is tint-white with charcoal figures, and the place and the note are muted (phone 35).
- A line with no number ("Your local child protection or social services line", "Varies") is the same row with no pill, and is not a link.
- The emergency numbers in the note are text, not links: the app does not know which country it is in, and a mistaken tap there rings an emergency service.

**What the page never shows.**

- No capsule, no minutes, no bar, even while something runs (SPEC 4 and 12). Capture stays.
- **The Next line reads "Next" without "· in 25 min"** on this page and any page under it (**proposed**; QUESTIONS 15 asks whether the countdown counts as a timer, and this is the cautious reading).
- It asks nothing, records nothing and reacts to nothing. It is the same page whatever the person has written.

**Choices: 3.** The dial rows as one list, the link out, capture.

**The foot.** The page stops at 606 like every pushed page here (section 3), though it never has a capsule. Draft 1 drew SPEC's 94% fade across the full width, which left Samaritans' place, note and number resting beside capture at about 1.2:1. Phone 34 draws SPEC 7 as written instead: no fade, the page reaching the drawer at 684, and the whole column ending at x 286 so nothing passes beside or under the disc. That gives 78 pt more height and costs about 30 characters a line and a page 324 pt longer. Not recommended; question 15.

**One thing the render shows and no order fixes.** Inside the frame, at the default text size, the first line's name is on the first screen and its number is not: the name is at 571 to 593 and the pill at 592 to 636, under the fade that starts at 582 (phone 21). The page needs one small scroll to reach a number. Question 7 puts this to the owner. Before unlocking there is no frame, and three numbers are on the first screen (phone 32).

### Before unlocking, and on first run (phones 32 and 33)

`first-run-lock-backup.md` puts this page one tap from the lock and from first run, without the passcode, and says it holds nothing of the person's. Draft 1 drew it only as a page under Me, where it carried Me, the tabs, capture and the Next line with the person's own task. This is the state that was missing.

| Part | Before unlocking or setting up |
|---|---|
| Frame | None: no tabs, no Me, no capture, no capsule, no drawer and no Next line. Each would show or reach what is locked |
| Header row | One back pill at x 24, reading "Back" (**proposed**). It returns to the lock or to first run. It does not name the lock: "Unlock" on a pill would read as the action |
| Words | The page of the table above, unchanged, to its last note |
| Lines | The general five only. **The parent's lines never show here, under either direction below,** because they would tell anyone holding the phone that Family is in use |
| Ground | Charcoal, as the lock is. The places setting is the person's and is not read before unlocking |
| Foot | The page runs to the foot of the screen, 810, and fades out over its last 24 pt above the home indicator |
| The link out and the dial rows | Unchanged. Neither holds anything of the person's |

- **Choices: 2.** The dial rows as one list, and the link out. Back is the frame's.
- **Android's back** returns to the lock or to first run, as the pill does.
- **Reading order:** Back, the title (a heading), then the page as below, without Capture, the handle or the tabs.
- Nothing is recorded: not that the page was opened, and not from where.

**Reading order, inside the frame:** Back to Me, Me, the title (a heading), the three opening paragraphs, "Somewhere to talk" (a heading), its note, the five lines, "Somewhere else, or none of these fit" (a heading), its text, Open findahelpline.com, the two closing notes, Capture, the handle, tabs.

### The parent's lines: two directions (phones 24 and 25)

The first build showed three more groups when the space was Family. There are no spaces now.

**Direction A, recommended (phone 24).** Once Family is in use and the app is unlocked, the three groups follow the general lines on the same page, in the first build's order and words: "Lines for you", "If you are worried about a child's safety", "Lines a child can ring themselves". "Somewhere else, or none of these fit" and its link out come after all four groups, where the first build had them; draft 1 set the link out between the general lines and the parent's. The closing notes gain "Nothing in this app reads what you have written and decides whether a child is at risk. No entry sets anything off, and this page is the same page for every family whatever is in the log. It is here because it is always here."

- **Cost:** length, 2,977 pt. The top of the page is the same for everyone, so the emergency number and the general lines do not move.
- **Choices: 3:** the dial rows, the link out, capture. The rows are one uninterrupted run in four headed groups, with each group's sentence under its heading, and SPEC 3 counts the sections of one list once. Counted group by group it is six: four lists, the link out and capture. Which reading holds is question 10.
- No new words.

**Direction B (phone 25).** One row after the link out, "If this is about a child" over "Lines for you, and for a child's safety" (**both proposed**), opens a second page with the three groups.

- **Cost:** new wording nobody has written, a fourth choice, and one more tap between a parent worried about a child and the number. The row would also have to be absent before unlocking.

**Recommendation: A.** What switches the groups on (Family opened once, or a child profile existing) is the Family area's to say. Nothing from this page appears on the child's surface under either direction.

## 7. About (phones 26 and 27)

Me's last row. The reading page.

| Part | Words | Source |
|---|---|---|
| Back pill | "Me" | |
| Title | "About Adnotia" | first build |
| Text | "Tools for adults with ADHD, and for parents of children who may have it, built on treatments with published evidence and honest about how strong that evidence is. It records what you tell it about your own days and makes that easier to use — by you, and where you choose, by the people who treat you." | **proposed**: the first build's sentence without "Free, open-source" and with parents added |
| Heading, five points | "What it is not"; "It does not diagnose. …" to "It is not a substitute for a clinician, a therapist or a coach." | first build |
| Heading | "What happens to what you write" | first build |
| Point 1 | "There is no server and no account. Nothing you enter leaves this device, including anonymised or aggregated versions of it, because there is nothing in the app that could send it." | first build |
| Point 2 | "There is no analytics of any kind and no advertising. The app's own code makes no request to anything." | **proposed**: the first build said "no third-party request of any kind", which a store purchase would make untrue |
| Point 3 | "A passcode, if you set one, encrypts everything on this device with a key worked out from the code you chose. It cannot be recovered." | first build |
| Point 4 | "Backups are yours to make, encrypted with a passphrase you choose, and restorable onto any copy of the app." | first build |
| Point 5 | "The app asks the phone to leave it out of the phone's own cloud backup, so the only copy is the one on this phone. Deleting the app deletes all of it, and so does losing the phone without a backup you made." | **proposed**: replaces "Clearing your browser data deletes all of it." |
| Heading, text | "Checking any of this"; "The source is public, so none of the promises above has to be taken on trust. …" | first build |
| Link out | "Read the source" | first build |
| Note | "Opening this leaves Adnotia and uses the internet." | **proposed**: the first build's line said "either of these" for two links |
| Rule, note | "In development. This is an unreleased version. Breaking changes are possible." | first build's notice, without its changelog link |

- **Left off, as browser-only:** "What a browser extension can see", "The website is a different thing from the app", "Your data belongs to the address, not to the app", "The one-file version", and "Releases and downloads".
- **Choices: 3.** The link out, the capsule, capture.
- **Reading order:** Back to Me, Me, the title (a heading), the text, each heading with its points, Read the source, its note, the closing note, the capsule, Capture, the handle, tabs.
- **Not drawn:** what is paid and what never is, and a version number. Neither has words or facts yet.

## 8. Parent guidance, inside Family (phones 18, 19 and 20)

These pages are the parent's, behind the Family door. Where the list hangs on Family's own page is the Family area's.

**The list (phone 18).**

| Part | Words |
|---|---|
| Back pill | "Family" |
| Title | "Before a form, or instead of one" |
| Line | "What an assessment actually involves, and what to do at the ages no validated form covers." |
| Rows | "What an assessment involves"; "If they are under six"; "If they are thirteen or older"; "Talking to the school" |

- All first build. The first build's "Read" at the end of each row is replaced by the chevron every Lantern row has.
- **Choices: 3.** Nothing routes by the child's age band, and nothing reads the log.

**A page (phones 19 and 20).** The reading page: title, the first build's opening line as text, its points and sections, then a rule, the tier sentence for children and parents, the proposal notice in full, "References" and the unchecked line.

- The back pill reads "Before a form" (**proposed**): the list's full title does not fit a pill.
- **Choices: 2.**
- The words are unchanged and no clinician has read them.
- Medication takes no part in any of them.

## 9. Left out

- **The fourth-tier entry.** No entry and no sources exist.
- **"Tools here that carry less than the module does".** Described in 5.2 and never drawn or measured. The one entry that has it, planning, has an evidence paragraph ADR-044 records as wrong.
- **The medication log's entry behind its door.** `medication-sleep.md` hands it to this area. It is the page of phone 8 with `src/modules/medication/library.ts` unchanged; it is not drawn here, so its length and its "Tools here" part are unmeasured.
- **The other entries, exclusions and guidance pages.** Each is the same page with other words: five more exclusions, three more guidance pages, and the entries for exercise, mindfulness, planning, preparation, routines and the child's tools.
- **The second page of crisis direction B.** It is the three groups of phone 24 on a page of their own.
- **Larger text beyond about 135%,** on every page; and the frame at larger text on white places.
- **Me.** Drawn on the medication-sleep board. Settings, Medication and Family belong to other areas.
- **White variants** beyond phones 2, 11 and 35. Every page follows the same swaps.
- **Search in the Library.** Five rows do not need it. If the Library grows past a screen, that is a new question.
- **Printing an entry,** a left-handed dock, landscape and right-to-left text.
- **Checks only a phone can make:** VoiceOver and TalkBack on real devices, what each platform does when a dial link is tapped, whether a dial link works before unlocking on both platforms, and Dynamic Type beyond the one size drawn.

## 10. Measured in the render

Measured in Chromium at device scale 2 from `library.html`, across all 35 phones. The script is kept outside the repository. Since draft 1 it also checks targets in the header row and the contrast of text hidden from screen readers, which it used to skip.

| Check | Result |
|---|---|
| Requests other than local files | 0. Instrument Sans loaded from `src/bench/fonts` |
| Text under 12 px | None. The smallest text is the tab label at 12; the smallest on a page is 15/20 |
| Targets under 44 pt | None, the header row included. Rows are 44 or more, dial rows 62 or more, link pills 56 |
| Contrast under 4.5:1 | None. Pairs used: white on charcoal 15.3; ash on charcoal 6.9; white on ash-20 10.4; charcoal on white 15.3; muted on white 6.8; charcoal on tint-white 13.2 |
| Text resting behind the dock line | None on a pushed page: the page stops at 606. Text between 582 and 606 is fading out as it scrolls, as on every Lantern place |
| Choices | 2 on 15 phones, 3 on 19, 4 on one (crisis direction B, phone 25). Never more. The count takes a run of rows as one list |
| Characters a line, reading role | Line by line, last lines left out. 390 wide: 33 to 48, mean 42. 320 wide: 22 to 40, mean 32 to 35. 135% text: 22 to 36, mean 29 to 30. The lane alternative (phone 34): 25 to 36, mean 31 |
| Child's surface | None in this area |

## 11. Shots

| File | Phone |
|---|---|
| `library-01-library` | Library |
| `library-02-library-white` | Library, white places |
| `library-03-how-we-know-a` | How we know, direction A |
| `library-04-the-words` | What the words mean |
| `library-05-how-we-know-b` | How we know, direction B |
| `library-06-about-each-tool-b` | About each tool, direction B |
| `library-07-tool-first-page` | A tool's first page, for position |
| `library-08-entry-a-top` | An entry, direction A |
| `library-09-entry-a-middle` | An entry, further down |
| `library-10-entry-a-end` | An entry, the end |
| `library-11-entry-white` | An entry, white places |
| `library-12-entry-b` | An entry, direction B |
| `library-13-entry-family` | An entry behind the Family door |
| `library-14-what-is-not-here` | What is not here |
| `library-15-exclusion` | An exclusion |
| `library-16-exclusion-no-reference` | An exclusion with no reference |
| `library-17-assessment` | Is a formal assessment worth seeking? |
| `library-18-guidance-list` | Parent guidance, inside Family |
| `library-19-guidance-page` | A guidance page |
| `library-20-guidance-end` | A guidance page, the end |
| `library-21-crisis-top` | If things are bad right now |
| `library-22-crisis-lines` | The lines |
| `library-23-crisis-end` | The end of the page |
| `library-24-crisis-family-a` | With Family on, direction A |
| `library-25-crisis-family-b` | With Family on, direction B |
| `library-26-about` | About |
| `library-27-about-end` | About, the end |
| `library-28-entry-320` | An entry at 320 wide |
| `library-29-crisis-320` | The lines at 320 wide |
| `library-30-entry-larger-text` | An entry, larger text, with the frame scaled |
| `library-31-crisis-larger-text` | The lines, larger text, with the frame scaled |
| `library-32-crisis-before-unlock` | The crisis page opened from the lock or first run |
| `library-33-crisis-before-unlock-end` | The same, the end |
| `library-34-crisis-lane` | The alternative foot: capture's lane, SPEC 7 as written |
| `library-35-crisis-white` | The lines, white places |
| `library-board` | The whole board |

## 12. Proposed wording, for the owner

**Nothing in this area is shown to a child or printed for a clinician,** so no new word here is one a child or a clinician would read. Three groups of wording are read by a parent, inside Family or on the crisis page; they are marked. Everything below is proposed and none of it is settled.

| Words | Where | Read by |
|---|---|---|
| "Bedtimes, waking and winding down"; "Moving more, in small ways"; "Short practices, a few minutes each"; "If-then phrases and problem-solving"; "The evidence, and how strong it is" | Library rows (the prototype's; QUESTIONS 21). The last one says "evidence" over a place that will also hold "Widely used" tools | The person |
| "What the words mean" | Row and page title | The person |
| "The four phrases a tool can carry" | Second line of that row. New in draft 2 | The person |
| "Every tool carries one of four phrases. Three of them say how far trials support it. The fourth says that people report it helps, and that no trial has tested it. None is a mark out of anything, and a tool is not better for you because of its phrase." | What the words mean. New in draft 2, so that "Widely used" does not borrow "evidence" | The person |
| "Widely used. Many people with ADHD say this helps them. It has not been tested in trials." | What the words mean (ADR-044's draft) | The person |
| "Things people ask about that this app does not include, and why." | How we know, row 2 (the first build's line, shortened) | The person |
| "About this tool" | Row on a tool; the entry's title | The person; a parent in Family |
| "What it is, what the evidence says, and what it will not do" | Second line of that row | The person; a parent |
| "Every tier here is a proposal." | A tool's first page, under the tier sentence. The first build's sentence; using it alone there is new in draft 2 | The person; a parent in Family |
| "About each tool" | Direction B only | The person |
| "Who says so" | Part heading for a fourth-tier entry; not drawn | The person |
| "Before a form" | Back pill on a guidance page | A parent |
| "Back" | The pill on the crisis page before unlocking and on first run. New in draft 2 | Anyone holding the phone |
| "Next" (without "· in 25 min") | The handle on the crisis page | The person |
| "If this is about a child"; "Lines for you, and for a child's safety" | Crisis page, direction B only | A parent |
| "Tools for adults with ADHD, and for parents of children who may have it, built on treatments with published evidence and honest about how strong that evidence is. It records what you tell it about your own days and makes that easier to use — by you, and where you choose, by the people who treat you." | About | The person |
| "There is no analytics of any kind and no advertising. The app's own code makes no request to anything." | About | The person |
| "The app asks the phone to leave it out of the phone's own cloud backup, so the only copy is the one on this phone. Deleting the app deletes all of it, and so does losing the phone without a backup you made." | About | The person |
| "Opening this leaves Adnotia and uses the internet." | About, under the link | The person |
| "Back to Library" and the like; "About this tool: Sleep" as the entry's spoken heading | Spoken labels | Screen reader users |
| "Sit for a few minutes" over "Pick one, read the steps, start the timer."; the page title "Mindfulness" | Phone 7, for position only; the tool is another area's | The person |

**First-build wording drawn unchanged that no longer fits.** None was altered. Each needs the owner.

| Words | Where | Why |
|---|---|---|
| "… the person who wrote the module …" | The proposal notice, on How we know, every entry and every guidance page | "Module" is the build's word, not the person's |
| "The medication log exists to bring your own record to the person who prescribes …" | Exclusion "Anything that works out a dose", in the open Library (phone 16) | Names Medication outside its door. It is the one drawn screen that breaks SPEC 12 (QUESTIONS 19) |
| "… the one instrument here that is validated, the ASRS …" | Exclusion on "type" quizzes | No instrument is here (ADR-023) |
| "… a 2025 network meta-analysis of 37 trials found it the most effective non-pharmacological approach …" and "there is no sound and no notification anywhere in this app" | The planning entry | ADR-044 records the first as wrong; alerts a person sets make the second untrue. Not drawn for that reason |
| "… the same idea as the daily log this app offers adults" and "the Library says which one is usually used" | Entry for "What we have noticed" (phone 13) | Points at Medication from inside Family, and at a Library statement that does not exist |
| "The log in this space is for collecting exactly that." | Guidance, "If they are under six" | There are no spaces now |
| "Nothing you enter leaves this device, including anonymised or aggregated versions of it, because there is nothing in the app that could send it." | About, point 1 (phone 27) | The phone app has an encrypted export through the share sheet, dial links and two links out, and the owner may choose cloud backup (ADR-043, ADR-044). "Nothing that could send it" is no longer exactly true |
| "Call or text." | Two crisis lines | The row offers a call only |
| "Reviewed 2026-09. Next review 2027-03." and "This list was last checked in 2026-09." | Every entry; the crisis page | Dates as the build stores them, not as a person says them |
| "Moving" and "Mindfulness practice" | The first build's names for two entries | Lantern's rows say "Exercise" and "Mindfulness", and the board now draws those, so a row opens a page of the same name |

## 13. Questions for the owner

1. **Where entries live.** With each tool (A), or also in a list under How we know (B)?
2. **The entry.** One page read top to bottom (A), or its parts folded into rows (B)?
3. **Charcoal or white, for reading (QUESTIONS 46).** This area is the only long reading in the app, so it is where the answer shows most. Phones 8 and 11 are the same page both ways. The recommendation is that reading pages follow the places setting and never get a setting of their own. Nothing in the app may say either ground helps attention, and nothing here does.
4. **The reading role.** Is 17/26 at 450, white on charcoal and charcoal on white, accepted as a type role? The alternative on charcoal is ash for the text, which is softer and makes the whole page read as a footnote. Lines run from 33 to 48 characters at 390 wide.
5. **The tier on a tool's first page.** Text of its own at 15/20 under the summary, on every tool, as section 5.1 recommends?
6. **The proposal notice.** Should it stand under the tier wherever a tier is assigned, until a second reader exists: in full on an entry and a guidance page, and as "Every tier here is a proposal." on a tool's first page? And may "module" be reworded?
7. **The crisis page's order and emphasis (QUESTIONS 15).** Drawn in the first build's order. Inside the frame no number is on the first screen at the default text size. Should "Somewhere to talk" move above the emergency note, or is one short scroll acceptable? And should the emergency numbers, now the quietest text on the first screen, be set as strongly as "Adnotia cannot help in a crisis"?
8. **The Next line on the crisis page.** "Next" without the countdown, as drawn?
9. **"Call or text."** Should a line that takes texts offer a second link, or should the note change?
10. **The parent's lines.** On the same page once Family is in use (A), or behind a row (B)? What counts as Family being in use? And does a run of dial rows in four headed groups count as one list under SPEC 3, which makes three choices, or as four, which makes six and would rule direction A out?
11. **Exclusions that name Medication and the ASRS.** Reword, or accept the names in the open Library?
12. **About.** The three proposed sentences; the first build's "nothing in the app that could send it", now that there is an export and links out; whether About says what is paid and what never is; whether it names Medication and Family; one link out or two; how the version is shown.
13. **The fourth tier.** Confirm its sentence, the lead on "What the words mean" and the heading "Who says so", and say what its first entries are. Should the Library row "How we know" keep "The evidence, and how strong it is", or lose the word "evidence", since "Widely used" may never borrow it?
14. **Names.** "Exercise" or "Moving"; "Mindfulness" or "Mindfulness practice"; and where "Planning and getting started" and "Preparing for an assessment" live under Lantern's five rows.
15. **The foot of a pushed page.** Stopped at 606 with a solid ground below, on every pushed page here, the crisis page included, as drawn? Or SPEC 7 as written: a 94% fade behind a capsule, and with no capsule no fade and a column that ends at x 286 (phone 34)? If the solid foot is accepted, should SPEC 7 take it for every pushed page in the app?
16. **The assessment page.** Keep "What seeking an assessment involves" on it while no questions are offered?
17. **A row's second line.** SPEC 12 says 15/20 for the Library and SPEC 9.7 says 13/18 for lists. This board uses 15/20 wherever the line is words. One size for the app, or the two as they stand?
18. **The entry's title.** "About this tool" over the tool's name in ash, as SPEC 9.10 has it, or the tool's name as the title?
19. **Two controls reading "Me".** On a page under Me, the back pill and the Me pill both say "Me" (phones 21 to 27, and the same on the other boards). Voice Control names match visible words, so "Me" is ambiguous there. Should the back pill read something else on those pages?
20. **Before unlocking.** Is "Back" right for the pill? Confirm that the page before unlocking is always charcoal, shows the general lines only, and keeps the link out. This goes with question 10 of `first-run-lock-backup.md`.
21. **Larger text.** The frame at about 135% is drawn from SPEC 8 and 11's words: the capsule at 88 with its step narrowed to width 87.5 to stay on one line. A longer step would have to wrap or be cut inside 88. Is one line, narrowed, the rule?

For a qualified person, not the owner: the crisis numbers are still unconfirmed, no clinician has read the guidance pages, and no tier has a second reader. The pages say the first and third in the first build's words.
