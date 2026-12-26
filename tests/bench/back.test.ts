import { afterEach, describe, expect, it, vi } from 'vitest';
import { scrollTo } from '../../src/bench/left';
import {
  button,
  controls,
  goBack,
  mount,
  nameOf,
  outlastSheet,
  press,
  reload,
  settle,
  stateOf,
  unmount,
  type Mounted,
} from './mount';

// Going back finds a page as it was left, at the same place in it and with the same rows
// open, and a page opened from more than one place names the one it was opened from
// (ADR-064). By the app's own button, and by the phone's swipe or the browser's Back,
// which are one thing here (goBack).

const AT = '2026-11-24T10:05:00';

afterEach(unmount);

const $ = (m: Mounted, id: string) => {
  const node = m.container.querySelector<HTMLElement>(`[id="${id}"]`);
  if (!node) throw new Error(`no ${id} on: ${m.container.querySelector('.screen')?.textContent}`);
  return node;
};
const tap = (m: Mounted, ...ids: string[]) => {
  for (const id of ids) {
    const node = $(m, id);
    node.focus();
    node.click();
    vi.advanceTimersByTime(1);
    settle(m);
  }
};
const page = (m: Mounted) => m.container.querySelector<HTMLElement>('.screen [data-scroll-key]')!;
const title = (m: Mounted) => m.container.querySelector('.screen h1')?.textContent;
const backName = (m: Mounted) => nameOf($(m, 'b-back'));
const shownOn = (node: HTMLElement) => node.textContent?.trim();

/** Each way back there is. */
const WAYS: [string, (m: Mounted) => void][] = [
  ['the app’s own button', (m) => tap(m, 'b-back')],
  ['the phone’s swipe', (m) => (goBack(), settle(m))],
];

describe('a page is gone back to as it was left', () => {
  it.each(WAYS)('at the same place in it, by %s', async (_, back) => {
    const m = await mount(AT);
    tap(m, 't-tools');
    page(m).scrollTop = 380;
    tap(m, 'tl-exercise');
    // The page opened starts at its own top, and not where the last one was.
    expect(page(m).scrollTop).toBe(0);
    page(m).scrollTop = 90;
    tap(m, 'm-evidence');
    expect(page(m).scrollTop).toBe(0);
    back(m);
    expect(title(m)).toBe('Exercise');
    expect(page(m).scrollTop).toBe(90);
    back(m);
    expect(title(m)).toBe('Tools');
    expect(page(m).scrollTop).toBe(380);
    // The row that was tapped has focus, and nothing is lost to the page.
    expect(document.activeElement).toBe($(m, 'tl-exercise'));
  });

  it.each(WAYS)('with the rows that were open still open, by %s', async (_, back) => {
    const m = await mount(AT, 'empty');
    tap(m, 't-tools', 'tl-sleep');
    const row = () => $(m, 'l-more-how');
    const inside = () => $(m, row().getAttribute('aria-controls')!);
    expect(row().getAttribute('aria-expanded')).toBe('false');
    tap(m, 'l-more-how');
    page(m).scrollTop = 210;
    tap(m, 'm-sleepRecords');
    back(m);
    expect(row().getAttribute('aria-expanded')).toBe('true');
    expect(inside().hidden).toBe(false);
    expect(page(m).scrollTop).toBe(210);
    // And one that was closed again is closed.
    tap(m, 'l-more-how', 'm-sleepRecords');
    back(m);
    expect(row().getAttribute('aria-expanded')).toBe('false');
    expect(inside().hidden).toBe(true);
  });

  it('and one opened again, rather than gone back to, starts at its top', async () => {
    const m = await mount(AT, 'empty');
    tap(m, 't-tools', 'tl-sleep', 'l-more-how');
    page(m).scrollTop = 210;
    goBack();
    settle(m);
    tap(m, 'tl-sleep');
    expect(page(m).scrollTop).toBe(0);
    expect($(m, 'l-more-how').getAttribute('aria-expanded')).toBe('false');
  });

  it('the same after Me was opened over it, and not on another tab’s page', async () => {
    const m = await mount(AT);
    tap(m, 't-tools');
    page(m).scrollTop = 380;
    tap(m, 'b-me', 'm-settings');
    goBack();
    goBack();
    settle(m);
    expect(page(m).scrollTop).toBe(380);
    tap(m, 't-learn');
    expect(page(m).scrollTop).toBe(0);
    tap(m, 't-tools');
    expect(page(m).scrollTop).toBe(0);
  });

  it('keeps none of it past a restart: the page under the one showing opens at its top', async () => {
    const m = await mount(AT);
    tap(m, 't-tools');
    page(m).scrollTop = 380;
    tap(m, 'tl-exercise');
    page(m).scrollTop = 90;
    expect(Object.values(stateOf(m).bench.ui?.scroll ?? {})).not.toContain(380);
    const again = await reload(m, 5);
    // Where the person was is kept, as it always has been.
    expect(title(again)).toBe('Exercise');
    goBack();
    settle(again);
    expect(title(again)).toBe('Tools');
    expect(page(again).scrollTop).toBe(0);
  });
});

