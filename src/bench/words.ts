// Words about the prototype itself, which the app will not have: About this
// prototype, and what it says when it cannot read or keep its own data. Every
// word the app keeps is in src/app/strings.ts.

/** What was saved could not be read. */
export const FAILED = {
  title: 'This prototype could not read what it saved',
  body:
    'Nothing has been changed. Start again clears what the prototype keeps in this ' +
    'browser, and nothing else.',
  again: 'Start again',
  retry: 'Try again',
  confirm: 'Clear what the prototype keeps in this browser and start again?',
} as const;

/**
 * Another tab of the prototype saved after this one read what was stored.
 * This tab stops saving rather than write its older copy over that, and says so.
 */
export const CHANGED = {
  title: 'This prototype was changed in another tab',
  body:
    'This tab has stopped saving, so that it does not write over that change. ' +
    'What was done in this tab since it last saved is not kept.',
  again: 'Open the newer copy',
} as const;

/** The clinician's sheet is loaded when the log is opened, and did not come. */
export const NOT_LOADED =
  'This page did not load. Check the connection, then close the prototype and open it again.';
