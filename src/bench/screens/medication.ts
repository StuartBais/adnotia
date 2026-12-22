// The medication log's pages and sheets, behind Me's Medication row
// (design/lantern/app/medication-sleep.md, sections 3 and 4). Nothing of it is
// anywhere else in the app: no dose, no field and no word of it shows before the
// person says yes, or outside these pages.
//
// The entry and Before medication are built once and moved in place, so an
// answer never takes the page from under a finger, a picker or the keyboard.
// Every answer is saved as it is made. Nothing here says what to do about any of
// it, counts days, or marks one that is missing.

import type { Changed, Undo } from '../../app/actions';
import { longDate, shortDate } from '../../app/format';
import * as log from '../../app/medication';
import type { AppDomains, LogPage, Page } from '../../app/state';
import { LOG, T } from '../../app/strings';
import { formatClockTime, isIsoDate, loggingDay, type IsoDate } from '../../kernel/dates';
import { tierWording } from '../../kernel/library/tiers';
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
import { TITLE, backPill, meButton, type Built } from '../frame';
import { h, icon, sep } from '../ui';
import { NOT_LOADED } from '../words';
import type { CloseWay } from './capture';
import { loadReport, loadedReport } from './report-load';
import type { ReportBook, ReportPage, ReportSheet } from './report';
import { shell, type ShellProps } from './sheets';

/** The sheets the log raises. */
export type LogSheetKind = 'logTake' | 'logTimes' | 'logMore' | 'logDelete' | ReportSheet;

const REPORT_SHEETS: readonly string[] = ['logCover', 'logQuestion', 'logMarked'];
const isReportSheet = (kind: LogSheetKind): kind is ReportSheet => REPORT_SHEETS.includes(kind);

export interface LogDeps {
  read: () => AppDomains;
  write: (next: AppDomains) => void;
  now: () => Date;
  offer: (undo: Undo) => void;
  /** The Undo on the Next line goes: what it would bring back is deleted. */
  drop: () => void;
  /** The Undo on the Next line now, if there is one. */
  live: () => Undo | undefined;
  announce: (text: string) => void;
  onMe: () => void;
  onBack: () => void;
  onPush: (page: Page) => void;
  onSheet: (kind: LogSheetKind, date: IsoDate, opener: string) => void;
  onCloseSheet: (way: CloseWay) => void;
  /** Focus on the page's title, after a tap that took what had it. */
  onTitle: () => void;
  /** A field on the page has the keyboard, or has let it go. */
  onTyping: (on: boolean) => void;
  /** Something the page waited for is here: draw it. */
  refresh: () => void;
}

/** What the clinician's sheet, in its own file, is built with. */
export interface LogKit {
  today: () => IsoDate;
  header: (back: string) => HTMLElement;
  titleOf: (text: string) => HTMLElement;
  pageOf: (key: string, head: HTMLElement, title: HTMLElement, ...body: Node[]) => Built;
  tierLines: (notice: string) => HTMLElement[];
  row: (
    id: string,
    text: string,
    line: (Node | string)[] | string | undefined,
    onOpen: () => void,
  ) => HTMLElement;
  change: (make: (state: AppDomains) => Changed) => void;
  later: (id: string, change: (state: AppDomains) => AppDomains) => void;
  flush: () => void;
}

export interface LogBook {
  pageKey: (page: LogPage) => unknown;
  page: (page: LogPage) => Built;
  sheet: (kind: LogSheetKind, date: IsoDate, props: Omit<ShellProps, 'title' | 'onClose'>) => Built;
  /** Takes what is typed into the store now. */
  flush: () => void;
  /** Said at each draw: the page the person is on, when it is one of these. */
  onPage: (page: LogPage | undefined) => void;
}

/** What is typed is kept this soon after it stops (ms), as capture's draft is. */
const TYPED_AFTER = 300;

const LIFE = KERNEL_TODAY[0]!;
const NOTES = KERNEL_TODAY[1]!;
const words = (id: string): string =>
  [...LIFE.fields, ...NOTES.fields].find((field) => field.id === id)?.label ?? '';

