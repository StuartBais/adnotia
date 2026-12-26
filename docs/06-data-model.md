# Adnotia data model

Status: draft 0.1 · September 2026

## One document

Everything a person has is one JSON document. It is persisted whole on every debounced write, encrypted whole if a passcode is set, and exported whole in a backup. There are no partial writes and no secondary stores. One key beside
it says that the phone has been handed to a child and not given back: a day, and the passcode's
salt. It says nothing about anybody and is not in a backup. See
`decisions/ADR-063-the-screens-a-child-is-handed.md`.

```json
{
  "schemaVersion": 1,
  "createdAt": "2026-09-05T20:12:00.000Z",
  "space": "adult",

  "kernel": {
    "enabledModules": ["medication", "sleep"],
    "moduleOrder": ["medication", "sleep"],
    "lastBackup": "2026-09-01",
    "lastAppointment": "2026-08-14",
    "overall": "mi",
    "baseline": { "focus": 2, "mood": 2, "sleep": "6", "note": "" },
    "questions": [{ "id": "q1", "text": "…", "added": "2026-09-01" }],
    "days": {
      "2026-09-04": {
        "win": "…",
        "miss": "…",
        "createdAt": "2026-09-04T21:30:00.000Z"
      }
    },
    "settings": { "passcodeEnabled": false }
  },

  "modules": {
    "medication": {
      "version": 3,
      "days": {
        "2026-09-04": {
          "med": "Elvanse",
          "dose": "50",
          "unit": "mg",
          "times": ["08:00"],
          "adherence": "ontime",
          "focus": 4,
          "mood": 3,
          "onset": "09:30",
          "woreOff": "16:30",
          "rebound": "mild",
          "reboundTime": "17:00",
          "appetite": "reduced",
          "heart": "fine",
          "side": ["dry"],
          "detail": {
            "dry": { "sev": "mild", "time": "11:00", "note": "" }
          }
        }
      }
    },
    "sleep": {
      "version": 1,
      "days": {
        "2026-09-04": {
          "bed": "23:40",
          "wake": "07:00",
          "hours": "7.25",
          "quality": ["latency"],
          "latency": "45",
          "note": ""
        }
      }
    }
  },

  "family": {
    "children": {
      "c_8f2a": {
        "nickname": "Sam",
        "ageBand": "6-11",
        "createdAt": "2026-09-05T20:40:00.000Z",
        "modules": {
          "family-observations": { "version": 1, "entries": [] },
          "family-routines": { "version": 1, "schedules": {}, "chart": {} }
        }
      }
    }
  }
}
```

## Rules

- **Kernel fields** are owned by the kernel. Modules read `kernel.days` for wins and misses and `kernel.baseline` through the report context; they never write to `kernel`.
- **A module slice** is whatever the module puts under its id, plus `version`, which the kernel sets on creation and the module's `migrate` raises. Daily data goes under `days[<ISO date>]`, because the Today assembler writes there and `records` and `reports` read from there. Anything else in the slice is the module's business.
- **Dates** are local calendar dates as `YYYY-MM-DD`. The "logging day" is the calendar day except before 04:00, when it is the previous day. Times of day are `HH:MM` 24-hour strings. Timestamps are ISO 8601 with offset.
- **`createdAt`** on a day record is set on first save and never changed. It is what the record-quality footer uses to distinguish same-day entries from backfilled ones.
- **Unknown keys are preserved.** The store, the migrations and the backup merge all copy keys they do not recognise. A backup from a newer build restored on an older build keeps the newer module's data intact and untouched.
- **Deleting** a module's data removes `modules.<id>` (or `family.children[p].modules.<id>`) entirely. Disabling leaves it in place. Deleting a child profile removes `family.children[p]` entirely.

## Reserved field ids

The Today assembler reserves `_derived` within a module day record for a map of
field ids to their last automatically calculated values. This distinguishes
editable calculations from manual answers across reloads and backups. Records
without it retain their existing values without guessing their origin. It is
not report content. See `decisions/ADR-014-derived-value-provenance.md`.

Outside `audience: "adult"` modules the kernel rejects these `today` field ids at registration: `dose`, `med`, `times`, `onset`, `woreOff`, `rebound`. This is the mechanical form of "no medication in the Family space".

## Encryption envelope

When a passcode is set, `localStorage["adnotia-v1"]` holds this instead of the document:

```json
{
  "enc": 1,
  "v": 2,
  "kdf": "PBKDF2-SHA256",
  "iter": 1200000,
  "salt": "<base64 16 bytes>",
  "iv": "<base64 12 bytes>",
  "ct": "<base64>"
}
```

- `v: 2` since ADR-041. `v`, `kdf`, `iter` and `salt` are passed to AES-GCM as
  `additionalData`, so the header is authenticated with the ciphertext and
  editing any of them fails decryption. Without it, `iter` — the number that
  decides how expensive an attack is — was a field the attacker could edit.
- There is no `v: 1`. It had no bound header, and ADR-042 removed the reader for
  it before release, while no data anywhere was in that format. Every envelope
  this build will ever open is authenticated, with no exception to reason about.

- Key: PBKDF2-SHA256 over the UTF-8 passcode with the stored salt and iteration count, output an AES-GCM-256 key, non-extractable.
- Every write uses a fresh IV. The salt changes only when the passcode changes.
- The same envelope shape is used for backup files, with a separate salt and a key derived from the backup passphrase. A backup file is recognisable by `enc: 1`; a plain backup is the raw document.
- Iteration count is stored so it can be raised in future without breaking old data.

