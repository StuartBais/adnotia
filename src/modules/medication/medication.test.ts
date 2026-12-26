import { describe, expect, it } from 'vitest';
import { drawn } from '../../../tests/harness/section';
import { smokeTest } from '../../../tests/harness/smoke';
import manifest from './manifest';
import {
  bodyLines,
  describeCover,
  describePrescription,
  recordParts,
  type MedicationDay,
} from './records';
import { doseLabel, doseSeries, groupByDose, medicationTimeline } from './reports/doses';
import { lines as levelLines, summarise as summariseLevels } from './reports/levels';
import { observations as mirrorObservations } from './reports/mirror';
import { lines, summarise as summariseStanding } from './reports/standing';
import {
  grid as sideEffectGrid,
  halfText,
  summarise as summariseSide,
  trajectory,
} from './reports/sideEffects';
import { threeDays, thirtyDays } from './fixtures/index';
import { today } from './today';

smokeTest(manifest);

const context = { dates: Object.keys(thirtyDays.days).sort(), days: thirtyDays.days };

/** The same thirty days with one night on all of them, or with none. */
function withNights(night: { bed: string; wake: string; hours?: string } | undefined) {
  const days = Object.fromEntries(
    Object.entries(context.days).map(([date, day]) => {
      const { bed: _bed, wake: _wake, hours: _hours, ...rest } = day;
      return [date, { ...rest, ...night } as MedicationDay];
    }),
  );
  return { ...context, days };
}

/** Sections are found by id, never by position: the order is the report's, not this file's. */
function section(id: string) {
  const found = manifest.contributes.reports?.find((entry) => entry.id === id);
  if (found === undefined) throw new Error(`no section ${id}`);
  return drawn(found);
}

describe('medication: today fields', () => {
  it('carries the prescription from the nearest earlier day', () => {
    for (const id of ['med', 'dose', 'unit', 'times']) {
      expect(today.find((field) => field.id === id)?.carry).toBe('nearestPrior');
    }
  });

  it('asks nothing about a side effect that was not ticked', () => {
    const side = today.find((field) => field.id === 'side');
    expect(side?.followUp?.([])).toEqual([]);
    expect(side?.followUp?.(undefined)).toEqual([]);
  });

  it('asks about severity, timing and a note once one is ticked', () => {
    const side = today.find((field) => field.id === 'side');
    const asked = side?.followUp?.(['dry']) ?? [];
    expect(asked.map((field) => field.id)).toEqual([
      'detail.dry.sev',
      'detail.dry.time',
      'detail.dry.note',
    ]);
  });

  it('asks when the rebound was only if there was one', () => {
    const rebound = today.find((field) => field.id === 'rebound');
    expect(rebound?.followUp?.('none')).toEqual([]);
    expect(rebound?.followUp?.('mild')?.[0]?.id).toBe('reboundTime');
  });
});

describe('medication: records', () => {
  it('describes a prescription the way a person would say it', () => {
    expect(describePrescription(threeDays.days['2026-09-04'])).toBe('Elvanse 50mg at 8am');
  });

  it('describes a split dose', () => {
    expect(
      describePrescription({ med: 'Elvanse', dose: '50', unit: 'mg', times: ['08:00', '14:00'] }),
    ).toBe('Elvanse 50mg at 8am and 2pm');
  });

  it('describes cover the way the docs do', () => {
    // docs/07-design-system.md "Voice": "Cover 9:30am to 4:30pm, about 7h".
    expect(describeCover(threeDays.days['2026-09-04'])).toBe('Cover 9:30am to 4:30pm, about 7h');
  });

  it('says nothing about a day with nothing recorded', () => {
    expect(describePrescription(undefined)).toBe('');
    expect(describeCover({})).toBe('');
  });

  it('says whether it was taken in the words of the answer', () => {
    const said = ['ontime', 'late', 'partial', 'none'].map(
      (adherence) => recordParts({ adherence, rebound: 'none' })[0]?.text,
    );
    expect(said).toEqual(['All on time', 'Took it late', 'Missed a dose', 'Skipped the day']);
  });
});

