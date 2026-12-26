# Changelog

User-visible changes and every migration, as `docs/05-architecture.md` "Release"
and `docs/06-data-model.md` "Migration rules" require. Each migration is listed
with its version pair and a one-line description.

## Unreleased

Nothing has been released yet. See the implementation checkpoint in
`docs/08-roadmap.md` for what is built, what is known to be wrong, and what is
waiting on a person.

### Migrations

- Schema 1 → 2: adds an empty `domains` object for tasks, routines, reward settings,
  completions and reminders. Nothing that was there moves or changes. See ADR-046.
- Schema 2 → 3: medication, sleep, exercise, mindfulness and preparation move into `domains`,
  and a child's observations, first and then, and chart sit directly in the child's profile.
  Where there is a medication log, the wins, misses, notes, questions, baseline and
  appointment date move into it. Nothing is copied or dropped. See ADR-051.

### Changed

- Every tool in the prototype has the look Tasks had. What is running is lit, what can be tapped
  is filled, and each opens on its first question. Tools you have used are kept under "Your
  tools" on Home, and any tool can be taken off or put back. See ADR-064.
- Medication: the dose is one number for the whole day, with its unit. Several times a day are
  kept in order. "Took it late" asks what time, for that day only, and the usual time is what is
  carried on. "Yesterday" is one tap away. What follows from an answer opens under it. "Before
  you go" is plainer and compares the same days. The sheet for a prescriber has not changed.
- Sleep: a night is named by its two days, "The night before" is one tap away, and hours asleep
  show only where you gave them.
- "My head is full" keeps going: write one thing after another, with the last three in sight and
  Undo on the newest.
- Tasks opens on what you wrote down, each one tap from today. "No date" replaces "Inbox", and
  "Full screen" replaces "Focus". A task's own page has Step done and Pause. There is no bar
  where there is no estimate. Tasks says which timer is running, and what Start would stop. It can
  be taken off Home, and its data deleted, like any other tool.
- The Focus timer offers your tasks and what you timed before, says that it makes no sound, and
  says when a break is over.
- A routine can be skipped through or stopped part-way, keeps its ticks until 4 in the morning, and
  stays at the foot of the screen while it runs. If-then plans can be changed. A timer, a practice
  and a routine end the same way.
- Each number on "If things are bad right now" is one large row to ring. The words, the numbers
  and their order are the same.
- Family: a child's page has your own tools first, setting a passcode from it brings you back to
  it, and a child of 12 to 17 has a page that fits. Three pages have plainer names. What a child
  sees has not changed.
- Back returns to the place you left, with the same rows open. Me has a back button. Tapping the
  tab you are on goes to the top. Tabs change at once, sheets rise as one piece and follow your
  finger down, and every button shows that it was pressed.
- What you wrote down today comes first in Tasks. A tool taken off Home goes on with what is
  running in it. In Medication, a unit you choose is added to the other days with the same dose.
  A timer or a routine that you stop part-way says "Stopped". In Family, what helped is asked
  before Save, so it stays with its own note, and after Undo the words are back where you typed
  them. A day marked late in an older version keeps its usual time on the days after it, and never
  another medication's. A task with a long title no longer slides up behind the buttons at the top
  of Tasks. The lines under a field stay in view while you type, and larger text is no longer cut
  off.
- A child can be handed the phone in the prototype. On a child's page, "Hand to" their name shows
  them a timer, your lists for them, first and then, and their stars, and nothing else. Everything
  else is locked until your passcode is typed, so it needs one set. Nothing they do is recorded.
  See ADR-063.
- A tool in the prototype whose style sheet did not load the first time is no longer shown without
  it when it is tried again.
- Unlocking the prototype puts a screen reader and a keyboard at the top of the page it opens.
- Restoring a backup keeps what was written after the backup was made, on the same day as well as
  on others. A child who is already here keeps the name, age, first and then, and star chart they
  have here. Before, a day in the file replaced the whole of that day here, and an older backup
  could take stars back. Both versions of the app. See ADR-061.
