// What Tasks' "⋯" does to the whole tool, as kit.ts has it for the others. It is a file
// of its own because Tasks is there as the app opens and this is not wanted until later.

import { stepDraftKey, type Changed } from './actions';
import { homeSwitch } from './kit';
import { LOG } from './log-words';
import type { AppDomains } from './state';

/**
 * On Home, or off it. Off, what runs or is paused in Tasks is set aside (tools.ts), so
 * Undo gives that back as well: the task's clock as it was, unless the task has been
 * changed since.
 */
export function tasksHome(state: AppDomains, now: Date): Changed {
  const changed = homeSwitch(state, 'tasks', now);
  const { undo } = changed;
  if (!undo) return changed;
  const then = changed.state.tasks;
  const moved = state.tasks.filter((task, index) => then[index] !== task);
  const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
  return {
    ...changed,
    undo: {
      ...undo,
      about: moved.map((task) => task.id),
      inverse(later, at) {
        const back = undo.inverse(later, at);
        const { setAside, ...bench } = back.bench;
        const mark = same(setAside, changed.state.bench.setAside) ? state.bench.setAside : setAside;
        return {
          ...back,
          tasks: back.tasks.map((task) => {
            const was = moved.find((one) => one.id === task.id);
            const put = then.find((one) => one.id === task.id);
            return was && same(task, put) ? was : task;
          }),
          bench: (mark ? { ...bench, setAside: mark } : bench) as AppDomains['bench'],
        };
      },
    },
  };
}

/** Every task goes, and what was being typed for one. There is no Undo, and it stays on Home. */
export function deleteTasks(state: AppDomains): Changed {
  const { setAside: _aside, closedByApp: _closed, dated: _dated, ...bench } = state.bench;
  const { capture: _capture, ...drafts } = bench.drafts;
  const typed = new Set(state.tasks.map((task) => stepDraftKey(task.id)));
  const fields = Object.fromEntries(
    Object.entries(drafts.fields).filter(([key]) => !typed.has(key)),
  );
  return {
    state: {
      ...state,
      tasks: [],
      bench: { ...bench, passed: [], drafts: { ...drafts, fields } } as AppDomains['bench'],
    },
    announce: LOG.deleted,
  };
}
