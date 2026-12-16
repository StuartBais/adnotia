# Questions for the owner

This is every question the prototype at `/bench/` leaves for you, in one place and in plain words. Each one says what the prototype does now and where to see it, so you can try it before you answer. The days the questions need are set up from Me › About this prototype, under "Prototype". "Load the example day" puts the board's day around the current time, with "Write the school email" running at step 2 of 3 and "Call the dentist" next, and the other buttons load the other days the board draws. Nothing here holds the build up: it went ahead on the defaults listed near the end, and each can be changed. Answer by number, in a word where a word will do. The one the rest hang on is 43: whether to confirm ADR-047, the direction itself. Questions 56 to 64 were added on 16 December 2026, after a round of fixes. Each sits in its own group below and keeps the number it was given, so the numbers no longer run in order through the groups. Questions 65 to 170 were added the same day, when the rest of the app was drawn in Lantern (`design/lantern/app/`, ADR-048). They are about drawings, not the prototype, and sit in two groups of their own: "The whole app" and "Wording to approve".

## Behaviour

**1. The rest of today moving by itself after Undo.**

- **Now:** when nothing is running, Today shows the rest of the day half open. A quick tap that can be undone (Done, Set aside, or Save from capture) folds it down to its one Next line, to show Undo there for six seconds. When the six seconds end, it rises again with nobody touching it. SPEC 10 says motion never runs on its own. Over the open drawer, Save's Undo sits on the Hide band at its foot instead, and the drawer stays open.
- **See it:** "Load: not started yet", then capture, type anything and Save. Or "Load the example day", then Pause, then Set aside.
- **Question:** is the rise acceptable? If not, where should Undo go on Today when nothing runs? And over the open drawer, keep Undo on the Hide band, or fold the drawer for six seconds and raise it again?

**2. A second tap that comes too soon.**

- **Now:** a second quick tap acts on whatever is under the finger by then. From step 2 of 3, two quick taps on Step done mark both steps done and finish the task, and Undo takes back only the second. Two quick taps on Pause pause and then resume. A tap where the Undo pill was, just after it goes, opens the rest of today. With motion on, Step done and Pause also take a tap in the moment after Start, before they have faded in.
- **See it:** "Load the example day", then tap Step done twice, quickly.
- **Question:** should Step done, Done, Pause and Resume ignore a repeat tap for about a second after they act, and the Next line ignore a tap for a moment after Undo leaves it? Should Step done and Pause ignore taps until they can be seen?

**3. A tap on the drawer while it is still moving.**

- **Now:** a tap on the rest of today while it springs into place stops it there and acts, so a tap on a row opens that row. An iPhone list that is tapped while moving just stops.
- **See it:** pull the handle up, let go, and tap a row before it settles.
- **Question:** keep this, or have that tap only stop the drawer?

**4. The day turning at 04:00 with the app open.**

- **Now:** the day runs from 04:00 to 04:00. If a clock is running at 04:00 while the app is open, it keeps running into the new day, and the task moves to Anytime today (not the inbox). At the same moment an open rest of today folds by itself, and with motion on the capsule springs back into the lantern with nobody touching the phone. A paused Focus fades away. Coming back after 04:00 from time away is different: the clock closes within its own day.
- **See it:** only near 04:00. "Load the example day" after 03:50, open the rest of today, and keep the phone in your hand past 04:00.
- **Question:** is a clock that keeps running right, and is Anytime today the right list for it? Should the screen stay as it is until your next touch, or at least change without moving?

**5. Done on the last step in Focus.**

- **Now:** Focus closes at once, and Undo appears on Today's Next line.
- **See it:** "Load the example day", tap the step to open Focus, then Step done, then Done.
- **Question:** keep that, or stay in Focus for six seconds with Undo at its foot, as SPEC 5.4's wording suggests?

**6. The screen staying awake while Focus is paused.**

- **Now:** the screen stays on whenever Focus is open, paused or not.
- **See it:** open Focus, Pause, and wait past the phone's auto-lock time.
- **Question:** keep it on while paused, or only while the clock runs?

**7. Where Focus's way out returns to.**

- **Now:** "⌄ Today" from a Focus opened from the open drawer's capsule returns to Today with the drawer folded, not open. And Me opened from Focus takes Focus away: going back from Me lands on the tab underneath, with the capsule one tap away, not on Focus.
- **See it:** open the rest of today, tap its capsule, then "⌄ Today". Or open Focus, tap Me, then swipe back.
- **Question:** should "⌄ Today" return to the open drawer? Should back from Me return to Focus?

**8. Coming back to an open drawer after 15 minutes or more.**

- **Now:** a drawer left open comes back open over Today, so the screen opens on the rest of today rather than the lantern, although the rule says "open on Today".
- **See it:** open the rest of today, lock the phone for 20 minutes, and come back.
- **Question:** should the drawer fold on that return, or keep its place for the day, as built?

**9. Capture.**

- **Now:** Save on an empty field does nothing and says nothing; Save looks the same either way. When the keyboard is put away with Done above the keys, the sheet stays where the keyboard was, with stone below it, rather than dropping to the foot.
- **See it:** capture, then Save with nothing typed. Then type, and tap Done above the keys.
- **Question:** should Save look disabled until something is typed? Is the sheet staying up right?

**10. Adding a step to the running task.**

- **Now:** the running task's own page (board page 8) shows its steps and its note, and, as drawn, no "+ Add a step". So a running task with no steps cannot gain one there.
- **See it:** Tasks › Inbox › Fix the bike light › Start this instead. Its page turns charcoal, with no "+ Add a step".
- **Question:** should that page offer "+ Add a step" under the note?

**11. Delete has no Undo.**

- **Now:** SPEC 9.8 gives Delete no six seconds of Undo, so its confirm says "There is no Undo for this."
- **See it:** Tasks › any task › ⋯ › Delete.
- **Question:** should Delete get an Undo like the other quick taps?

**12. Booking a time late at night.**

- **Now:** between 00:00 and 04:00 it is still yesterday's day, so "Today at a time" books a time on yesterday's date, which has already passed. After about 23:25 no :00 or :30 is left, so it picks one that has passed. Either way the task moves quietly to Anytime today at the next minute.
- **See it:** only late at night. Tasks › a task › When › Today at a time.
- **Question:** after midnight, should it book the next calendar date, refuse, or offer no time? After 23:25, should it pick the next 5 minutes, or offer no time?

**13. "Pick a day" waits for a day.**

- **Now:** SPEC 12 says each choice in the when sheet takes effect at once, but "Pick a day" opens an empty day field and leaves the task as it was until a day is set. That keeps to SPEC 13: nothing the app times by itself.
- **See it:** Tasks › Inbox › any item › When › Pick a day, then close without picking.
- **Question:** is waiting for the day right?

**14. Pulling the open drawer down.**

