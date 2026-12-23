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

/** About this prototype. */
export const ABOUT = {
  what: 'A prototype of the phone app, made to be held and tried. It is not the finished app.',
  data: 'What you do here stays in this browser, unencrypted, under its own name. That includes anything you write in Sleep, the medication log or your notes for an assessment: there is no passcode in the prototype, so anyone who can open this browser can read it. A copy added to the home screen keeps its data apart from Safari’s. In a Private Browsing tab, it lasts only until the tab is closed.',
  keepsNothing:
    'This browser is not letting the prototype keep anything, so it starts again on every reload. Blocking all cookies does this.',
  homeTitle: 'On the home screen',
  home: 'In Safari, tap Share, then Add to Home Screen. The copy there opens without Safari around it, which is the fairer test of an app.',
  statusBar:
    'From the home screen, the phone sets the colour of its clock and battery when the prototype opens, so with white places they can be hard to see. Judge white places in a Safari tab.',
  tryTitle: 'What to try',
  tryNote: 'Try each in a Safari tab and from the home screen.',
  tries: [
    {
      title: 'Home and the tools',
      items: [
        'Whether this feels like help with ADHD, or like a task list with other things in it.',
        'Each of the five sentences on Home: whether it opens what you hoped for.',
        'The Focus timer: start it, then go anywhere else in the app and find your way back to it.',
        'Whether you mind “Medication” showing on Home, where somebody beside you could read it.',
      ],
    },
    {
      title: 'Tasks: Today and Focus',
      items: [
        'Whether Today and Focus can be told apart at a glance.',
        'The bar burning down, and the minutes straight after the phone has been locked for 5 minutes.',
        'A clock left running: start, lock the phone for 45 minutes, and come back.',
        'Step done, Resume or a tick, then Undo on the Next line. With nothing running, Undo is on the rest of today’s own handle, which stays where it is.',
        'Focus, from the capsule or the step: the screen stays on while the clock runs. Paused, it is left to the phone’s own auto-lock.',
      ],
    },
    {
      title: 'In the hand',
      items: [
        'The rest of today: pull its handle up and let go, slowly or with a flick, anywhere in Tasks. Close it with Hide or by pulling it down.',
        'Taps that land between the capsule and capture, and between the capsule’s slot and Step done.',
        'Tasks: flick a list and tap to stop it. That tap only stops the list; the capsule does not open.',
        'Double-tap a line of text, in the rest of today or on this page. The page should not zoom.',
        'On an Android phone, in Chrome: Install app, or Add to Home screen, then open it from there. It should fill the screen with no address bar. Try the back gesture with the rest of today open.',
        'Back: swipe in from the left edge on a task’s page, a sheet, the open drawer and Focus, and watch whether the page slides in twice. From the home screen, see whether the swipe works at all.',
      ],
    },
    {
      title: 'Typing',
      items: [
        'Write it down, the + in Tasks: the keyboard comes up with the sheet riding on it, the page never slides, and what you typed is still there after a reload.',
        'With the keyboard up, drag on the lantern above the sheet and on the line under the field. The page should stay still.',
        'The same, then Done above the keys, then the field again: the keyboard comes back up under the field.',
        'Add a step on a task’s page: the keyboard comes up under the field, and only the page moves.',
        'With a Japanese keyboard, there or in Add a step: the return that picks a word should not save it.',
        'When, on a task’s page, then a time or a day: the field looks like the others, and clearing it in the picker does not leave it blank.',
      ],
    },
    {
      title: 'The clinician’s sheet',
      items: [
        'In Medication, For your prescriber, See the sheet, then Print or save as PDF: whether the phone’s print sheet opens, in a tab and from the home screen, and how many pages it says.',
        'The printed pages, or the PDF: the day by day table’s headings on every page it crosses, and a page number at the foot of each.',
      ],
    },
    {
      title: 'The look',
      items: [
        'Charcoal against white places, in daylight and at night. From the home screen, whether the clock and battery show over white places.',
        'The capsule over Tasks: its second line shows “Write the school email” whole, and “Paused” or “Stopped” sits clear of the words beside it.',
        'The type is Instrument Sans in a tab and from the home screen, not the phone’s own.',
        'The light around the step on an OLED screen.',
      ],
    },
    {
      title: 'With the phone’s own settings',
      items: [
        'Motion: with the phone’s Reduce Motion off, compare Settings › Motion at As the phone and at Reduced. With Reduce Motion on, only Reduced shows. Watch for stutter while the drawer is pulled.',
        'Increase Contrast, on and off. Reduce Transparency: nothing should change. Scroll Tasks under the capsule: the list ends on a drawn edge, and nothing shows through below it.',
        'Text size: in the phone’s Settings, under Display & Brightness, set Text Size larger and smaller, and see whether every screen’s type follows it.',
        'VoiceOver across Today, Focus, capture and the rest of today: where it lands after each tap, what it says as it moves, done rows, the bar and the tabs.',
      ],
    },
  ],
  leftOutTitle: 'Left out',
  leftOut:
    'Family and a sheet for thinking a problem through are not in the prototype yet. Nor is anything a web page cannot draw: the Lock Screen, the Dynamic Island, widgets and haptics. On an iPhone its type follows the phone’s text size, but the layout around the type does not yet: at the larger sizes words are cut or crowd each other, and that is still to do. It needs a connection to open, even from the home screen.',
  /** The first build keeps its own address and everything recorded in it (ADR-056). */
  firstTitle: 'The first version',
  first:
    'The first version of Adnotia, with the medication log, the report and Family, is still here, and so is anything you kept in it. The prototype does not read it, and its medication log is a separate one.',
  firstAction: 'Open the first version',
  /** Safari's own page zoom, the "aA" menu, which is not the phone's text size (answer 23). */
  zoom: 'With Safari’s own page zoom, under “aA”, Today, Focus and capture can be used up to 200%, where a long step is reached by scrolling it. Past 150% the other screens crowd, and that is not in this round.',
  limits:
    'Some things a web page does less well than an app, and they count in deciding how the app gets built: the sheet follows the keyboard rather than moving with it, tapping the status bar does not scroll a list to the top, a drag that starts on the capsule does not scroll the list under it, VoiceOver has no custom actions, and the screen turns when the phone does.',
  font: 'Set in Instrument Sans, by the Instrument Sans Project Authors, under the SIL Open Font License 1.1.',
  prototype: 'Prototype',
  deleteAll: 'Delete everything',
  deleteConfirm: 'Delete everything the prototype keeps in this browser?',
} as const;

/** The clinician's sheet is loaded when the log is opened, and did not come. */
export const NOT_LOADED =
  'This page did not load. Check the connection, then close the prototype and open it again.';