describe('Back names where it goes', () => {
  /** Me's own back pill, as it is written and as it is spoken. */
  const meBack = (m: Mounted) => [shownOn($(m, 'b-back')), backName(m)];

  it('on Me, from each tab and from a page', async () => {
    const m = await mount(AT);
    for (const [tab, name] of [
      ['t-home', 'Home'],
      ['t-tools', 'Tools'],
      ['t-learn', 'Learn'],
    ] as const) {
      tap(m, tab, 'b-me');
      expect(title(m)).toBe('Me');
      expect(meBack(m)).toEqual([name, `Back to ${name}`]);
      // Me is the current place, and no tab is (answer 72).
      expect($(m, 'b-me').getAttribute('aria-current')).toBe('page');
      expect(m.container.querySelector('.tabs [aria-current]')).toBeNull();
      tap(m, 'b-back');
      expect($(m, tab).getAttribute('aria-current')).toBe('page');
      expect(document.activeElement).toBe($(m, 'b-me'));
    }
    tap(m, 't-tools', 'tl-exercise', 'b-me');
    expect(meBack(m)).toEqual(['Exercise', 'Back to Exercise']);
    tap(m, 'b-back');
    expect(title(m)).toBe('Exercise');
  });

  it('on Me, from a page the person named, by its name', async () => {
    const m = await mount(AT);
    tap(m, 't-home', 'tl-tasks', 'm-lists');
    controls(m.container)
      .find((node) => node.matches('.rowbtn[id^="r-"]'))!
      .click();
    vi.advanceTimersByTime(1);
    const task = title(m)!;
    tap(m, 'b-me');
    expect(meBack(m)).toEqual([task, `Back to ${task}`]);
    tap(m, 'b-back');
    expect(title(m)).toBe(task);
  });

  it('on Me, from Focus, which it goes back to', async () => {
    const m = await mount(AT);
    press(m.container, /^Now: Write the question/);
    vi.advanceTimersByTime(1000);
    settle(m);
    tap(m, 'f-me');
    expect(title(m)).toBe('Me');
    const named = shownOn($(m, 'b-back'))!;
    expect(backName(m)).toBe(`Back to ${named}`);
    expect(['Home', 'Tools', 'Tasks', 'Today']).not.toContain(named);
    tap(m, 'b-back');
    expect(m.container.dataset['focus']).toBeDefined();
  });

  it('on the crisis page, Home from Home and Me from Me', async () => {
    const m = await mount(AT);
    tap(m, 't-home');
    press(m.container, 'If things are bad right now');
    settle(m);
    expect([shownOn($(m, 'b-back')), backName(m)]).toEqual(['Home', 'Back to Home']);
    // It is not under Me from here, so Me is not said to be where this is.
    expect($(m, 'b-me').hasAttribute('aria-current')).toBe(false);
    tap(m, 'b-back');
    expect($(m, 't-home').getAttribute('aria-current')).toBe('page');
    tap(m, 'b-me', 'm-crisis');
    expect([shownOn($(m, 'b-back')), backName(m)]).toEqual(['Back', 'Back to Me']);
    expect($(m, 'b-me').getAttribute('aria-current')).toBe('page');
    tap(m, 'b-back');
    expect(title(m)).toBe('Me');
  });

  it('is under Me for a tool the bar opened from there, and Me says so', async () => {
    const m = await mount(AT, 'empty');
    tap(m, 't-tools', 'tl-timer', 'k-start', 't-tools', 'b-me', 'b-clock');
    expect(title(m)).toBe('Focus timer');
    expect(backName(m)).toBe('Back to Me');
    const current = [...m.container.querySelectorAll('[aria-current="page"]')];
    expect(current.map((node) => node.id)).toEqual(['b-me']);
  });
});