- A backup that opens and turns out to hold something unreadable says so, rather than that the
  passphrase is wrong.
- A tap on Save straight after typing no longer lands on nothing in the prototype. The page moved
  under it as the keyboard's room was taken away.
- The evidence for planning is the evidence the project's own rubric gives. It had cited another
  review for more than that review supports.
- The record for an appointment is no longer called one page, on the welcome page or in the
  medication log's entry. It is several.
- The sheet of what a parent has noticed no longer counts the days without an entry, says
  "patient", or has the footer about record quality. See ADR-052.
- What the star chart and "Saying what you noticed" say about the evidence no longer goes further
  than the evidence does, and the routines entry says what is known about sleep.
- The prototype loads less before it opens.
- The prototype has a passcode and backups, under Me, Settings. With a passcode set, what is
  stored in the browser is encrypted, and the app asks for it after five minutes away, each time
  you leave, or only when you choose Lock now. A backup is one encrypted file you keep where you
  like. It adds to what is there rather than replacing it, and a backup from the first version
  opens too. Settings is now a short list: Passcode, Backups, Display and Your data. Delete
  everything has moved there from About, and offers a backup first. See ADR-060.
- In Tasks, the first thing you write down goes on today, ready to start. It used to
  leave the day saying nothing was planned. The + still saves without a date. The rest of
  today says so when there is nothing else in it, and the plainer labels are listed in ADR-059.
- Every tool in the prototype opens on the thing you do in it. Medication asks what you take once,
  on one sheet, and then opens on today's questions, with the rest behind four rows that say what
  they hold. Sleep opens on last night. Routines has three to begin from, and Tasks says how it
  goes and starts you writing one down. How sure we are of a tool is under its main button until
  you have used it. "Records" is now "Past days", and "Daily record" is "For your prescriber"; the
  sheet itself is unchanged. See ADR-059.
- The prototype opens on "What would help right now?" and is made of nine tools, all free and
  open from the start: Focus timer, Tasks, Routines, If-then plans, Mindfulness, Exercise, Sleep,
  Medication, and Preparing for an assessment. Tasks is one of them. The tabs are Home, Tools and
  Learn. A tool you use is kept on Home until you take it off, and nothing you wrote goes with it.
  See ADR-058.
- Coming back to the prototype on a past day of the medication log, a past night, Before
  medication, a new routine or a tool's evidence opens that page again. It had opened empty.
- The page about brain-type quizzes no longer says that Adnotia has a screening questionnaire. It
  does not.
- The medication log asks for its own night, under "Last night", and the report uses only that.
  Nights kept in Sleep are for you and are no longer printed for a clinician. The report's
  Sleep section is two lines instead of a table. See ADR-044 and ADR-051.

### Added

- The prototype's text follows the phone's own text size, and the layout makes room for it, up to
  about twice the ordinary size. See ADR-062.
- The prototype says so on every screen when the browser will not save what you entered, and Me
  offers to try again or make a backup. It used to say "Saved".
- The prototype has Family, for a child you look after: dated notes of what you have noticed, with
  a sheet for the appointment; routines, and a schedule to print for the fridge; first and then; a
  star chart you run; and pages to read about assessment, school and praise. See ADR-061.
- The prototype has a Focus timer, If-then plans, three short mindfulness practices, a note of
  exercise, and a notebook for an assessment with a sheet to print or save. Routines can be made,
  changed and run, one step at a time.
- A backup brings the Focus timer's days and your if-then plans with it.
- The prototype has Sleep: a night's entry, its records and its evidence.
- The prototype has the sheet for a clinician, under Daily record in the medication log: read it,
  then print it, save it as a PDF or copy it as text. It is the first version's sheet, word for
  word and page for page. You choose the days it covers, add an overall answer if you want one,
  keep questions to ask, and mark that you have had the appointment. Before you go is for you
  and never prints.
