import { afterEach, describe, expect, it, vi } from 'vitest';
import { SCENARIOS } from '../../src/bench/example';
import {
  advance,
  choices,
  goBack,
  historyDepth,
  mount,
  outlastFade,
  outlastSheet,
  pressTab,
  settle,
  type,
  unmount,
  type Mounted,
  toTasks,
} from './mount';

// SPEC 3, "Counting the five choices": no screen offers more than five main
// choices. screens.test.ts holds each drawn screen to its own count; this
// walks every screen the prototype has, in every scenario About can load and
// on both place colours, so a screen nobody thought to count is counted too.

const TUE_1005 = '2026-11-24T10:05:00';
const PLACES = ['charcoal', 'white'] as const;
// One walk is some 500 screens and takes about three seconds alone. Beside
// the rest of the suite on a few cores it has taken over seven, past the five
// a test gets unless it says otherwise.
const WALK_MS = 60_000;

afterEach(unmount);

const byId = (m: Mounted, key: string) => m.container.querySelector<HTMLElement>(`[id="${key}"]`);
const ids = (m: Mounted, selector: string) =>
  [...m.container.querySelectorAll<HTMLElement>(selector)].map((node) => node.id);

/** Lets a sheet or Focus finish coming or going, and the tap guard pass. */
function rest(m: Mounted): void {
  outlastSheet();
  outlastFade();
  vi.advanceTimersByTime(1);
  settle(m);
}

