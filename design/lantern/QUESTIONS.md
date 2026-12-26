# Questions for the owner

This is every question the prototype at `/bench/` leaves for you, in one place and in plain words. Each one says what the prototype does now and where to see it, so you can try it before you answer. The days the questions need are set up from Me › About this prototype, under "Prototype". "Load the example day" puts the board's day around the current time, with "Write the school email" running at step 2 of 3 and "Call the dentist" next, and the other buttons load the other days the board draws. This page is the record of what was asked: each "Now" describes the prototype on the day of the question, before the answers were applied. Nothing here holds the build up: it went ahead on the defaults listed near the end, and each can be changed. Answer by number, in a word where a word will do. The one the rest hang on is 43: whether to confirm ADR-047, the direction itself. Questions 56 to 64 were added on 16 December 2026, after a round of fixes. Each sits in its own group below and keeps the number it was given, so the numbers no longer run in order through the groups. Questions 65 to 170 were added the same day, when the rest of the app was drawn in Lantern (`design/lantern/app/`, ADR-048). They are about drawings, not the prototype, and sit in two groups of their own: "The whole app" and "Wording to approve".

## Answered by delegation, 17 December 2026

On 17 December 2026 the owner was asked to answer these questions and said: "Just answer them with what you think is best". So every question from 1 to 170 now carries an answer taken by best judgement on the owner's behalf, on a line beginning "**Answer, 17 December 2026:**", with one sentence of why. `docs/decisions/ADR-049-the-open-questions-answered-by-delegation.md` records it, and `design/lantern/app/CHANGES-FROM-ANSWERS.md` lists the work the answers imply. The specifications, the boards, the prototype and the decision records have been brought up to them since, and that list says what is done; the app itself has not been built from them.

**Every answer stands until the owner says otherwise.** To overturn one, say its number and what you want instead; it is recorded as a dated note under that answer and on ADR-049.

Three things no answer does by itself. None assigns or changes an evidence tier, which needs a reader other than the author. None installs a dependency. None changes a word of the first build, in `src/kernel/` or `src/modules/`: that waits for the area to be rebuilt.

**Pictures that have gone.** The boards now show only the directions chosen. A question that names one of these pictures was asked while it existed: `family-04-family-a`, `family-07-child-page-no-capsule`, `family-12-observation-write-b`, `family-26-child-home-b`, `family-31-child-schedule-capsule`, `first-run-lock-backup-03-first-run-b-1`, `first-run-lock-backup-04-first-run-b-2`, `first-run-lock-backup-08-lock-b`, `first-run-lock-backup-13-settings-b`, `first-run-lock-backup-30-backup-line-today`, `first-run-lock-backup-47-delete-everything-passcode`, `library-05-how-we-know-b`, `library-12-entry-b`, `library-25-crisis-family-b`, `library-34-crisis-lane`, `medication-sleep-05b-step-taking`, `report-10-sheet-dose-with-average`, `report-13-sheet-pages`, `report-16-path-b`. The drawing is in git history, in commit `dcadb92`, under `design/lantern/app/shots/`. The questions are left as they were asked.

**Look at these first.** They are the answers that change something you might mind.