describe('Back in Family', () => {
  const write = (m: Mounted, id: string, value: string) => {
    const field = $(m, id) as HTMLInputElement;
    field.focus();
    field.value = value;
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.blur();
    settle(m);
  };
  const withRobin = async () => {
    const m = await mount(AT, 'nothing');
    tap(m, 't-tools', 'tl-family');
    write(m, 'k-family-name', 'Robin');
    tap(m, 'k-family-add');
    return m;
  };

  it('from the schedule names the routine it was opened from, or the list of them', async () => {
    const m = await withRobin();
    tap(m, 'm-familyRoutines', 'r-new');
    write(m, 'k-routine-name', 'Bedtime');
    tap(m, 'r-make');
    write(m, 'k-step-title', 'Bath');
    tap(m, 'r-add');
    press(m.container, 'Done');
    settle(m);
    expect(title(m)).toBe('Bedtime');
    expect(backName(m)).toBe('Back to Routines');
    tap(m, 'm-familySchedule');
    expect([shownOn($(m, 'b-back')), backName(m)]).toEqual(['Bedtime', 'Back to Bedtime']);
    tap(m, 'b-back');
    expect(title(m)).toBe('Bedtime');
    tap(m, 'b-back', 'm-familySchedule');
    expect(backName(m)).toBe('Back to Routines');
    tap(m, 'b-back');
    expect(title(m)).toBe('Routines');
  });

  it('from the passcode names the child, and only Tools is said to be where this is', async () => {
    const m = await withRobin();
    const current = () =>
      [...m.container.querySelectorAll('[aria-current="page"]')]
        .filter((node) => !node.closest('[inert]'))
        .map((node) => node.id);
    tap(m, 'm-passcode');
    expect(title(m)).toBe('Passcode');
    expect(backName(m)).toBe('Back to Robin');
    expect(current()).toEqual(['t-tools']);
    tap(m, 'b-me', 'm-settings', 'k-passcode');
    expect(backName(m)).toBe('Back to Settings');
    expect(current()).toEqual(['b-me']);
  });
});

describe('the tab already showing', () => {
  it.each(['home', 'tools', 'learn'])(
    'goes to the top of %s, and changes nothing else',
    async (tab) => {
      const m = await mount(AT, 'example', (state) => ({
        ...state,
        bench: { ...state.bench, settings: { ...state.bench.settings, motion: 'reduced' } },
      }));
      tap(m, `t-${tab}`);
      const drawn = page(m);
      drawn.scrollTop = 380;
      tap(m, `t-${tab}`);
      expect(page(m)).toBe(drawn);
      expect(drawn.scrollTop).toBe(0);
      expect(document.activeElement).toBe($(m, `t-${tab}`));
    },
  );

  it('is scrolled there with motion on, and at once without', async () => {
    const m = await mount(AT);
    tap(m, 't-tools');
    const asked: unknown[] = [];
    page(m).scrollTo = ((where: unknown) => asked.push(where)) as HTMLElement['scrollTo'];
    tap(m, 't-tools');
    expect(asked).toEqual([{ top: 0, behavior: 'smooth' }]);
  });

  it('leaves a page opened on it first, as it always has', async () => {
    const m = await mount(AT);
    tap(m, 't-tools', 'tl-exercise', 't-tools');
    expect(title(m)).toBe('Tools');
  });
});

describe('the place the page was at when the app was last open', () => {
  it('waits for a page whose own code is still on its way, and is then given up', () => {
    const body = document.createElement('div');
    const root = document.createElement('div');
    body.dataset['scrollKey'] = 'log';
    root.append(body);
    // A page scrolls no further than it is tall.
    let tall = 0;
    let top = 0;
    Object.defineProperty(body, 'scrollTop', {
      get: () => top,
      set: (to: number) => (top = Math.min(to, tall)),
    });
    const place = { log: 300 };
    scrollTo(root, place);
    expect([top, place]).toEqual([0, { log: 300 }]);
    tall = 900;
    scrollTo(root, place);
    expect([top, place]).toEqual([300, {}]);
    // Drawn again, it stays where the person has it now.
    top = 40;
    scrollTo(root, place);
    expect(top).toBe(40);
    // At its top there is nothing to wait for.
    const atTop = { log: 0 };
    scrollTo(root, atTop);
    expect(atTop).toEqual({});
  });

  it.each([0, 200])(
    'leaves it to the person from %i down, once they have moved it',
    async (from) => {
      const first = await mount(AT);
      tap(first, 't-tools');
      page(first).scrollTop = from;
      const m = await reload(first, 1);
      expect(title(m)).toBe('Tools');
      expect(page(m).scrollTop).toBe(from);
      // A finger, and nothing tapped.
      page(m).dispatchEvent(new Event('touchmove', { bubbles: true }));
      page(m).scrollTop = 385;
      window.dispatchEvent(new Event('resize'));
      settle(m);
      expect(page(m).scrollTop).toBe(385);
    },
  );
});

