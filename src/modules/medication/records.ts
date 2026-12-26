// History.
//
// One line per day, in the person's own words. Read-only: nothing here computes
// anything they have not already seen on the day they wrote it.

// Named from where they live rather than from the kernel's front door: the phone
// app reads this file too, and the door brings the whole first build with it.
import {
  formatClockTime,
  formatDuration,
  formatShortDate,
  formatWeekday,
  spanMinutes,
  type IsoDate,
} from '../../kernel/dates/index';
import { el } from '../../kernel/ui/dom';
import { ADHERENCE, LABELS } from './strings';

export interface SideDetail {
  sev?: string;
  time?: string;
  note?: string;
}

export interface MedicationDay {
  med?: string;
  dose?: string;
  unit?: string;
  times?: string[];
  adherence?: string;
  focus?: number | null;
  mood?: number | null;
  onset?: string;
  woreOff?: string;
  rebound?: string;
  reboundTime?: string;
  appetite?: string;
  heart?: string;
  side?: string[];
  /** The log's own night. It is never read from, or copied to, the sleep log. */
  bed?: string;
  wake?: string;
  hours?: string;
  detail?: Record<string, SideDetail>;
}

const NIGHT = new Set(['bed', 'wake', 'hours', '_derived']);

/**
 * Whether a day says anything about the medication. A day holding only a night
 * is a night recorded; counting it as a day at a dose would invent one.
 */
export function hasDoseDay(day: MedicationDay | undefined): day is MedicationDay {
  if (day === undefined) return false;
  return Object.keys(day).some((key) => !NIGHT.has(key));
}

/** "11:40pm to 7am · 7h 20m between those · 7.25h asleep", or an empty string. */
export function describeNight(day: MedicationDay | undefined): string {
  const bed = day?.bed ?? '';
  const wake = day?.wake ?? '';
  const hours = day?.hours ?? '';
  const parts: string[] = [];
  const between = spanMinutes(bed, wake);
  if (between !== null) {
    parts.push(`${formatClockTime(bed)} to ${formatClockTime(wake)}`);
    parts.push(`${formatDuration(between)} between those`);
  }
  if (hours !== '') parts.push(`${hours}h asleep`);
  return parts.join(' \u00b7 ');
}

/** "Elvanse 50mg at 8am", or an empty string when no prescription was recorded. */
export function describePrescription(day: MedicationDay | undefined): string {
  if (day === undefined) return '';
  const parts: string[] = [];
  if ((day.med ?? '') !== '') parts.push(day.med as string);
  if ((day.dose ?? '') !== '') parts.push(`${day.dose}${day.unit ?? ''}`);

  const times = (day.times ?? []).filter((time) => time !== '');
  if (times.length > 0) {
    parts.push(`at ${times.map((time) => formatClockTime(time)).join(' and ')}`);
  }
  return parts.join(' ');
}

/** "Cover 9:30am to 4:30pm, about 7h", or an empty string. */
export function describeCover(day: MedicationDay | undefined): string {
  if (day === undefined) return '';
  const onset = day.onset ?? '';
  const woreOff = day.woreOff ?? '';
  if (onset === '' || woreOff === '') return '';

  const minutes = spanMinutes(onset, woreOff);
  return (
    `Cover ${formatClockTime(onset)} to ${formatClockTime(woreOff)}` +
    (minutes === null ? '' : `, about ${formatDuration(minutes)}`)
  );
}

/**
 * One reported effect with whatever detail was given about it: "Dry mouth (mild)
 * at 11am — worse after coffee". Ported from the monolith's withDetail.
 */
export function describeEffect(label: string, detail: SideDetail | undefined): string {
  if (detail === undefined) return label;
  let out = label;
  if ((detail.sev ?? '') !== '')
    out += ` (${(LABELS.get(detail.sev as string) ?? detail.sev)!.toLowerCase()})`;
  if ((detail.time ?? '') !== '') out += ` at ${formatClockTime(detail.time as string)}`;
  if ((detail.note ?? '') !== '') out += ` — ${detail.note}`;
  return out;
}

/**
 * Everything the person reported about their body that day, in the order the
 * monolith used: heart first, then appetite, then the side-effect chips. Shared
 * by History and by the day-by-day table so the two cannot word it differently.
 */
export function bodyLines(day: MedicationDay | undefined): string[] {
  if (day === undefined) return [];
  const out: string[] = [];
  const detail = day.detail ?? {};

  if ((day.heart ?? '') !== '' && day.heart !== 'fine') {
    out.push(
      describeEffect(LABELS.get(day.heart as string) ?? (day.heart as string), detail['heart']),
    );
  }
  if ((day.appetite ?? '') !== '' && day.appetite !== 'normal') {
    out.push(
      describeEffect(
        LABELS.get(day.appetite as string) ?? (day.appetite as string),
        detail['appetite'],
      ),
    );
  }
  for (const key of day.side ?? []) {
    out.push(describeEffect(LABELS.get(key) ?? key, detail[key]));
  }
  return out;
}

/** One part of a day's line. `typed` is true where the words are partly the person's own. */
export interface RecordPart {
  text: string;
  typed: boolean;
}

/** A day's line, part by part, in the order History has always given them. */
export function recordParts(day: MedicationDay): RecordPart[] {
  const parts: RecordPart[] = [];
  const add = (text: string, typed = false): void => {
    if (text !== '') parts.push({ text, typed });
  };
  add(describePrescription(day), true);
  // By its own answers: in LABELS "none" is what was noticed as it wore off.
  add(ADHERENCE.find(({ v }) => v === day.adherence)?.l ?? '');

  // What the day was actually like, which is the part a person scans for.
  if (typeof day.focus === 'number') add(`focus ${day.focus}`);
  if (typeof day.mood === 'number') add(`mood ${day.mood}`);
  add(describeCover(day));
  if ((day.rebound ?? '') !== '' && day.rebound !== 'none') {
    add(`${(LABELS.get(day.rebound as string) ?? '').toLowerCase()} crash`);
  }
  // The same builder the day-by-day table uses, so History and the report
  // cannot describe the same effect in two different ways.
  for (const line of bodyLines(day)) add(line, true);
  // The night's own parts, each of which stays whole on a line.
  for (const part of describeNight(day).split(' \u00b7 ')) add(part);
  return parts;
}

export function renderRecords(
  container: HTMLElement,
  context: { dates: readonly IsoDate[]; days: Readonly<Record<IsoDate, MedicationDay>> },
): void {
  container.replaceChildren();

  for (const date of [...context.dates].reverse()) {
    const day = context.days[date];
    if (day === undefined) continue;

    const lines = recordParts(day).map((part) => part.text);
    if (lines.length === 0) continue;
    container.append(
      el('div', { class: 'entry' }, [
        el('b', { text: `${formatShortDate(date)}, ${formatWeekday(date)}` }),
        document.createTextNode(' '),
        el('span', { text: lines.join(' · ') }),
      ]),
    );
  }
}
