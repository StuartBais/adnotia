# Lantern: first run, the lock and backups

Status: draft 1 · 16 December 2026 · Extends `design/lantern/SPEC.md` (draft 6). Proposed, like ADR-047 itself.

The board is `first-run-lock-backup.html`, and its renders are `shots/first-run-lock-backup-*.png`. Units are points on a 390 × 844 screen, as in SPEC. Nothing here assumes how the phone apps are built.

This area covers what the app says the first time it opens, the lock and its passcode, saving and restoring a backup, what the person is told about the phone's own cloud backup, the fortnightly backup line, the moment the phone's permission for alerts is asked, deleting a tool's data and deleting everything, and how Me and Settings hold all of it.

## 1. What is settled elsewhere and only followed here

- **The frame, tokens, type and components** are SPEC's. The board uses `board.html`'s stylesheet unchanged and adds to it. The reading role (17/26 at 450) and the page under a back pill are the Library board's.
- **The rules of the passcode and the backup** are the first build's: digits only, six or more; a backup passphrase of 12 characters or more that passes ADR-041's five checks, chosen for each backup and separate from the passcode; a restore that merges and never replaces; a wrong passphrase or passcode changes nothing; neither can be recovered.
- **The words** are the first build's wherever it had them. Every sentence that is not is marked **proposed** below and listed in section 12.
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

Every page under Me is pushed from a place: a back pill naming where it returns to, Me, and a page title at 32/38. The tab stays Today's.

## 3. What is the same and what is new