describe('five choices at most, on every screen (SPEC 3)', () => {
  for (const scenario of SCENARIOS) {
    for (const places of PLACES) {
      it(`${scenario.label}, ${places} places`, { timeout: WALK_MS }, async () => {
        const m = await mount(TUE_1005, scenario.id, (state) => ({
          ...state,
          bench: { ...state.bench, settings: { ...state.bench.settings, places } },
        }));
        const seen: string[] = [];
        const count = (screen: string) => {
          rest(m);
          seen.push(screen);
          expect(choices(m.container), `${scenario.id}, ${places}: ${screen}`).toBeLessThanOrEqual(
            5,
          );
        };
        /** How deep this is, and which sheet is up: one can take another's place. */
        const here = () =>
          `${historyDepth()} ${m.container.querySelector('[role="dialog"]')?.textContent ?? ''}`;
        /** Opens what `key` names, counts it, runs `inside`, and comes back. */
        const visit = (key: string, screen: string, inside?: () => void) => {
          const control = byId(m, key);
          if (!control) return;
          const from = here();
          control.click();
          count(screen);
          inside?.();
          // Some open in place, with nothing to come back from.
          if (here() !== from) goBack();
          rest(m);
        };
        /** A task's own page, and every sheet it raises. */
        const taskPage = (row: string) =>
          visit(row, `task ${row}`, () => {
            visit('p-when', `${row}: when`, () => {
              for (const choice of ids(m, '.ts-panel [role="radio"]')) {
                byId(m, choice)?.click();
                count(`${row}: when, ${choice}`);
              }
            });
            visit('b-more', `${row}: more`);
            for (const option of ['m-note', 'm-rename', 'm-delete']) {
              byId(m, 'b-more')?.click();
              rest(m);
              const control = byId(m, option);
              if (!control) {
                goBack();
                rest(m);
                continue;
              }
              control.click();
              count(`${row}: ${option}`);
              goBack();
              rest(m);
            }
            visit('p-addstep', `${row}: add a step`);
            visit('b-focus', `${row}: focus`);
          });
        /** Me and the pages under it, from wherever this is. */
        const me = (from: string) =>
          visit('b-me', `${from}: me`, () => {
            visit('m-crisis', `${from}: crisis`);
            visit('m-settings', `${from}: settings`, () => {
              visit('k-passcode', `${from}: passcode`, () => {
                visit('k-set', `${from}: set a passcode`);
              });
              visit('k-backups', `${from}: backups`, () => {
                visit('k-save', `${from}: save a backup`);
              });
              visit('k-display', `${from}: display`);
              visit('k-data', `${from}: your data`, () => {
                visit('k-all', `${from}: delete everything`);
              });
            });
            visit('m-about', `${from}: about`);
          });

        /** A tool's "⋯", and the question that takes its place before a delete. */
        const more = (tool: string) =>
          visit('b-more', `${tool}: more`, () => {
            // There only once something is written.
            const remove = byId(m, 'l-delete');
            if (!remove) return;
            remove.click();
            count(`${tool}: delete`);
          });

        count('today');
        visit('b-lit', 'today: focus', () => visit('b-capture', 'focus: capture'));
        visit('b-capture', 'today: capture');
        visit('b-handle', 'today: drawer');
        me('today');

        toTasks(m.container);
        count('tasks');
        visit('b-capture', 'tasks: capture');
        visit('b-handle', 'tasks: drawer');
        for (const list of ['No date', 'Today', 'Coming up', 'Done']) {
          pressTab(m.container, list);
          count(`tasks: ${list}`);
          for (const row of ids(m, '.screen .rowbtn[id^="r-"]')) {
            pressTab(m.container, list);
            taskPage(row);
          }
        }
        more('tasks');

        for (const tab of ['home', 'tools', 'learn']) {
          byId(m, `t-${tab}`)!.click();
          count(tab);
          me(tab);
        }
        // The sheet that keeps going, empty and with what was just written on it.
        byId(m, 't-home')!.click();
        rest(m);
        visit('n-full', 'home: a full head', () => {
          type(m, 'Ring the surgery');
          byId(m, 'c-save')!.click();
          count('home: a full head, one written');
        });
        byId(m, 't-learn')!.click();
        rest(m);
        // Learn, and every page it opens, and every page they open.
        for (const row of ids(m, '.screen .rowbtn')) {
          visit(row, `learn ${row}`, () => {
            for (const next of ids(m, '.screen .rowbtn')) visit(next, `learn ${row} ${next}`);
          });
        }

        byId(m, 't-tools')!.click();
        rest(m);
        // Each tool as it opens, what it opens in turn, and its "⋯".
        for (const tool of ['timer', 'plans', 'mindfulness', 'exercise', 'preparation']) {
          visit(`tl-${tool}`, `tool ${tool}`, () => {
            const fold = m.container.querySelector<HTMLElement>('.screen [aria-expanded="false"]');
            if (fold) {
              fold.click();
              count(`${tool}, unfolded`);
            }
            for (const row of ids(m, '.screen .rowbtn')) {
              visit(row, `${tool}: ${row}`, () => {
                const start = byId(m, 'k-start');
                if (!start) return;
                start.click();
                count(`${tool}: ${row}, its clock running`);
                byId(m, 'k-did')!.click();
                count(`${tool}: ${row}, ended`);
              });
            }
            more(tool);
          });
        }
        visit('tl-timer', 'timer', () => {
          byId(m, 'k-start')!.click();
          count('timer, running');
          // Tasks, whatever it holds, with the clock's line and what Start does to it.
          toTasks(m.container);
          count('tasks: lists, the timer running');
          goBack();
          count('tasks: the day, the timer running');
          visit('b-idle', 'tasks: a task, the timer running');
          byId(m, 't-tools')!.click();
          rest(m);
          byId(m, 'tl-timer')!.click();
          rest(m);
          advance(m, 10);
          count('timer, up');
          byId(m, 'k-rest')!.click();
          count('timer, on a break');
          advance(m, 5);
          count('timer, the break over');
          byId(m, 'k-stop')!.click();
          count('timer, ended');
        });
        visit('tl-timer', 'timer, with a stretch before');
        visit('tl-plans', 'plans', () => {
          for (const more of ['one', 'another']) {
            byId(m, 'k-new')?.click();
            count(`plans, writing ${more}`);
            for (const half of ['cue', 'action']) {
              const field = byId(m, `k-plan-${half}`) as HTMLTextAreaElement;
              field.value = 'I put the kettle on';
              field.dispatchEvent(new Event('input', { bubbles: true }));
            }
            byId(m, 'k-add')!.click();
            count(`plans, with ${more}`);
          }
          byId(m, ids(m, '.plancard')[0]!)!.click();
          count('plans, changing one');
        });
        visit('tl-routines', 'routines', () => {
          for (const row of ids(m, '.screen .rowbtn[id^="rt-"]')) {
            visit(row, `routine ${row}`, () => {
              byId(m, 'r-start')?.click();
              if (byId(m, 'r-done')) {
                count(`routine ${row}, running`);
                byId(m, 'r-finish')!.click();
                count(`routine ${row}, ended`);
                goBack();
                rest(m);
                byId(m, row)!.click();
                count(`routine ${row}, ran today`);
              }
              byId(m, 'r-change')!.click();
              count(`routine ${row}, changing`);
            });
          }
          visit('r-new', 'new routine');
        });
        // The medication log: its door, and once it is on, every page and
        // sheet behind it (medication-sleep.md section 3).
        visit('tl-medication', 'medication', () => {
          visit('m-logAbout', 'log: about');
          byId(m, 'l-yes')!.click();
          // What is taken is asked first, over the page it is for.
          count('log: what you take');
          byId(m, 'lt-done')!.click();
          rest(m);
          count('log: today');
          for (const group of ['worked', 'effects', 'night', 'life']) {
            byId(m, `l-more-${group}`)!.click();
          }
          count('log: today, open');
          byId(m, 'l-side-dry')!.click();
          byId(m, 'l-rebound-mild')!.click();
          count('log: today, with follow-ups');
          visit('m-logBefore', 'log: before');
          visit('m-logRecords', 'log: past days', () => visit('ld-2026-11-24', 'log: a day'));
          visit('m-logSheet', 'log: for your prescriber', () => {
            visit('d-read', 'log: the sheet');
            visit('d-cover', 'log: cover');
            visit('d-overall', 'log: overall');
            visit('d-questions', 'log: questions', () => {
              visit('q-new', 'log: new question');
              visit('q-had', 'log: appointment');
              byId(m, 'q-had')!.click();
              byId(m, 'q-mark')!.click();
              count('log: appointment marked');
            });
          });
          more('log');
        });
        visit('tl-sleep', 'sleep', () => {
          byId(m, 'l-more-how')!.click();
          count('sleep, open');
          byId(m, 'l-quality-latency')!.click();
          visit('m-sleepRecords', 'sleep: past nights', () =>
            visit('ld-2026-11-24', 'sleep: a night'),
          );
          visit('m-sleepAbout', 'sleep: about');
          more('sleep');
        });

        // Home with all nine on it, and the page that says which are.
        byId(m, 't-home')!.click();
        rest(m);
        visit('m-kept', 'kept', () => {
          for (const pick of ids(m, '.pick[aria-pressed="false"]')) {
            byId(m, pick)!.click();
            rest(m);
            // Medication asks its own question first.
            if (byId(m, 'l-yes')) {
              byId(m, 'l-yes')!.click();
              byId(m, 'lt-done')?.click();
              rest(m);
            }
            if (!byId(m, 'ch-timer')) goBack();
            rest(m);
          }
          count('kept, all of them');
        });
        count('home, every tool on it');
        expect(ids(m, '.toolcard')).toHaveLength(10);

        // The walk reached what it set out to: a page that silently failed
        // to open would otherwise pass by being skipped.
        for (const screen of [
          'today: settings',
          'today: crisis',
          'today: about',
          'home',
          'tools',
          'learn m-notHere x-child-medication',
          'mindfulness: pr-three-minutes, its clock running',
          'mindfulness: pr-three-minutes, ended',
          'timer, up',
          'timer, ended',
          'plans, changing one',
          'preparation: m-prepSheet',
          'log: what you take',
          'log: a day',
          'sleep: a night',
          'home, every tool on it',
        ]) {
          expect(seen).toContain(screen);
        }
        expect(seen.some((screen) => screen.endsWith(': m-rename'))).toBe(scenario.id !== 'empty');
      });
    }
  }
});
