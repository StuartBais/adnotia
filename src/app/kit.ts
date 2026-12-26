// The rules of the tools that keep things and ask for nothing by the day (ADR-058):
// if-then plans, practices, movement, examples for an assessment, and routines.
// Pure, as actions.ts is. Writing in a tool puts it on Home.

import * as routines from '../domains/routines';
import { inbox, running } from '../domains/tasks';
import { loggingDay, type IsoDate } from '../kernel/dates';
import type { Plan } from '../kernel/store/domains';
import type { Session } from '../modules/mindfulness/state';
import type { Movement } from '../modules/exercise/state';
import type { PreparationEntry } from '../modules/preparation/entries';
import type { Changed } from './actions';
import { runUnderWay, type Stretch } from './clocks';
import {
  allEntries,
  dropEntry,
  entriesOn,
  putEntry,
  unwrite,
  withEntries,
  type EntryTool,
} from './entries';
import { present, restOfToday, type AppDomains, type OpenTool } from './state';
import { LOG } from './log-words';
import { TOOLS } from './strings';
import { has, holds, keep, remove, use } from './tools';
import { KIT, PLANS, ROUTINES } from './tool-words';

/** The tools whose pages are here. Sleep and Medication keep days, and have rules of their own. */
export type KitTool = Exclude<OpenTool, 'tasks' | 'sleep' | 'family'>;

export function freshId(taken: Iterable<string>, now: Date): string {
  const held = new Set(taken);
  let id = String(now.getTime());
  while (held.has(id)) id += '+';
  return id;
}

/** Something new, on the Next line for six seconds. */
export const saved = (
  state: AppDomains,
  what: string,
  inverse: (now: AppDomains) => AppDomains,
) => ({
  state,
  announce: LOG.saved,
  undo: {
    lines: { line1: LOG.savedLine, line2: what },
    name: LOG.undo(what),
    inverse,
    about: [],
  },
});

// ---------------------------------------------------------------- what is typed

/** Words in a tool's own field that nobody has added yet: kept as every draft is. */
const draftKey = (field: string): string => `kit:${field}`;

export const typedIn = (state: AppDomains, field: string): string =>
  state.bench.drafts.fields[draftKey(field)] ?? '';

export function typeIn(state: AppDomains, field: string, text: string): AppDomains {
  if (typedIn(state, field) === text) return state;
  const { [draftKey(field)]: _was, ...rest } = state.bench.drafts.fields;
  const fields = text === '' ? rest : { ...rest, [draftKey(field)]: text };
  return { ...state, bench: { ...state.bench, drafts: { ...state.bench.drafts, fields } } };
}

/** Every field whose name begins so, empty again. */
export function clearTyped(state: AppDomains, prefix: string): AppDomains {
  const fields = Object.fromEntries(
    Object.entries(state.bench.drafts.fields).filter(([key]) => !key.startsWith(draftKey(prefix))),
  );
  return { ...state, bench: { ...state.bench, drafts: { ...state.bench.drafts, fields } } };
}

/** Starting a clock is using the tool, though nothing is written until it stops. */
export const keepTool = (state: AppDomains, id: KitTool): AppDomains => use(state, id);

// ---------------------------------------------------------------- the Focus timer

/**
 * What the timer's box can be filled with from Tasks: what is paused, then today's, in
 * the day's order, then the inbox, the newest first. Only the words are taken.
 */
export function taskTitles(state: AppDomains, now: Date, most = 3): string[] {
  const current = present(state, now);
  const { anytime, later } = restOfToday(state, now);
  const titles = [
    ...(current.kind === 'paused' ? [current.task] : []),
    ...anytime,
    ...later,
    ...inbox(state.tasks).reverse(),
  ]
    .filter(({ parentId, doneAt }) => parentId === undefined && doneAt === undefined)
    .filter(({ id }) => current.kind !== 'running' || id !== current.task.id)
    .map(({ title }) => title);
  return [...new Set(titles)].slice(0, most);
}

/** The last few stretches on whatever days they were, the newest first, each as it was. */
export const stretchesBefore = (
  state: AppDomains,
  most = 5,
): readonly (Stretch & { date: IsoDate })[] =>
  allEntries<Stretch>(state, 'timer')
    .filter(({ at, minutes }) => typeof at === 'string' && typeof minutes === 'number')
    .sort((a, b) => Date.parse(b.at) - Date.parse(a.at))
    .slice(0, most);