- The prototype has the medication log, in the new design, behind Medication in Me. It is off
  until you say you take medication for ADHD. It keeps today's entry, any other day, a record
  of each, and what things were like before. It is
  separate from the log in the first version, and the prototype has no passcode, so what you
  write in it is not encrypted.
- The backup file has a written specification, enough to open one without Adnotia, in
  `docs/10-backup-format.md`.
- Adnotia now says what a browser extension can see, and offers a passcode at the start.
  An extension allowed to read the pages you visit can read what any website stores, and no
  website can tell you which extensions you have — there is no way for a page to ask. So the
  app says so plainly on the welcome page and in About rather than pretending to check, and
  first run has a third step offering to encrypt what is stored. It is one screen and you can
  skip it in a press. About is also honest that a passcode stops an extension reading your
  storage in bulk and does not stop one reading the screen while you are using the app.
  See ADR-039.
- Planning has a focus timer, and its tools link to each other. Break something down once
  and the day's plan, the estimate and the timer can all point at it instead of asking you
  to type it a third time. A step that turns out to be a thing of its own can be broken out
  into its own task, still listed under the one it came from. The timer runs a stretch, then
  a break, then another, with a longer break after every fourth — and keeps no count of any
  of it: where it is in the cycle is forgotten the moment the page closes, and what it writes
  down is minutes on a thing, never rounds finished. The lengths you set are remembered,
  because how long a stretch is says how the tool is set up rather than how you did. It will
  not interrupt you and cannot; there is no sound anywhere in this app, and it says so where
  you can see it. See ADR-038.
- The welcome page shows the app. Three screenshots — the tools index, a day's record, and
  the page you take to an appointment — taken from a real build by `npm run shots` rather than
  drawn, so they cannot quietly become pictures of an app that no longer exists. It also has a
  "Why it exists" section that reads like a person wrote it, because one did. There is no
  photograph of a person on it, and ADR-037 records why not.
- There is a welcome page. `adnotia.com` now opens on something a stranger can read and
  share; the app is at `/app/`. Same origin, so nothing you have recorded moves. If you
  already have a record you never see the page — you go straight to the app. See ADR-036.
- About now separates the website from the app. "No analytics of any kind, no third-party
  request of any kind" is true of the app and says nothing about how the app reached you —
  fetching a page is a request, and a web server sees requests. The page says so, and points
  at the one-file build as the answer, because a file on your own disk makes no request at
  all. See ADR-035.
- The report you take to an appointment has a page of its own, reached from "Medication and
  body". It used to sit at the bottom of the Records tab, under your own history, on the same
  scroll. Records is now only your own history. See ADR-034.
- Fixed: printing a report carried a Back button and a second copy of the title above the
  sheet. True of the Family reports since they were built.
- The report a clinician is handed now opens with a letterhead: the mark, the app name, the
  title, what the record covers, and the line saying it is a self-kept log. That last sentence
  used to be the final paragraph on the page, so anyone reading in order met every figure
  before the caveat. Not a word of the reviewed wording changed — only where it sits.
- Printed reports repeat table column headings on every page. A thirty-row table breaks across
  pages, and page two without headings is a grid of unlabelled numbers.
- Fixed: the Family space's Today tab was blank — a date picker over nothing. Neither parent
  module asks a daily question, so nothing was drawn, and the empty state never fired because
  it asked whether anything was *enabled* rather than whether anything was *rendered*.
- What a parent noticed now appears on the day's record, the way a practice or a walk does in
  the Adult space. It repeats what they wrote; it never counts it. See ADR-033.
- The medication card opens at seven questions instead of thirteen. Optional ones sit behind
  one disclosure that says how many there are and that they may not apply. Nothing you have
  already answered is ever folded away. See ADR-032.
- Fixed: hiding the optional questions used to hide them even when they held a value, which
  took your own record off the screen with no way to correct it.
- Today opens with what already happened: a practice, a walk, whatever a tool recorded.
  Modules that ask no daily question had no way to appear on the record of your day at all,
  which is why three of the six adult modules were invisible there. A quiet day shows
  nothing rather than saying nothing happened. See ADR-031.