describe('medication: grouping by dose', () => {
  it('separates the runs at each prescription', () => {
    const groups = groupByDose(context.dates, context.days);
    expect(groups.map((group) => doseLabel(group))).toEqual(['Elvanse 30mg', 'Elvanse 50mg']);
  });

  it('counts the days at each', () => {
    const groups = groupByDose(context.dates, context.days);
    expect(groups[0]?.days.length).toBe(8);
    expect(groups[1]?.days.length).toBe(19);
  });
});

describe('medication: where things stand', () => {
  it('is about the current dose, not the whole range', () => {
    const standing = summariseStanding(context);
    expect(standing?.label).toBe('Elvanse 50mg');
    expect(standing?.days).toBe(19);
  });

  it('puts the four things a prescriber weighs side by side, and stops', () => {
    const standing = summariseStanding(context);
    const labels = lines(standing!).map((row) => row.label);
    expect(labels).toEqual(['Efficacy', 'Duration', 'Tolerability', 'Adherence']);
  });

  it('says nothing about a waking day when no night was written', () => {
    const standing = summariseStanding(withNights(undefined));
    expect(standing?.waking).toBeUndefined();
    expect(lines(standing!)[1]?.body).not.toContain('waking day');
  });

  it('takes the waking day from the log’s own nights', () => {
    const withSleep = summariseStanding(withNights({ bed: '23:00', wake: '07:00' }));
    expect(withSleep?.waking).toBe('16h');
    expect(lines(withSleep!)[1]?.body).toContain('across a 16h waking day');
  });

  it('shows the baseline beside the rating when there is one', () => {
    const withBaseline = summariseStanding({ ...context, baseline: { focus: 2 } });
    expect(lines(withBaseline!)[0]?.body).toContain('against a self-rated 2/5 before medication');
  });

  it('waits for three days at a dose before saying anything', () => {
    const oneDay = { dates: ['2026-09-02'], days: { '2026-09-02': threeDays.days['2026-09-02']! } };
    expect(section('medication.standing').when?.(oneDay)).toBe(false);
    expect(section('medication.standing').when?.(context)).toBe(true);
  });

  it('reaches no conclusion for the clinician', () => {
    const rendered = section('medication.standing').render(context);
    expect(rendered).not.toMatch(
      /\b(should|increase|decrease|recommend|optimal|too low|too high)\b/i,
    );
  });

  it('says the same thing in print and in text', () => {
    const standing = summariseStanding(context)!;
    const text = section('medication.standing').renderText(context);
    for (const row of lines(standing)) expect(text).toContain(row.body);
  });
});

describe('medication: side effects', () => {
  it('counts days and the worst rating, never a score', () => {
    const summary = summariseSide(context);
    const dry = summary.rows.find((row) => row.label === 'Dry mouth');
    expect(dry?.days).toBe(7);
    expect(dry?.worst).toBe('moderate');
    expect(summariseSide(context).rows.every((row) => typeof row.worst === 'string')).toBe(true);
  });

  it('states its own coverage', () => {
    const rendered = section('medication.side').render(context);
    expect(rendered).toContain('27 of 27 days recorded');
  });

  it('is not shown when nothing was reported', () => {
    expect(section('medication.side').when?.({ dates: [], days: {} })).toBe(false);
  });
});

describe('medication: the Library entry', () => {
  it('is Tier A supporting, as the rubric proposes', () => {
    expect(manifest.tier).toBe('A');
    expect(manifest.contributes.library.tier).toBe('A');
  });

  it('is clear the evidence is for the treatment, not for the log', () => {
    const entry = manifest.contributes.library;
    expect(entry.whatTheEvidenceSays).toContain('That evidence is for the treatment, not for this');
    expect(entry.whatTheEvidenceSays).toContain(
      'supporting an established treatment rather than being one',
    );
  });

  it('says plainly what it will not do', () => {
    const wont = manifest.contributes.library.whatItWontDo;
    expect(wont).toContain('will not tell you or your prescriber what dose to take');
    expect(wont).toContain('does not calculate doses, check interactions');
    expect(wont).toContain('you see first, in the same words');
  });
});

describe('medication: linked to nothing', () => {
  it('reads no other module’s data (ADR-043, decision 7)', () => {
    expect(manifest.dependencies).toEqual([]);
  });
});

