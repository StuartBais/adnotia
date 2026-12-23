// @vitest-environment jsdom
// The rules around the clinician's sheet (design/lantern/app/report.md): that the
// sheet is the first build's, word for word, whatever the app holds beside the
// log; which days it covers; and what marking an appointment does and undoes.

import { describe, expect, it } from 'vitest';
import * as log from '../../src/app/medication';
import * as report from '../../src/app/report';
import { REPORT } from '../../src/app/report-strings';
import { migrateApp, type AppDomains } from '../../src/app/state';
import {
  MODULES,
  addDays,
  buildReport,
  createDocument,
  type Question,
} from '../../src/kernel/index';
import { emptyDomains } from '../../src/kernel/store';
import { thirtyDays } from '../../src/modules/medication/fixtures/index';

const NOW = new Date('2026-11-24T10:05:00');
const TODAY = '2026-11-24';

type Days = Record<string, log.LogDay>;

/** The first build's thirty days, moved to end yesterday. */
function month(): Days {
  const days = thirtyDays['days'] as Days;
  const dates = Object.keys(days).sort();
  const from = Date.parse(dates[dates.length - 1]!);
  const by = Math.round((Date.parse('2026-11-23') - from) / 86_400_000);
  return Object.fromEntries(dates.map((date) => [addDays(date, by), days[date]!]));
}

const question = (text: string): Question => ({ id: text, text, added: '2026-11-20' });

function holding(medication: Record<string, unknown>, bench: Record<string, unknown> = {}) {
  return migrateApp({ ...emptyDomains(), medication, bench }, NOW);
}
const logged = (...dates: string[]): AppDomains =>
  holding({ days: Object.fromEntries(dates.map((date) => [date, { focus: 3, dose: '50' }])) });

const full = () =>
  holding({
    days: month(),
    overall: 'mi',
    baseline: { focus: 2, mood: 2, sleep: '6', note: 'Foggy' },
    questions: [question('Could we try <splitting> the dose?')],
    lastAppointment: '2026-11-03',
  });

describe('the sheet', () => {
  it.each(['since', 14, 30, 90, 'all'] as const)(
    'is the first build’s, to the letter, covering %s',
    (choice) => {
      const state = report.setCover(full(), choice);
      const document = createDocument({ now: NOW });
      document.domains = { ...document.domains, medication: state.medication! };
      const first = buildReport({
        document,
        modules: MODULES.filter((one) => one.audience === 'adult'),
        choice,
        now: NOW,
      });
      const ours = report.reportOf(state, NOW);
      expect(first.empty).toBe(false);
      expect(ours.html).toBe(first.html);
      expect(ours.text).toBe(first.text);
      expect(ours.mirror).toEqual(first.mirror);
    },
  );

  it('reads the log and nothing else the app holds', () => {
    const plain = report.reportOf(full(), NOW);
    const beside = {
      ...full(),
      sleep: { days: { '2026-11-22': { bed: '01:11', wake: '09:09', note: 'Only in Sleep' } } },
      exercise: { days: { '2026-09-01': { note: 'Ran' } } },
    } as AppDomains;
    expect(report.reportOf(beside, NOW).html).toBe(plain.html);
  });

  it('never carries Before you go, in print or in the copied text', () => {
    const made = report.reportOf(full(), NOW);
    expect(made.mirror.length).toBeGreaterThan(0);
    for (const note of made.mirror) {
      for (const sheet of [made.html, made.text]) {
        expect(sheet).not.toContain(note.tag);
        expect(sheet).not.toContain(note.text);
      }
    }
  });

  it('escapes what the person typed', () => {
    const { html } = report.reportOf(full(), NOW);
    expect(html).toContain('Could we try &lt;splitting&gt; the dose?');
  });

  it('agrees with the page about which days are in it', () => {
    // A day begun and emptied is no day, though it still has a key.
    const state = holding({
      days: {
        ...month(),
        '2026-11-24': { createdAt: NOW.toISOString(), side: [], detail: { dry: {} } },
      },
    });
    for (const choice of ['all', 14, 30] as const) {
      const at = report.setCover(state, choice);
      expect(report.reportOf(at, NOW).context.range).toEqual(report.rangeOf(at, NOW));
    }
  });

  it('does not count a day with only a night or a sentence as a day at a dose', () => {
    const state = holding({
      days: {
        '2026-11-22': { med: 'Elvanse', dose: '50', unit: 'mg', focus: 4, adherence: 'ontime' },
        '2026-11-23': { bed: '23:00', wake: '07:00', hours: '8' },
        '2026-11-24': { win: 'Sent it' },
      },
    });
    const { text } = report.reportOf(state, NOW);
    expect(text).toContain('3 of 3 days logged');
    expect(text).toMatch(/50mg[^\n]*1 day/);
    expect(text).not.toMatch(/50mg[^\n]*[23] days/);
  });
});