- **What a clinician is handed:** 90 and 157 (the rolling average and its legend sentence are removed); 81 and 163 (the Sleep section prints two lines and no table); 86 (a heart rate is never asked for, and the report's unused clause for one goes); 88 (a day with no dose prints as it is); 95 ("Leave this out" for Overall); 158 to 162 (layout on paper, the system's sans, the mark in colour, the year and page numbers added, the partial-record note kept); 164 and 165 (the observations sheet loses four lines and three more small cuts).
- **What a child sees:** 116 and 117 (four rows, no capsule); 120 and 121 (nothing is ticked, every routine shows); 122 and 167 (the timer counts, and its row shows the time left); 166 (the nickname in the back pill); 168 (dots, and no numbers or times); 169 (the printed schedule is kept, with no ring); 170 (the first build's words carry over unchanged); 128 (no pictures yet).
- **A privacy claim:** 67 and 113 (the app says only what it does; three sentences change); 66 (no cloud backup in the app, and a line that a backup holds a child's profile); 139 (with a passcode, the Lock Screen shows no words unless the person turns them on); 136 and 137 (the phone's own unlock is offered, and the default lock is after five minutes away); 138 and 145 ("Start again" from the lock, and no passcode before Delete everything); 141 and 142 (the passphrase is shown as typed; what counts as a backup made); 143 (no capture while locked).
- **A hard rule's reading, or safety wording:** 65 (questions answered in place count as one choice); 15 and 108 (the crisis page's order changes, with every word kept: numbers first, "Adnotia cannot help in a crisis" last); 96 (the sentence naming dose and timing in Before you go is replaced); 99 and 135 (the backup line survives on Me only, with a date and no count); 106 (two exclusions reworded); 124, 125 and 126 (the tier shown for Family's routines follows the documents' standing proposals, and words for why a child's medication is absent); 154 (no internet permission on Android, even at the cost of paid extensions there); 44 (one bundled font file); 164 and 169 (each needs `04-family-space.md` amended by a decision record); 43 and 46 (Lantern confirmed, in charcoal with no switch).
- **Where a recommendation was not taken:** 50 (the app follows the phone's 12 or 24-hour clock); 137 (the default lock); 108 (the crisis page's order); 82 (the two free-text groups go behind the disclosure); 145 (no passcode step before Delete everything); 159 (the sheet's typeface).

**Still needing a phone.** Each has a provisional answer to build on and says what to look for: 14, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 64, 75, 147 and 148. Four decided answers also ask for a look on the phone: 72 (Voice Control), 77 (the capsule at 320 and at large text), 112 (a dial link before unlocking) and 137 (how long opening takes).

**Still needing a person.** Each has a provisional answer to build on:

- 54: answered for the owner: work as though no Android phone is to hand.
- 105: the owner and a second reader, for the fourth tier's first entries.
- 125: a second reader, for the tier Family's routines entry prints.
- 149: answered for the owner: not now, and nothing is installed.
- 152: answered for the owner: work as though there is no Mac.

The people the project was already waiting on are still owed, and no answer here stands in for them: a second reader for every tier and for the tier notice's sentence (78, 104); someone to confirm the crisis numbers, texting included (15, 110); a clinician for the guidance pages and the words in 126; and a qualified reviewer for the questions in `docs/03-scope.md` (90, 96).

## Behaviour

**1. The rest of today moving by itself after Undo.**

- **Now:** when nothing is running, Today shows the rest of the day half open. A quick tap that can be undone (Done, Set aside, or Save from capture) folds it down to its one Next line, to show Undo there for six seconds. When the six seconds end, it rises again with nobody touching it. SPEC 10 says motion never runs on its own. Over the open drawer, Save's Undo sits on the Hide band at its foot instead, and the drawer stays open.
- **See it:** "Load: not started yet", then capture, type anything and Save. Or "Load the example day", then Pause, then Set aside.
- **Question:** is the rise acceptable? If not, where should Undo go on Today when nothing runs? And over the open drawer, keep Undo on the Hide band, or fold the drawer for six seconds and raise it again?

**Answer, 17 December 2026:** The rise is not acceptable. When nothing runs, the rest of today stays at half and Undo sits on its own handle row for the six seconds, with the words in place of "Rest of today" and the pill in the chevron's place. After Set aside it goes to half at once, as part of the tap. Over the open drawer, keep Undo on the Hide band and leave the drawer open.

Why: SPEC 10 says motion never runs on its own, and a drawer rising six seconds after the tap is exactly that.

**2. A second tap that comes too soon.**

- **Now:** a second quick tap acts on whatever is under the finger by then. From step 2 of 3, two quick taps on Step done mark both steps done and finish the task, and Undo takes back only the second. Two quick taps on Pause pause and then resume. A tap where the Undo pill was, just after it goes, opens the rest of today. With motion on, Step done and Pause also take a tap in the moment after Start, before they have faded in.
- **See it:** "Load the example day", then tap Step done twice, quickly.
- **Question:** should Step done, Done, Pause and Resume ignore a repeat tap for about a second after they act, and the Next line ignore a tap for a moment after Undo leaves it? Should Step done and Pause ignore taps until they can be seen?

**Answer, 17 December 2026:** Yes to all three. Step done, Done, Pause and Resume ignore a repeat tap for one second after they act; the Next line ignores a tap for half a second after Undo leaves it; and Step done and Pause take no tap until they are fully drawn. The one second is to be tuned on the phone.

Why: A doubled tap that finishes a task and leaves Undo covering only half of it is a loss the person did not choose, and SPEC 5.1 already ignores taps for a moment as the screen appears.

**3. A tap on the drawer while it is still moving.**

- **Now:** a tap on the rest of today while it springs into place stops it there and acts, so a tap on a row opens that row. An iPhone list that is tapped while moving just stops.
- **See it:** pull the handle up, let go, and tap a row before it settles.
- **Question:** keep this, or have that tap only stop the drawer?

**Answer, 17 December 2026:** That tap opens nothing. A plain tap while the drawer is settling is ignored and the drawer finishes to its resting place; a touch that turns into a drag picks the drawer up.

Why: SPEC 4 already says a tap that stops a moving list is not a tap on what is under it, and stopping the drawer between resting places would leave it somewhere SPEC 9.8 does not allow.

**4. The day turning at 04:00 with the app open.**

- **Now:** the day runs from 04:00 to 04:00. If a clock is running at 04:00 while the app is open, it keeps running into the new day, and the task moves to Anytime today (not the inbox). At the same moment an open rest of today folds by itself, and with motion on the capsule springs back into the lantern with nobody touching the phone. A paused Focus fades away. Coming back after 04:00 from time away is different: the clock closes within its own day.
- **See it:** only near 04:00. "Load the example day" after 03:50, open the rest of today, and keep the phone in your hand past 04:00.
- **Question:** is a clock that keeps running right, and is Anytime today the right list for it? Should the screen stay as it is until your next touch, or at least change without moving?

**Answer, 17 December 2026:** A clock that keeps running is right, and Anytime today is the right list for it. The screen stays exactly as it is until the next touch or until the app is next opened, and then changes without moving; a paused Focus does not fade by itself.

Why: Closing a clock on someone who is working at 04:00 would record something untrue, and SPEC 10 forbids the fold and the spring happening with nobody touching the phone.

**5. Done on the last step in Focus.**

- **Now:** Focus closes at once, and Undo appears on Today's Next line.
- **See it:** "Load the example day", tap the step to open Focus, then Step done, then Done.
- **Question:** keep that, or stay in Focus for six seconds with Undo at its foot, as SPEC 5.4's wording suggests?

**Answer, 17 December 2026:** Keep it. Done on the last step closes Focus at once and Undo shows where Focus was opened from, on its Next line (or on the half drawer's handle when nothing runs, as answer 1 has it). The six seconds in Focus's foot are for Step done only.

Why: Staying in Focus for a finished task and then closing six seconds later would be the screen moving by itself, and Focus with nothing running is not a drawn state.

**6. The screen staying awake while Focus is paused.**

- **Now:** the screen stays on whenever Focus is open, paused or not.
- **See it:** open Focus, Pause, and wait past the phone's auto-lock time.
- **Question:** keep it on while paused, or only while the clock runs?

**Answer, 17 December 2026:** Only while the clock runs. Paused, the screen is left to the phone's own auto-lock.

Why: Paused means the person has stepped away, and a phone held awake on a desk shows their task to the room and spends the battery for nothing.

**7. Where Focus's way out returns to.**

- **Now:** "⌄ Today" from a Focus opened from the open drawer's capsule returns to Today with the drawer folded, not open. And Me opened from Focus takes Focus away: going back from Me lands on the tab underneath, with the capsule one tap away, not on Focus.
- **See it:** open the rest of today, tap its capsule, then "⌄ Today". Or open Focus, tap Me, then swipe back.
- **Question:** should "⌄ Today" return to the open drawer? Should back from Me return to Focus?

**Answer, 17 December 2026:** Yes to both. "⌄ Today" returns to the open drawer if Focus was opened from its capsule, and going back from Me returns to Focus.

Why: SPEC 5.4 says the pill names the place you return to, so a back control that lands somewhere else is a small surprise each time.

**8. Coming back to an open drawer after 15 minutes or more.**

- **Now:** a drawer left open comes back open over Today, so the screen opens on the rest of today rather than the lantern, although the rule says "open on Today".
- **See it:** open the rest of today, lock the phone for 20 minutes, and come back.
- **Question:** should the drawer fold on that return, or keep its place for the day, as built?

**Answer, 17 December 2026:** The drawer folds on that return. After 15 minutes or more away, an open drawer comes back at its default (folded while something runs or is paused, half when nothing does), so the screen opens on the lantern. A drawer the person left folded or at half keeps that place for the day.

Why: Someone returning after a gap needs the one lit thing first, not a list, and it happens while they are away, so nothing moves in front of them.

**9. Capture.**

- **Now:** Save on an empty field does nothing and says nothing; Save looks the same either way. When the keyboard is put away with Done above the keys, the sheet stays where the keyboard was, with stone below it, rather than dropping to the foot.
- **See it:** capture, then Save with nothing typed. Then type, and tap Done above the keys.
- **Question:** should Save look disabled until something is typed? Is the sheet staying up right?

**Answer, 17 December 2026:** Yes, Save looks quieter until something is typed, with its text still at 4.5:1, and is announced as unavailable to a screen reader. The sheet staying where it is when the keyboard is put away is right.

Why: A button that looks ready and does nothing reads as broken, and keeping the sheet still means the field does not jump down and back up when the keys return.

**10. Adding a step to the running task.**

- **Now:** the running task's own page (board page 8) shows its steps and its note, and, as drawn, no "+ Add a step". So a running task with no steps cannot gain one there.
- **See it:** Tasks › Inbox › Fix the bike light › Start this instead. Its page turns charcoal, with no "+ Add a step".
- **Question:** should that page offer "+ Add a step" under the note?

**Answer, 17 December 2026:** Yes. The running task's page offers "+ Add a step" in ash at the foot of the steps' rail, above the note rather than under it. A running task with no steps shows it where the rail would be. The page then holds five choices.

Why: A task is most often found to need another step while it is being done, and every other task's page already has this control.

**11. Delete has no Undo.**

- **Now:** SPEC 9.8 gives Delete no six seconds of Undo, so its confirm says "There is no Undo for this."
- **See it:** Tasks › any task › ⋯ › Delete.
- **Question:** should Delete get an Undo like the other quick taps?

**Answer, 17 December 2026:** Yes. Delete gets the same six seconds of Undo as the other quick taps, and keeps its confirm step. The confirm drops "There is no Undo for this." and says plainly what goes: the task with its steps and its note.

Why: A mistaken delete of a task with steps and a note is the costliest slip on these screens, and "there is no Undo" is the one hard edge in a design that forgives everything else.

**12. Booking a time late at night.**

- **Now:** between 00:00 and 04:00 it is still yesterday's day, so "Today at a time" books a time on yesterday's date, which has already passed. After about 23:25 no :00 or :30 is left, so it picks one that has passed. Either way the task moves quietly to Anytime today at the next minute.
- **See it:** only late at night. Tasks › a task › When › Today at a time.
- **Question:** after midnight, should it book the next calendar date, refuse, or offer no time? After 23:25, should it pick the next 5 minutes, or offer no time?

**Answer, 17 December 2026:** It never books a time that has passed. Between 00:00 and 04:00, "Today at a time" books a clock time still ahead tonight, before 04:00, which is still today in the app's day. When no :00 or :30 is left at least five minutes ahead it takes the next five-minute mark, and when nothing is left before 04:00 the row is not offered.

Why: A booking already in the past that then quietly drops to Anytime today is the app doing something the person did not ask for.

**13. "Pick a day" waits for a day.**

- **Now:** SPEC 12 says each choice in the when sheet takes effect at once, but "Pick a day" opens an empty day field and leaves the task as it was until a day is set. That keeps to SPEC 13: nothing the app times by itself.
- **See it:** Tasks › Inbox › any item › When › Pick a day, then close without picking.
- **Question:** is waiting for the day right?

**Answer, 17 December 2026:** Yes, waiting for the day is right. The task stays as it was until a day is picked, and closing without picking changes nothing.

Why: Taking effect at once would mean the app choosing a day for the person, which SPEC 13 leaves out.

**14. Pulling the open drawer down.**

- **Now:** it can be pulled down from its grabber, its header row ("Rest of today" beside Me) and the Hide band at its foot. A 120 point flick on the Hide band carries it to half on Today with nothing running.
- **See it:** "Load: not started yet", open the rest of today, and pull from each place.
- **Question:** are the header row and the Hide band natural places to pull from?

**Answer, 17 December 2026:** Needs a phone. Provisionally keep all three as built: the grabber, the header row and the Hide band. On the iPhone, pull from each and see whether the header row ever takes a pull meant for Me or for scrolling the list, and whether a pull down from the Hide band feels like closing or like the phone's own home gesture. If the Hide band's pull is ever mistaken, it keeps its tap and loses its drag.

Why: Only a thumb on the real phone can say whether a place feels natural to pull from.

**56. Two tabs that both changed something.**

- **Now:** with the prototype open in two tabs or windows, a tab that only went from page to page neither stops another nor is stopped, and coming back to a tab opens the other's change quietly, at this tab's own place. Words being typed in capture or in "Add a step" go with it. Nothing is merged, though: when both have changed something a person did, the second to save stops, shows the "changed in another tab" screen, and loses what was done in it since its last save. A note or a new name being typed counts as such a change.
- **See it:** it is hard to reach on a phone, where switching tabs opens the newer copy first. On a computer, with two windows side by side: tick a task in one, and tick another in the second within half a second.
- **Question:** is stopping the second tab acceptable for the prototype? For the phone app, should two copies be merged record by record, as restoring a backup does?

**Answer, 17 December 2026:** Yes, stopping the second tab is acceptable for the prototype. The phone app has one copy, so this cannot arise there; where two copies do meet, by restoring a backup, they merge record by record as `docs/06-data-model.md` already says.

Why: The case is nearly unreachable on a phone, and stopping loses less than writing over the other tab's change.

**57. A stored copy that is damaged.**

- **Now:** when the prototype opens what it kept, it reads every task, session, routine, step and run. A field it cannot read is repaired or left out, and a record with no id or no title is dropped. It says nothing, and the dropped records are gone from storage at the next save. Where a whole part is the wrong shape (tasks, routines or a routine's runs that are not a list), it changes nothing and shows "This prototype could not read what it saved", with "Start again".
- **See it:** only by editing what the browser keeps under `adnotia-bench`, in a computer's developer tools.
- **Question:** should the prototype say anything when it has dropped a record? SPEC gives no words for it, so none were added. And for runs that are not a list, is the plain screen right, or should it open with no runs?

**Answer, 17 December 2026:** The prototype says nothing when it drops a record with no id or no title, since there is nothing it could name. A routine whose runs are not a list opens with no runs; the plain screen stays for tasks or routines that are not a list. The app itself must never drop a person's data silently: it keeps what it cannot read untouched and says so plainly, in words you approve.

Why: A dead-end screen whose only button erases everything is worse than a routine losing its history in a throwaway prototype, while for the real app unknown data is preserved (`docs/06-data-model.md`).

## Words

**15. The crisis page.**

- **Now:** its lines and dates match the app's own page. Its order is: the emergency number, the note under it, then "Adnotia cannot help in a crisis". The app's page says that first. The prototype leaves out the app's paragraph "Somewhere else, or none of these fit", with its link to findahelpline.com, so someone outside the five regions has only the emergency number. The Next line at its foot still counts down ("Next · in 25 min"), though SPEC 12 says the page shows no timer of any kind.
- **See it:** "Load the example day", then Me › If things are bad right now.
- **Question:** should the page carry the "Somewhere else" paragraph and its link, in the app's order? (The link takes the person to another site; the prototype still fetches nothing.) Does the countdown on the Next line count as a timer there?

**Answer, 17 December 2026:** Yes, the page carries "Somewhere else, or none of these fit" with its link, word for word as the app's page has it. No to the first build's order. The order is the one answer 108 sets, for the prototype and the app alike: the emergency sentence, its note, the lines, "Somewhere else" with its link, and then "Adnotia cannot help in a crisis", every word unchanged. The countdown counts as a timer: on this page and any page under it the Next line shows no "in 25 min".

Why: A person in danger needs a number before a disclaimer and someone outside the five regions needs the link, while scope's plain statement that the app cannot help is still on the page; this reorders reviewed safety wording, so it is on the list to look at first.

**16. "Timer stopped" and the capsule.**

- **Now:** with Settings › "A session the app closed reads" set to Timer stopped, Today says "Timer stopped", but the capsule says "Paused", because the longer words do not fit it.
- **See it:** set Timer stopped, then "Load: a clock left running", then open Tasks.
- **Question:** is "Paused" in the capsule acceptable, or should the capsule say something else?

**Answer, 17 December 2026:** No. There is one wording and no setting: a session the app closed itself reads "Timer stopped · step 2 of 3" on Today and "Stopped" on the capsule, so the two use one word for one thing. "Paused" is kept for a pause the person made, including the hand-over pause of answer 118. If "Stopped" will not fit the capsule's first column at the narrowest width, the step may start a few points later in that state alone.

Why: "Paused" over a clock the person never paused can prompt "did I forget something?" (SPEC 14), and a setting for what to call it is a choice nobody needs to make.

**17. Paused Focus cutting the task's name.**

- **Now:** on a 390 point phone, paused Focus's top line reads "Focus · Paused · Write the schoo… · step 2 of 3".
- **See it:** "Load the example day", open Focus, then Pause.
- **Question:** is the cut acceptable, or should "Paused" take Focus's place on that line, as it takes Now's place on paused Today, so the name fits whole?

**Answer, 17 December 2026:** "Paused" takes Focus's place on that line: "Paused · Write the school email · step 2 of 3". If a longer name still does not fit, the name is cut and "step 2 of 3" keeps its place.

Why: It is what paused Today already does with Now, and the task's name is the one piece of that line the person most needs whole.

**18. Saving to today's list.**

- **Now:** after Save with Today chosen, the Next line says "Saved to today's list", and Undo reads "Undo: remove … from today's list". SPEC 5.5 does not draw this.
- **See it:** capture, choose Today, type anything, Save.
- **Question:** are those the right words?

**Answer, 17 December 2026:** Yes, those are the right words: "Saved to today's list" on the Next line, and "Undo: remove … from today's list" as Undo's spoken name. The pill itself still shows only "Undo".

Why: They match the sheet's own helper line, "Goes on today's list, anytime.", so the person reads the same phrase before and after saving.

**19. Medication and Family named under "Left out".**

- **Now:** About says "Medication and Family are not in the prototype." SPEC 12 says those words appear nowhere for someone who has not turned them on.
- **See it:** Me › About this prototype › Left out.
- **Question:** keep the line on the prototype's own About page, or drop the names?

**Answer, 17 December 2026:** Keep the line. About this prototype is a page for the person trying the prototype, it does not ship in the app, and it should say honestly what is missing. The app's own About names neither (answers 69 and 113).

Why: Scope asks for honesty about limits, including the app's own, and a page that is not part of the app gives nothing away.

**20. Routines while running one is left out.**

- **Now:** Routines' helper line is SPEC's "Open a routine to start it.", though this round cannot start one. A routine's page says "Running a routine is not in this prototype." and then "In the app, a routine starts from its own page", which reads oddly on that very page.
- **See it:** Routines › Leaving the house.
- **Question:** keep SPEC's helper line or change it for now? On the page, say something like "In the app, this page has a Start", or carry only "Running a routine is not in this prototype."?

**Answer, 17 December 2026:** Change the helper line for now to "Open a routine to see its steps." On a routine's page carry only "Running a routine is not in this prototype." SPEC's line returns when routines run.

Why: "Open a routine to start it." is untrue in this round, and a line that promises something the page cannot do sends a person looking for a button that is not there.

**21. The Library's second lines.**

- **Now:** each of the five Library rows has a proposed second line under its name.
- **See it:** the Library tab.
- **Question:** keep the lines, or show names alone until there is something behind them?

**Answer, 17 December 2026:** Keep the lines. Each says in a few plain words what is behind the name, and none makes a claim about evidence. They are recorded as six rows: the four unchanged lines, How we know with "Why each tool is here, and how sure we are" (answer 105), and a proposed line for the new row "Preparing for an assessment" (answer 73).

Why: "Thinking tools" or "How we know" alone do not say what they hold, and the lines describe and promise nothing.

**22. Words SPEC does not give.**

- **Now:** some states the board does not draw are worded by the build: the running task's page repeats some words, Focus's top line for a task with no steps, and how hours are said aloud against how they are drawn. Separately, an unopened task's page does not show its note, because the board's page 3a has none; the note is reached from ⋯.
- **See it:** Tasks › Inbox › Ask about the boiler quote, which has a note.
- **Question:** do you want to word these, or leave them to the build? Should an unopened task's page show its note?

**Answer, 17 December 2026:** Leave the wording of those states to the build, kept marked as proposals in one place for you to read through later. An unopened task's page does show its note, under its steps, as plain text; editing it stays under ⋯.

Why: A note that can only be found behind ⋯ is out of sight, and for this audience out of sight is lost; shown as text and not a control, it adds no choice.

**58. Nothing says what is running above a sheet the capsule cannot ride.**

- **Now:** on a short screen a tall sheet leaves the capsule no room above it (see 59), so it does not ride, and nothing above the sheet says what is running. At 320 by 568 points the same is true of capture opened from Today or Focus, where the lantern does not fit above the sheet either.
- **See it:** on an iPhone SE: "Load the example day", then Tasks › any task › When.
- **Question:** should something else say what is running there, such as a line in the sheet's header, and in what words? Or is nothing right on a short screen?

**Answer, 17 December 2026:** Nothing is right. On a short screen a sheet with no room above it shows only itself, and what is running is back in view the moment it closes.

Why: A line in the header would add words to the smallest screen at the moment the person is doing something else, and the clock keeps running regardless.

## The look, and how things move

**23. Safari's own text size.**

- **Now:** at 150% of Safari's page zoom (the "aA" menu) Today holds: Step done sets its two words on two lines, Pause is a circle, and the end time goes under the minutes. Other screens crowd there, as "Known, and left for later" lists. At 200% it breaks. Step done has no width and cannot be tapped, the date wraps under "Now", "Focus ›" is drawn over "step 2 of 3", and the step shows only its top edge until the block is scrolled. The Tasks switcher's Done and capture's Save run off the right edge. The plan leaves larger-text layouts out of this round, but this is Safari's own control, not the phone's text size, and the prototype does not block it.
- **See it:** in a Safari tab, "aA", then 150% and 200%.
- **Question:** should the prototype stay usable at 200% too, at least Step done, Pause and the step on Today? Or should About say that Safari's page zoom past 150% is not in this round?

**Answer, 17 December 2026:** Yes for the present: at 200% Today and Focus must still show the whole step and let Step done, Pause or Resume and capture's Save be tapped. The other screens may crowd past 150% in this round, and About says so.

Why: A Step done with no width that cannot be tapped is a broken control, not a crowded one, and Safari's zoom is the control a person with poor sight reaches for first.

**24. Today on smaller phones.**

- **Now:** on screens shorter than 740 points, Today with nothing running opens with the rest of today folded to its one line, not half open with Later today and Anytime today. At 390 × 844 and 430 × 932 it opens half. An iPhone SE is below 740, and so is a 6.1-inch phone in a Safari tab with its toolbars showing.
- **See it:** on an iPhone SE, or in a Safari tab: "Load: not started yet".
- **Question:** should an SE open Today on the half drawer, as SPEC 9.8 says, or folded, as built?

**Answer, 17 December 2026:** Half, as SPEC 9.8 says, wherever the lantern stays whole and at least two rows fit under the handle; folded only where they do not. An iPhone SE opened from the home screen gets the half drawer; a short Safari tab with its toolbars showing gets the fold.

Why: When nothing runs, the day resting half open is the design's answer to tasks being lost out of sight, and a fixed 740 point cut-off hides the day on a phone where it fits.

**25. The phone turned sideways.**

- **Now:** the app is a 430 point column in the middle, and Today's step is cut off above the top of the screen. A web page on an iPhone cannot hold the screen upright, in Safari or from the home screen.
- **See it:** turn the phone sideways with rotation lock off.
- **Question:** leave it as built; show a plain line such as "Turn the phone upright" when it is sideways; or design a sideways layout? Whatever the answer, it counts in deciding how the app is built.

**Answer, 17 December 2026:** Leave it as a centred column with no message and no sideways design, but fix the cut: sideways, Today and Focus scroll from the top so the step and Step done can always be reached. The phone app can be held upright by whichever way it is built.

Why: "Turn the phone upright" is an instruction on a screen that then shows nothing of the running step, and a sideways layout is a design nobody has asked for yet.

**26. Counting the five choices on the prototype's own pages.**

- **Now:** Settings is one list of four rows, each a setting with its own switch. SPEC 3 counts a list once however many rows it has, so Settings offers three choices while something runs or is paused (the list, the capsule and capture) and two when nothing does. About offers four, and the crisis page two: capture, and its dial links counted as one list. SPEC 12 names what Settings holds and draws no page for it, so this reading is the build's own. Nothing on the page moved or was reworded for it.
- **See it:** "Load the example day", then Me › Settings.
- **Question:** is a list of switches fairly counted once, as a list of tasks is? If each switch counts by itself, Settings offers six while something runs, and one way to bring it to five is to leave the capsule off pages under Me, as on the crisis page.

**Answer, 17 December 2026:** Yes, a list of switches is counted once, as a list of tasks is: three choices while something runs or is paused and two otherwise. The capsule stays on the pages under Me, apart from the crisis page. Answer 48 takes one switch out, and answer 134 makes the app's Settings an index.

Why: SPEC 3 says a list counts once however many rows it has, and taking the capsule off Me would break the rule that it shows on every place while something runs.

**27. Focus with a long step.**

- **Now:** a long step at Focus's large size can push the bar, the minutes and +5 min below the bottom of the screen, with nothing to show there is more.
- **See it:** add a long step to a task, start it, and open Focus.
- **Question:** should the step get smaller, should the clock stay pinned, or is scrolling acceptable?

**Answer, 17 December 2026:** The clock stays pinned. A step that runs past three lines at Focus's size is set at Today's 32 on 38, and if it is still too long it scrolls in its own space under a drawn edge, with the bar, the minutes, +5 min and the dock line fixed below it.

Why: The bar and "18 min left" are what Focus is for besides the step, and losing them off the foot with no sign leaves the time out of sight.

**28. A half-drawer row whose name wraps.**

- **Now:** built at 66 points. SPEC 5.7 and 9.7 say such a row "grows to 62", but SPEC's own rule of 11 above and below gives 66 for two lines.
- **See it:** "Load: not started yet", then capture "Ask the school about the trip forms for Friday" with Today chosen. After the six seconds it is the last row of the half drawer.
- **Question:** which number is right?

**Answer, 17 December 2026:** 66 is right. A title wrapped to two lines is 22 and 22 with 11 above and below; 62 is the height of a row with a title and a smaller second line.

Why: SPEC 9.7's own metric is "sized to their text, with 11 above and below it", and the 62 was carried over from the other kind of row.

**29. Half and open showing different lists.**

- **Now:** moving between the half drawer and the open one changes what it lists: the header grows and the lit item joins the list. The change is a short cross-fade as it comes to rest.
- **See it:** "Load: not started yet", then pull the handle from half to open.
- **Question:** is the cross-fade acceptable, or should the change be drawn moving?

**Answer, 17 December 2026:** Keep the short cross-fade as the drawer comes to rest. Do not draw the list changing as it moves.

Why: SPEC 10 says motion explains where something went, and here nothing went anywhere: the same day is listed with a fuller header.

**30. The motion path.** (Seen only with motion on: the phone's Reduce Motion off, and Settings › Motion at As the phone.)
- **A tap's spring.** A tap moves the drawer on the same spring as a finger, which takes about half a second to settle. Is that right for a tap, or should it be quicker?
- **The lantern into the capsule.** As the rest of today opens over Today, the lantern folds into the capsule as a charcoal card travelling over the rising drawer. Keep it, or let the lantern fade under the drawer while the capsule grows in place?
- **The light around the step.** Leaving Today by a tab, the light goes at once under the shrinking canvas, and it jumps on Start and when capture raises the lantern. Acceptable, or should it fade or move?
- **Tabs and pages.** Tab switches fade, and pushed pages slide; a page pushed from Today slides while the lantern folds into the capsule. Should tab switches slide too?
- **Step done on Today.** The finished step rises and fades in ash. Is that the right place for it to go, given that Today has no done line as Focus does?
- **See it:** "Load the example day", with motion on, and try each.

**Answer, 17 December 2026:** Needs a phone. Provisional, to build on. A tap's spring: quicker, about 350 ms with no overshoot. The lantern into the capsule: keep the travelling card unless check 41 shows stutter, then fade. The light: fade it over 150 ms on Start, on leaving Today and when capture raises the lantern, never jump and never travel. Tabs keep fading and pushed pages keep sliding. Step done on Today: keep the step rising and turning to ash. In the hand, look for a tap that feels slow, a light that snaps, and a step that seems to vanish.

Why: SPEC 10 gives these values already, sliding tabs would suggest a swipe between tabs that SPEC 13 leaves out, and how each feels can only be judged on the phone.

**Note, 26 December 2026:** tabs no longer fade; they change at once, and only the light behind the page does. A sheet rises whole and goes on from where a finger lets it go. The fade left an empty frame that read as a flash. As provisional as the rest of this answer, until it is tried on the iPhone (ADR-064).

**59. Where the riding capsule may stand.**

- **Now:** with a sheet open over a place or a page, the capsule rides the sheet's top edge. It does not ride where it would stand over the header row, a page's title, the Tasks switcher or a place's helper line. It does ride over the rows of a list: at 390 × 844, capture from Tasks, Routines, the Library or Settings puts it over a row. Under a task's when sheet it stands over the page's sentence and the foot of "Start this instead". The page under a sheet cannot be used while the sheet is open, and the board does not draw these states.
- **See it:** "Load the example day", then Tasks › Capture. Then Tasks › Inbox › Fix the bike light › When.
- **Question:** is standing over rows and a page's words acceptable, or should the capsule ride only where it covers nothing? The second would stop it riding on most places.

**Answer, 17 December 2026:** Standing over rows and a page's words is acceptable. Keep the built rule: the capsule stays off the header row, a page's title, the Tasks switcher and a place's helper line, and rides over anything else.

Why: The page under a sheet cannot be used, so the capsule covers nothing a person can act on, and riding only where it covers nothing would remove the one sign of what is running from most sheets.

**60. Pause as a circle on a narrow screen.**

- **Now:** under 360 points wide, Pause and Resume are a glyph in a 64 point circle, so that Step done keeps its words. SPEC 11 draws this for Pause at large text only; Resume's circle is the build's own. A screen reader still hears "Pause" and "Resume".
- **See it:** with Display Zoom on a small phone (320 points wide): "Load the example day".
- **Question:** is that right for a narrow screen?

**Answer, 17 December 2026:** Yes. Under 360 points wide Pause and Resume are a glyph in a 64 point circle, keeping their spoken names, and Resume's circle keeps the white primary fill so it still reads as the main action when paused.

Why: SPEC 11 already makes Pause a circle at large text so that Step done keeps its words, and a narrow screen is the same shortage of width.

**61. Today and Focus on a very short screen.**

- **Now:** under 600 points high, Today drops its note line and closes its gaps, and Focus sets the step at Today's size (40 on 46) rather than its own 44 on 50. Neither is drawn in SPEC; both are proposals, as the one-line handle is.
- **See it:** at 320 by 568 points: "Load the example day", then open Focus.
- **Question:** keep both?

**Answer, 17 December 2026:** Keep both. Under 600 points high Today drops its note line and closes its gaps, and Focus sets the step at Today's size. Focus keeps its note.

Why: Dropping the note first is SPEC 11's own first step when the lantern does not fit, and a smaller step that is whole is better than a larger one that scrolls.

**62. Narrower letters on a narrow screen.**

- **Now:** under 360 points wide, a timed row's title, a title beside its Now tag and the Library's second lines are set at width 95, as the capsule's task name is, so they stay whole. SPEC 8 says only two words use the width axis at regular sizes.
- **See it:** at 320 points wide: the rest of today, and the Library.
- **Question:** is this use of the width axis acceptable, or should those lines be cut with an ellipsis?

**Answer, 17 December 2026:** Acceptable, as a narrow-screen rule only: under 360 points wide those three lines may narrow to width 95 and no further, then cut with an ellipsis. The step never narrows.

Why: A title that stays whole serves the person better than the purity of SPEC 8's two-words rule, and width 95 is within what SPEC already says reads as the same face.

**63. The one-line handle beside Undo.**

- **Now:** after a quick tap that can be undone, the handle's line says what happened and what is kept, and ends with an ellipsis before the Undo pill. On a short screen, where the handle is one line, both parts are cut short, as in "Started Ask the school… Write th…".
- **See it:** on an iPhone SE: "Load the example day", then Tasks › a task with a long name › Start this instead.
- **Question:** should the one-line handle drop its second part while Undo shows?

**Answer, 17 December 2026:** Yes. While Undo shows on the one-line handle, it carries the first part only, such as "Started Ask the school about the trip…", cut once at its end. The second part stays in the spoken label.

Why: Two fragments tell the person less than one clause they can read, and Undo itself puts everything back.

**Note, 26 December 2026:** kept where the first part says it all, as in "Started Ask the school about the trip…". Since the tools were added the first part is often one bare word, "Saved" or "Step done", and alone it did not say what Undo would undo. There the second part follows it, cut once at its end: "Saved What we have noticed".

## Phone checks

These need the iPhone. Each says what to look for, and what it means if it goes wrong. About this prototype lists the same tries in shorter words.

**31. Back by the edge swipe.** In a Safari tab: Tasks › a task, then swipe in from the left edge. Watch whether the page slides in twice (Safari's slide, then the app's). Repeat from the open drawer and from Focus. Then close a page with its back pill and swipe in from the right edge. Then reload and try back again. From the home screen: see whether the edge swipe does anything at all. If it does not, About's tries should say "in a Safari tab" where they mention it.

**Answer, 17 December 2026:** Needs a phone. Provisional: the back pill stays the one way back the design promises, and the edge swipe is a courtesy. If Safari slides the page and the app slides it again, the app skips its own slide when back comes from the browser. If the swipe does nothing from the home screen, About's tries say "in a Safari tab". Look for a page arriving twice, and for back after a reload landing somewhere unexpected.

Why: Nothing may depend on a hidden gesture (SPEC 13), but a double slide is motion the person did not ask for, and only Safari on a phone shows whether it happens.

**32. VoiceOver.** Across Today, Focus, capture and the rest of today: does VoiceOver follow each tap to the right place, does it say what changed while it moves, and do done rows, the bar and the tabs read sensibly? Without VoiceOver, a page's title takes focus when the page opens: does Safari draw a ring round it? It should not.

**Answer, 17 December 2026:** Needs a phone. Provisional: build to SPEC 11's reading order, labels and focus landings as they stand, and a page title that takes focus draws no ring. Listen for focus landing on the step after Step done, "done" on ticked rows, the bar read as minutes and not a percentage, and no ring round a title in Safari; record what VoiceOver actually says on each of the four screens.

Why: No automated check substitutes for a screen reader on a real device, and the prototype was seen in Chromium only.

**33. Reduce Transparency.** Settings › Accessibility › Display & Text Size › Reduce Transparency on. With a task running, open Tasks and scroll the list under the capsule. The band under the dock line should turn solid charcoal, or solid white on white places. If it stays a soft fade, note it: it would go under "Left out" in About, or become a switch in Settings.

**Answer, 17 December 2026:** Needs a phone. Provisional: with answer 68 there is no fade left over content, so nothing needs to turn solid. The check becomes: with a task running, scroll Tasks under the capsule and confirm nothing shows through below the drawn edge, with Reduce Transparency on and off. There is no switch in Settings and no line under "Left out".

Why: Answer 68 replaces the fade with a drawn edge and solid ground on every scrolling surface, and a switch for one display setting would add a choice.

**34. Dragging with the keyboard up.** Open capture so the keyboard is up. Drag slowly up and down on the line under the field, between Inbox/Today and Save, and on the lantern above the sheet. Watch whether the whole page slides. Do the same in a task's note sheet.

**Answer, 17 December 2026:** Needs a phone. Provisional: the page must not slide under a drag while the keyboard is up, in capture or in a note sheet. If it does, that is a defect to fix, not a behaviour to choose. Look for the lantern or the sheet shifting when dragging on the helper line, between Inbox/Today and Save, and on the lantern.

Why: SPEC 3 fixes the frame, and a page that slides under the thumb reads as the app coming loose.

**35. Double tap on text.** Double-tap "Later today" in the open drawer, and a paragraph in About. The page must not zoom.

**Answer, 17 December 2026:** Needs a phone. Provisional: a double tap on text never zooms the page. If it does, fix it without blocking pinch zoom or Safari's text size.

Why: A zoom nobody asked for is the screen moving on its own, but blocking zoom outright would fail people who need larger text.

**36. The capsule's width.** "Load the example day", then open Tasks so the capsule shows. Its second line must show "Write the school email" with no "…". Then pause it: "Paused" must sit inside its space, clear of the words beside it.

**Answer, 17 December 2026:** Needs a phone. Provisional: the name shows whole on line 2, and if the phone's rendering leaves it short the name gives way whole, with no ellipsis. "Paused" must sit inside its column clear of the step, and so must "Stopped" (answer 16).

Why: Real font rendering on the phone can differ by a point or two from Chromium, which is the whole margin here.

**37. The when sheet's time and day fields.** Tasks › a task › When › Today at a time. The field should look like the white fields elsewhere. Tap it, and use Reset or Clear if the picker offers one: the field should come back to the booked time rather than go blank, since the time stays booked. Then the same for Pick a day, once a day is set. Also note whether the picker shows a 12-hour clock ("10:30 AM"): it follows the phone's own setting, while the rest of the prototype uses 24 hours. Should the sheet draw its own 24-hour picker instead?

**Answer, 17 December 2026:** Needs a phone. Keep the phone's own time and day pickers, and do not draw a 24-hour picker. A cleared field comes back to the booked time, because the time stays booked. Provisional on the look, which only the phone shows: the field should match the white fields elsewhere.

Why: The system picker is what the person already knows and what VoiceOver already reads, and it showing "10:30 AM" on a 12-hour phone is right under answer 50.

**38. Japanese or Chinese input.** Add the Japanese (Romaji) keyboard. In capture, type "nihon", choose a conversion, and press return to confirm it. The item must not be saved until a second return. Try "Add a step" the same way.

**Answer, 17 December 2026:** Needs a phone. Provisional: return while a conversion is being chosen never saves. Only a return after the text is confirmed files the item, in capture and in "Add a step".

Why: Saving half-composed text files the wrong words on every item for someone typing Japanese or Chinese, and only a real input method on the phone shows how Safari reports it.

**39. The status bar over white places.** From the home screen, set Places to White in Settings and look at the clock and battery on Tasks. If they stay white on white, white places cannot meet SPEC 2 in a home-screen web app, which counts in deciding how the app is built.

**Answer, 17 December 2026:** Needs a phone. Provisional: this does not block, because answer 46 makes places charcoal. If the clock and battery stay white on white, white places are recorded as something a home-screen web app cannot do, and the prototype's White setting says so beside it.

Why: With charcoal places the limit costs the person nothing, but it still counts in choosing the route.

**40. The drawer under the thumb.** How the pull feels: the few points before it moves, the spring, and the give past each end. Whether a flick lands where you meant, and whether stopping before you lift lets go where you stopped. Whether Safari ever takes a pull on the handle as its own gesture, and whether a tap ever fires after a pull ends over the handle.

**Answer, 17 December 2026:** Needs a phone. Provisional: keep the drawer as SPEC 9.8 and 10 describe it, following the finger one to one and springing to the nearest allowed rest with the finger's speed counted. Note any pull Safari takes for itself, and any tap that fires when a pull ends over the handle.

Why: The drawer is the one gesture the design leans on, and its feel cannot be read from a test.

**41. Smoothness.** On the motion path, on the oldest iPhone to hand: watch for stutter as the drawer is pulled (the lantern folding into the capsule frame by frame) and as the folded handle comes back. Two faint things the tests could not judge: capture opened over Focus dissolves its step for a moment, and "After this" fades briefly as the bar passes it.

**Answer, 17 December 2026:** Needs a phone. Provisional: if the oldest phone to hand stutters, that phone gets the Reduce Motion path, and the two faint effects (the step dissolving under capture, "After this" fading as the bar passes) are removed, not tuned.

Why: A stutter reads as the app struggling, and a faint flicker is motion that explains nothing.

**42. The font.** Today should be set in Instrument Sans, in a Safari tab and from the home screen, not in the phone's own face.

**Answer, 17 December 2026:** Needs a phone. Provisional: Today is set in Instrument Sans both in a Safari tab and from the home screen. If either shows the phone's own face, it is a loading fault to fix, and the system face stays as the fallback so nothing is ever blank. Look at the "a" and "t" on Today and at whether text flashes in a second face as the page opens.

Why: Every measurement in SPEC 8 and the capsule's width assume this face, so the wrong face breaks fits silently.

**64. The focus ring with a keyboard.** With a Bluetooth keyboard paired: Tab to capture, press Return, type a few words and press Return to save. A white ring should show where focus lands, on the lit block. Then do the same by finger, with the on-screen keyboard: no ring should show. The same holds for a task's sheets closed with Escape. This was seen in Chromium only.

**Answer, 17 December 2026:** Needs a phone. Provisional: keep it as built, a white ring for someone using keys and none after a tap, in capture and after a sheet closes with Escape. A tap followed by Return on a hardware keyboard showing no ring until the next Tab is accepted. If Safari differs, the prototype sets the ring by its own record of the last kind of input.

Why: Visible focus is required for keyboard use and a ring on every finger tap would be noise, but Safari decides for itself when a keypress counts as keyboard use.

**Added 22 December 2026, from the answers.** Seven more things only a phone can settle. They ask for a look, not a decision.

- **A Library entry in a dark room (75).** Read one for two minutes. If the white lines shimmer or glare, the reading ink drops.
- **The capsule at its narrowest (77).** At 320 points wide, and at the largest ordinary text size: is the running step still clear when it is cut short?
- **Calling from the lock (112).** Does a number on the crisis page dial before the app is unlocked, on both platforms?
- **A child on the child's surface (116).** Watch one use the four rows without help.
- **How long opening takes (137).** Time "Opening your data." on the oldest phone to hand.
- **A cancelled share (142).** Does Android's share sheet tell the app when a person backs out?
- **Voice Control under Me (72).** With no tab lit, can every place still be opened by saying its name?

The first can be tried in `/bench/` now. The rest wait for the app.

## Answered by default for this round

The build took these answers so it would not wait. Each stands until you change it. The first is the direction itself; the rest are plan section 21's questions, and the plan's "Defaults taken for the owner's questions".

**43. The direction.** The whole prototype is Lantern with the Now capsule, as ADR-047 proposes and `board.html` draws it. ADR-047 is still proposed: it waits on you. Confirm ADR-047, Lantern with the Now capsule, as the board draws it? If something should change first, say what.

**Answer, 17 December 2026:** Yes. Lantern with the Now capsule is confirmed as the direction, as the board draws it, by delegation on 17 December 2026. Nothing needs to change first beyond what these answers change, and you can still overturn it after trying it on the phone.

Why: You chose this direction, the prototype holds across the screens the brief needs, and no answer in this set found a fault in the idea itself, only in details.

**44. The font.** Instrument Sans is bundled as a trial, with its licence beside it. ADR-047 still calls the typeface proposed. Keep it?

**Answer, 17 December 2026:** Keep Instrument Sans, bundled with its licence, subject to phone check 42.

Why: It is under the SIL Open Font License, is served from the app's own files so nothing is requested, and every size and fit in SPEC 8 is measured in it.

**45. First open.** With nothing kept, the prototype loads the example day around the current time. "Start empty" is in About. Or should it open on "Nothing planned for today"?

**Answer, 17 December 2026:** The prototype keeps opening on the example day, because it exists to be tried. The real app opens empty, on "Nothing planned for today", and never holds made-up tasks.

Why: An empty prototype shows nothing to judge, and in the app invented tasks would be things the person never wrote sitting in their day.

Note, 22 December 2026: overturned by the owner. The site opens the prototype now, so a first open is an empty day, and the example day is a button in About (ADR-056).

**46. Charcoal or white places.** Settings › Places switches Tasks, Routines, Library and Me between the two. Today and Focus stay charcoal. Which do you want? ADR-047 leaves this to you.

**Answer, 17 December 2026:** Charcoal, as one look with no switch in the app. The prototype keeps its White setting only so that you can compare the two on the phone in daylight and at night.

Why: White as drawn is plain white under near-black text, the hard contrast `docs/07-design-system.md` avoids on glare grounds, and one look is one fewer choice; the cost is a fainter capsule on charcoal, which SPEC 14 already lists to test.

**47. Coming back the same day.** Under 15 minutes away, the prototype returns exactly where you were; after that, it opens on Today. See it: open a task's page, lock the phone for 5 minutes and come back, then again for 20.

**Answer, 17 December 2026:** Keep it: under 15 minutes away the app returns exactly where the person was, and after that it opens on Today.

Why: A short interruption should not cost the person their place, and after a longer one Today answers "what was I doing" without a search.

**48. A clock left running.** It closes at the end of its estimate, or with no estimate at the last moment the app was open, once the app has been in the background 15 minutes. Today then reads "Paused", or "Timer stopped" if Settings says so. See it: "Load: a clock left running".

**Answer, 17 December 2026:** Keep the closing rule as built: at the end of the estimate, or with no estimate at the last moment the app was open, once the app has been in the background 15 minutes. No figure for the time away is ever shown. The Settings switch for the wording goes: the app has one wording, "Timer stopped" on Today and "Stopped" on the capsule (answer 16).

Why: Closing at the estimate avoids recording hours the person did not work, and a setting for what to call it is a choice nobody needs to make.

**49. +5 min with no estimate.** It sets the estimate to the whole minutes worked so far plus 5. See it: start a task with no estimate, such as Fix the bike light, open Focus, then +5 min.

**Answer, 17 December 2026:** Keep it: with no estimate, +5 min sets the estimate to the whole minutes worked so far plus 5.

Why: It gives the person what the button says, five more minutes from now, and turns an open clock into a box with an end.

**50. The clock.** 24-hour, as the board draws it ("10:30", "ends 10:23").

**Answer, 17 December 2026:** The prototype and the board stay 24-hour. The phone app follows the phone's own 12 or 24-hour setting, with no setting of its own. The plan's default of a fixed 24-hour clock is wrong for the app.

Why: Someone whose phone says "2:30 PM" would have to translate "14:30" on every row, and the system picker already follows the phone, so the app would disagree with itself.

**51. A booked item's two lengths.** The when sheet's "How long" sets both the slot's length and the estimate, kept equal.

**Answer, 17 December 2026:** Keep them equal: "How long" sets one number that is both the slot's length and the estimate.

Why: Two lengths for one item is a distinction a tired person should not have to hold.

**52. The pieces SPEC does not draw.** Built as proposed: Tasks › Coming up grouped by day; Tasks › Done newest first, with a disc to un-tick; an unopened task's steps as plain text, with no Now; a paused task's page as page 8 with the paused bar; a done task's page with "Not done after all"; Me opened on the current tab, which stays current; "⌄" and the tab's name when Focus opens from a pushed page; "in 1 h 20 min" for an hour or more; and "Nothing running · until 10:40" with "Booked now" when a booked slot is under way.

**Answer, 17 December 2026:** Keep all of them as built, and write each into SPEC so they stop being the build's own. Tasks › Done keeps showing no count.

Why: Each follows a rule SPEC already has, and none adds a choice or counts anything.

**53. Running routines.** Left out of this round. Do you want them before deciding how the phone apps are built? If so, what should Pause mean for a routine? The proposal is that it freezes the current step's minutes, with Resume and Set aside as for a task.

**Answer, 17 December 2026:** No, not before deciding how the apps are built. When routines are built, Pause freezes the current step's minutes, with Resume and Set aside as for a task, and starting a routine stops the running task, which keeps its place.

Why: The route turns on how the drawer, Focus and capture feel, which the prototype already shows, and the proposal keeps one meaning for Pause across the app.

**54. Android.** Not this round. Will you also try it on an Android phone? It would need a manifest of its own.

**Answer, 17 December 2026:** Answered for the owner at their request ("Answer for me"): work as though no Android phone is to hand. `/bench/` gets a manifest of its own so it can be tried the moment one is (answer 153), the iPhone trial is not held for it, and one is borrowed before any store work. If you do have one, say so and this changes.

Why: The owner has spoken only of an iPhone and an iPad, and assuming no phone costs nothing if it turns out there is one.

**55. The design's own decisions.** SPEC section 14 lists the rest, each with a proposed answer: how long Undo stays, where a booked item goes when its time passes, whether starting a routine stops the running task, and whether the time box belongs to the task or the step. The prototype follows those proposals.

**Answer, 17 December 2026:** Take SPEC 14's proposals as they stand: Undo for six seconds and longer while VoiceOver is on it; a booked item whose time passes goes unmarked to the top of Anytime today, and to the inbox at the end of the day; starting a routine stops the running task; the time box belongs to the task. The Lock Screen card closes 15 minutes past the estimate, as drawn.

Why: Each keeps the person's day short and blames nobody: nothing is marked missed, and a card counting up all day after a forgotten clock is the reminder nobody asked for.

## The whole app

Added 16 December 2026. Lantern now draws the rest of the app: the medication log and sleep, the report for a clinician, the Library and its evidence, Family and the child's surface, and first run, the lock and backups. These are drawings, not the prototype, so each question says which picture to look at instead of what to tap. The pictures are in `design/lantern/app/shots/` and are named below without the folder. `design/lantern/app/index.html` shows them all on one page, grouped by area and direction, with the recommendation beside each choice. ADR-048 records the whole as proposed. Where a question gives a recommendation, it is the drawing agents' and nothing more. The ones the rest hang on are 65, 66, 68, 90 and 147.

### Across every area

**65. Counting choices (question 26, widened).**

- **Drawn:** SPEC 3 counts the things to tap on a screen and allows five. Counted as written, the one-page check-in holds 7 before anything is opened, Before medication holds 7, and a night's entry holds 6. In Family, the one-page observation form holds 8 and the page with a switch holds 6. The crisis page with the parent's lines holds 3 if four headed groups of dial rows are one list, and 6 if they are four.
- **See it:** `medication-sleep-05a-entry`, `medication-sleep-08-baseline`, `medication-sleep-10-sleep-entry`, `family-12-observation-write-b`, `library-24-crisis-family-a`.
- **Question:** do questions answered in place on one page count as one choice? Does a run of rows under several headings count once? Yes keeps the one-page check-in. No means one question at a time for the check-in, Before medication and a night's entry.

**Answer, 17 December 2026:** Yes to both. Questions answered in place on one page count as one choice, and rows under several headings count once. A list of rows that each open a page or a sheet still counts once, as SPEC 3 says. What counts by itself is a single control standing among the questions and not in a list: the "What you take" row, the disclosure row, a button, the capsule, capture. So that this does not become a licence, a page filled in every day shows no more than three questions before its disclosure row; a page filled in once, such as Before medication, may show its four. The counts become: entry A 5, Before medication 4, a night 4, the crisis page with the parent's lines 3.

Why: The rule exists to limit decisions, not taps, and the other reading costs seven taps a day against three, which is the wrong trade for a tired person.

**66. Cloud backup.**

- **Drawn:** the request for these boards spoke of cloud backup the person chose. ADR-043, ADR-044 and the brief describe only this: the app asks the phone to leave its data out of the phone's own cloud backup, with no switch, and a backup is an encrypted file the person saves. That is what is drawn.
- **See it:** `first-run-lock-backup-22-backups-none`.
- **Question:** is that right, or is a cloud backup the person chooses a new decision to be written down first? If one exists, does it carry a child's profile, and is the parent told so in Family?

**Answer, 17 December 2026:** What is drawn is right: the app asks the phone to leave its data out of the phone's cloud backup, there is no switch, and a backup is an encrypted file the person saves where they choose. A cloud backup inside the app is not built; it would be a new decision record first. A saved backup does hold every child's profile, and the Backups page says so in one line once a child has been added, for example "A backup holds everything here, including what is written about a child." (proposed).

Why: A built-in cloud backup would put the network in the app, and a parent should not learn later that a file they put in a shared folder held notes about their child.

**67. How sure the app may sound about privacy.**

- **Drawn:** the brief says "Everything a person enters stays on their phone". The exclusion from the phone's cloud backup is a request the phone may not honour, and whether the data travels in a phone-to-phone transfer is not verified. So the boards say only what Adnotia does: it keeps one copy on this phone and sends it nowhere, and a backup is how to move. The lock still carries the first build's "Nothing is sent anywhere.", and About still carries "there is nothing in the app that could send it", though the app now has an export through the share sheet, dial links and links out.
- **See it:** `first-run-lock-backup-01-first-run-a`, `first-run-lock-backup-22-backups-none`, `first-run-lock-backup-06-lock-a`, `library-27-about-end`.
- **Question:** is saying only what the app does the line? Or may the app state the outcome once the build has shown it holds on both platforms? Should the two first-build sentences change to match?

**Answer, 17 December 2026:** Saying only what the app does is the line, and it stays the line even after the build has been checked on both platforms, because the next system update can change what the phone does. The lock's sentence becomes "Adnotia sends nothing anywhere." About's first point takes the wording in answer 113 and its second keeps "The app's own code makes no request to anything." The brief's "Everything a person enters stays on their phone" and "your data never leaves the device" are reworded to what the app does.

Why: Privacy wording is the one kind this project cannot afford to have wrong, and the passive "Nothing is sent anywhere" is no longer exact once a person can send a backup through the share sheet.

**68. The end of a long page.**

- **Drawn:** SPEC 7 ends a long page in a fade behind the capsule. Text resting in that fade measured as low as 1.2:1. The medication, Library and Family boards end a page on a drawn edge instead, 4 pt above the capsule, with solid ground below. A page scrolled by hand can then stop with a line part-way under the edge, cut clean at full strength. The report board and the first-run board still use the fade.
- **See it:** `medication-sleep-05a-entry` and `library-08-entry-a-top` for the edge; `library-34-crisis-lane` for SPEC 7 as written.
- **Question:** may a long page end on a drawn edge? If so, should SPEC 7 take it for every page in the app, and should a page settle between lines?

**Answer, 17 December 2026:** Yes. Every scrolling surface in the app ends on a drawn edge with solid ground below, places' lists included, and SPEC 7 takes it for all of them; no text rests in any fade, however short. A place's list ends on a covered row at the edge, as the drawer already does. A page does not settle between lines: it stops where the finger leaves it, cut clean at full strength, and ends with enough padding for its last line to clear the edge.

Why: Text resting in the fade measured as low as 1.2:1, and snapping would make the page move a little after the finger lifts.

**69. Me's two doors (question 19).** The boards draw Me with all five of SPEC 12's rows, so "Medication" and "Family" show before either is on. Do the rows exist for everyone, or only once asked for? See `medication-sleep-01-me` and `family-01-me`.

**Answer, 17 December 2026:** The two rows exist for everyone, from the start, and read exactly the same whether the thing behind them is on or off: no second line, no value, no mark. "Appear nowhere else" means nowhere outside Me and the pages behind each door. The app's About does not name them (answer 113); the prototype's "About this prototype" may, because it is not part of the app (answer 19).

Why: First run asks for nothing, so a row that appears only once asked for has no place to be asked from, and a row that looks the same on and off tells someone glancing at Me nothing about treatment.

**Changed, 22 December 2026 (ADR-057):** Medication has left Me for Tools, and is named on Today once it is on. Family is still to be placed.

**Changed, 23 December 2026 (ADR-058):** Medication is named in Tools for everyone, and on Home once somebody has turned it on. It is not on Today, which is the Tasks tool's page.

**70. The capsule behind the two doors.** It is drawn on pages under Medication and on the parent's Family pages, as on every place. The alternative for Family is a quiet room with no capsule, as the crisis page is. Should it show under Medication at all, and in Family? See `medication-sleep-03-index`, `family-05-child-page` and `family-07-child-page-no-capsule`.

**Answer, 17 December 2026:** The capsule shows on pages under Medication and on the parent's Family pages, as on every place. It is absent only where it already is: the crisis page and the child's surface.

Why: The capsule's absence is part of the signal that nothing is running, so a room where it vanishes would tell a parent their clock had stopped when it had not.

**71. The capsule and a sheet.** SPEC 9.9 says every sheet raised from a place carries the capsule on its top edge. It then lies over whatever the page holds at that height, and SPEC does not say whether the page dims. Change passcode, Save a backup and Restore rise to y 110 to clear the keyboard, where the capsule would cover the back pill and Me; they are drawn without it. Three ways out: the capsule gives way when a sheet rises above 188 (drawn), these three become pages, or the capsule covers the header row. Which? See `medication-sleep-06-what-you-take` and `first-run-lock-backup-19-passcode-change`.

**Answer, 17 December 2026:** The capsule gives way, as drawn: a sheet that rises above y 188 to clear the keyboard carries no capsule, and every lower sheet carries it. The page behind any sheet dims, so the capsule on the edge reads as part of the sheet and not as something lying on the page.

Why: Turning three short forms into pages would add a new pattern for no gain, and covering the header hides the way to the crisis page.

**72. Pages under Me.** The current tab is drawn as Today; SPEC does not say. And the back pill and the Me pill both read "Me", which Voice Control cannot tell apart. Which tab is current, and should the back pill read something else there? See `library-26-about`.

**Answer, 17 December 2026:** No tab is current on Me or on any page under it; the Me pill shows as current instead, and tapping a tab leaves Me for that place. On a page one level under Me the back pill reads "Back", spoken "Back to Me"; deeper pages keep naming where they return to. Worth a Voice Control check on the phone.

Why: Me is the fifth place and not a tab, so "Today, current" is untrue to the eye and to a screen reader while someone reads About, and "Back" is already the word used before unlocking.

**73. Names.** "Exercise" or the first build's "Moving"; "Mindfulness" or "Mindfulness practice"; and where "Planning and getting started" and "Preparing for an assessment" live under Lantern's five rows. See `library-01-library` and `first-run-lock-backup-04-first-run-b-2`.

**Answer, 17 December 2026:** "Exercise" and "Mindfulness", so a row opens a page with the same name. "Planning and getting started" has no row: its tools are now Tasks, Routines, Focus and Thinking tools, and its evidence entry sits behind "About this tool" in Thinking tools. "Preparing for an assessment" becomes a sixth row in the Library, open with no question first, and the assessment page under How we know points to it.

Why: A notebook for someone wondering about an assessment is the first thing that person looks for and would be lost under the evidence pages, and a list counts once, so a sixth row costs nothing.

**Changed, 23 December 2026 (ADR-058):** "Planning and getting started" is not a name in the app. Its three parts are tools of their own: Focus timer, If-then plans and Tasks.

**74. Charcoal or white, for reading (question 46).** The Library is the only long reading in the app. The recommendation is that reading pages follow the places setting and never get a setting of their own. The child's surface and the page before unlocking are drawn always charcoal. Agreed? Nothing in the app may say either ground helps attention. See `library-08-entry-a-top` beside `library-11-entry-white`, and `family-24-child-home`.

**Answer, 17 December 2026:** With 46 answered charcoal there is no places setting in the app, so reading pages are charcoal like every other place and never have a setting of their own. The child's surface and the page before unlocking are charcoal too. Nothing in the app says either ground helps attention. In the prototype only, reading pages follow its White trial switch, and `library-11-entry-white` is kept as the alternative not taken.

Why: One look is one fewer choice, and `docs/07-design-system.md` records that no hue has evidence for attention.

**75. The reading role.** Is 17/26 at weight 450, white on charcoal and charcoal on white, accepted as a type role? The alternative on charcoal is ash, which is softer and makes the page read as a footnote. See `library-09-entry-a-middle`.

**Answer, 17 December 2026:** Needs a phone. Provisional: the reading role is 17/26 at weight 450, white on charcoal only, and not ash, which turns the whole page into a footnote. On the phone, read a Library entry for two minutes in a dark room; if the white lines shimmer or glare, the reading ink drops to about 13:1 for reading pages only.

Why: `docs/07-design-system.md` deliberately held long text near 13:1 because of pattern glare, this pair is 15.3:1, and only eyes on a real screen at night can say whether that matters here.

**76. A row's second line.** SPEC 12 says 15/20 for the Library and SPEC 9.7 says 13/18 for lists. The Library board uses 15/20 wherever the line is words. One size for the app, or the two as they stand? See `library-01-library`.

**Answer, 17 December 2026:** One size for words: a row's second line is 15/20 wherever it is a phrase or a sentence, on every place and pushed page. 13/18 stays only for a short value beside a time on Today and the rest of today, such as "in 25 min".

Why: 15/20 is easier to read than the 13/18 sentences on `medication-sleep-03-index`, where the tier wording is the smallest text on the page, and one rule is easier to build than two.

**77. The capsule at 320 pt and at larger text.** At 320 pt the capsule's step ends in an ellipsis ("Write the ques…"), which SPEC 4 allows for a longer step. At about 135% text the capsule is 88 tall with its step narrowed to stay on one line. Is an ellipsis acceptable at 320, or should the step take two lines? Is one line, narrowed, the rule at larger text? See `report-21-320-daily-record` and `library-30-entry-larger-text`.

**Answer, 17 December 2026:** An ellipsis is acceptable at 320: the capsule stays one line and one height, with the whole step in its spoken label and one tap away in Focus. At larger text the rule is also one line, narrowed no further than width 90 and then ended with an ellipsis; it never takes a second line.

Why: A capsule that changes height moves the dock line, the one row that never moves, and squeezing letters hardest for the people who asked for larger text is the wrong way round.

**78. The new words a person or a parent reads.** Each specification lists every word it had to invent, with where it sits and what the first build had: `medication-sleep.md` section 14, `report.md` section 10, `library.md` section 12, `family.md` section 16 and `first-run-lock-backup.md` section 15. `library.md` section 12 also lists first-build sentences drawn unchanged that no longer fit, such as "the person who wrote the module" and a line that names the medication log in the open Library. None is settled. Approve or change them by area. Words for a clinician or a child are in the group "Wording to approve".

**Answer, 17 December 2026:** Approved by area as listed, to build on, with these changes: the privacy sentences follow answers 67 and 113; the tier notice reads "…someone other than the person who wrote the tool…", one word changed (answer 104); "in this space" and "The log in this space" lose "space"; review dates are written in words ("Reviewed September 2026"); the exclusion that names the medication log and the one that names "the one instrument here" are reworded as answer 106 says, with the other lines that point at Medication from outside its door reworded in the same pass; and the planning entry's two sentences ADR-044 found wrong stay out. The tier notice's sentence goes to the second reader with `docs/review/claims.md`, since it sits beside a tier.

Why: Each list keeps the first build's words where they are still true and invents plain words only where the new shape forced it, and the changes are the ones each specification itself marks as untrue or as the build's vocabulary.

### Medication log and sleep

**79. Today's entry.** A, the whole check-in on one page with the optional questions behind one row. B, one question at a time, four pages. A is recommended on its merits and stands only if 65 is answered yes; B holds the rule today. Which? See `medication-sleep-05a-entry` and `medication-sleep-05b-step-taking`.

**Answer, 17 December 2026:** A, the whole check-in on one page with the optional questions behind one row. The option row from B is kept for any question raised in a sheet.

Why: Three taps against seven on an ordinary day, the day seen whole, and earlier days quick to put right; answer 65 lets A hold the rule at five.

**80. The log's own sleep fields.** ADR-044 gives the medication log sleep fields of its own. They are drawn as optional, behind the disclosure, under "Last night". Agreed? See `medication-sleep-05a-entry-night`.

**Answer, 17 December 2026:** Agreed: the log's three sleep fields are optional, behind the disclosure, under "Last night", with the sentence saying they are kept apart from Sleep in the Library.

Why: They exist only for the cover chart (ADR-044), so asking for them every day would lengthen the daily entry for everyone.

**81. The Sleep section on the clinician's sheet.** The log now has three sleep fields of its own and is kept apart from Sleep in the Library. Until that is designed through, the sheet's Sleep section prints two lines and no table. Does the sheet keep its Sleep section, and is that the intended sheet? This changes what a clinician reads. See `medication-sleep-05a-entry-night` and `report-09-sheet-top`.

**Answer, 17 December 2026:** The sheet keeps its Sleep section and prints only what the log holds: the two lines, with no night-quality table, no time to fall asleep and no night notes. That is the intended sheet, and no word on it changes. The log does not gain the night-quality questions to fill the table back in.

Why: Every line still printed is the first build's reviewed wording made from values the person entered, and adding eleven chips to the log to feed a table would lengthen the entry and copy the Sleep tool.

**82. "What actually happened" and "Notes".** May they live inside the medication log? See `medication-sleep-05a-entry-end`.

**Answer, 17 December 2026:** Yes. "What actually happened" and "Notes" live inside the medication log, with the first build's words unchanged. They sit behind the same one disclosure row as the other optional questions, and stay open on any day where one has been answered.

Why: The sheet's "What changed in daily life" and "In their words" are built from these fields, but a tired person should not meet "Still fell apart" open every night (the contract's rule against a field shown unconditionally that most people leave blank).

**83. Three taps to today's entry.** Me, Medication, today's row. Acceptable? See `medication-sleep-03-index`.

**Answer, 17 December 2026:** Acceptable. No shortcut is added on Today or anywhere outside the door; a person who wants a nudge can set a reminder of their own. Revisit after a fortnight of real use.

Why: A row on Today that waits to be filled is a reminder nobody set and would show a medication word to anyone glancing at the phone.

**Changed, 22 December 2026 (ADR-057):** The owner has chosen the shorter way. Today opens the log in one tap, under its name alone: no mark, no count and nothing about whether it is filled in.

**Changed, 23 December 2026 (ADR-058):** Two taps: Home, then the day. Its card on Home is its name alone, as before.

**84. Sleep with no question first.** Sleep is open to everyone from the Library. Agreed? See `medication-sleep-09-sleep`.

**Answer, 17 December 2026:** Agreed. Sleep is open to everyone from the Library with no question first, and the first build's "Would you like to keep a note of how you sleep?" is dropped. The same holds for Exercise, Mindfulness and Preparing for an assessment.

Why: A question in front of a harmless log is one more decision for no protection; the door stays only where it guards something, which is Medication and Family.

**Changed, 22 December 2026 (ADR-057):** Sleep still asks nothing first. The tab is Tools now, and a tool is added before it is used.

**Changed, 23 December 2026 (ADR-058):** No tool is added before it is used. Every one is open from the start, as this answer first said.

**85. The carried date.** "Carried from Monday 23 November." in words, where the first build wrote 2026-11-23. Better? See `medication-sleep-05a-entry`.

**Answer, 17 December 2026:** Yes, in words: "Carried from Monday 23 November." The year is added only when the carried day is in a different year. "Carried back from …" takes the same form.

Why: A weekday and a month is how a person says a date, and 2026-11-23 is how the build stores one.

**86. Heart rate.** The first build's report prints a heart rate and no field asks for one. Is it ever asked for? See `medication-sleep-05a-entry-body`.

**Answer, 17 December 2026:** No. A heart rate is never asked for; the "Heart" chips ("Fine", "Racing or fast", "Skipped beats") are the whole of it. The report's clause for a heart rate, which no field could ever fill, is removed when the report is rebuilt.

Why: A number in beats per minute is a measurement, and a sheet that prints "highest heart rate noted" moves from a diary toward monitoring, the limb scope says the app sits closest to.

**87. "Daily record" on the index.** Does it stay the name of the sheet there? See `medication-sleep-03-index`.

**Answer, 17 December 2026:** Yes, "Daily record" stays as the row's name on the index.

Why: It is the printed title on the sheet, so the person meets the same words on screen and on paper.

**88. The first day.** The first build put name, dose, units and times first, as required. Here they are first on the page, behind one row that reads "Not set" and a sheet, and nothing is marked as required. The clinician's sheet groups days by dose. Is the row enough? See `medication-sleep-05a-entry-first-day` and `medication-sleep-06c-what-you-take-first`.

**Answer, 17 December 2026:** The row is enough. "What you take" over "Not set" stays first on the page, nothing is marked as required, and the other questions can be answered before it. A day with no dose is printed as what it is, with nothing invented to fill it. If the report prints anything new for such a day, that wording comes to you with the sheet.

Why: A required mark or a blocking sheet is a gate in front of a tired person, and from the second day the value is carried, so the gap is at most the first day.

**89. A chosen scale.** The daily scale shows the chosen anchor in place of its two end labels. Keeping both, as the first build did, costs 20 pt a scale and pushes the disclosure row off the first view. Which? See `medication-sleep-05a-entry-answered`.

**Answer, 17 December 2026:** The chosen anchor takes the place of the two end labels. Tapping the chosen number clears it and brings the ends back, and all five anchors stay in each part's spoken label. Before medication keeps its end labels only, as the first build had it.

Why: The chosen value's own words say more than two ends that no longer apply, and it keeps the three daily questions and the disclosure row on one view.

### The report for a clinician

**90. The rolling average.** Direction 1 keeps the 7-day rolling average on the dose chart, with the legend that tells a clinician to read it and not the dots. Direction 2 removes the line and its one legend sentence, and is recommended: `03-scope.md` names this as the item closest to the medical-device line. It changes what a clinician is handed, so it is yours to settle with a qualified reviewer. See `report-10-sheet-dose-with-average` beside `report-11-sheet-dose-without-average`, and on paper `report-paper-a4-with-average-2` beside `report-paper-a4-without-average-2`.

**Answer, 17 December 2026:** Direction 2: the rolling average and its one legend sentence are removed, and nothing else on the sheet changes. Every mark left on the dose chart is a number the person entered. Putting it back would need a qualified reviewer to say so first; taking it out does not. The reviewer is still owed the remaining questions in `docs/03-scope.md`.

Why: Scope names the average, with a legend telling a clinician how to read it, as the item closest to the medical-device line, and the removal loses only a line a clinician can see by eye from the dots.

**91. The path to the sheet.** A, a Daily record page that holds Cover, Overall, Questions to ask and Before you go, with "Read the sheet" (recommended). B, the sheet is the page, which saves a tap and lets print be tapped before the rest is seen. Which? See `report-01-daily-record` and `report-16-path-b`.

**Answer, 17 December 2026:** A. Daily record is a page of its own, with "Read the sheet" and the four rows under it.

Why: In B print can be tapped before Overall, the questions or Before you go are seen, and one extra tap is a fair price for a page that shows what shapes the sheet.

**92. The preview.** A, the sheet set to be read on the phone (recommended). B, pictures of the four pages, exact and unreadable at about 4 pt. Which? See `report-09-sheet-top` and `report-13-sheet-pages`.

**Answer, 17 December 2026:** A. The sheet is set to be read on the phone, in the same words, figures and order as the paper.

Why: Anything shown to a clinician is shown to the person first, and text at about 4 pt is not shown in any real sense.

**93. Before you go can be passed by.** In path A a person can read the sheet and print without opening Before you go. Is a row under the pill enough, or should the sheet page point to it once? See `report-01-daily-record` and `report-04-before-you-go`.

**Answer, 17 December 2026:** The row under the pill is enough. The sheet page does not point to it. The row is absent under seven days because there is nothing to reflect on yet, and that is intended.

Why: Before you go is private reflection, not a gate, and a pointer shown once would be the app raising something on its own initiative.

**94. "A single page your prescriber can read in under a minute."** The first build's line, and untrue at four pages. Should it change, and to what? See `report-01-daily-record`.

**Answer, 17 December 2026:** Change it. The line becomes "What you logged, set out for your prescriber to read." It makes no claim about pages or minutes, and the Medication index row's second line takes the same sentence.

Why: The sheet is four pages at thirty days, so the first build's line is untrue, and untrue wording is the one case where first-build words give way.

**95. Taking back an Overall answer.** The answer prints to the clinician and there is no visible way to clear it. Should there be one, and in what words? See `report-03-overall`.

**Answer, 17 December 2026:** Yes. The list gains a last row, "Leave this out", which is the chosen row until an answer is given. Choosing it clears the answer and the Overall row does not print. The hidden second tap goes.

Why: The answer prints to a clinician, so a person must be able to see how to take it back, and a row in the same list adds no choice.

**96. "It is worth deciding whether what you want adjusted is the dose or the timing."** The first build's sentence in Before you go, on screen only. Is it on the right side of describe, never prescribe? Also for the reviewer. See `report-04-before-you-go`.

**Answer, 17 December 2026:** It changes. The note ends "If it feels like more has changed than that, it is worth saying so at the appointment." and the first build's sentence naming dose and timing is removed. Both versions go on the list for the qualified reviewer in `docs/03-scope.md`, as a courtesy and not a gate.

Why: The first build's ending presumes the person wants something adjusted and names dose and timing as the things to choose between, which leans toward influencing treatment even though only the person sees it.

**97. The paper's width.** The paper on the phone stands 8 pt outside Lantern's edges on each side, 358 wide. Accept this one break, or hold it to 342? See `report-09-sheet-top`.

**Answer, 17 December 2026:** Accept the one break. The paper stays 358 wide.

Why: The paper is the one object that is not Lantern's and is meant to read as a sheet lying on the screen, and holding it to 342 makes wide tables scroll sideways sooner.

**98. The "since" row.** Left out of Cover until an appointment exists, where the first build showed it disabled. Agreed? See `report-02-cover`.

**Answer, 17 December 2026:** Agreed. The "since" row is absent until an appointment has been marked.

Why: A row that cannot be used and does not say why is one more thing to read and wonder about.

**99. The backup reminder beside the report.** The first build raised it there. May the app raise it at all, given ADR-044's "raises nothing on its own initiative"? Not drawn. It goes with 135.

**Answer, 17 December 2026:** No. Nothing about backups is raised beside the report. What answer 135 keeps lives on Me as a standing line, and never appears on Daily record or the sheet.

Why: A reminder that appears at the moment a person is preparing for an appointment is an interruption, and its first-build words name a browser and are untrue on a phone.

### The Library and its evidence

**100. Where a tool's entry lives.** A, with its tool, behind "About this tool" (recommended). B, also in a list under How we know. Which? See `library-03-how-we-know-a` and `library-05-how-we-know-b`.

**Answer, 17 December 2026:** A. A tool's entry lives with its tool, behind "About this tool". How we know holds only what belongs to no single tool.

Why: The tier belongs where a person decides to use a tool, and B puts a list of tools one tap from the tiers, which is where a ranking would grow.

**Changed, 22 December 2026 (ADR-057):** The entry still lives with its tool. Its tier in words is also read under the tool’s name wherever it can be added. Tools stand in one fixed order and are not sorted by tier.

**Changed, 23 December 2026 (ADR-058):** The entry lives with its tool and is also listed in Learn, by the tool's name and with no tier beside it. No list of tools carries a tier.

**101. The entry.** A, one reading page (recommended). B, its parts folded into rows, which puts "What it will not do" behind a tap. Which? See `library-08-entry-a-top` and `library-12-entry-b`.

**Answer, 17 December 2026:** A. One reading page, top to bottom, nothing folded.

Why: B puts "What it will not do" behind a tap, so a person can leave with the tier and the description and no limits.

**102. The entry's title.** "About this tool" over the tool's name in ash, or the tool's name as the title? See `library-08-entry-a-top`.

**Answer, 17 December 2026:** As drawn: "About this tool" as the title with the tool's name in ash under it, spoken as "About this tool: Sleep".

Why: The tool's own page is titled with its name, so a second page titled "Sleep" would look like the tool itself.

**103. The tier on a tool's first page.** Text of its own at 15/20 under the summary, on every tool? See `library-07-tool-first-page`.

**Answer, 17 December 2026:** Yes. On every tool the full tier sentence is text of its own at 15/20, directly under the summary and before anything can be started or switched on.

Why: The rubric requires the tier in its full wording where a person decides, and as a row's second line at 13/18 it is the least readable form of the most important sentence on the page.

**Changed, 23 December 2026 (ADR-058):** As answered, until the tool has been used. After that the sentence is under "About this tool". Since ADR-059, the same day, it stands under the tool's main action and not above it.

**104. The proposal notice.** Should "Every tier here is a proposal." stand under the tier wherever one is assigned, until a second reader exists: in full on an entry and a guidance page, and as that one sentence on a tool's first page? May "module" in it be reworded? See `library-03-how-we-know-a` and `library-07-tool-first-page`.

**Answer, 17 December 2026:** Yes. The notice stands under the tier wherever one is assigned, in full on an entry and a guidance page and as "Every tier here is a proposal." on a tool's first page, until a second reader has confirmed the tiers. "Module" becomes "tool" and nothing else in it changes.

Why: The rubric says the person who proposes a module is not the person who assigns its tier, and that has not happened, so a tier shown without the notice overstates it.

**105. The fourth tier.** ADR-044 proposes "Widely used". Confirm its sentence, the lead on "What the words mean" and the heading "Who says so", and say what its first entries are. Should the Library row keep "The evidence, and how strong it is", since "Widely used" may not borrow the word evidence? Tiers are not settled by these boards. See `library-04-the-words` and `library-01-library`.

**Answer, 17 December 2026:** Needs a person: the owner and a second reader, who assign tiers and must gather real first-person sources. Provisional, to build on: the sentence is ADR-044's as drafted, the lead on "What the words mean" and the heading "Who says so" are accepted, and the Library row's second line becomes "Why each tool is here, and how sure we are". No tool is given this tier, and none is named as its first entry, by this answer; the fourth-tier entry stays undrawn.

Why: A tier may not be assigned by its author, the brief requires a fourth-tier entry to name real sources, none of which exist, and "Widely used" may never borrow the word evidence.

**106. Exclusions that name Medication and the ASRS.** One exclusion names the medication log in the open Library, and one names an instrument the app does not hold. Reword, or accept? See `library-16-exclusion-no-reference`.

**Answer, 17 December 2026:** Reword both. The dose exclusion loses its sentence about the medication log and ends "Nothing here stands in for the person who prescribes." The quiz exclusion says such quizzes compete with validated screening instruments such as the ASRS, which this app does not include.

Why: SPEC 12 says Medication is named nowhere for a person who has not turned it on, and "the one instrument here" is untrue while ADR-023 keeps the screener out.

**107. The assessment page.** Keep "What seeking an assessment involves" on it while no questions are offered? See `library-17-assessment`.

**Answer, 17 December 2026:** Keep it, and put it first. The page opens with "What seeking an assessment involves" and its four points, and the note that the screening questions are being checked follows. The How we know row's second line becomes "What seeking an assessment involves", the page's own first heading, so no new wording is invented.

Why: With no instrument offered, the plain information on how to seek an assessment is the only thing on the page that helps a person, and leading with what is missing makes a tired reader wade through an apology first.

**108. The crisis page's order and emphasis (question 15).** Drawn in the first build's order. Inside the frame no number is on the first screen at the default text size. Should "Somewhere to talk" move above the emergency note? Should the emergency numbers be set as strongly as "Adnotia cannot help in a crisis"? See `library-21-crisis-top`.

**Answer, 17 December 2026:** "Somewhere to talk" stays below the emergency note, but the page's order changes: the emergency sentence, its note, the lines, "Somewhere else, or none of these fit" with its link, and then "Adnotia cannot help in a crisis". No word changes. The emergency numbers are set in the reading role in white, as strongly as anything on the page, and a dial number rests on the first screen at the default text size. Question 15 is answered the same way.

Why: The drawn page puts three lines about the app before any number and sets the emergency numbers as the quietest text on the screen, and a person in danger needs a number before a disclaimer.

**109. The Next line on the crisis page.** "Next" without the countdown, as drawn? See `library-21-crisis-top`.

**Answer, 17 December 2026:** Yes, as drawn: the handle reads "Next" with no countdown on the crisis page and any page under it.

Why: SPEC 12 says the page shows no timer of any kind, and a figure that counts down is a clock running beside a person in distress.

**110. "Call or text."** Two lines say it and the row offers a call only. A second link, or change the note? See `library-22-crisis-lines`.

**Answer, 17 December 2026:** Change nothing for now. The note "Call or text." stays, because it is true of the line, and the row stays one link that calls. A separate way to text is looked at again once each number has been confirmed against its organisation's own site, texting included.

Why: A second link on a row adds a choice and a chance of a wrong tap on the one page where that matters most, and the numbers themselves are still unconfirmed.

**111. The parent's crisis lines.** With no spaces, where do they show? A, on the same page once Family is in use (recommended). B, behind a row, which needs new words. What counts as Family being in use: opened once, or a child added? See `library-24-crisis-family-a` and `library-25-crisis-family-b`.

**Answer, 17 December 2026:** A. The three parent's groups follow the general lines on the same page, in the first build's order and words. Family is in use when a child has been added, and the groups go again if the last child is removed. They never show before unlocking.

Why: B needs new wording and puts one more tap between a worried parent and a number, and a child profile is a fact the app already holds, where "opened once" would mean recording that a door was looked behind.

**112. Help before unlocking.** The crisis page is one tap from the lock and from first run, without the passcode. It holds nothing of the person's, shows the general lines only and keeps the link out. Confirm. Is "Back" right for its pill? In the spoken order on the lock, does the help pill come first or last? See `library-32-crisis-before-unlock` and `first-run-lock-backup-06-lock-a`.

**Answer, 17 December 2026:** Confirmed: one tap from the lock and from first run, no passcode, nothing of the person's on it, the general lines only, always charcoal, and the link out kept. "Back" is right for the pill. In the spoken order the help pill comes last on the lock, after the title and the passcode field. Whether a dial link works before unlocking on both platforms is a check for a real phone.

Why: Scope asks for the page within two taps of every screen, and putting help first in the spoken order would make every unlock begin by hearing "If things are bad right now".

**113. About.** The three proposed sentences; whether About says what is paid and what never is; whether it names Medication and Family; one link out or two; how the version is shown. See `library-26-about` and `library-27-about-end`.

**Answer, 17 December 2026:** The three proposed sentences are accepted. Point 1 changes to "There is no server and no account. The app sends nothing you enter anywhere, including anonymised or aggregated versions of it. A backup leaves this phone only when you save one yourself." About does not name Medication or Family, has one link out ("Read the source"), says what is paid and what never is only once something paid exists, and shows the version as a plain line at the foot, above the in-development notice.

Why: "Nothing in the app that could send it" is no longer exactly true with an export, dial links and links out, and privacy wording is the kind this project cannot afford to have wrong.

Note, 18 December 2026: one of the three accepted sentences, About's fifth point, ended "so the only copy is the one on this phone". That states an outcome, which answer 67 and ADR-055 rule out, because leaving the copy out of the phone's cloud backup is a request the phone may not honour. The point now takes the Backups statement from `first-run-lock-backup.md` word for word. See `library.md`, About.

### Family and the child's surface

**Changed, 22 December 2026 (ADR-057):** About stays as answered. The tools’ names are on the first open and in Tools.

**Changed, 23 December 2026 (ADR-058):** There is no first open. The tools' names are in Tools, in Learn and, once used, on Home.

**114. Choosing a child.** B, a page for each child (recommended). A, one page with the child in a switch, which holds six things to tap. Which? See `family-03-family-b` and `family-04-family-a`.

**Answer, 17 December 2026:** B. Family lists the children as rows and each child has a page of their own. A family with one child still goes through the list of one.

Why: B has no mode, so a note cannot be written in the wrong child's log, and skipping the list for one child would make the path change the day a second child is added.

**115. Writing an observation.** A, a sheet with "What happened?", then a row to each question (recommended). B, the first build's form on one page, eight things to tap. Which? See `family-11-observation-write-a`, `family-12a-observation-entry` and `family-12-observation-write-b`.

**Answer, 17 December 2026:** A. A sheet opens on "What happened?" with when and where already set, and the saved entry has a page with a row to each question.

Why: An observation is written in the minute after something happened, often in a hallway, and a short true entry beats a full form abandoned.

**116. The child's surface.** A, four rows, then one thing at a time (recommended). B, a bar of four at the foot, which asks a young child to read. Which? See `family-24-child-home` and `family-26-child-home-b`.

**Answer, 17 December 2026:** A. Four large rows, then one thing at a time, with "Give it back" where Me sits. The roadmap's test still applies: watch a child use it without help.

Why: B's bar wraps its labels to two lines of small words under the timer, which asks a four-year-old to read.

**117. A capsule for the child.** None, with the child's timer on its own row (recommended), or a capsule of the child's own at the foot? See `family-25-child-home-running` and `family-31-child-schedule-capsule`.

**Answer, 17 December 2026:** None. The child's surface has no capsule; a timer the child started shows on the Timer row of the four.

Why: The child's surface holds one thing at a time, and a burning bar under the first and then board would put a third thing on a screen meant for two words.

**118. Handing over pauses the parent's task.** Drawn so, and the parent's capsule reads "Paused" on return. Agreed? See `family-05-child-page` and `family-38-child-page-returned`.

**Answer, 17 December 2026:** Agreed. Handing over pauses the parent's running task, and on return the capsule reads "Paused" and stays paused until the parent taps Resume. Nothing restarts by itself.

Why: A clock that burns unseen while a child holds the phone would report time the parent did not spend, and resuming on its own would be motion nobody asked for.

**119. The code that gives it back.** The app's passcode, as in the first build, or a code of its own? May Face ID or a fingerprint open the gate? A child can hold a phone up to a parent's face. See `family-35-gate`.

**Answer, 17 December 2026:** The app's passcode, as in the first build; no second code. Face ID or a fingerprint never opens the gate, even when the phone's own unlock is turned on for the app. That is said where it applies, in one parent-read line on Family's hand-over page ("Giving it back needs your passcode, typed.", proposed). The Passcode page says nothing about it, and no word is added to the gate, which a child sees.

Why: A second unrecoverable code is one more thing to forget, and a child can hold the phone up to a sleeping or distracted parent's face, so a biometric gate is no gate.

**120. Running a child's routine.** Is a child's routine ever run and ticked, by the parent or the child? This is an open question in `04-family-space.md`; nothing is ticked here. See `family-16-routine-bedtime` and `family-30-child-schedule`.

**Answer, 17 December 2026:** No, not in the first version. A child's routine is a list to look at, on the phone and on paper; nobody ticks it in the app, parent or child. The open question in `04-family-space.md` stays open for a later decision record.

Why: A child ticking is the child recording something about themselves, and a parent ticking makes a record of done and not done about a child, which invites counting.

**121. Which routines a child sees.** All of them, the ones the parent chooses, or the one for this part of the day? See `family-30-child-schedule`.

**Answer, 17 December 2026:** All of them, in the parent's order, as the first build showed. No chooser and no picking by time of day.

Why: A chooser is another control for the parent, and picking by the clock is the app deciding by itself.

**122. The child's timer counts seconds.** Is that inside "nothing moves by itself", given the child pressed Start? And under Reduce Motion? See `family-28-child-timer-running`.

**Answer, 17 December 2026:** Yes, it is inside the rule: the child pressed Start, and it stops by itself only by reaching zero. Under Reduce Motion the numbers still change each second, the bar moves in plain steps with no easing or flourish, and "Time is up." appears with no flash and no sound.

Why: A clock somebody started is content, not decoration, and a timer a child cannot watch count down is not a visual timer.

**123. Undo after "Give a star".** Lantern's six-second Undo would be a control that removes a star. Drawn without. Agreed? See `family-20-star-chart`.

**Answer, 17 December 2026:** Agreed. No Undo after "Give a star".

Why: The chart is positive-only and no control may remove a star, a star given by a slip costs nothing, and "Start again at zero" exists and asks first.

**124. The sleep routine.** A routine named Bedtime, as drawn, or a builder of its own? Should an observation be markable as about sleep? The routine's proposed tier is not written on any screen. See `family-16-routine-bedtime`.

**Answer, 17 December 2026:** A routine named Bedtime, as drawn; no builder of its own. Observations are not markable as about sleep in the first version; a parent writes "at bedtime" in their own words. The tier is not hidden: the Routines page in Family carries its tier sentence with "Every tier here is a proposal." under it (answers 103 and 104), and the entry behind "About these tools" states the sleep routine's proposed tier as answer 125 describes. No tier appears on the child's surface.

Why: The technique is the routine, a sleep mark is a new field that invites tallying the log, and being unconfirmed is the reason for the proposal notice, not a reason to hide a tier.

**125. Which tier the Family entry prints.** The first build's entry for routines says Established. ADR-044 proposes Plausible for the aids on their own. The board draws the first build's words unchanged. Which is printed is for you and the second reader. See `family-14-about-entry`.

**Answer, 17 December 2026:** Needs a person: a second reader, who alone may settle a tier. This answer assigns no tier. Provisional, to build on: the entry follows the documents, not the old manifest. `04-family-space.md` and ADR-044 decision 6 already carry the proposals, so the aids on their own print the rubric's Plausible wording, the sleep routine prints Promising, and the parent-training techniques they come from are described as established for parenting and conduct outcomes, in `04-family-space.md`'s words. "Every tier here is a proposal." stands directly under each. The entry goes first in the reader's packet, with the old Established and the proposed tiers side by side.

Why: Printing the Tier A sentence over aids for which ADR-044 says no trial has tested any of them alone is untrue wording for a parent, and the rubric's default on a credible challenge is to lower the tier pending resolution.

**126. Why a child's medication is absent.** `04-family-space.md` asks the Library to say so in plain words. No wording exists and none was written. Should it be written, and where does it sit?

**Answer, 17 December 2026:** Yes, it should be written. It sits as one entry in the Library under "What is not here", and "About these tools" in Family links to it; it is not a row on a child's page. Provisional words, from `04-family-space.md` exclusion 1: "Adnotia does not keep a record of a child's medication. That is on purpose. A child's medication is adjusted by their clinic, with reports from school and checks on growth, heart rate and blood pressure. A log kept by a parent without those is the wrong tool. If you want one, ask the clinic for its own forms." The clinician who reads the guidance pages reads this too.

Why: `04-family-space.md` asks the Library to say so in plain words so the absence reads as a choice, and keeping it in "What is not here" keeps any mention of medication off the child's page and out of Family's tools.

**127. An observation from capture.** It is five taps from Today to start writing one. Should capture offer "about Sam" to a person who has a child added? It would be a new control on the capture sheet. See `family-11-observation-write-a`.

**Answer, 17 December 2026:** No. Capture stays the adult's own, with no "about Sam".

Why: It would add a control to the capture sheet for every parent on every capture, and one wrong tap files a note about a child among the adult's tasks or the reverse.

**128. Pictures.** For first and then, and for the four rows (ADR-045's Pocket Props): wanted, and who draws them? See `family-32-child-first-then`.

**Answer, 17 December 2026:** Not in the first version. First and then, and the four rows, are words only, as drawn. Pictures can come later if you commission someone to draw them; nobody is drawing them now.

Why: The chosen child's surface works without pictures, and a picture the app chose is something shown to a child, which needs a person to draw it and you to approve it.

**129. Under "Hand to Sam" on a small phone.** At 320 by 568 the two sentences fill the screen above the edge and the four tools start below it. Shorter sentences, or the second one only at the moment of handing over? See `family-39-child-page-320`.

**Answer, 17 December 2026:** Keep the first sentence as it is and shorten the second to one line: "Your timer pauses while they have it." It shows only when a task is running, as now. Do not add a step at the moment of handing over.

Why: On `family-39-child-page-320` the five lines push all four tools below the edge, and a confirm step would be one more tap at a difficult moment.

**130. A long back pill.** Cut with an ellipsis ("What we ha…"), or a shorter name of its own for the log's back pill? A shorter name is new wording. See `family-12c-observation-entry-320`.

**Answer, 17 December 2026:** Cut with an ellipsis; no shorter name. The spoken name stays whole.

Why: It is cut only at 320 wide and at larger text, and a second name for the same page is one more word to learn.

**131. First and then, and the chart, in the stored record.** Where do they live in schema version 2? It goes with 151.

**Answer, 17 December 2026:** Inside the child's profile, always. For now they stay where the first build keeps them, in the child's family-routines slice. If the decision record for question 151 moves the document to version 3, they go beside the child's routines in the same profile.

Why: Deleting a profile must remove everything about the child, and moving them now, before 151 is set out, would be a migration written twice.

### First run, the lock and backups

**132. First run.** A, one page, once, then Today (recommended). B, the first build's three steps. Under A, are three paragraphs before Start too many? Its cost is that nothing offers a passcode unasked. See `first-run-lock-backup-01-first-run-a` and `first-run-lock-backup-03-first-run-b-1` to `05-first-run-b-3`.

**Answer, 17 December 2026:** A: one page, once, then Today. Three paragraphs are not too many; keep all three. The cost is accepted: nothing offers a passcode unasked, the third paragraph says where it is, and Family asks for one before a hand-over. The words stay on the proposed list until you have read them.

Why: The brief says first run asks for nothing it can ask later, and each paragraph carries something that must be said before use.

**133. The lock.** A, a field and the phone's number pad (recommended). B, the app's own keypad, thirteen choices on one screen. Which? See `first-run-lock-backup-06-lock-a` and `first-run-lock-backup-08-lock-b`.

**Answer, 17 December 2026:** A: a field and the phone's own number pad.

Why: B puts thirteen choices on one screen and drops the label, the line about recovery and "Forgotten it?" to fit, and A allows pasting and a password manager.

**134. Settings.** A, an index of six rows (recommended). B, one long page. Which? See `first-run-lock-backup-12-settings-a` and `first-run-lock-backup-13-settings-b`.

**Answer, 17 December 2026:** A: an index of six rows.

Why: Three choices on the page against eight on the first screen of B, and every row's second line says where it stands without opening it.

**135. The fortnightly backup line.** Does it survive "the app raises nothing on its own initiative"? If so, on Me (A, recommended) or on Today (B)? May it keep "Last backup was 16 days ago", which counts days since, or should it give the date? See `first-run-lock-backup-11-me-backup-line` and `first-run-lock-backup-30-backup-line-today`.

**Answer, 17 December 2026:** It survives, on Me only (A): no badge, nothing on Today, no notification. It gives the date and not a count of days: "Last backup was 1 December. Worth saving another." "Not now" or saving a backup puts it away for fourteen days.

Why: A line seen only by someone who opened Me is not the app raising something, it is the only thing between a person and losing everything, and "16 days ago" counts days since where a date does not.

**136. The phone's own unlock.** A new decision, proposed. Offered in the first version or not? If so, how often is the passcode itself asked for, since a passcode never typed is a passcode forgotten? And may the pill carry the platform's own name ("Face ID"), or one neutral phrase on both platforms? See `first-run-lock-backup-09-lock-biometric`.

**Answer, 17 December 2026:** Offered in the first version, off until the person turns it on in Passcode. The passcode itself is typed after the phone restarts, once every fourteen days, to change or remove the passcode, and at the child's gate. It is not asked for before Delete everything (answer 145). The pill carries the platform's own name.

Why: Without it the wait on every return pushes people to no passcode at all, typing it fortnightly keeps an unrecoverable passcode remembered, and "Face ID" is the word people already know.

**137. When it locks.** A new decision, proposed. Are "When I leave the app", "After five minutes away" and "Only when I choose Lock now" the three options, and is the first the default? Its cost is a moment's wait on every return while the key is worked out. See `first-run-lock-backup-20-passcode-when-it-locks` and `first-run-lock-backup-48-lock-opening`.

**Answer, 17 December 2026:** Those three options, yes. The default is "After five minutes away", not "When I leave the app" as drawn. The specification's default is wrong for this person. The length of the wait still wants timing on the oldest supported phones.

Why: Someone with ADHD leaves and returns many times an hour, and a wait and six digits on every return teaches them to remove the passcode, which protects nothing.

**138. A forgotten passcode.** A new decision, proposed: "Forgotten it?" on the lock, a page that says there is no recovery, and "Start again", which deletes what is stored after one confirm step and needs no passcode. The other way is to offer nothing and tell the person to delete the app. Which? Does the lock always show "Forgotten it?", or only after a passcode has failed? See `first-run-lock-backup-43-lock-forgotten`, `first-run-lock-backup-44-lock-start-again` and `first-run-lock-backup-10-lock-could-not-open`.

**Answer, 17 December 2026:** The proposed way: "Forgotten it?" on the lock, a page that says there is no recovery, and "Start again" after one confirm step, with no passcode asked. "Forgotten it?" always shows, not only after a failure.

Why: Telling a person to delete and reinstall leaves them stuck at the lock with no words, this gives nobody more than deleting the app already gives, and a person who knows they have forgotten should not have to fail first.

**139. A locked app and the phone's Lock Screen.** While the app is locked, the Live Activity and Android's notification show the running step's words, and a reminder shows its task's title. To show them, the words must be kept outside the encrypted record. Should either show less while locked: the minutes alone, "A reminder from Adnotia", or no Lock Screen capsule when a passcode is set? The sentence drawn on the board says the timer shows only its minutes, which nobody has decided. See `first-run-lock-backup-20-passcode-when-it-locks` and `BUILD-PLAN.md` section 3.

**Answer, 17 December 2026:** With a passcode set, the Lock Screen shows less by default: the timer shows its minutes and bar with no words, and a reminder reads "A reminder you set". One switch on the Passcode page, off by default, lets the person show the words and says plainly that those words are then kept unencrypted. With no passcode, the words show as SPEC 6 draws them.

Why: The Passcode page promises that someone who gets the phone finds nothing they can use, and keeping titles outside the encrypted record by default would make that untrue; a reminder with no words is close to useless, so the choice has to be the person's.

**140. A backup before changing the passcode.** The first build forced one. Here it is said and not forced. Which? See `first-run-lock-backup-15-passcode-off`.

**Answer, 17 December 2026:** Said, not forced, as drawn. The build keeps the old stored data until the new is written, so a failed change changes nothing.

Why: Forcing a twelve-character passphrase and a file save before a passcode can be changed is a detour most tired people will abandon.

**141. The passphrase as typed.** It is typed once, on a phone keyboard, and never confirmed. Shown by default, hidden by default, or typed twice? See `first-run-lock-backup-23-backup-save`.

**Answer, 17 December 2026:** Shown as typed, once, with no second field. The keyboard's autocorrect and suggestions are off for the field, and it is emptied when the sheet closes.

Why: It can never be recovered, so a typo nobody saw makes the backup unopenable for good, and four or five words typed twice on a phone is the step people give up at.

**142. What counts as a backup made.** The app cannot see whether the share sheet saved the file. The date is recorded when the file is handed over, and the page says so. Honest enough to move "Last backup"? See `first-run-lock-backup-26-backups-saved`.

**Answer, 17 December 2026:** Yes, as drawn. The date moves when the phone reports the file was handed on, never when the share sheet is cancelled, and the page keeps saying "Adnotia cannot see where it was kept." Where a phone cannot say whether the sheet was cancelled, the date moves when the file is handed over.

Why: It says exactly what the app knows and no more, and refusing to move the date would have the fortnightly line telling people who did back up that they had not.

**143. Capture while locked.** Not offered. A thought could be taken down on the lock and held outside the encrypted data until the next unlock: a real convenience and a real hole. Leave it out?

**Answer, 17 December 2026:** Leave it out.

Why: A thought held outside the encrypted record is readable by whoever holds the phone, which breaks what the passcode promises.

**144. Deleting tasks and routines alone.** "Your data" lists the Library tools that hold something. Is "Delete everything" enough for tasks and routines, or do they want a row? See `first-run-lock-backup-36-your-data`.

**Answer, 17 December 2026:** No row. Tasks and routines are deleted one at a time where they live, and "Delete everything" covers the rest. "Your data" keeps its list for the Library tools only.

Why: A row that wipes every task in one tap is a bigger slip than any it saves.

**145. Delete everything with a passcode set.** Asking for the passcode first is proposed. Since "Start again" on the lock deletes without it, the step only guards against a slip. Keep it? See `first-run-lock-backup-47-delete-everything-passcode`.

**Answer, 17 December 2026:** Drop it. "Delete everything" is one sheet with "Save a backup first" and "Delete everything", whether or not a passcode is set.

Why: The step protects against nobody, since "Start again" on the lock deletes without the passcode, and the confirm sheet already guards a slip.

**146. One rule, two wordings.** "Six digits or more." (setting) and "Six or more digits." (changing) are both the first build's and now sit on neighbouring sheets. Make them one? See `first-run-lock-backup-16-passcode-set` and `first-run-lock-backup-19-passcode-change`.

**Answer, 17 December 2026:** Yes, one: "Six digits or more." on both sheets.

Why: Two wordings of one rule one tap apart read as two rules, and the kept form matches "Six digits or more, numbers only."

### Building it

These come from `design/lantern/app/BUILD-PLAN.md`, which compares three routes and decides none. The designs above assume no route.

**147. The route.** After trying `/bench/` from the home screen: wrap the web code, React Native, or native? The plan's own recommendation, and only that, is to try wrapping first and hold the choice as provisional. See `BUILD-PLAN.md` sections 8 and 9.

**Answer, 17 December 2026:** Needs a phone. Provisional: wrap the web code (route 1), until the home-screen copy of `/bench/` has been used on the iPhone. Look at BUILD-PLAN section 9, items 1 to 5 (capture and the keyboard, the drawer, fast lists, a drag on the capsule, first touch). If they feel like an app, route 1 stands; if not, React Native. Answer 148 is a second condition it must pass. The work that is the same on every route starts now.

Why: Route 1 keeps the tests, the prototype, the encryption as tested and the reviewed sheet, and native twice over is too heavy for one owner, but nobody has held it and only the phone can show feel.

**148. Text size on iPhone.** In a wrapped app, text follows the phone's text size only in part. Acceptable? If not, wrapping is out. See `BUILD-PLAN.md` section 6.

**Answer, 17 December 2026:** Needs a phone. Not acceptable as a finished state: the app's text must follow the phone's text size, as the brief says. Provisional: wrapping stays in only if the whole type scale is tied to the phone's setting through Apple's system-font keyword and holds at the largest sizes on a real iPhone; Bold Text not reaching the app is accepted. Set the phone to its largest text size and check that every screen's text grows and nothing is cut.

Why: The brief says "the app's text follows the phone's text size", and the one way a web view can follow it has not been tried.

**Note, 26 December 2026:** the layout is built, so the check on the phone now has something to show. It departs from the specification in five places, listed in `docs/decisions/ADR-062-the-text-follows-the-phone.md`. The largest is that the text stops at about twice its ordinary size, where Apple's largest setting is about three times.

**149. A throwaway trial.** May a branch that is never merged add Capacitor and wrap `/bench/`, so the recommendation can be tested on your phone? It adds dependencies, so it needs your say.

**Answer, 17 December 2026:** Answered for the owner at their request ("Answer for me"): not now. Nothing is installed. A wrapped copy cannot reach an iPhone without a Mac (answer 152), and an Android trial has no phone to run on (answer 54), so the trial would add dependencies and show nothing. It is asked again when a Mac or an Android phone is to hand.

Why: A dependency that cannot yet be tested on a phone buys nothing, and `CLAUDE.md` asks for the fewest.

**150. Plugins.** For printing, the Lock Screen bridge and biometrics: small plugins written in this repository, or community packages?

**Answer, 17 December 2026:** Small plugins written in this repository for printing, the Lock Screen bridge and the key store with biometrics. Capacitor's official plugins may be used for the ordinary needs (haptics, alerts, share, files, keyboard), each read and licence-checked before it is added, and each needing your say as a dependency.

Why: Dependencies are the weak point of the no-request rule, and the app's promise is that every line can be read.

**151. The stored record.** Do the rebuilt parts (medication with its own sleep fields, day logs, Family) stay in today's module slices, or does the document go to schema version 3? An ADR will set out both first.

**Answer, 17 December 2026:** Lean to schema version 3: the rebuilt parts become domains beside tasks and routines, and everything about a child (observations, first and then, the star chart) lives inside that child's profile. The decision record still sets out both ways first, and the migration from 2 keeps keys it does not recognise.

Why: ADR-043 does not keep the module contract, ADR-046 already put the shared domains this way, and nobody has data in any format, so the move is cheap now and dear later.

**152. A Mac.** Is there a Mac to build on, and may the checks run on it? Nothing for iOS can be compiled where this work was done.

**Answer, 17 December 2026:** Answered for the owner at their request ("Answer for me"): work as though there is no Mac. Do the route-neutral work on Linux now, and leave the iOS shell and the Lock Screen activity until a Mac, or a hosted Mac build, exists. If you do have one, say so and this changes; the checks may then run on it.

Why: Nothing for iOS compiles off a Mac on any route, and everything before the fork needs none.

**153. Android before choosing (question 54).** Will you try the prototype on an Android phone before choosing a route? It needs a manifest of its own first.

**Answer, 17 December 2026:** Yes, Android is tried before the route is final. `/bench/` gets a manifest of its own so it installs full screen from Chrome, and the same five things are looked at as on the iPhone, plus the back gesture against the drawer. Whether a phone is to hand is your fact, carried by question 54.

Why: The brief is for iOS and Android, and the home-screen copy is the fair test, which Android cannot give today because the build removes the manifest.

**154. Android without the internet permission.** Android can enforce "the app makes no request" by leaving that permission out. If Google's purchase library turns out to need it, which gives way: the permission, or paid extensions on Android?

**Answer, 17 December 2026:** The permission wins. Android ships without the internet permission, and if Google's purchase library needs it, there are no paid extensions on Android until that changes.

Why: ADR-043 says the rule is enforced rather than promised, and everything in the original scope stays free, so nothing a person needs is lost.

**155. Reminders on Android.** If exact-time reminders need a permission the store may refuse, is "about that time" acceptable?

**Answer, 17 December 2026:** Yes, as the fallback, and said plainly. The app asks the person for exact timing at the moment they set their first timed reminder; if that is refused or unavailable, the reminder is described as coming at about that time and the app never promises the minute. How late "about" is must be measured on a real Android phone before the words are fixed.

Why: An honest "about that time" is better than a promise the phone breaks.

**156. The sheet off the web route.** If you choose React Native or native, may the clinician's sheet still be drawn by a web view inside the app, so its reviewed words and figures are not produced by new code?

**Answer, 17 December 2026:** Yes. On any route the clinician's sheet is drawn and printed from the existing report HTML in a web view that loads only the app's own files.

Why: Writing the sheet again means a clinician's words and figures come from new code that must be reviewed again.

## Wording to approve

Added 16 December 2026. These are yours alone to settle: what is printed for a clinician and what is shown to a child. The boards wrote no new word for either. Every word on the clinician's sheets and on the child's surface is the first build's, taken from `src/kernel/reports/`, `src/modules/child-tools/strings.ts`, `src/kernel/family/childSurface.ts`, `src/kernel/ui/timer.ts` and the gate in `src/kernel/ui/family.ts`. What follows is everything the boards propose that would still change what a clinician is handed or what a child sees. Each is marked on its board as proposed, for the owner.

### Printed for a clinician

**157. The legend sentence that goes with the rolling average.** Direction 2 of 90 removes the dashed line and the one sentence in the dose chart's legend that tells a clinician how to read it. No word is added. Approve the removal, or keep both. See `report-11-sheet-dose-without-average` and `report-paper-a4-without-average-2`.

**Answer, 17 December 2026:** Approve the removal: the dashed line and its one legend sentence go, and nothing else on the sheet changes. Putting it back would need the qualified reviewer; taking it out does not. The same answer as 90.

Why: Removal is the side further from the medical-device line, adds no word, and leaves every mark a number the person entered.

**158. Four changes to how the sheet is laid out on paper.** Cover across the day is held to 82 mm tall; legends and headings are kept with what they describe; the focus dots print in grey; and "What changed in daily life" is kept whole with its heading, so it opens page 3. The words are unchanged and the sheet is still four pages. Approve? See `report-paper-a4-without-average-1` to `-4` and `report-paper-letter-without-average-1` to `-4`.

**Answer, 17 December 2026:** Approved, all four. No word changes and the sheet stays four pages.

Why: Each mends a fault on paper (an empty page one, a stranded legend, terracotta dots that should go to grey, a table split from its heading), and the words are the first build's.

**159. The typeface on paper.** The sheet's body is drawn in Instrument Sans, on the phone and on paper. The first build prints in the system's sans. Which? See `report-paper-a4-with-average-1`.

**Answer, 17 December 2026:** The system's sans, as the first build prints it, on paper and for the sheet shown on the phone. The serif headings stay. The fridge schedule is not a clinician's page and may keep Lantern's face.

Why: The paper is the one object in the app that is not Lantern's, and a clinician's document should not change face or carry a bundled font for a look still on trial.

**160. The mark in colour.** The letterhead mark prints in colour, as the first build's `print.css` has it, while `docs/07-design-system.md` says all colour goes to greys. Which is right, and should the document be corrected? See `report-paper-a4-with-average-1`.

**Answer, 17 December 2026:** `print.css` is right: the mark prints in its own colours, because it carries no information and survives a grey printer. The document is corrected to name the one exception.

Why: "All colour goes to greys" is about marks that carry meaning, and the mark carries none.

**161. No year, no name, no page numbers.** The sheet carries none of them. Should any be added? A name is data the app does not hold. See `report-paper-a4-with-average-1` and `report-12-sheet-end`.

**Answer, 17 December 2026:** Add the year to the range and to the Generated line, and add page numbers ("Page 2 of 4") at the foot where the print route can make them. No name: the app holds none, and the person can write theirs on the page.

Why: A sheet filed in a record needs a year and loose pages need an order, while a name would be new data the app has no reason to keep.

**162. The note on a partial record.** The first build's sheet prints a note that counts the days with no entry. Does it stand beside Lantern's rule against counts of misses? The words are the first build's and were not changed. See `report-19-patchy`.

**Answer, 17 December 2026:** It stands, verbatim. It is the record saying how complete it is, on the sheet only, and the person reads it before the clinician does.

Why: Scope requires the sheet to state days logged out of how many; Lantern's rule against counting misses is about the app's screens and tasks, not record quality on a document a prescriber weighs.

**163. The Sleep section.** As 81 says, the section prints two lines and no table until the log's own sleep fields are designed through. It is listed here because a clinician reads it.

**Answer, 17 December 2026:** The sheet keeps its Sleep section and prints only what the log's own three fields give: lights out, awake and hours, as two lines, with the grey band on Cover across the day. No table, since the log does not ask the questions a table would need. The same answer as 81.

Why: An empty table would print questions nobody was asked, and the words are the engine's own.

**164. The observations sheet: P1 or P2.** P1 is the first build's sheet, verbatim. P2, recommended, takes four lines out and adds nothing: "6 of 27 days logged (22%)" in the range line; "Note: 21 days in this range have no entry, so the figures below rest on a partial record."; "These entries pre-date this version of the log, so their timing was not recorded." with the "About this record" heading it stood under; and "Kept in Adnotia, a self-managed daily log on the patient's phone, unverified. Ratings are self-reported and recalled at the end of each day. This section is shown to the patient too." The first two count days on which a parent wrote nothing about a child, the third is not true of observations, and the fourth is the adult report's legend. If you choose P1, the page in the app shows the count as well. See `family-p1-observations-as-printed` beside `family-p2-observations-recommended`, and `family-13-observations-sheet`.

**Answer, 17 December 2026:** P2. The four lines come out and nothing is added; the page in the app shows no count of days. `04-family-space.md` says the log prints "the same record-quality footer the adult report uses", so that sentence is amended by a decision record before the sheet is built.

Why: Two of the lines count days on which a parent wrote nothing about a child, one is untrue of observations, and one describes ratings and a patient that are not there.

**165. Lines on the observations sheet left as they are.** Mending each would be new wording, so none was touched: "Generated Tuesday, November 24 from a self-kept daily log."; "6 entries across 4 weeks, from at home, at school, out and about and with family or friends.", which reads "from at home"; "Written by a parent at the time or shortly after.", printed whatever the dates say; dates in the device's locale ("Wednesday, October 28"); and the child's nickname, which is nowhere on the sheet. Should any change, and to what? See `family-p2-observations-recommended`.

**Answer, 17 December 2026:** Three small cuts, adding no word: "from a self-kept log." without "daily"; "6 entries across 4 weeks: at home, at school, out and about and with family or friends." without "from"; and "Written by a parent at the time or shortly after." is removed. Dates stay in the device's form and gain the year, as in 161. The nickname stays off the sheet; a parent writes the child's real name by hand.

Why: The first build's words are kept unless untrue, an entry can be dated a month back so the third line can be untrue, and a clinic needs a real name, which the app does not hold.

### Shown to a child

**166. The child's nickname in the back pill.** On the child's surface the back pill reads the child's own nickname, on every tool's screen and on the gate. The word is the parent's, not the app's; showing it there is new. Allowed? See `family-27-child-timer` and `family-35-gate`.

**Answer, 17 December 2026:** Allowed.

Why: The nickname is the parent's word, the child already sees it as the title of the four rows, and without it a child who taps "Give it back" is left at a locked door with no way back.

**167. The time left on the Timer row.** While the child's timer runs, the Timer row of the four shows a bar and the time left ("3:48"). Allowed? See `family-25-child-home-running`.

**Answer, 17 December 2026:** Allowed. Under Reduce Motion the bar changes in steps, as on the timer itself.

Why: It is the same time the timer's own face shows, for a timer the child started, with no word and no sound, and it tells the child which row is running.

**168. A dot beside each step.** "What is happening" shows a dot on a rail beside each step. No number, no minutes and no time of day are shown, though the app holds them. Allowed? And should a child see any of those three? Each would be new on the child's surface. See `family-30-child-schedule`.

**Answer, 17 December 2026:** The dots are allowed. A child sees no step numbers, no minutes and no time of day.

Why: The dots only hold the list together, while numbers, minutes and clock times turn a child's list into a count or a deadline, and the first build showed none of them.

Note, 26 December 2026: that last part was wrong. The first build shows the time of a step that has one. The answer stands, and the owner approved the screens without it (ADR-063).

**169. The printed schedule.** A page for the fridge or the bedroom door, carrying the nickname, the routines' names and the steps, all the parent's words and none of the app's. Is it kept? If so, exclusion 7 in `04-family-space.md` and the print rule in `07-design-system.md` need an ADR, since both predate the brief. Should a printed step carry a ring to tick by hand? Drawn without. See `family-17-schedule-print` and `family-p3-schedule`.

**Answer, 17 December 2026:** Kept, as drawn: the nickname, the routines' names and the steps, in the parent's words, with no ring to tick. A family that wants ticks can draw them. A decision record amends exclusion 7 in `04-family-space.md` and the print rule in `07-design-system.md` before it is built.

Why: The brief says a printed schedule is a first-class output, and a printed ring is a tick that prejudges question 120.

**170. The first build's words, on a phone.** Everything else a child reads is the first build's, unchanged: the four names "Timer", "What is happening", "First and then" and "Your stars", the timer's words, and "Give it back". Confirm they carry over as they are. See `family-24-child-home`, `family-27-child-timer`, `family-32-child-first-then` and `family-34-child-stars`.

**Answer, 17 December 2026:** Confirmed. "Timer", "What is happening", "First and then", "Your stars", the timer's words ("How long?", "Time is up."), the empty lines and "Give it back" carry over exactly as they are.

Why: They are the first build's reviewed words for a child, concrete and present-tense, and nothing on the boards shows them to be untrue.

## Known, and left for later

Not questions, but rough edges you may meet. Each needs more work than this round allowed.

- On a short screen, a capsule riding a sheet does not ride where it would stand over the header row, a page's title, the Tasks switcher or a place's helper line. On an iPhone SE that is the when sheet, and capture opened from Tasks, Routines, Settings or About; it may be the note, rename and other capture sheets once the keyboard is up, which only the phone can show. What is running is then not shown above the sheet (question 58). From the Library and Me on an SE it still rides, over the first rows, as it stands over rows at every size (question 59).
- At 320 by 568 points (Display Zoom on a small phone) every screen holds, by rules SPEC does not draw (questions 60 to 62). Long titles are still cut with an ellipsis in the capsule, the handle, Focus's top line, note and foot, and a task page's current step. A step of three lines or more makes Today's block scroll, with nothing to show there is more.
- On the running task's own page, the note fades out above "Focus" on the dock line, as rows do above the capsule on a place. On a short screen a line of the note can rest in that fade, dimmed, until the page is scrolled.
- A page zoomed to 150% in Safari (about 260 points wide) is usable and still crowds: the Tasks switcher's parts are narrower than 44 points, "Rest of today" wraps onto the grabber, and timed rows are cut short. SPEC's answer is the larger-text layout, which is left out of this round.
- With two tabs of the prototype open, a tab that would save over the other's change stops saving instead, and shows one screen: "This prototype was changed in another tab", "This tab has stopped saving, so that it does not write over that change. What was done in this tab since it last saved is not kept.", and a button, "Open the newer copy". It shows only when both tabs changed something a person did (question 56): a tab that only went from page to page neither stops another nor is stopped, opening a second tab in the background saves nothing, and a slot passing or the day turning in both stops neither. Change the words if they are not right. The copy on the home screen keeps its own data, so it never sees this.
- When a tab opens another tab's newer copy, it keeps its own place, scroll and drawer, but the screen is built again: an open sheet closes and an Undo that was showing goes. If that happens while capture is being typed into, the words typed so far are kept as the draft and the sheet closes under the person.
- After a sheet closes, the white focus ring shows only for a person using keys. Someone who taps and then presses Return on a hardware keyboard sees no ring until their next Tab, because typing counts as neither keys nor touch: a phone's on-screen keyboard sends the same key.
