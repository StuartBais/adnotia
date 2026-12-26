# Review packet: Family's new wording, the parent's side

Written by hand, 26 December 2026, with ADR-061. Almost everything Family says to a
parent is the first build's, read from the same place. These are the lines it did not
have. All of them are in the app now as proposals, and each can be changed in one place:
`src/app/family-words.ts` unless said otherwise. Nothing here is shown to a child, and
nothing here is printed for a clinician.

## New lines

| Where | What it says |
|---|---|
| Tools, over Family | For a child you look after |
| Tools and Home, under Family | Notes for an appointment, routines, and a star chart |
| Family, a name | Add a child · To read · About these tools |
| A child's page, the fold at the foot | Their name and age, or remove them · Remove Sam |
| A child's page, under What we have noticed | Dated, specific notes about your child, for an appointment |
| What we have noticed, the fold | What came before, and what helped · Only if there is something to say |
| For the appointment | Which days · Nothing is written down in these days. · Copied. Paste it into an email, or wherever it needs to go. |
| Routines | Make a routine · No steps yet · Add the first step, and the rest in the order they happen. |
| A routine, the fold | Its name and when, or delete it |
| A routine, when it happens | When does it happen? · At a time · After something else · What time? · After what? · After tea (an example) |
| The printed schedule's row | Print the schedule · On paper, for the fridge or the bedroom door. |
| First and then | Something to get done, then something they want. |
| Star chart | No stars yet. · The reward: Choosing Friday's film · Change the chart · What earns a star, how many, and the reward |
| Adding a child | A nickname is fine. It labels their tools, and it is on the schedule if you print one. · A nickname and an age band, and nothing else. |
| A child's page, under First and then | First Shoes, then Tablet. |
| Restoring a backup (`keep-words.ts`) | Restoring adds to what is here rather than replacing it. Where the same day's answers or the same task are in both, the backup's are the ones kept. Things added to a day one at a time, such as a note, are kept from both. · With a child here: A child's name, age, first and then, and star chart stay as they are here. |
| Restoring, when the file opened and could not be read | Something in that backup could not be read. Nothing has changed. |
| Settings, Your data (`keep-words.ts`) | What is written about a child is deleted on the child's page, in Family. |

## Sentences of the first build that are cut short

Each spoke of a screen a parent hands to a child. That screen is not in the prototype, so
the sentence would not be true. They come back with it.

| Where | What is left out |
|---|---|
| First and then | The second sentence, about showing it to the child |
| About these tools, Routines and the chart, What it is | The last sentence, about the handed-over screen |
| If things are bad right now, the lines for a child | The first sentence, which says the page is not on the child's screen |

One label loses two words for the same reason: the tier for aids on their own names no
visual timer, because Family has none until those screens are in.

## Sentences of the first build that are corrected

An independent review of this part read what it says beside `docs/04-family-space.md`.
These said more than that document does, or something it does not. They are changed in
both builds, and a second reader has not seen the new ones either.

| Where | It said | It says |
|---|---|---|
| Star chart, and its entry | Charts that take points away work less well and feel worse, so this one only ever adds. | This chart only ever adds. |
| Saying what you noticed | The half that does the work · one of the two components most strongly associated with things improving | One of the two parts of parent training most associated with less negative parenting |
| Routines and the chart, the entry | The two components most associated with things improving | The two components most associated with less negative parenting |
| The same entry | A tier for a sleep routine, with nothing about sleep | What the two trials of a short sleep programme found, with both references, and that a bedtime routine is one you name Bedtime |
| If they are thirteen or older | The free self-report scales for adolescents are proprietary · most clinicians use | The self-report scales for adolescents are proprietary · many clinicians use |

"Saying what you noticed" also shows its tier and its reference now, as the other pages
to read do. Neither is new: both are the entry's.

In the first build, four mentions of "in this space" and of the adult log and the Library's
form are taken out of the guidance pages and the notes' entry (answer 78). Nothing was
added to them.

## The sheet for an appointment

It follows ADR-052, by deletion only (answers 164 and 165): no "patient", no count of days
without an entry, no footer about record quality, and "a self-kept log" where it said
"daily log". It carries no name and no age.

## Still for a person

- A clinician has not read "If they are under six", "If they are thirteen or older" or
  "What an assessment involves".
- A second reader has not confirmed any tier (`claims.md`, and part 1 of
  `notes-from-the-answers.md`).
- The numbers for a child have not been confirmed (`crisis-numbers.md`).