// ---------------------------------------------------------------- if-then plans

/** One that cannot be read is passed over, and left where it is. */
const isPlan = (value: unknown): value is Plan =>
  typeof value === 'object' &&
  value !== null &&
  (['id', 'cue', 'action'] as const).every((key) => typeof (value as Plan)[key] === 'string');

const isOther = (id: string) => (plan: Plan) => !isPlan(plan) || plan.id !== id;

export const plansOf = (state: AppDomains): readonly Plan[] => (state.plans ?? []).filter(isPlan);

/** Both halves, or nothing: a plan is the two of them together. */
export function addPlan(state: AppDomains, cue: string, action: string, now: Date): Changed {
  const plan = { cue: cue.trim(), action: action.trim() };
  if (plan.cue === '' || plan.action === '') return { state };
  const id = freshId(
    plansOf(state).map((held) => held.id),
    now,
  );
  const next = {
    ...state,
    plans: [...(state.plans ?? []), { id, ...plan, createdAt: now.toISOString() }],
  };
  return saved(clearTyped(use(next, 'plans'), 'plan-'), plan.cue, (later) => ({
    ...later,
    plans: (later.plans ?? []).filter(isOther(id)),
  }));
}

/** The names of a plan's own fields begin so while it is being changed. */
export const planField = (id: string): string => `plan:${id}:`;

/** New words for a plan, which keeps its place, its id and the date it was made. */
export function changePlan(state: AppDomains, id: string, cue: string, action: string): Changed {
  const words = { cue: cue.trim(), action: action.trim() };
  const was = plansOf(state).find((plan) => plan.id === id);
  if (was === undefined || words.cue === '' || words.action === '') return { state };
  const clear = clearTyped(state, planField(id));
  if (was.cue === words.cue && was.action === words.action) return { state: clear };
  const put = (held: AppDomains, plan: Plan): AppDomains => ({
    ...held,
    plans: (held.plans ?? []).map((one) => (isOther(id)(one) ? one : plan)),
  });
  return saved(put(clear, { ...was, ...words }), words.cue, (later) => put(later, was));
}

export function removePlan(state: AppDomains, id: string): Changed {
  const at = (state.plans ?? []).findIndex((plan) => isPlan(plan) && plan.id === id);
  const gone = state.plans?.[at];
  if (gone === undefined) return { state };
  const whole = PLANS.whole(gone.cue, gone.action);
  const left = clearTyped(state, planField(id));
  return {
    state: { ...left, plans: (state.plans ?? []).filter(isOther(id)) },
    announce: `${KIT.removed}.`,
    undo: {
      lines: { line1: KIT.removed, line2: gone.cue },
      name: LOG.undo(KIT.removeWhat(whole)),
      inverse(later) {
        const held = [...(later.plans ?? [])];
        if (!held.every(isOther(id))) return later;
        held.splice(at, 0, gone);
        return { ...later, plans: held };
      },
      about: [],
    },
  };
}

// ---------------------------------------------------------------- by the day

function write<E extends { id: string }>(
  state: AppDomains,
  tool: EntryTool & OpenTool,
  date: IsoDate,
  entry: Omit<E, 'id'>,
  what: string,
  now: Date,
): Changed {
  const taken = Object.values(state[tool]?.days ?? {})
    .flatMap((day) => Object.values(day).flat())
    .map((held) => (held as { id?: string } | undefined)?.id ?? '');
  const whole = { ...entry, id: freshId(taken, now) } as E;
  return saved(use(putEntry(state, tool, date, whole, now), tool), what, (later) =>
    unwrite(later, state, tool, date, whole.id),
  );
}

