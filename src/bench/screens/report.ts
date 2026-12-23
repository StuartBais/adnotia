// The clinician's sheet and the pages around it, under the medication log's
// "Daily record" row (design/lantern/app/report.md). Loaded when Medication is opened,
// because the report engine is a large part of the app and most people never
// open it.
//
// The sheet is the engine's own HTML, on the phone and on paper: nothing here
// writes a word of it. paper.ts shows it and prints it.

import * as report from '../../app/report';
import { REPORT } from '../../app/report-strings';
import type { AppDomains, LogPage } from '../../app/state';
import { LOG } from '../../app/strings';
import { writtenDays } from '../../app/medication';
import { library } from '../../modules/medication/library';
import { strings as M } from '../../modules/medication/strings';
import { TITLE, type Built } from '../frame';
import { composing, h, icon } from '../ui';
import type { DayKit, LogDeps } from './daykit';
import { aboutPage } from './tool-about';
import { paperOf } from './paper';
import { shell, type ShellProps } from './sheets';
import './report.css';

export { prepSheet } from './prep-sheet';

export type ReportPage = Extract<
  LogPage,
  { kind: 'logSheet' | 'logOverall' | 'logQuestions' | 'logNotes' | 'logPaper' | 'logAbout' }
>;
export type ReportSheet = 'logCover' | 'logQuestion' | 'logMarked';

export interface ReportBook {
  pageKey: (page: ReportPage) => unknown;
  page: (page: ReportPage) => Built;
  sheet: (kind: ReportSheet, props: Omit<ShellProps, 'title'>) => Built;
  /** Puts what prints in place while the sheet's page is open, and takes it away. */
  onPaper: (open: boolean) => void;
}

interface Choice {
  id: string;
  text: string;
  value: string;
}

const STEP: Record<string, number> = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 };

/**
 * Option rows, one of them chosen: a check, and its words at 700. The arrow keys
 * move along them and a press chooses, so that no row is taken on the way past.
 */
function options(
  labelledBy: string,
  choices: readonly Choice[],
  onChoose: (value: string) => void,
): { el: HTMLElement; set: (value: string) => void } {
  const rows = choices.map(({ id, text, value }) =>
    h(
      'button',
      { class: 'opt', type: 'button', role: 'radio', id, onclick: () => onChoose(value) },
      h('span', { 'data-text': text, text }),
      icon('check', 20),
    ),
  );
  const el = h(
    'div',
    { class: 'opts choices', role: 'radiogroup', 'aria-labelledby': labelledBy },
    rows,
  );
  const reach = (at: number): void =>
    rows.forEach((row, index) => row.setAttribute('tabindex', index === at ? '0' : '-1'));
  el.addEventListener('keydown', (event) => {
    const step = STEP[event.key];
    const at = rows.indexOf(event.target as HTMLElement);
    if (step === undefined || at === -1) return;
    event.preventDefault();
    const next = (at + step + rows.length) % rows.length;
    reach(next);
    rows[next]?.focus();
  });
  return {
    el,
    set(value) {
      const at = choices.findIndex((choice) => choice.value === value);
      rows.forEach((row, index) => row.setAttribute('aria-checked', String(index === at)));
      reach(Math.max(0, at));
    },
  };
}

