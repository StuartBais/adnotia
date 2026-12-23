// The words of the lock (design/lantern/app/first-run-lock-backup.md section 5 and
// ADR-060). Loaded with the lock itself.

export const LOCK = {
  title: 'Unlock your data',
  noWayBack: 'Your passcode cannot be recovered. Adnotia sends nothing anywhere.',
  passcode: 'Passcode',
  unlock: 'Unlock',
  opening: 'Opening your data.',
  wrong: 'That passcode did not open this data. Nothing has changed.',
  forgotten: 'Forgotten it?',
  name: 'Lock',

  forgottenTitle: 'If the passcode is forgotten',
  forgottenLines: [
    'There is no way to recover a passcode, and no way to open what is stored here without it.',
    'You can keep trying. Nothing counts the tries, and trying deletes nothing.',
    'Or you can start again. That deletes what is stored in this browser and opens Adnotia as new. A backup you saved can then be restored, with the passphrase it was made with.',
  ],
  again: 'Start again',
  againLine:
    'Delete what is stored in this browser and start again? It cannot be undone from inside the app, only from a backup you saved.',
  againYes: 'Delete and start again',
} as const;
