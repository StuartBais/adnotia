// Where a run has got to. On its own because Home needs it to say which step a routine is
// at, and nothing else about routines is loaded until they are opened.

import type { IsoDate } from '../../kernel/dates';
import type { Routine, RoutineRun, Runs, Step } from './index';

/** The unfinished run of this routine on this day, if there is one. */
export function currentRun(runs: Runs, routineId: string, date: IsoDate): RoutineRun | undefined {
  return runs.find(
    (run) => run.routineId === routineId && run.date === date && run.finishedAt === undefined,
  );
}

/** The first step this run has not ticked, in the routine's order, from the place it is at. */
export function nextStep(routine: Routine, run: RoutineRun | undefined): Step | undefined {
  const done = new Set(run?.ticked.map((t) => t.stepId));
  // A place whose step has been taken out of the routine is no place: from the top.
  const from = routine.steps.findIndex((step) => step.id === run?.place);
  return routine.steps.find((step, index) => index >= from && !done.has(step.id));
}
