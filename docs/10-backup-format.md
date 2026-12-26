# The backup file, and the record at rest

Status: December 2026 · Describes what `src/kernel/crypto/` and `src/kernel/backup/` already do

This is enough to open an Adnotia backup without Adnotia, in any language. It
exists for two readers: whoever builds the phone app's crypto on another route
(`design/lantern/app/BUILD-PLAN.md`, step 9), and a person who has a backup, has
their passphrase, and no longer has the app.

`tests/fixtures/backups/` holds fixed files with the passphrases that open them.
An implementation that opens all of them, and refuses the ones it should refuse,
is correct. `tests/kernel/backup-format.test.ts` opens them twice: once with the
app's own code, and once with a second implementation written from this page
alone.

## The file

UTF-8 text holding one JSON object, named `adnotia-YYYY-MM-DD.json`. It is one of
two things.

- **An envelope**, when the object has `enc` equal to `1`. Decrypt it and the
  plaintext is the document.
- **The document itself**, in the clear. Written only where the device could not
  encrypt, and the app says so at the time.

The record the app keeps on the device has the same two forms. With a passcode
set it is the envelope, sealed with the passcode instead of a passphrase.

## The envelope

```json
{
  "enc": 1,
  "v": 2,
  "kdf": "PBKDF2-SHA256",
  "iter": 1200000,
  "salt": "base64, 16 bytes",
  "iv": "base64, 12 bytes",
  "ct": "base64"
}
```

| Field | Meaning |
|---|---|
| `enc` | Always `1`. This is an envelope |
| `v` | Always `2`. Anything else is refused before decrypting, and the reason given is the version, not the passphrase |
| `kdf` | Always `PBKDF2-SHA256` |
| `iter` | PBKDF2 rounds. New envelopes use 1,200,000. **Use the number in the file**, so older files open at what they were sealed with |
| `salt` | New for each backup. New for the device's record when its passcode changes |
| `iv` | New on every write |
| `ct` | The ciphertext with the 16-byte GCM tag appended |

Base64 is the standard alphabet, with padding.

## Opening one

1. **The key.** PBKDF2 with HMAC-SHA-256 over the secret's UTF-8 bytes, with
   `salt` and `iter`, to 32 bytes. The secret is used exactly as typed: it is not
   trimmed, folded or normalised.
2. **The authenticated header.** The UTF-8 bytes of this JSON text, with the keys
   in this order, no spaces, and the values from the file:

   ```
   {"enc":1,"v":2,"kdf":"PBKDF2-SHA256","iter":1200000,"salt":"…"}
   ```

   It is not the file's own bytes. It is written again from the values, so the
   order of keys in the file does not matter.
3. **Decrypt.** AES-256-GCM with the key, `iv`, that header as additional
   authenticated data, and a 128-bit tag.
4. **The plaintext** is UTF-8 JSON: the document.

A failed tag means the secret is wrong or the file has been changed, and the two
cannot be told apart. Either way nothing on the device changes. Because the
header is authenticated, a file whose `iter` or `salt` has been edited does not
open (`decisions/ADR-041`).

## The document

`docs/06-data-model.md` describes it, version by version. Read `schemaVersion`
first.

- **Lower than this build's:** run the migrations in order, one version at a time.
- **The same:** use it.
- **Higher:** a newer build wrote it. Hand it back untouched and say so. Do not
  write over it.

Keys that are not recognised are kept, at every level.

Optional keys have been added since version 3 without a new version, because a file
without them is whole: `domains.timer` and `domains.plans`, `late` on a day in
`domains.medication.days`, and `place` on a run in `domains.routines.runs`. A build that
does not know one keeps it and reads the rest as it always did. `06-data-model.md` says what
each holds. The phone app also keeps its own settings in `domains.bench`, and two lists of
tools there are read by a restore: `used`, those that have been used, and `off`, those taken
off Home.

## Restoring

A restore merges. It never replaces what is on the device. `06-data-model.md`
"Backup file" has the rules, and `src/kernel/backup/merge.ts` is them.

## What this does not protect

- The file's name, its size and the fact that it is an Adnotia backup are plain.
- A weak secret. The app refuses a passphrase under twelve characters, digits
  alone, and a short list of obvious ones. A six-digit passcode slows somebody
  down and does not stop them (`decisions/ADR-007`, `decisions/ADR-041`).
- A lost passphrase. Nobody can recover it, the app included.

## Changing it

A change to anything above needs a decision record, a new `v`, and new files in
`tests/fixtures/backups/`. The files already there are never edited: they stand
for backups people have made.
