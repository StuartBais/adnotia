# ADR-051: Schema version 3 moves the rebuilt parts into domains

Status: accepted by the owner's delegation, 17 December 2026 (ADR-049) ·
Follows ADR-043, ADR-044 and ADR-046, and answers 151, 131 and 82 in
`design/lantern/QUESTIONS.md` · Adds a section to `06-data-model.md`

## Context

ADR-046 gave the stored document a `domains` object for tasks, routines,
rewards and reminders, and put a child's routines inside the child's profile.
It moved nothing else: "No module data is moved or converted; that happens, if
at all, when each part of the app is rebuilt."

Those parts are now drawn (ADR-048) and are next to be built: the medication
log with its own sleep fields (ADR-044, decision 4), the day logs for sleep,
exercise, mindfulness and preparing for an assessment, and Family's
observation log, first and then, and star chart. `BUILD-PLAN.md` asks for
where they live to be written down before any of that code.

Three things constrain the answer.

- **Medication is read by nothing and reads nothing** (ADR-043, decision 7).
  The first build breaks this in the stored record: the report's wins, misses
  and note are in `kernel.days`, its baseline, overall answer, questions and
  appointment date are in `kernel`, and its sleep band is read from the sleep
  module's slice.
- **A child's profile must delete whole** (`04-family-space.md`), which the
  document has always met by construction.
- **No key is ever dropped** (`06-data-model.md`).

Nobody has data in any format: nothing has been released (ADR-042). Either way
below is cheap now and dear later.

## The two ways

**1. Stay in module slices.** Each rebuilt part keeps `modules.<id>` or
`family.children[<id>].modules.<id>`, and a slice whose shape changes raises
its own `version`. The document stays at version 2.

- For it: no kernel migration; the slice store, the per-module migrations and
  the backup merge work as they are; the first build's interface keeps
  running against the same data while the new one is built beside it.
- Against it: ADR-043 does not keep the module contract, so every rebuilt part
  would sit in a structure whose rules no longer describe it. The document
  would hold two homes for one kind of thing, tasks and routines in `domains`
  and the rest in `modules`. The medication log could not be made
  self-contained without either leaving its fields in `kernel` or moving them
  in a module migration that reaches outside its own slice, which the contract
  forbids. A child's first and then and chart would stay one level further
  from the child's routines than the pages that show them together.

**2. Schema version 3.** The rebuilt parts become domains beside tasks and
routines. Everything about a child lives directly in that child's profile.
One kernel migration moves what exists.

- For it: one home and one set of rules; the medication log holds everything
  its report reads, so "linked to nothing" is true of the record as well as of
  the screens; a child's profile is one flat record; it follows what ADR-046
  already did.
- Against it: a migration to write and test; the first build's interface
  reads the slices and cannot run on a version 3 document, so the code that
  reads each part has to move in the same change as the data.

## Decision

**The document goes to schema version 3**, the second way, as answer 151
leans. Answer 131 follows from it: first and then and the star chart go beside
the child's routines.

**The adult's records.** Under `domains`, beside what version 2 put there:

```json
"domains": {
  "medication": {
    "days": {
      "2026-09-04": {
        "createdAt": "2026-09-04T21:30:00.000Z",
        "med": "Elvanse",
        "dose": "50",
        "bed": "23:40",
        "wake": "07:00",
        "hours": "7.25",
        "win": "…",
        "miss": "…",
        "notes": "…"
      }
    },
    "baseline": { "focus": 2, "mood": 2, "sleep": "6", "note": "" },
    "overall": "mi",
    "questions": [],
    "lastAppointment": "2026-08-14"
  },
  "sleep": { "days": {} },
  "exercise": { "days": {} },
  "mindfulness": { "days": {} },
  "preparation": { "days": {}, "childhood": "" }
}
```

- **`domains.medication` holds everything the log and its report read.** A
  day keeps every field the first build's medication day has, under the same
  names. It gains the log's own night, `bed`, `wake` and `hours`, which are
  the names the sleep tool uses for the same three questions. It gains `win`,
  `miss` and `notes`, the three free-text fields answer 82 put inside the log,
  under the names they have in `kernel.days`. And it carries its own
  `createdAt`, set on first save and never changed, which is what the record's
  own account of how it was kept is counted from.
- **The report's own settings move with it:** `baseline`, `overall`,
  `questions` and `lastAppointment`, out of `kernel`.
- **`domains.sleep`, `exercise`, `mindfulness` and `preparation`** are the
  first build's slices under a new address, each with its `days` and whatever
  else it held.
- A slice that moves loses its `version` key, which the document's
  `schemaVersion` now stands for. It keeps every other key, known or not.
- Each of these is absent until something is written in it. Deleting a tool's
  data removes its key, as deleting a slice did.

**A child's records.** Directly in the profile, beside `routines`:

```json
"family": {
  "children": {
    "c_8f2a": {
      "nickname": "Sam",
      "ageBand": "6-11",
      "createdAt": "2026-09-05T20:40:00.000Z",
      "routines": { "routines": [], "runs": [] },
      "observations": { "days": {} },
      "firstThen": { "first": "Shoes", "then": "Tablet" },
      "chart": { "earns": "…", "points": 3 },
      "modules": {}
    }
  }
}
```

