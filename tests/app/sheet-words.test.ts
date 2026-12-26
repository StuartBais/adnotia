// @vitest-environment jsdom
// Every word and figure on the sheet a prescriber is handed, against copies that are
// kept beside this test. A change to either file is a change to what a clinician
// reads, so it is made on purpose and by a person, never by the way (CLAUDE.md, "When
// to stop and ask the human").

import { describe, expect, it } from 'vitest';
import * as report from '../../src/app/report';
import { migrateApp } from '../../src/app/state';
import type { LogDay } from '../../src/app/medication';
import { addDays } from '../../src/kernel/dates';
import { emptyDomains } from '../../src/kernel/store';
import { thirtyDays } from '../../src/modules/medication/fixtures/index';

const NOW = new Date('2026-11-24T10:05:00');
const LAST = '2026-11-23';

/** The module's thirty days moved to end yesterday, with something in each free field. */
function month(): Record<string, LogDay> {
  const days = thirtyDays['days'] as Record<string, LogDay>;
  const dates = Object.keys(days).sort();
  const by = Math.round((Date.parse(LAST) - Date.parse(dates[dates.length - 1]!)) / 86_400_000);
  return Object.fromEntries(
    dates.map((date, index) => {
      const on = addDays(date, by);
      return [
        on,
        {
          ...days[date],
          createdAt: `${on}T21:00:00.000Z`,
          ...(index % 3 === 0 ? { win: `Sent the form (${index})` } : {}),
          ...(index % 4 === 0 ? { miss: `Lost the keys (${index})` } : {}),
          ...(index % 7 === 0 ? { notes: `Slow start <${index}>` } : {}),
        },
      ];
    }),
  );
}

const sheet = () =>
  report.reportOf(
    migrateApp(
      {
        ...emptyDomains(),
        medication: {
          days: month(),
          overall: 'mi',
          baseline: { focus: 2, mood: 2, sleep: '6', note: 'Foggy' },
          questions: [{ id: 'q', text: 'What about the afternoons?', added: '2026-11-20' }],
          lastAppointment: '2026-10-20',
        },
        bench: { logCover: 'all' },
      },
      NOW,
    ),
    NOW,
  );

/** The page's own words, each piece of text on a line of its own. */
function words(html: string): string {
  const page = document.createElement('div');
  page.innerHTML = html;
  const out: string[] = [];
  const walk = document.createTreeWalker(page, NodeFilter.SHOW_TEXT);
  for (let node = walk.nextNode(); node; node = walk.nextNode()) {
    const text = (node.textContent ?? '').replace(/\s+/g, ' ').trim();
    if (text !== '') out.push(text);
  }
  return `${out.join('\n')}\n`;
}

describe('the sheet for a prescriber', () => {
  it('prints these words and figures, and no others', async () => {
    await expect(words(sheet().html)).toMatchFileSnapshot('../fixtures/sheet/printed.txt');
  });

  it('is copied as these', async () => {
    await expect(`${sheet().text}\n`).toMatchFileSnapshot('../fixtures/sheet/copied.txt');
  });
});
