// What a child is handed, and the timer on it (ADR-063). Pure, as actions.ts is.
//
// What the screens are given is a copy of four things a parent set up and the child's
// nickname, and nothing else about anybody: while a child has the phone the rest is
// sealed, and the key to it is not here.

import type { View } from './family';

export interface ForChild {
  nickname: string;
  /** Every routine with something in it, in the parent's order (answer 121). No times, no minutes. */
  routines: readonly { title: string; steps: readonly string[] }[];
  pair?: { first: string; then: string };
  stars: number;
  goal?: number;
}

export function forChild(view: View, nickname: string): ForChild {
  const { routines, firstThen, chart } = view;
  return {
    nickname,
    routines: routines.routines
      .map(({ title, steps }) => ({ title, steps: steps.map((step) => step.title) }))
      .filter(({ steps }) => steps.length > 0),
    ...(firstThen === undefined ? {} : { pair: { first: firstThen.first, then: firstThen.then } }),
    stars: Math.max(0, Math.floor(chart?.points ?? 0)),
    ...(chart?.goal === undefined ? {} : { goal: chart.goal }),
  };
}

// ------------------------------------------------------------------- the timer

const MINUTE = 60_000;

/** Kept nowhere: not when it ran, nor that it did (docs/04-family-space.md). */
export interface ChildTimer {
  minutes: number;
  /** What was left when it was last still, in ms. */
  left: number;
  /** When it was started from there, in ms since the epoch. Undefined while it is still. */
  since?: number;
}

export interface TimerFacts {
  state: 'ready' | 'running' | 'paused' | 'over';
  /** Whole seconds left, and nought only at the end. */
  seconds: number;
  left: number;
  /** What is left of the bar, 1 to 0. */
  p: number;
}

export const setTo = (minutes: number): ChildTimer => ({ minutes, left: minutes * MINUTE });

export function timerFacts({ minutes, left: still, since }: ChildTimer, now: number): TimerFacts {
  // A phone's clock moved back does not give the timer more than it had.
  const left = Math.max(0, since === undefined ? still : still - Math.max(0, now - since));
  const whole = minutes * MINUTE;
  return {
    state:
      left === 0 ? 'over' : since !== undefined ? 'running' : left < whole ? 'paused' : 'ready',
    seconds: Math.ceil(left / 1000),
    left,
    p: left / whole,
  };
}

/** The one button: it starts, holds, goes on, and at the end starts again from the same length. */
export function press(timer: ChildTimer, now: number): ChildTimer {
  const { state, left } = timerFacts(timer, now);
  const { minutes } = timer;
  if (state === 'running') return { minutes, left };
  return { ...(state === 'over' ? setTo(minutes) : { minutes, left }), since: now };
}

/** `185` to `3:05`, as the first build writes it. */
export function countdown(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}