- You land on what you can do, not on a form. The Tools tab is an index of areas — one
  card each, two taps to any tool — and it comes first. Today is a tab now, and is written
  as the day's record rather than as the app's front door. Every module declares which area
  it belongs to. See ADR-030.
- The serif is now the document's voice and the sans is the interface's. It set the masthead,
  every card heading, the calendar, the Library and a child's countdown; it is reserved for the
  printed report sheet, which is the one thing here that leaves the screen. Interface headings
  carry weight and tracking instead. See ADR-029.
- New palette. Sage leads and terracotta answers, on a cool stone ground instead of cream —
  both colours still drawn from the logo, which is unchanged. Body text is softened from
  15.6:1 to 12.9:1, still well past WCAG AAA, because pattern glare is driven by exactly the
  black-on-white maximum and ADHD carries a raised rate of visual-aura migraine. See ADR-028.
- Ten colours that had been written into the stylesheet by hand now come from the tokens.
  Six of them duplicated a token that already existed, so changing the token did nothing.
- Every reference in the build was resolved against Crossref and PubMed. Three were wrong,
  including a DOI that pointed at a real paper about anxiety in primary care rather than at
  the ADHD trial it was cited for. Nobody has read the papers yet, and every Library entry
  still says so.
- The logo is on screen. The stylesheet had sized `.brand .logo` and `.brand.big .logo`
  since the design system was written, and nothing rendered either — so the masthead, the
  first-run screen and both lock screens showed the name with no mark, and there was no tab
  icon or home-screen icon at all.
- The dose chart's legend describes the 7-day rolling average instead of telling a clinician
  to prefer it over the daily dots. The fact that justified the advice is kept.
- The printed clinical report now states, in words under the dose chart, how many days it
  covers and which dose levels it steps through. It said this only in the plain-text export,
  so a prescriber reading the printed sheet had the dose levels only as marks inside a
  picture. See ADR-027.
- Accessibility audit against the rules in `docs/05-architecture.md`, and the seven violations
  it found are fixed: six classes below the 12.5 px screen floor, and three on the child
  surface below its 16 px one. The rules are now held by tests against the real stylesheet.
- The performance budget is enforced in CI rather than checked at release. Initial load is
  75.8 kB gzipped against a 150 kB budget.
- Talking to the school: what a daily report card is, what the evidence for it does and does
  not show, and the specific things to ask for. There is nowhere to enter a teacher's
  ratings and there will not be — the card is the school's to run.
- The "if things are bad right now" page gains child- and parent-specific lines in the Family
  space, alongside the general ones rather than instead of them, with the parent's own line
  first. It still reads nothing and reacts to nothing.
- Guidance pages now carry a tier and their references, like every other evidence claim in
  the app. See ADR-026.
- Parent tools for the Family space: routines you build for a part of the day, a first/then
  pair, a star chart you run yourself, and worked examples of saying what you noticed.
- The screen you hand over, with the four things `docs/04-family-space.md` lists on it: a
  timer the child can start, the routine, the first/then pair, and their chart to look at.
  Nothing to type, nowhere to go, and the parent's code to get back out.
- A tool now receives the slices of the modules it declares as dependencies, read-only. It is
  how a child module reads the schedule and chart a parent set up, and it is scoped to what
  was declared rather than to everything.
- Parent guidance in the Family Library: what an assessment actually involves, what to do
  when a child is under six and no validated free form exists, and what to do at thirteen and
  over where the usual parent form stops being validated. None of it scores anything and none
  of it reads what the parent has written.
- An observation log for the Family space: dated entries with where, what happened in the
  parent's words, what was going on beforehand and whether anything helped. It prints as a
  dated list grouped by setting with a coverage line and the same record-quality footer the
  adult report uses. Nothing is scored, nothing is rated and nothing is labelled.
- The Family space foundations: child profiles with a nickname and an age band and nothing
  else, switching between them, and removal behind a confirmation that says what goes with it.