describe('medication: the log’s own night', () => {
  const night = { bed: '23:00', wake: '07:00', hours: '7.5' };
  const sleep = section('medication.sleep');

  it('prints two lines and no table (answers 81 and 163)', () => {
    const two = { dates: ['2026-09-01', '2026-09-02'], days: { '2026-09-01': night } };
    const html = sleep.render(two);
    expect(html.match(/<p /g)).toHaveLength(2);
    expect(html).toContain('1 of 2 nights recorded.');
    expect(html).toContain('<b>7.5h</b> recorded as time asleep');
    expect(html).not.toContain('<table');
    expect(sleep.renderText(two).split('\n')).toHaveLength(4);
  });

  it('is left out when there are no nights', () => {
    expect(sleep.when?.(withNights(undefined))).toBe(false);
  });

  it('averages bed times across midnight rather than around noon', () => {
    const straddling = {
      dates: ['2026-09-01', '2026-09-02'],
      days: {
        '2026-09-01': { bed: '23:40', wake: '07:00' },
        '2026-09-02': { bed: '00:20', wake: '07:00' },
      },
    };
    expect(sleep.renderText(straddling)).toContain('Typically 12am to 7am');
  });

  it('draws its band under the cover', () => {
    const parts = medicationTimeline.parts({ ...night, onset: '09:30', woreOff: '16:30' });
    expect(parts.bands?.map((band) => band.className)).toEqual(['sleepband', 'coverband']);
  });

  it('does not make a day at a dose out of a night', () => {
    expect(groupByDose(['2026-09-01'], { '2026-09-01': night })).toEqual([]);
  });

  it('fills hours in from the two times, and carries no night forward', () => {
    expect(manifest.derive?.({ bed: '23:40', wake: '07:00' })).toEqual({ hours: '7.25' });
    expect(manifest.derive?.({ bed: '23:40' })).toEqual({});
    const fields = manifest.contributes.today!.filter((f) =>
      ['bed', 'wake', 'hours'].includes(f.id),
    );
    expect(fields).toHaveLength(3);
    for (const field of fields) {
      expect(field.optional).toBe(true);
      expect(field.carry).toBeUndefined();
    }
  });
});

describe('medication: dose over time', () => {
  it('draws nothing from a single dose day, and says so in words instead', () => {
    const one = { dates: ['2026-09-01'], days: { '2026-09-01': { dose: '30', unit: 'mg' } } };
    expect(section('medication.doses').when?.(one)).toBe(false);
  });

  it('steps at each change and plots the focus ratings', () => {
    const series = doseSeries(context);
    expect(series).toBeDefined();
    expect(new Set(series!.columns.map((column) => column.step)).size).toBeGreaterThan(1);
    expect(series!.columns.some((column) => typeof column.point === 'number')).toBe(true);
  });

  it('draws nothing the person did not enter (ADR-050)', () => {
    const series = doseSeries(context)!;
    const allowed = new Set(['step', 'point', 'flag']);
    for (const column of series.columns) {
      expect(Object.keys(column).filter((key) => !allowed.has(key))).toEqual([]);
    }
    for (const out of [
      section('medication.doses').render(context),
      section('medication.doses').renderText(context),
    ]) {
      expect(out).not.toMatch(/dashed|rolling|average|class="trend"/i);
      expect(out).toContain('Bars below the axis: rough crash days.');
    }
  });

  it('flags only a rough crash below the axis', () => {
    const dates = ['2026-09-01', '2026-09-02'];
    const series = doseSeries({
      dates,
      days: {
        '2026-09-01': { dose: '30', unit: 'mg', rebound: 'mild' },
        '2026-09-02': { dose: '30', unit: 'mg', rebound: 'rough' },
      },
    });
    expect(series?.columns.map((column) => column.flag)).toEqual([undefined, true]);
  });

  it('replaces the picture with a bracketed note in the text export', () => {
    const text = section('medication.doses').renderText(context);
    expect(text).toContain('[dose chart — see the printed or PDF version]');
    expect(text).not.toContain('<svg');
    expect(text).toMatch(/across \d+ dose levels?: /);
  });
});

