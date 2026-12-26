// @vitest-environment jsdom
// Family comes in its own file, when it is first opened. Until it is here the page
// says its name and can be left; if it does not come, it says so (report-load.test.ts
// holds the same of the clinician's sheet, which here has not come yet either).

import { afterEach, describe, expect, it, vi } from 'vitest';

const load = vi.hoisted(() => ({
  area: undefined as unknown,
  settle: undefined as undefined | ((ok: boolean) => void),
  asked: 0,
}));
vi.mock('../../src/bench/screens/family-load', async () => {
  const real = await import('../../src/bench/screens/family');
  let first = true;
  return {
    loadedFamily: () => load.area,
    loadFamily: () => {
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

/** The sheet's own file, as late as it is the first time anybody opens one. */
const paper = vi.hoisted(() => ({ area: undefined as unknown, late: false }));
vi.mock('../../src/bench/screens/report-load', async () => {
  const real = await import('../../src/bench/screens/report');
  return {
    loadedReport: () => paper.area,
    loadReport: async () => {
      if (paper.late) await new Promise((done) => setImmediate(done));
      return (paper.area = real);
    },
  };
});

const { goBack, mount, nameOf, reload, unmount } = await import('./mount');
afterEach(() => {
  unmount();
  load.area = undefined;
  load.asked = 0;
  paper.area = undefined;
  paper.late = true;
});

async function waiting() {
  const m = await mount('2026-11-24T10:05:00', 'nothing');
  const tap = (id: string) => m.container.querySelector<HTMLElement>(`[id="${id}"]`)!.click();
  tap('t-tools');
  expect(load.asked).toBe(0);
  tap('tl-family');
  expect(load.asked).toBe(1);
  const page = () => m.container.querySelector('.body.log')!;
  return { m, tap, page };
}

describe('while Family is on its way', () => {
  it('shows its name, then the page', async () => {
    const { m, page } = await waiting();
    expect(nameOf(m.container.querySelector('#p-head')!)).toBe('Family');
    expect(page().textContent).toBe('Family');
    load.settle!(true);
    await vi.waitFor(() => expect(page().textContent).toContain('What do you call them?'));
  });

  it('says when it did not come, and asks again on the next visit', async () => {
    const { tap, page } = await waiting();
    load.settle!(false);
    await vi.waitFor(() => expect(page().textContent).toContain('This page did not load.'));
    goBack();
    const asked = load.asked;
    tap('tl-family');
    expect(load.asked).toBeGreaterThan(asked);
    load.settle!(true);
    await vi.waitFor(() => expect(page().textContent).toContain('What do you call them?'));
  });

  it('names the child whose page it was on when the app is opened again', async () => {
    const { m, tap, page } = await waiting();
    load.settle!(true);
    await vi.waitFor(() => expect(page().textContent).toContain('What do you call them?'));
    const name = m.container.querySelector<HTMLTextAreaElement>('#k-family-name')!;
    name.value = 'Sam';
    name.dispatchEvent(new Event('input', { bubbles: true }));
    tap('k-family-add');
    load.area = undefined;
    const back = await reload(m, 2);
    const text = () => back.container.querySelector('.body.log')!.textContent;
    expect(text()).toBe('Sam');
    load.settle!(true);
    await vi.waitFor(() => expect(text()).toContain('What we have noticed'));
  });
});

describe('a page of Family’s opened before Family has come', () => {
  type Mounted = Awaited<ReturnType<typeof mount>>;
  const at = (m: Mounted, id: string) => m.container.querySelector<HTMLElement>(`[id="${id}"]`);
  const type = (m: Mounted, id: string, text: string) => {
    const field = at(m, id) as HTMLTextAreaElement;
    field.value = text;
    field.dispatchEvent(new Event('input', { bubbles: true }));
  };
  const text = (m: Mounted) => m.container.querySelector('.body.log')!.textContent;
  const here = async () => {
    const { m, tap } = await waiting();
    load.settle!(true);
    await vi.waitFor(() => expect(at(m, 'k-family-name')).not.toBeNull());
    type(m, 'k-family-name', 'Sam');
    tap('k-family-add');
    return { m, tap };
  };
  /** Opened again on the page it was on, with neither file here. */
  const again = async (m: Mounted) => {
    load.area = undefined;
    paper.area = undefined;
    const back = await reload(m, 2);
    expect(document.querySelector('.print-sheet, .print-plain')).toBeNull();
    load.settle!(true);
    return back;
  };

  it('is drawn when it comes, from Learn, on a page that never changes', async () => {
    const m = await mount('2026-11-24T10:05:00', 'nothing');
    at(m, 't-learn')!.click();
    at(m, 'ev-family')!.click();
    expect(text(m)).toBe('About these tools');
    load.settle!(true);
    await vi.waitFor(() => expect(at(m, 'fr-notes')).not.toBeNull());
  });

  it('is drawn when it comes, with nothing yet in what it shows', async () => {
    const { m, tap } = await here();
    tap('m-familyPair');
    const back = await again(m);
    await vi.waitFor(() => expect(at(back, 'k-pair-first')).not.toBeNull());
  });

  it('has the sheet, and its copy for paper, the first time it is opened', async () => {
    const { m, tap } = await here();
    tap('m-familyNotes');
    type(m, 'k-note-what', 'Threw both shoes');
    tap('k-add');
    tap('m-familySheet');
    const printed = () => document.querySelector('.print-sheet')?.textContent ?? '';
    await vi.waitFor(() => expect(text(m)).toContain('Threw both shoes'));
    expect(printed()).toContain('Threw both shoes');
    const back = await again(m);
    await vi.waitFor(() => expect(text(back)).toContain('Threw both shoes'));
    expect(printed()).toContain('Threw both shoes');
  });

  it('has the schedule’s copy for paper', async () => {
    const { m, tap } = await here();
    tap('m-familyRoutines');
    tap('r-new');
    type(m, 'k-routine-name', 'Bedtime');
    tap('r-make');
    type(m, 'k-step-title', 'Teeth');
    tap('r-add');
    tap('r-changed');
    goBack();
    tap('m-familySchedule');
    await again(m);
    const printed = () => document.querySelector('.print-plain')?.textContent ?? '';
    await vi.waitFor(() => expect(printed()).toContain('Teeth'));
  });
});