export function reportBook(deps: LogDeps, kit: DayKit): ReportBook {
  const { header, titleOf, pageOf, row } = kit;
  const helper = (text: string) => h('p', { class: 't-meta soft', text });

  // ------------------------------------------------------------ Daily record

  function dailyPage(): Built {
    const state = deps.read();
    const range = report.rangeOf(state, deps.now());
    const when = report.appointmentWords(state, deps.now());
    const empty = range.dates.length === 0;
    // With days logged outside the range, the range is what there is to change.
    const nothing = writtenDays(state).length === 0;
    return pageOf(
      'log-sheet',
      header(LOG.medication),
      titleOf(REPORT.title),
      helper(when === undefined ? REPORT.sub : REPORT.lastAppointment(when)),
      ...(empty
        ? [h('h2', { class: 'none', text: REPORT.emptyTitle }), helper(REPORT.emptyBody)]
        : [
            h('button', {
              class: 'pill white read',
              type: 'button',
              id: 'd-read',
              text: REPORT.read,
              onclick: () => deps.onPush({ kind: 'logPaper' }),
            }),
          ]),
      h(
        'ul',
        { class: 'llist', 'data-list': true },
        nothing
          ? null
          : row('d-cover', REPORT.cover, report.coverWords(state, deps.now()), () =>
              deps.onSheet('logCover', kit.today(), 'd-cover'),
            ),
        empty
          ? null
          : row('d-overall', REPORT.overall, report.overallWords(state), () =>
              deps.onPush({ kind: 'logOverall' }),
            ),
        row('d-questions', REPORT.questions, REPORT.questionsLine, () =>
          deps.onPush({ kind: 'logQuestions' }),
        ),
        report.hasNotes(range)
          ? row('d-notes', REPORT.notes, REPORT.notesLine, () => deps.onPush({ kind: 'logNotes' }))
          : null,
      ),
    );
  }

  // ------------------------------------------------------------ Overall

  function overallPage(): Built {
    const list = options(
      TITLE.id,
      [
        ...REPORT.overallOptions.map(({ v, l }) => ({ id: `o-${v}`, text: l, value: v })),
        { id: 'o-none', text: REPORT.leaveOut, value: '' },
      ],
      (value) => kit.change((state) => report.setOverall(state, value)),
    );
    const show = (): void => list.set(report.overallOf(deps.read()));
    show();
    return {
      ...pageOf(
        'log-overall',
        header(REPORT.title),
        titleOf(REPORT.overall),
        helper(REPORT.overallSub),
        list.el,
      ),
      patch: show,
    };
  }

  // ------------------------------------------------------------ Questions to ask

  function questionsPage(): Built {
    const state = deps.read();
    const when = report.appointmentWords(state, deps.now());
    const asked = report.questionsOf(state);
    const rows = asked.map((question, index) =>
      h(
        'li',
        { class: 'question' },
        h('span', { class: 'qtext', text: question.text }),
        h('button', {
          class: 'qremove',
          type: 'button',
          id: `q-${question.id}`,
          'aria-label': REPORT.removeSpoken(question.text),
          text: REPORT.remove,
          onclick: () => {
            const next = asked[index + 1] ?? asked[index - 1];
            kit.change((now) => report.removeQuestion(now, question.id));
            document
              .getElementById(next === undefined ? 'q-new' : `q-${next.id}`)
              ?.focus({ preventScroll: true });
          },
        }),
      ),
    );
    return pageOf(
      'log-questions',
      header(REPORT.title),
      titleOf(REPORT.questions),
      helper(when === undefined ? REPORT.questionsSub : REPORT.questionsSince(when)),
      ...(rows.length === 0 ? [] : [h('ul', { class: 'qlist', 'data-list': true }, rows)]),
      h(
        'button',
        {
          class: 'addstep',
          type: 'button',
          id: 'q-new',
          onclick: () => deps.onSheet('logQuestion', kit.today(), 'q-new'),
        },
        icon('plus', 24),
        h('span', { text: REPORT.newQuestion }),
      ),
      h('button', {
        class: 'pill quiet pad had',
        type: 'button',
        id: 'q-had',
        text: REPORT.appointment,
        onclick: () => deps.onSheet('logMarked', kit.today(), 'q-had'),
      }),
    );
  }

  function questionSheet(props: ShellProps): Built {
    const field = h('textarea', {
      class: 'c-field grows',
      id: 'ts-field',
      rows: '1',
      'aria-labelledby': 'ts-title',
      'aria-describedby': 'q-line',
      placeholder: REPORT.placeholder,
      autocapitalize: 'sentences',
      enterkeyhint: 'enter',
    }) as HTMLTextAreaElement;
    const add = h('button', {
      class: 'pill present p44',
      type: 'button',
      id: 'q-add',
      text: REPORT.add,
    });
    const grow = (): void => {
      if (field.value.trim() === '') add.setAttribute('aria-disabled', 'true');
      else add.removeAttribute('aria-disabled');
      if (field.offsetParent === null) return;
      field.style.height = 'auto';
      field.style.height = `${field.scrollHeight}px`;
    };
    const save = (): void => {
      if (field.value.trim() === '') return;
      kit.flush();
      deps.write(report.addQuestion(deps.read(), field.value, deps.now()));
      field.value = '';
      deps.onCloseSheet('close');
      deps.announce(LOG.saved);
    };
    field.value = report.questionDraft(deps.read());
    field.addEventListener('input', () => {
      grow();
      kit.later('question', (state) => report.draftQuestion(state, field.value));
    });
    field.addEventListener('focus', grow);
    // Return adds it, as the first build's field does. It is one question, not a page.
    field.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' || composing(event)) return;
      event.preventDefault();
      save();
    });
    add.addEventListener('mousedown', (event) => event.preventDefault());
    add.addEventListener('click', save);
    grow();
    return shell(props, 'question', [
      field,
      h('p', { class: 'c-help', id: 'q-line', text: REPORT.questionsLine }),
      h('div', { class: 'q-row' }, add),
    ]);
  }

  function appointmentSheet(props: ShellProps): Built {
    return shell(props, 'delete', [
      h('p', { class: 'ts-line t-meta', text: REPORT.appointmentLine }),
      h('button', {
        class: 'pill quiet pad',
        type: 'button',
        id: 'q-mark',
        text: REPORT.mark,
        onclick: () => {
          deps.onCloseSheet('close');
          kit.change((state) => report.markAppointment(state, deps.now()));
        },
      }),
    ]);
  }

  function coverSheet(props: ShellProps): Built {
    const held = report.coverOptions(deps.read(), deps.now());
    const list = options(
      'ts-title',
      held.map(({ choice, text }) => ({ id: `d-c-${choice}`, text, value: String(choice) })),
      (value) => {
        const chosen = held.find((option) => String(option.choice) === value);
        if (chosen) deps.write(report.setCover(deps.read(), chosen.choice));
        deps.onCloseSheet('close');
      },
    );
    list.set(String(report.coverOf(deps.read())));
    return shell(props, 'cover', [list.el]);
  }

  // ------------------------------------------------------------ Before you go

  function notesPage(): Built {
    return pageOf(
      'log-notes',
      header(REPORT.title),
      titleOf(REPORT.notes),
      helper(REPORT.notesSub),
      ...report
        .reportOf(deps.read(), deps.now())
        .mirror.flatMap((note) => [h('h2', { class: 'none', text: note.tag }), helper(note.text)]),
    );
  }

  // ------------------------------------------------------------ the sheet

  /** The sheet for the state as it is, made once for each. */
  let made: { from: AppDomains; day: string; report: ReturnType<typeof report.reportOf> };
  function current() {
    const from = deps.read();
    const now = deps.now();
    const day = now.toDateString();
    if (made?.from !== from || made.day !== day) {
      made = { from, day, report: report.reportOf(from, now) };
    }
    return made.report;
  }

  const paper = paperOf(deps, kit);

  function paperPage(): Built {
    const sheet = current();
    // The range can only have emptied since the page was opened.
    if (sheet.empty) return dailyPage();
    return paper.page('log-paper', REPORT.title, REPORT.paper, sheet);
  }

  const onPaper = (open: boolean): void => paper.hold(open ? current() : undefined, REPORT.title);

  return {
    onPaper,
    pageKey(page) {
      const state = deps.read();
      switch (page.kind) {
        case 'logSheet':
          return [
            report.coverWords(state, deps.now()),
            report.rangeOf(state, deps.now()).dates.length,
            writtenDays(state).length,
            report.overallOf(state),
            report.appointmentWords(state, deps.now()),
          ];
        case 'logQuestions':
          return [report.questionsOf(state), report.appointmentWords(state, deps.now())];
        case 'logPaper':
          return deps.now().toDateString();
        default:
          return null;
      }
    },
    page(page) {
      switch (page.kind) {
        case 'logSheet':
          return dailyPage();
        case 'logOverall':
          return overallPage();
        case 'logQuestions':
          return questionsPage();
        case 'logNotes':
          return notesPage();
        case 'logPaper':
          return paperPage();
        case 'logAbout':
          return aboutPage(kit, 'log-about', M.name, LOG.medication, library);
      }
    },
    sheet(kind, given) {
      switch (kind) {
        case 'logCover':
          return coverSheet({ ...given, title: REPORT.cover });
        case 'logQuestion':
          return questionSheet({ ...given, title: REPORT.newQuestion });
        case 'logMarked':
          return appointmentSheet({ ...given, title: REPORT.appointmentAsk });
      }
    },
  };
}
