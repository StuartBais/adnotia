// The clock of the Focus timer and of a mindfulness practice (ADR-058): what it
// says at a moment, starting it, and stopping it; and which thing under way has the bar
// at the foot of the screen. Pure, as actions.ts is. A clock is kept as when it began,
// so nothing has to run for it to be right.
//
// Nothing here is counted, added up or compared. A stretch is written down as what
// it was on and how long it lasted, whether or not it went to its end (ADR-038),
// and a practice only when the person says they did it.

import { loggingDay } from '../kernel/dates';
import type { Routine, RoutineRun, Runs } from '../domains/routines';
import { currentRun, nextStep } from '../domains/routines/place';
import * as model from '../domains/tasks';
import { pause } from './actions';
import { putEntry, unwrite, type Entry } from './entries';
import type { AppDomains, Clock } from './state';
import { CLOCK, TOOLS } from './strings';

const MINUTE = 60_000;
/** How long after its end a clock still says so. After that it is put away. */
export const LINGER = 15 * MINUTE;

export interface ClockFacts {
  clock: Clock;
  ends: Date;
  /** The time is up. */
  over: boolean;
  /** Whole minutes left, never nought while there is time left. */
  left: number;
  /** What is left of the bar, 1 to 0. */
  p: number;
}

export function clockFacts(state: AppDomains, now: Date): ClockFacts | undefined {
  const { clock } = state.bench;
  if (clock === undefined) return undefined;
  const ends = Date.parse(clock.startedAt) + clock.minutes * MINUTE;
  // A phone's clock moved back does not give a clock more than its own length.
  const left = Math.min(Math.max(0, ends - now.getTime()), clock.minutes * MINUTE);
  return {
    clock,
    ends: new Date(ends),
    over: left === 0,
    left: Math.ceil(left / MINUTE),
    p: left / (clock.minutes * MINUTE),
  };
}

/** When what the clock says next changes: a minute of its own, or its end. */
export function clockTurns(state: AppDomains, now: Date): number | undefined {
  const facts = clockFacts(state, now);
  if (facts === undefined || facts.over) return undefined;
  return facts.ends.getTime() - (facts.left - 1) * MINUTE;
}

/** What a clock is on, by name: the person's words, the practice, or the tool where neither. */
export const clockName = ({ rest, what, tool }: Clock): string =>
  rest ? CLOCK.rest : (what ?? TOOLS.names[tool]);

/** One stretch of the Focus timer, as it is kept. */
export interface Stretch extends Entry {
  at: string;
  minutes: number;
  what?: string;
}

/** The clock put away. What a stretch came to is written down, to the minute it stopped. */
export function stopClock(state: AppDomains, now: Date): AppDomains {
  const facts = clockFacts(state, now);
  if (facts === undefined) return state;
  const { clock: _clock, ...bench } = state.bench;
  const next = { ...state, bench } as AppDomains;
  const { clock } = facts;
  if (clock.tool !== 'timer' || clock.rest) return next;
  const ran = Math.min(now.getTime(), facts.ends.getTime()) - Date.parse(clock.startedAt);
  const minutes = Math.round(ran / MINUTE);
  if (minutes < 1) return next;
  const date = loggingDay(new Date(clock.startedAt));
  const stretch: Stretch = {
    id: clock.startedAt,
    at: clock.startedAt,
    minutes,
    ...(clock.what === undefined ? {} : { what: clock.what }),
  };
  return putEntry(next, 'timer', date, stretch, now);
}

/** A clock begins. One thing runs at a time, so a task that is running is paused. */
export function startClock(
  state: AppDomains,
  clock: Omit<Clock, 'startedAt'>,
  now: Date,
): AppDomains {
  const stopped = stopClock(state, now);
  const running = model.running(stopped.tasks);
  const quiet = running ? pause(stopped, running.id, now).state : stopped;
  return {
    ...quiet,
    bench: { ...quiet.bench, clock: { ...clock, startedAt: now.toISOString() } },
  };
}

/**
 * Before a task's own clock starts, this one stops, for the same reason. The state
 * comes back as it was when there is nothing to do.
 */
export const oneThing = (before: AppDomains, after: AppDomains, now: Date): AppDomains =>
  after.bench.clock !== undefined && !model.running(before.tasks) && model.running(after.tasks)
    ? stopClock(after, now)
    : after;

/** A clock whose time was up a while ago is put away, with nothing said. */
export function settleClock(state: AppDomains, now: Date): AppDomains {
  const facts = clockFacts(state, now);
  return facts && now.getTime() - facts.ends.getTime() >= LINGER ? stopClock(state, now) : state;
}

/** How long a routine begun before 04:00 goes on being the one under way after it. */
const PAST_FOUR = 6 * 60 * MINUTE;

/**
 * The run of an adult's routine that has not ended: today's, or one begun in the last few
 * hours, since the day turning at 04:00 does not end what somebody is in the middle of.
 */
export const runUnderWay = (runs: Runs, routineId: string, now: Date): RoutineRun | undefined =>
  currentRun(runs, routineId, loggingDay(now)) ??
  runs.find(
    (run) =>
      run.routineId === routineId &&
      run.finishedAt === undefined &&
      Math.abs(now.getTime() - Date.parse(run.startedAt)) < PAST_FOUR,
  );

/** What has the bar at the foot of the screen, where it is not a task. */
export type Pinned =
  | { kind: 'clock'; facts: ClockFacts }
  | { kind: 'routine'; routine: Routine; step: string; at: number; of: number };

/**
 * A clock has it, and then a task that is running: those are timed. A routine under way
 * has it next, the one begun last, and before a task that is paused (ADR-064).
 */
export function pinned(state: AppDomains, now: Date): Pinned | undefined {
  const facts = clockFacts(state, now);
  if (facts) return { kind: 'clock', facts };
  if (model.running(state.tasks)) return undefined;
  const { routines, runs } = state.routines;
  const begun = routines
    .flatMap((routine) => {
      const run = runUnderWay(runs, routine.id, now);
      const step = run && nextStep(routine, run);
      return step ? [{ routine, step, since: Date.parse(run.startedAt) }] : [];
    })
    .sort((a, b) => b.since - a.since)[0];
  if (!begun) return undefined;
  const { routine, step } = begun;
  const { steps } = routine;
  return {
    kind: 'routine',
    routine,
    step: step.title,
    at: steps.indexOf(step) + 1,
    of: steps.length,
  };
}

/**
 * What oneThing did, taken back: Undo after a Start that stopped the clock leaves it
 * running from when it began, with nothing written down about it. `before` is the state
 * it was running in.
 */
export function clockAgain(state: AppDomains, before: AppDomains): AppDomains {
  const { clock } = before.bench;
  if (clock === undefined || state.bench.clock !== undefined || model.running(state.tasks)) {
    return state;
  }
  const date = loggingDay(new Date(clock.startedAt));
  const rest =
    clock.tool === 'timer' ? unwrite(state, before, 'timer', date, clock.startedAt) : state;
  return { ...rest, bench: { ...rest.bench, clock } };
}
