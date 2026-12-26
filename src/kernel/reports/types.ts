// What a report is, and what every section is handed.
//
// The kernel owns reports: the header, the footer, the ordering, the print
// stylesheet and the plain-text export. Modules contribute sections and nothing
// else. See docs/01-module-contract.md "reports" and docs/05-architecture.md
// "Reports engine".

import type { IsoDate } from '../dates/index';
import type { DayColumn, TimelineRow } from '../registry/types';
import type { Baseline, KernelDay, Question, Space } from '../store/document';

/**
 * How much of the log to cover. A number is that many days back from today,
 * `since` is everything after the last appointment, `all` is the whole log.
 */
export type RangeChoice = 'since' | 'all' | number;

export interface Range {
  choice: RangeChoice;
  /** The first logged day in the range. Empty string when nothing is logged. */
  from: IsoDate;
  /** The last logged day in the range. */
  to: IsoDate;
  /** Every date from `from` to `to`, ascending, logged or not. */
  dates: readonly IsoDate[];
  /** The days in `dates` that have anything recorded, ascending. */
  logged: readonly IsoDate[];
  /** Set only when the choice was `since` and there is an appointment to date from. */
  sinceAppointment?: IsoDate;
}

export interface Coverage {
  /** Days with anything recorded. */
  logged: number;
  /** Days between the first and last entry, inclusive. */
  ofDays: number;
  /** `logged / ofDays`, rounded, 0–100. */
  percent: number;
}

/** A day record as a report sees it: whatever the module wrote. */
export type ReportDay = Readonly<Record<string, unknown>>;

/**
 * Handed to every section of a report. `days` is bound per section to the days
 * of the module that contributed it, so a section reads its own data by the same
 * name whichever module it belongs to; a declared dependency's days arrive under
 * `moduleDays`, and only when that module is enabled.
 */
export interface ReportContext {
  report: string;
  range: Range;
  /** `range.dates`. Sections iterate this and skip the days they have nothing for. */
  dates: readonly IsoDate[];
  coverage: Coverage;
  days: Readonly<Record<IsoDate, ReportDay>>;
  moduleDays: Readonly<Record<string, Readonly<Record<IsoDate, ReportDay>>>>;
  /**
   * The contributing module's whole slice. Most sections want `days`; a module
   * that keeps something outside the day records — a standing note, a list —
   * reads it here rather than being told to fold it into a day it did not happen on.
   */
  slice: unknown;
  /** Wins, misses and notes belong to the kernel and any section may read them. */
  kernelDays: Readonly<Record<IsoDate, KernelDay>>;
  questions: readonly Question[];
  baseline?: Baseline;
  overall?: string;
  /** The day the report was produced, for the generated line. */
  generatedOn: IsoDate;
  /**
   * The shared day timeline, assembled by the engine from every enabled module
   * that contributes to it. No module owns it and none has to declare a
   * dependency to appear on it.
   * See docs/decisions/ADR-013-shared-day-timeline.md.
   */
  timeline: readonly TimelineRow[];
  /** The sentence under that chart, in the contributors' weight order. */
  timelineLegend: string;
  /**
   * The shared day-by-day table, assembled the same way as the timeline: every
   * enabled module's columns, in weight order, over the days in range.
   * See docs/decisions/ADR-018-shared-day-table.md.
   */
  table: DayTable;
}

export interface DayTableCell {
  text: string;
  note: string;
}

export interface DayTableRow {
  date: IsoDate;
  label: string;
  cells: readonly DayTableCell[];
}

export interface DayTable {
  columns: readonly DayColumn[];
  /** Newest first: the days nearest the appointment are the ones discussed. */
  rows: readonly DayTableRow[];
  legend: string;
}

export interface ReportDefinition {
  name: string;
  /**
   * The heading a clinician reads first. Kernel-owned, and deliberately says
   * nothing about medication: a build without the medication module still
   * produces this report.
   */
  title: string;
  audience: Space;
  /** The line on the export card, in the person's own space. */
  blurb: string;
  /** The heading when there is nothing in range, and the line under it. */
  emptyTitle: string;
  emptyBody: string;
  /**
   * Not a daily record: no count of days, no caveat about empty ones and no
   * record-quality footer (ADR-052).
   */
  notDaily?: true;
}

export const REPORTS: Readonly<Record<string, ReportDefinition>> = {
  preparation: {
    name: 'preparation',
    title: 'What I have written down',
    audience: 'adult',
    blurb: 'Specific examples to take to a first appointment, in your own words.',
    emptyTitle: 'Nothing written down yet',
    emptyBody:
      'Write down the next thing that happens, while it is fresh. A handful of specific ' +
      'examples is worth more in the room than a long account of how things generally are.',
  },

  screening: {
    name: 'screening',
    title: 'Screening form',
    audience: 'family',
    blurb: 'The completed form, to take to the appointment.',
    emptyTitle: 'Nothing filled in yet',
    emptyBody:
      'The form is in the Library. Filling it in over a week or two, rather than in a waiting ' +
      'room, is most of what makes it worth taking.',
  },

  observations: {
    name: 'observations',
    title: 'What we have noticed',
    audience: 'family',
    blurb: 'Dated examples, from home and from school, to take to the appointment.',
    emptyTitle: 'Nothing noted yet',
    emptyBody:
      'Write down the next thing that happens, while it is fresh. Clinicians ask for ' +
      'examples, and a dated one from a fortnight ago is worth more than an impression.',
    notDaily: true,
  },

  clinical: {
    name: 'clinical',
    title: 'Daily record',
    audience: 'adult',
    blurb: 'What you logged, set out for your prescriber to read.',
    emptyTitle: 'Nothing to summarise yet',
    emptyBody:
      'Log a few days first. Aim for at least a week at each dose before the appointment — ' +
      'that is usually the shortest stretch a prescriber can read a pattern from.',
  },
};