- The handed-over surface. It replaces the whole app rather than sitting in a tab, mounts only
  `audience: "child"` modules, offers no text entry and no links, and needs the parent's
  passcode to get back out. Handing over is refused outright when no passcode is set.
- The `screening` and `observations` reports, both Family-audience. The clinical report stays
  adult-only.
- A mindfulness module, Tier B: three practices written as steps with a timer, and a session
  log. No audio — the roadmap rules it out, and there is nothing here to fetch it with. The
  evidence limit sits on the practice as well as in the Library.
- An exercise module, Tier B: a light log of what you did and roughly how long. No target, no
  weekly minimum, no total.
- A countdown timer in the kernel, used by the mindfulness practice and needed later by the
  focus timer and the child surface. It works out where it is from the clock rather than from
  how often it was ticked, so a backgrounded tab does not come back wrong. It makes no sound.
- A planning module: a plan for the day, breaking something down so the first step is small
  enough to start, an estimate against what it actually took, and if–then prompts. Tools
  first, with one optional daily question at eight seconds.
- A tool can carry its own evidence tier where it is lower than its module's, shown in the
  rubric's own wording at the tool and listed in the Library. The registry rejects a tool
  claiming more than the module it ships in. See
  `docs/decisions/ADR-025-a-tool-can-carry-its-own-tier.md`.
- Somewhere to enter the before-medication baseline. The clinical report has always read it
  — "focus 2.9/5, against a self-rated 2/5 before medication" — and nothing wrote it, so that
  comparison never appeared for anyone.
- The check-in budget is shown. Above about ninety seconds the person is offered the option
  of hiding the optional questions, which the assembler could already do and nothing asked
  for. It describes the form, never the person.
- A "Preparing for an assessment" module: a dated log of specific examples — what happened,
  where, what was going on beforehand, what it cost — and a place to gather what can be found
  out about childhood, which is the question adult assessments most often turn on and the one
  a person can least answer in the room. It prints as a page to take to a first appointment.
  Nothing is scored, counted toward anything, or interpreted. See
  `docs/decisions/ADR-024-preparing-for-an-assessment.md`.
- Tool contributions are rendered, so the Tools tab is no longer a placeholder, and a fourth
  named report, `preparation`, with the Adult audience.
- Neither screening instrument is free to reproduce, and `docs/03-scope.md` no longer says
  they are. ASRS v1.1 is © WHO 2003 with permission requests addressed to Professor Kessler,
  naming noncommercial distribution explicitly; the ASRS-5's scoring rules are licensed by
  New York University and are not published. The screener ships with no items at all until
  permission is held in writing. See
  `docs/decisions/ADR-023-the-screeners-are-not-ours-to-reproduce.md`.
- The adult screener is the ASRS-5 rather than ASRS v1.1 Part A. The design documents named
  v1.1, which is written against DSM-IV; the ASRS-5 was built against DSM-5 by the same
  group with screening performance as the design goal. See
  `docs/decisions/ADR-022-asrs-5-replaces-asrs-v1-1.md`.
- The adult screener, built and deliberately not offered. Every presentation rule
  `docs/03-scope.md` fixes is implemented and tested — Library-only, one bit of outcome,
  the score never shown, routing to assessment, adults only, and the result not stored,
  which is enforced by handing the page no store at all. The instrument itself is gated
  behind a verification date that is not set. See
  `docs/decisions/ADR-021-the-adult-screener-is-not-yet-verified.md`.
- "If things are bad right now", one tap from every screen. It says plainly that the app
  cannot help, leads with the local emergency number, then lists a few free lines that a
  phone can dial in one tap. It asks nothing, records nothing and never reads the document.
- "About Adnotia": what it is, what it is not, what happens to what you write, the licence
  and the source, and the caveat `docs/03-scope.md` asks be stated plainly — that entries
  belong to the address the app was served from, so opening it at another one starts empty.
