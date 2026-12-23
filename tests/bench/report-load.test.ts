// @vitest-environment jsdom
// The clinician's sheet comes in its own file, after the log is opened. Until it
// is here the page says its name and can be left; if it does not come, it says so.

import { afterEach, describe, expect, it, vi } from 'vitest';
import type { AppDomains } from '../../src/app/state';

const load = vi.hoisted(() => ({
  area: undefined as unknown,
  settle: undefined as undefined | ((ok: boolean) => void),
  asked: 0,
}));
vi.mock('../../src/bench/screens/report-load', async () => {
  const real = await import('../../src/bench/screens/report');
  let first = true;
  return {
    loadedReport: () => load.area,
    loadReport: () => {
      // mount.ts asks once for every test file.
      if (first) {
        first = false;
        return Promise.resolve(real);
      }
      load.asked += 1;
      return new Promise((done, fail) => {
        load.settle = (ok) => {
          if (ok) done((load.area = real));
          else fail(new Error('offline'));
        };
      });
    },
  };
});

const { goBack, mount, nameOf, reload, unmount } = await import('./mount');
afterEach(() => {
  unmount();
  load.area = undefined;
  load.asked = 0;
});

async function waiting() {
  const m = await mount('2026-11-24T10:05:00', 'empty');
  const tap = (id: string) => m.container.querySelector<HTMLElement>(`[id="${id}"]`)!.click();
  expect(load.asked).toBe(0);
  m.store.updateDomains((state) => ({
    ...state,
    bench: { ...(state as AppDomains).bench, medicationOn: true },
  }));
  tap('t-tools');
  expect(load.asked).toBe(0);
  tap('tl-medication');
  expect(load.asked).toBe(1);
  tap('m-logSheet');
  const page = () => m.container.querySelector('.body.log')!;
  return { m, tap, page };
}

describe('while the sheet is on its way', () => {
  it('shows the page’s name, then the page', async () => {
    const { m, page } = await waiting();
    expect(nameOf(m.container.querySelector('#p-head')!)).toBe('For your prescriber');
    expect(page().textContent).toBe('For your prescriber');
    load.settle!(true);
    await vi.waitFor(() => expect(page().textContent).toContain('Nothing to summarise yet'));
  });

  it('is itself when it arrives, on a page nothing else redraws', async () => {
    const { m, tap, page } = await waiting();
    load.settle!(true);
    await vi.waitFor(() => expect(page().textContent).toContain('Nothing to summarise yet'));
    goBack();
    tap('m-logAbout');
    load.area = undefined;
    const back = await reload(m, 2);
    const text = () => back.container.querySelector('.body.log')!.textContent;
    expect(text()).toBe('About this tool');
    load.settle!(true);
    await vi.waitFor(() => expect(text()).toContain('What the evidence says'));
  });

  it('says when it did not come, and asks again on the next visit', async () => {
    const { tap, page } = await waiting();
    load.settle!(false);
    await vi.waitFor(() => expect(page().textContent).toContain('This page did not load.'));
    goBack();
    const asked = load.asked;
    tap('m-logSheet');
    expect(load.asked).toBeGreaterThan(asked);
    load.settle!(true);
    await vi.waitFor(() => expect(page().textContent).toContain('Nothing to summarise yet'));
  });
});
