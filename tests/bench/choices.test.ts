import { afterEach, describe, expect, it, vi } from 'vitest';
import { SCENARIOS } from '../../src/bench/example';
import {
  choices,
  goBack,
  mount,
  outlastFade,
  outlastSheet,
  press,
  pressTab,
  settle,
  unmount,
  type Mounted,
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
          // Paused, Today has five of its own, and the tools' names make six. It
          // is the one place over the five, and ADR-057 says why.
          const most = screen === 'today, with tools' ? 6 : 5;
          expect(choices(m.container), `${scenario.id}, ${places}: ${screen}`).toBeLessThanOrEqual(
            most,
          );
        };
        /** Opens what `key` names, counts it, runs `inside`, and comes back. */
        const visit = (key: string, screen: string, inside?: () => void) => {
          const control = byId(m, key);
          if (!control) return;
          control.click();
          count(screen);
          inside?.();
          goBack();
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
            visit('m-settings', `${from}: settings`);
            visit('m-about', `${from}: about`);
          });

        count('today');
        visit('b-lit', 'today: focus', () => visit('b-capture', 'focus: capture'));
        visit('b-capture', 'today: capture');
        visit('b-handle', 'today: drawer');
        me('today');

        press(m.container, 'Tasks');
        count('tasks');
        visit('b-capture', 'tasks: capture');
        visit('b-handle', 'tasks: drawer');
        for (const list of ['Inbox', 'Today', 'Coming up', 'Done']) {
          pressTab(m.container, list);
          count(`tasks: ${list}`);
          for (const row of ids(m, '.screen .rowbtn[id^="r-"]')) {
            pressTab(m.container, list);
            taskPage(row);
          }
        }
        me('tasks');

        press(m.container, 'Routines');
        count('routines');
        for (const row of ids(m, '.screen .rowbtn[id^="rt-"]')) visit(row, `routine ${row}`);
        visit('r-new', 'new routine');
        me('routines');

        press(m.container, 'Tools');
        count('tools');
        for (const row of ids(m, '.screen .rowbtn[id^="lib-"]')) visit(row, `library ${row}`);
        // The medication log: its door, and once it is on, every page and
        // sheet behind it (medication-sleep.md section 3).
        visit('tl-medication', 'medication', () => {
          visit('m-logAbout', 'log: about');
          byId(m, 'l-yes')!.click();
          count('log: index');
          visit('m-logDay', 'log: entry', () => {
            byId(m, 'l-more')!.click();
            count('log: entry, open');
            byId(m, 'l-side-dry')!.click();
            byId(m, 'l-rebound-mild')!.click();
            count('log: entry, with follow-ups');
            visit('l-take', 'log: what you take', () => visit('lt-times', 'log: times'));
          });
          for (const page of ['m-logRecords', 'm-logBefore']) visit(page, `log: ${page}`);
          visit('m-logSheet', 'log: daily record', () => {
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
          visit('b-more', 'log: more');
          byId(m, 'b-more')!.click();
          visit('l-delete', 'log: delete');
        });
        visit('tl-choose', 'choose', () => {
          byId(m, 'ch-sleep')!.click();
          count('choose, sleep');
        });
        visit('tl-sleep', 'sleep', () => {
          visit('m-sleepDay', 'sleep: a night', () => {
            byId(m, 'l-more')!.click();
            count('sleep: a night, open');
          });
          visit('m-sleepRecords', 'sleep: records');
          visit('m-sleepAbout', 'sleep: about');
          visit('b-more', 'sleep: more');
        });
        press(m.container, 'Today');
        count('today, with tools');
        byId(m, 't-tools')!.click();
        rest(m);
        me('tools');

        // The walk reached what it set out to: a page that silently failed
        // to open would otherwise pass by being skipped.
        for (const screen of [
          'today: settings',
          'today: crisis',
          'today: about',
          'tools',
          'log: index',
          'sleep: a night',
        ]) {
          expect(seen).toContain(screen);
        }
        expect(seen.some((screen) => screen.endsWith(': m-rename'))).toBe(scenario.id !== 'empty');
      });
    }
  }
});
