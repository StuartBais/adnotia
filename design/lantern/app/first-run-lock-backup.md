# Lantern: first run, the lock and backups

Status: draft 3 · 17 December 2026 · Extends `design/lantern/SPEC.md`. Accepted by delegation (ADR-048, ADR-049).

The board is `first-run-lock-backup.html`, and its renders are `shots/first-run-lock-backup-*.png`. Units are points on a 390 × 844 screen, as in SPEC. Nothing here assumes how the phone apps are built.

Draft 3 applies the answers of 17 December 2026 in `design/lantern/QUESTIONS.md`. Each stands until the owner says otherwise, and an answer the owner overturns takes its change here with it. "Answer 132" below means the answer under question 132 there. Section 16 says which answer settled each of this area's questions.

**Changed in draft 3, from the answers.**

- First run is one page, the lock is a field and the phone's own number pad, and Settings is an index (answers 132, 133 and 134). The directions not chosen were drawn and set aside, and git history holds them: the first build's three steps (phones 3 to 5), the app's own keypad (phone 8), Settings as one long page (phone 13), the backup line on Today (phone 30) and a passcode step before Delete everything (phone 47). Their shots are deleted.
- The lock's sentence ends "Adnotia sends nothing anywhere." (answer 67).
- The fortnightly line lives on Me only and gives a date, not a count of days (answer 135).
- The phone's own unlock is offered, off until turned on, and the passcode itself is still typed on set occasions (answer 136; phone 50 is new).
- "After five minutes away" is the default for when the app locks, and first in its list (answer 137).
- With a passcode set, the phone's Lock Screen shows no words unless the person turns them on with one switch on the Passcode page (answer 139; phone 52 is new).
- The Backups page gains one line once a child has been added (answer 66; phone 51 is new).
- "Six digits or more." on both passcode sheets (answer 146).
- Delete everything is one sheet, with or without a passcode (answer 145).
- A long page ends on a drawn edge, not a fade (answer 68). A second line that is words is 15/20 (answer 76). No tab is current on Me or under it, and a first-level back pill reads "Back" (answer 72). The page behind a sheet dims (answer 71).
- Phones 50 to 52 are new. No phone changed its number.

**Built, 23 December 2026, in the prototype.** The lock, its forgotten page, Settings and
the pages under it except Reminders, the backup and restore sheets, the line on Me, and
Your data. Section 6's phone unlock and Lock Screen switch are not: a web page can do
neither. First run is not either: the prototype opens on Home and asks nothing (ADR-058).
`docs/decisions/ADR-060-a-passcode-and-backups-in-the-prototype.md` says where the words
and the behaviour differ because it is a page.

This area covers what the app says the first time it opens, the lock and its passcode, saving and restoring a backup, what the person is told about the phone's own cloud backup, the fortnightly backup line, the moment the phone's permission for alerts is asked, deleting a tool's data and deleting everything, and how Me and Settings hold all of it.

## 1. What is settled elsewhere and only followed here

- **The frame, tokens, type and components** are SPEC's. The board uses `board.html`'s stylesheet and adds to it. The reading role (17/26 at 450) and the page under a back pill are the Library board's.
- **The rules of the passcode and the backup** are the first build's: digits only, six or more; a backup passphrase of 12 characters or more that passes ADR-041's five checks, chosen for each backup and separate from the passcode; a restore that merges and never replaces; a wrong passphrase or passcode changes nothing; neither can be recovered.
- **The words** are the first build's wherever it had them. Every sentence that is not is marked **proposed** below and listed in section 15. A first-build sentence that named the browser, or that a phone makes untrue, is replaced and the replacement is proposed. "Proposed" here means new wording, accepted by delegation to build on, and still the owner's to read.
- **The app asks the phone to leave its data out of the phone's own cloud backup, and there is no switch for it** (ADR-044 decision 3, brief "The phone"). That is a request the phone may not honour, so no screen says the copy is left out (ADR-055). There is no cloud backup inside the app; one would be a new decision record first (answer 66).
- **The app is charcoal, with no switch** (answer 46). Phone 14 is the white look, kept as the alternative not taken.
- **The app opens empty.** The real app holds no example data and no made-up tasks (answer 45).
- **Alerts are only the ones a person sets or starts** (ADR-044 decision 2). Whether a device-only app can schedule them on both platforms is still to be checked in the build, so nothing here is a promise.
- **Medication and Family stay behind their doors.** Their data is deleted there. Neither word appears on any page in this area except Me's own two rows, which are SPEC's and read the same on and off (answer 69).
- **Nothing here is shown to a child or printed for a clinician.** The child's gate is the Family area's: it takes the app's passcode, typed, and the phone's own unlock never opens it (answer 119).
- **The app's mark is not drawn inside the app** (SPEC 9), so the lock screen has no logo, unlike the first build's.

## 2. The map

| Page | Reached from | Taps from anywhere |
|---|---|---|
| First run | Opening the app the first time | 0, once |
| The lock | Opening the app when a passcode is set | 0 |
| If the passcode is forgotten | The lock, "Forgotten it?" | 1 from the lock |
| Start again | That page; "Your data could not be opened" | 2 from the lock; 1 from the failure |
| If things are bad right now | Me, first row; the header pill on first run and on the lock | 2; 1 from first run and the lock |
| Settings | Me, second row | 2 |
| Passcode | Settings | 3 |
| Set, change or remove a passcode | Passcode | 4 |
| When it locks | Passcode | 4 |
| Backups | Settings | 3 |
| Save a backup | Backups; or the fortnightly line on Me | 4; 2 from the line |
| Restore from a backup | Backups; or first run | 4; 1 from first run |
| Reminders | Settings | 3 |
| The permission sentence | The first time a reminder or a timer warning is set | 0, once |
| Your data | Settings | 3 |
| Delete one tool's data, delete everything | Your data | 4 |

Every page under Me is pushed from a place: a back pill, Me, and a page title at 32/38. No tab is current on Me or on any page under it; the Me pill shows as current instead, in the white fill, and tapping a tab leaves Me for that place. On a page one level under Me (Settings) the back pill reads "Back", spoken "Back to Me". Deeper pages keep naming where they return to: "Settings", "Passcode" (answer 72). Voice Control under Me is still to be checked on a phone.

## 3. What is the same and what is new