- The Library: every module's evidence entry, enabled or not, with the tier in the words
  `docs/02-evidence-rubric.md` fixes and never as a bare letter, the four parts an entry must
  have, its references with years, and its review dates. Modules appear in build order —
  nothing sorts one tier above another.
- The exclusion entries: brain training, neurofeedback, diets and supplements, "type"
  quizzes, cure claims, and anything that works out a dose. Each says what it is, what the
  evidence found, and what would change the decision, so an exclusion is a position rather
  than a prejudice.
- An entry whose references nobody has checked against the originals says so, on the entry.
  See `docs/decisions/ADR-020-unverified-citations-are-visible.md`.
- The screen-only reflection: at most four things worth knowing about your own record,
  shown before the report and never printed, exported or shared. Modules contribute what
  they notice; the kernel decides what is shown and holds the limits. This is the second
  half of the trade `docs/03-scope.md` makes in place of covert assessment — the first
  half, the record-quality footer, shipped with the report engine. See
  `docs/decisions/ADR-019-the-mirror-and-the-nag.md`.
- The fortnightly backup reminder, on Today only: after five logged days, not within a
  fortnight of a backup, and not within a fortnight of being dismissed. Dismissing does not
  switch it off.
- "Day by day": every day in the range with the values the person entered, assembled from
  every module's declared columns in weight order. Medication takes weights 10 to 60 and 80,
  sleep takes 70 and lands between them, and neither knows the other exists. See
  `docs/decisions/ADR-018-shared-day-table.md`.
- Wins, misses and the day's note now appear in History. They are kernel fields, so no
  module's history could show them and they had been silently absent.
- "Side effects over time": each reported effect in the first half of the range against the
  second, with the days and the severity in each. It carries no verdict about the direction
  and no advice about what to raise. See
  `docs/decisions/ADR-017-what-the-report-will-not-say.md`.

### Changed

- The report for a prescriber no longer draws a rolling average of focus. Every mark on the
  dose chart is now a number you entered. ADR-050.
- The report's dates carry the year, its pages are numbered where the browser can print
  numbers, and it no longer has a line for a heart rate, which nothing ever asked for. On
  paper, charts stay with their legends and "Cover across the day" is shorter. ADR-054.
- The note about a flat focus rating, which only you see, no longer suggests what to change.
- adnotia.com now opens the prototype of the phone app. The first version is still at
  /app/, with everything kept in it, and the prototype's About page links to it.
  The prototype starts a new visitor on an empty day. ADR-056.
- Data written by earlier builds cannot be opened by this one, and now says so. It briefly
  reported a wrong passcode instead, which was untrue and unhelpful about data nobody can
  replace; it now names the format, says your passcode is not the problem, and says nothing
  has been changed or deleted. That includes the
  original single-file version's records and any backup or stored document made earlier.
  Nothing has been released, nobody has data in those formats, and carrying the code to
  read them would have meant carrying it for the life of the app — so it went now, which
  was the last moment it could. See ADR-042.

### Fixed

- An update now reaches a browser that keeps an Adnotia tab open. Before, it went on being
  served the version it first opened until every tab was closed.
- Setting a passcode at first run and reloading straight away no longer brings first run
  back with a passcode step that fails and says nothing was encrypted.
- About no longer says the one-file version cannot be locked when opened from disk. It can,
  in Chrome and Firefox. It also no longer says every browser keeps extensions away from
  files by default: that is Chrome's rule, and other browsers may not ask.
- A backup could be sealed with a passphrase that would not survive being stolen. The rule
  was eight characters of anything, so "coolthis" was allowed, and eight lowercase letters
  is hours of one graphics card. It now asks for at least twelve and turns away the shapes
  that are guessed first — digits alone, a few characters repeated, a run across the
  keyboard, the handful of passwords everyone tries. It also says which of those is the
  problem, because being told only "too short" leads to the same word with a digit on the
  end. See ADR-041.
- Encryption is roughly twice as slow to unlock, on purpose: the work needed to turn a
  passcode into a key went up, which is the part that makes guessing expensive. It happens
  once when you open the app, not on every save.