**The same as an existing Lantern component:** the frame, the header row, back pills, Me, the capsule, capture, the drawer and the tabs; place and page titles; menu rows with a second line and a chevron; primary, secondary and quiet pills; text buttons; the stone sheet with its title and Close; white fields in sheets; the note card; the when pill (here holding a file's name); option rows; the segmented switch; the system keyboard as a stand-in.

**New here:**

| Component | What it is |
|---|---|
| A screen with no frame | First run and the lock. Charcoal, no lamp, no tabs, no Me, no capsule, no capture, no drawer. Content is one column from y 122 (140 on the lock) |
| The help pill | "If things are bad right now", a 44 pt ash-20 pill at the left of the header row, x 24. It stands where the back pill stands, on the two screens that have no Me, so the crisis page is one tap away before anything is unlocked or set up |
| A field on charcoal | ash-8, radius 16, 56 tall, white 22/28. The note field's fill used for typing. Its label is a section label, 13/18 at 650 in ash, 6 above it |
| A state line | A section label over a value at 17/22, 600: "Last backup" over "8 November" |
| A said line | Meta at weight 600 in white on charcoal, or in charcoal on stone. It carries a result or a reason in place: no colour, no icon, no motion. Announced once (`role="alert"` for a reason, `role="status"` for a result). It stays until the page or sheet is left |
| The number pad, the share sheet and the permission alert | The system's own drawing, shown as stand-ins. The app draws none of them |

## 4. First run: two directions (phones 1 to 5)

The brief: "First run asks for nothing it can ask for later, and the app is usable before any setup." The first build asked three things in three steps. That is a real choice, so both are drawn.

### Direction A: one page, once (phones 1 and 2). Recommended

**Surfaces.** A screen with no frame.

**Parts, top to bottom.**

- 58–102: the help pill.
- 122: page title "Before you start" (**proposed**).
- Three paragraphs in the reading role, white:
  1. "Everything you enter stays on this phone. There is no account, no server, no advertising and no analytics." (**proposed**; the brief's own sentence, turned to "you".)
  2. "It is a helper. It is not a treatment, a diagnostic tool, a prescriber, a medical device or a crisis service, and it never says it is." (the brief's sentence, unchanged.)
  3. "The only copy is the one on this phone. If the phone is lost or the app is deleted, what you entered goes with it, unless you saved a backup. Backups and a passcode are in Me, under Settings." (**proposed**.)
- "Start", a white pill, 56 tall (**proposed**).
- "Restore from a backup", a text button in ash (the first build's heading), for someone arriving from another phone. It opens the phone's file picker and then the restore sheet of section 8.

**Choices: 3.** The help pill, Start, Restore from a backup.

**Then.** Start opens Today as SPEC draws it with nothing planned (screen 7b, phone 2). The page is never shown again. Nothing is switched on or chosen. Sleep, Exercise, Mindfulness, Medication and Family are each met at their own door, with their own tier sentence and their own question, as the Library and Medication boards draw them.

**What became of the first build's three steps.** "What would you like help with?" and "This is for me / for a child I care for" are answered by using the app: Family is a row in Me. "Which of these would help?" is answered at each tool's door. "Lock this with a passcode?" is Settings, Passcode, and the third paragraph says where.

**Cost.** A person can go a long time without a passcode or a backup because nothing asked. The third paragraph and the fortnightly line (section 9) are the only answers to that.

**Reading order.** Help pill; title; the three paragraphs; Start; Restore from a backup.

### Direction B: the first build's three steps (phones 3, 4 and 5)

1. **Phone 3.** "What would you like help with?" / "You can change any of this later." Two rows: "This is for me", "This is for a child I care for". All the first build's words. **Choices: 2.**
2. **Phone 4.** "Which of these would help?" / "Turn on as few or as many as you like. Nothing is on until you say so." A list of tools, each with its name, its summary, its tier in the rubric's own sentence and "Turn this on" (a 44 pt ash-20 pill; "On" once chosen). "Done" and "Back" stand on the dock line, 64 tall. All the first build's words. **Choices: 4.**
3. **Phone 5.** "Lock this with a passcode?" / "Optional. You can set one later, or remove it." / the paragraph of section 6 (**proposed**) / "There is no way to recover it. Forget it and what is here is gone." / fields "Passcode" ("Six digits or more.") and "Type it again" / "Set a passcode" and "Not now". **Choices: 5.**

**Cost.** Three screens and a long read stand between a person and their first task. Step 1 asks what Me's Family row asks later. Step 2 puts every tier sentence, and the medication question, in front of someone who came to write down one thing. It is what the brief rules out. It is drawn so the owner can see what is being given up, which is the passcode offer arriving unasked.

## 5. The lock (phones 6 to 10, 39, 42)

What the app opens on when a passcode is set. Nothing behind it is readable, so nothing of the frame is drawn: no tabs, no Me, no capsule, no capture. The crisis page holds nothing of the person's and stays one tap away.

### Direction A: a field and the phone's number pad (phones 6 and 7). Recommended

**Parts.**

- 58–102: the help pill.
- 140: page title "Unlock your data".
- "Your passcode cannot be recovered. Nothing is sent anywhere." in ash meta.
- Label "Passcode", then a field on charcoal showing one dot for each digit, with the caret. The phone's number pad is up when the screen appears, as the keyboard is in capture.
- "Unlock", a white pill.

All the words are the first build's.

**Choices: 3.** The help pill, the field, Unlock. The keys are the phone's.

**States.**

| State | What shows |
|---|---|
| Empty | The field with its caret |
| Typing | Dots. Any length; the field accepts pasting and a password manager (WCAG 3.3.8) |
| Working | The pill reads "Opening your data." and takes no second tap. Turning a passcode into a key takes a moment on a phone |
| A passcode that did not open it (phone 7) | The field empties. Under it, a said line: "That passcode did not open this data. Nothing has changed." No shake, no colour, no count of tries and no waiting time |
| The data could not be opened (phone 10) | Title "Your data could not be opened"; "The stored data has been left in place. Try again, or open an encrypted backup in another copy of Adnotia."; "Try again". Two choices |
| 320 × 568 (phone 39) | The label is dropped and the field is named in its spoken label. Everything clears the keys |
| Larger text (phone 42) | Title 40/46, field 64 tall, pill 64 tall. The recovery line gives way on this screen and is carried in the title's spoken hint |

**Reading order.** Title; the recovery line; "Passcode", text field; the said line when present; Unlock; then the help pill. The help pill is first on the screen and last in the order here, so a person unlocking with a screen reader lands on the title; it is also reachable as the first item by touch.

### Direction B: the app's own keypad (phone 8)

Ten digit keys of 72 pt, Delete and Unlock, drawn by the app. Easier to hit with one thumb. **Cost:** thirteen choices on one screen where the rule is five; no pasting and no password manager; a keypad to build and make accessible twice. Not recommended.

### The phone's own unlock (phone 9). Proposed, a new decision

The brief allows it: "The key may be held by the platform's secure store and released by biometrics as a convenience; the passcode remains the thing that unlocks." If the person turned it on (section 6), the lock shows:

- the same title and recovery line;
- a white pill named by the platform, drawn here as "Unlock with Face ID";
- "Enter passcode", an ash-20 pill, which shows direction A.

**Choices: 3.** The phone's own prompt is drawn by the phone and is not on the board. If the check fails or is cancelled, this screen stays and nothing is said about it. See questions 3 and 4.

## 6. Passcode (phones 15 to 21)

Settings, first row. Its second line reads "Off" or "On", the first build's values.

### Off (phone 15)

- Title "Passcode".
- "A passcode encrypts what is stored on this phone, so someone who gets hold of the phone or its files finds nothing they can use. It cannot protect what is on the screen while the app is open." (**proposed**; it replaces the first build's paragraph about browser extensions.)
- "There is no way to recover it. Forget it and what is here is gone." (the first build's.)
- "Set a passcode", a white pill (the first build's).
- A row "Keep a backup first" (the first build's heading) with the second line "Opens Backups" (**proposed**).

**Choices: 4**, with the capsule and capture. The first build would not let a passcode be changed until a backup had been made in the same visit. Here it is said and not forced. See question 6.

### Set a passcode (phones 16 and 17)

A stone sheet from y 110, with the number pad. "Passcode" with "Six digits or more." at the right of its label; "Type it again"; "Set a passcode", a charcoal pill. Digits show as dots.

Reasons, as said lines under the field they are about: "Six digits or more, numbers only." and "The two do not match." (the first build's). What was typed is kept. If the passcode cannot be set: "That could not be set, and nothing has been encrypted." (the first build's, less "You can try again in Settings.", since this is Settings.)

**Choices: 4.** The two fields, the pill, Close. With a keyboard up, the dock, the drawer and the tabs stay behind it (SPEC 3).

### On (phone 18)

- Title "Passcode"; a said line "On. What is stored on this phone is encrypted." (**proposed**, from "Passcode saved. Data in this browser is encrypted.")
- A list of four rows: "Change passcode"; "When it locks" with its current value (**proposed**); the phone's own unlock, named by the platform, with "Off" or "On" (**proposed**); "Remove passcode".
- "Lock now", an ash-20 pill.

**Choices: 4.** The list, Lock now, the capsule, capture.

### Change passcode (phone 19)

A sheet from y 110. "Current passcode"; "New passcode" with "Six or more digits."; "Repeat new passcode"; "Change passcode". All the first build's. Reasons in place: "Enter the same passcode twice, using six or more digits." and "The passcode could not be changed. Nothing has changed." **Choices: 5.**

### When it locks (phone 20). Proposed, a new decision

The first build locked on reload or on "Lock now". A phone app needs a rule for leaving and coming back. One list of three option rows, a check at the right of the chosen one:

- "When I leave the app" (the default drawn);
- "After five minutes away";
- "Only when I choose Lock now".

Then, in ash meta: "A timer you started keeps running while the app is locked. The phone's Lock Screen shows its minutes, and leaves out the words of the step." This last sentence describes a decision nobody has taken. See question 5.

**Choices: 3.**

### Remove passcode (phone 21)

A sheet from y 218. "Without a passcode, what is stored on this phone is not encrypted." (**proposed**); "Current passcode"; "Remove passcode", a quiet pill, never coloured. Afterwards the Passcode page shows the off state. **Choices: 3.**

**Reading order, every sheet.** Title; Close; each label with its field; the said line; the pill.

## 7. Me and Settings (phones 11 to 14, 41)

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

**States.** White places (phone 14): only the ground changes. Larger text (phone 41): row names at 23/28, second lines at 17/22, and the list scrolls under the dock line. 320 wide: the rows wrap their second lines; nothing else changes.

### Settings, direction B: one long page (phone 13)

Everything on one scroll under section labels, as the prototype's Settings is now: the passcode row, Save and Restore, then each switch with its helper line. **Cost:** the part that fits on one screen is already eight choices with the capsule and capture, and the page grows with every setting. Not recommended.

## 8. Backups (phones 22 to 29, 40)

Settings, second row.

### The page, and what the person is told about cloud backup (phone 22)

- Title "Backups".
- The statement, in the reading role (**proposed**): "The only copy of what you enter is on this phone. Adnotia asks the phone to leave it out of the phone's own cloud backup, so nothing is copied to an account. Deleting the app deletes all of it, and so does losing the phone without a backup you saved."
- A state line: "Last backup" over "None yet", or a date.
- "Save a backup", a white pill (**proposed**, for "Download a backup"), and "Restore", an ash-20 pill (the first build's button).
- In ash meta (**proposed**): "A backup is one encrypted file, kept where you choose. It is also how to move to a new phone."

This page is the whole of what the person is told. There is no switch, because there is nothing to choose: the app opts out. "Asks" is deliberate. Apple describes its exclusion flag as not a mechanism to guarantee exclusion, so the app says what it does and not what the phone will do. The Library board's About page carries the same statement in one sentence, and first run carries it in its third paragraph.

**Choices: 4.** Save a backup, Restore, the capsule, capture.

### Save a backup (phones 23, 24 and 25)

A stone sheet from y 110, with the keyboard up.

- Label "A passphrase for this backup"; a white field.
- The hint, in muted meta: "Four or five ordinary words in a row, and nothing you use anywhere else. It is not your passcode, and there is no way to recover it." (the first build's.)
- "The file is called adnotia-2026-11-24.json. It stays encrypted wherever you send it." (**proposed**.)
- "Choose where to keep it", a charcoal pill (**proposed**). It opens the phone's share sheet with one file.

The passphrase shows as typed (**proposed**; see question 8).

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

"Restore" opens the phone's own file picker, then a sheet from y 110:

- Label "Backup file" (**proposed**); the file's name in a white when pill, which opens the picker again.
- Label "The passphrase that backup was made with"; a white field.
- "Restoring adds to what is here rather than replacing it, so nothing you have already recorded is lost."
- "Restore", a charcoal pill.

**Said lines, the first build's:** "Reading the file."; "That file could not be opened. Nothing has changed. Check the passphrase."; "That file is not an Adnotia backup."; "This backup is encrypted. It needs the passphrase it was made with."; "The backup was merged, but could not be saved. Keep this page open and try saving again."

**Afterwards (phone 29).** The sheet closes and the Backups page carries the result as a said line, in the first build's form: "212 added, 9 updated, 2 profiles added." The profile clause appears only when the backup brought child profiles. These count what arrived; nothing counts anything undone. Under schema 2, tasks and routines merge by id and the reward settings on the phone stand (ADR-046).

**Long text (phone 28).** A long file name keeps its start and ends in an ellipsis inside its pill; the spoken label carries all of it. A long passphrase shows its end, where the typing is.

**Choices: 4** on the sheet.

**States of the page.** None yet; one or many (a single date either way; the app keeps no list of backups, because it cannot see them); 320 × 568 (phone 40): the statement fills the first screen and the pills follow one scroll down.

**Reading order, the page.** Title; the statement; "Last backup", its value; the said line when present; Save a backup; Restore; the last line.

## 9. The fortnightly backup line: two directions (phones 11 and 30)

The first build showed one plain line, at most once every fourteen days, once there were five entries. ADR-044 says "The app raises nothing on its own initiative." A line inside the app is not an alert, but it is the app speaking first, so whether it survives at all is the owner's (question 2). If it does:

**Direction A: on Me, under the five rows (phone 11). Recommended.** A note card (ash-8, radius 20) holding the sentence in white 15/20, "Save a backup" as a 44 pt ash-20 pill and "Not now" as a text button. It is seen only by someone who opened Me. There is no badge on the Me pill and nothing on Today. "Not now" puts it away for fourteen days; saving a backup does the same. **Choices on Me: 5.** The list, Save a backup, Not now, the capsule, capture. **Cost:** a person who never opens Me never sees it.

**Direction B: on Today when nothing runs (phone 30).** The same card under the header. **Cost:** housekeeping on the one screen kept for the present, and it is harder to say the app raised nothing. With a task paused, Today is already at five choices and has no room for it.

**Words.** With a backup behind it, the first build's: "Last backup was 16 days ago. Worth doing another before you lose anything." With none, the first build's sentence named browsers, so a new one is needed (**proposed**): "No backup yet. The only copy of what you have entered is on this phone. One step saves a file you can restore from." The first build's version also opened with a count of entries; the proposal drops it. See question 2.

**Reading order on Me.** "Me"; the five rows; the note, read as one item; Save a backup; Not now.

## 10. Alerts, only if the person set them (phones 31 to 35)

**The permission moment (phones 31 and 32).** The phone's permission is asked for the first time a person sets a reminder or asks a timer to warn them, and at no other time: not at first run, and never by the app's own choice. Before the phone's own question, a stone sheet from y 400 (all **proposed**):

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

## 11. Your data (phones 36, 37 and 38)

Settings, last row.

- Title "Your data".
- In ash meta (**proposed**, the first build's "Where your data is" with the browser taken out): "Everything you record stays on this phone. There is no account, no server and no analytics, and nothing is ever sent anywhere. Deleting the app deletes all of it, which is why backups matter."
- Label "Delete what one tool holds" (**proposed**), then a list: Sleep, Exercise, Mindfulness, each with "Has entries" or "Nothing recorded" (**proposed**). No counts.
- "Delete everything", a text button in ash (**proposed**).

**Choices: 4.** The list, Delete everything, the capsule, capture.

**Delete one tool's data (phone 37).** A sheet titled with the tool's name: "Delete all Sleep data? This cannot be undone here." (the first build's, less "in this space", the same trim the Medication board proposes) and "Delete data", a quiet pill (the first build's label). Afterwards the page carries "Data deleted." as a said line. **Choices: 2.**

**Delete everything (phone 38).** A sheet (**proposed**): "Delete everything on this phone? All that you have entered goes: tasks, routines, every record and every setting. It cannot be undone from inside the app, only from a backup." Then "Save a backup first", a charcoal pill, and "Delete everything", a quiet pill. With a passcode set, a "Current passcode" field stands above the pills and the lower one does nothing until it is right. Afterwards the app opens on first run. **Choices: 3**, or 4 with the field.

Destructive actions are never coloured (SPEC 9.5). The step before each is a quiet text button or a row; the sheet is the confirm step.

Medication's data and a child's profile are deleted behind their own doors, in their own boards' words, so that this page names neither.

## 12. Wording proposed, for the owner

Everything below is new. Nothing in it is read by a clinician or shown to a child. All of it is read by the person using the app.

| Words | Where |
|---|---|
| "Before you start" | First run A, title |
| "Everything you enter stays on this phone. There is no account, no server, no advertising and no analytics." | First run A, paragraph 1 (the brief's sentence, in the second person) |
| "The only copy is the one on this phone. If the phone is lost or the app is deleted, what you entered goes with it, unless you saved a backup. Backups and a passcode are in Me, under Settings." | First run A, paragraph 3 |
| "Start" | First run A |
| "A passcode encrypts what is stored on this phone, so someone who gets hold of the phone or its files finds nothing they can use. It cannot protect what is on the screen while the app is open." | Passcode, off; first run B, step 3 |
| "Opens Backups" | Passcode, off, second line of "Keep a backup first" |
| "On. What is stored on this phone is encrypted." | Passcode, on |
| "When it locks"; "When I leave the app"; "After five minutes away"; "Only when I choose Lock now" | Passcode, on, and its page |
| "A timer you started keeps running while the app is locked. The phone's Lock Screen shows its minutes, and leaves out the words of the step." | When it locks |
| "Unlock with Face ID" (the platform's name for its own check); "Enter passcode"; the row "Face ID" with "Off" / "On" | The lock; Passcode, on |
| "Without a passcode, what is stored on this phone is not encrypted." | Remove passcode |
| "Reminders" / "Only the ones you set"; "Text and display" / "Places, motion and text"; "Your data" / "What is kept here, and deleting it"; "Last backup 8 November" | Settings rows |
| "The only copy of what you enter is on this phone. Adnotia asks the phone to leave it out of the phone's own cloud backup, so nothing is copied to an account. Deleting the app deletes all of it, and so does losing the phone without a backup you saved." | Backups, the statement |
| "Last backup"; "Today, 24 November" | Backups, state line |
| "Save a backup" | Backups; the fortnightly line; for "Download a backup" |
| "A backup is one encrypted file, kept where you choose. It is also how to move to a new phone." | Backups |
| "The file is called adnotia-2026-11-24.json. It stays encrypted wherever you send it." | Save a backup |
| "Choose where to keep it" | Save a backup, the pill |
| "Handed to the phone as adnotia-2026-11-24.json. Adnotia cannot see where it was kept." | Backups, after saving |
| "Backup file" | Restore, label |
| "No backup yet. The only copy of what you have entered is on this phone. One step saves a file you can restore from." | The fortnightly line, with no backup; not drawn |
| "Not now" on the fortnightly line | Me (the first build's line could be dismissed; its word is not recorded) |
| "Before the phone asks"; "You asked for a reminder at 10:30. The phone will now ask whether Adnotia may send notifications."; "Adnotia sends only what you set: a reminder you asked for, or a warning from a timer you started. It sends nothing of its own."; "Continue" | The permission sentence |
| "Only the ones you set. Adnotia sends none of its own."; "None set." | Reminders |
| "The phone is not letting Adnotia send notifications, so what you set shows only inside the app."; "Open the phone's settings"; "Opening this leaves Adnotia." | Reminders, when the phone said no |
| "Everything you record stays on this phone. There is no account, no server and no analytics, and nothing is ever sent anywhere. Deleting the app deletes all of it, which is why backups matter." | Your data |
| "Delete what one tool holds"; "Has entries"; "Nothing recorded"; "Delete everything" | Your data |
| "Delete all Sleep data? This cannot be undone here." | Delete one tool's data (a trim of the first build's) |
| "Delete everything on this phone? All that you have entered goes: tasks, routines, every record and every setting. It cannot be undone from inside the app, only from a backup."; "Save a backup first" | Delete everything |

**Reused unchanged from the first build:** every word on the lock in direction A; "There is no way to recover it. Forget it and what is here is gone."; "Set a passcode", "Passcode", "Six digits or more.", "Type it again", "Not now" on the passcode offer; "Six digits or more, numbers only."; "The two do not match."; "Keep a backup first"; "Change passcode", "Current passcode", "New passcode", "Six or more digits.", "Repeat new passcode", "Remove passcode", "Lock now"; "None yet"; "Restore"; "A passphrase for this backup" and its hint; the five passphrase reasons; "Restore from a backup"; "The passphrase that backup was made with"; the restore sentence and its failure lines; "{n} added, {n} updated, {n} profiles added."; "Last backup was 16 days ago. Worth doing another before you lose anything."; "Delete data"; "Data deleted."; all of first run B but the one paragraph.

**Not carried over, because it is wrong:** the first build's passcode page says a backup passphrase needs "at least eight characters". The rule is twelve (ADR-041).

## 13. Questions only the owner can answer

1. **Cloud backup.** The request for this board spoke of cloud backup the person chose. ADR-043, ADR-044 and the brief describe only an opt-out with no switch, and that is what is drawn. Is that right, or is a chosen cloud backup a new decision to be written down first?
2. **The fortnightly line.** Does it survive "the app raises nothing on its own initiative"? If so, on Me (A) or on Today (B)? And may it keep "Last backup was 16 days ago", which counts days since, or should it give the date?
3. **The phone's own unlock.** Offered in the first version or not? If so, how often is the passcode itself asked for, given that a passcode never typed is a passcode forgotten, and it cannot be recovered?
4. **Naming it.** The pill and the row carry the platform's own name ("Face ID", "fingerprint"). Is that acceptable, or should the app use one neutral phrase on both platforms?
5. **A locked app and the Lock Screen.** With a passcode set, the Live Activity and Android's notification still show the step's words on the phone's Lock Screen. Should they show only the minutes while the app is locked, as phone 20's sentence says, or stay as SPEC draws them?
6. **A backup before changing the passcode.** The first build forced one. Here it is said and not forced. Which?
7. **When it locks.** Are these the three options, and is "When I leave the app" the default?
8. **The passphrase shown as typed.** It is typed once and never confirmed, on a phone keyboard. Shown by default, hidden by default, or typed twice?
9. **What counts as a backup made.** The app cannot see whether the share sheet saved the file. Phone 26 records the date when the file is handed over and says so. Is that honest enough to move "Last backup"?
10. **Help before unlocking.** The crisis page is one tap from the lock and from first run, without the passcode. It holds nothing of the person's. Confirm.
11. **Capture while locked.** Not offered here. A thought could be taken down on the lock and held outside the encrypted data until the next unlock; that is a real convenience and a real hole. Leave it out?
12. **First run.** A or B. And under A, are three paragraphs before Start too many?
13. **Deleting tasks and routines alone.** "Your data" lists the three Library tools. Is "Delete everything" enough for tasks and routines, or do they want a row?
14. **Delete everything with a passcode set.** Asking for the passcode first is proposed. Confirm.
15. **Moving phones.** Whether the app's data travels in a direct phone-to-phone transfer is unverified and belongs to the build. Until it is known, the app says a backup is how to move. Confirm that is the claim to make.
16. **Me's two doors.** This board draws Me with all five of SPEC's rows. QUESTIONS 19 is still open and is not settled here.

## 14. Left out

- **Rewards and Text and display.** Each is a row in Settings and nothing more here. The prototype's switches for places, motion and the done list belong on those two pages.
- **The when sheet**, where a reminder is set, and the warning set when a timer starts. Only the permission moment and the list are drawn.
- **Sound and haptics** for an alert. Undecided in the research.
- **The child's exit code**, and whether the phone's own unlock may release the child's surface. The Family area's, and the owner's.
- **The capsule riding a sheet's top edge** (SPEC 4). The rule applies to every sheet here and is not drawn on this board.
- **Paid extensions:** where "what is paid and what never is" is said, and the store's restore-purchases control. No extension exists to draw.
- **Store privacy labels, category and age rating.** For the store-readiness review.
- **The charcoal set at night** (sheets, drawer and keyboard), a left-handed dock, and the home-screen widget, as SPEC 13 lists them.
- **Direction B of the fortnightly line with no backup yet,** the working states of the pills, and "Data deleted." are described and not drawn.
- **Large text beyond the three screens drawn.** Sheets with three fields need checking at the largest sizes; the plan is that the sheet scrolls under its title row.

## 15. Measured in the render

Measured in Chromium from the rendered board, on all 42 phones, by the render script kept in the scratchpad.

- **Network:** no request. Instrument Sans loads from `src/bench/fonts/`.
- **Text size:** nothing under 12 px. The smallest of this area's own text is 13/18 (labels and second lines).
- **Targets:** every link, button, radio and field is at least 44 × 44. The lock's keypad keys in direction B are 72.
- **Contrast:** read from the pixels under each run of text, with the text hidden. Nothing under 4.5:1. The lowest on the board is 4.72, terracotta on the lifted capsule, which is SPEC's own closest pair. This area's own pairs are ash on ash-8 (5.9), muted on stone (5.9), white on ash-8 (13.2) and charcoal on stone (13.4). Text that has scrolled under the dock line's fade is not counted.
- **Choices** (the frame not counted; a list counted once; the system's keys, share sheet and alert not counted):

| Phone | Choices | Phone | Choices |
|---|---|---|---|
| 1 First run A | 3 | 22 Backups | 4 |
| 2 After Start | 2 | 23, 24 Save a backup | 3 |
| 3 First run B, step 1 | 2 | 25 Share sheet | 0 of the app's |
| 4 First run B, step 2 | 4 | 26 Backups, saved | 4 |
| 5 First run B, step 3 | 5 | 27, 28 Restore | 4 |
| 6, 7 Lock A | 3 | 29 Backups, restored | 4 |
| 8 Lock B | **13** | 30 The line on Today, B | 4 |
| 9 Lock, phone's unlock | 3 | 31 Permission sentence | 3 |
| 10 Could not be opened | 2 | 32 The phone's question | 0 of the app's |
| 11 Me with the line | 5 | 33 Reminders, many | 3 |
| 12, 14 Settings A | 3 | 34 Reminders, refused | 4 |
| 13 Settings B | **8** | 35 Reminders, none | 2 |
| 15 Passcode, off | 4 | 36 Your data | 4 |
| 16, 17 Set a passcode | 4 | 37 Delete a tool's data | 2 |
| 18 Passcode, on | 4 | 38 Delete everything | 3 |
| 19 Change passcode | 5 | 39 Lock, 320 | 3 |
| 20 When it locks | 3 | 40 Backups, 320 | 4 |
| 21 Remove passcode | 3 | 41, 42 Larger text | 3 |

The two over five are the directions not recommended, and are over five on purpose: that is their cost.

## 16. Shots

`shots/first-run-lock-backup-NN-name.png`, one per phone, 844 × 1752 at 2x (the 320 phones are smaller), and `shots/first-run-lock-backup-board.png` for the whole board.

01-first-run-a, 02-first-run-a-then, 03-first-run-b-1, 04-first-run-b-2, 05-first-run-b-3, 06-lock-a, 07-lock-a-wrong, 08-lock-b, 09-lock-biometric, 10-lock-could-not-open, 11-me-backup-line, 12-settings-a, 13-settings-b, 14-settings-white, 15-passcode-off, 16-passcode-set, 17-passcode-set-mismatch, 18-passcode-on, 19-passcode-change, 20-passcode-when-it-locks, 21-passcode-remove, 22-backups-none, 23-backup-save, 24-backup-save-problem, 25-backup-share, 26-backups-saved, 27-restore, 28-restore-wrong, 29-backups-restored, 30-backup-line-today, 31-alerts-ask, 32-alerts-system, 33-reminders, 34-reminders-refused, 35-reminders-empty, 36-your-data, 37-delete-tool, 38-delete-everything, 39-lock-320, 40-backups-320, 41-settings-larger-text, 42-lock-larger-text.
