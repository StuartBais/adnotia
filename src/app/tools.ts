// The tools (ADR-058): what they are, what each is for, and which are on Home.
// Pure, as actions.ts is. All of them can be opened by anybody at any time. A tool
// taken off Home keeps everything written in it.

import type { Tier } from '../kernel/registry/types';
import { pause, setAside } from './actions';
import { OPEN_TOOLS, present, type AppDomains, type OpenTool, type ToolId } from './state';

/** Every tool under what it is for, in the one order they are ever listed in. */
export const GROUPS: readonly {
  id: 'going' | 'body' | 'care' | 'child';
  tools: readonly ToolId[];
}[] = [
  { id: 'going', tools: ['timer', 'tasks', 'routines', 'plans'] },
  { id: 'body', tools: ['mindfulness', 'exercise', 'sleep'] },
  { id: 'care', tools: ['medication', 'preparation'] },
  { id: 'child', tools: ['family'] },
];

export const TOOLS: readonly ToolId[] = GROUPS.flatMap((group) => group.tools);

/**
 * What Home offers for what a person might say, one tool each. Which is tapped is
 * kept nowhere: it is a way in, not an answer to anything.
 */
export const NEEDS = ['start', 'full', 'settle', 'forget', 'sleep'] as const;
export type Need = (typeof NEEDS)[number];

/** Whether a tool is on Home. For Medication that is whether it is on at all. */
export const has = (state: AppDomains, id: ToolId): boolean =>
  id === 'medication' ? state.bench.medicationOn === true : (state.bench.tools ?? []).includes(id);

/** The medication log, on or off. Off, everything written in it stays. */
export function withMedication(state: AppDomains, on: boolean): AppDomains {
  const { medicationOn: _was, ...bench } = state.bench;
  return { ...state, bench: on ? { ...bench, medicationOn: true } : bench } as AppDomains;
}

export const kept = (state: AppDomains): ToolId[] => TOOLS.filter((id) => has(state, id));

function withTools(state: AppDomains, tools: readonly OpenTool[]): AppDomains {
  return {
    ...state,
    bench: { ...state.bench, tools: OPEN_TOOLS.filter((id) => tools.includes(id)) },
  };
}

/** Puts a tool on Home, where it stays. Using one does this. */
export const keep = (state: AppDomains, id: OpenTool): AppDomains =>
  has(state, id) ? state : withTools(state, [...(state.bench.tools ?? []), id]);

/**
 * Takes a tool off Home and leaves what is in it. A clock should not run on for a
 * tool that was just put away, so what is running or paused in Tasks is set aside.
 */
export function remove(state: AppDomains, id: ToolId, now: Date): AppDomains {
  if (id === 'medication') return withMedication(state, false);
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

/**
 * How well founded each is, in the rubric's tiers. Where a tool has an entry of
 * its own, that is the entry's (a test holds them to it). The Focus timer, Tasks
 * and If-then plans take the tier the rubric gives timers, task-breaking and
 * implementation-intention prompts. Nobody has given adult routines one, and a
 * tier is not this file's to give, so there is none. Family has several tools in
 * it, and each says its own on its own page.
 */
export const TIER_OF: Readonly<Record<Exclude<ToolId, 'family'>, Tier | undefined>> = {
  timer: 'C',
  tasks: 'C',
  routines: undefined,
  plans: 'C',
  mindfulness: 'B',
  exercise: 'B',
  sleep: 'B',
  medication: 'A',
  preparation: 'A',
};
