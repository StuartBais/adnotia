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
import { nightName, type Said } from '../../app/daylog';
import * as log from '../../app/medication';
import type { AppDomains, MedicationPage } from '../../app/state';
import { LOG } from '../../app/log-words';
import { formatClockTime, previousDay, type IsoDate } from '../../kernel/dates';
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
  opensUnder,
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
const A = LOG.answers;

/** An answer in its option's own words, or the one it takes away. */
const saidOf = (
  options: readonly { v: string; l: string }[],
  value: string | undefined,
  was: string | undefined,
  words: (label: string, value: string) => string = (named) => named,
): Said => {
  const of = (v: string | undefined) =>
    words(options.find((option) => option.v === v)?.l ?? '', v ?? '');
  return value === undefined ? { gone: of(was) } : of(value);
};

/** The same for a rating, with what it is on the scale in words. */
const saidRating = (
  what: string,
  anchors: readonly string[],
  value: number | null,
  was: number | null | undefined,
): Said => {
  const of = (n: number) => A.rated(what, n, anchors[n] ?? '');
  return value === null ? { gone: of(was ?? 1) } : of(value);
};

const words = (id: string): string =>
  [...LIFE.fields, ...NOTES.fields].find((field) => field.id === id)?.label ?? '';

export function medicationBook(deps: LogDeps, kit: DayKit): MedicationBook {
  const { today, header, titleOf, pageOf, row, dayLine, bringUp, change, later, watchTyping } = kit;
  const { answer, typed, atStop, timePart, hoursPart } = kit.questions<log.LogDay>(log);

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
      dayLine(LOG.dayLine(longDate(date)), 'l-yesterday', LOG.yesterday, () =>
        deps.onPush({ kind: 'logDay', date: previousDay(today()) }),
      ),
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
      A[id],
    );

  function dayWords(date: IsoDate, id: 'win' | 'miss' | 'notes'): Part {
    const field = wordsField({ id: `l-${id}`, label: words(id) }, (text) =>
      typed(date, id, () => ({ [id]: text })),
    );
    return { el: field.el, show: (day) => field.set(day[id]) };
  }

  function dayChips(
    date: IsoDate,
    id: 'appetite' | 'heart',
    options: readonly { v: string; l: string }[],
    said?: (label: string, value: string) => string,
  ): Part {
    const built = chips({ id: `l-${id}`, label: M[id], options }, (value) =>
      answer(
        date,
        { [id]: value ?? '' },
        saidOf(options, value, log.dayOf(deps.read(), date)[id], said),
      ),
    );
    return { el: built.el, show: (day) => built.set(day[id]) };
  }

  /**
   * Whether it was taken. "Took it late" asks when, of each time there is, and that is
   * written on this day alone. "Missed a dose" is not there where a day has only one.
   */
  function tookPart(date: IsoDate): Part {
    const more = followUps();
    const built = chips({ id: 'l-adherence', label: LOG.took, options: ADHERENCE }, (value) => {
      const state = deps.read();
      const was = log.dayOf(state, date).adherence;
      answer(date, log.tookIt(state, date, value ?? ''), saidOf(ADHERENCE, value, was), {
        also: value === 'late' ? LOG.tookWhenAsked : undefined,
      });
      if (value === 'late') bringUp(built.part('late'), more);
    });
    const place = opensUnder(built.el, [{ chip: () => built.part('late'), more }]);
    const missed = built.part('partial');
    // One that was here when the page opened stays, so that it can be chosen again.
    const held = log.dayOf(deps.read(), date).adherence === 'partial';

    const rows: { usual: string; pill: ReturnType<typeof timePill>; el: HTMLElement }[] = [];
    const asks = (doses: readonly log.LateDose[]): void => {
      const one = doses.length === 1;
      const same =
        rows.length === doses.length && rows.every((it, at) => it.usual === doses[at]?.usual);
      if (!same) {
        rows.splice(0);
        doses.forEach(({ usual }, which) => {
          const name = one ? LOG.tookWhen : LOG.insteadOf(formatClockTime(usual));
          const pill = timePill(`l-late-${which}`, name, (time) => {
            const stop = { was: log.lateDoses(deps.read(), date)[which]?.at, time };
            const what = () => log.tookAt(deps.read(), date, which, time);
            atStop(date, `${date} late ${which} ${run()}`, stop, what, A.late);
          });
          const run = kit.runOf(pill.el);
          rows.push({ usual, pill, el: valueRow(`l-late-${which}`, name, pill.el) });
        });
        more.replaceChildren(
          ...(one ? [] : [h('p', { class: 'qlabel t-label', text: LOG.tookWhen })]),
          ...rows.map((it) => it.el),
        );
      }
      rows.forEach(({ pill }, at) => pill.set(doses[at]?.at));
    };
    return {
      el: built.el,
      show(day) {
        const state = deps.read();
        if (missed) missed.hidden = !held && !log.mayMissOne(state, date);
        built.set(day.adherence);
        asks(log.lateDoses(state, date));
        more.hidden = day.adherence !== 'late';
        place();
      },
    };
  }

  function dayScale(date: IsoDate, id: 'focus' | 'mood'): Part {
    const built = scale({ id: `l-${id}`, label: M[id], anchors: ANCHORS[id] }, (value) =>
      answer(
        date,
        { [id]: value },
        saidRating(A[id], ANCHORS[id], value, log.dayOf(deps.read(), date)[id]),
      ),
    );
    return { el: built.el, show: (day) => built.set(day[id]) };
  }

  function reboundPart(date: IsoDate): Part {
    const follows = (value: string | undefined) => value === 'mild' || value === 'rough';
    const when = dayTime(date, 'reboundTime');
    const more = followUps(when.el);
    const built = chips({ id: 'l-rebound', label: M.rebound, options: REBOUND }, (value) => {
      const day = log.dayOf(deps.read(), date);
      const appears = follows(value) && !follows(day.rebound);
      const said = saidOf(REBOUND, value, day.rebound, (_label, v) => A.rebound[v as 'none']);
      answer(date, { rebound: value ?? '' }, said, {
        also: appears && !day.reboundTime ? LOG.followUp(M.reboundTime) : undefined,
      });
      if (appears) bringUp(built.part(value ?? ''), more);
    });
    let chosen = '';
    const place = opensUnder(built.el, [{ chip: () => built.part(chosen), more }]);
    return {
      el: built.el,
      show(day) {
        built.set(day.rebound);
        chosen = day.rebound ?? '';
        more.hidden = !follows(day.rebound);
        when.show(day);
        place();
      },
    };
  }

  /** What is asked about one effect, once it is ticked. Un-ticked, what it holds is kept. */
  function effectPart(date: IsoDate, effect: { v: string; l: string }): Part {
    const id = `detail.${effect.v}`;
    const named = (what: string) => `${effect.l}: ${what}`;
    const severity = chips(
      { id: `l-${id}.sev`, label: named(M.severity), options: SEVERITY },
      (sev) => {
        const day = log.dayOf(deps.read(), date);
        const was = day.detail?.[effect.v]?.sev;
        answer(
          date,
          log.withDetail(day, effect.v, { sev }),
          saidOf(SEVERITY, sev, was, (bad) => A.effect(effect.l, bad)),
        );
      },
    );
    const time = timePart(
      date,
      `${id}.time`,
      named(M.detailTime),
      (day) => day.detail?.[effect.v]?.time,
      (day, at) => log.withDetail(day, effect.v, { time: at }),
      (at) => A.effect(effect.l, A.reboundTime(at)),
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
    const effects = SIDE.map((effect) => ({ v: effect.v, ...effectPart(date, effect) }));
    const built = chipsMany({ id: 'l-side', label: M.side, options: SIDE }, (value, on) => {
      const side = log.dayOf(deps.read(), date).side ?? [];
      const next = on ? [...side, value] : side.filter((held) => held !== value);
      const name = SIDE.find((effect) => effect.v === value)?.l ?? value;
      answer(date, { side: next }, on ? name : { gone: name }, {
        also: on ? `${name}: ${M.severity}.` : undefined,
      });
      const opened = effects.find((effect) => effect.v === value);
      if (on && opened) bringUp(built.part(value), opened.el);
    });
    const place = opensUnder(
      built.el,
      effects.map(({ v, el }) => ({ chip: () => built.part(v), more: el })),
    );
    return {
      el: built.el,
      show(day) {
        built.set(day.side ?? []);
        for (const effect of effects) effect.show(day);
        place();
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
          dayChips(date, 'heart', HEART, (label, v) => (v === 'fine' ? A.heartFine : label)),
          sidePart(date),
        );
      // The log's own night. It is not Sleep's, in either direction (ADR-044).
      case 'night':
        return together(
          LOG.nightSub(nightName(date)),
          dayTime(date, 'bed'),
          dayTime(date, 'wake'),
          // Filled in where the person can see it: the figure goes on the sheet.
          hoursPart(date, M.hours, (day) => ({ hours: day.hours ?? '', line: M.hoursHint })),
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
    const took = tookPart(date);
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
      const held = log.takenOn(state, date);
      const { words: named, carried } = held;
      const ask = log.lacksUnit(held);
      taken.words.textContent = named === '' ? LOG.takeTitle : named;
      taken.line.textContent = named === '' ? LOG.takeLine : ask ? LOG.whichUnit : (carried ?? '');
      taken.line.hidden = taken.pause.hidden = taken.line.textContent === '';
      taken.go.textContent = named === '' ? LOG.add : LOG.change;
      // What is taken is the first thing asked here, and once it is said this is.
      took.el.classList.toggle('opener', named !== '');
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
            ...(group.id === 'night' && !isToday ? { title: nightName(date) } : {}),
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
        change((state) =>
          log.answerBaseline(
            state,
            { [id]: value },
            saidRating(A[id], [], value, log.baselineOf(state)[id]),
          ),
        ),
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
        h('div', {}, valueRow('l-b-sleep', B.sleep, sleep.el), sleep.note),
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

  /**
   * The days last given a unit together. A wrong one is seen when the sheet is closed and
   * put right by opening it again, on any of them, so it outlives the sheet.
   */
  let unitGiven: ReadonlySet<IsoDate> = new Set();

  /** What is taken: the name, the times and the amount, all on one sheet (3.5). */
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
    const doseLabel = label('lt-dose', M.dose);
    const whole = h('p', { class: 'hint13', id: 'lt-dose-h', text: LOG.doseWholeLine });
    /** Said on this opening of the sheet, and not again when it is opened later. */
    let chosen = false;
    const units = unitSwitch({ id: 'lt-unit', label: M.unit, options: UNITS }, (unit) => {
      kit.flush();
      const state = deps.read();
      const held = log.takenOn(state, date);
      const same = log.sameDose(state, date);
      // Chosen again, or taken away, it moves on the days it was given to and no others.
      const others = log.lacksUnit(held) ? same : same.filter((on) => unitGiven.has(on));
      if (log.lacksUnit(held)) unitGiven = new Set([date, ...same]);
      chosen = true;
      const said = (value: string) => `${held.values.dose ?? ''}${value}`;
      const named = unit ? said(unit) : { gone: said(held.values.unit ?? '') };
      change((now) => log.chooseUnit(now, date, unit, others, named, deps.now()), {
        also: unit && others.length > 0 ? LOG.unitAlso : undefined,
      });
    });
    units.el.removeAttribute('aria-labelledby');
    units.el.setAttribute('aria-label', M.unit);
    const which = h('p', { class: 'hint13 which', text: LOG.whichUnit });
    const also = h('p', { class: 'hint13', text: LOG.unitAlso });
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
          label('lt-times', LOG.takeTimes),
          times.el,
          doseLabel,
          h('div', { class: 'amount' }, dose.el, units.el),
          dose.note,
          which,
          also,
          whole,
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
        const state = deps.read();
        const held = log.takenOn(state, date);
        if (!kit.holds('med')) name.value = held.values.med ?? '';
        if (!kit.holds('dose')) dose.set(held.values.dose);
        units.set(held.values.unit);
        times.show();
        // One figure for the day is all the sheet has room for, and it is the person's to add up.
        const several = (held.values.times?.length ?? 0) > 1;
        doseLabel.textContent = several ? LOG.doseWhole : M.dose;
        whole.hidden = !several;
        dose.el.setAttribute('aria-describedby', `${dose.note.id}${several ? ` ${whole.id}` : ''}`);
        which.hidden = !log.lacksUnit(held);
        // Said while it is so: not once it is taken back, nor once this is another dose.
        const same = chosen && !log.lacksUnit(held) ? log.sameDose(state, date) : [];
        also.hidden = !same.some((on) => unitGiven.has(on));
        line.textContent = held.carried ?? LOG.takeOnce;
      },
    );
  }

  /** The times, in order, each opening the phone's own picker; cleared there, one goes. */
  function timesPart(date: IsoDate): { el: HTMLElement; show: () => void } {
    const read = () => log.takenOn(deps.read(), date).values.times ?? [];
    /** One time moved, added or taken away; `run` names the picker, whose stops are one act. */
    const move = (was: string | undefined, time: string, run: number): void =>
      atStop(
        date,
        `${date} times ${run}`,
        { was, time },
        () => log.moveTime(deps.read(), date, was, time),
        String,
      );

    interface Held {
      time: string;
      pill: ReturnType<typeof timePill>;
    }
    let pills: Held[] = [];

    function held(time: string): Held {
      const one: Held = {
        time,
        pill: timePill('', LOG.takeTimes, (next) => {
          const was = one.time;
          // Taken away: its pill goes, so its picker lets go first, for the sheet's title.
          if (next === '') document.getElementById('ts-title')?.focus({ preventScroll: true });
          one.time = next;
          move(was, next, run());
        }),
      };
      const run = kit.runOf(one.pill.el);
      return one;
    }

    /** The time the open "Add a time" picker has set so far: each tap on it starts another. */
    let adding: string | undefined;
    const fresh = (): void => {
      adding = undefined;
      add.value = '';
    };
    const add = h('input', {
      type: 'time',
      id: 'lt-add',
      'aria-label': LOG.addTime,
      onclick: (event: Event) => {
        fresh();
        openPicker(event);
      },
      onchange: () => {
        if (add.value === '') return;
        const was = adding;
        const already = pills.find((one) => one.time === was);
        if (was !== undefined && already) already.time = add.value;
        adding = add.value;
        move(was, add.value, adds());
      },
      onblur: fresh,
    }) as HTMLInputElement;
    const adder = h(
      'span',
      { class: 'vpill unset' },
      h('span', { 'aria-hidden': 'true' }, icon('plus', 16), LOG.addTime),
      add,
    );
    const adds = kit.runOf(adder);
    const el = h('div', { class: 'chips', role: 'group', 'aria-labelledby': 'lt-times-l' }, adder);

    return {
      el,
      show() {
        // Each pill stays with its own time, so that one being set is never swapped for another.
        const spare = [...pills];
        pills = read().map((time) => {
          const at = spare.findIndex((one) => one.time === time);
          return at === -1 ? held(time) : spare.splice(at, 1)[0]!;
        });
        for (const one of spare) one.pill.el.remove();
        const wanted = [...pills.map((one) => one.pill.el), adder];
        // The one whose picker is open is not lifted: the others are put round it.
        const open = wanted.findIndex((node) => node.contains(document.activeElement));
        const still = wanted[open === -1 ? wanted.length - 1 : open]!;
        let past = false;
        for (const node of wanted) {
          if (node === still) past = true;
          else if (past) el.append(node);
          else still.before(node);
        }
        pills.forEach(({ time, pill }, at) => {
          pill.set(time);
          pill.el.querySelector('input')!.id = `lt-time-${at}`;
        });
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
        case 'logMore': {
          const held = log.isWritten(deps.read());
          const says = { off: LOG.turnOff, line: held ? LOG.turnOffLine : '' };
          const off = () => change(log.turnOff);
          return kit.moreSheet(props(LOG.medication), off, 'logDelete', says, held);
        }
        case 'logDelete':
          return kit.deleteSheet(props(LOG.deleteData), LOG.medication, log.deleteLog);
      }
    },
  };
}