/** One entry taken away, with six seconds to put it back where it was. */
export function removeEntry(
  state: AppDomains,
  tool: EntryTool,
  date: IsoDate,
  id: string,
  what: string,
): Changed {
  const before = entriesOn(state, tool, date);
  const at = before.findIndex((entry) => entry.id === id);
  const gone = before[at];
  if (gone === undefined) return { state };
  const made = state[tool]?.days?.[date]?.['createdAt'];
  return {
    state: dropEntry(state, tool, date, id),
    announce: `${KIT.removed}.`,
    undo: {
      lines: { line1: KIT.removed, line2: what },
      name: LOG.undo(KIT.removeWhat(what)),
      inverse(now) {
        const held = [...entriesOn(now, tool, date)];
        if (held.some((entry) => entry.id === id)) return now;
        held.splice(at, 0, gone);
        return withEntries(now, tool, date, held, typeof made === 'string' ? made : undefined);
      },
      about: [],
    },
  };
}

/** "I did this one": the only way a practice is written down. Its clock is put away. */
export function didPractice(
  state: AppDomains,
  practice: { id: string; name: string; minutes: number },
  now: Date,
): Changed {
  const { clock, ...bench } = state.bench;
  const still =
    clock?.tool === 'mindfulness' && clock.practice === practice.id
      ? ({ ...state, bench } as AppDomains)
      : state;
  const changed = write<Session>(
    still,
    'mindfulness',
    loggingDay(now),
    { practice: practice.id, minutes: practice.minutes },
    practice.name,
    now,
  );
  if (still === state || !clock || !changed.undo) return changed;
  const { inverse } = changed.undo;
  return {
    ...changed,
    undo: {
      ...changed.undo,
      // Its clock comes back with it, where nothing else has started.
      inverse(later, at) {
        const back = inverse(later, at);
        if (back.bench.clock !== undefined || running(back.tasks)) return back;
        return { ...back, bench: { ...back.bench, clock } };
      },
    },
  };
}

export const noteMovement = (
  state: AppDomains,
  moved: Omit<Movement, 'id'>,
  what: string,
  now: Date,
): Changed => {
  const changed = write<Movement>(state, 'exercise', loggingDay(now), moved, what, now);
  return { ...changed, state: clearTyped(changed.state, 'move') };
};

/** The words stay out of the Next line: it stands under whatever page comes after. */
export const addExample = (
  state: AppDomains,
  date: IsoDate,
  example: Omit<PreparationEntry, 'id'>,
  now: Date,
): Changed => {
  const what = TOOLS.names.preparation;
  const changed = write<PreparationEntry>(state, 'preparation', date, example, what, now);
  return { ...changed, state: clearTyped(changed.state, 'prep') };
};

export const childhoodOf = (state: AppDomains): string => {
  const held = state.preparation?.['childhood'];
  return typeof held === 'string' ? held : '';
};

export function typeChildhood(state: AppDomains, text: string): AppDomains {
  if (childhoodOf(state) === text) return state;
  return use({ ...state, preparation: { ...state.preparation, childhood: text } }, 'preparation');
}

// ---------------------------------------------------------------- routines

type Routine = routines.Routine;

const withShelf = (state: AppDomains, shelf: Partial<routines.Shelf>): AppDomains => ({
  ...state,
  routines: { ...state.routines, ...shelf },
});

export const routineOf = (state: AppDomains, id: string): Routine | undefined =>
  state.routines.routines.find((routine) => routine.id === id);

/** Under way, with a step still to come. One whose last steps were taken out of it has ended. */
export function runOf(state: AppDomains, id: string, now: Date): routines.RoutineRun | undefined {
  const routine = routineOf(state, id);
  const run = runUnderWay(state.routines.runs, id, now);
  return routine && run && routines.nextStep(routine, run) ? run : undefined;
}

/**
 * The last of today's runs that has ended, and one from before 04:00 that ended after it.
 * Its ticks stay until the day turns.
 */
export function runToday(
  state: AppDomains,
  id: string,
  now: Date,
): routines.RoutineRun | undefined {
  const today = loggingDay(now);
  const open = runOf(state, id, now);
  return state.routines.runs
    .filter((run) => run.routineId === id && run !== open)
    .filter(
      ({ date, finishedAt }) =>
        date === today || (finishedAt !== undefined && loggingDay(new Date(finishedAt)) === today),
    )
    .sort((a, b) => Date.parse(b.startedAt) - Date.parse(a.startedAt))[0];
}

export const ranToday = (state: AppDomains, id: string, now: Date): boolean =>
  runToday(state, id, now) !== undefined;

