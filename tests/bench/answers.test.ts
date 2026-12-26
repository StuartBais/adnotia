import { CRISIS_LINK } from '../../src/app/strings';
import { readFileSync } from 'node:fs';
import { loadScenario } from '../../src/bench/scenario';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CRISIS_LINES, CRISIS_STRINGS, crisisPage } from '../../src/kernel/shell/crisis';
import { fitStep } from '../../src/bench/screens/focus';
import * as model from '../../src/domains/tasks';
import * as act from '../../src/app/actions';
import { LIGHTING_MS, TAP_GUARD } from '../../src/bench/app';
import { EMAIL } from '../../src/bench/example';
import { migrateApp, nextBookable, slotStart, type AppDomains } from '../../src/app/state';
import { deleteLine } from '../../src/app/strings';
import { emptyDomains } from '../../src/kernel/store';
import {
  choices,
  drawnText,
  mount,
  nameOf,
  outlastUndo,
  press,
  readText,
  settle,
  stateOf,
  unmount,
  type Mounted,
  toDay,
  toTasks,
} from './mount';

// What the answers of 17 December 2026 changed in the prototype
// (design/lantern/QUESTIONS.md; ADR-049; design/lantern/app/CHANGES-FROM-ANSWERS.md,
// section 2). Each block names the answers it holds, and each test fails
// without the change it is about. Times are the board's scenes in local time.

const TUE_1005 = '2026-11-24T10:05:00';

afterEach(unmount);

/** The stylesheet without its comments: jsdom lays nothing out, so rules are read as text. */
const SHEET = readFileSync(resolve(process.cwd(), 'src/bench/bench.css'), 'utf8').replace(
  /\/\*[\s\S]*?\*\//g,
  '',
);

const id = (m: Mounted, key: string) => m.container.querySelector<HTMLElement>(`#${key}`);

describe('the crisis page (answers 15, 108 and 109)', () => {
  const opened = async () => {
    const m = await mount(TUE_1005);
    press(m.container, 'Me');
    press(m.container, 'If things are bad right now');
    return m;
  };
  const paragraphs = (root: ParentNode) =>
    [...root.querySelectorAll('.prose > p, .prose > h2')].map((node) => drawnText(node));

  it('puts a number before the disclaimer: the emergency sentence, its note, the lines, somewhere else, then "cannot help"', async () => {
    const m = await opened();
    const prose = m.container.querySelector('.screen .prose')!;
    const order = [...prose.children].map((node) =>
      node.matches('ul.lines') ? 'the lines' : drawnText(node),
    );
    expect(order).toEqual([
      CRISIS_STRINGS.emergency,
      CRISIS_STRINGS.emergencyNote,
      CRISIS_STRINGS.linesTitle,
      CRISIS_STRINGS.linesSub,
      'the lines',
      CRISIS_STRINGS.elsewhere,
      CRISIS_STRINGS.elsewhereBody,
      CRISIS_LINK.text,
      CRISIS_STRINGS.cannotHelp,
      CRISIS_STRINGS.reviewed('2026-09'),
      CRISIS_STRINGS.unchecked,
    ]);
    expect(paragraphs(m.container)).toContain(CRISIS_STRINGS.cannotHelp);
  });

  it('makes each line with a number one row that rings it, and says all of it', async () => {
    const m = await opened();
    const rows = [...m.container.querySelectorAll('ul.lines > li')];
    expect(rows).toHaveLength(CRISIS_LINES.length);
    rows.forEach((row, index) => {
      const { where, who, contact, dial, note } = CRISIS_LINES[index]!;
      // Nothing of the line stands outside what is pressed.
      const [link, ...others] = [...row.children];
      expect(others).toEqual([]);
      expect(link!.getAttribute('href')).toBe(dial === undefined ? null : `tel:${dial}`);
      expect(nameOf(link!)).toBe(
        `${where}, ${who}, ${contact}${note === undefined ? '' : `. ${note}`}`,
      );
      expect(drawnText(link!)).toBe([where, who, contact, note].filter(Boolean).join(' '));
    });
    // Wide enough for a thumb that shakes, and lit under it.
    const rule = (selector: RegExp) => SHEET.match(selector)?.[1] ?? '';
    const height = /min-height:\s*(\d+)px/.exec(rule(/\.prose \.dial \{([^}]*)\}/));
    expect(Number(height?.[1])).toBeGreaterThanOrEqual(56);
    expect(SHEET).toMatch(/a\.dial\):active/);
  });

  it('sets the emergency numbers and the disclaimer in the reading role, not as a footnote', async () => {
    const m = await opened();
    const reading = [...m.container.querySelectorAll('.prose .reading')].map(drawnText);
    expect(reading).toEqual([CRISIS_STRINGS.emergencyNote, CRISIS_STRINGS.cannotHelp]);
  });

  it('carries the link out word for word as the app’s own page has it', async () => {
    // The app's page, built: its link's words and address are the prototype's.
    const host = document.createElement('div');
    crisisPage().render(host);
    const theirs = host.querySelector<HTMLAnchorElement>('a[href^="https://"]')!;
    const m = await opened();
    const ours = id(m, 'm-elsewhere') as HTMLAnchorElement;
    expect(ours.textContent).toBe(theirs.textContent);
    expect(ours.getAttribute('href')).toBe(theirs.getAttribute('href'));
    expect(ours.getAttribute('rel')).toBe(theirs.getAttribute('rel'));
    expect(ours.getAttribute('target')).toBe('_blank');
    expect(nameOf(ours)).toBe('Open findahelpline.com');
    // The emergency numbers are text, never links: a mistaken tap rings one.
    expect(m.container.querySelector('.prose .reading a')).toBeNull();
  });

  // Tasks owns the rest of today, and Me and the crisis page are not in it (ADR-058).
  it('counts nothing down there: the rest of today is not on it, nor on Me', async () => {
    const m = await mount(TUE_1005);
    expect(drawnText(id(m, 'b-handle')!)).toContain('in 25 min');
    press(m.container, 'Me');
    const away = () => id(m, 'b-handle') === null || id(m, 'b-handle')!.closest('[inert]') !== null;
    expect(away()).toBe(true);
    press(m.container, 'If things are bad right now');
    expect(away()).toBe(true);
    expect(drawnText(m.container)).not.toMatch(/\bin \d+ min|until \d/);
  });
});