- **Now:** it can be pulled down from its grabber, its header row ("Rest of today" beside Me) and the Hide band at its foot. A 120 point flick on the Hide band carries it to half on Today with nothing running.
- **See it:** "Load: not started yet", open the rest of today, and pull from each place.
- **Question:** are the header row and the Hide band natural places to pull from?

**56. Two tabs that both changed something.**

- **Now:** with the prototype open in two tabs or windows, a tab that only went from page to page neither stops another nor is stopped, and coming back to a tab opens the other's change quietly, at this tab's own place. Words being typed in capture or in "Add a step" go with it. Nothing is merged, though: when both have changed something a person did, the second to save stops, shows the "changed in another tab" screen, and loses what was done in it since its last save. A note or a new name being typed counts as such a change.
- **See it:** it is hard to reach on a phone, where switching tabs opens the newer copy first. On a computer, with two windows side by side: tick a task in one, and tick another in the second within half a second.
- **Question:** is stopping the second tab acceptable for the prototype? For the phone app, should two copies be merged record by record, as restoring a backup does?

**57. A stored copy that is damaged.**

- **Now:** when the prototype opens what it kept, it reads every task, session, routine, step and run. A field it cannot read is repaired or left out, and a record with no id or no title is dropped. It says nothing, and the dropped records are gone from storage at the next save. Where a whole part is the wrong shape (tasks, routines or a routine's runs that are not a list), it changes nothing and shows "This prototype could not read what it saved", with "Start again".
- **See it:** only by editing what the browser keeps under `adnotia-bench`, in a computer's developer tools.
- **Question:** should the prototype say anything when it has dropped a record? SPEC gives no words for it, so none were added. And for runs that are not a list, is the plain screen right, or should it open with no runs?

## Words

**15. The crisis page.**

- **Now:** its lines and dates match the app's own page. Its order is: the emergency number, the note under it, then "Adnotia cannot help in a crisis". The app's page says that first. The prototype leaves out the app's paragraph "Somewhere else, or none of these fit", with its link to findahelpline.com, so someone outside the five regions has only the emergency number. The Next line at its foot still counts down ("Next · in 25 min"), though SPEC 12 says the page shows no timer of any kind.
- **See it:** "Load the example day", then Me › If things are bad right now.
- **Question:** should the page carry the "Somewhere else" paragraph and its link, in the app's order? (The link takes the person to another site; the prototype still fetches nothing.) Does the countdown on the Next line count as a timer there?

**16. "Timer stopped" and the capsule.**

- **Now:** with Settings › "A session the app closed reads" set to Timer stopped, Today says "Timer stopped", but the capsule says "Paused", because the longer words do not fit it.
- **See it:** set Timer stopped, then "Load: a clock left running", then open Tasks.
- **Question:** is "Paused" in the capsule acceptable, or should the capsule say something else?

**17. Paused Focus cutting the task's name.**

- **Now:** on a 390 point phone, paused Focus's top line reads "Focus · Paused · Write the schoo… · step 2 of 3".
- **See it:** "Load the example day", open Focus, then Pause.
- **Question:** is the cut acceptable, or should "Paused" take Focus's place on that line, as it takes Now's place on paused Today, so the name fits whole?

**18. Saving to today's list.**

- **Now:** after Save with Today chosen, the Next line says "Saved to today's list", and Undo reads "Undo: remove … from today's list". SPEC 5.5 does not draw this.
- **See it:** capture, choose Today, type anything, Save.
- **Question:** are those the right words?

**19. Medication and Family named under "Left out".**

- **Now:** About says "Medication and Family are not in the prototype." SPEC 12 says those words appear nowhere for someone who has not turned them on.
- **See it:** Me › About this prototype › Left out.
- **Question:** keep the line on the prototype's own About page, or drop the names?

**20. Routines while running one is left out.**

- **Now:** Routines' helper line is SPEC's "Open a routine to start it.", though this round cannot start one. A routine's page says "Running a routine is not in this prototype." and then "In the app, a routine starts from its own page", which reads oddly on that very page.
- **See it:** Routines › Leaving the house.
- **Question:** keep SPEC's helper line or change it for now? On the page, say something like "In the app, this page has a Start", or carry only "Running a routine is not in this prototype."?

**21. The Library's second lines.**

- **Now:** each of the five Library rows has a proposed second line under its name.
- **See it:** the Library tab.
- **Question:** keep the lines, or show names alone until there is something behind them?

**22. Words SPEC does not give.**

- **Now:** some states the board does not draw are worded by the build: the running task's page repeats some words, Focus's top line for a task with no steps, and how hours are said aloud against how they are drawn. Separately, an unopened task's page does not show its note, because the board's page 3a has none; the note is reached from ⋯.
- **See it:** Tasks › Inbox › Ask about the boiler quote, which has a note.
- **Question:** do you want to word these, or leave them to the build? Should an unopened task's page show its note?

**58. Nothing says what is running above a sheet the capsule cannot ride.**

- **Now:** on a short screen a tall sheet leaves the capsule no room above it (see 59), so it does not ride, and nothing above the sheet says what is running. At 320 by 568 points the same is true of capture opened from Today or Focus, where the lantern does not fit above the sheet either.
- **See it:** on an iPhone SE: "Load the example day", then Tasks › any task › When.
- **Question:** should something else say what is running there, such as a line in the sheet's header, and in what words? Or is nothing right on a short screen?

## The look, and how things move

**23. Safari's own text size.**

- **Now:** at 150% of Safari's page zoom (the "aA" menu) Today holds: Step done sets its two words on two lines, Pause is a circle, and the end time goes under the minutes. Other screens crowd there, as "Known, and left for later" lists. At 200% it breaks. Step done has no width and cannot be tapped, the date wraps under "Now", "Focus ›" is drawn over "step 2 of 3", and the step shows only its top edge until the block is scrolled. The Tasks switcher's Done and capture's Save run off the right edge. The plan leaves larger-text layouts out of this round, but this is Safari's own control, not the phone's text size, and the prototype does not block it.
- **See it:** in a Safari tab, "aA", then 150% and 200%.
- **Question:** should the prototype stay usable at 200% too, at least Step done, Pause and the step on Today? Or should About say that Safari's page zoom past 150% is not in this round?

**24. Today on smaller phones.**

- **Now:** on screens shorter than 740 points, Today with nothing running opens with the rest of today folded to its one line, not half open with Later today and Anytime today. At 390 × 844 and 430 × 932 it opens half. An iPhone SE is below 740, and so is a 6.1-inch phone in a Safari tab with its toolbars showing.
- **See it:** on an iPhone SE, or in a Safari tab: "Load: not started yet".
- **Question:** should an SE open Today on the half drawer, as SPEC 9.8 says, or folded, as built?

**25. The phone turned sideways.**

- **Now:** the app is a 430 point column in the middle, and Today's step is cut off above the top of the screen. A web page on an iPhone cannot hold the screen upright, in Safari or from the home screen.
- **See it:** turn the phone sideways with rotation lock off.
- **Question:** leave it as built; show a plain line such as "Turn the phone upright" when it is sideways; or design a sideways layout? Whatever the answer, it counts in deciding how the app is built.

**26. Counting the five choices on the prototype's own pages.**

- **Now:** Settings is one list of four rows, each a setting with its own switch. SPEC 3 counts a list once however many rows it has, so Settings offers three choices while something runs or is paused (the list, the capsule and capture) and two when nothing does. About offers four, and the crisis page two: capture, and its dial links counted as one list. SPEC 12 names what Settings holds and draws no page for it, so this reading is the build's own. Nothing on the page moved or was reworded for it.
- **See it:** "Load the example day", then Me › Settings.
- **Question:** is a list of switches fairly counted once, as a list of tasks is? If each switch counts by itself, Settings offers six while something runs, and one way to bring it to five is to leave the capsule off pages under Me, as on the crisis page.

**27. Focus with a long step.**

- **Now:** a long step at Focus's large size can push the bar, the minutes and +5 min below the bottom of the screen, with nothing to show there is more.
- **See it:** add a long step to a task, start it, and open Focus.
- **Question:** should the step get smaller, should the clock stay pinned, or is scrolling acceptable?

**28. A half-drawer row whose name wraps.**

- **Now:** built at 66 points. SPEC 5.7 and 9.7 say such a row "grows to 62", but SPEC's own rule of 11 above and below gives 66 for two lines.
- **See it:** "Load: not started yet", then capture "Ask the school about the trip forms for Friday" with Today chosen. After the six seconds it is the last row of the half drawer.
- **Question:** which number is right?

**29. Half and open showing different lists.**

- **Now:** moving between the half drawer and the open one changes what it lists: the header grows and the lit item joins the list. The change is a short cross-fade as it comes to rest.
- **See it:** "Load: not started yet", then pull the handle from half to open.
- **Question:** is the cross-fade acceptable, or should the change be drawn moving?

**30. The motion path.** (Seen only with motion on: the phone's Reduce Motion off, and Settings › Motion at As the phone.)
- **A tap's spring.** A tap moves the drawer on the same spring as a finger, which takes about half a second to settle. Is that right for a tap, or should it be quicker?
- **The lantern into the capsule.** As the rest of today opens over Today, the lantern folds into the capsule as a charcoal card travelling over the rising drawer. Keep it, or let the lantern fade under the drawer while the capsule grows in place?
- **The light around the step.** Leaving Today by a tab, the light goes at once under the shrinking canvas, and it jumps on Start and when capture raises the lantern. Acceptable, or should it fade or move?
- **Tabs and pages.** Tab switches fade, and pushed pages slide; a page pushed from Today slides while the lantern folds into the capsule. Should tab switches slide too?
- **Step done on Today.** The finished step rises and fades in ash. Is that the right place for it to go, given that Today has no done line as Focus does?
- **See it:** "Load the example day", with motion on, and try each.

**59. Where the riding capsule may stand.**

- **Now:** with a sheet open over a place or a page, the capsule rides the sheet's top edge. It does not ride where it would stand over the header row, a page's title, the Tasks switcher or a place's helper line. It does ride over the rows of a list: at 390 × 844, capture from Tasks, Routines, the Library or Settings puts it over a row. Under a task's when sheet it stands over the page's sentence and the foot of "Start this instead". The page under a sheet cannot be used while the sheet is open, and the board does not draw these states.
- **See it:** "Load the example day", then Tasks › Capture. Then Tasks › Inbox › Fix the bike light › When.
- **Question:** is standing over rows and a page's words acceptable, or should the capsule ride only where it covers nothing? The second would stop it riding on most places.

**60. Pause as a circle on a narrow screen.**

- **Now:** under 360 points wide, Pause and Resume are a glyph in a 64 point circle, so that Step done keeps its words. SPEC 11 draws this for Pause at large text only; Resume's circle is the build's own. A screen reader still hears "Pause" and "Resume".
- **See it:** with Display Zoom on a small phone (320 points wide): "Load the example day".
- **Question:** is that right for a narrow screen?

**61. Today and Focus on a very short screen.**

- **Now:** under 600 points high, Today drops its note line and closes its gaps, and Focus sets the step at Today's size (40 on 46) rather than its own 44 on 50. Neither is drawn in SPEC; both are proposals, as the one-line handle is.
- **See it:** at 320 by 568 points: "Load the example day", then open Focus.
- **Question:** keep both?

**62. Narrower letters on a narrow screen.**

- **Now:** under 360 points wide, a timed row's title, a title beside its Now tag and the Library's second lines are set at width 95, as the capsule's task name is, so they stay whole. SPEC 8 says only two words use the width axis at regular sizes.
- **See it:** at 320 points wide: the rest of today, and the Library.
- **Question:** is this use of the width axis acceptable, or should those lines be cut with an ellipsis?

**63. The one-line handle beside Undo.**

- **Now:** after a quick tap that can be undone, the handle's line says what happened and what is kept, and ends with an ellipsis before the Undo pill. On a short screen, where the handle is one line, both parts are cut short, as in "Started Ask the school… Write th…".
- **See it:** on an iPhone SE: "Load the example day", then Tasks › a task with a long name › Start this instead.
- **Question:** should the one-line handle drop its second part while Undo shows?

## Phone checks

These need the iPhone. Each says what to look for, and what it means if it goes wrong. About this prototype lists the same tries in shorter words.

**31. Back by the edge swipe.** In a Safari tab: Tasks › a task, then swipe in from the left edge. Watch whether the page slides in twice (Safari's slide, then the app's). Repeat from the open drawer and from Focus. Then close a page with its back pill and swipe in from the right edge. Then reload and try back again. From the home screen: see whether the edge swipe does anything at all. If it does not, About's tries should say "in a Safari tab" where they mention it.

**32. VoiceOver.** Across Today, Focus, capture and the rest of today: does VoiceOver follow each tap to the right place, does it say what changed while it moves, and do done rows, the bar and the tabs read sensibly? Without VoiceOver, a page's title takes focus when the page opens: does Safari draw a ring round it? It should not.

**33. Reduce Transparency.** Settings › Accessibility › Display & Text Size › Reduce Transparency on. With a task running, open Tasks and scroll the list under the capsule. The band under the dock line should turn solid charcoal, or solid white on white places. If it stays a soft fade, note it: it would go under "Left out" in About, or become a switch in Settings.

**34. Dragging with the keyboard up.** Open capture so the keyboard is up. Drag slowly up and down on the line under the field, between Inbox/Today and Save, and on the lantern above the sheet. Watch whether the whole page slides. Do the same in a task's note sheet.

**35. Double tap on text.** Double-tap "Later today" in the open drawer, and a paragraph in About. The page must not zoom.

**36. The capsule's width.** "Load the example day", then open Tasks so the capsule shows. Its second line must show "Write the school email" with no "…". Then pause it: "Paused" must sit inside its space, clear of the words beside it.

**37. The when sheet's time and day fields.** Tasks › a task › When › Today at a time. The field should look like the white fields elsewhere. Tap it, and use Reset or Clear if the picker offers one: the field should come back to the booked time rather than go blank, since the time stays booked. Then the same for Pick a day, once a day is set. Also note whether the picker shows a 12-hour clock ("10:30 AM"): it follows the phone's own setting, while the rest of the prototype uses 24 hours. Should the sheet draw its own 24-hour picker instead?

**38. Japanese or Chinese input.** Add the Japanese (Romaji) keyboard. In capture, type "nihon", choose a conversion, and press return to confirm it. The item must not be saved until a second return. Try "Add a step" the same way.

**39. The status bar over white places.** From the home screen, set Places to White in Settings and look at the clock and battery on Tasks. If they stay white on white, white places cannot meet SPEC 2 in a home-screen web app, which counts in deciding how the app is built.

**40. The drawer under the thumb.** How the pull feels: the few points before it moves, the spring, and the give past each end. Whether a flick lands where you meant, and whether stopping before you lift lets go where you stopped. Whether Safari ever takes a pull on the handle as its own gesture, and whether a tap ever fires after a pull ends over the handle.

**41. Smoothness.** On the motion path, on the oldest iPhone to hand: watch for stutter as the drawer is pulled (the lantern folding into the capsule frame by frame) and as the folded handle comes back. Two faint things the tests could not judge: capture opened over Focus dissolves its step for a moment, and "After this" fades briefly as the bar passes it.

**42. The font.** Today should be set in Instrument Sans, in a Safari tab and from the home screen, not in the phone's own face.

**64. The focus ring with a keyboard.** With a Bluetooth keyboard paired: Tab to capture, press Return, type a few words and press Return to save. A white ring should show where focus lands, on the lit block. Then do the same by finger, with the on-screen keyboard: no ring should show. The same holds for a task's sheets closed with Escape. This was seen in Chromium only.

## Answered by default for this round

The build took these answers so it would not wait. Each stands until you change it. The first is the direction itself; the rest are plan section 21's questions, and the plan's "Defaults taken for the owner's questions".

**43. The direction.** The whole prototype is Lantern with the Now capsule, as ADR-047 proposes and `board.html` draws it. ADR-047 is still proposed: it waits on you. Confirm ADR-047, Lantern with the Now capsule, as the board draws it? If something should change first, say what.

**44. The font.** Instrument Sans is bundled as a trial, with its licence beside it. ADR-047 still calls the typeface proposed. Keep it?

**45. First open.** With nothing kept, the prototype loads the example day around the current time. "Start empty" is in About. Or should it open on "Nothing planned for today"?

**46. Charcoal or white places.** Settings › Places switches Tasks, Routines, Library and Me between the two. Today and Focus stay charcoal. Which do you want? ADR-047 leaves this to you.

**47. Coming back the same day.** Under 15 minutes away, the prototype returns exactly where you were; after that, it opens on Today. See it: open a task's page, lock the phone for 5 minutes and come back, then again for 20.

**48. A clock left running.** It closes at the end of its estimate, or with no estimate at the last moment the app was open, once the app has been in the background 15 minutes. Today then reads "Paused", or "Timer stopped" if Settings says so. See it: "Load: a clock left running".

**49. +5 min with no estimate.** It sets the estimate to the whole minutes worked so far plus 5. See it: start a task with no estimate, such as Fix the bike light, open Focus, then +5 min.

**50. The clock.** 24-hour, as the board draws it ("10:30", "ends 10:23").

**51. A booked item's two lengths.** The when sheet's "How long" sets both the slot's length and the estimate, kept equal.

**52. The pieces SPEC does not draw.** Built as proposed: Tasks › Coming up grouped by day; Tasks › Done newest first, with a disc to un-tick; an unopened task's steps as plain text, with no Now; a paused task's page as page 8 with the paused bar; a done task's page with "Not done after all"; Me opened on the current tab, which stays current; "⌄" and the tab's name when Focus opens from a pushed page; "in 1 h 20 min" for an hour or more; and "Nothing running · until 10:40" with "Booked now" when a booked slot is under way.

**53. Running routines.** Left out of this round. Do you want them before deciding how the phone apps are built? If so, what should Pause mean for a routine? The proposal is that it freezes the current step's minutes, with Resume and Set aside as for a task.

**54. Android.** Not this round. Will you also try it on an Android phone? It would need a manifest of its own.

**55. The design's own decisions.** SPEC section 14 lists the rest, each with a proposed answer: how long Undo stays, where a booked item goes when its time passes, whether starting a routine stops the running task, and whether the time box belongs to the task or the step. The prototype follows those proposals.

## The whole app

Added 16 December 2026. Lantern now draws the rest of the app: the medication log and sleep, the report for a clinician, the Library and its evidence, Family and the child's surface, and first run, the lock and backups. These are drawings, not the prototype, so each question says which picture to look at instead of what to tap. The pictures are in `design/lantern/app/shots/` and are named below without the folder. `design/lantern/app/index.html` shows them all on one page, grouped by area and direction, with the recommendation beside each choice. ADR-048 records the whole as proposed. Where a question gives a recommendation, it is the drawing agents' and nothing more. The ones the rest hang on are 65, 66, 68, 90 and 147.

### Across every area

**65. Counting choices (question 26, widened).**

- **Drawn:** SPEC 3 counts the things to tap on a screen and allows five. Counted as written, the one-page check-in holds 7 before anything is opened, Before medication holds 7, and a night's entry holds 6. In Family, the one-page observation form holds 8 and the page with a switch holds 6. The crisis page with the parent's lines holds 3 if four headed groups of dial rows are one list, and 6 if they are four.
- **See it:** `medication-sleep-05a-entry`, `medication-sleep-08-baseline`, `medication-sleep-10-sleep-entry`, `family-12-observation-write-b`, `library-24-crisis-family-a`.
- **Question:** do questions answered in place on one page count as one choice? Does a run of rows under several headings count once? Yes keeps the one-page check-in. No means one question at a time for the check-in, Before medication and a night's entry.

**66. Cloud backup.**

- **Drawn:** the request for these boards spoke of cloud backup the person chose. ADR-043, ADR-044 and the brief describe only this: the app asks the phone to leave its data out of the phone's own cloud backup, with no switch, and a backup is an encrypted file the person saves. That is what is drawn.
- **See it:** `first-run-lock-backup-22-backups-none`.
- **Question:** is that right, or is a cloud backup the person chooses a new decision to be written down first? If one exists, does it carry a child's profile, and is the parent told so in Family?

**67. How sure the app may sound about privacy.**

- **Drawn:** the brief says "Everything a person enters stays on their phone". The exclusion from the phone's cloud backup is a request the phone may not honour, and whether the data travels in a phone-to-phone transfer is not verified. So the boards say only what Adnotia does: it keeps one copy on this phone and sends it nowhere, and a backup is how to move. The lock still carries the first build's "Nothing is sent anywhere.", and About still carries "there is nothing in the app that could send it", though the app now has an export through the share sheet, dial links and links out.
- **See it:** `first-run-lock-backup-01-first-run-a`, `first-run-lock-backup-22-backups-none`, `first-run-lock-backup-06-lock-a`, `library-27-about-end`.
- **Question:** is saying only what the app does the line? Or may the app state the outcome once the build has shown it holds on both platforms? Should the two first-build sentences change to match?

**68. The end of a long page.**

- **Drawn:** SPEC 7 ends a long page in a fade behind the capsule. Text resting in that fade measured as low as 1.2:1. The medication, Library and Family boards end a page on a drawn edge instead, 4 pt above the capsule, with solid ground below. A page scrolled by hand can then stop with a line part-way under the edge, cut clean at full strength. The report board and the first-run board still use the fade.
- **See it:** `medication-sleep-05a-entry` and `library-08-entry-a-top` for the edge; `library-34-crisis-lane` for SPEC 7 as written.
- **Question:** may a long page end on a drawn edge? If so, should SPEC 7 take it for every page in the app, and should a page settle between lines?

**69. Me's two doors (question 19).** The boards draw Me with all five of SPEC 12's rows, so "Medication" and "Family" show before either is on. Do the rows exist for everyone, or only once asked for? See `medication-sleep-01-me` and `family-01-me`.

**70. The capsule behind the two doors.** It is drawn on pages under Medication and on the parent's Family pages, as on every place. The alternative for Family is a quiet room with no capsule, as the crisis page is. Should it show under Medication at all, and in Family? See `medication-sleep-03-index`, `family-05-child-page` and `family-07-child-page-no-capsule`.

**71. The capsule and a sheet.** SPEC 9.9 says every sheet raised from a place carries the capsule on its top edge. It then lies over whatever the page holds at that height, and SPEC does not say whether the page dims. Change passcode, Save a backup and Restore rise to y 110 to clear the keyboard, where the capsule would cover the back pill and Me; they are drawn without it. Three ways out: the capsule gives way when a sheet rises above 188 (drawn), these three become pages, or the capsule covers the header row. Which? See `medication-sleep-06-what-you-take` and `first-run-lock-backup-19-passcode-change`.

**72. Pages under Me.** The current tab is drawn as Today; SPEC does not say. And the back pill and the Me pill both read "Me", which Voice Control cannot tell apart. Which tab is current, and should the back pill read something else there? See `library-26-about`.

**73. Names.** "Exercise" or the first build's "Moving"; "Mindfulness" or "Mindfulness practice"; and where "Planning and getting started" and "Preparing for an assessment" live under Lantern's five rows. See `library-01-library` and `first-run-lock-backup-04-first-run-b-2`.

**74. Charcoal or white, for reading (question 46).** The Library is the only long reading in the app. The recommendation is that reading pages follow the places setting and never get a setting of their own. The child's surface and the page before unlocking are drawn always charcoal. Agreed? Nothing in the app may say either ground helps attention. See `library-08-entry-a-top` beside `library-11-entry-white`, and `family-24-child-home`.

**75. The reading role.** Is 17/26 at weight 450, white on charcoal and charcoal on white, accepted as a type role? The alternative on charcoal is ash, which is softer and makes the page read as a footnote. See `library-09-entry-a-middle`.

**76. A row's second line.** SPEC 12 says 15/20 for the Library and SPEC 9.7 says 13/18 for lists. The Library board uses 15/20 wherever the line is words. One size for the app, or the two as they stand? See `library-01-library`.

**77. The capsule at 320 pt and at larger text.** At 320 pt the capsule's step ends in an ellipsis ("Write the ques…"), which SPEC 4 allows for a longer step. At about 135% text the capsule is 88 tall with its step narrowed to stay on one line. Is an ellipsis acceptable at 320, or should the step take two lines? Is one line, narrowed, the rule at larger text? See `report-21-320-daily-record` and `library-30-entry-larger-text`.

**78. The new words a person or a parent reads.** Each specification lists every word it had to invent, with where it sits and what the first build had: `medication-sleep.md` section 14, `report.md` section 10, `library.md` section 12, `family.md` section 16 and `first-run-lock-backup.md` section 15. `library.md` section 12 also lists first-build sentences drawn unchanged that no longer fit, such as "the person who wrote the module" and a line that names the medication log in the open Library. None is settled. Approve or change them by area. Words for a clinician or a child are in the group "Wording to approve".

### Medication log and sleep

**79. Today's entry.** A, the whole check-in on one page with the optional questions behind one row. B, one question at a time, four pages. A is recommended on its merits and stands only if 65 is answered yes; B holds the rule today. Which? See `medication-sleep-05a-entry` and `medication-sleep-05b-step-taking`.

**80. The log's own sleep fields.** ADR-044 gives the medication log sleep fields of its own. They are drawn as optional, behind the disclosure, under "Last night". Agreed? See `medication-sleep-05a-entry-night`.

**81. The Sleep section on the clinician's sheet.** The log now has three sleep fields of its own and is kept apart from Sleep in the Library. Until that is designed through, the sheet's Sleep section prints two lines and no table. Does the sheet keep its Sleep section, and is that the intended sheet? This changes what a clinician reads. See `medication-sleep-05a-entry-night` and `report-09-sheet-top`.

**82. "What actually happened" and "Notes".** May they live inside the medication log? See `medication-sleep-05a-entry-end`.

**83. Three taps to today's entry.** Me, Medication, today's row. Acceptable? See `medication-sleep-03-index`.

**84. Sleep with no question first.** Sleep is open to everyone from the Library. Agreed? See `medication-sleep-09-sleep`.

**85. The carried date.** "Carried from Monday 23 November." in words, where the first build wrote 2026-11-23. Better? See `medication-sleep-05a-entry`.

**86. Heart rate.** The first build's report prints a heart rate and no field asks for one. Is it ever asked for? See `medication-sleep-05a-entry-body`.

**87. "Daily record" on the index.** Does it stay the name of the sheet there? See `medication-sleep-03-index`.

**88. The first day.** The first build put name, dose, units and times first, as required. Here they are first on the page, behind one row that reads "Not set" and a sheet, and nothing is marked as required. The clinician's sheet groups days by dose. Is the row enough? See `medication-sleep-05a-entry-first-day` and `medication-sleep-06c-what-you-take-first`.

**89. A chosen scale.** The daily scale shows the chosen anchor in place of its two end labels. Keeping both, as the first build did, costs 20 pt a scale and pushes the disclosure row off the first view. Which? See `medication-sleep-05a-entry-answered`.

### The report for a clinician

**90. The rolling average.** Direction 1 keeps the 7-day rolling average on the dose chart, with the legend that tells a clinician to read it and not the dots. Direction 2 removes the line and its one legend sentence, and is recommended: `03-scope.md` names this as the item closest to the medical-device line. It changes what a clinician is handed, so it is yours to settle with a qualified reviewer. See `report-10-sheet-dose-with-average` beside `report-11-sheet-dose-without-average`, and on paper `report-paper-a4-with-average-2` beside `report-paper-a4-without-average-2`.

**91. The path to the sheet.** A, a Daily record page that holds Cover, Overall, Questions to ask and Before you go, with "Read the sheet" (recommended). B, the sheet is the page, which saves a tap and lets print be tapped before the rest is seen. Which? See `report-01-daily-record` and `report-16-path-b`.

**92. The preview.** A, the sheet set to be read on the phone (recommended). B, pictures of the four pages, exact and unreadable at about 4 pt. Which? See `report-09-sheet-top` and `report-13-sheet-pages`.

**93. Before you go can be passed by.** In path A a person can read the sheet and print without opening Before you go. Is a row under the pill enough, or should the sheet page point to it once? See `report-01-daily-record` and `report-04-before-you-go`.

**94. "A single page your prescriber can read in under a minute."** The first build's line, and untrue at four pages. Should it change, and to what? See `report-01-daily-record`.

**95. Taking back an Overall answer.** The answer prints to the clinician and there is no visible way to clear it. Should there be one, and in what words? See `report-03-overall`.

**96. "It is worth deciding whether what you want adjusted is the dose or the timing."** The first build's sentence in Before you go, on screen only. Is it on the right side of describe, never prescribe? Also for the reviewer. See `report-04-before-you-go`.

**97. The paper's width.** The paper on the phone stands 8 pt outside Lantern's edges on each side, 358 wide. Accept this one break, or hold it to 342? See `report-09-sheet-top`.

**98. The "since" row.** Left out of Cover until an appointment exists, where the first build showed it disabled. Agreed? See `report-02-cover`.

**99. The backup reminder beside the report.** The first build raised it there. May the app raise it at all, given ADR-044's "raises nothing on its own initiative"? Not drawn. It goes with 135.

### The Library and its evidence

**100. Where a tool's entry lives.** A, with its tool, behind "About this tool" (recommended). B, also in a list under How we know. Which? See `library-03-how-we-know-a` and `library-05-how-we-know-b`.

**101. The entry.** A, one reading page (recommended). B, its parts folded into rows, which puts "What it will not do" behind a tap. Which? See `library-08-entry-a-top` and `library-12-entry-b`.

**102. The entry's title.** "About this tool" over the tool's name in ash, or the tool's name as the title? See `library-08-entry-a-top`.

**103. The tier on a tool's first page.** Text of its own at 15/20 under the summary, on every tool? See `library-07-tool-first-page`.

**104. The proposal notice.** Should "Every tier here is a proposal." stand under the tier wherever one is assigned, until a second reader exists: in full on an entry and a guidance page, and as that one sentence on a tool's first page? May "module" in it be reworded? See `library-03-how-we-know-a` and `library-07-tool-first-page`.

**105. The fourth tier.** ADR-044 proposes "Widely used". Confirm its sentence, the lead on "What the words mean" and the heading "Who says so", and say what its first entries are. Should the Library row keep "The evidence, and how strong it is", since "Widely used" may not borrow the word evidence? Tiers are not settled by these boards. See `library-04-the-words` and `library-01-library`.

**106. Exclusions that name Medication and the ASRS.** One exclusion names the medication log in the open Library, and one names an instrument the app does not hold. Reword, or accept? See `library-16-exclusion-no-reference`.

**107. The assessment page.** Keep "What seeking an assessment involves" on it while no questions are offered? See `library-17-assessment`.

**108. The crisis page's order and emphasis (question 15).** Drawn in the first build's order. Inside the frame no number is on the first screen at the default text size. Should "Somewhere to talk" move above the emergency note? Should the emergency numbers be set as strongly as "Adnotia cannot help in a crisis"? See `library-21-crisis-top`.

**109. The Next line on the crisis page.** "Next" without the countdown, as drawn? See `library-21-crisis-top`.

**110. "Call or text."** Two lines say it and the row offers a call only. A second link, or change the note? See `library-22-crisis-lines`.

**111. The parent's crisis lines.** With no spaces, where do they show? A, on the same page once Family is in use (recommended). B, behind a row, which needs new words. What counts as Family being in use: opened once, or a child added? See `library-24-crisis-family-a` and `library-25-crisis-family-b`.

**112. Help before unlocking.** The crisis page is one tap from the lock and from first run, without the passcode. It holds nothing of the person's, shows the general lines only and keeps the link out. Confirm. Is "Back" right for its pill? In the spoken order on the lock, does the help pill come first or last? See `library-32-crisis-before-unlock` and `first-run-lock-backup-06-lock-a`.

**113. About.** The three proposed sentences; whether About says what is paid and what never is; whether it names Medication and Family; one link out or two; how the version is shown. See `library-26-about` and `library-27-about-end`.

### Family and the child's surface

**114. Choosing a child.** B, a page for each child (recommended). A, one page with the child in a switch, which holds six things to tap. Which? See `family-03-family-b` and `family-04-family-a`.

**115. Writing an observation.** A, a sheet with "What happened?", then a row to each question (recommended). B, the first build's form on one page, eight things to tap. Which? See `family-11-observation-write-a`, `family-12a-observation-entry` and `family-12-observation-write-b`.

**116. The child's surface.** A, four rows, then one thing at a time (recommended). B, a bar of four at the foot, which asks a young child to read. Which? See `family-24-child-home` and `family-26-child-home-b`.

**117. A capsule for the child.** None, with the child's timer on its own row (recommended), or a capsule of the child's own at the foot? See `family-25-child-home-running` and `family-31-child-schedule-capsule`.

**118. Handing over pauses the parent's task.** Drawn so, and the parent's capsule reads "Paused" on return. Agreed? See `family-05-child-page` and `family-38-child-page-returned`.

**119. The code that gives it back.** The app's passcode, as in the first build, or a code of its own? May Face ID or a fingerprint open the gate? A child can hold a phone up to a parent's face. See `family-35-gate`.

**120. Running a child's routine.** Is a child's routine ever run and ticked, by the parent or the child? This is an open question in `04-family-space.md`; nothing is ticked here. See `family-16-routine-bedtime` and `family-30-child-schedule`.

**121. Which routines a child sees.** All of them, the ones the parent chooses, or the one for this part of the day? See `family-30-child-schedule`.

**122. The child's timer counts seconds.** Is that inside "nothing moves by itself", given the child pressed Start? And under Reduce Motion? See `family-28-child-timer-running`.

**123. Undo after "Give a star".** Lantern's six-second Undo would be a control that removes a star. Drawn without. Agreed? See `family-20-star-chart`.

**124. The sleep routine.** A routine named Bedtime, as drawn, or a builder of its own? Should an observation be markable as about sleep? The routine's proposed tier is not written on any screen. See `family-16-routine-bedtime`.

**125. Which tier the Family entry prints.** The first build's entry for routines says Established. ADR-044 proposes Plausible for the aids on their own. The board draws the first build's words unchanged. Which is printed is for you and the second reader. See `family-14-about-entry`.

**126. Why a child's medication is absent.** `04-family-space.md` asks the Library to say so in plain words. No wording exists and none was written. Should it be written, and where does it sit?

**127. An observation from capture.** It is five taps from Today to start writing one. Should capture offer "about Sam" to a person who has a child added? It would be a new control on the capture sheet. See `family-11-observation-write-a`.

**128. Pictures.** For first and then, and for the four rows (ADR-045's Pocket Props): wanted, and who draws them? See `family-32-child-first-then`.

**129. Under "Hand to Sam" on a small phone.** At 320 by 568 the two sentences fill the screen above the edge and the four tools start below it. Shorter sentences, or the second one only at the moment of handing over? See `family-39-child-page-320`.

**130. A long back pill.** Cut with an ellipsis ("What we ha…"), or a shorter name of its own for the log's back pill? A shorter name is new wording. See `family-12c-observation-entry-320`.

**131. First and then, and the chart, in the stored record.** Where do they live in schema version 2? It goes with 151.

### First run, the lock and backups

**132. First run.** A, one page, once, then Today (recommended). B, the first build's three steps. Under A, are three paragraphs before Start too many? Its cost is that nothing offers a passcode unasked. See `first-run-lock-backup-01-first-run-a` and `first-run-lock-backup-03-first-run-b-1` to `05-first-run-b-3`.

**133. The lock.** A, a field and the phone's number pad (recommended). B, the app's own keypad, thirteen choices on one screen. Which? See `first-run-lock-backup-06-lock-a` and `first-run-lock-backup-08-lock-b`.

**134. Settings.** A, an index of six rows (recommended). B, one long page. Which? See `first-run-lock-backup-12-settings-a` and `first-run-lock-backup-13-settings-b`.

**135. The fortnightly backup line.** Does it survive "the app raises nothing on its own initiative"? If so, on Me (A, recommended) or on Today (B)? May it keep "Last backup was 16 days ago", which counts days since, or should it give the date? See `first-run-lock-backup-11-me-backup-line` and `first-run-lock-backup-30-backup-line-today`.

**136. The phone's own unlock.** A new decision, proposed. Offered in the first version or not? If so, how often is the passcode itself asked for, since a passcode never typed is a passcode forgotten? And may the pill carry the platform's own name ("Face ID"), or one neutral phrase on both platforms? See `first-run-lock-backup-09-lock-biometric`.

**137. When it locks.** A new decision, proposed. Are "When I leave the app", "After five minutes away" and "Only when I choose Lock now" the three options, and is the first the default? Its cost is a moment's wait on every return while the key is worked out. See `first-run-lock-backup-20-passcode-when-it-locks` and `first-run-lock-backup-48-lock-opening`.

**138. A forgotten passcode.** A new decision, proposed: "Forgotten it?" on the lock, a page that says there is no recovery, and "Start again", which deletes what is stored after one confirm step and needs no passcode. The other way is to offer nothing and tell the person to delete the app. Which? Does the lock always show "Forgotten it?", or only after a passcode has failed? See `first-run-lock-backup-43-lock-forgotten`, `first-run-lock-backup-44-lock-start-again` and `first-run-lock-backup-10-lock-could-not-open`.

**139. A locked app and the phone's Lock Screen.** While the app is locked, the Live Activity and Android's notification show the running step's words, and a reminder shows its task's title. To show them, the words must be kept outside the encrypted record. Should either show less while locked: the minutes alone, "A reminder from Adnotia", or no Lock Screen capsule when a passcode is set? The sentence drawn on the board says the timer shows only its minutes, which nobody has decided. See `first-run-lock-backup-20-passcode-when-it-locks` and `BUILD-PLAN.md` section 3.

**140. A backup before changing the passcode.** The first build forced one. Here it is said and not forced. Which? See `first-run-lock-backup-15-passcode-off`.

**141. The passphrase as typed.** It is typed once, on a phone keyboard, and never confirmed. Shown by default, hidden by default, or typed twice? See `first-run-lock-backup-23-backup-save`.

**142. What counts as a backup made.** The app cannot see whether the share sheet saved the file. The date is recorded when the file is handed over, and the page says so. Honest enough to move "Last backup"? See `first-run-lock-backup-26-backups-saved`.

**143. Capture while locked.** Not offered. A thought could be taken down on the lock and held outside the encrypted data until the next unlock: a real convenience and a real hole. Leave it out?

**144. Deleting tasks and routines alone.** "Your data" lists the Library tools that hold something. Is "Delete everything" enough for tasks and routines, or do they want a row? See `first-run-lock-backup-36-your-data`.

**145. Delete everything with a passcode set.** Asking for the passcode first is proposed. Since "Start again" on the lock deletes without it, the step only guards against a slip. Keep it? See `first-run-lock-backup-47-delete-everything-passcode`.

**146. One rule, two wordings.** "Six digits or more." (setting) and "Six or more digits." (changing) are both the first build's and now sit on neighbouring sheets. Make them one? See `first-run-lock-backup-16-passcode-set` and `first-run-lock-backup-19-passcode-change`.

### Building it

These come from `design/lantern/app/BUILD-PLAN.md`, which compares three routes and decides none. The designs above assume no route.

**147. The route.** After trying `/bench/` from the home screen: wrap the web code, React Native, or native? The plan's own recommendation, and only that, is to try wrapping first and hold the choice as provisional. See `BUILD-PLAN.md` sections 8 and 9.

**148. Text size on iPhone.** In a wrapped app, text follows the phone's text size only in part. Acceptable? If not, wrapping is out. See `BUILD-PLAN.md` section 6.

**149. A throwaway trial.** May a branch that is never merged add Capacitor and wrap `/bench/`, so the recommendation can be tested on your phone? It adds dependencies, so it needs your say.

**150. Plugins.** For printing, the Lock Screen bridge and biometrics: small plugins written in this repository, or community packages?

**151. The stored record.** Do the rebuilt parts (medication with its own sleep fields, day logs, Family) stay in today's module slices, or does the document go to schema version 3? An ADR will set out both first.

**152. A Mac.** Is there a Mac to build on, and may the checks run on it? Nothing for iOS can be compiled where this work was done.

**153. Android before choosing (question 54).** Will you try the prototype on an Android phone before choosing a route? It needs a manifest of its own first.

**154. Android without the internet permission.** Android can enforce "the app makes no request" by leaving that permission out. If Google's purchase library turns out to need it, which gives way: the permission, or paid extensions on Android?

**155. Reminders on Android.** If exact-time reminders need a permission the store may refuse, is "about that time" acceptable?

**156. The sheet off the web route.** If you choose React Native or native, may the clinician's sheet still be drawn by a web view inside the app, so its reviewed words and figures are not produced by new code?

## Wording to approve

Added 16 December 2026. These are yours alone to settle: what is printed for a clinician and what is shown to a child. The boards wrote no new word for either. Every word on the clinician's sheets and on the child's surface is the first build's, taken from `src/kernel/reports/`, `src/modules/child-tools/strings.ts`, `src/kernel/family/childSurface.ts`, `src/kernel/ui/timer.ts` and the gate in `src/kernel/ui/family.ts`. What follows is everything the boards propose that would still change what a clinician is handed or what a child sees. Each is marked on its board as proposed, for the owner.

### Printed for a clinician

**157. The legend sentence that goes with the rolling average.** Direction 2 of 90 removes the dashed line and the one sentence in the dose chart's legend that tells a clinician how to read it. No word is added. Approve the removal, or keep both. See `report-11-sheet-dose-without-average` and `report-paper-a4-without-average-2`.

**158. Four changes to how the sheet is laid out on paper.** Cover across the day is held to 82 mm tall; legends and headings are kept with what they describe; the focus dots print in grey; and "What changed in daily life" is kept whole with its heading, so it opens page 3. The words are unchanged and the sheet is still four pages. Approve? See `report-paper-a4-without-average-1` to `-4` and `report-paper-letter-without-average-1` to `-4`.

**159. The typeface on paper.** The sheet's body is drawn in Instrument Sans, on the phone and on paper. The first build prints in the system's sans. Which? See `report-paper-a4-with-average-1`.

**160. The mark in colour.** The letterhead mark prints in colour, as the first build's `print.css` has it, while `docs/07-design-system.md` says all colour goes to greys. Which is right, and should the document be corrected? See `report-paper-a4-with-average-1`.

**161. No year, no name, no page numbers.** The sheet carries none of them. Should any be added? A name is data the app does not hold. See `report-paper-a4-with-average-1` and `report-12-sheet-end`.

**162. The note on a partial record.** The first build's sheet prints a note that counts the days with no entry. Does it stand beside Lantern's rule against counts of misses? The words are the first build's and were not changed. See `report-19-patchy`.

**163. The Sleep section.** As 81 says, the section prints two lines and no table until the log's own sleep fields are designed through. It is listed here because a clinician reads it.

**164. The observations sheet: P1 or P2.** P1 is the first build's sheet, verbatim. P2, recommended, takes four lines out and adds nothing: "6 of 27 days logged (22%)" in the range line; "Note: 21 days in this range have no entry, so the figures below rest on a partial record."; "These entries pre-date this version of the log, so their timing was not recorded." with the "About this record" heading it stood under; and "Kept in Adnotia, a self-managed daily log on the patient's phone, unverified. Ratings are self-reported and recalled at the end of each day. This section is shown to the patient too." The first two count days on which a parent wrote nothing about a child, the third is not true of observations, and the fourth is the adult report's legend. If you choose P1, the page in the app shows the count as well. See `family-p1-observations-as-printed` beside `family-p2-observations-recommended`, and `family-13-observations-sheet`.

**165. Lines on the observations sheet left as they are.** Mending each would be new wording, so none was touched: "Generated Tuesday, November 24 from a self-kept daily log."; "6 entries across 4 weeks, from at home, at school, out and about and with family or friends.", which reads "from at home"; "Written by a parent at the time or shortly after.", printed whatever the dates say; dates in the device's locale ("Wednesday, October 28"); and the child's nickname, which is nowhere on the sheet. Should any change, and to what? See `family-p2-observations-recommended`.

### Shown to a child

**166. The child's nickname in the back pill.** On the child's surface the back pill reads the child's own nickname, on every tool's screen and on the gate. The word is the parent's, not the app's; showing it there is new. Allowed? See `family-27-child-timer` and `family-35-gate`.

**167. The time left on the Timer row.** While the child's timer runs, the Timer row of the four shows a bar and the time left ("3:48"). Allowed? See `family-25-child-home-running`.

**168. A dot beside each step.** "What is happening" shows a dot on a rail beside each step. No number, no minutes and no time of day are shown, though the app holds them. Allowed? And should a child see any of those three? Each would be new on the child's surface. See `family-30-child-schedule`.

**169. The printed schedule.** A page for the fridge or the bedroom door, carrying the nickname, the routines' names and the steps, all the parent's words and none of the app's. Is it kept? If so, exclusion 7 in `04-family-space.md` and the print rule in `07-design-system.md` need an ADR, since both predate the brief. Should a printed step carry a ring to tick by hand? Drawn without. See `family-17-schedule-print` and `family-p3-schedule`.

**170. The first build's words, on a phone.** Everything else a child reads is the first build's, unchanged: the four names "Timer", "What is happening", "First and then" and "Your stars", the timer's words, and "Give it back". Confirm they carry over as they are. See `family-24-child-home`, `family-27-child-timer`, `family-32-child-first-then` and `family-34-child-stars`.

## Known, and left for later

Not questions, but rough edges you may meet. Each needs more work than this round allowed.

- On a short screen, a capsule riding a sheet does not ride where it would stand over the header row, a page's title, the Tasks switcher or a place's helper line. On an iPhone SE that is the when sheet, and capture opened from Tasks, Routines, Settings or About; it may be the note, rename and other capture sheets once the keyboard is up, which only the phone can show. What is running is then not shown above the sheet (question 58). From the Library and Me on an SE it still rides, over the first rows, as it stands over rows at every size (question 59).
- At 320 by 568 points (Display Zoom on a small phone) every screen holds, by rules SPEC does not draw (questions 60 to 62). Long titles are still cut with an ellipsis in the capsule, the handle, Focus's top line, note and foot, and a task page's current step. A step of three lines or more makes Today's block scroll, with nothing to show there is more.
- On the running task's own page, the note fades out above "Focus" on the dock line, as rows do above the capsule on a place. On a short screen a line of the note can rest in that fade, dimmed, until the page is scrolled.
- A page zoomed to 150% in Safari (about 260 points wide) is usable and still crowds: the Tasks switcher's parts are narrower than 44 points, "Rest of today" wraps onto the grabber, and timed rows are cut short. SPEC's answer is the larger-text layout, which is left out of this round.
- With two tabs of the prototype open, a tab that would save over the other's change stops saving instead, and shows one screen: "This prototype was changed in another tab", "This tab has stopped saving, so that it does not write over that change. What was done in this tab since it last saved is not kept.", and a button, "Open the newer copy". It shows only when both tabs changed something a person did (question 56): a tab that only went from page to page neither stops another nor is stopped, opening a second tab in the background saves nothing, and a slot passing or the day turning in both stops neither. Change the words if they are not right. The copy on the home screen keeps its own data, so it never sees this.
- When a tab opens another tab's newer copy, it keeps its own place, scroll and drawer, but the screen is built again: an open sheet closes and an Undo that was showing goes. If that happens while capture is being typed into, the words typed so far are kept as the draft and the sheet closes under the person.
- After a sheet closes, the white focus ring shows only for a person using keys. Someone who taps and then presses Return on a hardware keyboard sees no ring until their next Tab, because typing counts as neither keys nor touch: a phone's on-screen keyboard sends the same key.