## Backup file

`10-backup-format.md` specifies the file byte by byte, with fixed files to test
against. Filename `adnotia-YYYY-MM-DD.json`. Content is either the raw document (only if encryption is unavailable in the browser, and the UI says so) or the envelope above. Restore:

1. Detect envelope; if present, ask for the passphrase and decrypt. Wrong passphrase changes nothing.
2. Run kernel migration on the restored document to the current `schemaVersion`.
3. **Merge, do not replace.** For each module slice and each child profile, day records and entries from the backup overwrite same-key records in the live document; everything else is unioned. Questions are deduplicated by text. `lastBackup`, `lastAppointment` and `baseline` take the more recent value where both exist. Two exceptions since December 2026 (`decisions/ADR-061-family-in-the-prototype.md`): a day that holds a list of entries with ids is joined by id, so nothing written since the file was made is lost, and a child who is already here keeps the name, age band, first and then, and star chart they have here.
4. Run every enabled module's `migrate`.
5. Report counts: entries added, entries updated, profiles added.

Merging rather than replacing is what makes "restore onto a second device" and "restore after a partial data loss" both safe.

## Version 2: the shared domains

From `schemaVersion` 2 the document also carries `domains`: the adult's tasks,
routines and their runs, reward settings, completions and reminders. A child's
routines live inside the child's profile at `family.children[<id>].routines`,
so deleting a profile still removes everything about the child. Backups merge
these by `id`; completions are unioned; reward settings on the device stand.
See `decisions/ADR-046-schema-version-2-adds-the-shared-domains.md`.

## Version 3: the rebuilt parts

Decided and written December 2026. The example at the top of this document is
version 1's shape; these are the places the current build reads and writes. See
`decisions/ADR-051-schema-version-3-moves-the-rebuilt-parts-into-domains.md`,
which sets out the other way first.

From `schemaVersion` 3 the parts of the app rebuilt after ADR-043 are domains
too, and `modules` is no longer where anything new is written.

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
  "preparation": { "days": {}, "childhood": "" },
  "timer": { "days": {} },
  "plans": [{ "id": "p1", "cue": "…", "action": "…", "createdAt": "…" }]
}
```

- **The medication log holds everything its report reads**, and nothing else
  reads it. A day keeps the first build's fields under their own names and
  gains the log's own night (`bed`, `wake`, `hours`), the three free-text
  fields that were the kernel's (`win`, `miss`, `notes`), and its own
  `createdAt`. The baseline, the overall answer, the questions and the
  appointment date move out of `kernel` to sit with it.
- **A night is never copied** between `domains.sleep` and the medication log,
  in either direction, at migration or afterwards (ADR-044, decision 4).
- **The day logs** keep the shape their slices had, less `version`. A day carries
  `createdAt`, set when it is first written, as the medication log's does.
- **The Focus timer's days and the if-then plans** were added on 23 December 2026
  (ADR-058), with no migration: both are absent until something is written.
  `timer.days[<date>].stretches` lists what each stretch came to. A clock still
  running is not in the document's domains and not in a backup.
- **Optional since 26 December 2026** (ADR-064), with no migration. A day in
  `medication.days` marked late may hold `late: [{ usual, at }]`: `usual` is the time
  carried to other days, `at` the time given, empty until it is. `times` on that day is
  still what was taken, and still what the sheet prints. A restore that brings a day's
  `times` from a file with no `late` drops the `late` that was here, since the two could
  disagree. A routine's run may hold `place`, the step it has moved on to; it goes when the
  run ends.
- **Everything about a child is directly in the child's profile:**
  `family.children[<id>].observations`, `.firstThen` and `.chart`, beside
  `.routines`. Deleting the profile still removes all of it.
- Each is absent until something is written in it, and deleting a tool's data
  removes its key.
- **The 2 to 3 migration** moves what exists to these places, lets anything
  already there stand, and leaves every key it does not recognise where it
  found it. `kernel`, `kernel.days`, `modules` and a profile's `modules` stay
  in the document. The first build's planning slice and the routines list in
  its family-routines slice are not converted; they stay where they are, read
  by nothing.
- Backups merge these as they merged the slices: day records by date,
  questions by text, plans by `id`, the more recent baseline and appointment date.

## Migration rules

- `schemaVersion` migrations are pure functions `(doc) => doc`, applied in order, tested pairwise from every historical version. Version 1 is the shape above.
- Module migrations are `(slice, fromVersion) => slice`, the same way.
- A migration may rename or restructure but never drops a key it does not recognise.
- A migration is written before the code that needs it, and shipped in the same release.
- `CHANGELOG.md` lists every migration with the version pair and a one-line description.

## The v0 monolith mapping

Removed. There was one, from the predecessor's flat `entries` shape under
`adhd-titration-log-v1`, and ADR-042 deleted it before release on the grounds
that nobody had run the monolith, so there was no v0 data anywhere to import.

Version 1 is therefore the first shape any person's data is in, and
`schemaVersion` starts there. The first real migration is 1 to 2 (ADR-046). The machinery around it is not:
`detectSchemaVersion` and `migrateDocument` still refuse a document they have no
path for and still hand back a newer document untouched, because the first real
migration will be written against those rules and they are easier to keep true
than to reintroduce. `tests/kernel/migrations.test.ts` holds them.

The mapping itself is in git history if it is ever wanted, and
`reference/README.md` says what the monolith stored where.
