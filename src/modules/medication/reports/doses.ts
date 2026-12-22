// Grouping days by the prescription that was in force.
//
// The medication module exposes this so the kernel can draw shared visuals from
// medication and sleep together without either module reaching into the other.
// See docs/05-architecture.md "Reports engine".

import { formatShortDate, type IsoDate } from '../../../kernel/dates/index';
import { escapeHtml } from '../../../kernel/reports/html';
import type { TimelineContribution } from '../../../kernel/registry/types';
import { chartNote, stepChart, type StepColumn } from '../../../kernel/ui/charts';
import { reportSection } from '../../../kernel/reports/section';
import { hasDoseDay, type MedicationDay } from '../records';

export interface DoseGroup {
  key: string;
  med: string;
  dose: string;
  unit: string;
  dates: IsoDate[];
  days: MedicationDay[];
}

/**
 * A label a person would recognise: "Elvanse 50mg". A v0 day that recorded no
 * prescription still carries a unit, so the fallback has to read as a name;
 * it is capitalised because it heads a block.
 */
export function doseLabel(group: Pick<DoseGroup, 'med' | 'dose' | 'unit'>): string {
  return `${group.med || 'Medication'} ${group.dose || '?'}${group.unit}`;
}

/** Consecutive runs of the same prescription, in the order they happened. */
export function groupByDose(
  dates: readonly IsoDate[],
  days: Readonly<Record<IsoDate, MedicationDay>>,
): DoseGroup[] {
  const groups: DoseGroup[] = [];
  const index = new Map<string, DoseGroup>();

  for (const date of dates) {
    const day = days[date];
    if (!hasDoseDay(day)) continue;

    const med = day.med ?? '';
    const dose = day.dose ?? '';
    const unit = day.unit ?? '';
    const key = `${med || 'medication'}|${dose || '?'}${unit}`;

    let group = index.get(key);
    if (group === undefined) {
      group = { key, med, dose, unit, dates: [], days: [] };
      index.set(key, group);
      groups.push(group);
    }
    group.dates.push(date);
    group.days.push(day);
  }
  return groups;
}

// ------------------------------------------------------- dose over time

export interface DosesContext {
  dates: readonly IsoDate[];
  days: Readonly<Record<IsoDate, MedicationDay>>;
}

export interface DoseSeries {
  columns: StepColumn[];
  first: IsoDate;
  last: IsoDate;
}

/** The columns of the chart: one per day that recorded a dose. */
export function doseSeries(context: DosesContext): DoseSeries | undefined {
  const points: { date: IsoDate; day: MedicationDay; dose: number }[] = [];
  for (const date of context.dates) {
    const day = context.days[date];
    if (day === undefined || (day.dose ?? '') === '') continue;
    points.push({ date, day, dose: Number.parseFloat(day.dose as string) || 0 });
  }
  const first = points[0];
  const last = points[points.length - 1];
  if (first === undefined || last === undefined || points.length < 2) return undefined;

  const columns = points.map(({ day, dose }) => {
    const column: StepColumn = { step: dose };
    if (typeof day.focus === 'number') column.point = day.focus;
    if (day.rebound === 'rough') column.flag = true;
    return column;
  });

  return { columns, first: first.date, last: last.date };
}

const DOSE_HEADING = 'Dose over time';

/**
 * Every figure the chart plots, in words.
 *
 * Not a caption. The chart's own labels are drawn inside the SVG and scale with
 * it, so on a phone they are around 5 CSS px and on paper around 7 pt — below
 * both floors in docs/05-architecture.md. ADR-027 accepts that for a graphic
 * only where nothing is available from the picture alone, and this section used
 * to be the place that was untrue: the printed report carried the chart and
 * nothing else, while the plain-text export carried this sentence. Now both do.
 */
function doseSummary(series: {
  columns: readonly StepColumn[];
  first: string;
  last: string;
}): string {
  const levels = [...new Set(series.columns.map((column) => column.step))];
  return (
    `${series.columns.length} days from ${formatShortDate(series.first)} to ` +
    `${formatShortDate(series.last)}, across ${levels.length} ` +
    `${levels.length === 1 ? 'dose level' : 'dose levels'}: ${levels.join(', ')}.`
  );
}

/**
 * Every mark is a number the person entered. A rolling average of focus was
 * drawn here once, and ADR-050 took it out: it was the one series on the sheet
 * nobody had entered, and putting it back needs a qualified reviewer first.
 */
const DOSE_LEGEND =
  "Solid line: daily dose (left scale). Dots: each day's focus rating (right scale). " +
  'Bars below the axis: rough crash days.';

export const doseOverTimeSection = reportSection({
  report: 'clinical',
  id: 'medication.doses',
  weight: 20,
  title: () => DOSE_HEADING,

  when: (context: DosesContext) => doseSeries(context) !== undefined,
  data: (context) => doseSeries(context) ?? null,

  render: (series) => {
    if (series === null) return '';
    const chart = stepChart({
      columns: series.columns,
      pointScale: { min: 1, max: 5, label: 'focus 5' },
      startLabel: formatShortDate(series.first),
      endLabel: formatShortDate(series.last),
      title: 'Dose over time with daily focus ratings',
      legend: DOSE_LEGEND,
    });
    return chart === ''
      ? ''
      : `<h3>${escapeHtml(DOSE_HEADING)}</h3>${chart}` +
          `<p class="meta">${escapeHtml(doseSummary(series))}</p>`;
  },

  renderText: (series) => {
    if (series === null) return '';
    return [
      DOSE_HEADING,
      '-'.repeat(DOSE_HEADING.length),
      chartNote('dose chart'),
      doseSummary(series),
      DOSE_LEGEND,
    ].join('\n');
  },
});

// ------------------------------------------------- the shared day timeline

/**
 * What the medication module draws on the kernel's shared timeline: its own
 * night first, so the widest band on the row goes underneath, then the cover.
 * See docs/decisions/ADR-013-shared-day-timeline.md.
 */
export const medicationTimeline: TimelineContribution = {
  weight: 20,
  legend:
    'Grey: asleep. Solid: hours the medication was working. Vertical ticks: doses taken. ' +
    'Dots: rebound, larger where it was rough.',

  parts: (record) => {
    const day = record as MedicationDay;
    const parts: {
      bands?: { from: string; to: string; className: string }[];
      ticks?: string[];
      marks?: { at: string; className: string; radius: number }[];
    } = {};

    const bands: { from: string; to: string; className: string }[] = [];
    const bed = day.bed ?? '';
    const wake = day.wake ?? '';
    if (bed !== '' && wake !== '') bands.push({ from: bed, to: wake, className: 'sleepband' });
    const onset = day.onset ?? '';
    const woreOff = day.woreOff ?? '';
    if (onset !== '' && woreOff !== '') {
      bands.push({ from: onset, to: woreOff, className: 'coverband' });
    }
    if (bands.length > 0) parts.bands = bands;

    const times = (day.times ?? []).filter((time) => time !== '');
    if (times.length > 0) parts.ticks = times;

    if (day.rebound === 'rough' || day.rebound === 'mild') {
      // Where they said it hit, or where the cover ran out if they did not.
      const at = (day.reboundTime ?? '') !== '' ? (day.reboundTime as string) : woreOff;
      if (at !== '') {
        parts.marks = [{ at, className: 'rbmark', radius: day.rebound === 'rough' ? 2.6 : 1.7 }];
      }
    }
    return parts;
  },
};
