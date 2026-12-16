# Lantern: first run, the lock and backups

Status: draft 2 · 16 December 2026 · Extends `design/lantern/SPEC.md` (draft 6). Proposed, like ADR-047 itself.

The board is `first-run-lock-backup.html`, and its renders are `shots/first-run-lock-backup-*.png`. Units are points on a 390 × 844 screen, as in SPEC. Nothing here assumes how the phone apps are built.

**Changed in draft 2, after review.**

- What is said about privacy now speaks for the app and not for the phone (sections 4, 8 and 11, and question 17). Draft 1 said "nothing is copied to an account" two lines above admitting that the phone decides.
- The lock has a way out. A forgotten passcode and data that cannot be opened both lead to "Start again", which is confirmed before anything is deleted (section 5, phones 10, 43 and 44).
- The lock at larger text keeps the line about recovery on screen (phone 42).
- The capsule rides the top edge of every sheet that leaves it room, as SPEC 9.9 says. Three sheets do not, and that is put to the owner (section 3 and question 19).
- Phones 43 to 49 are new. No earlier phone changed its number.

This area covers what the app says the first time it opens, the lock and its passcode, saving and restoring a backup, what the person is told about the phone's own cloud backup, the fortnightly backup line, the moment the phone's permission for alerts is asked, deleting a tool's data and deleting everything, and how Me and Settings hold all of it.

## 1. What is settled elsewhere and only followed here

- **The frame, tokens, type and components** are SPEC's. The board uses `board.html`'s stylesheet unchanged and adds to it. The reading role (17/26 at 450) and the page under a back pill are the Library board's.
- **The rules of the passcode and the backup** are the first build's: digits only, six or more; a backup passphrase of 12 characters or more that passes ADR-041's five checks, chosen for each backup and separate from the passcode; a restore that merges and never replaces; a wrong passphrase or passcode changes nothing; neither can be recovered.
- **The words** are the first build's wherever it had them. Every sentence that is not is marked **proposed** below and listed in section 15. A first-build sentence that named the browser, or that a phone makes untrue, is replaced and the replacement is proposed.
- **The app is left out of the phone's own cloud backup, and there is no switch for it** (ADR-044 decision 3, brief "The phone"). The task that asked for this board spoke of a cloud backup the person "chose". No document describes one, so none is drawn. See question 1.
- **Alerts are only the ones a person sets or starts** (ADR-044 decision 2). Whether a device-only app can schedule them on both platforms is still to be checked in the build, so nothing here is a promise.
- **Medication and Family stay behind their doors.** Their data is deleted there. Neither word appears on any page in this area except Me's own two rows, which are SPEC's.
- **Nothing here is shown to a child or printed for a clinician.** The child's exit code is the Family area's.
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
| Delete one tool's data, delete everything | Your data | 4; 5 for delete everything when a passcode is set |

Every page under Me is pushed from a place: a back pill naming where it returns to, Me, and a page title at 32/38. The tab stays Today's.

## 3. What is the same and what is new