describe('focus after a page is left', () => {
  it.each([
    ['Settings', 'Backups', ['b-me', 'm-settings', 'k-backups']],
    ['Me', 'Backups', ['b-me', 'm-backup']],
    ['Sleep', undefined, ['t-tools', 'tl-sleep', 'l-yesterday']],
    ['Sleep', 'Mindfulness', ['t-tools', 'tl-sleep', 'm-also-mindfulness']],
    ['Sleep', 'Past nights', ['t-tools', 'tl-sleep', 'm-sleepRecords']],
  ])('goes back on %s to the row that opened %s', async (from, opened, way) => {
    for (const [, back] of WAYS) {
      const m = await mount(AT);
      tap(m, ...way);
      if (opened) expect(title(m)).toBe(opened);
      back(m);
      expect(title(m)).toBe(from);
      expect(document.activeElement).toBe($(m, way.at(-1)!));
      unmount();
    }
  });

  it('is on the title where the row is not known, as after a restart', async () => {
    const m = await reload(await mount(AT).then((one) => (tap(one, 'b-me', 'm-backup'), one)), 5);
    tap(m, 'b-back');
    expect(title(m)).toBe('Me');
    expect(document.activeElement).toBe(m.container.querySelector('.screen h1'));
  });

  it('stays where it was when Back is tapped twice, and the second is on the bare header', async () => {
    const m = await mount(AT);
    tap(m, 't-tools', 'tl-sleep', 'm-sleepRecords', 'b-back');
    const down = () => {
      const event = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
      m.container.querySelector('.screen .hdr')!.dispatchEvent(event);
      return event.defaultPrevented;
    };
    expect(document.activeElement).toBe($(m, 'm-sleepRecords'));
    expect(down()).toBe(true);
    // A field lets go of it there, which is how its keyboard is put away.
    tap(m, 'b-back', 'tl-timer');
    m.container.querySelector<HTMLElement>('.screen textarea')!.focus();
    expect(down()).toBe(false);
  });

  it('is on Home’s title after Delete everything', async () => {
    const m = await mount(AT);
    tap(m, 'b-me', 'm-settings', 'k-data', 'k-all', 'k-all-yes');
    outlastSheet();
    expect(title(m)).toBe('What would help right now?');
    expect(document.activeElement).toBe(m.container.querySelector('.screen h1'));
  });
});

