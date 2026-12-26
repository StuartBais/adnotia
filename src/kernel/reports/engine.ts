// The report engine.
//
// It collects the sections for a named report, works out what the report covers,
// hands every section the same shape of context, orders them by weight, and wraps
// the result in the kernel's header and footer. Modules decide what their section
// says; they decide nothing about the document it lands in.
//
// It assembles plain data first, and draw.ts makes the print HTML and the text
// export from that data alone, so the two cannot drift and nothing reaches the
// sheet that is not in the data.
//
// See docs/05-architecture.md "Reports engine".

import { formatShortDate, today, type IsoDate } from '../dates/index';
import { daysOfSlice, readSlice } from '../store/addresses';
import type { AdnotiaDocument, ChildProfile } from '../store/document';
import { readKernelLog, readLog, type LogState } from '../store/log';
import {
  DAY_METADATA_KEYS,
  audienceInSpace,
  type DayColumn,
  type FrameContribution,
  type MirrorObservation,
  type ModuleManifest,
  type ReportSection,
  type TimelineRow,
} from '../registry/types';
import { drawHtml, drawText, type ReportData } from './draw';
import { headerParts } from './header';
import { aboutParts, generatedLine } from './footer';
import { coverageOf, resolveRange } from './range';
import { buildMirror } from './mirror';
import { KERNEL_SECTIONS } from './sections/index';
import {
  REPORTS,
  type DayTable,
  type DayTableCell,
  type DayTableRow,
  type RangeChoice,
  type ReportContext,
  type ReportDay,
  type ReportDefinition,
} from './types';

type Days = Record<IsoDate, ReportDay>;

export interface BuildReportOptions {
  /** Defaults to `clinical`. */
  report?: string;
  document: AdnotiaDocument;
  /** Which child the Family-space slices resolve against. */
  profileId?: string;
  /** The person's enabled modules, in their chosen order. */
  modules: readonly ModuleManifest[];
  /** Defaults to the last 30 days, as the monolith did. */
  choice?: RangeChoice;
  now?: Date;
}

export interface Report {
  definition: ReportDefinition;
  /** The kernel's own view: no module bound to `days`. */
  context: ReportContext;
  /** True when nothing falls in the range. The caller shows the empty state. */
  empty: boolean;
  /** The sections that survived their own `when`, in print order. */
  included: readonly ReportSection[];
  /** The screen-only reflection. Never printed and never exported. */
  mirror: readonly MirrorObservation[];
  /** Everything on the sheet, as plain JSON. The two below are drawn from it alone. */
  data: ReportData;
  html: string;
  text: string;
}

/** A day record counts as logged only if something is actually in it. */
function hasContent(record: ReportDay | undefined): boolean {
  if (record === undefined) return false;
  for (const [key, value] of Object.entries(record)) {
    // Metadata describes the record; it is not something the person put in it.
    // A day holding only a timestamp, or only the note of what was calculated
    // for it, is an empty day — counting it would widen the range and inflate
    // the coverage figure with a day that says nothing.
    // See docs/decisions/ADR-014-derived-value-provenance.md.
    if (DAY_METADATA_KEYS.includes(key)) continue;
    if (value === undefined || value === null || value === '') continue;
    if (Array.isArray(value)) {
      if (value.length > 0) return true;
      continue;
    }
    if (typeof value === 'object') {
      if (Object.keys(value).length > 0) return true;
      continue;
    }
    return true;
  }
  return false;
}

/** The child whose report this is. The engine holds the document and cannot guess which. */
function childOf(document: AdnotiaDocument, profileId?: string): ChildProfile | undefined {
  return profileId === undefined ? undefined : document.family.children[profileId];
}

function daysOf(document: AdnotiaDocument, moduleId: string, profileId?: string): Days {
  return daysOfSlice(document, moduleId, childOf(document, profileId)) as Days;
}

/**
 * Every day the person put something on, across the modules that are on. A day
 * carrying only a win or a note still happened, so those count too. They are the
 * adult's: a child's dates are the child's alone.
 */
export function loggedDates(
  document: AdnotiaDocument,
  modules: readonly ModuleManifest[],
  profileId?: string,
  text: LogState['days'] = document.space === 'adult' ? readLog(document).days : {},
): IsoDate[] {
  const dates = new Set<IsoDate>();

  for (const manifest of modules) {
    for (const [date, record] of Object.entries(daysOf(document, manifest.id, profileId))) {
      if (hasContent(record)) dates.add(date);
    }
  }
  for (const [date, record] of Object.entries(text)) {
    if (hasContent(record)) dates.add(date);
  }
  return [...dates];
}

