// The board's icon set, lifted as drawn (design/lantern/board.html, the
// <symbol> elements named i-*; SPEC 9.12). One hand-drawn set on a 24 grid:
// 1.75 stroke with round caps and joins, 2.25 for the check and plus at large
// sizes. The app's mark and the board's system glyphs are left out: the mark is
// never drawn inside the app, and the phone draws its own status bar.
// Home, Learn and Tools, and one glyph for each tool, were added with ADR-057 and
// ADR-058 in the same hand. The board's sun, and the filled Tasks and Routines
// that only a current tab wore, went with the tabs they were for.
//
// It is injected once, hidden, and every icon is a <use> of it. Strokes are
// non-scaling, so a 20 pt chevron and a 24 pt one carry the same weight.

export const ICONS = [
  'check',
  'check-s',
  'plus',
  'pause',
  'play',
  'back',
  'right',
  'down',
  'up',
  'note',
  'cal',
  'more',
  'ring',
  'tasks',
  'routines',
  'tools',
  'tools-f',
  'home',
  'home-f',
  'learn',
  'learn-f',
  'timer',
  'plans',
  'mindfulness',
  'exercise',
  'sleep',
  'medication',
  'preparation',
  'family',
  'help',
] as const;

export type IconName = (typeof ICONS)[number];

