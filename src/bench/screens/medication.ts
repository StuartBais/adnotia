// The medication log's pages and sheets, behind Medication in Tools and on Today
// (design/lantern/app/medication-sleep.md, sections 3 and 4). Nothing of it is
// anywhere else in the app: no dose, no field and no word of it shows before the
// person says yes, or outside these pages.
//
// The entry and Before medication are built once and moved in place, so an
// answer never takes the page from under a finger, a picker or the keyboard.
// Every answer is saved as it is made. Nothing here says what to do about any of
// it, counts days, or marks one that is missing.

import { longDate } from '../../app/format';
import * as log from '../../app/medication';
import type { AppDomains, MedicationPage } from '../../app/state';
import { LOG, T } from '../../app/strings';
import { formatClockTime, type IsoDate } from '../../kernel/dates';
import {
  BASELINE_STRINGS,
  FOCUS_ANCHORS,
  MOOD_ANCHORS,
  describeBaseline,
} from '../../kernel/shell/baseline';
import { TODAY_STRINGS } from '../../kernel/today';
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
import { h, icon } from '../ui';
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
export type MedicationSheet = 'logTake' | 'logTimes' | 'logMore' | 'logDelete' | ReportSheet;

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

  /** The door: what the log is, how well founded, and one question (3.2). */
  function offPage(): Built {
    const pill = (text: string, look: string, id: string, onclick: () => void) =>
      h('button', { class: `pill ${look}`, type: 'button', id, text, onclick });
    return pageOf(
      'log-off',
      header(T.tools),
      titleOf(M.name),
      h('p', { class: 't-meta soft', text: M.summary }),
      ...tierLines(library.tier, LOG.tierProposed),
      h('h2', { class: 'eligible', text: M.eligibility }),
      h(
        'div',
        { class: 'yesno' },
        pill(LOG.yes, 'white', 'l-yes', () => {
          deps.write(log.turnOn(deps.read()));
          deps.onTitle();
        }),
        pill(LOG.no, 'ash', 'l-no', deps.onBack),
      ),
      h('p', { class: 't-meta soft', text: M.eligibilityNote }),
      h('ul', { class: 'llist', 'data-list': true }, aboutRow()),
    );
  }

  /** The index, once it is on (3.3). */
  function indexPage(): Built {
    const date = today();
    const { parts, words: said } = log.recordRow(deps.read(), date);
    const line = partNodes([...parts, ...said.map((text) => ({ text, typed: true }))]);
    return pageOf(
      'log-index',
      header(T.tools, 'logMore'),
      titleOf(M.name),
      ...tierLines(library.tier, LOG.tierProposed),
      h('h2', { class: 't-label soft sofar', text: LOG.soFarToday }),
      h(
        'ul',
        { class: 'llist', 'data-list': true },
        row('m-logDay', longDate(date), line.length > 0 ? line : LOG.nothingYet, () =>
          deps.onPush({ kind: 'logDay', date: today() }),
        ),
        row('m-logRecords', LOG.records, undefined, () => deps.onPush({ kind: 'logRecords' })),
        row('m-logSheet', LOG.sheet, LOG.sheetLine, () => deps.onPush({ kind: 'logSheet' })),
        row('m-logBefore', LOG.before, describeBaseline(log.baselineOf(deps.read())), () =>
          deps.onPush({ kind: 'logBefore' }),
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
  ): Part {
    const built = chips({ id: `l-${id}`, label: M[id], options }, (value) =>
      answer(date, { [id]: value ?? '' }, M[id]),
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

  function together(title: string, sub: string, ...parts: Part[]): Part {
    return {
      el: h(
        'section',
        { class: 'qgroup named' },
        h('h2', { class: 't-control', text: title }),
        h('p', { class: 't-meta soft', text: sub }),
        ...parts.map((part) => part.el),
      ),
      show: (day) => parts.forEach((part) => part.show(day)),
    };
  }

  /** The log's own night. It is not Sleep's, in either direction (ADR-044). */
  function nightPart(date: IsoDate): Part {
    const hours = hoursPart(date, M.hours, M.hoursHint);
    return together(M.night, LOG.nightSub, dayTime(date, 'bed'), dayTime(date, 'wake'), hours);
  }

  function optionalPart(date: IsoDate, group: log.OptionalGroup): Part {
    switch (group[0]) {
      case 'onset':
      case 'woreOff':
        return dayTime(date, group[0]);
      case 'rebound':
        return reboundPart(date);
      case 'appetite':
        return dayChips(date, 'appetite', APPETITE);
      case 'heart':
        return dayChips(date, 'heart', HEART);
      case 'side':
        return sidePart(date);
      case 'bed':
        return nightPart(date);
      case 'win': {
        const life = together(LIFE.name, LIFE.sub, dayWords(date, 'win'), dayWords(date, 'miss'));
        const notes = together(NOTES.name, NOTES.sub, dayWords(date, 'notes'));
        return {
          el: h('div', { class: 'qgroups' }, life.el, notes.el),
          show(day) {
            life.show(day);
            notes.show(day);
          },
        };
      }
    }
  }

  /** One day, on one page (section 4). */
  function dayPage(date: IsoDate): Built {
    // Which questions stand outside the row, and its number, are as the page
    // opened. Neither moves while the page is in use.
    const sorted = log.sortOptional(log.dayOf(deps.read(), date));
    const daily: Part[] = [
      dayChips(date, 'adherence', ADHERENCE),
      dayScale(date, 'focus'),
      dayScale(date, 'mood'),
    ];
    const out = sorted.out.map((group) => optionalPart(date, group));
    const behind = sorted.behind.map((group) => optionalPart(date, group));

    const taken = {
      words: h('span', {}),
      line: h('small', {}),
    };
    const take = h(
      'button',
      {
        class: 'rowbtn',
        type: 'button',
        id: 'l-take',
        onclick: () => deps.onSheet('logTake', date, 'l-take'),
      },
      h('span', { class: 'rt' }, taken.words, taken.line),
      icon('right', 20),
    );

    let drawn: AppDomains['medication'] | null = null;
    const show = (): void => {
      const state = deps.read();
      drawn = state.medication;
      const day = log.dayOf(state, date);
      const held = log.takenOn(state, date);
      taken.words.textContent = held.words === '' ? M.med : held.words;
      taken.line.textContent = held.words === '' ? T.notSet : (held.carried ?? '');
      taken.line.hidden = taken.line.textContent === '';
      for (const part of [...daily, ...out, ...behind]) part.show(day);
    };
    const built = pageOf(
      'log-day',
      header(LOG.medication),
      titleOf(dated(date, today())),
      h('div', { class: 'lrow row' }, take),
      h(
        'div',
        { class: 'questions', 'data-list': 'questions' },
        ...[...daily, ...out].map((part) => part.el),
      ),
      ...kit.foldRow(
        TODAY_STRINGS.more(sorted.count),
        behind.map((part) => part.el),
        () => show(),
      ),
    );
    const body = built.nodes[1] as HTMLElement;
    watchTyping(body, show);
    show();
    return {
      ...built,
      patch() {
        if (deps.read().medication !== drawn) show();
      },
    };
  }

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
      titleOf(page.kind === 'logAbout' ? LOG.aboutTool : LOG.sheet),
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

  /** What is taken: the name, the amount, its units and the times (3.5). */
  function takeSheet(date: IsoDate, props: ShellProps): Built {
    const name = h('input', {
      class: 'c-field',
      type: 'text',
      id: 'lt-med',
      'aria-labelledby': 'lt-med-l',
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
    const times = h('span', { class: 't-row' });
    const carried = h('p', { class: 'ts-line t-meta' });
    return sheetOf(
      props,
      'take',
      [
        h(
          'div',
          { 'data-list': 'questions' },
          label('lt-med', M.med),
          name,
          label('lt-dose', M.dose),
          dose.el,
          label('lt-unit', M.unit),
          units.el,
        ),
        h(
          'button',
          {
            class: 'opt two',
            type: 'button',
            id: 'lt-times',
            onclick: () => deps.onSheet('logTimes', date, 'l-take'),
          },
          h('span', {}, h('small', { class: 't-label', text: M.times }), times),
          icon('right', 20),
        ),
        carried,
      ],
      () => {
        const held = log.takenOn(deps.read(), date);
        if (!kit.holds('med')) name.value = held.values.med ?? '';
        if (!kit.holds('dose')) dose.set(held.values.dose);
        units.set(held.values.unit);
        const set = (held.values.times ?? []).filter((time) => time !== '');
        times.textContent = set.length === 0 ? T.notSet : set.map(formatClockTime).join(', ');
        carried.textContent = held.carried ?? '';
        carried.hidden = held.carried === undefined;
      },
    );
  }

  /** The times, each opening the phone's own picker; cleared there, one goes. */
  function timesSheet(date: IsoDate, props: ShellProps): Built {
    const read = () => [...(log.takenOn(deps.read(), date).values.times ?? [])];
    const write = (times: string[], key: string) =>
      answer(date, { times: times.filter((time) => time !== '') }, M.times, { key });
    const list = h('div', {
      class: 'chips times',
      role: 'group',
      'aria-labelledby': 'ts-title',
      'data-list': true,
    });
    const pills: ReturnType<typeof timePill>[] = [];

    /** Which time the open "Add another time" picker is setting, once it has set one. */
    let adding: number | undefined;
    const add = h('input', {
      type: 'time',
      id: 'lt-add',
      'aria-label': M.addTime,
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

    return sheetOf(
      props,
      'times',
      [
        list,
        h(
          'label',
          { class: 'addstep over' },
          icon('plus', 24),
          h('span', { text: M.addTime }),
          add,
        ),
      ],
      () => {
        const times = read();
        while (pills.length < times.length) {
          const at = pills.length;
          const pill = timePill(`lt-time-${at}`, M.times, (time) => {
            const next = read();
            next[at] = time;
            // Taken away: the ones after it move up, so its picker lets go first.
            if (time === '') (document.activeElement as HTMLElement | null)?.blur();
            write(next, `${date} times ${at}`);
          });
          pills.push(pill);
          list.append(pill.el);
        }
        while (pills.length > times.length) pills.pop()?.el.remove();
        pills.forEach((pill, at) => pill.set(times[at]));
      },
    );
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
          return log.isOn(state)
            ? [today(), log.recordRow(state, today()), log.baselineOf(state)]
            : false;
        case 'logRecords':
          return [today(), log.writtenDays(state).map((date) => log.recordRow(state, date))];
        case 'logSheet':
        case 'logOverall':
        case 'logQuestions':
        case 'logNotes':
        case 'logPaper':
        case 'logAbout':
          return reportPages()?.pageKey(page) ?? ['waiting', failed];
        default:
          return null;
      }
    },
    page(page) {
      switch (page.kind) {
        case 'medication':
          return log.isOn(deps.read()) ? indexPage() : offPage();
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
          return takeSheet(date, props(M.med));
        case 'logTimes':
          return timesSheet(date, props(M.times));
        case 'logMore':
          return kit.moreSheet(props(M.name), () => change(log.turnOff), 'logDelete');
        case 'logDelete':
          return kit.deleteSheet(props(LOG.deleteData), M.name, log.deleteLog);
      }
    },
  };
}