describe('a task’s page (answers 10 and 22)', () => {
  const BIKE = 'Fix the bike light';
  const BOILER = 'Ask about the boiler quote';
  const inboxPage = async (title: string | RegExp) => {
    const m = await mount(TUE_1005);
    toTasks(m.container);
    press(m.container, title);
    return m;
  };

  it('offers "+ Add a step" on the running task’s page, at the rail’s foot and above the note', async () => {
    const m = await mount(TUE_1005);
    toTasks(m.container);
    id(m, 'l-today')!.click();
    press(m.container, /^Now: Write the school email/);
    const body = m.container.querySelector('.screen .body.page.lit')!;
    const parts = [...body.children].map((node) => node.className.split(' ')[0]);
    expect(parts.slice(-3)).toEqual(['pill', '', 'pnote']);
    const steps = body.querySelector('[data-list]')!;
    expect([...steps.children].map((node) => node.className.split(' ')[0])).toEqual([
      'rail',
      'addstep-wrap',
    ]);
    expect(id(m, 'p-addstep')).not.toBeNull();
  });

  it('adds a step to a running task that has none, where the rail would be', async () => {
    const m = await inboxPage(BIKE);
    press(m.container, 'Start this instead');
    const body = m.container.querySelector('.screen .body.page.lit')!;
    expect(body.querySelector('.rail')).toBeNull();
    expect(body.querySelector('#b-focus + .addstep-wrap')).not.toBeNull();
    // The page holds five choices at most (SPEC 3).
    expect(choices(m.container)).toBeLessThanOrEqual(5);
    id(m, 'p-addstep')!.click();
    const field = id(m, 'p-stepfield') as HTMLInputElement;
    field.value = 'Find the spare bulb';
    field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    const bike = stateOf(m).tasks.find((task) => task.title === BIKE)!;
    expect(model.stepsOf(stateOf(m).tasks, bike.id).map((step) => step.title)).toEqual([
      'Find the spare bulb',
    ]);
    // It is the running task's first step, so it is the one that is lit.
    expect(drawnText(m.container.querySelector('.rail li.current .st')!)).toBe(
      'Find the spare bulb',
    );
  });

  it('shows an unopened task’s note under its steps as text, with no new choice', async () => {
    const bare = await inboxPage(BIKE);
    const before = choices(bare.container);
    expect(id(bare, 'p-notetext')).toBeNull();
    unmount();
    const m = await inboxPage(/^Ask about the boiler quote/);
    const note = id(m, 'p-notetext')!;
    expect(drawnText(note)).toBe('Note Thursday or Friday morning, before eleven');
    expect(readText(note)).toBe('Note: Thursday or Friday morning, before eleven');
    expect(note.querySelector('button, a, input')).toBeNull();
    expect(note.closest('button')).toBeNull();
    // Under the steps and "+ Add a step".
    const body = [...m.container.querySelector('.screen .body.page')!.children];
    expect(body.indexOf(note)).toBeGreaterThan(
      body.indexOf(m.container.querySelector('.addstep-wrap')!),
    );
    expect(choices(m.container)).toBe(before);
    expect(stateOf(m).tasks.some((task) => task.title === BOILER)).toBe(true);
  });
});

