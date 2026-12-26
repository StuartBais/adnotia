// The words of adding, renaming and removing a child, apart from the page that says
// them, so that something else can say them without bringing the page.

export const PROFILE_STRINGS = {
  title: 'Children',
  sub:
    'A nickname and an age band, and nothing else. Nothing about a child is asked for here ' +
    'that the tools do not need.',
  nickname: 'What do you call them?',
  nicknamePlaceholder: 'Sam',
  nicknameHint: 'A nickname is fine. It is only used to label their tools.',
  ageBand: 'How old are they?',
  add: 'Add',
  needNickname: 'A name first, and it will save.',
  none: 'No children added yet.',
  switchedTo: (nickname: string) => `Now showing ${nickname}.`,
  inUse: 'Showing',
  use: 'Show',
  remove: 'Remove',
  confirm: (nickname: string) =>
    `Remove ${nickname}? Everything recorded about them goes too — the observation log, ` +
    'the routines, the chart. It cannot be undone from inside the app, only from a backup.',
  removed: (nickname: string) => `${nickname} removed.`,
} as const;