describe('a sheet with a field stays above the keyboard', () => {
  const inset = () => document.documentElement.style.getPropertyValue('--kb');
  const layer = (m: Mounted) =>
    m.container.querySelector<HTMLElement>('.sheet-layer:not([data-capture])')!;

  it('What do you take?: lifted as a field takes focus, and until it closes', async () => {
    const m = await mount(AT, 'empty');
    tap(m, 't-tools', 'tl-medication', 'l-yes');
    // It opens on more than a field, so it opens without the keyboard.
    expect(inset()).toBe('');
    $(m, 'lt-med').focus();
    const lifted = inset();
    expect(parseFloat(lifted)).toBeGreaterThan(200);
    // Between fields, and with the keyboard put away, it stays where it is.
    $(m, 'lt-dose').focus();
    $(m, 'lt-dose').blur();
    expect(inset()).toBe(lifted);
    tap(m, 'lt-done');
    expect(inset()).toBe('');
    // The one going keeps the height it had, so nothing in it jumps.
    expect(layer(m).style.getPropertyValue('--kb')).toBe(lifted);
    outlastSheet();
    expect(layer(m).hidden).toBe(true);
    expect(layer(m).style.getPropertyValue('--kb')).toBe('');
  });

  /**
   * The parts of What do you take?, one under another as a phone has them: `lines` tall in
   * all under the field, and the button held at the foot of the sheet, `tall` high.
   */
  function layTake(m: Mounted, tall: number) {
    const scroller = layer(m).querySelector<HTMLElement>('.ts-scroll')!;
    const parts = () => [
      ...scroller.querySelectorAll<HTMLElement>('[data-list] > *, .ts-scroll > .ts-line'),
    ];
    const high = (node: Element) =>
      node.closest('[hidden]') || node.textContent + (node.querySelector('input') ? 'x' : '') === ''
        ? 0
        : node.matches('.hint13, .ts-line')
          ? 20
          : 50;
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: Element,
    ) {
      if (this === scroller) return new DOMRect(0, 100, 390, tall);
      if (this.id === 'lt-done') return new DOMRect(0, 100 + tall - 44, 390, 44);
      let top = 100 - scroller.scrollTop;
      for (const part of parts()) {
        if (part.contains(this)) return new DOMRect(0, top, 390, high(part));
        top += high(part);
      }
      return new DOMRect(0, 0, 390, 844);
    });
    const box = (id: string) => $(m, id).getBoundingClientRect();
    const lines = () => {
      const under: Element[] = [];
      let next = $(m, 'lt-dose').closest('.amount')!.nextElementSibling;
      for (; next?.matches('.hint13'); next = next.nextElementSibling) {
        if (high(next) > 0) under.push(next);
      }
      return under.map((node) => node.getBoundingClientRect().bottom);
    };
    // The stone round the button is 14 more than the button itself.
    return { scroller, box, lines, clear: () => box('lt-done').top - 14 };
  }

  it('the dose, its label and the lines under it stand clear of the button, as they come up', async () => {
    const m = await mount(AT, 'empty');
    tap(m, 't-tools', 'tl-medication', 'l-yes');
    const { scroller, box, lines, clear } = layTake(m, 300);
    const dose = $(m, 'lt-dose') as HTMLInputElement;
    const typed = (text: string) => {
      dose.value = text;
      dose.dispatchEvent(new Event('input', { bubbles: true }));
    };
    dose.focus();
    expect(box('lt-dose').bottom).toBeLessThanOrEqual(clear());
    typed('10 and 5');
    const all = lines();
    expect(all.length).toBeGreaterThan(0);
    for (const foot of all) expect(foot).toBeLessThanOrEqual(clear());
    expect(box('lt-dose-l').top).toBeGreaterThanOrEqual(100);
    // The person's own scroll stands while the lines are the same.
    const chosen = scroller.scrollTop - 30;
    scroller.scrollTop = chosen;
    typed('10 and 50');
    expect(scroller.scrollTop).toBe(chosen);
  });

  it('and where there is not the room, it is the lines that wait, and never the field', async () => {
    const m = await mount(AT, 'empty');
    tap(m, 't-tools', 'tl-medication', 'l-yes');
    const { box, lines, clear } = layTake(m, 120);
    const dose = $(m, 'lt-dose') as HTMLInputElement;
    dose.focus();
    dose.value = '10 and 5';
    dose.dispatchEvent(new Event('input', { bubbles: true }));
    expect(lines().at(-1)).toBeGreaterThan(clear());
    expect(box('lt-dose').top).toBeGreaterThanOrEqual(100);
    expect(box('lt-dose').bottom).toBeLessThanOrEqual(clear());
  });

  it('a time is chosen in the phone’s own way, and lifts nothing', async () => {
    const m = await mount(AT, 'empty');
    tap(m, 't-tools', 'tl-medication', 'l-yes', 'lt-add');
    const time = layer(m).querySelector<HTMLElement>('input[type="time"]')!;
    time.focus();
    expect(inset()).toBe('');
  });

  it('every sheet that is a field opens lifted, and lets go as it closes', async () => {
    const m = await mount(AT, 'example');
    const lets = (name: string) => {
      expect(parseFloat(inset()), name).toBeGreaterThan(200);
      expect(layer(m).contains(document.activeElement), name).toBe(true);
      goBack();
      outlastSheet();
      settle(m);
      expect(inset(), name).toBe('');
    };
    tap(m, 't-home', 'b-me', 'm-settings', 'k-passcode', 'k-set');
    lets('set a passcode');
    tap(m, 't-home', 'tl-tasks', 'm-lists');
    controls(m.container)
      .find((node) => node.matches('.rowbtn[id^="r-"]'))!
      .click();
    vi.advanceTimersByTime(1);
    for (const field of ['m-note', 'm-rename']) {
      tap(m, 'b-more', field);
      lets(field);
    }
  });

  it('its button is after its fields and at its foot, where the stylesheet holds it', async () => {
    const m = await mount(AT, 'empty');
    tap(m, 't-tools', 'tl-medication', 'l-yes');
    const scroller = layer(m).querySelector('.ts-take .ts-scroll')!;
    expect(scroller.lastElementChild).toBe(button(m.container, 'Done'));
    expect(scroller.lastElementChild!.matches('.ts-take .ts-scroll > .pill:last-child')).toBe(true);
  });
});
