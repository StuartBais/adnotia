# ADR-062: The text follows the phone's own size

Status: accepted, by the owner's request, 26 December 2026 · Builds answer 148 of
`design/lantern/QUESTIONS.md` as far as a web page can · Departs from section 8 of
`design/lantern/SPEC.md` in five places, below

## Context

The product brief says the app's text follows the phone's text size. Answer 148 made it a
condition of the build route: if a wrapped web page cannot do it, the app is written in
React Native instead. The type in the prototype was already tied to the phone's setting.
The layout was not, so at a larger size words were cut and buttons left the screen, and
trying it on the phone would have shown a broken page rather than an answer.

## Decision

**Every size of type is a multiple of one length, and that length is the phone's.** On an
iPhone it comes from Apple's own body text style. In Chrome on Android the page asks for the
system's text scale. Nothing in the app sets it, and there is no text size setting of ours.

**The layout follows the room there is, not the setting.** What matters is how wide the
screen is measured in the person's own letters. Under about 300 of them the page takes one
larger layout, and under about 250 another. A big phone at a large size and a small phone at
an ordinary one are the same case.

**It stops at about twice the ordinary size.** Past that a page would hold a few words at a
time. The limit is where the largest layout still holds: 1.6 times on a phone 320 wide, 1.95
at 390 and 2.15 at 430. Apple's largest setting is about three times. About this prototype
says that it stops.

## Where it differs from the specification

- **The limit above.** The specification has everything but the step follow the system to
  its largest size.
- **The switcher on Tasks is two rows of two,** and not one button that opens a list. All
  four stay one tap away.
- **The tabs and the two pills at the top stop at 1.3 times** on both phones. They are read
  once and learned, and larger they take the room the page needs.
- **The capsule grows past 88** above 1.57 times, rather than cutting its second line.
- **In Focus at the larger layout the clock scrolls with the rest.** Pinned, it left one line
  of the step showing.

## The other way

**Leave it until a phone has been tried.** The answer would have been "the layout breaks",
which was known already and says nothing about the route.

**A text size setting in the app.** It would work everywhere and be one more thing to find.
The phone has one, and somebody who needs it has already set it.

## Consequences

- Nothing about the route is decided by this. It still needs the largest text size set on a
  real iPhone (148): what a browser on a computer can do is set the length by hand.
- Looked at in Chromium at 1.35 and 1.6 times on phones 320 and 390 wide, and at the limit
  on 390 and 430. On 71 pages at four sizes nothing is wider than the screen. No button is
  out of reach and no words lie over others on the screens that were measured.
- Bold Text does not reach a web page. Answer 148 accepted that.
