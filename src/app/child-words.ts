// Everything the screens a child is handed say (docs/04-family-space.md, "The
// child-facing surface"; design/lantern/app/family.md section 6). Every word is the first
// build's, read from its own files and unchanged (answer 170), so what a child was shown
// there and what a child is shown here cannot drift apart. The child's name and what a
// parent wrote are the parent's own.
//
// Nothing may be added here without the owner's yes. tests/app/child-words.test.ts lists
// what a child can read, and fails when the list changes.

import { CHILD_STRINGS, COUNTDOWN_STRINGS, GATE_STRINGS } from '../kernel/family/child-words';
import {
  CHART_STRINGS,
  DURATIONS,
  FIRST_THEN_STRINGS,
  SCHEDULE_STRINGS,
  TIMER_STRINGS,
} from '../modules/child-tools/strings';

export const CHILD = {
  leave: CHILD_STRINGS.leave,
  gate: { ask: CHILD_STRINGS.gateMessage, ...GATE_STRINGS },
  timer: { ...COUNTDOWN_STRINGS, ...TIMER_STRINGS },
  lengths: DURATIONS,
  happening: SCHEDULE_STRINGS,
  pair: FIRST_THEN_STRINGS,
  stars: {
    ...CHART_STRINGS,
    /** What a screen reader says for the row of them. */
    spoken: (n: number) => (n === 1 ? '1 star' : `${n} stars`),
    soFar: (stars: number, goal: number) => `${stars} of ${goal} so far.`,
  },
} as const;
