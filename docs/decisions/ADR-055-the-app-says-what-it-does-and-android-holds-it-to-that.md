# ADR-055: The app says what it does, and Android holds it to that

Status: accepted by the owner's delegation, 17 December 2026 (ADR-049) ·
Follows ADR-043 and ADR-044, and answers 67, 113, 154 and 155 in
`design/lantern/QUESTIONS.md` · Amends `09-product-brief.md`

## Context

ADR-043 reworded the first hard rule for a phone app: the app's own code
makes no request, and "your data never leaves the device". The brief opens
with "Everything a person enters stays on their phone."

Both sentences state an outcome, and the app does not control the outcome.

- ADR-044 has the app ask the phone to leave its data out of the phone's own
  cloud backup. That is a request, and the phone may not honour it.
- Whether the data travels when a person moves from one phone to another has
  not been verified on either platform.
- The app now has ways for something to leave by the person's own hand: a
  backup saved through the share sheet, a printed sheet, dial links and links
  out. The first build's "Nothing is sent anywhere." and "there is nothing in
  the app that could send it" are no longer exact.
- The next system update can change what the phone does with an app's files.

Privacy wording is the one kind this project cannot afford to have wrong.

Two questions about Android came with the build plan. Android can enforce "no
request" by leaving out the internet permission, but Google's purchase library
may need that permission. And on recent versions of Android an app must be
granted the right to fire an alarm at an exact minute, which may be refused.

## Decision

**1. Privacy wording says what the app does, and never states the outcome**
(answer 67). This stays the rule after the build has been checked on both
platforms.

- The brief's "Everything a person enters stays on their phone" becomes
  "Adnotia keeps what a person enters on their phone and sends it nowhere."
- The brief's replacement for the first build's sentence becomes "Adnotia
  sends nothing anywhere", which is the sentence answer 67 gives the lock.
  "The app's own code makes no request" is kept.
- Where the brief says the opt-out from cloud backup keeps a claim "true", it
  says instead that the opt-out is a request and that the app claims only what
  it does itself.
- The sentences for the lock and for About are in answers 67 and 113 and are
  made where those screens are built. This record changes no string in `src/`.

**2. Android ships without the internet permission** (answer 154). A check in
the build reads the finished app's permission list and fails if the internet
permission is there. If Google's purchase library needs it, the permission
wins and there are no paid extensions on Android until that changes.
Everything in the original scope is free on both platforms either way, so
nothing a person needs is lost.

**3. A reminder on Android may come at about that time** (answer 155). The app
asks for exact timing at the moment a person sets their first timed reminder,
and not before. If that is refused or unavailable, the reminder is described
as coming at about that time, and the app never promises the minute. How late
"about" is must be measured on a real Android phone before the words are
fixed.

## What this does not decide

- The words a person reads for "about that time". They are proposed when the
  delay has been measured.
- Whether paid extensions exist at all, or what they are.
- `03-scope.md`'s privacy commitments, which describe the first build in a
  browser and are replaced by the brief where the brief says so.
- ADR-043 and ADR-044, which are left as written. Where they say "your data
  never leaves the device", this record is the later one.

## Consequences

- `09-product-brief.md` is edited in its opening, its list of what changed
  from `03-scope.md`, Alerts, and The phone.
- The store listing, when it is written, is held to the same rule.
- Paid extensions may be iOS-only for a time. The listing and About say what
  is paid only once something paid exists (answer 113).
- The exact-alarm request is one more thing a person is asked. It is asked
  once, when it is needed, and a refusal costs only the promise of the minute.
