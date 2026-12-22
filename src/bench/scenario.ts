// The prototype's scenario buttons: an example day put in place of what is there.
// Not part of the app, which is why it is not beside the rules it uses.

import type { AppDomains, AppState } from '../app/state';
import { DEFAULT_DRAWER, OPEN_TOOLS, wake } from '../app/state';
import { buildScenario, type ScenarioId } from './example';

/**
 * A scenario button (plan section 11). The records and the day are replaced;
 * the owner's settings, drafts and rewards are kept; then the app wakes, so a
 * forgotten clock closes, the day turns and slots pass as they would on a phone.
 * It opens on Today.
 */
export function loadScenario(state: AppDomains, id: ScenarioId, now: Date): AppDomains {
  const built = buildScenario(id, now);
  const { setAside: _a, closedByApp: _c, ui: _u, away: _w, ...kept } = state.bench;
  const bench: AppState = {
    ...kept,
    day: built.day,
    passed: [],
    drawer: { ...DEFAULT_DRAWER },
    ...(built.away === undefined ? {} : { away: built.away }),
  };
  // An example day is a day of tasks, so Tasks and Routines are there to see it in.
  // An empty one takes nothing away and adds nothing.
  if (id !== 'empty') {
    const tools = kept.tools ?? [];
    bench.tools = OPEN_TOOLS.filter((tool) => tool !== 'sleep' || tools.includes(tool));
  }
  return wake({ ...state, tasks: built.tasks, routines: built.routines, bench }, now).state;
}