export const SPRITE =
  '<svg class="sprite" width="0" height="0" aria-hidden="true" focusable="false"><defs>' +
  '<symbol id="i-check" viewBox="0 0 24 24"><path d="M5.5 12.5l4.25 4.25L18.5 8" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" /></symbol><symbol id="i-check-s" viewBox="0 0 24 24"><path d="M5.5 12.5l4.25 4.25L18.5 8" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" /></symbol><symbol id="i-plus" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" vector-effect="non-scaling-stroke" /></symbol><symbol id="i-pause" viewBox="0 0 24 24"><rect x="6.5" y="5" width="3.75" height="14" rx="1.4" fill="currentColor" /><rect x="13.75" y="5" width="3.75" height="14" rx="1.4" fill="currentColor" /></symbol><symbol id="i-play" viewBox="0 0 24 24"><path d="M8 6.2v11.6a1 1 0 0 0 1.53.85l9.2-5.8a1 1 0 0 0 0-1.7l-9.2-5.8A1 1 0 0 0 8 6.2z" fill="currentColor" /></symbol><symbol id="i-back" viewBox="0 0 24 24"><path d="M14.5 5.75L8.25 12l6.25 6.25" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" /></symbol><symbol id="i-right" viewBox="0 0 24 24"><path d="M9.5 5.75L15.75 12 9.5 18.25" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" /></symbol><symbol id="i-down" viewBox="0 0 24 24"><path d="M5.75 9.25L12 15.5l6.25-6.25" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" /></symbol><symbol id="i-up" viewBox="0 0 24 24"><path d="M5.75 14.75L12 8.5l6.25 6.25" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" /></symbol><symbol id="i-note" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" ><path vector-effect="non-scaling-stroke" d="M6.5 3.75h8l4 4v11.5a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1V4.75a1 1 0 0 1 1-1z" /><path vector-effect="non-scaling-stroke" d="M14.25 3.75V8h4.25M8.75 12.5h6.5M8.75 16h4" /></g></symbol><symbol id="i-cal" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" ><rect vector-effect="non-scaling-stroke" x="3.75" y="5.25" width="16.5" height="15" rx="2.75" /><path vector-effect="non-scaling-stroke" d="M3.75 10.25h16.5M8.25 3.25v4M15.75 3.25v4" /></g></symbol><symbol id="i-more" viewBox="0 0 24 24"><g fill="currentColor"><circle cx="5.75" cy="12" r="1.75" /><circle cx="12" cy="12" r="1.75" /><circle cx="18.25" cy="12" r="1.75" /></g></symbol><symbol id="i-ring" viewBox="0 0 24 24"><circle cx="12" cy="12" r="11.125" fill="none" stroke="currentColor" stroke-width="1.75" vector-effect="non-scaling-stroke" /></symbol><symbol id="i-tasks" viewBox="0 0 24 24"><path vector-effect="non-scaling-stroke" d="M4 6.5l1.6 1.6L8.75 5M4 12.5l1.6 1.6 3.15-3.1M4.5 18.25h3.5M12 6.75h8M12 12.75h8M12 18.25h8" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" /></symbol><symbol id="i-routines" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" ><path vector-effect="non-scaling-stroke" d="M16.5 3.5l3 3-3 3" /><path vector-effect="non-scaling-stroke" d="M19.5 6.5H9a4.5 4.5 0 0 0-4.5 4.5v.5" /><path vector-effect="non-scaling-stroke" d="M7.5 20.5l-3-3 3-3" /><path vector-effect="non-scaling-stroke" d="M4.5 17.5H15a4.5 4.5 0 0 0 4.5-4.5v-.5" /></g></symbol><symbol id="i-tools" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" ><rect vector-effect="non-scaling-stroke" x="4" y="4" width="6.5" height="6.5" rx="2" /><rect vector-effect="non-scaling-stroke" x="13.5" y="4" width="6.5" height="6.5" rx="2" /><rect vector-effect="non-scaling-stroke" x="4" y="13.5" width="6.5" height="6.5" rx="2" /><path vector-effect="non-scaling-stroke" d="M16.75 13.75v6M13.75 16.75h6" /></g></symbol><symbol id="i-tools-f" viewBox="0 0 24 24"><rect x="3.4" y="3.4" width="7.7" height="7.7" rx="2.4" fill="currentColor" /><rect x="12.9" y="3.4" width="7.7" height="7.7" rx="2.4" fill="currentColor" /><rect x="3.4" y="12.9" width="7.7" height="7.7" rx="2.4" fill="currentColor" /><path vector-effect="non-scaling-stroke" d="M16.75 13.5v6.5M13.5 16.75H20" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" /></symbol>' +
  '<symbol id="i-home" viewBox="0 0 24 24"><path vector-effect="non-scaling-stroke" d="M4 11.2L12 4.5l8 6.7M6 9.8v8.7a1.25 1.25 0 0 0 1.25 1.25h9.5A1.25 1.25 0 0 0 18 18.5V9.8M10 19.5v-4.75h4v4.75" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" /></symbol><symbol id="i-home-f" viewBox="0 0 24 24"><path d="M12.9 3.6a1.4 1.4 0 0 0-1.8 0l-7.6 6.4a1.1 1.1 0 0 0 .7 1.95h.9v6.8A1.75 1.75 0 0 0 6.85 20.5H9.8v-4.4a1 1 0 0 1 1-1h2.4a1 1 0 0 1 1 1v4.4h2.95a1.75 1.75 0 0 0 1.75-1.75v-6.8h.9a1.1 1.1 0 0 0 .7-1.95z" fill="currentColor" /></symbol><symbol id="i-learn" viewBox="0 0 24 24"><path vector-effect="non-scaling-stroke" d="M12 6.6C10.3 5.2 7.9 4.6 4.75 4.75v12.9c3.15-.15 5.55.45 7.25 1.85 1.7-1.4 4.1-2 7.25-1.85V4.75C16.1 4.6 13.7 5.2 12 6.6zM12 6.6v12.9" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" /></symbol><symbol id="i-learn-f" viewBox="0 0 24 24"><path d="M11.1 6.1C9.4 4.7 7 4.05 4.4 4.1a.9.9 0 0 0-.9.9v12.5c0 .5.4.9.9.9 2.7-.05 5 .55 6.7 1.9zM12.9 6.1c1.7-1.4 4.1-2.05 6.7-2a.9.9 0 0 1 .9.9v12.5c0 .5-.4.9-.9.9-2.7-.05-5 .55-6.7 1.9z" fill="currentColor" /></symbol><symbol id="i-timer" viewBox="0 0 24 24"><path vector-effect="non-scaling-stroke" d="M12 5.75a7.25 7.25 0 1 0 0 14.5 7.25 7.25 0 0 0 0-14.5zM9.75 3h4.5M12 9v4l2.5 1.75" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" /></symbol><symbol id="i-plans" viewBox="0 0 24 24"><path vector-effect="non-scaling-stroke" d="M4.5 6.5h5a3 3 0 0 1 3 3v5a3 3 0 0 0 3 3h4M16.5 14.5l3 3-3 3M4.5 17.5h3.5" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" /></symbol><symbol id="i-mindfulness" viewBox="0 0 24 24"><path vector-effect="non-scaling-stroke" d="M12 19.25c-4.5 0-7.75-2-8.5-5.75 2 0 3.6.5 4.9 1.5-1.3-2.7-1.2-5.4.1-7.75 1.7 1 2.9 2.3 3.5 4 .6-1.7 1.8-3 3.5-4 1.3 2.35 1.4 5.05.1 7.75 1.3-1 2.9-1.5 4.9-1.5-.75 3.75-4 5.75-8.5 5.75zM12 4.5v1.25" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" /></symbol><symbol id="i-exercise" viewBox="0 0 24 24"><path vector-effect="non-scaling-stroke" d="M14.25 3.75a1.75 1.75 0 1 0 0 3.5 1.75 1.75 0 0 0 0-3.5zM5.5 11.25l3.25-2.5 3.75.75-2 4.75 3 2.25-.75 4M10.5 14.25L8.75 17H5.25M12.5 9.5l2.25 2.75h3.25" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" /></symbol><symbol id="i-sleep" viewBox="0 0 24 24"><path vector-effect="non-scaling-stroke" d="M19.5 14.25A8 8 0 0 1 9.75 4.5a8 8 0 1 0 9.75 9.75z" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" /></symbol><symbol id="i-medication" viewBox="0 0 24 24"><path vector-effect="non-scaling-stroke" d="M10.6 19.15a4 4 0 0 1-5.7-5.7l8.5-8.5a4 4 0 0 1 5.7 5.7zM9.15 9.2l5.7 5.7" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" /></symbol><symbol id="i-preparation" viewBox="0 0 24 24"><path vector-effect="non-scaling-stroke" d="M9 5.25H7A1.25 1.25 0 0 0 5.75 6.5v12.25A1.25 1.25 0 0 0 7 20h10a1.25 1.25 0 0 0 1.25-1.25V6.5A1.25 1.25 0 0 0 17 5.25h-2M9 3.75h6v3H9zM9 11.25h6M9 15h3.5" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" /></symbol><symbol id="i-family" viewBox="0 0 24 24"><path vector-effect="non-scaling-stroke" d="M9 4a2.75 2.75 0 1 0 0 5.5A2.75 2.75 0 0 0 9 4zM3.75 19.5V18A5.25 5.25 0 0 1 9 12.75c1.6 0 3 .7 4 1.85M17 11.25a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM13.25 20a3.75 3.75 0 0 1 7.5 0" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" /></symbol><symbol id="i-help" viewBox="0 0 24 24"><path vector-effect="non-scaling-stroke" d="M12 19.75C7.25 16.5 4.25 13.6 4.25 9.9A4.15 4.15 0 0 1 8.4 5.75c1.5 0 2.8.75 3.6 2 .8-1.25 2.1-2 3.6-2a4.15 4.15 0 0 1 4.15 4.15c0 3.7-3 6.6-7.75 9.85z" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" /></symbol>' +
  '</defs></svg>';