describe('medication: a day with parts of the prescription missing', () => {
  // Printed as what it is, with nothing invented to fill it (answer 88 in
  // design/lantern/QUESTIONS.md). These hold the words it prints today.
  const dates = ['2026-09-01', '2026-09-02', '2026-09-03'];
  const every = (day: MedicationDay) => ({
    dates,
    days: Object.fromEntries(dates.map((date) => [date, day])),
  });
  const print = (id: string, ctx: object) => {
    const one = section(id);
    return one.when?.(ctx) === false ? '' : one.render(ctx) + one.renderText(ctx);
  };
  const cells = (day: MedicationDay) =>
    manifest.contributes
      .columns!.slice(0, 2)
      .map((column) => column.cell(day as Record<string, unknown>));

  it('leaves a day with no dose off the dose chart, rather than drawing it at nothing', () => {
    const days = {
      '2026-09-01': { dose: '30' },
      '2026-09-02': { focus: 3 },
      '2026-09-03': { dose: '30' },
    };
    expect(doseSeries({ dates, days })?.columns.map((column) => column.step)).toEqual([30, 30]);
    expect(print('medication.doses', every({ focus: 3 }))).toBe('');
  });

  it('says what it can with no name, no dose, no unit and no time', () => {
    const heading = (day: MedicationDay) =>
      /<h3>([^<]*)<\/h3>/.exec(print('medication.standing', every(day)))?.[1];
    expect(heading({ dose: '30', unit: 'mg' })).toBe('Where things stand on Medication 30mg');
    expect(heading({ med: 'Elvanse', unit: 'mg' })).toBe('Where things stand on Elvanse ?mg');
    expect(heading({ med: 'Elvanse', dose: '30' })).toBe('Where things stand on Elvanse 30');
    expect(heading({ focus: 3 })).toBe('Where things stand on Medication ?');

    expect(cells({ focus: 3 })).toEqual(['', '']);
    expect(cells({ dose: '30' })).toEqual(['30', '']);
    expect(cells({ unit: 'mg', times: [''] })).toEqual(['', '']);
    expect(cells({ dose: '30', unit: 'mg', times: ['08:00', ''] })[0]).toBe('30mg');
  });

  it('never prints a hole where a value was missing', () => {
    for (const day of [{ focus: 3 }, { dose: '30' }, { med: 'Elvanse' }, { times: ['08:00'] }]) {
      for (const id of ['medication.doses', 'medication.standing', 'medication.levels']) {
        expect(print(id, every(day))).not.toMatch(/undefined|NaN|null/);
      }
    }
  });
});

describe('medication: heart rate', () => {
  it('is never printed, even where an older record carries one', () => {
    // No field asks for it (answer 86). A number in beats per minute is a
    // measurement, and this is a diary.
    const day = {
      heart: 'racing',
      detail: { heart: { sev: 'mild', bpm: '110' } },
    } as MedicationDay;
    expect(bodyLines(day).join(' ')).not.toMatch(/bpm|110/);
    const dates = ['2026-09-01'];
    const out = section('medication.levels').render({ dates, days: { '2026-09-01': day } });
    expect(out).not.toMatch(/bpm|110|heart rate noted/);
  });
});

describe('medication: the shared day timeline', () => {
  it('puts the cover band, the dose ticks and the rebound dot on a row', () => {
    const parts = medicationTimeline.parts({
      onset: '09:30',
      woreOff: '16:30',
      times: ['08:00', ''],
      rebound: 'rough',
      reboundTime: '17:15',
    });
    expect(parts.bands).toEqual([{ from: '09:30', to: '16:30', className: 'coverband' }]);
    expect(parts.ticks).toEqual(['08:00']);
    expect(parts.marks).toEqual([{ at: '17:15', className: 'rbmark', radius: 2.6 }]);
  });

  it('marks a mild rebound smaller than a rough one', () => {
    const mild = medicationTimeline.parts({ rebound: 'mild', reboundTime: '17:00' });
    expect(mild.marks?.[0]?.radius).toBeLessThan(2.6);
  });

  it('falls back to where the cover ran out when no rebound time was given', () => {
    const parts = medicationTimeline.parts({ rebound: 'mild', onset: '09:00', woreOff: '16:00' });
    expect(parts.marks?.[0]?.at).toBe('16:00');
  });

  it('puts nothing on a row it has nothing for', () => {
    expect(medicationTimeline.parts({ focus: 4 })).toEqual({});
  });
});