**The same as an existing Lantern component:** the frame, the header row, back pills, Me, the capsule, capture, the drawer and the tabs; place and page titles; menu rows with a second line and a chevron; primary, secondary and quiet pills; text buttons; the stone sheet with its title and Close; white fields in sheets; the note card; the when pill (here holding a file's name); option rows; the segmented switch; the system keyboard as a stand-in; the capsule as a picture on a sheet's top edge.

**New here:**

| Component | What it is |
|---|---|
| A screen with no frame | First run, the lock and the page for a forgotten passcode. Charcoal, no lamp, no tabs, no Me, no capsule, no capture, no drawer. Content is one column from y 122 (140 on the lock) |
| The help pill | "If things are bad right now", a 44 pt ash-20 pill at the left of the header row, x 24. It stands where the back pill stands, on the two screens that have no Me, so the crisis page is one tap away before anything is unlocked or set up |
| A field on charcoal | ash-8, radius 16, 56 tall, white 22/28. The note field's fill used for typing. Its label is a section label, 13/18 at 650 in ash, 6 above it |
| A state line | A section label over a value at 17/22, 600: "Last backup" over "8 November" |
| A said line | Meta at weight 600 in white on charcoal, or in charcoal on stone. It carries a result or a reason in place: no colour, no icon, no motion. Announced once (`role="alert"` for a reason, `role="status"` for a result). It stays until the page or sheet is left |
| The number pad, the share sheet and the permission alert | The system's own drawing, shown as stand-ins. The app draws none of them |

**Sheets, and the capsule on their top edge.** SPEC 9.9: a sheet raised from a place carries the capsule on its top edge, as a picture only. It sits 14 above the edge, as the prototype and the Medication board draw it. It is 64 tall, so it needs 78 above the sheet, and the header row ends at 102. The rule here:

- **A sheet rises only as far as its content needs.** Where its top edge is at 188 or lower, the capsule rides it, at least 8 clear of the back pill and Me. That is six of the nine kinds of sheet raised from a place: Set a passcode (188), Remove passcode (218), the passcode step of Delete everything (300), Delete everything (374), the permission sentence (400) and Delete one tool's data (496). Phones 16, 17, 21, 31, 37, 38 and 47.
- **Three sheets need more height than that:** Change passcode (three fields above the number pad), Save a backup and Restore (a field, two notes and a pill above the full keyboard). They rise to 110 and the capsule is **not drawn**, because at 32 to 96 it would cover the status bar, the back pill and Me. Phones 19, 23, 24, 27 and 28. This departs from SPEC 9.9 and is question 19.
- The picture lies over whatever the page holds at that height, as on the Medication board. It cannot be tapped, has no spoken label and is not in the reading order while the sheet is open (SPEC 4).
- "Start again" (phone 44) is raised from a screen with no frame, while the app is locked. Nothing is shown running there, so it carries no capsule.
- The system's own share sheet and permission alert (phones 25 and 32) are the phone's and carry nothing of the app's.

## 4. First run: two directions (phones 1 to 5, 45)

The brief: "First run asks for nothing it can ask for later, and the app is usable before any setup." The first build asked three things in three steps. That is a real choice, so both are drawn.

### Direction A: one page, once (phones 1 and 2). Recommended

**Surfaces.** A screen with no frame.

**Parts, top to bottom.**

- 58–102: the help pill.
- 122: page title "Before you start" (**proposed**).
- Three paragraphs in the reading role, white:
  1. "Adnotia keeps what you enter on this phone and sends it nowhere. There is no account, no server, no advertising and no analytics." (**proposed**; the brief's sentence said of the app and what it does. The brief's own words are "Everything a person enters stays on their phone", which states an outcome the phone also has a hand in. See question 17.)
  2. "It is a helper. It is not a treatment, a diagnostic tool, a prescriber, a medical device or a crisis service, and it never says it is." (the brief's sentence, unchanged.)
  3. "Adnotia keeps one copy, on this phone. If the phone is lost or the app is deleted, what you entered goes with it, unless you saved a backup. Backups and a passcode are in Me, under Settings." (**proposed**. Draft 1 said "The only copy is the one on this phone", which the app cannot know.)
- "Start", a white pill, 56 tall (**proposed**).
- "Restore from a backup", a text button in ash (the first build's heading), for someone arriving from another phone. It opens the phone's file picker and then the restore sheet of section 8.

**Choices: 3.** The help pill, Start, Restore from a backup.

**Then.** Start opens Today as SPEC draws it with nothing planned (screen 7b, phone 2). The page is never shown again. Nothing is switched on or chosen. Sleep, Exercise, Mindfulness, Medication and Family are each met at their own door, with their own tier sentence and their own question, as the Library and Medication boards draw them.

**What became of the first build's three steps.** "What would you like help with?" and "This is for me / for a child I care for" are answered by using the app: Family is a row in Me. "Which of these would help?" is answered at each tool's door. "Lock this with a passcode?" is Settings, Passcode, and the third paragraph says where.

**Cost.** A person can go a long time without a passcode or a backup because nothing asked. The third paragraph and the fortnightly line (section 9) are the only answers to that.

**States.** Shown once, so it has no empty or many. **320 × 568 (phone 45) and larger text:** where the column does not fit, Start and Restore from a backup stand at the foot of the screen (Start at 440–496 and Restore at 502–546 on the small screen) and the title and paragraphs scroll under a fade above them. The way in is never below the fold. At 390 × 844 at the regular size everything fits and nothing is pinned: Start is at 536–592 and Restore at 600–644.

**Reading order.** Help pill; title; the three paragraphs; Start; Restore from a backup.

### Direction B: the first build's three steps (phones 3, 4 and 5)

1. **Phone 3.** "What would you like help with?" / "You can change any of this later." Two rows: "This is for me", "This is for a child I care for". All the first build's words. **Choices: 2.**
2. **Phone 4.** "Which of these would help?" / "Turn on as few or as many as you like. Nothing is on until you say so." A list of tools, each with its name, its summary, its tier in the rubric's own sentence, unchanged, and "Turn this on" (a 44 pt ash-20 pill; "On" once chosen). "Done" and "Back" stand on the dock line, 64 tall. All the first build's words but one name: the second tool is drawn as "Exercise", which is SPEC 12's and the Library board's name; the first build called it "Moving" (question 20). **Choices: 4.**
3. **Phone 5.** "Lock this with a passcode?" / "Optional. You can set one later, or remove it." / the paragraph of section 6 (**proposed**) / "There is no way to recover it. Forget it and what is here is gone." / fields "Passcode" ("Six digits or more.") and "Type it again" / "Set a passcode" and "Not now". **Choices: 5.**

**Cost.** Three screens and a long read stand between a person and their first task. Step 1 asks what Me's Family row asks later. Step 2 puts every tier sentence, and the medication question, in front of someone who came to write down one thing. It is what the brief rules out. It is drawn so the owner can see what is being given up, which is the passcode offer arriving unasked.

## 5. The lock (phones 6 to 10, 39, 42, 43, 44, 48)

What the app opens on when a passcode is set. Nothing behind it is readable, so nothing of the frame is drawn: no tabs, no Me, no capsule, no capture. The crisis page holds nothing of the person's and stays one tap away.

### Direction A: a field and the phone's number pad (phones 6 and 7). Recommended

**Parts.**

- 58–102: the help pill.
- 140: page title "Unlock your data".
- "Your passcode cannot be recovered. Nothing is sent anywhere." in ash meta.
- Label "Passcode", then a field on charcoal showing one dot for each digit, with the caret. The phone's number pad is up when the screen appears, as the keyboard is in capture.
- "Unlock", a white pill, and beside it "Forgotten it?", a text button in ash (**proposed**). It opens the page below.

All the words but that one are the first build's.

**Choices: 4.** The help pill, the field, Unlock, Forgotten it? The keys are the phone's. The field is drawn with six dots beside a live Unlock, since six digits is the least a passcode can be.

**States.**

| State | What shows |
|---|---|
| Empty | The field with its caret |
| Typing | Dots. Any length; the field accepts pasting and a password manager (WCAG 3.3.8) |
| Working (phone 48) | The pill reads "Opening your data." (the first build's) in the ash-20 fill and takes no second tap; the field takes no typing. Nothing spins. Turning a passcode into a key takes a moment on a phone, by design (ADR-041: 1,200,000 rounds). If the app locks whenever it is left, this moment comes on every return (question 7) |
| A passcode that did not open it (phone 7) | The field empties. Under it, a said line: "That passcode did not open this data. Nothing has changed." No shake, no colour, no count of tries and no waiting time |
| The data could not be opened (phone 10) | Title "Your data could not be opened" and "The stored data has been left in place." (the first build's). Then, **proposed**: "If trying again does not open it, you can start again. That deletes what is stored on this phone, and a backup you saved can then be restored." "Try again", a white pill, and "Start again", a text button, which raises the sheet on phone 44. Three choices. The first build's second sentence, "Try again, or open an encrypted backup in another copy of Adnotia.", is not carried over: a phone holds one copy of the app |
| 320 × 568 (phone 39) | Everything stays, the label included: the row with Unlock ends at 312 and the keys start at 330. With a said line added the column scrolls above the keys |
| Larger text (phone 42) | Title 40/46, the recovery line 20/26, label 17/22, field 64 tall, pill 64 tall. Nothing is dropped: the row with Unlock ends at 408 and the keys start at 560. Draft 1 took the recovery line off this screen with 198 pt standing empty. With a said line added, or at the accessibility sizes, the column scrolls above the keys |

**Reading order.** Title; the recovery line; "Passcode", text field; the said line when present; Unlock; Forgotten it?; then the help pill. The help pill is first on the screen and last in the order here, so a person unlocking with a screen reader lands on the title; it is also reachable as the first item by touch. The cost is that a screen-reader user passes the passcode field on the way to the crisis page. Whether the pill should be first in the order instead is put to the owner with question 10.

### If the passcode is forgotten (phone 43). Proposed

Draft 1 left a person who had forgotten the passcode on the lock for good: "Delete everything" is behind the lock and asks for the passcode. This page is the way forward. It is a screen with no frame, pushed from the lock, with a back pill "Lock" where the help pill stood, so the crisis page is two taps away.

- Title "If the passcode is forgotten".
- "There is no way to recover a passcode, and no way to open what is stored here without it."
- "You can keep trying. Nothing counts the tries, and trying deletes nothing."
- "Or you can start again. That deletes what is stored on this phone and opens Adnotia as new. A backup you saved can then be restored, with the passphrase it was made with."
- "Start again", an ash-20 pill. It is not the white pill: the page's leading way on is back to the lock.

Every word is **proposed**. **Choices: 2.** Back to the lock, and Start again.

### Start again (phone 44). Proposed

A stone sheet from y 520, raised from that page and from "Your data could not be opened".

- Title "Start again".
- "Delete what is stored on this phone and start again? It cannot be undone from inside the app, only from a backup you saved."
- "Delete and start again", a quiet pill, never coloured.

**Choices: 2.** The pill and Close. Afterwards the app opens on first run, where "Restore from a backup" stands. No backup is offered first, because nothing can be read to put in one. No passcode is asked, because the person has not got it. This gives nobody more than the phone already gives: whoever holds the unlocked phone can delete the app. Whether that is acceptable is question 18.

### Direction B: the app's own keypad (phone 8)

Ten digit keys of 72 pt, Delete and Unlock, drawn by the app. Easier to hit with one thumb. **Cost:** thirteen choices on one screen where the rule is five; no pasting and no password manager; a keypad to build and make accessible twice. To fit, it also drops the visible "Passcode" label, the line about recovery and "Forgotten it?". Not recommended.

### The phone's own unlock (phone 9). Proposed, a new decision

The brief allows it: "The key may be held by the platform's secure store and released by biometrics as a convenience; the passcode remains the thing that unlocks." If the person turned it on (section 6), the lock shows:

- the same title and recovery line;
- a white pill named by the platform, drawn here as "Unlock with Face ID";
- "Enter passcode", an ash-20 pill, which shows direction A, where "Forgotten it?" stands.

**Choices: 3.** The phone's own prompt is drawn by the phone and is not on the board. If the check fails or is cancelled, this screen stays and nothing is said about it. See questions 3 and 4.

## 6. Passcode (phones 15 to 21, 47)

Settings, first row. Its second line reads "Off" or "On", the first build's values.

### Off (phone 15)

- Title "Passcode".
- "A passcode encrypts what is stored on this phone, so someone who gets hold of the phone or its files finds nothing they can use. It cannot protect what is on the screen while the app is open." (**proposed**; it replaces the first build's paragraph about browser extensions.)
- "There is no way to recover it. Forget it and what is here is gone." (the first build's.)
- "Set a passcode", a white pill (the first build's).
- A row "Keep a backup first" (the first build's heading) with the second line "Opens Backups" (**proposed**).

**Choices: 4**, with the capsule and capture. The first build would not let a passcode be changed until a backup had been made in the same visit. Here it is said and not forced. See question 6.

### Set a passcode (phones 16 and 17)

A stone sheet from y 188, with the number pad, and the capsule on its top edge at 110–174 (section 3). "Passcode" with "Six digits or more." at the right of its label; "Type it again"; "Set a passcode", a charcoal pill. Digits show as dots.

Reasons, as said lines under the field they are about: "Six digits or more, numbers only." and "The two do not match." (the first build's). What was typed is kept. If the passcode cannot be set: "That could not be set, and nothing has been encrypted." (the first build's, less "You can try again in Settings.", since this is Settings.)

**Choices: 4.** The two fields, the pill, Close. With a keyboard up, the dock, the drawer and the tabs stay behind it (SPEC 3). With the reason showing, the pill ends at 536 and the keys start at 560.

**A secret is not kept as a draft.** SPEC 9.9 says anything typed in a sheet is kept when it closes. That is not applied to a passcode or a passphrase: every such field on this board is emptied when its sheet closes, by Close, a swipe, a tap outside, Me or Android's back, and when the app is left. "What was typed is kept" above means kept while the sheet stays open and a reason is showing.

### On (phone 18)

- Title "Passcode"; a said line "On. What is stored on this phone is encrypted." (**proposed**, from "Passcode saved. Data in this browser is encrypted.")
- A list of four rows: "Change passcode"; "When it locks" with its current value (**proposed**); the phone's own unlock, named by the platform, with "Off" or "On" (**proposed**); "Remove passcode".
- "Lock now", an ash-20 pill.

**Choices: 4.** The list, Lock now, the capsule, capture.

### Change passcode (phone 19)

A sheet from y 110, with no capsule (section 3 and question 19). "Current passcode"; "New passcode" with "Six or more digits."; "Repeat new passcode"; "Change passcode". All the first build's. The first build wrote the same rule two ways, "Six digits or more." on setting and "Six or more digits." on changing, and both are reused verbatim on sheets that now sit one tap apart (question 21). Reasons in place: "Enter the same passcode twice, using six or more digits." and "The passcode could not be changed. Nothing has changed." **Choices: 5.**

### When it locks (phone 20). Proposed, a new decision

The first build locked on reload or on "Lock now". A phone app needs a rule for leaving and coming back. One list of three option rows, a check at the right of the chosen one:

- "When I leave the app" (the default drawn);
- "After five minutes away";
- "Only when I choose Lock now".

Then, in ash meta: "A timer you started keeps running while the app is locked. The phone's Lock Screen shows its minutes, and leaves out the words of the step." This last sentence describes a decision nobody has taken, and SPEC 6 draws the opposite: the step's words on the Lock Screen. See question 5.

**Choices: 3.**

### Remove passcode (phone 21)

A sheet from y 218, with the capsule on its top edge. "Without a passcode, what is stored on this phone is not encrypted." (**proposed**); "Current passcode"; "Remove passcode", a quiet pill, never coloured. Afterwards the Passcode page shows the off state. **Choices: 3.**

**Reading order, every sheet.** Title; Close; each label with its field; the said line; the pill.

## 7. Me and Settings (phones 11 to 14, 41, 49)

**Me** keeps SPEC 12's five rows, in SPEC's order. Nothing is added to it but the fortnightly line of section 9.

### Settings, direction A: an index (phones 12 and 14). Recommended

A page title "Settings" and one list of six rows, each a name over a second line that says where it stands:

| Row | Second line | Opens |
|---|---|---|
| Passcode | "Off" or "On" | Section 6 |
| Backups | "None yet" or "Last backup 8 November" | Section 8 |
| Reminders | "Only the ones you set" (**proposed**) | Section 10 |
| Rewards | "Off until chosen" (the brief's phrase) | Not in this area |
| Text and display | "Places, motion and text" (**proposed**) | Not in this area |
| Your data | "What is kept here, and deleting it" (**proposed**) | Section 11 |

The first five names are SPEC 12's own list ("lock, backup, rewards, reminders, text and display"). "Your data" is added.

**Choices: 3.** The list, the capsule, capture. No page under Settings passes five, so QUESTIONS 26 does not arise: there is no list of switches, and the capsule can stay.

**States.** White places (phone 14): only the ground changes. Larger text (phone 41): row names at 23/28, second lines at 17/22, and the list scrolls under the dock line. 320 × 568 (phone 49): the title and three and a half rows show, and the rest scroll under the dock line. Every second line drawn fits on one line at 272 wide; a longer one, such as a date written out at larger text, wraps. Nothing else changes.

### Settings, direction B: one long page (phone 13)

Everything on one scroll under section labels, as the prototype's Settings is now: the passcode row, Save and Restore, then each switch with its helper line. **Cost:** the part that fits on one screen is already eight choices with the capsule and capture, and the page grows with every setting. Not recommended.

## 8. Backups (phones 22 to 29, 40, 46)

Settings, second row.

### The page, and what the person is told about cloud backup (phone 22)

- Title "Backups".
- The statement, in the reading role (**proposed**): "Adnotia keeps one copy of what you enter, on this phone, and sends it nowhere. It asks the phone to leave that copy out of the phone's own cloud backup, and cannot make the phone do so. Deleting the app deletes all of it, and so does losing the phone without a backup you saved."
- A state line: "Last backup" over "None yet", or a date.
- "Save a backup", a white pill (**proposed**, for "Download a backup"), and "Restore", an ash-20 pill (the first build's button).
- In ash meta (**proposed**): "A backup is one encrypted file, kept where you choose. It is also how to move to a new phone."

This page is the whole of what the person is told. There is no switch, because there is nothing to choose: the app opts out. "Asks" is deliberate. Apple describes its exclusion flag as not a mechanism to guarantee exclusion, so the app says what it does and not what the phone will do.

**One degree of certainty, everywhere.** Draft 1 followed "asks" with "so nothing is copied to an account", which states the outcome the sentence before it declined to promise. Every sentence about where the data is now keeps to the same line:

| Said flatly, because it is the app's own doing | Not said, because it is the phone's |
|---|---|
| Adnotia keeps what is entered on this phone, in one copy | That it is the only copy anywhere |
| Adnotia sends it nowhere; there is no account, no server, no advertising and no analytics | That nothing is ever copied to an account |
| Adnotia asks the phone to leave it out of the phone's cloud backup | That the phone does leave it out |
| Deleting the app deletes all of it; a backup the person saved is how to keep or move it | What a direct phone-to-phone transfer carries (question 15) |

The sentences this governs are first run's first and third paragraphs, this statement, and the paragraph on Your data. The lock keeps the first build's "Nothing is sent anywhere." verbatim; it is true of the app and is listed with question 17. The brief's phrase is "your data never leaves the device", and whether the app may say that is the owner's, in the same question. The Library board's About page still carries "so the only copy is the one on this phone" (its point 5); that sentence belongs to that board and should be brought into line there.

**Choices: 4.** Save a backup, Restore, the capsule, capture.

### Save a backup (phones 23, 24 and 25)

A stone sheet from y 110, with the keyboard up and no capsule (section 3 and question 19).

- Label "A passphrase for this backup"; a white field.
- The hint, in muted meta: "Four or five ordinary words in a row, and nothing you use anywhere else. It is not your passcode, and there is no way to recover it." (the first build's.)
- "The file is called adnotia-2026-11-24.json. It stays encrypted wherever you send it." (**proposed**.)
- "Choose where to keep it", a charcoal pill (**proposed**). It opens the phone's share sheet with one file.

The passphrase shows as typed (**proposed**; see question 8). It is emptied when the sheet closes or the app is left (section 6).

**A passphrase that would not hold (phone 24).** One of ADR-041's five reasons stands where the hint was, as a said line, in the first build's words:

- "Use at least 12 characters. Four or five ordinary words in a row is easier to remember than a short password, and much harder to break."
- "Digits alone are guessed quickly, however many there are. Use words as well."
- "This repeats too few different characters to be hard to guess."
- "That is a run of keys off the keyboard, which is one of the first things a guessing program tries."
- "That is one of the most commonly used passwords, so it is already in every guessing list."

Also the first build's: "Preparing the file." on the pill while it works, and "That backup could not be made. Nothing has changed."

**The share sheet (phone 25)** is the phone's. The app supplies the file and its name. Where it goes, the person's own cloud drive included, is the person's choice, and the sentence above the pill has already said that it stays encrypted.

**Afterwards (phone 26).** The state line reads "Today, 24 November", and a said line (**proposed**): "Handed to the phone as adnotia-2026-11-24.json. Adnotia cannot see where it was kept." The first build's "Saved as …" would claim more than a phone app can know. If the share sheet is cancelled, nothing is said and the date does not change. See question 9.

**Choices: 3** on the sheet.

### Restore (phones 27, 28 and 29)

"Restore" opens the phone's own file picker, then a sheet from y 110, with no capsule:

- Label "Backup file" (**proposed**); the file's name in a white when pill, which opens the picker again.
- Label "The passphrase that backup was made with"; a white field.
- "Restoring adds to what is here rather than replacing it, so nothing you have already recorded is lost."
- "Restore", a charcoal pill.

**Said lines, the first build's:** "Reading the file."; "That file could not be opened. Nothing has changed. Check the passphrase."; "That file is not an Adnotia backup."; "This backup is encrypted. It needs the passphrase it was made with."; "The backup was merged, but could not be saved. Keep this page open and try saving again."

**Afterwards (phone 29).** The sheet closes and the Backups page carries the result as a said line, in the first build's form: "212 added, 9 updated, 2 profiles added." The profile clause appears only when the backup brought child profiles. These count what arrived; nothing counts anything undone. Under schema 2, tasks and routines merge by id and the reward settings on the phone stand (ADR-046).

**Long text (phone 28).** A long file name keeps its start and ends in an ellipsis inside its pill; the spoken label carries all of it. A long passphrase shows its end, where the typing is.

**Choices: 4** on the sheet.

**States of the page.** None yet; one or many (a single date either way; the app keeps no list of backups, because it cannot see them); 320 × 568 (phones 46 and 40): as the page opens, the title and the statement fill the first screen and there is no action on it but the capsule and capture; the fade under the last line says there is more (phone 46). The state line and the two pills follow one scroll down (phone 40, drawn scrolled by 196).

**Reading order, the page.** Title; the statement; "Last backup", its value; the said line when present; Save a backup; Restore; the last line.

## 9. The fortnightly backup line: two directions (phones 11 and 30)

The first build showed one plain line, at most once every fourteen days, once there were five entries. ADR-044 says "The app raises nothing on its own initiative." A line inside the app is not an alert, but it is the app speaking first, so whether it survives at all is the owner's (question 2). If it does:

**Direction A: on Me, under the five rows (phone 11). Recommended.** A note card (ash-8, radius 20) holding the sentence in white 15/20, "Save a backup" as a 44 pt ash-20 pill and "Not now" as a text button. It is seen only by someone who opened Me. There is no badge on the Me pill and nothing on Today. "Not now" (the first build's word for dismissing this line) puts it away for fourteen days; saving a backup does the same. **Choices on Me: 5.** The list, Save a backup, Not now, the capsule, capture. **Cost:** a person who never opens Me never sees it.

**Direction B: on Today when nothing runs (phone 30).** The same card under the header. **Cost:** housekeeping on the one screen kept for the present, and it is harder to say the app raised nothing. With a task paused, Today is already at five choices and has no room for it.

**Words.** With a backup behind it, the first build's: "Last backup was 16 days ago. Worth doing another before you lose anything." With none, the first build's sentence named browsers, so a new one is needed (**proposed**): "No backup yet. The only copy Adnotia keeps of what you have entered is on this phone. One step saves a file you can restore from." The first build's version also opened with a count of entries; the proposal drops it. See question 2.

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

**Reading order.** Title; the sentence; the pill and its note when present; each row as "name, when".

Where a reminder is set (the when sheet) is not in this area, and SPEC has only described it.

## 11. Your data (phones 36, 37, 38 and 47)

Settings, last row.

- Title "Your data".
- In ash meta (**proposed**, the first build's "Where your data is" with the browser taken out and said of the app alone, as section 8 sets out): "Adnotia keeps what you record on this phone and sends it nowhere. There is no account, no server and no analytics. Deleting the app deletes all of it, which is why backups matter."
- Label "Delete what one tool holds" (**proposed**), then a list with a row for each tool that holds something: here Sleep and Exercise. No second line and no counts. A tool with nothing recorded has no row, so no row opens a sheet that would delete nothing; the line under the list says so: "A tool with nothing recorded is not listed." (**proposed**). Draft 1 listed Mindfulness with "Nothing recorded" and a chevron.
- **None:** when no tool holds anything, the label and the list give way to one line, "No tool has anything recorded." (**proposed**; not drawn).
- "Delete everything", a text button in ash (**proposed**).

**Choices: 4.** The list, Delete everything, the capsule, capture.

**Delete one tool's data (phone 37).** A sheet from y 496, with the capsule on its top edge, titled with the tool's name: "Delete all Sleep data? This cannot be undone here." (the first build's, less "in this space", the same trim the Medication board proposes) and "Delete data", a quiet pill (the first build's label). Afterwards the page carries "Data deleted." as a said line. **Choices: 2.**

**Delete everything (phone 38).** A sheet (**proposed**): "Delete everything on this phone? All that you have entered goes: tasks, routines, every record and every setting. It cannot be undone from inside the app, only from a backup." Then "Save a backup first", a charcoal pill, and "Delete everything", a quiet pill. The sheet is from y 374, with the capsule on its top edge. Afterwards the app opens on first run. **Choices: 3.**

**With a passcode set (phone 47).** Choosing "Delete everything" on that sheet replaces it with a second one, from y 300, with the number pad: "Current passcode" and "Delete everything", a quiet pill, both words already in use. A passcode that is not right is answered in place with the lock's sentence, "That passcode did not open this data. Nothing has changed." **Choices: 3.** Draft 1 described the field on the first sheet, where the paragraph, the field and two pills do not fit above the keys with the capsule clear. Since "Start again" on the lock deletes without the passcode, this step guards against a slip more than against another person (question 14).

Destructive actions are never coloured (SPEC 9.5). The step before each is a quiet text button or a row; the sheet is the confirm step.

Medication's data and a child's profile are deleted behind their own doors, in their own boards' words, so that this page names neither.

## 12. Left out

- **Rewards and Text and display.** Each is a row in Settings and nothing more here. The prototype's switches for places, motion and the done list belong on those two pages.
- **The when sheet**, where a reminder is set, and the warning set when a timer starts. Only the permission moment and the list are drawn.
- **Sound and haptics** for an alert. Undecided in the research.
- **The child's exit code**, and whether the phone's own unlock may release the child's surface. The Family area's, and the owner's.
- **The capsule on three sheets:** Change passcode, Save a backup and Restore. It is drawn on every other sheet raised from a place. See section 3 and question 19.
- **Paid extensions:** where "what is paid and what never is" is said, and the store's restore-purchases control. No extension exists to draw.
- **Store privacy labels, category and age rating.** For the store-readiness review.
- **The charcoal set at night** (sheets, drawer and keyboard), a left-handed dock, and the home-screen widget, as SPEC 13 lists them.
- **Described and not drawn:** direction B of the fortnightly line with no backup yet; "Preparing the file." and "Reading the file." on their pills (the lock's working state is phone 48); "Data deleted."; Your data when no tool holds anything; first run A at larger text (the rule is phone 45's); the said line on the lock at 320 and at larger text, where the column scrolls.
- **Large text beyond the screens drawn.** Sheets with three fields need checking at the largest sizes; the plan is that the sheet scrolls under its title row.
- **The Library board's About page, point 5,** still says "so the only copy is the one on this phone". It is that board's sentence and is not changed from here (section 8).

## 13. Measured in the render

Measured in Chromium from the rendered board, on all 49 phones, by the render script kept in the scratchpad. Measured again after the changes of draft 2.

- **Network:** no request. Instrument Sans loads from `src/bench/fonts/`.
- **Text size:** nothing under 12 px. The smallest of this area's own text is 13/18 (labels and second lines).
- **Targets:** every link, button, radio and field is at least 44 × 44. "Forgotten it?" is 105 × 44. The lock's keypad keys in direction B are 72.
- **Contrast:** read from the pixels under each run of text, with the text hidden. Nothing under 4.5:1. The lowest on the board is 4.72, terracotta on the lifted capsule, which is SPEC's own closest pair. This area's own pairs are ash on ash-8 (5.9), muted on stone (5.9), white on ash-8 (13.2) and charcoal on stone (13.4). Text that has scrolled under the dock line's fade is not counted.
- **Clear of the keys:** Set a passcode with its reason showing ends at 536, the keys at 560. The lock at 320 ends at 312, the keys at 330. The lock at larger text ends at 408, the keys at 560.
- **The capsule on a sheet:** at 110–174 on Set a passcode, 8 under the header row, and lower on every other sheet that carries it.
- **Choices** (the frame not counted; a list counted once; the system's keys, share sheet and alert not counted; the capsule as a picture on a sheet not counted):

| Phone | Choices | Phone | Choices |
|---|---|---|---|
| 1 First run A | 3 | 26 Backups, saved | 4 |
| 2 After Start | 2 | 27, 28 Restore | 4 |
| 3 First run B, step 1 | 2 | 29 Backups, restored | 4 |
| 4 First run B, step 2 | 4 | 30 The line on Today, B | 4 |
| 5 First run B, step 3 | 5 | 31 Permission sentence | 3 |
| 6, 7 Lock A | 4 | 32 The phone's question | 0 of the app's |
| 8 Lock B | **13** | 33 Reminders, many | 3 |
| 9 Lock, phone's unlock | 3 | 34 Reminders, refused | 4 |
| 10 Could not be opened | 3 | 35 Reminders, none | 2 |
| 11 Me with the line | 5 | 36 Your data | 4 |
| 12, 14 Settings A | 3 | 37 Delete a tool's data | 2 |
| 13 Settings B | **8** | 38 Delete everything | 3 |
| 15 Passcode, off | 4 | 39 Lock, 320 | 4 |
| 16, 17 Set a passcode | 4 | 40, 46 Backups, 320 | 4 |
| 18 Passcode, on | 4 | 41 Settings, larger text | 3 |
| 19 Change passcode | 5 | 42 Lock, larger text | 4 |
| 20 When it locks | 3 | 43 Passcode forgotten | 2 |
| 21 Remove passcode | 3 | 44 Start again | 2 |
| 22 Backups | 4 | 45 First run A, 320 | 3 |
| 23, 24 Save a backup | 3 | 47 Delete everything, passcode | 3 |
| 25 Share sheet | 0 of the app's | 48 Lock, opening | 4 |
| | | 49 Settings, 320 | 3 |

The two over five are the directions not recommended, and are over five on purpose: that is their cost.

## 14. Shots

`shots/first-run-lock-backup-NN-name.png`, one per phone, 422 × 876 at 1x (the 320 phones are smaller), and `shots/first-run-lock-backup-board.png` for the whole board. All were rendered again for draft 2, and once more at 1x when the folder was assembled, to keep the pictures under 40 MB.

01-first-run-a, 02-first-run-a-then, 03-first-run-b-1, 04-first-run-b-2, 05-first-run-b-3, 06-lock-a, 07-lock-a-wrong, 08-lock-b, 09-lock-biometric, 10-lock-could-not-open, 11-me-backup-line, 12-settings-a, 13-settings-b, 14-settings-white, 15-passcode-off, 16-passcode-set, 17-passcode-set-mismatch, 18-passcode-on, 19-passcode-change, 20-passcode-when-it-locks, 21-passcode-remove, 22-backups-none, 23-backup-save, 24-backup-save-problem, 25-backup-share, 26-backups-saved, 27-restore, 28-restore-wrong, 29-backups-restored, 30-backup-line-today, 31-alerts-ask, 32-alerts-system, 33-reminders, 34-reminders-refused, 35-reminders-empty, 36-your-data, 37-delete-tool, 38-delete-everything, 39-lock-320, 40-backups-320, 41-settings-larger-text, 42-lock-larger-text, 43-lock-forgotten, 44-lock-start-again, 45-first-run-a-320, 46-backups-320-top, 47-delete-everything-passcode, 48-lock-opening, 49-settings-320.

## 15. Proposed wording, for the owner

**Read by a clinician: nothing.** No page in this area is printed or handed to anyone.

**Shown to a child: nothing.** No page in this area is on the child's surface. The lock, first run and Settings are the adult's and the parent's.

Everything below is new, is read by the person using the app, and is **proposed, for the owner**. Rows marked "draft 2" are new or reworded since the first draft.

| Words | Where |
|---|---|
| "Before you start" | First run A, title |
| "Adnotia keeps what you enter on this phone and sends it nowhere. There is no account, no server, no advertising and no analytics." | First run A, paragraph 1. Draft 2 |
| "Adnotia keeps one copy, on this phone. If the phone is lost or the app is deleted, what you entered goes with it, unless you saved a backup. Backups and a passcode are in Me, under Settings." | First run A, paragraph 3. Draft 2 |
| "Start" | First run A |
| "Exercise", for the first build's "Moving" | First run B, step 2. Draft 2 |
| "Forgotten it?" | The lock, beside Unlock. Draft 2 |
| "If trying again does not open it, you can start again. That deletes what is stored on this phone, and a backup you saved can then be restored."; "Start again" | The lock, when the data could not be opened. Draft 2 |
| "Lock" (the back pill); "If the passcode is forgotten"; "There is no way to recover a passcode, and no way to open what is stored here without it."; "You can keep trying. Nothing counts the tries, and trying deletes nothing."; "Or you can start again. That deletes what is stored on this phone and opens Adnotia as new. A backup you saved can then be restored, with the passphrase it was made with."; "Start again" | The page for a forgotten passcode. Draft 2 |
| "Start again" (title); "Delete what is stored on this phone and start again? It cannot be undone from inside the app, only from a backup you saved."; "Delete and start again" | The Start again sheet. Draft 2 |
| "A passcode encrypts what is stored on this phone, so someone who gets hold of the phone or its files finds nothing they can use. It cannot protect what is on the screen while the app is open." | Passcode, off; first run B, step 3 |
| "Opens Backups" | Passcode, off, second line of "Keep a backup first" |
| "On. What is stored on this phone is encrypted." | Passcode, on |
| "When it locks"; "When I leave the app"; "After five minutes away"; "Only when I choose Lock now" | Passcode, on, and its page |
| "A timer you started keeps running while the app is locked. The phone's Lock Screen shows its minutes, and leaves out the words of the step." | When it locks |
| "Unlock with Face ID" (the platform's name for its own check); "Enter passcode"; the row "Face ID" with "Off" / "On" | The lock; Passcode, on |
| "Without a passcode, what is stored on this phone is not encrypted." | Remove passcode |
| "Reminders" / "Only the ones you set"; "Text and display" / "Places, motion and text"; "Your data" / "What is kept here, and deleting it"; "Last backup 8 November" | Settings rows |
| "Adnotia keeps one copy of what you enter, on this phone, and sends it nowhere. It asks the phone to leave that copy out of the phone's own cloud backup, and cannot make the phone do so. Deleting the app deletes all of it, and so does losing the phone without a backup you saved." | Backups, the statement. Draft 2 |
| "Last backup"; "Today, 24 November" | Backups, state line |
| "Save a backup" | Backups; the fortnightly line; for "Download a backup" |
| "A backup is one encrypted file, kept where you choose. It is also how to move to a new phone." | Backups |
| "The file is called adnotia-2026-11-24.json. It stays encrypted wherever you send it." | Save a backup |
| "Choose where to keep it" | Save a backup, the pill |
| "Handed to the phone as adnotia-2026-11-24.json. Adnotia cannot see where it was kept." | Backups, after saving |
| "Backup file" | Restore, label |
| "No backup yet. The only copy Adnotia keeps of what you have entered is on this phone. One step saves a file you can restore from." | The fortnightly line, with no backup; not drawn. Draft 2: "the only copy" became "the only copy Adnotia keeps" |
| "Before the phone asks"; "You asked for a reminder at 10:30. The phone will now ask whether Adnotia may send notifications."; "Adnotia sends only what you set: a reminder you asked for, or a warning from a timer you started. It sends nothing of its own."; "Continue" | The permission sentence |
| "Only the ones you set. Adnotia sends none of its own."; "None set." | Reminders |
| "The phone is not letting Adnotia send notifications, so what you set shows only inside the app."; "Open the phone's settings"; "Opening this leaves Adnotia." | Reminders, when the phone said no |
| "Adnotia keeps what you record on this phone and sends it nowhere. There is no account, no server and no analytics. Deleting the app deletes all of it, which is why backups matter." | Your data. Draft 2 |
| "Delete what one tool holds"; "A tool with nothing recorded is not listed."; "No tool has anything recorded." (not drawn); "Delete everything" | Your data. Draft 2: "Has entries" and "Nothing recorded" are gone |
| "Delete all Sleep data? This cannot be undone here." | Delete one tool's data (a trim of the first build's) |
| "Delete everything on this phone? All that you have entered goes: tasks, routines, every record and every setting. It cannot be undone from inside the app, only from a backup."; "Save a backup first" | Delete everything |

**Reused unchanged from the first build:** every word on the lock in direction A but "Forgotten it?", including "Opening your data." and "That passcode did not open this data. Nothing has changed."; "Your data could not be opened" and "The stored data has been left in place."; "Try again"; "There is no way to recover it. Forget it and what is here is gone."; "Set a passcode", "Passcode", "Six digits or more.", "Type it again", "Not now" on the passcode offer; "Six digits or more, numbers only."; "The two do not match."; "Keep a backup first"; "Change passcode", "Current passcode", "New passcode", "Six or more digits.", "Repeat new passcode", "Remove passcode", "Lock now"; "None yet"; "Restore"; "A passphrase for this backup" and its hint; the five passphrase reasons; "Restore from a backup"; "The passphrase that backup was made with"; the restore sentence and its failure lines; "{n} added, {n} updated, {n} profiles added."; "Last backup was 16 days ago. Worth doing another before you lose anything."; "Not now" on the fortnightly line (`src/kernel/shell/views.ts`; draft 1 wrongly listed it as new); "Delete data"; "Data deleted."; all of first run B but the one paragraph and the name "Exercise".

**Not carried over from the first build:**

- "Try again, or open an encrypted backup in another copy of Adnotia." A phone holds one copy of the app.
- The passcode page's "at least eight characters" for a backup passphrase. The rule is twelve (ADR-041).
- "Everything you record stays in this browser … and nothing is ever sent anywhere." It named the browser, and "nothing is ever sent anywhere" says more than the app can know of the phone.

## 16. Questions for the owner

1. **Cloud backup.** The request for this board spoke of cloud backup the person chose. ADR-043, ADR-044 and the brief describe only an opt-out with no switch, and that is what is drawn. Is that right, or is a chosen cloud backup a new decision to be written down first?
2. **The fortnightly line.** Does it survive "the app raises nothing on its own initiative"? If so, on Me (A) or on Today (B)? And may it keep "Last backup was 16 days ago", which counts days since, or should it give the date?
3. **The phone's own unlock.** Offered in the first version or not? If so, how often is the passcode itself asked for, given that a passcode never typed is a passcode forgotten, and it cannot be recovered?
4. **Naming it.** The pill and the row carry the platform's own name ("Face ID", "fingerprint"). Is that acceptable, or should the app use one neutral phrase on both platforms?
5. **A locked app and the phone's Lock Screen.** Two things still speak there while the app is locked. The Live Activity and Android's notification show the running step's words, as SPEC 6 draws them. And a reminder the person set shows its task's title as a notification. Should either show less while the app is locked, for example the minutes alone and "A reminder from Adnotia"? Phone 20's sentence says the timer shows only its minutes, which nobody has decided, and says nothing of reminders.
6. **A backup before changing the passcode.** The first build forced one. Here it is said and not forced. Which?
7. **When it locks.** Are these the three options, and is "When I leave the app" the default? Its cost: the key is worked out again on every return, which is 1,200,000 rounds by design and a wait of a moment each time (phone 48). The phone's own unlock (question 3) or "After five minutes away" as the default would spare that.
8. **The passphrase shown as typed.** It is typed once and never confirmed, on a phone keyboard. Shown by default, hidden by default, or typed twice?
9. **What counts as a backup made.** The app cannot see whether the share sheet saved the file. Phone 26 records the date when the file is handed over and says so. Is that honest enough to move "Last backup"?
10. **Help before unlocking.** The crisis page is one tap from the lock and from first run, without the passcode. It holds nothing of the person's. Confirm. And in the spoken order on the lock, should the help pill come first, before the title and the passcode field, or last as specified?
11. **Capture while locked.** Not offered here. A thought could be taken down on the lock and held outside the encrypted data until the next unlock; that is a real convenience and a real hole. Leave it out?
12. **First run.** A or B. And under A, are three paragraphs before Start too many?
13. **Deleting tasks and routines alone.** "Your data" lists the Library tools that hold something. Is "Delete everything" enough for tasks and routines, or do they want a row?
14. **Delete everything with a passcode set.** Asking for the passcode first, as a second step, is proposed (phone 47). Since "Start again" on the lock deletes without it, the step only guards against a slip. Keep it?
15. **Moving phones.** Whether the app's data travels in a direct phone-to-phone transfer is unverified and belongs to the build. Until it is known, the app says a backup is how to move, and no longer says the copy on the phone is the only one. Confirm that is the claim to make.
16. **Me's two doors.** This board draws Me with all five of SPEC's rows. QUESTIONS 19 is still open and is not settled here.
17. **How sure the app may sound about privacy.** The brief says "Everything a person enters stays on their phone" and that "Nothing is sent anywhere" becomes "your data never leaves the device". But the exclusion from the phone's cloud backup is a request the phone may not honour, and a phone-to-phone transfer is unverified. This board therefore says only what Adnotia does (section 8). Is that the line? Or may the app state the outcome once the build has shown it holds on both platforms? The lock still carries the first build's "Nothing is sent anywhere."; keep it, or change it to match?
18. **A forgotten passcode, and data that will not open.** Proposed: "Forgotten it?" on the lock, a page that says there is no recovery, and "Start again", which deletes what is stored after one confirm step and needs no passcode. The other way is to offer nothing in the app and tell the person to delete the app and install it again. Which? If the first: is it right that the lock always shows "Forgotten it?", or only after a passcode has failed? And is deleting from the lock without the passcode acceptable, given that deleting the app does the same?
19. **Three sheets without the capsule.** Change passcode, Save a backup and Restore need to rise to y 110 to clear the keyboard, and a capsule on that edge would cover the back pill and Me. SPEC 9.9 says every sheet raised from a place carries it. Three ways out: SPEC says the capsule gives way when a sheet rises above 188 (drawn here); these three become pages, where SPEC 3 already puts the capsule behind the keyboard; or the capsule covers the header row. Which?
20. **"Exercise" or "Moving".** The first build's tool is "Moving"; SPEC 12 and the Library board say "Exercise", and this board follows them on first run B and on Your data, whose delete sheet takes the tool's name. This is question 14 of `library.md`; one answer serves both.
21. **One rule, two wordings.** "Six digits or more." (setting) and "Six or more digits." (changing) are both the first build's and now sit on neighbouring sheets. Make them one?
