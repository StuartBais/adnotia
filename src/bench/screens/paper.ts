// A sheet to take to an appointment, shown as it prints. The document is the report
// engine's, unchanged, and nothing here writes a word of it. What prints is a copy
// of it that stands outside the app, there only while the sheet's page is open, so
// nothing else can be printed.

import { REPORT } from '../../app/report-strings';
import { writeToClipboard } from '../../kernel/reports/clipboard';
import type { Report } from '../../kernel/reports/engine';
import print from '../../styles/print.css?inline';
import { TITLE, type Built } from '../frame';
import { h, spoken } from '../ui';
import type { DayKit, LogDeps } from './daykit';

/** `copied` is said once its text is on the clipboard: where to put it depends on who has it. */
export function paperOf(deps: LogDeps, kit: DayKit, copied: string = REPORT.copied) {
  function page(
    key: string,
    back: string,
    name: string,
    sheet: Report,
    /** A title that is seen, and what is chosen about the sheet under it. */
    top?: { title: string; choice: HTMLElement },
    /** A line over the sheet and outside it, for somebody reading it on a phone. */
    over?: string,
  ): Built {
    const said = h('p', { class: 't-meta soft copied', hidden: true });
    const say = (text: string): void => {
      said.textContent = text;
      said.hidden = false;
      deps.announce(text);
    };
    const paper = h('article', { class: 'paper sheet', 'aria-label': name });
    paper.innerHTML = sheet.html;
    return kit.pageOf(
      key,
      kit.header(back),
      top ? kit.titleOf(top.title) : h('h1', { ...TITLE }, spoken(name)),
      ...(top ? [top.choice] : []),
      h(
        'div',
        { class: 'sheetbar' },
        h('button', {
          class: 'pill white',
          type: 'button',
          id: 's-print',
          text: REPORT.print,
          onclick: () => globalThis.print(),
        }),
        h('button', {
          class: 'textbtn',
          type: 'button',
          id: 's-copy',
          text: REPORT.copy,
          onclick: () =>
            void writeToClipboard(sheet.text).then(
              () => say(copied),
              () => say(REPORT.copyFailed),
            ),
        }),
        said,
      ),
      ...(over === undefined ? [] : [h('p', { class: 't-meta soft slides', text: over })]),
      paper,
    );
  }

  let printed: { el: HTMLElement; html: string; title: string } | undefined;

  /** Puts what prints in place, or takes it away. `title` is what a saved PDF is called. */
  function hold(sheet: Report | undefined, title: string): void {
    const html = sheet?.html ?? '';
    if (printed?.html === html) return;
    if (printed) {
      printed.el.remove();
      document.title = printed.title;
      printed = undefined;
    }
    if (sheet === undefined || sheet.empty) return;
    const el = h('div', { class: 'print-sheet sheet' });
    el.innerHTML = html;
    // After every other rule on the page, so that the paper's sizes are the last said.
    el.prepend(h('style', { text: print }));
    // Two of the same id on one page, and the mark would be cut to the wrong one.
    for (const node of el.querySelectorAll('[id]')) node.id += '-print';
    for (const node of el.querySelectorAll('[clip-path]')) {
      const path = node.getAttribute('clip-path') ?? '';
      node.setAttribute('clip-path', path.replace(')', '-print)'));
    }
    printed = { el, html, title: document.title };
    document.title = title;
    document.body.append(el);
  }

  return { page, hold };
}
