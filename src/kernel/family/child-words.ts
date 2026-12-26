// The words around what a child is handed: the parent's, on the way in, and the few on
// the way back. They are apart from what draws them, so that the phone app can say the
// same ones without bringing the first build's screens. What each tool says to a child is
// in src/modules/child-tools/strings.ts.

export const CHILD_STRINGS = {
  handOver: (nickname: string) => `Hand to ${nickname}`,
  leave: 'Give it back',
  gateMessage: 'Enter your code to give the phone back.',
  nothing: 'There is nothing here yet.',
  nothingSub: 'The timer, the schedule and the chart arrive with the parent tools.',
  needCode:
    'Set a passcode first. Handing the phone over is only safe if getting back out needs ' +
    'a code, and there is no code yet.',
  needCodeAction: 'Set a passcode',
} as const;

/** The parent gate's own. */
export const GATE_STRINGS = {
  field: 'Parent code',
  go: 'Continue',
  wrong: 'That code did not match. Try again.',
} as const;

/** The star chart's, under the row of them and for a screen reader (src/kernel/ui/family.ts). */
export const STAR_STRINGS = {
  spoken: (n: number) => `${n} ${n === 1 ? 'star' : 'stars'}`,
  soFar: (stars: number, goal: number) => `${stars} of ${goal} so far.`,
} as const;

/** The countdown's own (src/kernel/ui/timer.ts). */
export const COUNTDOWN_STRINGS = {
  start: 'Start',
  pause: 'Pause',
  resume: 'Resume',
  reset: 'Reset',
  done: 'Time is up.',
  remaining: (time: string) => `${time} remaining`,
} as const;
