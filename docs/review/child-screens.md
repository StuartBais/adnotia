# Review packet: the screens a child is handed

Written by hand, 26 December 2026, with ADR-063. For the owner. **None of this is live.** It
is on a branch and an open pull request, and goes no further until you have looked at it and
said yes.

To try it, open the preview link on the pull request, set a passcode under Me, Settings, add a
child in Family, and tap "Hand to" and their name. The preview keeps its own data, apart from
`adnotia.com`.

![The parent's page, the four rows and the timer](pictures/child-screens-1.png)

![The lists, first and then, the stars, and giving it back](pictures/child-screens-2.png)

## Every word a child can see

All of it is the first build's, unchanged, and answer 170 carried it over. The numbers are the
pictures'.

| Where | Words |
|---|---|
| On every screen | Give it back · the child's nickname |
| The four (1) | Timer · What is happening · First and then · Your stars |
| Timer (3 to 6) | How long? · 1 min · 2 min · 5 min · 10 min · 20 min · Start · Pause · Resume · Reset · Time is up. |
| What is happening (8, 11) | The parent's own words · Nothing on the list. |
| First and then (9, 12) | First · Then · the parent's own words · Nothing set. |
| Your stars (10, 13) | 2 of 5 so far. · No stars yet. |
| Giving it back (14 to 16) | Enter your code to give the phone back. · Continue · That code did not match. Try again. |

A screen reader also says "Back to Sam", "Parent code" for the field, "4:12 remaining" for the
timer and "2 stars" for the row of them. The first and the last are new. The other two are the
first build's.

## What is new since the first build

Each was answered on your behalf in December, and each is a thing a child sees:

1. The nickname is on the back button (166).
2. The Timer row shows the time left while a timer runs (167), and "Time is up." when it ends.
   The answer was about the time. The words on that row are the timer's own, moved there.
3. A dot stands beside each step (168).

## What a parent is told, above the four tools

Proposed, and yours to change. The first sentence is from the drawings, and the last is answer
119's.

> Getting back out needs your code. Adnotia cannot lock the phone itself. Giving it back needs
> your passcode, typed.

And only while a task is running: "Your timer pauses while they have it."

## What to know before saying yes

- **A child can still leave the app itself.** No web page and no app can hold the phone. On an
  iPhone, Guided Access can, and it is the parent who turns it on.
- **If the passcode is forgotten while a child has the phone,** the button that deletes
  everything and starts again is not offered until the next day, after four in the morning.
  That keeps it away from the child.
- **The way back takes a second or so,** because everything is encrypted while they have it.
- Nobody has tried it on a phone, with a screen reader, or with a child. The roadmap's own test
  is that a child can use it without help.

## The question

Is this what a child should be handed, in these words? A yes puts it live. A no, or a yes with
changes, costs nothing: everything else in Family already works without it.
