// What the clinician's report reads beside the days: the baseline, the overall
// answer, the questions, the last appointment, and each day's free text.
//
// From schema version 3 the medication log holds all of it, so nothing about
// treatment sits outside `domains.medication` (ADR-051). A person with no
// medication log can still write what happened in a day, and for them it stays
// in `kernel`, where versions 1 and 2 kept it for everyone. There is one rule
// for which: if there is a medication log, it holds them.

import type { IsoDate } from '../dates/index';
import { LOG_TEXT, isObject } from './addresses';
import type { AdnotiaDocument, Baseline, KernelDay, Question } from './document';

export interface LogState {
  /** The day's free text and when it was first written, by date. */
  days: Record<IsoDate, KernelDay>;
  questions: Question[];
  baseline?: Baseline;
  overall?: string;
  lastAppointment?: IsoDate;
}

type Bag = Record<string, unknown>;

/** The settings that move with the log. `days` and `questions` are handled apart. */
const SINGLE = ['baseline', 'overall', 'lastAppointment'] as const;

function medication(document: Readonly<AdnotiaDocument>): Bag | undefined {
  const held = document.domains?.['medication'];
  return isObject(held) ? held : undefined;
}

/**
 * What `kernel` itself holds: everything, for a person with no medication log,
 * and for any other report always. A child's sheet never carries the questions
 * or the dates of its parent's treatment.
 */
export function readKernelLog(document: Readonly<AdnotiaDocument>): LogState {
  const { days, questions, baseline, overall, lastAppointment } = document.kernel;
  return {
    days,
    questions,
    ...(baseline === undefined ? {} : { baseline }),
    ...(overall === undefined ? {} : { overall }),
    ...(lastAppointment === undefined ? {} : { lastAppointment }),
  };
}

export function readLog(document: Readonly<AdnotiaDocument>): LogState {
  const log = medication(document);
  if (log === undefined) return readKernelLog(document);

  const days: Record<IsoDate, KernelDay> = {};
  for (const [date, record] of Object.entries(isObject(log['days']) ? log['days'] : {})) {
    if (!isObject(record)) continue;
    const kept: Bag = {};
    for (const key of [...LOG_TEXT, 'createdAt']) {
      if (record[key] !== undefined) kept[key] = record[key];
    }
    if (Object.keys(kept).length > 0) days[date] = kept as KernelDay;
  }
  const state = { days, questions: (log['questions'] ?? []) as Question[] } as LogState;
  for (const key of SINGLE) {
    if (log[key] !== undefined) (state as unknown as Bag)[key] = log[key];
  }
  return state;
}

/** Write the log's own parts into a document the caller owns. A key left out is removed. */
export function writeLog(document: AdnotiaDocument, next: LogState): void {
  const held = medication(document);
  if (held === undefined) {
    const kernel = document.kernel as unknown as Bag;
    kernel['days'] = next.days;
    kernel['questions'] = next.questions;
    for (const key of SINGLE) {
      if (next[key] === undefined) delete kernel[key];
      else kernel[key] = next[key];
    }
    return;
  }

  const days: Bag = { ...(isObject(held['days']) ? held['days'] : {}) };
  for (const [date, record] of Object.entries(next.days)) {
    days[date] = { ...(isObject(days[date]) ? days[date] : {}), ...record };
  }
  const log: Bag = { ...held, days, questions: next.questions };
  for (const key of SINGLE) {
    if (next[key] === undefined) delete log[key];
    else log[key] = next[key];
  }
  document.domains = { ...document.domains, medication: log };
}

/** Questions are one question when they are the same words, not the same id. */
export function questionKey(question: Readonly<Question>): string {
  return question.text.trim().toLowerCase();
}

/**
 * Where there is a medication log, bring into it what the report reads and
 * `kernel` still holds. Used by the 2 to 3 migration, when the log is first
 * turned on, and after a restore. Safe to run twice.
 *
 * What the log already has stands, and then the kernel's copy is left where it
 * was rather than dropped. A key this does not recognise stays in `kernel`.
 * `createdAt` goes only where the log has a day or a line of text to go with:
 * the first build stamped it on every save, and a date on which only another
 * tool was used is not a day of this log.
 */
export function gatherLog(document: Readonly<AdnotiaDocument>): AdnotiaDocument {
  const held = medication(document);
  const kernel = document.kernel as unknown as Bag;
  if (held === undefined || !isObject(kernel)) return document as AdnotiaDocument;

  const log: Bag = { ...held };
  const rest: Bag = { ...kernel };

  const days: Bag = { ...(isObject(held['days']) ? held['days'] : {}) };
  const kernelDays: Bag = { ...(isObject(kernel['days']) ? kernel['days'] : {}) };
  for (const [date, record] of Object.entries(kernelDays)) {
    if (!isObject(record)) continue;
    const day: Bag = { ...(isObject(days[date]) ? days[date] : {}) };
    const left: Bag = { ...record };
    for (const key of [...LOG_TEXT, 'createdAt']) {
      if (left[key] === undefined || day[key] !== undefined) continue;
      if (key === 'createdAt' && Object.keys(day).length === 0) continue;
      day[key] = left[key];
      delete left[key];
    }
    if (Object.keys(day).length > 0) days[date] = day;
    if (Object.keys(left).length > 0) kernelDays[date] = left;
    else delete kernelDays[date];
  }
  if (held['days'] !== undefined || Object.keys(days).length > 0) log['days'] = days;
  rest['days'] = kernelDays;

  if (Array.isArray(kernel['questions']) && kernel['questions'].length > 0) {
    const questions = [...((log['questions'] ?? []) as Question[])];
    const seen = new Set(questions.map(questionKey));
    for (const question of kernel['questions'] as Question[]) {
      if (seen.has(questionKey(question))) continue;
      seen.add(questionKey(question));
      questions.push(question);
    }
    log['questions'] = questions;
  }
  // Always an array in `kernel`: its own shape has not changed.
  rest['questions'] = [];

  for (const key of SINGLE) {
    if (rest[key] === undefined || log[key] !== undefined) continue;
    log[key] = rest[key];
    delete rest[key];
  }

  return {
    ...document,
    kernel: rest as unknown as AdnotiaDocument['kernel'],
    domains: { ...document.domains, medication: log },
  };
}
