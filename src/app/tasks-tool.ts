// Deleting what is in Tasks, as kit.ts has it for the other tools. It is a file of its own
// because Tasks is there as the app opens and this is not wanted until later.

import { stepDraftKey, type Changed } from './actions';
import { LOG } from './log-words';
import type { AppDomains } from './state';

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