- A stolen backup file could be edited to make attacking it cheaper. The file records how
  much work its own key took to make, and nothing stopped that number being changed. It is
  now sealed together with the data, so an edited file does not open at all.

- An edit made in the last half-second before you closed a tab, or before a phone put the
  installed app to sleep, was lost. Writes wait half a second so a burst of typing is one
  save, and nothing was listening for the page going away, so that last write never
  happened and nothing said so. Hiding the page now saves immediately. It is best effort
  rather than a guarantee — a page can be killed between the two — but the moment a page is
  hidden comes well before it is discarded, which is the window this needs.
- A downloaded backup released its file handle in the same instant the download started.
  No browser tested cancels the download over it, and Firefox 155 delivers the file intact
  at every size tried, but the ordering was a race with nothing watching it and a backup
  that silently does not arrive is the one thing this screen exists to prevent. The handle
  is now released a second later instead.

- Reports in the Family space read the adult module bag and so came out empty for every
  child. A module's slice lives under the child there, and the report engine holds the whole
  document rather than the store, so it has to route that itself.
- Opening the app in the Family space with children saved threw on the first module read,
  because nothing selected a child on load. A space with no child at all now says to add one
  rather than asking the store for a slice that cannot resolve.
- A report's audience is a space and a module's is an audience, and the engine compared them
  directly. `parent` never equals `family`, so the Family reports had no contributors.
- Adding a child appeared to work and was never written to disk. `updateFamily` changed the
  document in memory without scheduling the persist that every other writer schedules, so a
  parent could add a child, see it on the page, and find it gone on the next load.

- The report printed the stored code for "overall, compared with before you started" — a
  prescriber would have read `mi` where the monolith reads "much better".
- The thirty-day sleep fixture contained `24:50`, which is not a time. This build rejected
  it and the monolith did not, so every figure drawn from it differed between the two. Bed
  times now wrap past midnight.
- A dose block with no prescription recorded was labelled `medication ?mg` in lower case at
  the head of its own block.
- Downloading a backup from Settings never recorded that one had been taken, so the page
  said "None yet" however many were made, and the fortnightly reminder would have fired
  every time.
- History showed neither focus, mood, rebound nor appetite, and dated each line `2026-09-30`
  rather than `30 Sept, Wed`.

- Startup now unlocks encrypted documents before rendering the shell, imports
  encrypted legacy records without removing their original key, and leaves
  unreadable data in place with a retry screen.
- Medication eligibility is checked both during first run and when enabling a
  tool in Settings. Disabled tools retain their data.
- Today now exposes the existing calendar, prevents future-day selection, and
  keeps the selected logging date across tab changes.
- Stale-tab writes are rejected when another tab has changed the stored
  document, including encryption changes. Web Locks serialize writes where
  available; without them the conflict check is best-effort. Local unsaved
  changes remain available for backup.
- Tapping the selected space keeps its selection active; switching spaces
  preserves Adult records. Lock-screen headings follow the existing typography.
- Restore now applies and persists the complete merged document before confirming
  success, and keeps the confirmation visible after the shell refreshes.
- Failed writes remain visible across navigation, with a retry action that saves
  the current in-memory data. Storage-unavailable warnings survive first run.
- Automatic sleep duration updates onscreen and in storage when times change,
  including after reload. Explicit answers and legacy durations remain untouched.
  Additive `_derived` metadata records automatic values; no existing records are
  rewritten. See ADR-014.

### Migrations

| Versions     | Description                                                                                                                                                                                                                    |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| schema 0 → 1 | Imports a v0 monolith document from `adhd-titration-log-v1`: splits each day into `modules.medication`, `modules.sleep` and `kernel.days`, renames the sleep fields and `lastAppt`, and enables the modules it finds data for. |

### Added

- Passcode settings with an encrypted-backup prerequisite, masked inputs,
  set/change/remove actions, and Lock now. Encryption changes publish only after
  storage accepts the new document; failed changes retain the previous codec.