/** The step a run is at, counted from one, or nothing where it is not under way. */
export function placeOf(
  state: AppDomains,
  routine: Routine,
  now: Date,
): { step: routines.Step; n: number } | undefined {
  const run = runOf(state, routine.id, now);
  const step = run && routines.nextStep(routine, run);
  return step && { step, n: routine.steps.indexOf(step) + 1 };
}

export function makeRoutine(
  state: AppDomains,
  title: string,
  now: Date,
): { state: AppDomains; id: string } | undefined {
  const name = title.trim();
  if (name === '') return undefined;
  const made = routines.create(state.routines.routines, name, now);
  const id = made[made.length - 1]!.id;
  return {
    state: clearTyped(use(withShelf(state, { routines: made }), 'routines'), 'routine'),
    id,
  };
}

/** One of the routines offered before there is one, as if its steps had been typed. */
export function starterRoutine(
  state: AppDomains,
  title: string,
  steps: readonly string[],
  now: Date,
): Changed & { id: string } {
  const made = makeRoutine(state, title, now)!;
  const { id } = made;
  return {
    ...saved(
      steps.reduce((next, step) => addStep(next, id, step, now), made.state),
      title,
      (later) => (routineOf(later, id) ? removeRoutine(later, id).state : later),
    ),
    id,
  };
}

/** Those that are ready and not among the person's own, by name. */
export const startersLeft = (state: AppDomains) =>
  ROUTINES.starter.filter(({ title }) =>
    state.routines.routines.every((held) => held.title.trim() !== title),
  );

const edited = (state: AppDomains, next: (held: readonly Routine[]) => readonly Routine[]) =>
  withShelf(state, { routines: next(state.routines.routines) });

/** A name or a step cleared while it is typed keeps its last words, so none is nameless. */
export const nameRoutine = (state: AppDomains, id: string, title: string): AppDomains =>
  title.trim() === '' || routineOf(state, id) === undefined
    ? state
    : edited(state, (held) => routines.rename(held, id, title.trim()));

const hasStep = (state: AppDomains, id: string, step: string): boolean =>
  routineOf(state, id)?.steps.some((held) => held.id === step) === true;

export const nameStep = (state: AppDomains, id: string, step: string, title: string): AppDomains =>
  title.trim() === '' || !hasStep(state, id, step)
    ? state
    : edited(state, (held) => routines.renameStep(held, id, step, title.trim()));

/** What was typed as a step's minutes: a whole number from 1, or none. */
export function timeStep(state: AppDomains, id: string, step: string, typed: string): AppDomains {
  if (!hasStep(state, id, step)) return state;
  const minutes = Math.round(Number(typed));
  const given = Number.isFinite(minutes) && minutes >= 1 ? Math.min(minutes, 600) : undefined;
  return edited(state, (held) => routines.setStepMinutes(held, id, step, given));
}

export function addStep(state: AppDomains, id: string, title: string, now: Date): AppDomains {
  const name = title.trim();
  if (name === '' || routineOf(state, id) === undefined) return state;
  return clearTyped(
    edited(state, (held) => routines.addStep(held, id, name, now)),
    'step',
  );
}

export function moveStepUp(state: AppDomains, id: string, step: string): AppDomains {
  const ids = routineOf(state, id)?.steps.map((held) => held.id) ?? [];
  const at = ids.indexOf(step);
  if (at < 1) return state;
  ids.splice(at - 1, 2, ids[at]!, ids[at - 1]!);
  return edited(state, (held) => routines.reorderSteps(held, id, ids));
}

export function removeStep(state: AppDomains, id: string, step: string): Changed {
  const steps = routineOf(state, id)?.steps ?? [];
  const at = steps.findIndex((held) => held.id === step);
  const gone = steps[at];
  if (gone === undefined) return { state };
  return {
    state: edited(state, (held) => routines.removeStep(held, id, step)),
    announce: `${KIT.removed}.`,
    undo: {
      lines: { line1: KIT.removed, line2: gone.title },
      name: LOG.undo(KIT.removeWhat(gone.title)),
      inverse: (later) =>
        edited(later, (held) =>
          held.map((routine) => {
            if (routine.id !== id || routine.steps.some((one) => one.id === step)) return routine;
            const back = [...routine.steps];
            back.splice(at, 0, gone);
            return { ...routine, steps: back };
          }),
        ),
      about: [],
    },
  };
}

