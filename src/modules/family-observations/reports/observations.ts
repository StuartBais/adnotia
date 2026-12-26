// The page to take to the appointment.
//
// Dated entries grouped by setting, and a coverage line. docs/04-family-space.md:
// "The log prints as a dated list for the appointment, with a coverage line
// ('14 entries across 6 weeks: at home and at school') and a footer of its own".
//
// The letterhead is the kernel's. The adult report's record-quality footer is
// not printed here, and nothing counts a day without an entry (ADR-052).

import { formatShortDate, type IsoDate } from '../../../kernel/dates/index';
import { escapeHtml } from '../../../kernel/reports/html';
import { reportSection } from '../../../kernel/reports/section';
import { REPORT_STRINGS, WHERE_LABELS } from '../strings';
import {
  allEntries,
  coverage,
  describe,
  settingsPhrase,
  type DatedObservation,
  type ObservationsSlice,
} from '../entries';

export interface ObservationsContext {
  dates: readonly IsoDate[];
  days: Readonly<Record<IsoDate, unknown>>;
  slice?: ObservationsSlice;
}

/** Grouped by setting, each group oldest first. */
export function bySetting(
  entries: readonly DatedObservation[],
): { label: string; entries: DatedObservation[] }[] {
  const groups = new Map<string, DatedObservation[]>();
  for (const entry of entries) {
    const label = WHERE_LABELS.get(entry.where) ?? entry.where;
    groups.set(label, [...(groups.get(label) ?? []), entry]);
  }
  return (
    [...groups.entries()]
      .map(([label, list]) => ({
        label,
        entries: [...list].sort((a, b) => a.date.localeCompare(b.date)),
      }))
      // Most-written-about first: a fact about the record, not a claim that one
      // setting matters more than another.
      .sort((a, b) => b.entries.length - a.entries.length)
  );
}

function inRange(context: ObservationsContext): DatedObservation[] {
  const dates = new Set(context.dates);
  return allEntries(context.slice).filter((entry) => dates.has(entry.date));
}

export const observationsSection = reportSection({
  report: 'observations',
  id: 'family-observations.entries',
  weight: 10,
  title: () => REPORT_STRINGS.title,

  when: (context: ObservationsContext) => inRange(context).length > 0,

  data: (context) => {
    const entries = inRange(context);
    if (entries.length === 0) return null;
    const cover = coverage(entries);
    return {
      coverage: REPORT_STRINGS.coverage(cover.entries, cover.weeks, settingsPhrase(cover.settings)),
      groups: bySetting(entries).map((group) => ({
        label: group.label,
        entries: group.entries.map((entry) => ({ date: entry.date, lines: describe(entry) })),
      })),
    };
  },

  render: (data) => {
    if (data === null) return '';

    const groups = data.groups
      .map(
        (group) =>
          `<h4>${escapeHtml(group.label)}</h4>` +
          group.entries
            .map(
              (entry) =>
                `<p class="noteline"><b>${escapeHtml(formatShortDate(entry.date))}</b> ` +
                `${entry.lines.map(escapeHtml).join('<br>')}</p>`,
            )
            .join(''),
      )
      .join('');

    return (
      `<h3>${escapeHtml(REPORT_STRINGS.title)}</h3>` +
      `<p class="meta">${escapeHtml(data.coverage)}</p>` +
      groups +
      `<p class="legend">${escapeHtml(REPORT_STRINGS.legend)}</p>`
    );
  },

  renderText: (data) => {
    if (data === null) return '';

    const out = [REPORT_STRINGS.title, '-'.repeat(REPORT_STRINGS.title.length), data.coverage];
    for (const group of data.groups) {
      out.push('', `${group.label}:`);
      for (const entry of group.entries) {
        out.push(`${formatShortDate(entry.date)} ${entry.lines.join(' — ')}`);
      }
    }
    out.push('', REPORT_STRINGS.legend);
    return out.join('\n');
  },
});
