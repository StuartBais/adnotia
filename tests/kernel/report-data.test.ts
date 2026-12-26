import { describe, expect, it } from 'vitest';
import {
  buildReport,
  createDocument,
  drawHtml,
  drawText,
  type ReportData,
  type AdnotiaDocument,
  type ChildProfile,
} from '../../src/kernel/index';
import { MODULES } from '../../src/kernel/registry';
import { writeSlice } from '../../src/kernel/store/addresses';

// The report is assembled as data, then drawn (answer 156, BUILD-PLAN step 8).

const now = new Date('2026-09-30T12:00:00');

type Fixture = 'empty' | 'threeDays' | 'thirtyDays';

/** Every module's fixture in one document, with the log's own words filled in. */
function everything(fixture: Fixture): AdnotiaDocument {
  const doc: AdnotiaDocument = createDocument({ now });
  const child: ChildProfile = {
    nickname: 'Sam',
    ageBand: '6-11',
    createdAt: now.toISOString(),
    modules: {},
  };
  doc.family.children['c_1'] = child;
  for (const manifest of MODULES) {
    const slice = manifest.fixtures?.[fixture] as Record<string, unknown> | undefined;
    if (slice === undefined) continue;
    doc.space = manifest.audience === 'adult' ? 'adult' : 'family';
    writeSlice(doc, manifest.id, slice, child);
  }
  doc.space = 'adult';
  if (fixture === 'empty') return doc;
  const log = doc.domains.medication!;
  doc.domains.medication = {
    ...log,
    baseline: { focus: 2, mood: 2, sleep: '6', note: 'Rough & <tired>.' },
    overall: 'mi',
    lastAppointment: '2026-09-03',
    questions: [{ id: 'q', text: 'Is the dip the dose?', added: '2026-09-01' }],
    days: Object.fromEntries(
      Object.entries(log.days ?? {}).map(([date, day], index) => [
        date,
        {
          ...day,
          createdAt: `${date}T21:00:00.000Z`,
          ...(index % 2 === 0 ? { win: `Win ${index}` } : { miss: `Miss ${index}` }),
          ...(index % 5 === 0 ? { notes: `Note <${index}>` } : {}),
        },
      ]),
    ),
  };
  return doc;
}

const CASES = (['empty', 'threeDays', 'thirtyDays'] as const).flatMap((fixture) =>
  (['clinical', 'preparation', 'observations'] as const).flatMap((report) =>
    (['all', 7, 'since'] as const).map((choice) => ({ fixture, report, choice })),
  ),
);

function build({ fixture, report, choice }: (typeof CASES)[number]) {
  const document = everything(fixture);
  if (report === 'observations') document.space = 'family';
  return buildReport({
    document,
    modules: MODULES,
    report,
    choice: choice as never,
    now,
    profileId: 'c_1',
  });
}

describe('the report as data', () => {
  it.each(CASES)('$report, $fixture, $choice: is drawn from plain JSON and nothing else', (one) => {
    const { data, included, html, text } = build(one);
    // Written out and read back, so a function, a date or an undefined that a
    // drawing leaned on would show here as a different sheet.
    const read = JSON.parse(JSON.stringify(data)) as ReportData;
    expect(read).toEqual(data);
    expect(drawHtml(read, included)).toBe(html);
    expect(drawText(read, included)).toBe(text);
  });

  it('covers each report with something in it', () => {
    for (const report of ['clinical', 'preparation', 'observations'] as const) {
      expect(build({ fixture: 'thirtyDays', report, choice: 'all' }).empty).toBe(false);
    }
  });

  it('says what the clinician’s sheet holds, in order', () => {
    const { data } = build({ fixture: 'thirtyDays', report: 'clinical', choice: 'all' });
    if (data.empty) throw new Error('empty');
    expect(data.sections.map((section) => section.id)).toEqual([
      'medication.standing',
      'medication.doses',
      'kernel.timeline',
      'medication.levels',
      'medication.sleep',
      'medication.side',
      'kernel.life',
      'kernel.dayTable',
      'kernel.notes',
    ]);
    expect(data.questions.map((question) => question.text)).toEqual(['Is the dip the dose?']);
  });

  it('will not leave out a section it cannot draw', () => {
    const { data, included } = build({ fixture: 'thirtyDays', report: 'clinical', choice: 'all' });
    expect(() => drawHtml(data, included.slice(1))).toThrow(/medication\.standing/);
  });
});

describe('the observations sheet (ADR-052)', () => {
  const { html, text, mirror } = build({
    fixture: 'thirtyDays',
    report: 'observations',
    choice: 'all',
  });
  const read = (html.replace(/<[^>]+>/g, ' ') + text).replace(/\s+/g, ' ');

  it('prints the range, when it was made, what is in it and nothing else around the entries', () => {
    const lines = text.split('\n');
    expect(lines[2]).toMatch(/^\w+, \w+ \d+, 2026 to \w+, \w+ \d+, 2026$/);
    expect(lines[3]).toBe('Generated Wednesday, September 30, 2026 from a self-kept log.');
    expect(text).toMatch(/\d+ entries across \d+ weeks: /);
    expect(lines.at(-1)).toBe(
      'Nothing here is scored or rated, and the entries are chosen by the parent rather than ' +
        'prompted by the app.',
    );
  });

  it('says nothing back about how many days have an entry, on screen either', () => {
    expect(mirror).toEqual([]);
    expect(
      build({ fixture: 'thirtyDays', report: 'clinical', choice: 'all' }).mirror.length,
    ).toBeGreaterThan(0);
  });

  it.each([
    'days logged',
    '%',
    'have no entry',
    'partial record',
    'About this record',
    'pre-date',
    'patient',
    'daily',
    'Ratings',
    'at the time or shortly after',
    'from at home',
    'Sam',
  ])('no longer says "%s"', (gone) => {
    expect(read).not.toContain(gone);
  });
});