- Manage tools in Settings: enable/disable, ordering, and separate confirmed
  data deletion. Space selection is available after first run.
- Masked backup passphrases and an explicitly labelled unencrypted backup option
  when browser encryption is unavailable.
- Vite, TypeScript strict and Vitest scaffold, with the PWA and single-file build targets.
- The content security policy, served both as a `<meta>` tag and as real response headers from `deploy/_headers`.
- The kernel date and clock service: logging day, midnight-crossing arithmetic, `nearestPrior` carry.
- The kernel store: document, slices, debounced persist, `localStorage` and host adapters.
- The kernel migration framework and the v0 import.
- Optional passcode encryption at rest and the backup-passphrase primitives, in the envelope format the monolith already used, so a v0 document opens unchanged.
- Backup export and merge-restore: a backup carries every slice, is encrypted with a
  passphrase chosen per export, and restores by merging rather than replacing.
- The module registry, validating every manifest at registration: tier and Library entry,
  the forty-second check-in budget, reserved medication field ids outside the Adult space,
  and what a child module may contribute.
- The design system's stylesheets — tokens, base and print — ported from the reference
  implementation, with a contrast check that fails the build if a text-on-surface pair
  drops below 4.5:1.
- Every shared UI primitive in `src/kernel/ui/`: scales, chips, follow-up detail rows,
  inputs, the calendar, cards, link rows, the nag, the mirror, and the Family space's
  positive-only reward chart and parent gate.
- The shell: first run, the choice between the Adult and Family spaces, the four tabs,
  the off-tab page pattern, and settings with backup and restore.
- The Today assembler: one check-in built from whatever is turned on, with carry rules,
  follow-ups that stay hidden until wanted, and the ninety-second budget.
- The sleep module, Tier B: bed and wake times, hours filled in from them, night-quality
  chips with a follow-up on how long it took to drop off, its own history and its section
  of the clinical report.
- The medication log, Tier A supporting: the prescription carried forward, adherence,
  focus and mood, cover, side effects with severity asked only once one is ticked, its own
  history, and the "where things stand" and side-effect sections of the clinical report.
- Wins, misses and the day's note as kernel fields, filled in at the end of the check-in
  and readable by any report, so a person who logs only sleep still records them.
- The reports engine: the kernel owns the header (what the record is about, the dates, the
  coverage), the footer ("about this record", the questions for the appointment), the
  ordering of sections by weight, the print stylesheet and the plain-text export. Modules
  supply only the sections in between, and may offer the frame short phrases it cannot work
  out for itself. See `docs/decisions/ADR-012-report-frame-contributions.md`.
- The clinical report itself, reachable from Records: the range to cover, the person's own
  overall word, a list of questions that prints at the end, "I have had the appointment",
  Print, and Copy as text.
- The chart primitives — the stair chart, the day timeline and the severity grid — in the
  design system alongside the palette they draw with, so no module draws its own.
- The shared day timeline: one row per day on a 6pm-to-6pm clock, drawn by the kernel from
  every module that puts something on it. Sleep draws its band, medication draws its cover,
  its dose ticks and its rebound dots, and neither knows the other exists. A person logging
  only sleep still gets the chart. See `docs/decisions/ADR-013-shared-day-timeline.md`.
- The remaining clinical sections: dose over time with a rolling average of focus, how each
  dose performed against the person's own before-medication baseline, and the side-effect
  severity grid above the table it already had.
- Report parity against the v0 monolith: the same thirty-day dataset is read by the monolith
  running in jsdom and by this build through the v0 import, and their reports, history lines
  and text exports are compared. Every deliberate difference is named in a register in the
  test with its reason, and the register says how many are still open rather than implying
  parity that does not exist yet.
- Prettier, pinned to the house style, with `npm run check` failing on unformatted code.
  Formatting was drifting between contributors because nothing checked it.
- CI running `npm run check`, the test suites and both builds on every push.
