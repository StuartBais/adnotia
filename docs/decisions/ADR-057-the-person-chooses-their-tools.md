# ADR-057: The person chooses their tools

Status: accepted, the owner's decision, 22 December 2026 · Amends ADR-043
(decision 7, where Medication sits), ADR-047, ADR-048 and ADR-049 (answers 69,
83, 84, 100 and 113) · The first question, the tabs that come and go and the row of
tools on Today are replaced by ADR-058, 23 December 2026

## Context

The owner tried the prototype and asked why the medication log was hidden. Then:
"It should be useful for all the select tools the user wants and easy to find
all the tools selected or chosen. Not just a task app."

The prototype was a task app. Three of its four tabs were about tasks, Today
could show nothing else, and the other tools were one tab of stubs and a row in
Me. Someone who wanted a sleep record and a medication log opened an app about
tasks every day.

## Decision

**The first open asks one question.** "What would you like help with?" Any number
can be picked, and it can be skipped. It is not asked again. Somebody who already
has something in the app is not asked; they keep Tasks and Routines, and
Medication if it was on.

**The Library tab becomes Tools.** The tools the person has come first, one tap
from open. Under them are the ones they have not added, then the pages about
evidence. The page that asked the question is there too, to add or remove a tool
at any time. A tool taken away keeps everything written in it.

**The app is made of what was chosen.** Tasks and Routines have their tabs while
they are chosen and not otherwise. Capture goes with Tasks, because it writes to
the inbox. Today and Tools are always there.

**Today opens the chosen tools that keep a day.** Sleep and Medication, for now.
Each is its name and nothing else, and opens today's entry. With Tasks they are a
row above the lantern. Without it they are what Today is.

**Medication leaves Me.** It is on Tools with the rest, and on Today once it is
on. It still asks its own question before it turns on.

**A tier is read before a tool is added,** in the rubric's words, with "Every tier
here is a proposal." Tasks takes the wording of the rubric's Tier C, whose
examples name timers and task-breaking. Nobody has given Routines a tier for
adults, and the app says that rather than choosing one.

## What does not change

- **Medication's records stay apart.** No tool reads them and the log reads no
  other tool. A night is written in one or the other and never copied. Only where
  the log is opened from has moved.
- **No tool on Today says whether it has been filled in.** There is no mark, no
  count, no value and no reminder. A tool not chosen is never named there.
- **Nothing about a dose is outside the log's own pages.**
- **Me holds help, Settings and About.** Help is still two taps from everywhere,
  including from the first question.
- **Family is not offered yet.** What a child sees needs the owner's approval.

## What it costs

- The word "Medication" is on Today for somebody who has turned the log on, where
  a person glancing at the phone can read it. Answer 83 had kept it off for that
  reason, at three taps a day. The owner has chosen the shorter way.
- First run asked for nothing before. It now asks one thing, which can be skipped.
- Skipping leaves an app with nothing in it but the way to add something. The
  other choice was to put Tasks there, and that is the app this replaces.
- Today while a task is paused has six things to choose from once a tool is on
  it, one over the five of Lantern's section 3. Taking the row away while a task
  is on would leave the tools hard to find at the moment somebody wants to note
  something and go back, so it stays. No other screen is over.

## Status of what is offered

Only tools that work are offered. Mindfulness, Exercise, Thinking tools and
Preparing for an assessment are named as still being built, in one sentence. A
routine can be looked at but not run yet, and its entry says so.