describe('Delete (answer 11)', () => {
  it('says what goes with the task: its steps, its note, both or neither', () => {
    expect(deleteLine(false, false)).toBe('The task goes.');
    expect(deleteLine(true, false)).toBe('The task goes, with its steps.');
    expect(deleteLine(false, true)).toBe('The task goes, with its note.');
    expect(deleteLine(true, true)).toBe('The task goes, with its steps and its note.');
  });

  it('takes back a delete in the model: the task, its steps, its marks and its draft', () => {
    const now = new Date(TUE_1005);
    const base = loadScenario(migrateApp(emptyDomains(), now), 'example', now);
    const email = base.tasks.find((task) => task.title === EMAIL)!;
    const state: AppDomains = {
      ...base,
      bench: {
        ...base.bench,
        passed: ['x', email.id, 'y'],
        drafts: { fields: { [act.stepDraftKey(email.id)]: 'half a step' } },
      },
    };
    const gone = act.remove(state, email.id);
    expect(gone.state.tasks.some((task) => task.id === email.id)).toBe(false);
    expect(gone.state.tasks.some((task) => task.parentId === email.id)).toBe(false);
    expect(gone.undo?.lines).toEqual({ line1: 'Deleted', line2: EMAIL });
    const back = gone.undo!.inverse(gone.state, new Date(now.getTime() + 3000));
    expect(back.tasks).toEqual(state.tasks);
    expect(back.bench.passed).toEqual(['x', email.id, 'y']);
    expect(back.bench.drafts.fields).toEqual({ [act.stepDraftKey(email.id)]: 'half a step' });
    // Twice is once.
    expect(gone.undo!.inverse(back, now)).toBe(back);
  });

  it('brings a running task back stopped if something else has started since', () => {
    const now = new Date(TUE_1005);
    const state = loadScenario(migrateApp(emptyDomains(), now), 'example', now);
    const email = state.tasks.find((task) => task.title === EMAIL)!;
    const gone = act.remove(state, email.id);
    const other = gone.state.tasks.find((task) => task.parentId === undefined)!;
    const later = new Date(now.getTime() + 2000);
    const started = { ...gone.state, tasks: model.startWork(gone.state.tasks, other.id, later) };
    const back = gone.undo!.inverse(started, later);
    expect(model.running(back.tasks)?.id).toBe(other.id);
    expect(
      back.tasks.filter((task) => task.sessions.some((session) => session.stop === undefined)),
    ).toHaveLength(1);
  });
});

describe('Undo beside a one-line handle (answer 63)', () => {
  const sheet = SHEET;

  it('shows what a bare first part is about, and only the first part of a whole one', async () => {
    // jsdom lays nothing out: the rule is read from the stylesheet's compact block.
    const start = sheet.indexOf('@media (max-height: 739px)');
    const compact = sheet.slice(start, sheet.indexOf('.handle.half {', start));
    expect(compact).toMatch(
      /\.handle\.folded\.with-undo\.whole \.h-l2 > \* \{\s*display: none;\s*\}/,
    );
    expect(compact).toMatch(/\.handle\.folded\.with-undo \.h-title \{\s*flex: 1 1 0;\s*\}/);

    const m = await mount(TUE_1005);
    press(m.container, 'Step done: Write the question');
    const handle = id(m, 'b-handle')!;
    expect(handle.classList.contains('with-undo')).toBe(true);
    expect(handle.querySelector('.h-l1')?.textContent).toBe('Step done');
    expect(handle.classList.contains('whole')).toBe(false);
    expect(nameOf(handle)).toBe('Step done: Write the question. Rest of today');
  });
});

