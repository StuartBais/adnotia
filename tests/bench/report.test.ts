// @vitest-environment jsdom
// The clinician's sheet on the page (design/lantern/app/report.md): the way to it,
// what each page says and leaves out, that what prints is the sheet on the screen
// and only while it is there, and that Before you go never leaves the screen.

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  goBack,
  mount,
  nameOf,
  outlastUndo,
  press,
  reload,
  said,
  settle,
  unmount,
  type Mounted,
} from './mount';
import { parseRules } from '../kernel/styleRules';
import type { AppDomains } from '../../src/app/state';
import { addDays } from '../../src/kernel/dates';

const AT = '2026-11-24T10:05:00';
const TODAY = '2026-11-24';

beforeEach(() => vi.stubGlobal('print', vi.fn()));
afterEach(() => {
  unmount();
  vi.unstubAllGlobals();
});

const $ = <T extends HTMLElement = HTMLElement>(m: Mounted, id: string): T => {
  const node = m.container.querySelector<T>(`[id="${id}"]`);
  if (!node) throw new Error(`No #${id}`);
  return node;
};
const has = (m: Mounted, id: string) => m.container.querySelector(`[id="${id}"]`) !== null;
const tap = (m: Mounted, ...ids: string[]) => ids.forEach((id) => $(m, id).click());
const domains = (m: Mounted) => m.store.document().domains as AppDomains;
const screen = (m: Mounted) => m.container.querySelector('.screen')!.textContent ?? '';
const title = (m: Mounted) => nameOf($(m, 'p-head'));
const printed = () => document.querySelector<HTMLElement>('body > .print-sheet');
const rows = (m: Mounted) =>
  [...m.container.querySelectorAll('.log-sheet .rowbtn')].map((row) => row.id);

type Held = NonNullable<AppDomains['medication']>;

/** For your prescriber, with the log on and this in it. */
async function daily(held: Partial<Held> = {}, bench: object = {}): Promise<Mounted> {
  const m = await mount(AT, 'empty');
  m.store.updateDomains((state) => ({
    ...state,
    medication: held as Held,
    bench: { ...(state as AppDomains).bench, medicationOn: true, ...bench },
  }));
  tap(m, 't-tools');
  // The page Tools was opened over is gone back from first.
  vi.advanceTimersByTime(1);
  tap(m, 'tl-medication', 'm-logSheet');
  return m;
}
const days = (count: number, last = TODAY): NonNullable<Held['days']> =>
  Object.fromEntries(
    Array.from({ length: count }, (_, back) => [
      addDays(last, -back),
      {
        med: 'Elvanse',
        dose: '50',
        unit: 'mg',
        times: ['08:00'],
        focus: 3,
        mood: 3,
        createdAt: `${addDays(last, -back)}T21:00:00.000Z`,
      },
    ]),
  );
const ask = (...texts: string[]) => texts.map((text) => ({ id: text, text, added: TODAY }));

describe('For your prescriber', () => {
  it('says there is nothing yet, offers only the questions, and no sheet', async () => {
    const m = await daily();
    expect(screen(m)).toContain('What you logged, set out for your prescriber to read.');
    expect(screen(m)).toContain('Nothing to summarise yet');
    expect(screen(m)).toContain('Log a few days first.');
    expect(screen(m)).not.toMatch(/week|aim|titration/i);
    expect(has(m, 'd-read')).toBe(false);
    expect(rows(m)).toEqual(['d-questions']);
  });

  it('leaves Before you go out under a week, and does not say why', async () => {
    const m = await daily({ days: days(6) });
    expect(rows(m)).toEqual(['d-cover', 'd-overall', 'd-questions']);
    expect(screen(m)).not.toContain('Before you go');
  });

  it('has all four rows from a week, each with what it holds', async () => {
    const m = await daily({ days: days(7), overall: 'mi', lastAppointment: '2026-11-03' });
    expect(rows(m)).toEqual(['d-cover', 'd-overall', 'd-questions', 'd-notes']);
    expect(screen(m)).toContain('Your last appointment was 3 Nov.');
    expect($(m, 'd-cover').textContent).toBe('Which days, The last 30 days');
    expect($(m, 'd-overall').textContent).toContain('Much better');
    expect($(m, 'd-notes').textContent).toContain('is not part of what prints.');
  });

  it('keeps Which days when nothing is in the range but something is logged', async () => {
    const m = await daily({ days: days(3, '2026-06-01') });
    expect(screen(m)).toContain('Nothing to summarise yet');
    expect(has(m, 'd-read')).toBe(false);
    tap(m, 'd-cover', 'd-c-all');
    expect(has(m, 'd-read')).toBe(true);
  });
});

