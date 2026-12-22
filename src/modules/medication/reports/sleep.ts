// The Sleep section of the clinical report, from the log's own night.
//
// Two lines and no table (answers 81 and 163): how many nights were recorded,
// and the typical lights out, awake and hours. The wording is the first build's.
// The sleep log is not read, here or anywhere on this sheet (ADR-044, decision 4).

import {
  averageClock,
  escapeHtml,
  formatClockTime,
  fromMinutes,
  type IsoDate,
  type ReportSection,
} from '../../../kernel/index';
import type { MedicationDay } from '../records';

interface NightContext {
  dates: readonly IsoDate[];
  days: Readonly<Record<IsoDate, MedicationDay>>;
}

export interface NightSummary {
  nights: number;
  ofNights: number;
  typicalBed?: string;
  typicalWake?: string;
  typicalHours?: string;
}

export function summarise(context: NightContext): NightSummary {
  const nights = context.dates
    .map((date) => context.days[date])
    .filter(
      (day): day is MedicationDay =>
        (day?.bed ?? '') !== '' || (day?.wake ?? '') !== '' || (day?.hours ?? '') !== '',
    );
  const summary: NightSummary = { nights: nights.length, ofNights: context.dates.length };

  // Bed times straddle midnight, so they are averaged on the clock rather than
  // as numbers: 23:40 and 00:20 average to midnight, not to noon.
  const bed = averageClock(nights.map((night) => night.bed ?? ''));
  const wake = averageClock(nights.map((night) => night.wake ?? ''));
  const hours = nights
    .map((night) => Number.parseFloat(night.hours ?? ''))
    .filter((value) => Number.isFinite(value));

  if (bed !== null) summary.typicalBed = formatClockTime(fromMinutes(bed));
  if (wake !== null) summary.typicalWake = formatClockTime(fromMinutes(wake));
  if (hours.length > 0) {
    const mean = hours.reduce((a, b) => a + b, 0) / hours.length;
    summary.typicalHours = (Math.round(mean * 10) / 10).toFixed(1);
  }
  return summary;
}

export const sleepSection: ReportSection = {
  report: 'clinical',
  id: 'medication.sleep',
  title: () => 'Sleep',
  weight: 50,

  when: (context) => summarise(context as NightContext).nights > 0,

  render: (context) => {
    const night = summarise(context as NightContext);
    const typical =
      night.typicalBed === undefined || night.typicalWake === undefined
        ? ''
        : `<p class="meta">Typically ${escapeHtml(night.typicalBed)} to ${escapeHtml(night.typicalWake)}` +
          (night.typicalHours === undefined
            ? ''
            : `, with <b>${escapeHtml(night.typicalHours)}h</b> recorded as time asleep`) +
          '.</p>';
    return (
      '<h3>Sleep</h3>' +
      `<p class="meta">${night.nights} of ${night.ofNights} nights recorded.</p>` +
      typical
    );
  },

  renderText: (context) => {
    const night = summarise(context as NightContext);
    const lines = ['Sleep', '-----', `${night.nights} of ${night.ofNights} nights recorded.`];
    if (night.typicalBed !== undefined && night.typicalWake !== undefined) {
      lines.push(
        `Typically ${night.typicalBed} to ${night.typicalWake}` +
          (night.typicalHours === undefined ? '' : `, ${night.typicalHours}h asleep`) +
          '.',
      );
    }
    return lines.join('\n');
  },
};
