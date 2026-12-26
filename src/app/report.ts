// The rules around the clinician's sheet (design/lantern/app/report.md): which
// days it covers, the person's own overall answer, the questions they mean to
// ask, and the appointment. The sheet itself is made by the report engine from
// the medication log and from nothing else, exactly as the first build makes it.
//
// Nothing here says anything about what is on the sheet. "Before you go" is for
// the person: it is in neither the sheet nor its text.

import { loggingDay, type IsoDate } from '../kernel/dates';
import { buildReport, type Report } from '../kernel/reports/engine';
import { resolveRange } from '../kernel/reports/range';
import { RANGE_OPTIONS } from '../kernel/reports/strings';
import type { Range, RangeChoice } from '../kernel/reports/types';
import { createDocument, type Question } from '../kernel/store/document';
import medication from '../modules/medication/manifest';
import { standingSection } from '../modules/medication/reports/standing';
import type { Changed } from './actions';
import { noticeOf } from './daylog';
import { longDate, shortDate } from './format';
import { QUESTION_DRAFT, dayOf, writtenDays } from './medication';
import { REPORT } from './report-strings';
import type { AppDomains, LogCover } from './state';
import { LOG } from './log-words';
import { T } from './strings';

/** Fewer days than this and "Before you go" has nothing to say, so it is not there. */
const NOTES_FROM = 7;

const DEFAULT_COVER = 30;

// ---------------------------------------------------------------- the range

export const lastAppointment = (state: AppDomains): IsoDate | undefined =>
  state.medication?.lastAppointment || undefined;

/** "3 Nov", with its year when that is not this one. */
export function appointmentWords(state: AppDomains, now: Date): string | undefined {
  const date = lastAppointment(state);
  if (date === undefined) return undefined;
  const year = date.slice(0, 4);
  const { day } = shortDate(date);
  return year === loggingDay(now).slice(0, 4) ? day : `${day} ${year}`;
}

/** Which days the sheet covers. "Since" needs an appointment to start from. */
export function coverOf(state: AppDomains): RangeChoice {
  const held = state.bench.logCover ?? DEFAULT_COVER;
  return held === 'since' && lastAppointment(state) === undefined ? DEFAULT_COVER : held;
}

export interface CoverOption {
  choice: LogCover;
  text: string;
}

export function coverOptions(state: AppDomains, now: Date): CoverOption[] {
  const when = appointmentWords(state, now);
  // The first build sets these inside a sentence. Here each begins its own line.
  const line = (text: string) => `${text.charAt(0).toUpperCase()}${text.slice(1)}`;
  return RANGE_OPTIONS.flatMap(({ v, l }): CoverOption[] => {
    if (v === 'since')
      return when === undefined ? [] : [{ choice: v, text: line(REPORT.since(when)) }];
    return [{ choice: v === 'all' ? v : Number(v), text: line(l) }];
  });
}

export function coverWords(state: AppDomains, now: Date): string {
  const cover = coverOf(state);
  return coverOptions(state, now).find((option) => option.choice === cover)?.text ?? '';
}

export const setCover = (state: AppDomains, choice: LogCover): AppDomains => ({
  ...state,
  bench: { ...state.bench, logCover: choice },
});

export function rangeOf(state: AppDomains, now: Date): Range {
  const since = lastAppointment(state);
  return resolveRange({
    choice: coverOf(state),
    logged: writtenDays(state),
    now,
    ...(since === undefined ? {} : { lastAppointment: since }),
  });
}

export const hasNotes = (range: Range): boolean => range.dates.length >= NOTES_FROM;

// ---------------------------------------------------------------- the overall answer

/** The code the log keeps, or an empty string when it is left out. */
export const overallOf = (state: AppDomains): string => state.medication?.overall ?? '';

const wordsFor = (code: string): string | undefined =>
  REPORT.overallOptions.find((option) => option.v === code)?.l;

export const overallWords = (state: AppDomains): string | undefined => wordsFor(overallOf(state));

function withOverall(state: AppDomains, code: string): AppDomains {
  const { overall: _was, ...log } = state.medication ?? {};
  return { ...state, medication: code === '' ? log : { ...log, overall: code } };
}

/** Whether the sheet for these days has the answer on it: it stands with the figures at one dose. */
export const overallShows = (state: AppDomains, now: Date): boolean =>
  reportOf(state, now).included.some((section) => section.id === standingSection.id);