describe('Which days', () => {
  it('chooses with one tap, closes, and says the choice on its row', async () => {
    const m = await daily({ days: days(20), lastAppointment: '2026-11-03' });
    tap(m, 'd-cover');
    const options = [...m.container.querySelectorAll('[role="dialog"] [role="radio"]')];
    expect(options.map((one) => one.textContent)).toEqual([
      'Since 3 Nov',
      'The last 14 days',
      'The last 30 days',
      'The last 90 days',
      'Everything logged',
    ]);
    expect(options.map((one) => one.getAttribute('aria-checked'))).toEqual([
      'false',
      'false',
      'true',
      'false',
      'false',
    ]);
    tap(m, 'd-c-14');
    expect($(m, 'd-cover').textContent).toBe('Which days, The last 14 days');
    expect(document.activeElement).toBe($(m, 'd-cover'));
    tap(m, 'd-read');
    expect(m.container.querySelector('.paper')!.textContent).toContain('14 of 14 days logged');
  });

  it('moves along the rows with the arrow keys without choosing one', async () => {
    const m = await daily({ days: days(20) });
    tap(m, 'd-cover');
    const at = $(m, 'd-c-30');
    at.focus();
    at.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(document.activeElement).toBe($(m, 'd-c-90'));
    expect(domains(m).bench.logCover).toBeUndefined();
  });
});

describe('Overall', () => {
  it('starts at Leave this out, and goes back to it', async () => {
    const m = await daily({ days: days(7) });
    tap(m, 'd-overall');
    expect(title(m)).toBe('Overall, compared with before you started');
    const checked = () => m.container.querySelector('[aria-checked="true"]')!.textContent;
    expect(m.container.querySelectorAll('.log-overall [role="radio"]')).toHaveLength(8);
    expect(checked()).toBe('Leave this out');
    const row = $(m, 'o-mi');
    row.focus();
    row.click();
    expect(checked()).toBe('Much better');
    expect(document.activeElement).toBe(row);
    expect(domains(m).medication!.overall).toBe('mi');
    tap(m, 'o-none');
    expect('overall' in domains(m).medication!).toBe(false);
  });
});

describe('the words around the sheet', () => {
  it('say when the overall answer shows, until it does', async () => {
    let m = await daily({ days: days(2) });
    tap(m, 'd-overall');
    expect(screen(m)).toContain('Your own answer, for the top of the sheet.');
    expect(screen(m)).toContain('It shows once three days are written down at this dose.');
    unmount();
    m = await daily({ days: days(3), overall: 'mi' });
    tap(m, 'd-overall');
    expect(screen(m)).toContain('Your own answer, for the top of the sheet.');
    expect(screen(m)).not.toContain('It shows once');
    goBack();
    tap(m, 'd-read');
    expect(m.container.querySelector('.paper')!.textContent).toContain('Self-rated much better');
  });

  it('call it the sheet, and suggest no question about a dose', async () => {
    const m = await daily({ days: days(10), baseline: { focus: 2, mood: 2, sleep: '', note: '' } });
    const read = () => {
      const fields = [...m.container.querySelectorAll('textarea, input')];
      const hints = fields.map((field) => field.getAttribute('placeholder') ?? '');
      return `${screen(m)} ${m.container.querySelector('[role="dialog"]')?.textContent ?? ''} ${hints.join(' ')}`;
    };
    const seen = [read()];
    for (const id of ['d-overall', 'd-notes', 'd-questions']) {
      tap(m, id);
      seen.push(read());
      if (id === 'd-questions') {
        tap(m, 'q-had');
        seen.push(read());
        tap(m, 'ts-close');
        vi.advanceTimersByTime(1);
        tap(m, 'q-new');
        seen.push(read());
        expect($<HTMLTextAreaElement>(m, 'ts-field').placeholder).toBe('In your own words');
        tap(m, 'ts-close');
        vi.advanceTimersByTime(1);
      }
      goBack();
    }
    goBack();
    expect(title(m)).toBe('Medication');
    tap(m, 'm-logBefore');
    seen.push(read());
    tap(m, 'l-clear');
    seen.push(m.container.textContent ?? '');
    for (const text of seen) expect(text).not.toMatch(/titration|the report|splitting|aim for/i);
  });

  it('say how the sheet is read on a phone, outside the sheet and not on paper', async () => {
    const m = await daily({ days: days(10) });
    tap(m, 'd-read');
    const line = 'The tables slide sideways. All of it prints.';
    expect(screen(m)).toContain(line);
    expect(m.container.querySelector('.paper')!.textContent).not.toContain(line);
    expect(printed()!.textContent).not.toContain(line);
  });
});