**The same as an existing Lantern component:** the frame, the header row, back pills, Me, the capsule, capture, the drawer and the tabs; place and page titles; menu rows with a second line and a chevron; primary, secondary and quiet pills; text buttons; the stone sheet with its title and Close; white fields in sheets; the note card; the when pill (here holding a file's name); option rows; the segmented switch; the system keyboard as a stand-in; the capsule as a picture on a sheet's top edge; the drawn edge at the end of a page.

**New here:**

| Component | What it is |
|---|---|
| A screen with no frame | First run, the lock and the page for a forgotten passcode. Charcoal, no lamp, no tabs, no Me, no capsule, no capture, no drawer. Content is one column from y 122 (140 on the lock) |
| The help pill | "If things are bad right now", a 44 pt ash-20 pill at the left of the header row, x 24. It stands where the back pill stands, on the two screens that have no Me, so the crisis page is one tap away before anything is unlocked or set up |
| A field on charcoal | ash-8, radius 16, 56 tall, white 22/28. The note field's fill used for typing. Its label is a section label, 13/18 at 650 in ash, 6 above it |
| A state line | A section label over a value at 17/22, 600: "Last backup" over "8 November" |
| A said line | Meta at weight 600 in white on charcoal, or in charcoal on stone. It carries a result or a reason in place: no colour, no icon, no motion. Announced once (`role="alert"` for a reason, `role="status"` for a result). It stays until the page or sheet is left |
| A setting answered in place | A name at 17/22, the sentence that says what it does in ash meta, and a two-part segmented switch, 140 wide and 44 tall. One on this board: "Words on the Lock Screen" (section 6) |
| The number pad, the share sheet and the permission alert | The system's own drawing, shown as stand-ins. The app draws none of them |

**The end of a page (answer 68).** A pushed page scrolls between the header row and a drawn edge at y 602, 4 above the capsule and capture: a hairline, with solid ground below it down to the drawer. Nothing is faded and no text rests in a fade. A page does not settle between lines: it stops where the finger leaves it, and a line part-way under the edge is cut clean at full strength. A page ends with 40 of padding, so its last line clears the edge. Once a page has moved, the same hairline shows under the header row. At 320 × 568 the edge is at 380, and at larger text at 566, above the taller capsule. On first run at 320 the foot that holds Start is the same edge with solid ground.

**A row's second line (answer 76).** Where it is words it is 15/20, and a row with one is 64 tall. 13/18 stays for section labels.

**Sheets, and the capsule on their top edge.** SPEC 9.9: a sheet raised from a place carries the capsule on its top edge, as a picture only. It sits 14 above the edge. It is 64 tall, so it needs 78 above the sheet, and the header row ends at 102. The rule, settled by answer 71:

- **The page behind any sheet dims,** from under the header row down, so the capsule on the edge reads as part of the sheet and not as something lying on the page. The header row is left as it is, since Me stays a working button above a sheet. The board draws the dim at 45% black, as the Medication board does; the strength is SPEC 9.9's to give.
- **A sheet rises only as far as its content needs.** Where its top edge is at 188 or lower, the capsule rides it, at least 8 clear of the back pill and Me. That is five of the eight kinds of sheet raised from a place: Set a passcode (188), Remove passcode (218), Delete everything (374), the permission sentence (400) and Delete one tool's data (496). Phones 16, 17, 21, 31, 37 and 38.
- **A sheet that rises above 188 carries no capsule.** Change passcode (three fields above the number pad), Save a backup and Restore (a field, two notes and a pill above the full keyboard) rise to 110, where the capsule would cover the back pill and Me. Nothing takes its place. Phones 19, 23, 24, 27 and 28.
- The picture cannot be tapped, has no spoken label and is not in the reading order while the sheet is open (SPEC 4).
- "Start again" (phone 44) is raised from a screen with no frame, while the app is locked. Nothing is shown running there, so it carries no capsule. The lock behind it dims.
- The system's own share sheet and permission alert (phones 25 and 32) are the phone's and carry nothing of the app's.

**Counting choices (answer 65).** Fields answered in place on one sheet count once. A list counts once. A single control standing by itself counts by itself: a pill, Close, a switch, the capsule, capture.

## 4. First run: one page, once (phones 1, 2 and 45)

**Changed, 23 December 2026.** First run asks nothing, as this page has it, and Home comes after it in place of Today. The prototype opens on Home with no page before it. See `docs/decisions/ADR-058-help-first-and-tasks-one-tool-among-many.md`.

The brief: "First run asks for nothing it can ask for later, and the app is usable before any setup." Answer 132 takes one page, once, then Today, and keeps all three paragraphs. The first build's three steps were drawn as phones 3 to 5 and set aside.

**Surfaces.** A screen with no frame.

**Parts, top to bottom.**

- 58–102: the help pill.
- 122: page title "Before you start" (**proposed**).
- Three paragraphs in the reading role, white:
  1. "Adnotia keeps what you enter on this phone and sends it nowhere. There is no account, no server, no advertising and no analytics." (**proposed**; the brief's sentence said of the app and what it does, which is the line answer 67 sets.)
  2. "It is a helper. It is not a treatment, a diagnostic tool, a prescriber, a medical device or a crisis service, and it never says it is." (the brief's sentence, unchanged.)
  3. "Adnotia keeps one copy, on this phone. If the phone is lost or the app is deleted, what you entered goes with it, unless you saved a backup. Backups and a passcode are in Me, under Settings." (**proposed**.)
- "Start", a white pill, 56 tall (**proposed**).
- "Restore from a backup", a text button in ash (the first build's heading), for someone arriving from another phone. It opens the phone's file picker and then the restore sheet of section 8.

**Choices: 3.** The help pill, Start, Restore from a backup.

**Then.** Start opens Today as SPEC draws it with nothing planned (screen 7b, phone 2). The app opens empty and never holds made-up tasks (answer 45). The page is never shown again. Nothing is switched on or chosen. Sleep, Exercise, Mindfulness, Medication and Family are each met at their own door, as the Library, Medication and Family boards draw them.

**What became of the first build's three steps.** "What would you like help with?" and "This is for me / for a child I care for" are answered by using the app: Family is a row in Me. "Which of these would help?" is answered at each tool's door. "Lock this with a passcode?" is Settings, Passcode, and the third paragraph says where.

**Cost, accepted (answer 132).** Nothing offers a passcode unasked. The third paragraph says where it is, the fortnightly line (section 9) speaks for backups, and Family asks for a passcode before a hand-over.

**States.** Shown once, so it has no empty or many. **320 × 568 (phone 45) and larger text:** where the column does not fit, Start and Restore from a backup stand at the foot of the screen (Start at 440–496 and Restore at 502–546 on the small screen), on solid ground under a drawn edge at 424, and the title and paragraphs scroll under that edge. A line part-way under it is cut clean. The way in is never below the fold. At 390 × 844 at the regular size everything fits and nothing is pinned: Start is at 536–592 and Restore at 600–644.

**Reading order.** Help pill; title; the three paragraphs; Start; Restore from a backup.

## 5. The lock (phones 6, 7, 9, 10, 39, 42, 43, 44, 48 and 50)

What the app opens on when a passcode is set. Nothing behind it is readable, so nothing of the frame is drawn: no tabs, no Me, no capsule, no capture. The crisis page holds nothing of the person's and stays one tap away, with no passcode (answer 112). Nothing is taken down on the lock: capture while locked is left out, because a thought held outside the encrypted record is readable by whoever holds the phone (answer 143).

### A field and the phone's number pad (phones 6 and 7)

Answer 133. The app's own keypad was drawn as phone 8 and set aside: thirteen choices on one screen, and no pasting and no password manager.

**Parts.**

- 58–102: the help pill.
- 140: page title "Unlock your data".
- "Your passcode cannot be recovered. Adnotia sends nothing anywhere." in ash meta. The second sentence is answer 67's, for the first build's "Nothing is sent anywhere.", which stopped being exact once a person can send a backup through the share sheet.
- Label "Passcode", then a field on charcoal showing one dot for each digit, with the caret. The phone's number pad is up when the screen appears, as the keyboard is in capture.
- "Unlock", a white pill, and beside it "Forgotten it?", a text button in ash. It always shows, not only after a failure (answer 138). It opens the page below.

The title, the first sentence, the label and the button are the first build's.

**Choices: 4.** The help pill, the field, Unlock, Forgotten it? The keys are the phone's. The field is drawn with six dots beside a live Unlock, since six digits is the least a passcode can be.

**States.**

| State | What shows |
|---|---|
| Empty | The field with its caret |
| Typing | Dots. Any length; the field accepts pasting and a password manager (WCAG 3.3.8) |
| Working (phone 48) | The pill reads "Opening your data." (the first build's) in the ash-20 fill and takes no second tap; the field takes no typing. Nothing spins. Turning a passcode into a key takes a moment on a phone, by design (ADR-041: 1,200,000 rounds). With the default of five minutes away it comes only after a real absence (answer 137). How long it lasts on the oldest supported phones is still to be timed |
| A passcode that did not open it (phone 7) | The field empties. Under it, a said line: "That passcode did not open this data. Nothing has changed." No shake, no colour, no count of tries and no waiting time |
| The data could not be opened (phone 10) | Title "Your data could not be opened" and "The stored data has been left in place." (the first build's). Then, **proposed**: "If trying again does not open it, you can start again. That deletes what is stored on this phone, and a backup you saved can then be restored." "Try again", a white pill, and "Start again", a text button, which raises the sheet on phone 44. Three choices. The first build's second sentence, "Try again, or open an encrypted backup in another copy of Adnotia.", is not carried over: a phone holds one copy of the app |
| 320 × 568 (phone 39) | Everything stays, the label included: the row with Unlock ends at 312 and the keys start at 330. With a said line added the column scrolls above the keys |
| Larger text (phone 42) | Title 40/46, the recovery line 20/26, label 17/22, field 64 tall, pill 64 tall. Nothing is dropped: the row with Unlock ends at 408 and the keys start at 560. With a said line added, or at the accessibility sizes, the column scrolls above the keys |

**Reading order.** Title; the recovery line; "Passcode", text field; the said line when present; Unlock; Forgotten it?; then the help pill. The help pill is first on the screen and last in the spoken order, so an unlock does not begin by hearing "If things are bad right now" (answer 112). It is also reachable as the first item by touch. Whether a dial link works before unlocking on both platforms is a check for a real phone.

### If the passcode is forgotten (phone 43)

Answer 138 takes this way: a page that says there is no recovery, and "Start again". It is a screen with no frame, pushed from the lock, with a back pill "Lock" where the help pill stood, so the crisis page is two taps away.

- Title "If the passcode is forgotten".
- "There is no way to recover a passcode, and no way to open what is stored here without it."
- "You can keep trying. Nothing counts the tries, and trying deletes nothing."
- "Or you can start again. That deletes what is stored on this phone and opens Adnotia as new. A backup you saved can then be restored, with the passphrase it was made with."
- "Start again", an ash-20 pill. It is not the white pill: the page's leading way on is back to the lock.

Every word is **proposed**. **Choices: 2.** Back to the lock, and Start again.

### Start again (phone 44)

A stone sheet from y 520, raised from that page and from "Your data could not be opened". The lock behind it dims.

- Title "Start again".
- "Delete what is stored on this phone and start again? It cannot be undone from inside the app, only from a backup you saved."
- "Delete and start again", a quiet pill, never coloured.

Every word is **proposed**. **Choices: 2.** The pill and Close. Afterwards the app opens on first run, where "Restore from a backup" stands. No backup is offered first, because nothing can be read to put in one. No passcode is asked, because the person has not got it. This gives nobody more than the phone already gives: whoever holds the unlocked phone can delete the app (answer 138).

### The phone's own unlock (phones 9 and 50)

The brief allows it: "The key may be held by the platform's secure store and released by biometrics as a convenience; the passcode remains the thing that unlocks." Answer 136: it is offered in the first version, and is off until the person turns it on in Passcode (section 6). With it on, the lock shows (phone 9):

- the same title and recovery line;
- a white pill named by the platform, drawn here as "Unlock with Face ID";
- "Enter passcode", an ash-20 pill, which shows the field, where "Forgotten it?" stands.

**Choices: 3.** The phone's own prompt is drawn by the phone and is not on the board. If the check fails or is cancelled, this screen stays and nothing is said about it.

**The passcode itself is still typed** (answer 136):

- after the phone restarts;
- once every fourteen days;
- to change or remove the passcode;
- at the child's gate, always (answer 119; the Family area's).

It is not asked for before Delete everything (answer 145).

**A passcode day (phone 50).** After a restart and on the fourteenth day the lock is the field, with one sentence under the recovery line, in ash meta (**proposed**): "Face ID is not offered this time. Adnotia asks for the passcode itself after the phone restarts and once every fourteen days." It carries the platform's own name. The field is drawn as phone 6 draws it, with six dots beside a live Unlock. The row with Unlock ends at 470 and the keys start at 560. **Choices: 4.**

## 6. Passcode (phones 15 to 21 and 52)

Settings, first row. Its second line reads "Off" or "On", the first build's values.

### Off (phone 15)

- Title "Passcode".
- "A passcode encrypts what is stored on this phone, so someone who gets hold of the phone or its files finds nothing they can use. It cannot protect what is on the screen while the app is open." (**proposed**; it replaces the first build's paragraph about browser extensions.)
- "There is no way to recover it. Forget it and what is here is gone." (the first build's.)
- "Set a passcode", a white pill (the first build's).
- A row "Keep a backup first" (the first build's heading) with the second line "Opens Backups" (**proposed**).

**Choices: 4**, with the capsule and capture. The first build would not let a passcode be changed until a backup had been made in the same visit. Here it is said and not forced (answer 140). What the build owes in return: it keeps the old stored data until the new is written, so a failed change changes nothing.

### Set a passcode (phones 16 and 17)

A stone sheet from y 188, with the number pad, and the capsule on its top edge at 110–174 (section 3). "Passcode" with "Six digits or more." at the right of its label; "Type it again"; "Set a passcode", a charcoal pill. Digits show as dots.

Reasons, as said lines under the field they are about: "Six digits or more, numbers only." and "The two do not match." (the first build's). What was typed is kept. If the passcode cannot be set: "That could not be set, and nothing has been encrypted." (the first build's, less "You can try again in Settings.", since this is Settings.)

**Choices: 3.** The two fields, answered in place and counted once (answer 65); the pill; Close. With a keyboard up, the dock, the drawer and the tabs stay behind it (SPEC 3). With the reason showing, the pill ends at 536 and the keys start at 560.

**A secret is not kept as a draft.** SPEC 9.9 says anything typed in a sheet is kept when it closes. That is not applied to a passcode or a passphrase: every such field on this board is emptied when its sheet closes, by Close, a swipe, a tap outside, Me or Android's back, and when the app is left. "What was typed is kept" above means kept while the sheet stays open and a reason is showing.

### On (phones 18 and 52)

- Title "Passcode"; a said line "On. What is stored on this phone is encrypted." (**proposed**, from "Passcode saved. Data in this browser is encrypted.")
- A list of four rows: "Change passcode"; "When it locks" with its current value, "After five minutes away" unless changed (**proposed**); the phone's own unlock, named by the platform, with "Off" or "On", and off until the person turns it on (**proposed**; answer 136); "Remove passcode".
- "Lock now", an ash-20 pill.
- "Words on the Lock Screen", a setting answered in place (below).

**Choices: 5.** The list, Lock now, the switch, the capsule, capture. The page is 632 tall against 498 between the header row and the edge, so its end is reached by scrolling: phone 18 is the page at rest, with the setting's sentence running on under the edge, and phone 52 is the same page scrolled to its end.

**Words on the Lock Screen (answer 139).** With a passcode set, the phone's Lock Screen shows less by default: a timer shows its minutes and bar with no words, and a reminder reads "A reminder you set". One switch, off by default, lets the person show the words, and its sentence says plainly that those words are then kept unencrypted. With no passcode there is no switch, and the words show as SPEC 6 draws them.

- Name: "Words on the Lock Screen" (**proposed**).
- Sentence (**proposed**): "Off, the phone's Lock Screen shows a timer's minutes and bar with no words, and a reminder reads "A reminder you set". On, it shows the step and the reminder's title, and Adnotia keeps those words on this phone unencrypted."
- The switch: "Off" and "On", the two words the Passcode row already uses for its value.

"A reminder you set" is the answer's own wording. The reason for the default: this page promises that someone who gets hold of the phone finds nothing they can use, and keeping titles outside the encrypted record by default would make that untrue.

### Change passcode (phone 19)

A sheet from y 110, with no capsule (section 3). "Current passcode"; "New passcode" with "Six digits or more."; "Repeat new passcode"; "Change passcode". All the first build's but the rule: the first build wrote it "Six or more digits." here and "Six digits or more." on setting, and answer 146 makes them one, the second. Reasons in place: "Enter the same passcode twice, using six or more digits." and "The passcode could not be changed. Nothing has changed." (the first build's, unchanged). The current passcode is typed; the phone's own unlock does not stand in for it (answer 136). **Choices: 3.** The three fields, counted once; the pill; Close.

### When it locks (phone 20)

The first build locked on reload or on "Lock now". A phone app needs a rule for leaving and coming back. One list of three option rows, a check at the right of the chosen one (answer 137):

- "After five minutes away" (the default);
- "When I leave the app";
- "Only when I choose Lock now".

Then, in ash meta: "A timer you started keeps running while the app is locked." All **proposed**. Draft 2 went on to say what the Lock Screen shows; that is now said at its switch on the Passcode page.

Why five minutes: someone with ADHD leaves and returns many times an hour, and a wait and six digits on every return teaches them to remove the passcode, which protects nothing.

**Choices: 3.**

### Remove passcode (phone 21)

A sheet from y 218, with the capsule on its top edge. "Without a passcode, what is stored on this phone is not encrypted." (**proposed**); "Current passcode"; "Remove passcode", a quiet pill, never coloured. The passcode is typed; the phone's own unlock does not stand in for it (answer 136). Afterwards the Passcode page shows the off state. **Choices: 3.**

**Reading order, every sheet.** Title; Close; each label with its field; the said line; the pill.

## 7. Me and Settings (phones 11, 12, 14, 41 and 49)

**Me** keeps SPEC 12's five rows, in SPEC's order. Nothing is added to it but the fortnightly line of section 9. No tab is lit and the Me pill shows as current (answer 72).

### Settings: an index (phones 12 and 14)

Answer 134. A page title "Settings" and one list of six rows, each a name over a second line that says where it stands:

| Row | Second line | Opens |
|---|---|---|
| Passcode | "Off" or "On" | Section 6 |
| Backups | "None yet" or "Last backup 8 November" | Section 8 |
| Reminders | "Only the ones you set" (**proposed**) | Section 10 |
| Rewards | "Off until chosen" (the brief's phrase) | Not in this area |
| Text and display | "Motion and text" (**proposed**) | Not in this area |
| Your data | "What is kept here, and deleting it" (**proposed**) | Section 11 |

The first five names are SPEC 12's own list ("lock, backup, rewards, reminders, text and display"). "Your data" is added. Draft 2's second line for Text and display was "Places, motion and text"; the app is charcoal with no switch for its places (answer 46), so "Places" is gone.

**Choices: 3.** The list, the capsule, capture. Settings as one long page was drawn as phone 13 and set aside: eight choices on its first screen.

**States.** White (phone 14): the alternative not taken, kept as the record; only the ground changes. Larger text (phone 41): row names at 23/28, second lines at 20/26, and the list scrolls under the drawn edge; the capsule is 88 tall, its step keeps to one line, narrowed no further than width 90 and then ended with an ellipsis, and the task's name gives way whole (answer 77). 320 × 568 (phone 49): the title and three and a half rows show, and the rest scroll under the edge. Every second line drawn fits on one line at 272 wide; a longer one, such as a date written out at larger text, wraps. Nothing else changes.

## 8. Backups (phones 22 to 29, 40, 46 and 51)

Settings, second row.

### The page, and what the person is told about cloud backup (phones 22 and 51)

- Title "Backups".
- The statement, in the reading role (**proposed**): "Adnotia keeps one copy of what you enter, on this phone, and sends it nowhere. It asks the phone to leave that copy out of the phone's own cloud backup, and cannot make the phone do so. Deleting the app deletes all of it, and so does losing the phone without a backup you saved."
- A state line: "Last backup" over "None yet", or a date.
- "Save a backup", a white pill (**proposed**, for "Download a backup"), and "Restore", an ash-20 pill (the first build's button).
- In ash meta (**proposed**): "A backup is one encrypted file, kept where you choose. It is also how to move to a new phone."
- **Once a child has been added in Family (phone 51),** one more line in ash meta (**proposed**; the words are answer 66's example): "A backup holds everything here, including what is written about a child." With no child profile the line is absent, as on phone 22. A saved backup holds every child's profile, and a parent should not learn that after putting the file in a shared folder. It is read by a parent and never shown to a child.

This page is the whole of what the person is told. There is no switch, because there is nothing to choose: the app opts out, and there is no cloud backup inside the app (answer 66). "Asks" is deliberate. Apple describes its exclusion flag as not a mechanism to guarantee exclusion, so the app says what it does and not what the phone will do.

**One degree of certainty, everywhere (answer 67).** Saying only what the app does is the line, and it stays the line even after the build has been checked on both platforms, because the next system update can change what the phone does.

| Said flatly, because it is the app's own doing | Not said, because it is the phone's |
|---|---|
| Adnotia keeps what is entered on this phone, in one copy | That it is the only copy anywhere |
| Adnotia sends it nowhere; there is no account, no server, no advertising and no analytics | That nothing is ever copied to an account |
| Adnotia asks the phone to leave it out of the phone's cloud backup | That the phone does leave it out |
| Deleting the app deletes all of it; a backup the person saved is how to keep or move it | What a direct phone-to-phone transfer carries |

The sentences this governs are first run's first and third paragraphs, this statement, the paragraph on Your data, and the lock's "Adnotia sends nothing anywhere." About's sentences are the Library board's, and the brief's are reworded in the brief.

**Choices: 4.** Save a backup, Restore, the capsule, capture.

### Save a backup (phones 23, 24 and 25)

A stone sheet from y 110, with the keyboard up and no capsule (section 3).

- Label "A passphrase for this backup"; a white field.
- The hint, in muted meta: "Four or five ordinary words in a row, and nothing you use anywhere else. It is not your passcode, and there is no way to recover it." (the first build's.)
- "The file is called adnotia-2026-11-24.json. It stays encrypted wherever you send it." (**proposed**.)
- "Choose where to keep it", a charcoal pill (**proposed**). It opens the phone's share sheet with one file.

**The passphrase shows as typed, once, with no second field** (answer 141). It can never be recovered, so a typo nobody saw would make the backup unopenable for good. The keyboard's autocorrect and suggestions are off for the field, so the bar above the keys is empty and nothing the person typed is learned by the keyboard. The field is emptied when the sheet closes or the app is left (section 6).

**A passphrase that would not hold (phone 24).** One of ADR-041's five reasons stands where the hint was, as a said line, in the first build's words:

- "Use at least 12 characters. Four or five ordinary words in a row is easier to remember than a short password, and much harder to break."
- "Digits alone are guessed quickly, however many there are. Use words as well."
- "This repeats too few different characters to be hard to guess."
- "That is a run of keys off the keyboard, which is one of the first things a guessing program tries."
- "That is one of the most commonly used passwords, so it is already in every guessing list."

Also the first build's: "Preparing the file." on the pill while it works, and "That backup could not be made. Nothing has changed."

**The share sheet (phone 25)** is the phone's. The app supplies the file and its name. Where it goes, the person's own cloud drive included, is the person's choice, and the sentence above the pill has already said that it stays encrypted.

**Afterwards (phone 26).** The state line reads "Today, 24 November", and a said line (**proposed**): "Handed to the phone as adnotia-2026-11-24.json. Adnotia cannot see where it was kept." The first build's "Saved as …" would claim more than a phone app can know. **What counts as a backup made (answer 142):** the date moves when the phone reports the file was handed on, and never when the share sheet is cancelled; then nothing is said and the date does not change. Where a phone cannot say whether the sheet was cancelled, the date moves when the file is handed over. Whether Android's share sheet reports a cancel is a check for a real phone.

**Choices: 3** on the sheet: the field, the pill, Close.

### Restore (phones 27, 28 and 29)

"Restore" opens the phone's own file picker, then a sheet from y 110, with no capsule:

- Label "Backup file" (**proposed**); the file's name in a white when pill, which opens the picker again.
- Label "The passphrase that backup was made with"; a white field. It shows as typed, and the keyboard offers no suggestions, as on Save a backup.
- "Restoring adds to what is here rather than replacing it, so nothing you have already recorded is lost."
- "Restore", a charcoal pill.

**Said lines, the first build's:** "Reading the file."; "That file could not be opened. Nothing has changed. Check the passphrase."; "That file is not an Adnotia backup."; "This backup is encrypted. It needs the passphrase it was made with."; "The backup was merged, but could not be saved. Keep this page open and try saving again."

**Afterwards (phone 29).** The sheet closes and the Backups page carries the result as a said line, in the first build's form: "212 added, 9 updated, 2 profiles added." The profile clause appears only when the backup brought child profiles. These count what arrived; nothing counts anything undone. Under schema 2, tasks and routines merge by id and the reward settings on the phone stand (ADR-046).

**Long text (phone 28).** A long file name keeps its start and ends in an ellipsis inside its pill; the spoken label carries all of it. A long passphrase shows its end, where the typing is.

**Choices: 4** on the sheet: the file, the field, Restore, Close.

**States of the page.** None yet; one or many (a single date either way; the app keeps no list of backups, because it cannot see them); with a child's profile (phone 51); after saving (phone 26), where the page is longer than the screen and its last line runs on under the edge; 320 × 568 (phones 46 and 40): as the page opens, the title and the statement fill the first screen and there is no action on it but the capsule and capture; the statement running on under the drawn edge says there is more (phone 46). The state line and the two pills follow one scroll down (phone 40, drawn scrolled by 196, with the hairline under the header row).

**Reading order, the page.** Title; the statement; "Last backup", its value; the said line when present; Save a backup; Restore; the last line; the line about a child when present.

## 9. The fortnightly backup line (phone 11)

The first build showed one plain line, at most once every fourteen days, once there were five entries. ADR-044 says "The app raises nothing on its own initiative." Answer 135: the line survives, on Me only. A line seen only by someone who opened Me is not the app raising something, and it is the only thing between a person and losing everything.

**On Me, under the five rows.** A note card (ash-8, radius 20) holding the sentence in white 15/20, "Save a backup" as a 44 pt ash-20 pill and "Not now" as a text button. There is no badge on the Me pill, nothing on Today and no notification. "Not now" (the first build's word for dismissing this line) puts it away for fourteen days; saving a backup does the same. **Choices on Me: 5.** The list, Save a backup, Not now, the capsule, capture. **Cost, accepted:** a person who never opens Me never sees it.

The same card on Today was drawn as phone 30 and set aside.

**Words.** With a backup behind it, answer 135's sentence with the date of that backup: "Last backup was 8 November. Worth saving another." It gives the date and not a count of days; the first build's "Last backup was 16 days ago. Worth doing another before you lose anything." counted days since. With none, the first build's sentence named browsers, so a new one is needed (**proposed**; not drawn): "No backup yet. The only copy Adnotia keeps of what you have entered is on this phone. One step saves a file you can restore from." The first build's version also opened with a count of entries; the proposal drops it.

**Reading order on Me.** "Me"; the five rows; the note, read as one item; Save a backup; Not now.

## 10. Alerts, only if the person set them (phones 31 to 35)

**The permission moment (phones 31 and 32).** The phone's permission is asked for the first time a person sets a reminder or asks a timer to warn them, and at no other time: not at first run, and never by the app's own choice. Before the phone's own question, a stone sheet from y 400, with the capsule on its top edge (all **proposed**):

- Title "Before the phone asks".
- "You asked for a reminder at 10:30. The phone will now ask whether Adnotia may send notifications."
- "Adnotia sends only what you set: a reminder you asked for, or a warning from a timer you started. It sends nothing of its own."
- "Continue", a charcoal pill, and "Not now", a text button.

**Choices: 3.** Continue raises the phone's own question, which the phone draws and words (phone 32). "Not now" and Close leave the reminder set inside the app and ask again only the next time the person sets one.

**Reminders (phones 33, 34 and 35).** Settings, third row.

- Title "Reminders"; "Only the ones you set. Adnotia sends none of its own." (**proposed**.)
- **Many (phone 33):** one list. Each row is the task's or routine's own name over when it speaks: "Call the dentist" / "Today at 10:30". A row opens that task or routine, where the reminder is changed or removed. No count and no total. **Choices: 3.**
- **None (phone 35):** "None set." (**proposed**.) Nothing invites setting one. **Choices: 2.**
- **The phone said no (phone 34):** in place of the helper line, "The phone is not letting Adnotia send notifications, so what you set shows only inside the app." with "Open the phone's settings", an ash-20 pill, and "Opening this leaves Adnotia." (all **proposed**.) The app does not ask again by itself. **Choices: 4.**

**On the phone's Lock Screen** a reminder shows its task's title only when no passcode is set, or when the person turned on "Words on the Lock Screen" (section 6). Otherwise it reads "A reminder you set" (answer 139).

**Reading order.** Title; the sentence; the pill and its note when present; each row as "name, when".

Where a reminder is set (the when sheet) is not in this area; SPEC 12 has it.

## 11. Your data (phones 36, 37 and 38)

Settings, last row.

- Title "Your data".
- In ash meta (**proposed**, the first build's "Where your data is" with the browser taken out and said of the app alone, as section 8 sets out): "Adnotia keeps what you record on this phone and sends it nowhere. There is no account, no server and no analytics. Deleting the app deletes all of it, which is why backups matter."
- Label "Delete what one tool holds" (**proposed**), then a list with a row for each Library tool that holds something: here Sleep and Exercise. No second line and no counts. A tool with nothing recorded has no row, so no row opens a sheet that would delete nothing; the line under the list says so: "A tool with nothing recorded is not listed." (**proposed**). The tool's name is "Exercise", not the first build's "Moving", so the row and its sheet carry the name of the page it opens (answer 73).
- **Tasks and routines have no row** (answer 144). Each is deleted where it lives, one at a time, and Delete everything covers the rest. A row that wiped every task in one tap would be a bigger slip than any it saves.
- **None:** when no tool holds anything, the label and the list give way to one line, "No tool has anything recorded." (**proposed**; not drawn).
- "Delete everything", a text button in ash (**proposed**).

**Choices: 4.** The list, Delete everything, the capsule, capture.

**Delete one tool's data (phone 37).** A sheet from y 496, with the capsule on its top edge, titled with the tool's name: "Delete all Sleep data? This cannot be undone here." (the first build's, less "in this space", the same trim the Medication board makes) and "Delete data", a quiet pill (the first build's label). Afterwards the page carries "Data deleted." as a said line. **Choices: 2.**

**Delete everything (phone 38).** A sheet (**proposed**): "Delete everything on this phone? All that you have entered goes: tasks, routines, every record and every setting. It cannot be undone from inside the app, only from a backup." Then "Save a backup first", a charcoal pill, and "Delete everything", a quiet pill. The sheet is from y 374, with the capsule on its top edge. It is one sheet whether or not a passcode is set, and the passcode is not asked for (answer 145): "Start again" on the lock deletes without it, so a passcode step would protect against nobody, and the confirm sheet already guards a slip. A second sheet that asked for the passcode was drawn as phone 47 and set aside. Afterwards the app opens on first run. **Choices: 3.**

Destructive actions are never coloured (SPEC 9.5). The step before each is a quiet text button or a row; the sheet is the confirm step.

Medication's data and a child's profile are deleted behind their own doors, in their own boards' words, so that this page names neither.

### When some of what was saved cannot be read. Proposed, not drawn

Answer 57: the app never drops a person's data silently. What it cannot read it keeps untouched, as `docs/06-data-model.md` already requires of unknown keys, and it says so plainly. The words (**proposed**, for the owner to read before they are built):

- "Some of what was saved here could not be read. Adnotia has left it as it is and deleted nothing."

It is a said line on Your data, under the paragraph, for as long as it is true. It follows the first build's "The stored data has been left in place." It names no tool, gives no count, and offers no button that would remove what could not be read. A backup saved while it shows carries the unread part unchanged. Whether Me should also carry it once, as it carries the backup line, is left for the owner; no phone is drawn for it.

## 12. Left out

- **Rewards and Text and display.** Each is a row in Settings and nothing more here. The prototype's switches for motion and the done list belong on those two pages.
- **The when sheet**, where a reminder is set, and the warning set when a timer starts. Only the permission moment and the list are drawn.
- **Sound and haptics** for an alert. Undecided in the research.
- **The child's gate.** The Family area's. It takes the passcode, typed, and nothing on the Passcode page says so (answer 119).
- **The page that turns the phone's own unlock on.** The row is drawn on Passcode (phone 18); what it opens is the phone's own prompt and one switch, and is not drawn.
- **The Lock Screen itself with a passcode set:** the capsule with minutes and bar and no words, and "A reminder you set". SPEC 6 draws the Lock Screen and takes the locked form there.
- **Capture while locked.** Left out for good (answer 143).
- **Paid extensions:** where "what is paid and what never is" is said, and the store's restore-purchases control. No extension exists to draw.
- **Store privacy labels, category and age rating.** For the store-readiness review.
- **The charcoal set at night** (sheets, drawer and keyboard), a left-handed dock, and the home-screen widget, as SPEC 13 lists them.
- **Described and not drawn:** the fortnightly line with no backup yet; "Preparing the file." and "Reading the file." on their pills (the lock's working state is phone 48); "Data deleted."; Your data when no tool holds anything; the line for what could not be read (section 11); first run at larger text (the rule is phone 45's); the said line on the lock at 320 and at larger text, where the column scrolls; "Words on the Lock Screen" turned on.
- **Large text beyond the screens drawn.** Sheets with three fields need checking at the largest sizes; the plan is that the sheet scrolls under its title row.

## 13. Measured in the render

Measured in Chromium from the rendered board, on all 45 phones, by the render script kept in the scratchpad. Measured again for draft 3, after every change.

- **Network:** no request. Instrument Sans loads from `src/bench/fonts/`.
- **Text size:** nothing under 12 px. The smallest of this area's own text is 13/18, on section labels. A second line that is words is 15/20.
- **Targets:** every link, button, radio and field is at least 44 × 44. "Forgotten it?" is 105 × 44. Each half of the Lock Screen switch is 70 × 44.
- **Contrast:** worked out from each run of text's colour over the ground under it. Nothing under 4.5:1. The lowest on the board is 4.72, terracotta on the lifted capsule, which is SPEC's own closest pair. This area's own pairs are ash on ash-8 (5.9), muted on stone (5.9), white on ash-8 (13.2) and charcoal on stone (13.4). No text rests in a fade, because there is none. A page dimmed behind a sheet cannot be used while the sheet is up and is not counted.
- **Clear of the keys:** Set a passcode with its reason showing ends at 536, the keys at 560. The lock at 320 ends at 312, the keys at 330. The lock at larger text ends at 408, the keys at 560. The lock on a passcode day ends at 470, the keys at 560.
- **The capsule on a sheet:** at 110–174 on Set a passcode, 8 under the header row, and lower on every other sheet that carries it.
- **The edge:** at 602 on every pushed page, 380 at 320 × 568 and 566 at larger text. At 390 × 844 two pages run on under it at rest: Passcode when on (632 tall against 498) and Backups after saving (546). At 320 × 568 Backups, Settings and first run do, and at larger text Settings does. A line under the edge is cut clean. Every other page ends above it.
- **Choices** (the frame not counted; a list counted once; fields answered in place on one sheet counted once, by answer 65; the system's keys, share sheet and alert not counted; the capsule as a picture on a sheet not counted):

| Phone | Choices | Phone | Choices |
|---|---|---|---|
| 1 First run | 3 | 27, 28 Restore | 4 |
| 2 After Start | 2 | 29 Backups, restored | 4 |
| 6, 7 Lock | 4 | 31 Permission sentence | 3 |
| 9 Lock, phone's unlock | 3 | 32 The phone's question | 0 of the app's |
| 10 Could not be opened | 3 | 33 Reminders, many | 3 |
| 11 Me with the line | 5 | 34 Reminders, refused | 4 |
| 12, 14 Settings | 3 | 35 Reminders, none | 2 |
| 15 Passcode, off | 4 | 36 Your data | 4 |
| 16, 17 Set a passcode | 3 | 37 Delete a tool's data | 2 |
| 18, 52 Passcode, on | 5 | 38 Delete everything | 3 |
| 19 Change passcode | 3 | 39 Lock, 320 | 4 |
| 20 When it locks | 3 | 40, 46 Backups, 320 | 4 |
| 21 Remove passcode | 3 | 41 Settings, larger text | 3 |
| 22, 51 Backups | 4 | 42 Lock, larger text | 4 |
| 23, 24 Save a backup | 3 | 43 Passcode forgotten | 2 |
| 25 Share sheet | 0 of the app's | 44 Start again | 2 |
| 26 Backups, saved | 4 | 45 First run, 320 | 3 |
| 48 Lock, opening | 4 | 49 Settings, 320 | 3 |
| 50 Lock, a passcode day | 4 | | |

Nothing is over five. The two that were, the app's own keypad at 13 and Settings as one long page at 8, are the directions set aside.

## 14. Shots

`shots/first-run-lock-backup-NN-name.png`, one per phone, 422 × 876 at one pixel to a point (the 320 phones are smaller), and `shots/first-run-lock-backup-board.png` for the whole board. All were rendered again for draft 3 and compressed without loss. The shots of the seven phones set aside (3, 4, 5, 8, 13, 30 and 47) are deleted; git history holds them.

01-first-run-a, 02-first-run-a-then, 06-lock-a, 07-lock-a-wrong, 09-lock-biometric, 10-lock-could-not-open, 11-me-backup-line, 12-settings-a, 14-settings-white, 15-passcode-off, 16-passcode-set, 17-passcode-set-mismatch, 18-passcode-on, 19-passcode-change, 20-passcode-when-it-locks, 21-passcode-remove, 22-backups-none, 23-backup-save, 24-backup-save-problem, 25-backup-share, 26-backups-saved, 27-restore, 28-restore-wrong, 29-backups-restored, 31-alerts-ask, 32-alerts-system, 33-reminders, 34-reminders-refused, 35-reminders-empty, 36-your-data, 37-delete-tool, 38-delete-everything, 39-lock-320, 40-backups-320, 41-settings-larger-text, 42-lock-larger-text, 43-lock-forgotten, 44-lock-start-again, 45-first-run-a-320, 46-backups-320-top, 48-lock-opening, 49-settings-320, 50-lock-passcode-day, 51-backups-child, 52-passcode-on-end.

The shots keep the names they were given, "-a" included, so that nothing that points at them breaks.

## 15. New wording

**Read by a clinician: nothing.** No page in this area is printed or handed to anyone.

**Shown to a child: nothing.** No page in this area is on the child's surface. The lock, first run and Settings are the adult's and the parent's. The line on Backups about a child (phone 51) is read by a parent.

Everything below is new, is read by the person using the app, and is **proposed**: accepted by delegation on 17 December 2026 to build on, and the owner's to read. Rows marked "draft 3" are new or reworded from the answers; where an answer gives the words, the row says so.

| Words | Where |
|---|---|
| "Before you start" | First run, title |
| "Adnotia keeps what you enter on this phone and sends it nowhere. There is no account, no server, no advertising and no analytics." | First run, paragraph 1 |
| "Adnotia keeps one copy, on this phone. If the phone is lost or the app is deleted, what you entered goes with it, unless you saved a backup. Backups and a passcode are in Me, under Settings." | First run, paragraph 3 |
| "Start" | First run |
| "Adnotia sends nothing anywhere." | The lock, for the first build's "Nothing is sent anywhere." Draft 3; answer 67's words |
| "Forgotten it?" | The lock, beside Unlock |
| "Face ID is not offered this time. Adnotia asks for the passcode itself after the phone restarts and once every fourteen days." | The lock on a passcode day. Draft 3 |
| "If trying again does not open it, you can start again. That deletes what is stored on this phone, and a backup you saved can then be restored."; "Start again" | The lock, when the data could not be opened |
| "Lock" (the back pill); "If the passcode is forgotten"; "There is no way to recover a passcode, and no way to open what is stored here without it."; "You can keep trying. Nothing counts the tries, and trying deletes nothing."; "Or you can start again. That deletes what is stored on this phone and opens Adnotia as new. A backup you saved can then be restored, with the passphrase it was made with."; "Start again" | The page for a forgotten passcode |
| "Start again" (title); "Delete what is stored on this phone and start again? It cannot be undone from inside the app, only from a backup you saved."; "Delete and start again" | The Start again sheet |
| "A passcode encrypts what is stored on this phone, so someone who gets hold of the phone or its files finds nothing they can use. It cannot protect what is on the screen while the app is open." | Passcode, off |
| "Opens Backups" | Passcode, off, second line of "Keep a backup first" |
| "On. What is stored on this phone is encrypted." | Passcode, on |
| "When it locks"; "After five minutes away"; "When I leave the app"; "Only when I choose Lock now" | Passcode, on, and its page. Draft 3: the order and the default, by answer 137 |
| "A timer you started keeps running while the app is locked." | When it locks. Draft 3: its second sentence is gone |
| "Words on the Lock Screen"; "Off, the phone's Lock Screen shows a timer's minutes and bar with no words, and a reminder reads "A reminder you set". On, it shows the step and the reminder's title, and Adnotia keeps those words on this phone unencrypted." | Passcode, on. Draft 3 |
| "A reminder you set" | The phone's Lock Screen, for a reminder while a passcode is set and the switch is off. Draft 3; answer 139's words |
| "Unlock with Face ID" (the platform's name for its own check); "Enter passcode"; the row "Face ID" with "Off" / "On" | The lock; Passcode, on |
| "Without a passcode, what is stored on this phone is not encrypted." | Remove passcode |
| "Reminders" / "Only the ones you set"; "Text and display" / "Motion and text"; "Your data" / "What is kept here, and deleting it"; "Last backup 8 November" | Settings rows. Draft 3: "Places, motion and text" lost "Places" |
| "Adnotia keeps one copy of what you enter, on this phone, and sends it nowhere. It asks the phone to leave that copy out of the phone's own cloud backup, and cannot make the phone do so. Deleting the app deletes all of it, and so does losing the phone without a backup you saved." | Backups, the statement |
| "Last backup"; "Today, 24 November" | Backups, state line |
| "Save a backup" | Backups; the fortnightly line; for "Download a backup" |
| "A backup is one encrypted file, kept where you choose. It is also how to move to a new phone." | Backups |
| "A backup holds everything here, including what is written about a child." | Backups, once a child has been added. Draft 3; answer 66's example |
| "The file is called adnotia-2026-11-24.json. It stays encrypted wherever you send it." | Save a backup |
| "Choose where to keep it" | Save a backup, the pill |
| "Handed to the phone as adnotia-2026-11-24.json. Adnotia cannot see where it was kept." | Backups, after saving |
| "Backup file" | Restore, label |
| "Last backup was 8 November. Worth saving another." | The fortnightly line. Draft 3; answer 135's words, with the date of the last backup |
| "No backup yet. The only copy Adnotia keeps of what you have entered is on this phone. One step saves a file you can restore from." | The fortnightly line, with no backup; not drawn |
| "Before the phone asks"; "You asked for a reminder at 10:30. The phone will now ask whether Adnotia may send notifications."; "Adnotia sends only what you set: a reminder you asked for, or a warning from a timer you started. It sends nothing of its own."; "Continue" | The permission sentence |
| "Only the ones you set. Adnotia sends none of its own."; "None set." | Reminders |
| "The phone is not letting Adnotia send notifications, so what you set shows only inside the app."; "Open the phone's settings"; "Opening this leaves Adnotia." | Reminders, when the phone said no |
| "Adnotia keeps what you record on this phone and sends it nowhere. There is no account, no server and no analytics. Deleting the app deletes all of it, which is why backups matter." | Your data |
| "Delete what one tool holds"; "A tool with nothing recorded is not listed."; "No tool has anything recorded." (not drawn); "Delete everything" | Your data |
| "Some of what was saved here could not be read. Adnotia has left it as it is and deleted nothing." | Your data, when some of what was saved cannot be read; not drawn. Draft 3; answer 57 asks for words the owner approves |
| "Delete all Sleep data? This cannot be undone here." | Delete one tool's data (a trim of the first build's) |
| "Delete everything on this phone? All that you have entered goes: tasks, routines, every record and every setting. It cannot be undone from inside the app, only from a backup."; "Save a backup first" | Delete everything |

**Reused unchanged from the first build:** every word on the lock but its second sentence and "Forgotten it?", including "Opening your data." and "That passcode did not open this data. Nothing has changed."; "Your data could not be opened" and "The stored data has been left in place."; "Try again"; "There is no way to recover it. Forget it and what is here is gone."; "Set a passcode", "Passcode", "Six digits or more.", "Type it again"; "Six digits or more, numbers only."; "The two do not match."; "Keep a backup first"; "Change passcode", "Current passcode", "New passcode", "Repeat new passcode", "Remove passcode", "Lock now"; "Enter the same passcode twice, using six or more digits."; "Off" and "On"; "None yet"; "Restore"; "A passphrase for this backup" and its hint; the five passphrase reasons; "Restore from a backup"; "The passphrase that backup was made with"; the restore sentence and its failure lines; "{n} added, {n} updated, {n} profiles added."; "Not now" on the fortnightly line (`src/kernel/shell/views.ts`); "Delete data"; "Data deleted."

**Not carried over from the first build:**

- "Try again, or open an encrypted backup in another copy of Adnotia." A phone holds one copy of the app.
- The passcode page's "at least eight characters" for a backup passphrase. The rule is twelve (ADR-041).
- "Everything you record stays in this browser … and nothing is ever sent anywhere." It named the browser, and "nothing is ever sent anywhere" says more than the app can know of the phone.
- "Nothing is sent anywhere." on the lock. It became "Adnotia sends nothing anywhere." (answer 67).
- "Six or more digits." on Change passcode. The rule is written one way, "Six digits or more." (answer 146).
- "Last backup was 16 days ago. Worth doing another before you lose anything." It counted days since (answer 135).
- "Moving", the tool's name. It is "Exercise" (answer 73).
- The three steps of first run, and with them the passcode offered unasked (answer 132).

## 16. The questions, as answered

Draft 2 put twenty-one questions to the owner. Each was answered by delegation on 17 December 2026, under the number given here in `design/lantern/QUESTIONS.md`.

| Draft 2's question | Answer | What it settled |
|---|---|---|
| 1. Cloud backup | 66 | None inside the app; the opt-out with no switch stands; one line on Backups once a child has been added |
| 2. The fortnightly line | 135 | It survives, on Me only, with a date and no count of days |
| 3. The phone's own unlock | 136 | Offered, off until turned on; the passcode is typed after a restart, every fourteen days, to change or remove it, and at the child's gate |
| 4. Naming it | 136 | The platform's own name |
| 5. A locked app and the phone's Lock Screen | 139 | No words by default with a passcode set; one switch on the Passcode page |
| 6. A backup before changing the passcode | 140 | Said, not forced. Settled |
| 7. When it locks | 137 | The three options; "After five minutes away" is the default |
| 8. The passphrase shown as typed | 141 | Shown as typed, once; no suggestions from the keyboard; emptied on close |
| 9. What counts as a backup made | 142 | As drawn: the date moves on hand-over, never on a cancel. Settled |
| 10. Help before unlocking | 112 | Confirmed; the help pill is last in the spoken order |
| 11. Capture while locked | 143 | Left out. Settled |
| 12. First run | 132 | One page, once; three paragraphs kept |
| 13. Deleting tasks and routines alone | 144 | No row; each is deleted where it lives |
| 14. Delete everything with a passcode set | 145 | No passcode step; one sheet |
| 15. Moving phones | 67 | A backup is how to move, and the app says only what it does |
| 16. Me's two doors | 69 | Both rows exist for everyone and read the same on and off |
| 17. How sure the app may sound about privacy | 67 | Only what the app does; the lock's sentence changed to match |
| 18. A forgotten passcode | 138 | "Forgotten it?" always shows; a page with no recovery; "Start again" with one confirm step and no passcode |
| 19. Three sheets without the capsule | 71 | The capsule gives way above 188, and the page behind any sheet dims. Settled |
| 20. "Exercise" or "Moving" | 73 | "Exercise" |
| 21. One rule, two wordings | 146 | "Six digits or more." on both sheets |

Also applied here: 45 (the app opens empty), 46 (charcoal, with no switch), 57 (words for what cannot be read), 65 (counting choices), 68 (the drawn edge), 72 (no tab current under Me, and "Back"), 76 (second lines at 15/20), 77 (the capsule at larger text) and 119 (the child's gate takes the passcode, typed).

**Still owed, and not this area's to do:**

- The owner's reading of section 15. Three rows there are new in this round and were worded here, not in an answer: the sentence on a passcode day, the name and sentence of "Words on the Lock Screen", and the line for what could not be read.
- Phone checks: how long "Opening your data." takes on the oldest supported phones (137); a dial link from the lock on both platforms (112); whether Android's share sheet reports a cancel (142); Voice Control under Me (72); the capsule at 320 and at the largest ordinary text size (77).
- SPEC 6 takes the locked form of the Lock Screen capsule, and SPEC 9.9 the strength of the dim behind a sheet.
- `BUILD-PLAN.md`: the key store and biometrics in the first version's native work (136), and the note kept outside the encrypted record only when the Lock Screen switch is on (139).
- When the lock and backups are built: a failed passcode change leaves the stored document byte-identical (140); the backup date moves on hand-over and not on a cancel (142); the app never drops what it cannot read (57).

**Found in this round and left for the owner:**

- Where the line for what could not be read shows beyond Your data. Answer 57 asks that the app say so plainly and gives no place. A said line on Your data is specified; whether Me carries it too is not decided, and nothing is drawn.
- The page that turns the phone's own unlock on is not drawn. Answer 136 settles that it exists and is off by default; what the page says, and whether it repeats the four occasions the passcode is still typed, has no words yet.
- On a passcode day the lock tells the person why the phone's own unlock is not offered (phone 50). Answer 136 asks for the rule and not for a sentence; the sentence is this round's, listed as proposed.
- Change passcode's reason still reads "Enter the same passcode twice, using six or more digits.", the first build's. Answer 146 names the rule beside the label and not this sentence, so it is unchanged; it is now the one place the rule is worded the other way round.
- `design/lantern/app/index.html` and `design/lantern/QUESTIONS.md` still name the shots of the phones removed here (3, 4, 5, 8, 13, 30 and 47). Neither file is this area's.