/** The routine goes with every run of it, and Undo brings back all of it. */
export function removeRoutine(state: AppDomains, id: string): Changed {
  const at = state.routines.routines.findIndex((routine) => routine.id === id);
  const gone = state.routines.routines[at];
  if (gone === undefined) return { state };
  const runs = state.routines.runs.filter((run) => run.routineId === id);
  return {
    state: withShelf(state, {
      routines: routines.remove(state.routines.routines, id),
      runs: routines.removeRunsOf(state.routines.runs, id),
    }),
    announce: `${ROUTINES.removed}.`,
    undo: {
      lines: { line1: ROUTINES.removed, line2: gone.title },
      name: LOG.undo(KIT.removeWhat(gone.title)),
      inverse(later) {
        if (routineOf(later, id)) return later;
        const held = [...later.routines.routines];
        held.splice(at, 0, gone);
        return withShelf(later, { routines: held, runs: [...later.routines.runs, ...runs] });
      },
      about: [],
    },
  };
}

const withRuns = (state: AppDomains, runs: readonly routines.RoutineRun[]): AppDomains =>
  withShelf(state, { runs });

/** Begun. Taken back within six seconds, it was never begun. */
export function startRoutine(state: AppDomains, id: string, now: Date): Changed {
  const routine = routineOf(state, id);
  if (!routine || routine.steps.length === 0 || runOf(state, id, now)) return { state };
  const { runs } = state.routines;
  const held = runUnderWay(runs, id, now);
  const ready = held ? routines.finishRun(runs, held.id, now) : runs;
  const next = withRuns(state, routines.startRun(ready, routine, now));
  const run = runOf(next, id, now)!.id;
  return {
    state: next,
    announce: `${ROUTINES.started}. ${ROUTINES.at(1, routine.steps.length)}, ${routine.steps[0]!.title}.`,
    undo: {
      lines: { line1: ROUTINES.started, line2: routine.title },
      name: LOG.undo(ROUTINES.started),
      inverse: (later) =>
        later.routines.runs.some((held) => held.id === run)
          ? withRuns(later, routines.abandonRun(later.routines.runs, run))
          : later,
      about: [],
    },
  };
}

/**
 * A step ticked, in any order. The last one finishes the run, and nothing is said
 * anywhere about one that was not ticked.
 */
export function tickStep(state: AppDomains, id: string, step: string, now: Date): Changed {
  const routine = routineOf(state, id);
  const run = runOf(state, id, now);
  if (!routine || !run || !hasStep(state, id, step)) return { state };
  let runs = routines.tickStep(state.routines.runs, routine, run.id, step, now);
  const next = routines.nextStep(
    routine,
    runs.find((held) => held.id === run.id),
  );
  if (!next) runs = routines.finishRun(runs, run.id, now);
  const title = routine.steps.find((held) => held.id === step)!.title;
  return {
    state: withRuns(state, runs),
    announce: next
      ? `${ROUTINES.done}: ${title}. ${ROUTINES.at(routine.steps.indexOf(next) + 1, routine.steps.length)}, ${next.title}.`
      : `${ROUTINES.done}: ${title}. ${ROUTINES.finished}.`,
    undo: {
      lines: { line1: ROUTINES.done, line2: title },
      name: LOG.undo(title),
      inverse: (later) => untick(later, run, step),
      about: [],
    },
  };
}

/** A run going again from where it was, as it was before it ended or moved on. */
const placed = (state: AppDomains, was: routines.RoutineRun): AppDomains =>
  withRuns(
    state,
    state.routines.runs.map((held) => {
      if (held.id !== was.id) return held;
      const { finishedAt: _finished, place: _place, ...open } = held;
      return was.place === undefined ? open : { ...open, place: was.place };
    }),
  );

/** The tick taken back, and with it the finish it brought. */
function untick(state: AppDomains, was: routines.RoutineRun, step: string): AppDomains {
  if (!state.routines.runs.some((held) => held.id === was.id)) return state;
  return placed(withRuns(state, routines.untickStep(state.routines.runs, was.id, step)), was);
}

export function untickStep(state: AppDomains, id: string, step: string, now: Date): AppDomains {
  const run = runOf(state, id, now);
  return run ? untick(state, run, step) : state;
}

