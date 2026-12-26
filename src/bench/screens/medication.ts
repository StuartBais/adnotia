// The medication log's pages and sheets, behind Medication in Tools and on Today
// (design/lantern/app/medication-sleep.md, sections 3 and 4). Nothing of it is
// anywhere else in the app: no dose, no field and no word of it shows before the
// person says yes, or outside these pages.
//
// It opens on today's questions (ADR-059), with what is looked at less often under
// them. The entry and Before medication are built once and moved in place, so an
// answer never takes the page from under a finger, a picker or the keyboard.
// Every answer is saved as it is made. Nothing here says what to do about any of
// it, counts days, or marks one that is missing.

import { longDate } from '../../app/format';
import * as log from '../../app/medication';
import type { AppDomains, MedicationPage } from '../../app/state';
import { LOG } from '../../app/log-words';
import type { IsoDate } from '../../kernel/dates';
import {
  BASELINE_STRINGS,
  FOCUS_ANCHORS,
  MOOD_ANCHORS,
  describeBaseline,
  hasBaseline,
} from '../../kernel/shell/baseline';
import { KERNEL_TODAY } from '../../kernel/today/kernelFields';
import { library } from '../../modules/medication/library';
import {
  ADHERENCE,
  ANCHORS,
  APPETITE,
  HEART,
  REBOUND,
  SEVERITY,
  SIDE,
  UNITS,
  strings as M,
} from '../../modules/medication/strings';
import {
  chips,
  chipsMany,
  followUps,
  label,
  numberField,
  openPicker,
  scale,
  timePill,
  unitSwitch,
  valueRow,
  wordsField,
} from '../controls';
import type { Built } from '../frame';
import { h, icon, spoken } from '../ui';
import { NOT_LOADED } from '../words';
import {
  dated,
  partNodes,
  tierLines,
  type DayKit,
  type LogDeps,
  type Part as DayPart,
} from './daykit';
import { loadReport, loadedReport } from './report-load';
import type { ReportBook, ReportPage, ReportSheet } from './report';
import { shell, type ShellProps } from './sheets';

/** The sheets the log raises. */
export type MedicationSheet = 'logTake' | 'logMore' | 'logDelete' | ReportSheet;

const REPORT_SHEETS: readonly string[] = ['logCover', 'logQuestion', 'logMarked'];
const isReportSheet = (kind: MedicationSheet): kind is ReportSheet => REPORT_SHEETS.includes(kind);

type Part = DayPart<log.LogDay>;

export interface MedicationBook {
  pageKey: (page: MedicationPage) => unknown;
  page: (page: MedicationPage) => Built;
  sheet: (
    kind: MedicationSheet,
    date: IsoDate,
    props: Omit<ShellProps, 'title' | 'onClose'>,
  ) => Built;
  /** Said at each draw: the page the person is on, when it is one of these. */
  onPage: (page: MedicationPage | undefined) => void;
}

const LIFE = KERNEL_TODAY[0]!;
const NOTES = KERNEL_TODAY[1]!;
const words = (id: string): string =>
  [...LIFE.fields, ...NOTES.fields].find((field) => field.id === id)?.label ?? '';