describe('a second tap that comes too soon (answer 2)', () => {
  it('ignores a repeat tap on Step done for a second, so two quick taps finish one step', async () => {
    const m = await mount(TUE_1005);
    settle(m);
    press(m.container, 'Step done: Write the question');
    // The same finger, the same place: by now it reads Done.
    press(m.container, 'Done: Read it once and send');
    expect(model.running(stateOf(m).tasks)?.title).toBe(EMAIL);
    settle(m, TAP_GUARD.repeat - 1);
    press(m.container, 'Done: Read it once and send');
    expect(model.running(stateOf(m).tasks)?.title).toBe(EMAIL);
    settle(m, 1);
    press(m.container, 'Done: Read it once and send');
    expect(model.running(stateOf(m).tasks)).toBeUndefined();
  });

  it('ignores a repeat tap on Pause and on Resume for a second', async () => {
    const m = await mount(TUE_1005);
    settle(m);
    press(m.container, 'Pause');
    press(m.container, 'Resume');
    expect(model.running(stateOf(m).tasks)).toBeUndefined();
    settle(m, TAP_GUARD.repeat);
    press(m.container, 'Resume');
    expect(model.running(stateOf(m).tasks)?.title).toBe(EMAIL);
    press(m.container, 'Pause');
    expect(model.running(stateOf(m).tasks)?.title).toBe(EMAIL);
  });

  it('opens nothing from a tap on the Next line for half a second after Undo leaves it', async () => {
    const m = await mount(TUE_1005);
    settle(m);
    press(m.container, 'Step done: Write the question');
    outlastUndo();
    expect(id(m, 'b-undo')).toBeNull();
    id(m, 'b-handle')!.click();
    expect(m.container.dataset['drawer']).toBe('folded');
    settle(m, TAP_GUARD.afterUndo - 1);
    id(m, 'b-handle')!.click();
    expect(m.container.dataset['drawer']).toBe('folded');
    settle(m, 1);
    id(m, 'b-handle')!.click();
    expect(m.container.dataset['drawer']).toBe('open');
  });
});

describe('booking a time late at night (answer 12)', () => {
  const at = (local: string) => new Date(local);

  it('takes the next :00 or :30 at least five minutes ahead, across midnight', () => {
    expect(nextBookable(at('2026-11-24T10:05:00'))).toBe('10:30');
    expect(nextBookable(at('2026-11-24T10:26:00'))).toBe('11:00');
    expect(nextBookable(at('2026-11-24T23:40:00'))).toBe('00:00');
    expect(nextBookable(at('2026-11-25T01:10:00'))).toBe('01:30');
  });

  it('takes the next five-minute mark when no half hour is left before 04:00, then nothing', () => {
    expect(nextBookable(at('2026-11-25T03:26:00'))).toBe('03:30');
    expect(nextBookable(at('2026-11-25T03:41:00'))).toBe('03:45');
    expect(nextBookable(at('2026-11-25T03:54:00'))).toBe('03:55');
    expect(nextBookable(at('2026-11-25T03:58:00'))).toBeUndefined();
  });

  const sheetAt = async (local: string) => {
    const m = await mount(
      local,
      'empty',
      (state, now) => act.save(state, 'Post the form', 'inbox', now).state,
    );
    toTasks(m.container);
    press(m.container, /Post the form/);
    press(m.container, /^When: /);
    return m;
  };
  const form = (m: Mounted) => stateOf(m).tasks.find((task) => task.title === 'Post the form')!;

  it.each([
    ['2026-11-24T23:40:00', '00:00', '2026-11-25T00:00:00'],
    ['2026-11-25T01:10:00', '01:30', '2026-11-25T01:30:00'],
  ])(
    'at %s books %s, a time still ahead in the same day of the app',
    async (local, time, starts) => {
      const m = await sheetAt(local);
      press(m.container, 'Today at a time');
      const when = form(m).when;
      expect(when).toMatchObject({ kind: 'timed', date: '2026-11-24', time });
      if (when.kind !== 'timed') throw new Error('not booked');
      expect(slotStart(when).getTime()).toBe(at(starts).getTime());
      expect(slotStart(when).getTime()).toBeGreaterThan(at(local).getTime());
    },
  );

  it('at 03:58 does not offer the row, and the other four stand', async () => {
    const m = await sheetAt('2026-11-25T03:58:00');
    const rows = [...m.container.querySelectorAll<HTMLElement>('.ts-panel [role="radio"]')].map(
      (row) => nameOf(row),
    );
    expect(rows).toEqual(['No date', 'Today, anytime', 'Tomorrow', 'Pick a day']);
  });
});