/**
 * On to the next step, with nothing written about this one. From the last there is no
 * step to go to, so it ends as it would have with a tick.
 */
export function skipStep(state: AppDomains, id: string, now: Date): Changed {
  const routine = routineOf(state, id);
  const run = runOf(state, id, now);
  const at = routine && run && routines.nextStep(routine, run);
  if (!routine || !run || !at) return { state };
  const next = withRuns(state, routines.moveOn(state.routines.runs, routine, run.id));
  const { step, n } = placeOf(next, routine, now)!;
  if (step === at) return finishRoutine(state, id, now, ROUTINES.finished);
  const where = ROUTINES.at(n, routine.steps.length);
  return {
    state: next,
    announce: `${where}, ${step.title}.`,
    undo: {
      lines: { line1: where, line2: step.title },
      name: ROUTINES.undoSkip(at.title),
      inverse: (later) => placed(later, run),
      about: [],
    },
  };
}

/**
 * Ended where it is. Nothing records which steps were left, and one with no step ticked is
 * not kept: it did not run.
 */
export function finishRoutine(
  state: AppDomains,
  id: string,
  now: Date,
  said: string = ROUTINES.stopped,
): Changed {
  const run = runOf(state, id, now);
  const routine = routineOf(state, id);
  if (!run || !routine) return { state };
  const { runs } = state.routines;
  const kept = run.ticked.length > 0;
  const how = kept ? said : ROUTINES.stopped;
  return {
    state: withRuns(
      state,
      kept ? routines.finishRun(runs, run.id, now) : routines.abandonRun(runs, run.id),
    ),
    announce: `${how}: ${routine.title}.`,
    undo: {
      lines: { line1: how, line2: routine.title },
      name: LOG.undo(`${how}: ${routine.title}`),
      inverse: (later) =>
        kept ? placed(later, run) : withRuns(later, [...later.routines.runs, run]),
      about: [],
    },
  };
}

// ---------------------------------------------------------------- the whole tool

/** What its "⋯" offers: off Home with everything in it kept, or on it. */
export function homeWords(state: AppDomains, id: OpenTool): { off: string; line: string } {
  const held = holds(state, id);
  return has(state, id)
    ? { off: TOOLS.takeOff, line: held ? TOOLS.takeOffLine : TOOLS.takeOffEmpty }
    : { off: TOOLS.putOn, line: held ? TOOLS.putOnLine : '' };
}

export function homeSwitch(state: AppDomains, id: OpenTool, now: Date): Changed {
  const on = !has(state, id);
  const said = on ? TOOLS.isOn : TOOLS.takenOff;
  const line = on || !holds(state, id) ? '' : ` ${TOOLS.takeOffLine}`;
  const { tools, off } = state.bench;
  return {
    state: on ? keep(state, id) : remove(state, id, now),
    announce: `${said}.${line}`,
    undo: {
      lines: { line1: said, line2: TOOLS.names[id] },
      name: LOG.undo(said),
      inverse(later) {
        const { tools: _tools, off: _off, ...bench } = later.bench;
        return {
          ...later,
          bench: {
            ...bench,
            ...(tools === undefined ? {} : { tools }),
            ...(off === undefined ? {} : { off }),
          },
        } as AppDomains;
      },
      about: [],
    },
  };
}

/** What is typed in each tool's fields and not added yet, by the names they begin with. */
const TYPED: Readonly<Record<KitTool, readonly string[]>> = {
  timer: ['timer'],
  plans: ['plan'],
  mindfulness: [],
  exercise: ['move'],
  preparation: ['prep'],
  routines: ['routine', 'step'],
};

/** Everything in it goes, and there is no Undo. It stays on Home, empty. */
export function deleteAll(state: AppDomains, id: KitTool): Changed {
  let next: AppDomains = { ...state };
  if (id === 'routines') next = withShelf(next, { routines: [], runs: [] });
  else delete next[id as Exclude<KitTool, 'routines'>];
  if (next.bench.clock?.tool === id) {
    const { clock: _clock, ...bench } = next.bench;
    next = { ...next, bench: bench as AppDomains['bench'] };
  }
  return { state: TYPED[id].reduce(clearTyped, next), announce: LOG.deleted };
}
