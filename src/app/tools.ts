// The tools a person has chosen, and what that puts in the app (ADR-057). Pure,
// as actions.ts is. A tool taken away keeps everything written in it.

import type { Tier } from '../kernel/registry/types';
import { pause, setAside } from './actions';
import { turnOff } from './medication';
import {
  OPEN_TOOLS,
  present,
  type AppDomains,
  type OpenTool,
  type Tab,
  type ToolId,
} from './state';

export const TOOLS: readonly ToolId[] = [...OPEN_TOOLS, 'medication'];

/** Whether the first open's question has been answered or skipped. */
export const asked = (state: AppDomains): boolean =>
  state.bench.tools !== undefined || state.bench.medicationOn === true;

export const has = (state: AppDomains, id: ToolId): boolean =>
  id === 'medication' ? state.bench.medicationOn === true : (state.bench.tools ?? []).includes(id);

export const chosen = (state: AppDomains): ToolId[] => TOOLS.filter((id) => has(state, id));

/** The chosen tools that keep a day, which is what Today opens. */
export const onToday = (state: AppDomains): ('sleep' | 'medication')[] =>
  (['sleep', 'medication'] as const).filter((id) => has(state, id));

export const tabsOf = (state: AppDomains): Tab[] => [
  'today',
  ...(['tasks', 'routines'] as const).filter((id) => has(state, id)),
  'tools',
];

function withTools(state: AppDomains, tools: readonly OpenTool[]): AppDomains {
  return {
    ...state,
    bench: { ...state.bench, tools: OPEN_TOOLS.filter((id) => tools.includes(id)) },
  };
}

/** Answers the first open's question. None is an answer: it was skipped. */
export const choose = (state: AppDomains, tools: readonly OpenTool[]): AppDomains =>
  withTools(state, tools);

export const add = (state: AppDomains, id: OpenTool): AppDomains =>
  withTools(state, [...(state.bench.tools ?? []), id]);

/**
 * Takes a tool away and leaves what is in it. A clock nobody can see would run
 * on, so what is running or paused in Tasks is set aside first.
 */
export function remove(state: AppDomains, id: ToolId, now: Date): AppDomains {
  if (id === 'medication') return turnOff(state).state;
  const current = id === 'tasks' ? present(state, now) : undefined;
  const still =
    current && current.kind !== 'none'
      ? setAside(pause(state, current.task.id, now).state, current.task.id, now).state
      : state;
  return withTools(
    still,
    (still.bench.tools ?? []).filter((held) => held !== id),
  );
}

/** What the screens are drawn from: with Tasks not chosen, there are none. */
export const inView = (state: AppDomains): AppDomains =>
  has(state, 'tasks') || state.tasks.length === 0 ? state : { ...state, tasks: [] };

/**
 * How well founded each is, in the rubric's tiers. Sleep's and Medication's are
 * their own entries' (a test holds them to it). Tasks takes the tier the rubric
 * gives timers and task-breaking. Nobody has given adult routines one, and a tier
 * is not this file's to give, so there is none.
 */
export const TIER_OF: Readonly<Record<ToolId, Tier | undefined>> = {
  tasks: 'C',
  routines: undefined,
  sleep: 'B',
  medication: 'A',
};