describe('medication: how each dose performed', () => {
  it('makes one block per prescription that was in force', () => {
    const levels = summariseLevels(context);
    expect(levels.length).toBeGreaterThan(1);
    expect(levels[0]?.days).toBeGreaterThan(0);
    expect(levels.map((level) => level.label)).toEqual([...new Set(levels.map((l) => l.label))]);
  });

  it('states the days each block rests on', () => {
    const rendered = section('medication.levels').render(context);
    expect(rendered).toMatch(/\d+ days<\/span>/);
  });

  it('leaves out the sleep line entirely when no night was written', () => {
    const [level] = summariseLevels(withNights(undefined));
    expect(levelLines(level!).some((line) => line.startsWith('Sleep'))).toBe(false);
  });

  it('adds the sleep line from the log’s own nights', () => {
    const [level] = summariseLevels(withNights({ bed: '23:00', wake: '07:00', hours: '8' }));
    const sleepLine = levelLines(level!).find((line) => line.startsWith('Sleep'));
    expect(sleepLine).toContain('8.0h');
    expect(sleepLine).toContain('up around 7am');
  });

  it('shows the person’s own baseline above the blocks, never a computed one', () => {
    const withBaseline = {
      ...context,
      baseline: { focus: 2, mood: 2, sleep: '6', note: 'Rough.' },
    };
    const rendered = section('medication.levels').render(withBaseline);
    expect(rendered).toContain('Before medication');
    expect(rendered).toContain('self-rated baseline');
    expect(rendered).toContain('Focus 2 · mood 2 · sleep 6h');
    expect(rendered.indexOf('Before medication')).toBeLessThan(rendered.indexOf('class="lvl">'));
  });

  it('says nothing about a baseline that was never set', () => {
    expect(section('medication.levels').render(context)).not.toContain('Before medication');
  });
});

describe('medication: the severity grid', () => {
  it('draws one column per day and one row per thing reported', () => {
    const shape = sideEffectGrid(context);
    expect(shape).toBeDefined();
    expect(shape!.cells[0]).toHaveLength(context.dates.length);
    expect(shape!.rowLabels.length).toBeGreaterThan(0);
  });

  it('shades a day that was reported without a severity differently from a blank one', () => {
    const dates = ['2026-09-01', '2026-09-02', '2026-09-03', '2026-09-04'];
    const shape = sideEffectGrid({
      dates,
      days: {
        '2026-09-01': { side: ['dry'] },
        '2026-09-02': { side: ['dry'], detail: { dry: { sev: 'severe' } } },
        '2026-09-03': {},
        '2026-09-04': { side: [] },
      },
    });
    expect(shape?.cells[0]).toEqual(['sev0', 'sev3', 'cellblank', 'cellblank']);
  });

  it('holds off until there are enough days to make a shape', () => {
    const dates = ['2026-09-01', '2026-09-02', '2026-09-03'];
    expect(
      sideEffectGrid({ dates, days: Object.fromEntries(dates.map((d) => [d, { side: ['dry'] }])) }),
    ).toBeUndefined();
  });

  it('keeps the table underneath it, because the text export needs one', () => {
    const rendered = section('medication.side').render(context);
    expect(rendered).toContain('<svg');
    expect(rendered).toContain('<table>');
    expect(section('medication.side').renderText(context)).toContain(
      '[severity grid — see the printed or PDF version]',
    );
  });
});

