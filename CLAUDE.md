# Adnotia

Free, open-source, evidence-based tools for adults with ADHD and for parents of children who may have it. Everything runs in the browser. Nothing is ever sent anywhere.

You are building this from design documents that were written before the code. Read them before touching anything. They are the source of truth; when code and docs disagree, the docs win unless an ADR says otherwise.

## Direction changed in November 2026

Read `docs/decisions/ADR-043-a-phone-app-rebuilt-around-shared-domains.md` and `docs/decisions/ADR-044-what-the-research-settled.md` before anything below. The owner has decided to rebuild Adnotia as a phone app around shared domains. Those two records win where this file or the numbered documents disagree, and they supersede hard rules 1, 3 and 6 as they describe. The research behind them is in `reports/` and `research_notes/`. `docs/09-product-brief.md` is the document to build from, and `docs/decisions/ADR-045-the-bookmark-edition-in-charcoal-and-terracotta.md` sets the design direction. `docs/decisions/ADR-047-lantern-with-the-now-capsule.md` replaces its look with Lantern and the Now capsule (`design/lantern/`), and `docs/decisions/ADR-048-lantern-for-the-whole-app.md` draws the rest of the app the same way (`design/lantern/app/`, start at its `index.html`). On 17 December 2026 the owner delegated the answers to the 170 questions these left: `docs/decisions/ADR-049-the-open-questions-answered-by-delegation.md` confirms both records and states the decisions that matter most, every answer is written under its question in `design/lantern/QUESTIONS.md` and stands until the owner overturns it, and `design/lantern/app/CHANGES-FROM-ANSWERS.md` lists the work they imply. `docs/decisions/ADR-058-help-first-and-tasks-one-tool-among-many.md` is how the app opens now: on what would help, with free tools of which Tasks is one. It replaces most of ADR-057. `docs/decisions/ADR-059-a-tool-opens-on-the-thing-you-do.md` is how each tool opens. `docs/decisions/ADR-064-the-light-is-for-every-tool.md` gives every tool one look and says what counts as having used one. `docs/decisions/ADR-061-family-in-the-prototype.md` adds the parent's side of Family, and `docs/decisions/ADR-063-the-screens-a-child-is-handed.md` the screens a child is handed, which the owner approved on 26 December 2026; a word added to them needs asking about again. Tiers, dependencies and anything only a phone can show are still not decided. The older numbered documents describe the first build.

## Read in this order

@docs/00-start-here.md
@docs/03-scope.md
@docs/01-module-contract.md
@docs/02-evidence-rubric.md
@docs/04-family-space.md
@docs/05-architecture.md
@docs/06-data-model.md
@docs/07-design-system.md
@docs/08-roadmap.md

Decisions already made live in `docs/decisions/`. Do not reopen them without writing a new ADR.

Where the work is: the implementation checkpoint at the top of `docs/08-roadmap.md`. It says what is built, what is known to be wrong and not yet fixed, what is waiting on a person, and the next steps as options. Start there, and refresh it when you stop.

## Hard rules — these are not style preferences

1. **No network. Ever.** No `fetch`, no `XMLHttpRequest`, no `sendBeacon`, no WebSocket, no external `<script>`, `<link>`, font or image URL. The CSP in `app/index.html` and in the welcome page at `index.html` both set `connect-src 'none'` and the test harness fails any build that makes a request. If you think a feature needs the network, it does not belong in this project.
2. **Describe, never prescribe.** Nothing shown to a clinician contains *should*, *increase*, *decrease*, *recommend*, or any equivalent. Nothing tells a person whether to take a dose. See `docs/03-scope.md` "Hard exclusions".
3. **No guilt mechanics.** No streaks, badges, points, "you missed N days", or shaming notifications anywhere. The one exception is the parent-configured reward chart in the Family space, and only as specified in `docs/01-module-contract.md`.
4. **No covert assessment.** Anything the app computes about a person is shown to that person first, in the same words. No hidden scoring, no credibility flags. This was considered and rejected; see `docs/decisions/ADR-005-no-covert-assessment.md`.
5. **No medication in the Family space.** The kernel rejects reserved field ids (`dose`, `med`, `times`, `onset`, `woreOff`, `rebound`) outside the Adult space. Do not work around this.
6. **Modules are opt-in and self-contained.** A module owns exactly one state slice and contributes through the contract's named points. No module reads another's slice without a declared dependency.
7. **Every module has a Library entry with a tier and citations.** No tier, no merge. "Evidence-based" as a phrase is reserved for Tier A.

## How to work in this repository

- **Stack:** TypeScript (strict), vanilla DOM, ES modules, Vite. No UI framework in Milestones 0–1. If module boilerplate becomes a real cost later, propose Preact in an ADR rather than adding it quietly.
- **Tests:** Vitest with jsdom. Every module ships `fixtures/` (empty, threeDays, thirtyDays) and a smoke test that renders every contribution against each fixture, runs every migration, and asserts no network call. `npm test` must pass before any commit.
- **`reference/adnotia-v0-monolith.html` is history, not a gate.** It is the working single-file predecessor and the origin of much of the design; the provenance comments through `src/kernel/ui/` point at it. It is no longer executed by any test and nothing is compared against it. The port is finished, and ADR-042 records why keeping a second implementation running was no longer worth what it cost. Read it to understand where something came from. Do not extend it, and do not add code here whose only justification is that the monolith did it that way.
- **Two build outputs, always:** `npm run build` produces the PWA in `dist/`; `npm run build:single` produces `dist-single/adnotia.html`, one self-contained file. Both must work from a fresh clone. See ADR-003.
- **Copy and tone** follow `docs/07-design-system.md` "Voice". Sentence case. No exclamation marks. A missing day is "a day missing", not "you forgot".
- **Accessibility** is not optional: every interactive element keyboard-reachable, `aria-pressed` on toggles, contrast ≥ 4.5:1 checked against the token table.
- **Commits:** small, one concern each, imperative mood. Reference the milestone from `docs/08-roadmap.md` in the body.
- **ADRs:** any decision that changes something in `docs/` gets a new file in `docs/decisions/` before the code lands. Use the existing ADRs as the template.

## When to stop and ask the human

- Anything that would touch the hard rules above.
- Assigning or changing an evidence tier.
- Adding a dependency beyond Vite, TypeScript, Vitest, vite-plugin-pwa and vite-plugin-singlefile.
- Wording that will be printed for a clinician or shown to a child.
- Anything in `docs/04-family-space.md` marked as an open question.

Otherwise, decide, write it down, and keep going.

## Useful commands

```
npm install
npm run dev            # Vite dev server
npm test               # Vitest, all suites
npm run build          # PWA to dist/
npm run build:single   # one-file bundle to dist-single/adnotia.html
npm run check          # format + typecheck + no-network audit + contrast
```

If a command above does not exist yet, Milestone 0 in the roadmap is where it gets created.