describe('Questions to ask', () => {
  function type(m: Mounted, text: string): HTMLTextAreaElement {
    const field = $<HTMLTextAreaElement>(m, 'ts-field');
    field.value = text;
    field.dispatchEvent(new Event('input', { bubbles: true }));
    return field;
  }

  it('opens with the field focused, keeps a draft, and adds on Add', async () => {
    let m = await daily({ days: days(7) });
    tap(m, 'd-questions', 'q-new');
    expect(document.activeElement).toBe($(m, 'ts-field'));
    expect($(m, 'q-add').getAttribute('aria-disabled')).toBe('true');
    type(m, 'Could it be');
    tap(m, 'ts-close');
    settle(m);
    expect(domains(m).medication!.questions).toBeUndefined();
    m = await reload(m, 1);
    if (!has(m, 'q-new')) tap(m, 't-tools', 'tl-medication', 'm-logSheet', 'd-questions');
    tap(m, 'q-new');
    expect($<HTMLTextAreaElement>(m, 'ts-field').value).toBe('Could it be');
    type(m, 'Could it be earlier?');
    tap(m, 'q-add');
    settle(m);
    expect(domains(m).medication!.questions!.map((one) => one.text)).toEqual([
      'Could it be earlier?',
    ]);
    expect(screen(m)).toContain('Could it be earlier?');
    tap(m, 'q-new');
    expect($<HTMLTextAreaElement>(m, 'ts-field').value).toBe('');
  });

  it('adds on Return, but not on the Return that picks a word', async () => {
    const m = await daily({ days: days(7) });
    tap(m, 'd-questions', 'q-new');
    const field = type(m, '眠れない');
    const enter = (isComposing: boolean) =>
      field.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, isComposing }),
      );
    enter(true);
    expect(domains(m).medication!.questions).toBeUndefined();
    enter(false);
    expect(domains(m).medication!.questions).toHaveLength(1);
  });

  it('removes one, says which it would, and brings it back', async () => {
    const m = await daily({ days: days(7), questions: ask('First?', 'Second?') });
    tap(m, 'd-questions');
    expect(nameOf($(m, 'q-First?'))).toBe('Remove question: First?');
    tap(m, 'q-First?');
    expect(screen(m)).not.toContain('First?');
    expect(document.activeElement).toBe($(m, 'q-Second?'));
    settle(m);
    expect(said(m)).toContain('Question removed.');
    press(m.container, /^Undo/);
    expect(domains(m).medication!.questions!.map((one) => one.text)).toEqual(['First?', 'Second?']);
  });

  it('marks the appointment once asked, and Undo gives everything back', async () => {
    const m = await daily({ days: days(7), questions: ask('First?') });
    tap(m, 'd-questions', 'q-had');
    expect(nameOf(m.container.querySelector('[role="dialog"]')!)).toBe(
      'Mark today as your appointment?',
    );
    tap(m, 'ts-close');
    expect(domains(m).medication!.lastAppointment).toBeUndefined();
    tap(m, 'q-had', 'q-mark');
    expect(screen(m)).toContain('Since your appointment on 24 Nov.');
    expect(screen(m)).not.toContain('First?');
    expect(m.container.textContent).toContain('Appointment marked');
    press(m.container, /^Undo/);
    expect(screen(m)).toContain('First?');
    expect(domains(m).medication!.lastAppointment).toBeUndefined();
  });

  it('can still print what came before an appointment just marked', async () => {
    const m = await daily({ days: days(7) });
    tap(m, 'd-questions', 'q-had', 'q-mark');
    outlastUndo();
    goBack();
    expect(rows(m)).toEqual(['d-cover', 'd-questions']);
    tap(m, 'd-cover', 'd-c-30', 'd-read');
    expect(m.container.querySelector('.paper')).not.toBeNull();
  });
});

describe('Before you go', () => {
  it('has its notes and no button of its own, and is on no sheet', async () => {
    const m = await daily({ days: days(10) });
    tap(m, 'd-notes');
    const body = m.container.querySelector('.log-notes')!;
    expect(body.textContent).toContain('What the sheet is for');
    expect(body.querySelectorAll('button, a, input')).toHaveLength(0);
    expect(printed()).toBeNull();
    goBack();
    tap(m, 'd-read');
    expect(printed()!.textContent).not.toContain('What the sheet is for');
  });
});