/** A date in words, with its year only when that is not this one. */
const dated = (date: IsoDate, today: IsoDate): string =>
  longDate(date) + (date.slice(0, 4) === today.slice(0, 4) ? '' : ` ${date.slice(0, 4)}`);

/** "24 Nov, Tue", with its year under the same rule. */
function shortDated(date: IsoDate, today: IsoDate): string {
  const { day, weekday } = shortDate(date);
  return `${day}${date.slice(0, 4) === today.slice(0, 4) ? '' : ` ${date.slice(0, 4)}`}, ${weekday}`;
}

/**
 * A record's parts on one line, each of the app's own kept whole (section 3.6).
 * The separator stays with the part before it, so no line begins with one.
 */
function partNodes(parts: readonly { text: string; typed: boolean }[]): (Node | string)[] {
  return parts.flatMap((part, index) => {
    const after = index === parts.length - 1 ? [] : ['\u00a0', sep()];
    const nodes = part.typed
      ? [part.text, ...after]
      : [h('span', { class: 'nb' }, part.text, ...after)];
    return index === 0 ? nodes : [' ', ...nodes];
  });
}

/** The tier in the rubric's words, its first one marked, and what it is worth yet. */
function tierLines(notice: string): HTMLElement[] {
  const [first = '', ...rest] = tierWording(library.tier, 'adult').split(' ');
  return [
    h('p', { class: 't-meta soft tier' }, h('b', { text: first }), ` ${rest.join(' ')}`),
    h('p', { class: 't-meta soft proposed', text: notice }),
  ];
}