describe('Save with nothing typed (answer 9)', () => {
  const luminance = (hex: string) => {
    const [r, g, b] = [1, 3, 5].map((at) => {
      const part = parseInt(hex.slice(at, at + 2), 16) / 255;
      return part <= 0.03928 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
  };
  const token = (name: string) => new RegExp(`${name}:\\s*(#[0-9a-f]{6})`).exec(SHEET)![1]!;

  it('is announced as unavailable until something is typed, and is still the same button', async () => {
    const m = await mount(TUE_1005);
    press(m.container, 'Write it down');
    const save = id(m, 'c-save')!;
    expect(save.getAttribute('aria-disabled')).toBe('true');
    expect(save.hasAttribute('disabled')).toBe(false);
    const field = id(m, 'c-field') as HTMLInputElement;
    field.value = 'Ask Ana about Friday';
    field.dispatchEvent(new Event('input', { bubbles: true }));
    expect(save.hasAttribute('aria-disabled')).toBe(false);
    field.value = '  ';
    field.dispatchEvent(new Event('input', { bubbles: true }));
    expect(save.getAttribute('aria-disabled')).toBe('true');
    // The sheet stays where it is, and nothing is saved.
    save.click();
    expect(m.container.dataset['sheet']).toBeDefined();
  });

  it('looks quieter, with its word still at 4.5:1 or more', () => {
    const rule = /\.c-save\[aria-disabled='true'\]\s*\{([^}]*)\}/.exec(SHEET)?.[1] ?? '';
    expect(rule).toContain('background: var(--tint-stone)');
    expect(rule).toContain('color: var(--muted)');
    const [ground, ink] = [luminance(token('--tint-stone')), luminance(token('--muted'))];
    expect((ground + 0.05) / (ink + 0.05)).toBeGreaterThanOrEqual(4.5);
  });
});

describe('Resume as a circle on a narrow screen (answer 60)', () => {
  it('keeps the white primary fill: nothing under 360 pt wide takes it away', async () => {
    const m = await mount('2026-11-24T13:20:00', 'pauseLeft');
    const resume = id(m, 'b-pause')!;
    expect(nameOf(resume)).toBe('Resume');
    expect(resume.classList.contains('white')).toBe(true);
    expect(/\.pill\.white\s*\{[^}]*background:\s*var\(--white\)/.test(SHEET)).toBe(true);
    // Every block for a narrow or short screen: none repaints Pause's or Resume's ground.
    const blocks = [
      ...SHEET.matchAll(/@media \((?:max-width|max-height)[^{]*\{((?:[^{}]*\{[^{}]*\})*)\s*\}/g),
    ];
    expect(blocks.length).toBeGreaterThan(0);
    for (const [, body] of blocks) {
      for (const [, selector, rule] of body!.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
        if (/\.pause|\.resume|\.pill\.white/.test(selector!)) {
          expect(rule, selector).not.toMatch(/background/);
        }
      }
    }
  });
});

describe('a row’s second line (answer 76)', () => {
  const size = (selector: string) => {
    const rule = [...SHEET.matchAll(/([^{}]+)\{([^{}]*)\}/g)].find(
      (match) => match[1]!.trim() === selector,
    )?.[2];
    // Type is set in points, which follow the phone's text size (answer 148).
    return [
      /font-size:\s*calc\(([\d.]+) \* var\(--pt\)\)/.exec(rule ?? '')?.[1],
      /line-height:\s*calc\(([\d.]+) \* var\(--pt\)\)/.exec(rule ?? '')?.[1],
    ].join('/');
  };

  it('is 15/20 wherever it is words: Tasks, Routines and the Library', () => {
    expect(size('.rrow .rt small')).toBe('15/20');
    expect(size('.rrow .rt small .dur')).toBe('15/20');
    expect(size('.lrow .rt small')).toBe('15/20');
  });

  it('stays 13/18 for a short value beside a time in the day’s lists', () => {
    expect(size('.trow .ti small')).toBe('13/18');
  });
});

describe('where a place or a page ends (answer 68)', () => {
  const rule = (selector: string) =>
    [...SHEET.matchAll(/([^{}]+)\{([^{}]*)\}/g)].find(
      (match) => match[1]!.trim() === selector,
    )?.[2] ?? '';
  const edge = (m: Mounted) => m.container.querySelector<HTMLElement>('.fade')!;

  it('is a drawn edge with solid ground below it, and no fade over content', () => {
    const dark = rule('.fade');
    expect(dark).toContain('background: var(--charcoal)');
    expect(dark).toContain('border-top: 1px solid var(--hair-dark)');
    const light = rule(".app[data-places='white'][data-ground='place'] .fade");
    expect(light).toContain('background: var(--white)');
    expect(light).toContain('border-top-color: var(--hair-light)');
    // No gradient anywhere on the layer, with Reduce Transparency on or off.
    for (const [, selector, body] of SHEET.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      if (/\.fade\b/.test(selector!)) expect(body, selector).not.toMatch(/gradient|rgba\(.*, 0\)/);
    }
  });

  it('ends every place and pushed page, with a capsule or without, and never Today', async () => {
    const m = await mount(TUE_1005);
    expect(edge(m).hidden).toBe(true);
    for (const tab of ['Home', 'Tools', 'Learn']) {
      press(m.container, tab);
      expect(edge(m).hidden, tab).toBe(false);
    }
    press(m.container, 'Me');
    press(m.container, 'If things are bad right now');
    // No capsule on the crisis page, and the edge all the same.
    expect(id(m, 'b-capsule')).toBeNull();
    expect(edge(m).hidden).toBe(false);
    // The open drawer has its own edge: this one is away under it.
    toTasks(m.container);
    settle(m);
    press(m.container, /Rest of today$/);
    expect(m.container.dataset['drawer']).toBe('open');
    expect(edge(m).hidden).toBe(true);
  });

  it('leaves a list 96 pt at its foot, so its last line rises clear of the edge', () => {
    expect(rule('.body')).toMatch(/padding:\s*4px 24px calc\(var\(--cap\) \+ 32px\)/);
  });
});

describe('type that follows the phone’s text size (answer 148)', () => {
  it('sets no size or line height of type in bare pixels', () => {
    expect(SHEET).not.toMatch(/font-size:\s*[\d.]+px/);
    expect(SHEET).not.toMatch(/line-height:\s*[\d.]+px/);
    expect(SHEET.match(/font-size:\s*calc\([\d.]+ \* var\(--pt\)\)/g)!.length).toBeGreaterThan(50);
  });

  it('makes a point one pixel, and a seventeenth of Apple’s body text size on an iPhone', () => {
    expect(SHEET).toMatch(/:root\s*\{\s*--pt:\s*1px;/);
    const block =
      /@supports \(font: -apple-system-body\) and \(-webkit-touch-callout: none\)\s*\{([\s\S]*?\})\s*\}/.exec(
        SHEET,
      )?.[1] ?? '';
    expect(block).toMatch(/html\s*\{\s*font:\s*-apple-system-body;/);
    expect(block).toMatch(/:root\s*\{\s*--pt:\s*clamp\(1px, calc\(1rem \/ 17\), var\(--most\)\);/);
  });

  it('asks an Android phone for its text size too, and never goes under a pixel', () => {
    expect(readFileSync(resolve(process.cwd(), 'bench/index.html'), 'utf8')).toContain(
      '<meta name="text-scale" content="scale" />',
    );
    expect(SHEET).toMatch(/--pt:\s*clamp\(1px, calc\(1rem \/ 16\), var\(--most\)\);/);
    expect(SHEET).toMatch(/--most:\s*calc\(min\(100vw, 430px\) \/ 200\);/);
  });

  // The probe is 100 of the person's own points tall, and the frame's width in those
  // points decides which of the larger layouts is drawn.
  const at = async (width: number, scale: number) => {
    const real = Element.prototype.getBoundingClientRect;
    const spy = vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: Element,
    ) {
      if (this.matches('[data-probe="text"]')) return new DOMRect(0, 0, 0, 100 * scale);
      if (this.classList.contains('app')) return new DOMRect(0, 0, width, 0);
      return real.call(this);
    });
    try {
      const m = await mount(TUE_1005);
      return [m.container.hasAttribute('data-large'), m.container.hasAttribute('data-larger')];
    } finally {
      spy.mockRestore();
    }
  };

  it('gives way in two steps, by how many of the person’s points fit across', async () => {
    expect(await at(390, 1)).toEqual([false, false]);
    expect(await at(320, 1)).toEqual([false, false]);
    expect(await at(390, 1.2)).toEqual([false, false]);
    expect(await at(390, 1.35)).toEqual([true, false]);
    expect(await at(390, 1.6)).toEqual([true, true]);
    expect(await at(320, 1.15)).toEqual([true, false]);
    expect(await at(320, 1.35)).toEqual([true, true]);
  });
});

describe('Focus with a long step (answer 27)', () => {
  const laidOut = (scrollHeight: number, clientHeight: number) => {
    const step = document.createElement('h2');
    Object.defineProperty(step, 'scrollHeight', { value: scrollHeight });
    Object.defineProperty(step, 'clientHeight', { value: clientHeight });
    return step;
  };

  it('leaves a step of up to three lines at Focus’s size', () => {
    // A last line's ink may hang a point or two below the box: not more to scroll.
    const step = laidOut(102, 100);
    fitStep(step, 50);
    expect(step.className).toBe('');
    const three = laidOut(150, 150);
    fitStep(three, 50);
    expect(three.className).toBe('');
  });

  it('sets a step past three lines at 32/38', () => {
    const step = laidOut(200, 200);
    fitStep(step, 50);
    expect([...step.classList]).toEqual(['small']);
    expect(SHEET).toMatch(
      /\.fstep\.small\s*\{\s*font-size:\s*calc\(32 \* var\(--pt\)\);\s*line-height:\s*calc\(38 \* var\(--pt\)\);/,
    );
  });

  it('draws an edge under a step still too long for its space, where it scrolls', () => {
    const step = laidOut(400, 190);
    fitStep(step, 50);
    expect([...step.classList]).toEqual(['small', 'long']);
    expect(SHEET).toMatch(/\.fstep\.long\s*\{\s*box-shadow:\s*0 1px 0 var\(--hair-dark\);/);
  });

  it('pins the bar, the minutes and +5 min: only the step gives way and scrolls', () => {
    const block = /@media \(min-height: 600px\)\s*\{([\s\S]*?\})\s*\}/.exec(SHEET)?.[1] ?? '';
    expect(block).toMatch(/\.fbody\s*\{[^}]*display:\s*flex;[^}]*overflow:\s*hidden;/);
    expect(block).toMatch(/\.fbody > \*\s*\{\s*flex:\s*none;/);
    expect(block).toMatch(/\.fbody > \.fstep\s*\{[^}]*flex:\s*0 1 auto;[^}]*overflow-y:\s*auto;/);
  });

  it('is fitted when Focus is drawn, and does nothing where nothing is laid out', async () => {
    const m = await mount(TUE_1005);
    press(m.container, /^Now: Write the question\. Step 2 of 3/);
    expect(id(m, 'f-step')!.classList.contains('small')).toBe(false);
    expect(id(m, 'f-step')!.classList.contains('long')).toBe(false);
  });
});

describe('the half drawer on a smaller phone (answer 24)', () => {
  /**
   * The frame as a phone with a 20 pt status bar and no home indicator lays
   * it out, which jsdom does not: the app `height` tall, the header from 24,
   * the hairline over the tabs 70 above the foot, capture's disc 64 tall with
   * its foot 136 above the screen's, and each timed row 44 tall from 28 down
   * the list. Undone after each test (mount.ts restores every spy).
   */
  const laid = (height: number) => {
    const real = Element.prototype.getBoundingClientRect;
    const box = (top: number, bottom: number) =>
      ({
        x: 0,
        y: top,
        left: 0,
        top,
        width: 375,
        height: bottom - top,
        right: 375,
        bottom,
        toJSON: () => ({}),
      }) as DOMRect;
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: Element,
    ) {
      if (this.classList.contains('app')) return box(0, height);
      if (this.classList.contains('hdr')) return box(24, 68);
      if (this.classList.contains('dock')) return box(height - 200, height - 136);
      if (this instanceof HTMLElement && this.dataset['probe'] === 'hair')
        return box(height - 70, height - 70);
      if (this.hasAttribute('data-half-anchor')) return box(260, 316);
      return real.call(this);
    });
    vi.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockImplementation(function (
      this: HTMLElement,
    ) {
      if (this.classList.contains('viewport')) return 46;
      if (!this.classList.contains('trow')) return 0;
      const rows = [...(this.parentElement?.children ?? [])];
      return 28 + 44 * rows.indexOf(this);
    });
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(function (
      this: HTMLElement,
    ) {
      return this.classList.contains('row') ? 44 : 0;
    });
  };
  const TUE_0958 = '2026-11-24T09:58:00';

  it('rests at half on an iPhone SE opened from the home screen', async () => {
    // The half drawer from 332: its handle to 378, and 219 pt of list above the hairline at 597.
    laid(667);
    const m = await mount(TUE_0958, 'notStarted');
    expect(m.container.dataset['drawer']).toBe('half');
    expect(m.container.querySelector('.handle.half')).not.toBeNull();
  });

  it('rests folded in that phone’s Safari tab, where two rows do not fit', async () => {
    // 553 high: the list has 105 pt above the hairline at 483, and two rows under a section's name need 116.
    laid(553);
    const m = await mount(TUE_0958, 'notStarted');
    expect(m.container.dataset['drawer']).toBe('folded');
    expect(m.container.querySelector('.handle.half')).toBeNull();
  });

  it('measures the room from the hairline over the tabs, not from the screen’s height', () => {
    expect(SHEET).toMatch(/\.probes > \[data-probe='hair'\]\s*\{\s*bottom:\s*var\(--hair-b\);/);
  });

  it('keeps a timed row’s length clear of capture’s disc where the disc stands beside it', async () => {
    // The disc from 467: its lane from 443. The rows rest at 406–450, 450–494 and 494–538.
    laid(667);
    const m = await mount(TUE_0958, 'notStarted');
    const rows = [...m.container.querySelectorAll('.viewport .trow')];
    expect(rows.length).toBeGreaterThan(1);
    expect(rows.every((row) => row.classList.contains('lane'))).toBe(true);
    expect(SHEET).toMatch(/\.trow\.lane \.rowbtn\s*\{\s*padding-right:\s*80px;/);
    expect(SHEET).toMatch(/\.trow\.lane \.ti\s*\{\s*white-space:\s*normal;/);
  });

  it('leaves the timed rows as drawn at 844, where they end above the disc’s lane', async () => {
    laid(844);
    const m = await mount(TUE_0958, 'notStarted');
    expect(m.container.dataset['drawer']).toBe('half');
    expect(m.container.querySelectorAll('.viewport .trow.lane')).toHaveLength(0);
  });
});

describe('the light around the step (answer 30)', () => {
  const TUE_0958 = '2026-11-24T09:58:00';
  const screen = (m: Mounted) => m.container.querySelector<HTMLElement>('.screen')!;
  const from = (m: Mounted) => screen(m).dataset['lightFrom'];
  const rule = (selector: string) =>
    new RegExp(`(?:^|[},])\\s*${selector.replace(/[.[\]'=:()]/g, '\\$&')}\\s*[,{]`).test(SHEET);

  it('is a layer of its own that can fade, not the screen’s ground', () => {
    const ground = /\.screen\.today\s*\{([^}]*)\}/.exec(SHEET)![1]!;
    expect(ground).toMatch(/background:\s*var\(--charcoal\)/);
    expect(ground).not.toMatch(/gradient/);
    // The pool of light is drawn by a layer under the content.
    expect(rule('.screen.today::before')).toBe(true);
    expect(rule('.screen[data-light-from]::after')).toBe(true);
    // Out where it stood and in where it stands, over 150 ms each.
    expect(LIGHTING_MS).toBe(150);
    expect(SHEET).toMatch(
      /\.screen\.today\[data-light-from\]::before\s*\{\s*animation:\s*bench-fade-in 150ms/,
    );
    expect(SHEET).toMatch(
      /\.screen\[data-light-from\]::after\s*\{\s*animation:\s*bench-fade-out 150ms/,
    );
    // Each place it can have stood has its own centre.
    for (const lamp of ['lit', 'idle', 'planned', 'raised']) {
      expect(rule(`.screen[data-light-from='${lamp}']::after`), lamp).toBe(true);
    }
  });

  it('fades on Start, from where the unlit block had it', async () => {
    const m = await mount(TUE_0958, 'notStarted');
    settle(m);
    // Nothing fades as the prototype opens.
    expect(from(m)).toBeUndefined();
    press(m.container, 'Start');
    expect(screen(m).dataset['lamp']).toBe('lit');
    expect(from(m)).toBe('idle');
    // The name goes when the fade is over, so the light is still again.
    vi.advanceTimersByTime(LIGHTING_MS + 50);
    expect(from(m)).toBeUndefined();
  });

  it('fades when capture raises the lantern, and when it lets it down', async () => {
    const m = await mount(TUE_1005);
    settle(m);
    press(m.container, 'Write it down');
    expect(m.container.dataset['sheet']).toBe('today');
    expect(from(m)).toBe('lit');
    vi.advanceTimersByTime(LIGHTING_MS + 50);
    expect(from(m)).toBeUndefined();
    settle(m);
    press(m.container, 'Close');
    expect(from(m)).toBe('raised');
    vi.advanceTimersByTime(LIGHTING_MS + 50);
    expect(from(m)).toBeUndefined();
  });

  it('fades out where it stood when Today is left by a tab, and comes with Today on the way back', async () => {
    const m = await mount(TUE_1005);
    settle(m);
    toTasks(m.container);
    expect(screen(m).classList.contains('today')).toBe(false);
    expect(from(m)).toBe('lit');
    vi.advanceTimersByTime(LIGHTING_MS + 50);
    expect(from(m)).toBeUndefined();
    settle(m);
    toDay(m.container);
    expect(screen(m).classList.contains('today')).toBe(true);
    expect(from(m)).toBeUndefined();
    // A tick of the clock, or a rebuild in place, moves no light.
    press(m.container, 'Pause');
    expect(from(m)).toBeUndefined();
  });

  it('is not shown fading under a white place, which has a ground of its own', () => {
    expect(SHEET).toMatch(
      /\[data-places='white'\]\[data-ground='place'\] \.screen\[data-light-from\]::after\s*\{\s*display:\s*none/,
    );
  });
});
