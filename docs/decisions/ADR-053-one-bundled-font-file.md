# ADR-053: One bundled font file

Status: accepted by the owner's delegation, 17 December 2026 (ADR-049) ·
Follows ADR-047 and answers 44 and 159 in `design/lantern/QUESTIONS.md` ·
Amends the Typography section of `07-design-system.md`

## Context

`07-design-system.md` says: "Two families, system-provided, no font files."
`05-architecture.md` says the same: "Fonts are system stacks; there are no
font files." Both describe the first build, and both were written when a font
file meant either a request to somebody else's server or weight in a
single-file build.

ADR-047 chose Lantern, whose one face is Instrument Sans, and vendored the
file into the prototype as a trial with the typeface still marked proposed.
Every size and fit in `design/lantern/SPEC.md`, section 8, and the width of
the Now capsule are measured in it. Answer 44 keeps it.

A font file is not a dependency in the sense `CLAUDE.md` lists: nothing is
installed and nothing runs. It is still a third party's work shipped inside
the app, under a licence, so it is written down here.

## Decision

**The phone app bundles one font file: Instrument Sans, as a single variable
file with its width and weight axes, under the SIL Open Font License 1.1, with
the licence text shipped beside it.**

- **Nothing is requested for it.** The file is part of the app and is loaded
  from the app's own files. The rule that the app's own code makes no request
  is untouched, and the check that enforces it stays as it is.
- **The system's sans stays as the fallback**, so no screen is ever blank and
  a loading fault shows as the wrong face, not as missing words.
- **The clinician's sheet does not use it** (answer 159). On paper and shown
  on the phone, the sheet's body is the system's sans and its headings are
  the serif stack of `07-design-system.md`, as the first build prints it. The
  observations sheet follows the same rule. A clinician's document does not
  change face, or carry a bundled font, for a look still on trial.
- **The child's printed schedule may use it.** It is not a clinician's page.
- The file's source, version, checksum and size are recorded where the file
  is, as ADR-047's note of November 2026 does for the prototype's copy. A
  change of file is a change to that record.

It stays subject to phone check 42: that Today is set in this face in a
browser tab and from the home screen. If it is not, that is a loading fault to
mend, not a reason to change the decision.

## What this does not decide

- A second font file. One is the limit this record sets; another face, or
  another subset for other scripts, is a new record.
- The first build's app at `/app/`, which keeps its system stacks and its
  test that the serif appears only on the report sheet.

## Consequences

- `07-design-system.md` carries a dated note under Typography. The sentence
  "no font files" stands for the first build and for the clinician's sheet.
- `05-architecture.md` still says there are no font files. It describes the
  first build and is not edited by this record.
- The font is the largest single thing the prototype serves: 55.8 kB of a
  150 kB budget, as ADR-047 measured. A wrapped app carries it once, on the
  phone.
- The licence must travel with every copy of the app, in the store builds as
  it does on the site.