/**
 * One row per day, built from every module that puts anything on the timeline.
 * A day with nothing on it is left out rather than drawn empty: a page of blank
 * rows says the person failed to log, which is not what the chart is for.
 */
export function buildTimeline(
  document: AdnotiaDocument,
  modules: readonly ModuleManifest[],
  dates: readonly IsoDate[],
  profileId?: string,
): { rows: TimelineRow[]; legend: string } {
  const contributors = modules
    .filter((manifest) => manifest.contributes.timeline !== undefined)
    .sort((a, b) => a.contributes.timeline!.weight - b.contributes.timeline!.weight);
  if (contributors.length === 0) return { rows: [], legend: '' };

  const rows: TimelineRow[] = [];
  for (const date of dates) {
    const bands: TimelineRow['bands'][number][] = [];
    const ticks: string[] = [];
    const marks: TimelineRow['marks'][number][] = [];

    for (const manifest of contributors) {
      const day = daysOf(document, manifest.id, profileId)[date];
      if (day === undefined) continue;
      const parts = manifest.contributes.timeline!.parts(day);
      bands.push(...(parts.bands ?? []));
      ticks.push(...(parts.ticks ?? []));
      marks.push(...(parts.marks ?? []));
    }

    if (bands.length === 0 && ticks.length === 0 && marks.length === 0) continue;
    rows.push({ label: formatShortDate(date), bands, ticks, marks });
  }

  return {
    rows,
    legend: contributors.map((manifest) => manifest.contributes.timeline!.legend).join(' '),
  };
}

/**
 * One row per day, one column per contributing module's declaration. A day with
 * nothing in any column is left out: an all-dash row says only that the person
 * did not log, which the coverage line above has already said once.
 */
export function buildDayTable(
  document: AdnotiaDocument,
  modules: readonly ModuleManifest[],
  dates: readonly IsoDate[],
  profileId?: string,
): DayTable {
  const columns: { column: DayColumn; moduleId: string }[] = [];
  for (const manifest of modules) {
    for (const column of manifest.contributes.columns ?? []) {
      columns.push({ column, moduleId: manifest.id });
    }
  }
  if (columns.length === 0) return { columns: [], rows: [], legend: '' };
  columns.sort((a, b) => a.column.weight - b.column.weight);

  const rows: DayTableRow[] = [];
  // Newest first.
  for (const date of [...dates].reverse()) {
    const cells: DayTableCell[] = [];
    let anything = false;

    for (const { column, moduleId } of columns) {
      const day = daysOf(document, moduleId, profileId)[date];
      if (day === undefined) {
        cells.push({ text: '', note: '' });
        continue;
      }
      const text = column.cell(day);
      const note = column.note?.(day) ?? '';
      if (text !== '' || note !== '') anything = true;
      cells.push({ text, note });
    }

    if (!anything) continue;
    rows.push({ date, label: formatShortDate(date), cells });
  }

  return {
    columns: columns.map((entry) => entry.column),
    rows,
    legend: columns
      .map((entry) => entry.column.legend)
      .filter((clause): clause is string => clause !== undefined && clause !== '')
      .join(' '),
  };
}