export function medicationBook(deps: LogDeps, kit: DayKit): MedicationBook {
  const { today, header, titleOf, pageOf, row, change, later, watchTyping } = kit;
  const { answer, typed, timePart, hoursPart } = kit.questions<log.LogDay>(log);

  // ------------------------------------------------------------ pages

  const aboutRow = (): HTMLElement =>
    kit.aboutRow('m-logAbout', () => deps.onPush({ kind: 'logAbout' }));

  const helper = (text: string): HTMLElement => h('p', { class: 't-meta soft', text });

  /** The door: what the log is for, one question, and how well founded it is (3.2). */
  function offPage(): Built {
    const pill = (text: string, look: string, id: string, onclick: () => void) =>
      h('button', { class: `pill ${look}`, type: 'button', id, text, onclick });
    return pageOf(
      'log-off',
      header(deps.from()),
      titleOf(LOG.medication),
      helper(LOG.what),
      h('h2', { class: 'eligible', text: M.eligibility }),
      h(
        'div',
        { class: 'yesno' },
        pill(LOG.yes, 'white', 'l-yes', () => {
          deps.write(log.turnOn(deps.read()));
          deps.onTitle();
          // The one thing every day after this starts from, asked first.
          if (log.takenOn(deps.read(), today()).words === '') {
            deps.onSheet('logTake', today(), 'l-take');
          }
        }),
        pill(LOG.no, 'ash', 'l-no', deps.onBack),
      ),
      helper(M.eligibilityNote),
      ...tierLines(library.tier, LOG.tierProposed),
      h('ul', { class: 'llist', 'data-list': true }, aboutRow()),
    );
  }

  /** Once it is on: today's questions, and under them the record they make (3.3). */
  function todayPage(): Built {
    const date = today();
    const before = log.baselineOf(deps.read());
    return entryPage(
      date,
      'log-index',
      header(deps.from(), 'logMore'),
      titleOf(LOG.medication),
      helper(LOG.dayLine(longDate(date))),
      h('h2', { class: 't-control part', id: 'g-record', text: LOG.record }),
      h(
        'ul',
        { class: 'llist', 'data-list': true, 'aria-labelledby': 'g-record' },
        row('m-logSheet', LOG.sheet, LOG.sheetLine, () => deps.onPush({ kind: 'logSheet' })),
        row('m-logRecords', LOG.records, LOG.recordsLine, () =>
          deps.onPush({ kind: 'logRecords' }),
        ),
        row(
          'm-logBefore',
          LOG.before,
          hasBaseline(before) ? describeBaseline(before) : LOG.beforeLine,
          () => deps.onPush({ kind: 'logBefore' }),
        ),
        aboutRow(),
      ),
    );
  }

  // ------------------------------------------------------------ the entry

  const dayTime = (date: IsoDate, id: 'onset' | 'woreOff' | 'reboundTime' | 'bed' | 'wake'): Part =>
    timePart(
      date,
      id,
      M[id],
      (day) => day[id],
      (_day, time) => ({ [id]: time }),
    );

  function dayWords(date: IsoDate, id: 'win' | 'miss' | 'notes'): Part {
    const field = wordsField({ id: `l-${id}`, label: words(id) }, (text) =>
      typed(date, id, () => ({ [id]: text })),
    );
    return { el: field.el, show: (day) => field.set(day[id]) };
  }

  function dayChips(
    date: IsoDate,
    id: 'adherence' | 'appetite' | 'heart',
    options: readonly { v: string; l: string }[],
    asked: string = M[id],
  ): Part {
    const built = chips({ id: `l-${id}`, label: asked, options }, (value) =>
      answer(date, { [id]: value ?? '' }, asked),
    );
    return { el: built.el, show: (day) => built.set(day[id]) };
  }

  function dayScale(date: IsoDate, id: 'focus' | 'mood'): Part {
    const built = scale({ id: `l-${id}`, label: M[id], anchors: ANCHORS[id] }, (value) =>
      answer(date, { [id]: value }, M[id]),
    );
    return { el: built.el, show: (day) => built.set(day[id]) };
  }

  function reboundPart(date: IsoDate): Part {
    const follows = (value: string | undefined) => value === 'mild' || value === 'rough';
    const when = dayTime(date, 'reboundTime');
    const more = followUps(when.el);
    const built = chips({ id: 'l-rebound', label: M.rebound, options: REBOUND }, (value) => {
      const day = log.dayOf(deps.read(), date);
      const appears = follows(value) && !follows(day.rebound) && !day.reboundTime;
      answer(date, { rebound: value ?? '' }, M.rebound, {
        also: appears ? LOG.followUp(M.reboundTime) : undefined,
      });
    });
    return {
      el: h('div', { class: 'qgroup' }, built.el, more),
      show(day) {
        built.set(day.rebound);
        more.hidden = !follows(day.rebound);
        when.show(day);
      },
    };
  }

  /** What is asked about one effect, once it is ticked. Un-ticked, what it holds is kept. */
  function effectPart(date: IsoDate, effect: { v: string; l: string }): Part {
    const id = `detail.${effect.v}`;
    const named = (what: string) => `${effect.l}: ${what}`;
    const severity = chips(
      { id: `l-${id}.sev`, label: named(M.severity), options: SEVERITY },
      (sev) =>
        answer(
          date,
          log.withDetail(log.dayOf(deps.read(), date), effect.v, { sev }),
          named(M.severity),
        ),
    );
    const time = timePart(
      date,
      `${id}.time`,
      named(M.detailTime),
      (day) => day.detail?.[effect.v]?.time,
      (day, at) => log.withDetail(day, effect.v, { time: at }),
    );
    const note = wordsField({ id: `l-${id}.note`, label: named(M.detailNote) }, (text) =>
      typed(date, `${id}.note`, (day) => log.withDetail(day, effect.v, { note: text })),
    );
    const el = followUps(severity.el, time.el, note.el);
    return {
      el,
      show(day) {
        el.hidden = !(day.side ?? []).includes(effect.v);
        severity.set(day.detail?.[effect.v]?.sev);
        time.show(day);
        note.set(day.detail?.[effect.v]?.note);
      },
    };
  }

  function sidePart(date: IsoDate): Part {
    const effects = SIDE.map((effect) => effectPart(date, effect));
    const built = chipsMany({ id: 'l-side', label: M.side, options: SIDE }, (value, on) => {
      const side = log.dayOf(deps.read(), date).side ?? [];
      const next = on ? [...side, value] : side.filter((held) => held !== value);
      const name = SIDE.find((effect) => effect.v === value)?.l ?? value;
      answer(date, { side: next }, M.side, { also: on ? `${name}: ${M.severity}.` : undefined });
    });
    return {
      el: h('div', { class: 'qgroup' }, built.el, ...effects.map((effect) => effect.el)),
      show(day) {
        built.set(day.side ?? []);
        for (const effect of effects) effect.show(day);
      },
    };
  }

  /** Questions asked together, under a line about them where they need one. */
  function together(sub: string | undefined, ...parts: Part[]): Part {
    return {
      el: h(
        'div',
        { class: 'qgroup' },
        sub === undefined ? null : helper(sub),
        ...parts.map((part) => part.el),
      ),
      show: (day) => parts.forEach((part) => part.show(day)),
    };
  }

  /** What is behind one of the four rows (ADR-059). */
  function groupPart(date: IsoDate, group: log.GroupId): Part {
    switch (group) {
      case 'worked':
        return together(
          undefined,
          dayTime(date, 'onset'),
          dayTime(date, 'woreOff'),
          reboundPart(date),
        );
      case 'effects':
        return together(
          undefined,
          dayChips(date, 'appetite', APPETITE),
          dayChips(date, 'heart', HEART),
          sidePart(date),
        );
      // The log's own night. It is not Sleep's, in either direction (ADR-044).
      case 'night':
        return together(
          LOG.nightSub,
          dayTime(date, 'bed'),
          dayTime(date, 'wake'),
          hoursPart(date, M.hours, M.hoursHint),
        );
      case 'life':
        return together(
          LIFE.sub,
          dayWords(date, 'win'),
          dayWords(date, 'miss'),
          dayWords(date, 'notes'),
        );
    }
  }

  /**
   * A day's questions, on today's page and on a day's own (section 4): what was
   * taken, how the day went, and four rows that open where they stand.
   */
  function entryPage(
    date: IsoDate,
    key: string,
    head: HTMLElement,
    title: HTMLElement,
    line: HTMLElement,
    ...after: Node[]
  ): Built {
    const isToday = date === today();
    const took = dayChips(date, 'adherence', ADHERENCE, LOG.took);
    const went = [dayScale(date, 'focus'), dayScale(date, 'mood')];
    // Which rows are open is as the page opened: the ones with something in them.
    const held = log.dayOf(deps.read(), date);
    const groups = log.GROUPS.map((group) => ({ group, part: groupPart(date, group.id) }));

    const taken = {
      words: h('span', {}),
      line: h('small', {}),
      pause: spoken(','),
      go: h('span', { class: 'go' }),
    };
    const take = h(
      'button',
      {
        class: 'takerow',
        type: 'button',
        id: 'l-take',
        onclick: () => deps.onSheet('logTake', date, 'l-take'),
      },
      h('span', { class: 'rt' }, taken.words, taken.pause, ' ', taken.line),
      spoken(','),
      ' ',
      taken.go,
    );

    let drawn: AppDomains['medication'] | null = null;
    const show = (): void => {
      const state = deps.read();
      drawn = state.medication;
      const day = log.dayOf(state, date);
      const { words: named, carried } = log.takenOn(state, date);
      taken.words.textContent = named === '' ? LOG.takeTitle : named;
      taken.line.textContent = named === '' ? LOG.takeLine : (carried ?? '');
      taken.line.hidden = taken.pause.hidden = taken.line.textContent === '';
      taken.go.textContent = named === '' ? LOG.add : LOG.change;
      for (const part of [took, ...went, ...groups.map((one) => one.part)]) part.show(day);
    };
    const built = pageOf(
      key,
      head,
      title,
      line,
      take,
      h(
        'div',
        { class: 'questions', 'data-list': 'questions' },
        took.el,
        h('h2', { class: 't-control part', text: isToday ? LOG.howToday : LOG.howDay }),
        isToday ? helper(LOG.howLater) : null,
        ...went.map((part) => part.el),
      ),
      h('h2', { class: 't-control part', id: 'g-else', text: LOG.anythingElse }),
      h(
        'div',
        { class: 'folds', 'data-list': 'questions', role: 'group', 'aria-labelledby': 'g-else' },
        ...groups.flatMap(({ group, part }) =>
          kit.fold({
            id: group.id,
            ...LOG.groups[group.id],
            parts: [part.el],
            open: log.anyIn(held, group),
            onTurn: show,
          }),
        ),
      ),
      ...after,
    );
    watchTyping(built.nodes[1] as HTMLElement, show);
    show();
    return {
      ...built,
      patch() {
        if (deps.read().medication !== drawn) show();
      },
    };
  }

  const dayPage = (date: IsoDate): Built =>
    entryPage(
      date,
      'log-day',
      header(deps.from()),
      titleOf(dated(date, today())),
      helper(LOG.asYouGo),
    );

  // ------------------------------------------------------------ records

  function recordsPage(): Built {
    const state = deps.read();
    return kit.recordsPage({
      key: 'log-records',
      back: LOG.medication,
      dates: log.writtenDays(state),
      lines: (date) => {
        const { parts, words: said } = log.recordRow(state, date);
        return [partNodes(parts), partNodes(said.map((text) => ({ text, typed: true })))];
      },
      title: LOG.records,
      add: LOG.addDay,
      empty: LOG.noRecordsLine,
      onOpen: (date) => deps.onPush({ kind: 'logDay', date }),
    });
  }

  // ------------------------------------------------------------ the pages in their own file

  let reports: ReportBook | undefined;
  let failed = false;

  /** The sheet's pages and the evidence, or undefined while their code is on its way. */
  function reportPages(): ReportBook | undefined {
    const area = loadedReport();
    if (!reports && area) {
      reports = area.reportBook(deps, kit);
    }
    return reports;
  }

  function bringReport(): void {
    if (loadedReport()) return;
    void loadReport().then(
      () => {
        failed = false;
        deps.refresh();
      },
      () => {
        failed = true;
        deps.refresh();
      },
    );
  }

  function waitingPage(page: ReportPage): Built {
    return pageOf(
      'log-sheet',
      header(LOG.medication),
      titleOf(page.kind === 'logAbout' ? LOG.medication : LOG.sheet),
      ...(failed ? [h('p', { class: 't-meta soft', text: NOT_LOADED })] : []),
    );
  }

  const reportPage = (page: ReportPage): Built => reportPages()?.page(page) ?? waitingPage(page);

  // ------------------------------------------------------------ before medication

  function beforePage(): Built {
    const B = BASELINE_STRINGS;
    const rate = (id: 'focus' | 'mood', anchors: readonly string[]) =>
      scale({ id: `l-b-${id}`, label: B[id], anchors, ends: true }, (value) =>
        change((state) => log.answerBaseline(state, { [id]: value }, B[id])),
      );
    const focus = rate('focus', FOCUS_ANCHORS);
    const mood = rate('mood', MOOD_ANCHORS);
    const sleep = numberField({ id: 'l-b-sleep', class: 'vnum' }, (text) =>
      later('b-sleep', (state) => log.setBaseline(state, { sleep: text })),
    );
    const note = wordsField(
      { id: 'l-b-note', label: B.note, placeholder: B.notePlaceholder },
      (text) => later('b-note', (state) => log.setBaseline(state, { note: text })),
    );
    let drawn: AppDomains['medication'] | null = null;
    const show = (): void => {
      drawn = deps.read().medication;
      const held = log.baselineOf(deps.read());
      focus.set(held.focus);
      mood.set(held.mood);
      sleep.set(held.sleep);
      note.set(held.note);
    };
    const built = pageOf(
      'log-before',
      header(LOG.medication),
      titleOf(B.title),
      h('p', { class: 't-meta soft', text: B.sub }),
      h(
        'div',
        { class: 'questions', 'data-list': 'questions' },
        focus.el,
        mood.el,
        valueRow('l-b-sleep', B.sleep, sleep.el),
        note.el,
      ),
      h('p', { class: 't-meta soft', text: B.caveat }),
      h('button', {
        class: 'textbtn',
        type: 'button',
        id: 'l-clear',
        text: LOG.clearThis,
        onclick: () => change(log.clearBaseline),
      }),
    );
    watchTyping(built.nodes[1] as HTMLElement, show);
    show();
    return {
      ...built,
      patch() {
        if (deps.read().medication !== drawn) show();
      },
    };
  }

  // ------------------------------------------------------------ the sheets

  /** A sheet whose fields show the state as it is, moved in place. */
  function sheetOf(props: ShellProps, kind: string, body: Node[], show: () => void): Built {
    const built = shell(props, kind, [h('div', { class: 'ts-scroll' }, ...body)]);
    show();
    return {
      ...built,
      patch(live) {
        built.patch?.(live);
        show();
      },
    };
  }

  /** What is taken: the name, the amount and the times, all on one sheet (3.5). */
  function takeSheet(date: IsoDate, props: ShellProps): Built {
    const name = h('input', {
      class: 'c-field',
      type: 'text',
      id: 'lt-med',
      'aria-labelledby': 'lt-med-l',
      placeholder: LOG.takeHint,
      autocomplete: 'off',
      autocapitalize: 'words',
      enterkeyhint: 'done',
      oninput: () => typed(date, 'med', () => ({ med: name.value })),
      onkeydown: (event: KeyboardEvent) => {
        if (event.key === 'Enter' && !event.isComposing) name.blur();
      },
    }) as HTMLInputElement;
    const dose = numberField({ id: 'lt-dose', class: 'c-field', labelledBy: 'lt-dose-l' }, (text) =>
      typed(date, 'dose', () => ({ dose: text })),
    );
    const units = unitSwitch({ id: 'lt-unit', label: M.unit, options: UNITS }, (unit) =>
      answer(date, { unit: unit ?? '' }, M.unit),
    );
    units.el.removeAttribute('aria-labelledby');
    units.el.setAttribute('aria-label', M.unit);
    const times = timesPart(date);
    const line = h('p', { class: 'ts-line t-meta' });
    return sheetOf(
      props,
      'take',
      [
        h(
          'div',
          { 'data-list': 'questions' },
          label('lt-med', LOG.takeName),
          name,
          label('lt-dose', M.dose),
          h('div', { class: 'amount' }, dose.el, units.el),
          label('lt-times', LOG.takeTimes),
          times.el,
        ),
        line,
        h('button', {
          class: 'pill present p44',
          type: 'button',
          id: 'lt-done',
          text: LOG.done,
          onclick: () => deps.onCloseSheet('close'),
        }),
      ],
      () => {
        const held = log.takenOn(deps.read(), date);
        if (!kit.holds('med')) name.value = held.values.med ?? '';
        if (!kit.holds('dose')) dose.set(held.values.dose);
        units.set(held.values.unit);
        times.show();
        line.textContent = held.carried ?? LOG.takeOnce;
      },
    );
  }

  /** The times, each opening the phone's own picker; cleared there, one goes. */
  function timesPart(date: IsoDate): { el: HTMLElement; show: () => void } {
    const read = () => [...(log.takenOn(deps.read(), date).values.times ?? [])];
    const write = (times: string[], key: string) =>
      answer(date, { times: times.filter((time) => time !== '') }, LOG.takeTimes, { key });
    const pills: ReturnType<typeof timePill>[] = [];

    /** Which time the open "Add a time" picker is setting, once it has set one. */
    let adding: number | undefined;
    const add = h('input', {
      type: 'time',
      id: 'lt-add',
      'aria-label': LOG.addTime,
      onclick: openPicker,
      onchange: () => {
        const times = read();
        if (add.value === '') return;
        adding ??= times.length;
        times[adding] = add.value;
        write(times, `${date} times ${adding}`);
      },
      onblur: () => {
        adding = undefined;
        add.value = '';
      },
    }) as HTMLInputElement;
    const adder = h(
      'span',
      { class: 'vpill unset' },
      h('span', { 'aria-hidden': 'true' }, icon('plus', 16), LOG.addTime),
      add,
    );
    const el = h('div', { class: 'chips', role: 'group', 'aria-labelledby': 'lt-times-l' }, adder);

    return {
      el,
      show() {
        const times = read();
        while (pills.length < times.length) {
          const at = pills.length;
          const pill = timePill(`lt-time-${at}`, LOG.takeTimes, (time) => {
            const next = read();
            next[at] = time;
            // Taken away: the ones after it move up, so its picker lets go first.
            if (time === '') (document.activeElement as HTMLElement | null)?.blur();
            write(next, `${date} times ${at}`);
          });
          pills.push(pill);
          adder.before(pill.el);
        }
        while (pills.length > times.length) pills.pop()?.el.remove();
        pills.forEach((pill, at) => pill.set(times[at]));
      },
    };
  }

  let on: MedicationPage | undefined;

  return {
    onPage(page) {
      // Asked for as a page is arrived at, so that one that failed is not asked
      // for again at every draw.
      const arrived = page?.kind !== on?.kind;
      on = page;
      if (arrived && page) bringReport();
      reportPages()?.onPaper(page?.kind === 'logPaper');
    },
    pageKey(page) {
      const state = deps.read();
      switch (page.kind) {
        case 'medication':
          return log.isOn(state) ? [today(), log.baselineOf(state)] : false;
        case 'logRecords':
          return [today(), log.writtenDays(state).map((date) => log.recordRow(state, date))];
        case 'logSheet':
        case 'logOverall':
        case 'logQuestions':
        case 'logNotes':
        case 'logPaper':
        case 'logAbout':
          return reportPages() ? reportPages()!.pageKey(page) : ['waiting', failed];
        default:
          return null;
      }
    },
    page(page) {
      switch (page.kind) {
        case 'medication':
          return log.isOn(deps.read()) ? todayPage() : offPage();
        case 'logDay':
          return dayPage(page.date);
        case 'logRecords':
          return recordsPage();
        case 'logSheet':
        case 'logOverall':
        case 'logQuestions':
        case 'logNotes':
        case 'logPaper':
        case 'logAbout':
          return reportPage(page);
        case 'logBefore':
          return beforePage();
      }
    },
    sheet(kind, date, given) {
      if (isReportSheet(kind)) {
        const props = { ...given, onClose: deps.onCloseSheet };
        return reportPages()?.sheet(kind, props) ?? { nodes: [] };
      }
      const props = (title: string): ShellProps => ({
        ...given,
        title,
        onClose: deps.onCloseSheet,
      });
      switch (kind) {
        case 'logTake':
          return takeSheet(date, props(LOG.takeTitle));
        case 'logMore':
          return kit.moreSheet(props(LOG.medication), () => change(log.turnOff), 'logDelete');
        case 'logDelete':
          return kit.deleteSheet(props(LOG.deleteData), LOG.medication, log.deleteLog);
      }
    },
  };
}