describe('medication: the first half against the second', () => {
  const dates = Array.from({ length: 10 }, (_, i) => `2026-09-${String(i + 1).padStart(2, '0')}`);

  function context(days: Record<string, Record<string, unknown>>) {
    return { dates, days };
  }

  it('puts every day in one half or the other, dropping none', () => {
    const halves = trajectory(
      context(Object.fromEntries(dates.map((d) => [d, { side: ['dry'] }]))),
    )!;
    expect(halves.earlyFrom).toBe(dates[0]);
    expect(halves.lateTo).toBe(dates[dates.length - 1]);
    const row = halves.rows[0]!;
    expect(row.early.days + row.late.days).toBe(10);
  });

  it('keeps the middle day of an odd range, which the monolith drops', () => {
    const odd = dates.slice(0, 9);
    const halves = trajectory({
      dates: odd,
      days: Object.fromEntries(odd.map((d) => [d, { side: ['dry'] }])),
    })!;
    const row = halves.rows[0]!;
    expect(row.early.days + row.late.days).toBe(9);
  });

  it('counts recorded days, not calendar days, so a gap is not an improvement', () => {
    // Reported on every day it was logged, but the second half is half missing.
    const days: Record<string, Record<string, unknown>> = {};
    for (const [index, date] of dates.entries()) {
      if (index >= 5 && index % 2 === 0) continue;
      days[date] = { side: ['dry'] };
    }
    const row = trajectory(context(days))!.rows[0]!;
    expect(row.early).toEqual({ days: 5, ofDays: 5, severity: 'unrated' });
    expect(row.late).toEqual({ days: 3, ofDays: 3, severity: 'unrated' });
    // Not "3 of 5": two of those five days have no entry at all, and counting
    // them would read as an effect that eased when what stopped was the logging.
    expect(halfText(row.late)).toBe('3 of 3 days, unrated');
  });

  it('says "none" for a half it was never reported in', () => {
    const days = Object.fromEntries(
      dates.map((d, i) => [d, i < 5 ? { side: ['dry'] } : { focus: 3 }]),
    );
    const row = trajectory(context(days))!.rows[0]!;
    expect(halfText(row.early)).toBe('5 of 5 days, unrated');
    expect(halfText(row.late)).toBe('none');
  });

  it('reports severity as the person’s own word, never as a number', () => {
    const days = Object.fromEntries(
      dates.map((d, i) => [
        d,
        { side: ['dry'], detail: { dry: { sev: i < 5 ? 'mild' : 'severe' } } },
      ]),
    );
    const row = trajectory(context(days))!.rows[0]!;
    expect(row.early.severity).toBe('mild');
    expect(row.late.severity).toBe('severe');
    expect(JSON.stringify(row)).not.toMatch(/"score"|"rank"/);
  });

  it('reaches no conclusion about the direction', () => {
    const days = Object.fromEntries(
      dates.map((d, i) => [d, i < 5 ? { side: ['dry'] } : { focus: 3 }]),
    );
    const rendered = section('medication.side').render(context(days));
    // docs/decisions/ADR-017: the counts are shown and the word is not.
    expect(rendered).not.toMatch(/\b(easing|worsening|steady|gone|new)\b/i);
    expect(rendered).not.toContain('worth raising');
  });

  it('averages severity across the days it was rated, at the boundaries', () => {
    // A mild day and a severe one average to moderate, and are not rounded to
    // either end. The two thresholds are what decide the word, so they are what
    // this exercises.
    const word = (severities: (string | undefined)[]): string => {
      const days = Object.fromEntries(
        dates.map((date, index) => [
          date,
          { side: ['dry'], detail: { dry: { sev: severities[index % severities.length] ?? '' } } },
        ]),
      );
      return trajectory(context(days))!.rows[0]!.early.severity;
    };

    // The early half is five days, so each pattern repeats 3–2 across it.
    expect(word(['mild'])).toBe('mild'); // 1.0
    expect(word(['mild', 'moderate'])).toBe('mild'); // 1.4, under the 1.5 line
    expect(word(['mild', 'severe'])).toBe('moderate'); // 1.8, over it
    expect(word(['moderate', 'severe'])).toBe('moderate'); // 2.4, under the 2.5 line
    expect(word(['severe', 'moderate'])).toBe('severe'); // 2.6, over it
    expect(word([undefined])).toBe('unrated');
  });

  it('holds off until the halves are long enough to say anything', () => {
    const few = dates.slice(0, 5);
    expect(
      trajectory({ dates: few, days: Object.fromEntries(few.map((d) => [d, { side: ['dry'] }])) }),
    ).toBeUndefined();
  });
});

