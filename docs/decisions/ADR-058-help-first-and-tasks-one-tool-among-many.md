# ADR-058: Help first, and Tasks is one tool among many

Status: accepted, the owner's decision, 23 December 2026 · Replaces the tabs,
Today and the first open's question of ADR-057 · Amends ADR-047 (five places,
the drawer and capture on every place) and ADR-049 (answers 69, 73, 100, 103)

> **Amended the same day by ADR-059.** A tool's tier stands under its main action, not
> above it, on the page the tool opens on, until the tool has been used.

## Context

The owner tried what ADR-057 made and said: "Still feels like a task app with
tools added to it. It is supposed to be an ADHD helper app that has many tools
that are free to use."

It was one. Two of its four tabs were for tasks. Today was the screen for the
task being done, and the other tools were a row of names above it. The rest of
today's tasks and the button that adds one stood on every screen, whatever tool
was open. Four tools existed; two were tasks and routines, and a routine could
not be run. The first thing anybody saw was a page of evidence with a question
on it.

## Decision

**Home opens the app, and asks what would help.** "What would help right now?",
then five things people with ADHD say, in the first person: "I can't get
started", "My head is full", "I can't settle", "Things slip my mind",
"I'm not sleeping well". Each opens the one tool for it, ready to use. Under them
are the person's own tools, as cards of one size, and the way to help if things
are bad.

**Three tabs: Home, Tools, Learn.** None belongs to a tool. Me stays a pill at the
top of every screen, with help two taps from everywhere.

**Every tool is there from the start, and free.** Tools lists all of them, under
what they are for: getting going, body and mind, and appointments. None has to be
added first. Using one keeps it on Home; What is on Home takes one off again, and
everything written in it stays. There is no first question and no page before the
app. Medication still asks its own question before it turns on.

**Tasks is one of nine.** What was Today is the Tasks tool's own page, with its
lists one tap on, under "All tasks" in its header. The drawer that holds the rest
of today, and capture's button, are inside Tasks and Focus and nowhere else. "My head is full" on Home opens
capture where the person is. What is running stays pinned over every tab, as it
was: that is about now, not about tasks. The Focus timer and a practice stand there
in the same way.

**One clock runs at a time.** Starting the Focus timer, a practice or a task stops
whichever other was running, and the page says so before it is tapped. A routine has
no clock of its own, so running one stops nothing.

**After a quarter of an hour away the app opens on Home.** Sooner than that it opens
where it was. What is running is over the tabs either way.

**Five tools are built, and one is finished.** Focus timer, If-then plans,
Mindfulness, Exercise and Preparing for an assessment take their words, their
rules and their tiers from the first build. Routines can be made, changed and run.

**Learn says how we know.** What the tiers' words mean, what is not here and why,
what seeking an assessment involves, and each tool's own evidence.

**A tool's tier is on its own page, not in a list.** The whole sentence, with
"Every tier here is a proposal.", stands above anything that can be started until
the tool has been used. After that it is under About this tool. A list of tools
carries no tier, so nothing ranks them. This is what answer 103 asked for and
ADR-057 had set aside.

## Where the new records are kept

`domains.timer` holds the Focus timer's stretches, by the day, and `domains.plans`
the if-then plans. Each is absent until something is written in it, so there is no
migration and the schema version stands. A day in any of these logs carries when it
was first written, as `createdAt`. The timer's days merge from a backup as the other
day logs do, and plans merge by id. The stretch or practice now running is part of
the prototype's own state on the device, is never in a backup, and is written down
only when it ends: a stretch of a minute or more as what it came to, a break not at
all, and a practice only when the person says they did it.

## What does not change

- **No guilt.** No card says whether a tool has been used, and nothing is counted,
  added up or missed. The five sentences are things to tap, not a check-in: which
  was tapped is not kept.
- **No diagnosis and no advice.** A sentence opens a tool. Nothing says what a
  person has or should do.
- **Medication's records stay apart,** and only its name is outside its own pages.
- **Nothing makes a request.**
- **Family is not offered yet.** What a child sees needs the owner's approval.

## Tiers

None is new. The Focus timer and If-then plans take the rubric's Tier C, which
names timers and implementation-intention prompts. Mindfulness, Exercise and
Preparing for an assessment have their entries' own. Routines still has none for
adults, and says so.

The entry on "which type are you" quizzes called the ASRS an instrument that is here.
It is not (ADR-023), so the entry now says the app does not include it.

## What it costs

- Somebody who uses Adnotia for tasks is one tap further from them. Something
  running is still one tap away from anywhere.
- An idea in the middle of another tool has no button of its own there. It is two
  taps: Home, then "My head is full".
- Thinking through a problem, which the plan also named, is not built. No tier has
  been given to it.

## Note, 26 December 2026: the order of Home, and what counts as used

`ADR-064-the-light-is-for-every-tool.md` puts "If things are bad right now" directly under
the five sentences, above the tools, so that it stays where it is however many are kept.
A tool counts as used once something is held in it or it has been started, and not
because it was put on Home; one that somebody took off is not put back by being used.
