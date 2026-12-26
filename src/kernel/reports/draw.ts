// Drawing a report from its data.
//
// The engine assembles; this draws. It is handed plain JSON and the sections'
// own drawings, and no document, so nothing can reach the sheet that is not in
// the data. The HTML is the one drawing of the sheet (answer 156): whatever the
// phone app is built with, a clinician is handed this. The text export says the
// same in plain text.

import type { ReportSection } from '../registry/types';
import type { Question } from '../store/document';
import { aboutHtml, aboutText, questionsHtml, questionsText } from './footer';
import { headerHtml, headerText, type HeaderParts } from './header';
import { escapeHtml } from './html';

export interface SectionData {
  id: string;
  title: string;
  /** Whatever the section's own `data` returned. Plain JSON. */
  data: unknown;
}

export type ReportData =
  | { report: string; empty: true; title: string; body: string }
  | {
      report: string;
      empty: false;
      header: HeaderParts;
      sections: SectionData[];
      about: string[];
      questions: readonly Question[];
    };

function drawn(
  data: readonly SectionData[],
  sections: readonly ReportSection[],
  draw: (section: ReportSection, data: unknown) => string,
): string[] {
  return data.map((entry) => {
    const section = sections.find((one) => one.id === entry.id);
    if (section === undefined) throw new Error(`Nothing draws the section "${entry.id}".`);
    return draw(section, entry.data);
  });
}

export function drawHtml(data: ReportData, sections: readonly ReportSection[]): string {
  if (data.empty) {
    return `<h2>${escapeHtml(data.title)}</h2><p class="meta">${escapeHtml(data.body)}</p>`;
  }
  return (
    headerHtml(data.header) +
    drawn(data.sections, sections, (section, own) => section.render(own)).join('') +
    (data.about.length === 0 ? '' : aboutHtml(data.about)) +
    questionsHtml(data.questions)
  );
}

export function drawText(data: ReportData, sections: readonly ReportSection[]): string {
  if (data.empty) {
    return [data.title, '='.repeat(data.title.length), data.body].join('\n');
  }
  return [
    ...headerText(data.header),
    ...drawn(data.sections, sections, (section, own) => section.renderText(own)).flatMap((one) => [
      '',
      one,
    ]),
    ...(data.about.length === 0 ? [] : aboutText(data.about)),
    ...questionsText(data.questions),
  ].join('\n');
}