describe('medication: what it notices about the person’s own record', () => {
  const dates = Array.from({ length: 12 }, (_, i) => `2026-09-${String(i + 1).padStart(2, '0')}`);
  const base = { med: 'Elvanse', dose: '50', unit: 'mg' };

  const withFocus = (values: number[]) =>
    Object.fromEntries(
      dates.map((d, i) => [d, { ...base, focus: values[i % values.length] ?? null }]),
    );

  it('notices a focus rating that has not moved', () => {
    const out = mirrorObservations({ dates, days: withFocus([3]) });
    const flat = out.find((o) => o.tag === 'Your focus rating has been flat');
    expect(flat?.text).toContain('Elvanse 50mg');
    expect(flat?.text).toContain('3.0');
    // It names neither dose nor timing as the thing to change (ADR-050).
    expect(flat?.text).toMatch(/than that, it is worth saying so at the appointment\.$/);
  });

  it('says nothing about flatness when it did move', () => {
    const days = Object.fromEntries(dates.map((d, i) => [d, { ...base, focus: i < 6 ? 1 : 5 }]));
    expect(mirrorObservations({ dates, days }).map((o) => o.tag)).not.toContain(
      'Your focus rating has been flat',
    );
  });

  it('notices side effects already sitting high, without telling them what to do', () => {
    const days = Object.fromEntries(
      dates.map((d, i) => [
        d,
        i < 8
          ? { ...base, side: ['dry'], detail: { dry: { sev: 'severe' } } }
          : { ...base, side: [] },
      ]),
    );
    const out = mirrorObservations({ dates, days });
    const heavy = out.find((o) => o.tag === 'Side effects are already sitting high')!;
    expect(heavy.text).toContain('8 of 12 days');
    expect(heavy.text).not.toMatch(/\b(should|reduce|lower|stop)\b/i);
  });

  const MORE = 'More examples than the ratings show';
  const FEW = 'Few examples written down';
  const wrote = (on: readonly string[]) =>
    Object.fromEntries(on.map((d) => [d, { win: 'Got the thing done' }]));

  it('notices when the notes are brighter than the ratings', () => {
    const out = mirrorObservations({ dates, days: withFocus([2]), kernelDays: wrote(dates) });
    expect(out.find((o) => o.tag === MORE)?.text).toBe(
      'Of the 12 days at Elvanse 50mg with a focus rating, 12 have an example of something ' +
        'that went better. Focus averages 2.0 over the same days. The sheet has both.',
    );
  });

  it('notices when the ratings are brighter than the notes', () => {
    const out = mirrorObservations({ dates, days: withFocus([5]), kernelDays: {} });
    expect(out.find((o) => o.tag === FEW)?.text).toBe(
      'Of the 12 days at Elvanse 50mg with a focus rating, none has an example of something ' +
        'that went better. Focus averages 5.0 over the same days.',
    );
    const one = mirrorObservations({
      dates,
      days: withFocus([5]),
      kernelDays: wrote(dates.slice(0, 1)),
    });
    expect(one.find((o) => o.tag === FEW)?.text).toContain('1 has an example of something that');
  });

  it('counts both over the same days: at this dose, and with a rating', () => {
    // Six days at 30mg with an example on each, then six at 50mg with none, one unrated.
    const days = Object.fromEntries(
      dates.map((d, i) => [
        d,
        i < 6 ? { ...base, dose: '30', focus: 2 } : { ...base, focus: i === 6 ? null : 5 },
      ]),
    );
    const out = mirrorObservations({ dates, days, kernelDays: wrote(dates.slice(0, 7)) });
    expect(out.map((o) => o.tag)).not.toContain(MORE);
    expect(out.find((o) => o.tag === FEW)?.text).toContain('Of the 5 days at Elvanse 50mg');
  });

  it('says nothing of the two from fewer than five such days', () => {
    const days = Object.fromEntries(dates.map((d, i) => [d, { ...base, focus: i < 4 ? 5 : null }]));
    const tags = mirrorObservations({ dates, days, kernelDays: {} }).map((o) => o.tag);
    expect(tags).not.toContain(FEW);
    expect(tags).not.toContain(MORE);
  });

  it('treats neither the ratings nor the notes as the true one', () => {
    for (const out of [
      mirrorObservations({ dates, days: withFocus([2]), kernelDays: wrote(dates) }),
      mirrorObservations({ dates, days: withFocus([5]), kernelDays: {} }),
    ]) {
      const note = out.find((o) => o.tag === MORE || o.tag === FEW)!;
      expect(`${note.tag} ${note.text}`).not.toMatch(
        /\b(disagree|truth|wrong|inaccurate|exaggerat|honest|only|re-read)/i,
      );
    }
  });

  it('says nothing at all when there is no prescription recorded', () => {
    expect(mirrorObservations({ dates: [], days: {} })).toEqual([]);
  });
});