describe('the sheet', () => {
  it('prints what is on the screen, and only while it is there', async () => {
    const m = await daily({ days: days(10), questions: ask('First?') });
    const was = document.title;
    expect(printed()).toBeNull();
    tap(m, 'd-read');
    const paper = m.container.querySelector<HTMLElement>('article.paper')!;
    expect(paper.getAttribute('aria-label')).toBe('Daily record, as it will print');
    const copy = printed()!.cloneNode(true) as HTMLElement;
    copy.querySelector('style')!.remove();
    expect(copy.textContent).toBe(paper.textContent);
    expect(document.title).toBe('Daily record');
    tap(m, 's-print');
    expect(globalThis.print).toHaveBeenCalledOnce();
    goBack();
    expect(printed()).toBeNull();
    expect(document.title).toBe(was);
  });

  it('is off paper once Focus or a tab covers it, and when the prototype goes', async () => {
    const m = await daily({ days: days(10) });
    tap(m, 'd-read');
    press(m.container, 'Tools');
    settle(m);
    expect(printed()).toBeNull();
    tap(m, 't-tools', 'tl-medication', 'm-logSheet', 'd-read');
    expect(printed()).not.toBeNull();
    unmount();
    expect(printed()).toBeNull();
  });

  it('shares no id with its printed copy, and the copy’s mark finds its own', async () => {
    const m = await daily({ days: days(10) });
    tap(m, 'd-read');
    const ids = [...document.querySelectorAll('[id]')].map((node) => node.id);
    expect(new Set(ids).size).toBe(ids.length);
    const paths = [...printed()!.querySelectorAll('[clip-path]')];
    expect(paths.length).toBeGreaterThan(0);
    for (const node of paths) {
      const id = /url\(#(.+)\)/.exec(node.getAttribute('clip-path')!)![1]!;
      expect(printed()!.querySelector(`[id="${id}"]`), id).not.toBeNull();
    }
  });

  it('copies the text, says so once, and says so when it could not', async () => {
    const writeText = vi.fn().mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error());
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } });
    const m = await daily({ days: days(10) });
    tap(m, 'd-read');
    const line = m.container.querySelector<HTMLElement>('.copied')!;
    expect(line.hidden).toBe(true);
    tap(m, 's-copy');
    await vi.waitFor(() => expect(line.hidden).toBe(false));
    expect(line.textContent).toBe('Copied. Paste it into an email or your patient portal.');
    expect(writeText.mock.calls[0]![0]).toMatch(/^Daily record\n=+/);
    tap(m, 's-copy');
    await vi.waitFor(() =>
      expect(line.textContent).toBe("Couldn't copy automatically — try Print instead."),
    );
  });

  it('goes when the log is turned off, and so do the pages under it', async () => {
    const m = await daily({ days: days(10) });
    tap(m, 'd-read');
    m.store.updateDomains((state) => ({
      ...state,
      bench: { ...(state as AppDomains).bench, medicationOn: false },
    }));
    goBack();
    press(m.container, 'Tools');
    expect(printed()).toBeNull();
  });

  it('is under Tools, and each back pill names where it goes', async () => {
    const m = await daily({ days: days(10) });
    expect($(m, 't-tools').getAttribute('aria-current')).toBe('page');
    expect(nameOf($(m, 'b-back'))).toContain('Medication');
    for (const row of ['d-read', 'd-overall', 'd-questions', 'd-notes']) {
      tap(m, row);
      expect(nameOf($(m, 'b-back')), row).toContain('For your prescriber');
      goBack();
    }
  });
});

describe('the stylesheets', () => {
  const read = (path: string) => readFileSync(resolve(process.cwd(), path), 'utf8');

  it('keep the app itself off paper', () => {
    expect(read('src/bench/bench.css')).toMatch(
      /@media print \{\s*#bench \{\s*display: none;\s*\}\s*\}/,
    );
  });

  // The drawer once had a `.coverband`, as the sheet's chart does, and stretched
  // the hours of cover over the clock beneath them.
  it('leave the clinician’s sheet to its own: no class the app styles is on it', async () => {
    const m = await daily({
      days: Object.fromEntries(
        Object.entries(days(10)).map(([date, day]) => [
          date,
          {
            ...day,
            onset: '09:30',
            woreOff: '16:30',
            bed: '23:00',
            wake: '07:00',
            hours: '8',
            rebound: 'mild',
            reboundTime: '17:00',
            side: ['dry'],
            detail: { dry: { sev: 'mild' } },
            win: 'Sent it',
            miss: 'Keys',
          },
        ]),
      ),
      overall: 'mi',
      baseline: { focus: 2, mood: 2, sleep: '6', note: 'Foggy' },
      questions: ask('First?'),
    });
    tap(m, 'd-read');
    const paper = m.container.querySelector('.paper')!;
    expect(paper.querySelector('.coverband')).not.toBeNull();
    const reach = new Set<string>();
    for (const { selector } of parseRules('src/bench/bench.css')) {
      const last = selector
        .trim()
        .split(/[\s>+~]+/)
        .pop()!;
      if (!last.includes('.') || last.includes('::')) continue;
      const plain = selector.replace(/:(hover|active|focus-visible|focus|disabled)\b/g, '');
      if ([...paper.querySelectorAll('*')].some((node) => node.matches(plain))) reach.add(selector);
    }
    expect([...reach]).toEqual([]);
  });

  it('ask for no font file on the sheet', () => {
    const css = read('src/bench/screens/report.css');
    expect(css).not.toMatch(/@font-face|url\(|Instrument/);
  });
});
