// What a restored backup leaves as it was on this device (ADR-060). The kernel merges
// what the person recorded (src/kernel/backup/merge.ts); this is the app's own part.

import * as model from '../domains/tasks';
import type { AdnotiaDocument } from '../kernel/store';
import { apart, held } from './held';
import { migrateApp, openSession, OPEN_TOOLS, type AppDomains, type OpenTool } from './state';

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
 * The merged document, as the app opens it. This device keeps its display,
 * its lock, its place, any clock running and any words half typed; Home has the tools
 * of both. A file from the first build says which tools it had by what is in them.
 */
export function restored(
  live: AppDomains,
  merged: Readonly<AdnotiaDocument>,
  file: Readonly<AdnotiaDocument>,
  now: Date,
): AdnotiaDocument {
  const domains = held(merged);
  const theirs = file.domains['bench'] as Partial<AppDomains['bench']> | undefined;
  const from = held(file);
  const tools: readonly unknown[] = [
    ...(live.bench.tools ?? []),
    ...(theirs?.tools ?? OPEN_TOOLS.filter((id) => holds(from, id))),
  ];
  const medication =
    live.bench.medicationOn === true ||
    (theirs ? theirs.medicationOn === true : file.kernel.enabledModules.includes('medication'));
  const bench: AppDomains['bench'] = {
    ...(theirs?.logCover === undefined ? {} : { logCover: theirs.logCover }),
    ...live.bench,
    tools: OPEN_TOOLS.filter((id) => tools.includes(id)),
    ...(medication ? { medicationOn: true } : {}),
  };
  // A task being worked on here goes on being. One that was running when the file was
  // made does not start again: its session ends when the app was last left, or at its
  // own start where the file does not say.
  const running = model.running(live.tasks);
  const left = Date.parse(theirs?.away?.since ?? '');
  const tasks = domains.tasks.map((task) => {
    if (task.id === running?.id) return running;
    const started = Date.parse(openSession(task)?.start ?? '');
    if (Number.isNaN(started)) return task;
    return model.stopWork([task], task.id, new Date(left >= started ? left : started))[0]!;
  });
  return { ...merged, ...apart(migrateApp({ ...domains, tasks, bench }, now), merged.family) };
}