export function buildReport(options: BuildReportOptions): Report {
  const name = options.report ?? 'clinical';
  const definition = REPORTS[name];
  if (definition === undefined) throw new Error(`Unknown report: ${name}`);

  const { document } = options;
  const now = options.now ?? new Date();

  // A report only ever sees modules that may contribute to it. The clinical
  // report is adult-only; docs/04-family-space.md is explicit about that.
  //
  // Not a direct comparison: a report names a space and a module names an
  // audience, and `parent` is a Family-space audience that never equals
  // `family`. Comparing them looked right and quietly gave the Family reports
  // no contributors at all.
  //
  // And only modules with a section in it. The log's report reads the log and
  // nothing else (ADR-051), so a day on which only another tool was used is not
  // a day of this record, and does not widen its range or its coverage.
  const modules = options.modules.filter(
    (manifest) =>
      audienceInSpace(manifest.audience, definition.audience) &&
      (manifest.contributes.reports ?? []).some((section) => section.report === name),
  );
  // The log's questions, dates and free text are for the log's own report.
  const isClinical = name === 'clinical';
  const log = isClinical ? readLog(document) : readKernelLog(document);

  const range = resolveRange({
    choice: options.choice ?? 30,
    logged: loggedDates(document, modules, options.profileId, isClinical ? log.days : {}),
    now,
    ...(log.lastAppointment !== undefined ? { lastAppointment: log.lastAppointment } : {}),
  });

  const { profileId } = options;
  const timeline = buildTimeline(document, modules, range.dates, profileId);
  const table = buildDayTable(document, modules, range.dates, profileId);

  const base: ReportContext = {
    report: name,
    range,
    dates: range.dates,
    coverage: coverageOf(range),
    days: {},
    moduleDays: {},
    slice: undefined,
    kernelDays: log.days,
    questions: log.questions,
    generatedOn: today(now),
    timeline: timeline.rows,
    timelineLegend: timeline.legend,
    table,
    ...(log.baseline !== undefined ? { baseline: log.baseline } : {}),
    ...(log.overall !== undefined && log.overall !== '' ? { overall: log.overall } : {}),
  };

  const enabled = new Set(options.modules.map((manifest) => manifest.id));

  /** A module's sections see their own days, and their declared dependencies'. */
  function contextFor(manifest: ModuleManifest): ReportContext {
    const moduleDays: Record<string, Days> = {};
    for (const dependency of manifest.dependencies ?? []) {
      if (enabled.has(dependency)) moduleDays[dependency] = daysOf(document, dependency, profileId);
    }
    return {
      ...base,
      days: daysOf(document, manifest.id, profileId),
      moduleDays,
      slice: readSlice(document, manifest.id, childOf(document, profileId)),
    };
  }

  const bound: { section: ReportSection; context: ReportContext }[] = [];
  for (const manifest of modules) {
    const context = contextFor(manifest);
    for (const section of manifest.contributes.reports ?? []) {
      if (section.report === name) bound.push({ section, context });
    }
  }
  for (const section of KERNEL_SECTIONS) {
    if (section.report === name) bound.push({ section, context: base });
  }
  bound.sort((a, b) => a.section.weight - b.section.weight);

  // Frame contributions are gathered before `when` runs: the header still has to
  // name the record when the range is too thin for any section to draw.
  const frames: FrameContribution[] = [];
  for (const entry of bound) {
    if (typeof entry.section.frame !== 'function') continue;
    frames.push(entry.section.frame(entry.context));
  }
  const subject = frames
    .map((frame) => frame.subject)
    .find((value) => value !== undefined && value !== '');
  const headerExtras = frames
    .map((frame) => frame.header)
    .filter((value): value is string => value !== undefined && value !== '');
  const qualityExtras = frames
    .map((frame) => frame.quality)
    .filter((value): value is string => value !== undefined && value !== '');

  if (range.dates.length === 0) {
    const data: ReportData = {
      report: name,
      empty: true,
      title: definition.emptyTitle,
      body: definition.emptyBody,
    };
    return {
      definition,
      context: base,
      empty: true,
      included: [],
      mirror: [],
      data,
      html: drawHtml(data, []),
      text: drawText(data, []),
    };
  }

  const kept = bound.filter(
    (entry) => typeof entry.section.when !== 'function' || entry.section.when(entry.context),
  );
  const included = kept.map((entry) => entry.section);

  const header = headerParts(base, definition, subject, headerExtras);
  // The same reviewed sentence the footer used to end with, moved to sit under
  // the title. A clinician reading top to bottom now meets "this is a self-kept
  // log" before the first figure rather than after the last. See headerHtml.
  header.provenance = generatedLine(base.generatedOn, definition.notDaily !== true);

  const data: ReportData = {
    report: name,
    empty: false,
    header,
    sections: kept.map(({ section, context }) => ({
      id: section.id,
      title: section.title(context),
      data: section.data(context),
    })),
    about: definition.notDaily ? [] : aboutParts(base, qualityExtras),
    questions: base.questions,
  };

  return {
    definition,
    context: base,
    empty: false,
    included,
    // What it says back is about a daily record: how many days, how level the ratings.
    mirror: definition.notDaily ? [] : buildMirror(base, modules, contextFor),
    data,
    html: drawHtml(data, included),
    text: drawText(data, included),
  };
}