/** The person's own answer. An empty code takes it back, and the sheet leaves the row out. */
export function setOverall(state: AppDomains, code: string): Changed {
  const was = overallOf(state);
  if (was === code) return { state };
  return {
    state: withOverall(state, code),
    announce: LOG.saved,
    undo: {
      ...noticeOf(wordsFor(code) ?? REPORT.leftOut),
      inverse: (now) => withOverall(now, was),
      about: [],
      log: true,
    },
  };
}

// ---------------------------------------------------------------- the questions

export const questionsOf = (state: AppDomains): readonly Question[] =>
  state.medication?.questions ?? [];

const withQuestions = (state: AppDomains, questions: Question[]): AppDomains => ({
  ...state,
  medication: { ...state.medication, questions },
});

/** The words typed in "New question" and not added yet. */
export const questionDraft = (state: AppDomains): string =>
  state.bench.drafts.fields[QUESTION_DRAFT] ?? '';

export function draftQuestion(state: AppDomains, text: string): AppDomains {
  if (questionDraft(state) === text) return state;
  const { [QUESTION_DRAFT]: _was, ...rest } = state.bench.drafts.fields;
  const fields = text === '' ? rest : { ...rest, [QUESTION_DRAFT]: text };
  return { ...state, bench: { ...state.bench, drafts: { ...state.bench.drafts, fields } } };
}

/** Adds what was typed and clears the draft. Nothing but spaces adds nothing. */
export function addQuestion(state: AppDomains, typed: string, now: Date): AppDomains {
  const text = typed.trim();
  if (text === '') return state;
  const taken = new Set(questionsOf(state).map((question) => question.id));
  let id = `question-${now.getTime()}`;
  while (taken.has(id)) id += '+';
  const question: Question = { id, text, added: loggingDay(now) };
  return draftQuestion(withQuestions(state, [...questionsOf(state), question]), '');
}

export function removeQuestion(state: AppDomains, id: string): Changed {
  const before = questionsOf(state);
  const at = before.findIndex((question) => question.id === id);
  const gone = before[at];
  if (gone === undefined) return { state };
  return {
    state: withQuestions(
      state,
      before.filter((question) => question.id !== id),
    ),
    announce: `${REPORT.removed}.`,
    undo: {
      lines: { line1: REPORT.removed, line2: gone.text },
      name: LOG.undo(REPORT.removed),
      inverse(now) {
        const held = [...questionsOf(now)];
        if (held.some((question) => question.id === id)) return now;
        held.splice(at, 0, gone);
        return withQuestions(now, held);
      },
      about: [],
      log: true,
    },
  };
}

// ---------------------------------------------------------------- the appointment

/**
 * The appointment has happened: its questions go with it, and the sheet starts
 * covering the time since. Undo brings back the questions, the earlier date and
 * the days covered, and keeps a question added in the meantime.
 */
export function markAppointment(state: AppDomains, now: Date): Changed {
  const date = loggingDay(now);
  const asked = questionsOf(state);
  const earlier = lastAppointment(state);
  const cover = state.bench.logCover;
  return {
    state: setCover(
      { ...state, medication: { ...state.medication, questions: [], lastAppointment: date } },
      'since',
    ),
    announce: `${REPORT.marked}.`,
    undo: {
      lines: { line1: REPORT.marked, line2: `${T.today}, ${longDate(date).replace(/^\S+ /, '')}` },
      name: LOG.undo(REPORT.marked),
      inverse(at) {
        const { lastAppointment: _marked, ...log } = at.medication ?? {};
        const { logCover: chosen, ...bench } = at.bench;
        const back = chosen === 'since' ? cover : chosen;
        return {
          ...at,
          medication: {
            ...log,
            questions: [...asked, ...questionsOf(at)],
            ...(earlier === undefined ? {} : { lastAppointment: earlier }),
          },
          bench: { ...bench, ...(back === undefined ? {} : { logCover: back }) },
        };
      },
      about: [],
      log: true,
    },
  };
}

// ---------------------------------------------------------------- the sheet

/**
 * The first build's report, made from the log. The engine is handed the log and
 * nothing else the app holds, and only the days something is written in, so that
 * its range is the one `rangeOf` gives.
 */
export function reportOf(state: AppDomains, now: Date): Report {
  const document = createDocument({ now });
  const days = Object.fromEntries(writtenDays(state).map((date) => [date, dayOf(state, date)]));
  document.domains = { ...document.domains, medication: { ...state.medication, days } };
  return buildReport({ document, modules: [medication], choice: coverOf(state), now });
}