describe('the days it covers', () => {
  it('is the last 30 until something is chosen, and offers "since" only after an appointment', () => {
    const state = logged(TODAY);
    expect(report.coverWords(state, NOW)).toBe('The last 30 days');
    expect(report.coverOptions(state, NOW).map((option) => option.text)).toEqual([
      'The last 14 days',
      'The last 30 days',
      'The last 90 days',
      'Everything logged',
    ]);
    expect(report.coverOptions(full(), NOW)[0]).toEqual({ choice: 'since', text: 'Since 3 Nov' });
  });

  it('gives the appointment’s year when it is another one', () => {
    const state = holding({ lastAppointment: '2025-12-02' });
    expect(report.appointmentWords(state, NOW)).toBe('2 Dec 2025');
  });

  it('falls back when what is stored is no choice', () => {
    for (const logCover of [0, -3, 'soon', null, Number.NaN]) {
      expect(report.coverOf(holding({ days: {} }, { logCover })), String(logCover)).toBe(30);
    }
    expect(report.coverOf(holding({ days: {} }, { logCover: 'since' }))).toBe(30);
    expect(report.coverOf(holding({ days: {} }, { logCover: 14 }))).toBe(14);
  });

  it('has notes from a week, counted across the range', () => {
    expect(report.hasNotes(report.rangeOf(logged('2026-11-19', TODAY), NOW))).toBe(false);
    expect(report.hasNotes(report.rangeOf(logged('2026-11-18', TODAY), NOW))).toBe(true);
  });
});

describe('the overall answer', () => {
  it('is the person’s, is on the sheet, and is left out again', () => {
    const { state, undo } = report.setOverall(full(), 'vmi');
    expect(report.overallWords(state)).toBe('Very much better');
    expect(report.reportOf(state, NOW).text).toContain('very much better');
    expect(report.overallOf(undo!.inverse(state, NOW))).toBe('mi');

    const out = report.setOverall(state, '').state;
    expect('overall' in out.medication!).toBe(false);
    expect(report.reportOf(out, NOW).text).not.toContain('Self-rated');
  });
});

describe('the questions', () => {
  it('are added trimmed, in order, and clear what was typed', () => {
    let state = report.draftQuestion(logged(TODAY), '  One? ');
    expect(report.questionDraft(state)).toBe('  One? ');
    state = report.addQuestion(state, '  One? ', NOW);
    state = report.addQuestion(state, 'Two?', NOW);
    expect(report.questionsOf(state).map((one) => one.text)).toEqual(['One?', 'Two?']);
    expect(new Set(report.questionsOf(state).map((one) => one.id)).size).toBe(2);
    expect(report.questionDraft(state)).toBe('');
    expect(report.addQuestion(state, '   ', NOW)).toBe(state);
  });

  it('go back where they were when Remove is undone', () => {
    const state = holding({ questions: ['a', 'b', 'c'].map(question) });
    const { state: less, undo } = report.removeQuestion(state, 'b');
    const more = report.addQuestion(less, 'd', NOW);
    expect(report.questionsOf(undo!.inverse(more, NOW)).map((one) => one.text)).toEqual([
      'a',
      'b',
      'c',
      'd',
    ]);
  });

  it('are refused, not guessed at, when what is stored is damaged', () => {
    for (const questions of ['one', [null], [{ id: 'q' }]]) {
      expect(() => holding({ days: {}, questions })).toThrow(/medication log/);
    }
  });
});

describe('the appointment', () => {
  it('clears the questions and covers the time since', () => {
    const { state, undo } = report.markAppointment(full(), NOW);
    expect(report.questionsOf(state)).toEqual([]);
    expect(report.lastAppointment(state)).toBe(TODAY);
    expect(report.coverWords(state, NOW)).toBe('Since 24 Nov');
    expect(undo!.lines).toEqual({ line1: 'Appointment marked', line2: 'Today, 24 November' });
    expect(state.medication!.days).toEqual(full().medication!.days);
  });

  it('gives back the questions, the earlier date and the days covered', () => {
    const before = report.setCover(full(), 90);
    const { state, undo } = report.markAppointment(before, NOW);
    const asked = report.addQuestion(state, 'And this?', NOW);
    const back = undo!.inverse(asked, NOW);
    expect(report.lastAppointment(back)).toBe('2026-11-03');
    expect(report.coverOf(back)).toBe(90);
    expect(report.questionsOf(back).map((one) => one.text)).toEqual([
      'Could we try <splitting> the dose?',
      'And this?',
    ]);
  });

  it('leaves no trace when undone with no earlier one', () => {
    const { state, undo } = report.markAppointment(logged(TODAY), NOW);
    const back = undo!.inverse(state, NOW);
    expect(report.lastAppointment(back)).toBeUndefined();
    expect('logCover' in back.bench).toBe(false);
  });

  it('is asked in the first build’s words, cut at its own full stop', () => {
    expect(REPORT.appointmentAsk).toBe('Mark today as your appointment?');
    expect(REPORT.appointmentLine).toBe(
      'Your current questions will be cleared and the report will start covering the time since today.',
    );
  });
});

describe('deleting the log', () => {
  it('takes the days covered and a half-typed question with it', () => {
    const state = report.draftQuestion(report.setCover(log.turnOn(full()), 90), 'About my dose');
    const gone = log.deleteLog(state).state;
    expect(JSON.stringify(gone)).not.toMatch(/dose|logCover|log:question/);
  });
});
