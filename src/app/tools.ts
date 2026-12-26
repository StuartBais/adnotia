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

/** Whether anything has been written in a tool. */
export function holds(state: AppDomains, id: OpenTool): boolean {
  if (id === 'family') return state.children !== undefined;
  if (id === 'tasks') return state.tasks.length > 0;
  if (id === 'routines') return state.routines.routines.length > 0;
  if (id === 'plans') return (state.plans?.length ?? 0) > 0;
  const log = state[id];
  if (log === undefined) return false;
  // Preparation keeps its notes on childhood beside its days.
  const { days, ...rest } = log as { days?: Record<string, unknown> };
  return (
    Object.keys(days ?? {}).length > 0 ||
    Object.values(rest).some((value) => typeof value === 'string' && value !== '')
  );
}

/**
 * Whether a tool has been used: something is held in it, or it was started. Being on
 * Home is not using it, so a tool only chosen still says how sure anybody is (ADR-064).
 */
export const used = (state: AppDomains, id: OpenTool): boolean =>
  holds(state, id) || (state.bench.used ?? []).includes(id);

export const kept = (state: AppDomains): ToolId[] => TOOLS.filter((id) => has(state, id));

const inOrder = (tools: readonly OpenTool[]): OpenTool[] =>
  OPEN_TOOLS.filter((id) => tools.includes(id));

/** On Home or off it, by the person's own hand. Off, using it does not put it back. */
function placed(state: AppDomains, id: OpenTool, on: boolean): AppDomains {
  const others = (list: readonly OpenTool[] = []) => list.filter((held) => held !== id);
  const { off: _off, ...bench } = state.bench;
  const off = on ? others(state.bench.off) : inOrder([...(state.bench.off ?? []), id]);
  const tools = on ? inOrder([...(bench.tools ?? []), id]) : others(bench.tools);
  return { ...state, bench: { ...bench, tools, ...(off.length === 0 ? {} : { off }) } };
}

/** Puts a tool on Home, because the person said so. */
export const keep = (state: AppDomains, id: OpenTool): AppDomains =>
  has(state, id) ? state : placed(state, id, true);

/** A tool is used, which puts it on Home unless the person took it off. */
export function use(state: AppDomains, id: OpenTool): AppDomains {
  const marked = (state.bench.used ?? []).includes(id)
    ? state
    : { ...state, bench: { ...state.bench, used: inOrder([...(state.bench.used ?? []), id]) } };
  return (marked.bench.off ?? []).includes(id) ? marked : keep(marked, id);
}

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
  return placed(still, id, false);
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