- `observations` is the first build's observation slice. `firstThen` and
  `chart` are the two records of those names from the first build's
  family-routines slice, unchanged in shape. Absent means none.
- Nothing about a child is stored anywhere outside the child's profile.
  Deleting the profile removes all of it, as before.
- The reserved medication names stay refused on the child's side. No key
  named `dose`, `med`, `times`, `onset`, `woreOff` or `rebound` is written
  anywhere under `family`, and a test holds that.

**The 2 to 3 migration** is a pure function and is safe to run twice.

- It moves `modules.medication`, `modules.sleep`, `modules.exercise`,
  `modules.mindfulness` and `modules.preparation` to their places under
  `domains`.
- Where there is a medication slice, it moves `win`, `miss`, `notes` and
  `createdAt` from each day in `kernel.days` into the medication day of the
  same date, making that day if the log has none, and moves `baseline`,
  `overall`, `questions` and `lastAppointment` out of `kernel`. Where there is
  no medication slice, `kernel.days` and those four are left where they are.
- In each child's profile it moves the family-observations slice to
  `observations`, and `firstThen` and `chart` out of the family-routines
  slice.
- Where something is already at the new address, it stands, and only what is
  missing is filled in.
- It drops nothing. A key it does not recognise stays where it was found: in
  the slice that moved, or in `kernel`, `kernel.days`, `modules` or a
  profile's `modules`, which all remain in the document.

**The backup merge** treats the new places as it treated the old. Day records
merge by date, with the backup winning the same date; questions are
deduplicated by text; `baseline` and `lastAppointment` take the more recent;
a child's `firstThen` and `chart` are the backup's where it has them. A
version 2 backup is migrated before it is merged.

## What this does not decide

- **No night is copied between the sleep tool and the medication log.** A
  version 2 document's sleep nights move to `domains.sleep` and stay there.
  The log's own `bed`, `wake` and `hours` start empty. ADR-044 keeps the two
  apart in both directions, and a copy at migration would be the quiet link
  it rules out. A person who had both loses the sleep band on days already
  logged. Nobody has such days.
- **What changes shape is not converted.** The first build's planning slice
  and the routines list in its family-routines slice are different models
  from the tasks and routines of version 2. They stay in `modules`, untouched
  and read by nothing, as ADR-046 left them. Converting them, or deleting
  them, is a later record.
- **What is turned on** stays in `kernel.enabledModules`, under the same
  names, until the shell that reads it is rebuilt.
- **What sits outside the encrypted record** for the Lock Screen and for
  reminders. `BUILD-PLAN.md` asks for that separately.

## Consequences

- `06-data-model.md` gains a "Version 3" section. `SCHEMA_VERSION` does not
  change with this record.
- The migration is written before the code that needs it and ships in the
  same change, as the migration rules require. Until the code that reads each
  part has moved to the new address, the document stays at version 2. The
  first build's check-in, records and report engine read the old places, so
  each is moved or retired in that change, not after it.
- An older build that meets a version 3 document hands it back untouched.
- The record-quality lines of the clinician's report are counted from the
  medication day's own `createdAt`. The words do not change.
- One point for the owner to see. The first build stamps
  `kernel.days[date].createdAt` on any save from Today, so the migration as
  written gives the log a day on a date where only another tool was saved,
  holding nothing but that time. Such a day does not count toward coverage,
  and this is what the first build's record-quality lines already count from.
  The alternative is to carry `createdAt` only onto dates that have a
  medication day, a win, a miss or a note. Nobody has data yet, so it can be
  settled when the migration is written.
- The migration needs tests from version 1 and from version 2, with and
  without a medication slice, with a child's profile, run twice, and with
  unknown keys at every level it touches.

## Note, 22 December 2026: written

The migration and the code that reads the new places are in one change, and
`SCHEMA_VERSION` is 3. Four things were settled in writing it.

- **`createdAt` alone does not make a day.** Of the two ways left open above,
  the second: the migration carries it only onto a date that has a medication
  day, a win, a miss or a note. A date holding only a time stays in `kernel`.
- **Without a medication log, nothing leaves `kernel`.** The wins, misses,
  notes, questions and settings move when there is a log to hold them. If the
  log is turned on later, they move as its first entry is written. Deleting
  the log's data deletes them with it.
- **Where both places hold a different answer**, the one in the domain stands
  and the other is left where it was, so nothing is dropped.
- **The family-routines slice is split.** Its first and then, and its chart,
  are in the profile. Its routines list stays in the profile's `modules`, as
  this record said, and the first build goes on reading it there.

The clinician's report now counts only days in the modules that have a section
in it, so a day used only for Sleep or Preparation does not widen its dates or
its coverage. The other reports take nothing from the medication log.

## Note, 26 December 2026: a late day keeps the usual time beside it

In the prototype a day marked late may hold `late: [{ usual, at }]`, so that the time a
person usually takes it is what is carried to the next day, and the time they took it is
what that day says. `times` on the day is unchanged in meaning. There is no migration and
no new schema version. See `ADR-064-the-light-is-for-every-tool.md`.
