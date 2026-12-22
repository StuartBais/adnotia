# ADR-056: The site opens the prototype

Status: accepted, the owner's decision, 22 December 2026 · Amends ADR-036 ·
Follows ADR-043 and ADR-047

## Context

`adnotia.com` opened a welcome page for the first build, and sent anyone with a
record on to `/app/`. The prototype of the phone app sat at `/bench/`, linked
from nowhere. ADR-043 withdraws the first build in favour of the phone app. The
owner has asked for the prototype to be what is live.

## Decision

**`/` sends everyone to `/bench/`.** The redirect in the welcome page's head no
longer looks at what is stored. It would have sent anyone who had used the first
build past the prototype. A link that matches nothing lands on the prototype too.

**The first build stays at `/app/`.** Records made in it are kept under its own
key, and the prototype reads none of them. It has no medication log, no report
and no Family. Taking `/app/` down would put a person's record out of reach. An
installed copy still opens there, and it still works offline.

**The prototype links to it.** About this prototype says the first version is
still there, with anything kept in it, and opens it. Without that, somebody with
a record who typed the site's address would find it gone.

**The welcome page stays at `/?welcome`.** It describes the first build, and its
buttons still open the first build.

## Consequences

- The prototype still says it is a prototype. It still
  stores without a passcode, needs a connection to open, and asks search engines
  not to list it. The site may drop out of search results while it is the front
  door.
- Nothing moves in storage, so undoing this is one line in `index.html`.
- Withdrawing `/app/` later needs its own record, with a way for people to take
  their data out first.

## Note, 22 December 2026: two things the first day showed

**It did not show for the owner.** Two causes were found. The first build's
offline worker waited for every tab to close before a new one took over, and a
phone keeps tabs open for weeks. A worker from before the prototype existed knew
nothing of `/bench/` and answered it with the first build, visit after visit. The
worker now takes over at once, the front page brings an old one up to date before
going on, and `scripts/check-built.mjs` fails a build whose worker would wait.
This was wrong before this decision too: any fix to the first build could fail to
reach somebody who kept a tab open. The other cause is a bookmark or icon for
`/app/`, which still opens the first build, so its development notice now links
to the prototype.

**A new visitor starts on an empty day,** at the owner's word. The example day
showed a stranger somebody else's tasks as though they were their own. It is
still a button in About this prototype. This replaces the plan's "First open"
and answer 45.