export function logBook(deps: LogDeps): LogBook {
  // ------------------------------------------------------------ changing it

  const pending = new Map<string, (state: AppDomains) => AppDomains>();
  let timer: ReturnType<typeof setTimeout> | undefined;

  function flush(): void {
    if (timer !== undefined) clearTimeout(timer);
    timer = undefined;
    if (pending.size === 0) return;
    const typed = [...pending.values()];
    pending.clear();
    deps.write(typed.reduce((state, change) => change(state), deps.read()));
  }

  function later(id: string, change: (state: AppDomains) => AppDomains): void {
    pending.set(id, change);
    if (timer !== undefined) clearTimeout(timer);
    timer = setTimeout(flush, TYPED_AFTER);
  }

  /** The last answer, so that the stops of one picker are one thing to undo. */
  let last: { key: string; undo: Undo; since: AppDomains } | undefined;

  function change(
    make: (state: AppDomains, since: AppDomains) => Changed,
    options: { key?: string; also?: string | undefined } = {},
  ): void {
    flush();
    const live = deps.live();
    const before = deps.read();
    const same = options.key !== undefined && last?.key === options.key && last.undo === live;
    const since = same && last ? last.since : before;
    const result = make(before, since);
    if (result.undo) {
      deps.offer(result.undo);
      last = { key: options.key ?? '', undo: result.undo, since };
    }
    deps.write(result.state);
    // "Saved." is said once for a run of answers, not after each of them.
    const said = result.announce === LOG.saved && live?.log === true ? undefined : result.announce;
    const text = [said, options.also].filter(Boolean).join(' ');
    if (text !== '') deps.announce(text);
  }

  const answer = (
    date: IsoDate,
    what: Readonly<Partial<log.LogDay>>,
    question: string,
    options: { key?: string; also?: string | undefined } = {},
  ): void =>
    change((state, since) => log.answer(state, date, what, question, deps.now(), since), options);

  const typed = (date: IsoDate, id: string, what: (day: log.LogDay) => Partial<log.LogDay>) =>
    later(id, (state) => log.type(state, date, what(log.dayOf(state, date)), deps.now()));

  // ------------------------------------------------------------ pages

  const today = (): IsoDate => loggingDay(deps.now());

  function header(back: string, more = false, shown = back): HTMLElement {
    return h(
      'header',
      { class: 'hdr' },
      backPill(back, deps.onBack, shown),
      h('span', { class: 'grow' }),
      more
        ? h(
            'button',
            {
              class: 'circ',
              type: 'button',
              id: 'b-more',
              'aria-label': T.more,
              onclick: () => deps.onSheet('logMore', today(), 'b-more'),
            },
            icon('more', 24),
          )
        : null,
      meButton(deps.onMe, 'b-me', true),
    );
  }

  function pageOf(key: string, head: HTMLElement, title: HTMLElement, ...body: Node[]): Built {
    return {
      nodes: [
        head,
        h('div', { class: `body page log ${key}`, 'data-scroll-key': key }, title, ...body),
      ],
    };
  }

  const titleOf = (text: string): HTMLElement =>
    h('h1', { class: 'page-title t-idle', ...TITLE, text });

  /** A title over a second line that may run on, and a chevron. */
  function row(
    id: string,
    text: string,
    line: (Node | string)[] | string | undefined,
    onOpen: () => void,
  ): HTMLElement {
    return h(
      'li',
      { class: 'lrow row', 'data-row': true },
      h(
        'button',
        { class: 'rowbtn', type: 'button', id, onclick: onOpen },
        h(
          'span',
          { class: 'rt' },
          h('span', { text }),
          line === undefined ? null : h('small', {}, ...(typeof line === 'string' ? [line] : line)),
        ),
        icon('right', 20),
      ),
    );
  }

  const aboutRow = (): HTMLElement =>
    row('m-logAbout', LOG.aboutTool, LOG.aboutToolLine, () => deps.onPush({ kind: 'logAbout' }));

  /** The door: what the log is, how well founded, and one question (3.2). */
  function offPage(): Built {
    const pill = (text: string, look: string, id: string, onclick: () => void) =>
      h('button', { class: `pill ${look}`, type: 'button', id, text, onclick });
    return pageOf(
      'log-off',
      header(T.me, false, T.back),
      titleOf(M.name),
      h('p', { class: 't-meta soft', text: M.summary }),
      ...tierLines(LOG.tierProposed),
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
      header(T.me, true, T.back),
      titleOf(M.name),
      ...tierLines(LOG.tierProposed),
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

  interface Part {
    el: HTMLElement;
    show: (day: log.LogDay) => void;
  }

  /** A time beside its question, saved at each stop and undone as one. */
  function timePart(
    date: IsoDate,
    id: string,
    text: string,
    read: (day: log.LogDay) => string | undefined,
    write: (day: log.LogDay, time: string) => Partial<log.LogDay>,
  ): Part {
    const pill = timePill(`l-${id}`, text, (time) =>
      answer(date, write(log.dayOf(deps.read(), date), time), text, { key: `${date} ${id}` }),
    );
    return { el: valueRow(`l-${id}`, text, pill.el), show: (day) => pill.set(read(day)) };
  }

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
    const field = numberField({ id: 'l-hours', class: 'vnum' }, (text) =>
      typed(date, 'hours', () => ({ hours: text })),
    );
    const hours: Part = {
      el: h(
        'div',
        {},
        valueRow('l-hours', M.hours, field.el),
        h('p', { class: 'hint13', id: 'l-hours-h', text: M.hoursHint }),
      ),
      show: (day) => field.set(day.hours),
    };
    field.el.setAttribute('aria-describedby', 'l-hours-h');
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

  /** Typing on the page: the keys, and what is typed kept as the field is left. */
  function watchTyping(body: HTMLElement, show: () => void): void {
    const isTyped = (target: EventTarget | null) =>
      target instanceof HTMLElement && target.dataset['typed'] !== undefined;
    body.addEventListener('focusin', (event) => deps.onTyping(isTyped(event.target)));
    body.addEventListener('input', (event) => {
      if (isTyped(event.target)) deps.onTyping(true);
    });
    body.addEventListener('focusout', (event) => {
      if (!isTyped(event.target) || !body.isConnected) return;
      flush();
      show();
      if (!isTyped(event.relatedTarget)) deps.onTyping(false);
    });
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

    const fold = h(
      'div',
      { class: 'questions', id: 'l-rest', hidden: true, 'data-list': 'questions' },
      ...behind.map((part) => part.el),
    );
    const turn = h(
      'button',
      {
        class: 'morerow',
        type: 'button',
        id: 'l-more',
        'aria-expanded': 'false',
        'aria-controls': 'l-rest',
        onclick: () => {
          fold.hidden = !fold.hidden;
          turn.setAttribute('aria-expanded', String(!fold.hidden));
          show();
        },
      },
      h('span', { text: TODAY_STRINGS.more(sorted.count) }),
      icon('down', 20),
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
      ...(sorted.count === 0 ? [] : [turn, fold]),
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
    const dates = log.writtenDays(state);
    const open = (date: IsoDate) => deps.onPush({ kind: 'logDay', date });
    const rows = dates.map((date) => {
      const { parts, words: said } = log.recordRow(state, date);
      const lines: (Node | string)[] = [h('span', { class: 'ln' }, ...partNodes(parts))];
      const own = partNodes(said.map((text) => ({ text, typed: true })));
      if (own.length > 0) lines.push(h('span', { class: 'ln' }, ...own));
      return row(`ld-${date}`, shortDated(date, today()), lines, () => open(date));
    });

    // The phone's own date field lies over the row, so one tap opens its picker.
    const input = h('input', {
      type: 'date',
      id: 'l-addday',
      'aria-label': LOG.addDay,
      max: today(),
      onclick: openPicker,
    }) as HTMLInputElement;
    const choose = (): void => {
      const date = input.value;
      // A year being typed is a date at each of its digits: 0002 is not a day.
      if (!isIsoDate(date) || date < '2000' || !log.mayOpen(date, today())) return;
      input.value = '';
      open(date);
    };
    // An iPhone's calendar reports a day as soon as it is touched and stays open;
    // the day is taken when it closes. Every other picker closes on its choice.
    const waits = typeof CSS !== 'undefined' && CSS.supports?.('-webkit-touch-callout', 'none');
    input.addEventListener(waits ? 'blur' : 'change', choose);

    return pageOf(
      'log-records',
      header(LOG.medication),
      titleOf(LOG.records),
      ...(rows.length > 0
        ? [h('ul', { class: 'llist', 'data-list': true }, ...rows)]
        : [
            h('p', { class: 'none', text: LOG.noRecords }),
            h('p', { class: 't-meta soft', text: LOG.noRecordsLine }),
          ]),
      h(
        'label',
        { class: 'addstep over' },
        icon('plus', 24),
        h('span', { text: LOG.addDay }),
        input,
      ),
    );
  }

  // ------------------------------------------------------------ the pages in their own file

  let reports: ReportBook | undefined;
  let failed = false;

  /** The sheet's pages and the evidence, or undefined while their code is on its way. */
  function reportPages(): ReportBook | undefined {
    const area = loadedReport();
    if (!reports && area) {
      reports = area.reportBook(deps, {
        today,
        header: (back) => header(back),
        titleOf,
        pageOf,
        tierLines,
        row,
        change: (make) => change(make),
        later,
        flush,
      });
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
        if (!pending.has('med')) name.value = held.values.med ?? '';
        if (!pending.has('dose')) dose.set(held.values.dose);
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

  function moreSheet(props: ShellProps): Built {
    return shell(props, 'logmore', [
      h(
        'div',
        { class: 'opts' },
        h(
          'button',
          {
            class: 'opt',
            type: 'button',
            id: 'l-off',
            onclick: () => {
              deps.onCloseSheet('close');
              change(log.turnOff);
            },
          },
          h('span', { text: LOG.turnOff }),
        ),
      ),
      h('p', { class: 'ts-line t-meta', text: LOG.turnOffLine }),
      h('button', {
        class: 'textbtn quiet m-delete',
        type: 'button',
        id: 'l-delete',
        text: LOG.deleteData,
        onclick: () => deps.onSheet('logDelete', today(), 'b-more'),
      }),
    ]);
  }

  function deleteSheet(props: ShellProps): Built {
    return shell(props, 'delete', [
      h('p', { class: 'ts-line t-meta', text: LOG.deleteQuestion(M.name) }),
      h('button', {
        class: 'pill quiet pad',
        type: 'button',
        id: 'l-delete-yes',
        text: LOG.deleteData,
        onclick: () => {
          deps.onCloseSheet('close');
          deps.drop();
          change(log.deleteLog);
        },
      }),
    ]);
  }

  let on: LogPage | undefined;

  return {
    flush,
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
          return moreSheet(props(M.name));
        case 'logDelete':
          return deleteSheet(props(LOG.deleteData));
      }
    },
  };
}
