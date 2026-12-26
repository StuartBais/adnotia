// What every tool that keeps a day is built from: its pages' frame, saving as
// each answer is made, one time to a question, its records and its sheets. A page
// is built once and moved in place, so an answer never takes it from under a
// finger, a picker or the keyboard. Nothing here says what to do about any of it,
// counts days, or marks one that is missing.

import type { Changed, Undo } from '../../app/actions';
import { mayOpen, type DayRecord, type DayRules, type Said } from '../../app/daylog';
import { longDate, shortDate } from '../../app/format';
import type { AppDomains, Page } from '../../app/state';
import { LOG } from '../../app/log-words';
import { T, TOOLS } from '../../app/strings';
import type { Need } from '../../app/tools';
import { formatClockTime, isIsoDate, loggingDay, type IsoDate } from '../../kernel/dates';
import { tierWording } from '../../kernel/library/tiers';
import type { Tier } from '../../kernel/registry/types';
import type { Space } from '../../kernel/store/document';
import { numberField, openPicker, timePill, valueRow } from '../controls';
import { TITLE, backPill, meButton, type Built } from '../frame';
import type { IconName } from '../icons';
import { h, icon, sep, spoken } from '../ui';
import type { Safe } from '../../app/safe';
import type { CloseWay } from './capture';
import type { SettingsView } from './settings';
import { shell, type ShellProps } from './sheets';
import type { LogSheetKind } from './logs';

export interface LogDeps {
  read: () => AppDomains;
  write: (next: AppDomains) => void;
  now: () => Date;
  /** The moment a clock under way is read at, which no held day stops. */
  clock: () => Date;
  offer: (undo: Undo) => void;
  /** The Undo on the Next line goes: what it would bring back is deleted. */
  drop: () => void;
  /** The Undo on the Next line now, if there is one. */
  live: () => Undo | undefined;
  announce: (text: string) => void;
  onMe: () => void;
  onBack: () => void;
  /** The tab a page stands directly on, by name; undefined under another page. */
  root: () => string | undefined;
  /** What the back pill goes to, by name: the page underneath, or the tab. */
  from: () => string;
  /** The pages open one on another over the tab. The last is the one in view. */
  pages: () => readonly Page[];
  /** Home, from wherever this is. */
  onHome: () => void;
  /** What was said on Home to get here, if that is how the tool that is open was opened. */
  need: () => Need | undefined;
  /** Bars step once a minute, under Reduce Motion. */
  byMinute: () => boolean;
  onPush: (page: Page) => void;
  /** The page on top gives way to this one: a thing just made takes the form's place. */
  onReplace: (page: Page) => void;
  onSheet: (kind: LogSheetKind, date: IsoDate, opener: string) => void;
  onCloseSheet: (way: CloseWay) => void;
  /** Focus on the page's title, after a tap that took what had it. */
  onTitle: () => void;
  /** A field on the page has the keyboard, or has let it go. */
  onTyping: (on: boolean) => void;
  /** Something the page waited for is here: draw it. */
  refresh: () => void;
  /** The passcode and the backups. */
  safe: Safe;
  settings: () => SettingsView;
  onSettings: (change: Partial<SettingsView>) => void;
  /** Everything goes, and the app is at Home. True once it has gone from storage. */
  onDeleteAll: () => Promise<boolean>;
  /** An example day in place of what is here, from About. */
  onScenario: (load: (state: AppDomains, now: Date) => AppDomains) => void;
}

/** How far what has just opened stays from the notice under it and the header over it (px). */
const CLEAR = 16;

/** What is typed is kept this soon after it stops (ms), as capture's draft is. */
const TYPED_AFTER = 300;

/** A date in words, with its year only when that is not this one. */
export const dated = (date: IsoDate, today: IsoDate): string =>
  longDate(date) + (date.slice(0, 4) === today.slice(0, 4) ? '' : ` ${date.slice(0, 4)}`);

/** "24 Nov, Tue", with its year under the same rule. */
export function shortDated(date: IsoDate, today: IsoDate): string {
  const { day, weekday } = shortDate(date);
  return `${day}${date.slice(0, 4) === today.slice(0, 4) ? '' : ` ${date.slice(0, 4)}`}, ${weekday}`;
}

/**
 * A record's parts on one line, each of the app's own kept whole (section 3.6).
 * The separator stays with the part before it, so no line begins with one.
 */
export function partNodes(parts: readonly { text: string; typed: boolean }[]): (Node | string)[] {
  return parts.flatMap((part, index) => {
    const after = index === parts.length - 1 ? [] : ['\u00a0', sep()];
    const nodes = part.typed
      ? [part.text, ...after]
      : [h('span', { class: 'nb' }, part.text, ...after)];
    return index === 0 ? nodes : [' ', ...nodes];
  });
}

/** The tier in the rubric's words, its first one marked, and what it is worth yet. */
export function tierLines(
  tier: Tier | undefined,
  notice: string,
  space: Space = 'adult',
): HTMLElement[] {
  if (tier === undefined) return [h('p', { class: 't-meta soft tier', text: TOOLS.noTier })];
  return sureLines(tierWording(tier, space), notice);
}

/** The same for a sentence that is not one of the three. */
export function sureLines(sentence: string, notice: string): HTMLElement[] {
  const [first = '', ...rest] = sentence.split(' ');
  return [
    h('p', { class: 't-meta soft tier' }, h('b', { text: first }), ` ${rest.join(' ')}`),
    h('p', { class: 't-meta soft proposed', text: notice }),
  ];
}

/** A time set, or taken away, in the words the notice has for it. */
const saidTime = (time: string, was: string | undefined, words: (time: string) => string): Said =>
  time === '' ? { gone: words(formatClockTime(was)) } : words(formatClockTime(time));

/** One question on a page: what is drawn, and how it takes the day as it is. */
export interface Part<D> {
  el: HTMLElement;
  show: (day: D) => void;
}

export interface ChangeOptions {
  /** Names a run of stops on one picker, which is one thing to undo. */
  key?: string;
  /** What the picker held before the first of them. */
  was?: string;
  also?: string | undefined;
}

export type DayKit = ReturnType<typeof dayKit>;

export function dayKit(deps: LogDeps) {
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
  let last: { key: string; undo: Undo; since: AppDomains; was: string | undefined } | undefined;

  /** The run of this name, while the notice that is up is still its own. */
  const under = (key: string | undefined) =>
    key !== undefined && last?.key === key && last.undo === deps.live() ? last : undefined;

  function change(
    make: (state: AppDomains, since: AppDomains) => Changed,
    options: ChangeOptions = {},
  ): void {
    flush();
    const live = deps.live();
    const before = deps.read();
    const since = under(options.key)?.since ?? before;
    const result = make(before, since);
    if (result.undo) {
      deps.offer(result.undo);
      last = { key: options.key ?? '', undo: result.undo, since, was: options.was };
    }
    deps.write(result.state);
    // "Saved." is said once for a run of answers, not after each of them.
    const said = result.announce === LOG.saved && live?.log === true ? undefined : result.announce;
    const text = [said, options.also].filter(Boolean).join(' ');
    if (text !== '') deps.announce(text);
  }

  let runs = 0;

  /**
   * Which run of stops a picker is on: another each time it is opened, by its field taking
   * focus, or by a tap where the field never let go of it, as Android leaves it.
   */
  function runOf(pill: HTMLElement): () => number {
    let run = ++runs;
    const opened = (): void => {
      run = ++runs;
    };
    const input = pill.querySelector('input');
    for (const event of ['focus', 'click']) input?.addEventListener(event, opened);
    return () => run;
  }

  const today = (): IsoDate => loggingDay(deps.now());

  function header(back: string, more?: LogSheetKind): HTMLElement {
    return h(
      'header',
      { class: 'hdr' },
      backPill(deps.root() ?? back, deps.onBack),
      h('span', { class: 'grow' }),
      more === undefined
        ? null
        : h(
            'button',
            {
              class: 'circ',
              type: 'button',
              id: 'b-more',
              'aria-label': T.more,
              onclick: () => deps.onSheet(more, today(), 'b-more'),
            },
            icon('more', 24),
          ),
      // Me is the current place on every page opened over it: no tab is, there (answer 72).
      meButton(
        deps.onMe,
        'b-me',
        deps.pages().some((page) => page.kind === 'me'),
      ),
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

  /**
   * A page with something running in it (ADR-064): whose it is, small, and then what is
   * lit, set as Tasks sets a running task.
   */
  function litPage(
    key: string,
    head: HTMLElement,
    glyph: IconName,
    name: string,
    ...body: Node[]
  ): Built {
    const title = h(
      'h1',
      { class: 'page-title', ...TITLE },
      icon(glyph, 20),
      h('span', { text: name }),
    );
    const key2 = `${key}-now`;
    return {
      nodes: [
        head,
        h(
          'div',
          { class: `body page log running ${key}`, 'data-scroll-key': key2 },
          title,
          ...body,
        ),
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
          ...(line === undefined
            ? []
            : [spoken(','), ' ', h('small', {}, ...(typeof line === 'string' ? [line] : line))]),
        ),
        icon('right', 20),
      ),
    );
  }

  /** Which day this is, and beside it a way to the one before. It says nothing about that day. */
  const dayLine = (text: string, id: string, before: string, onBefore: () => void): HTMLElement =>
    h(
      'div',
      { class: 'dayline' },
      h('p', { class: 't-meta soft', text }),
      h('button', { class: 'pill ash p44', type: 'button', id, text: before, onclick: onBefore }),
    );

  /** Where something stands on the screen, less any movement it is part way through. */
  function restsAt(node: HTMLElement): number {
    let top = 0;
    for (let at: Element | null = node; at instanceof HTMLElement; at = at.offsetParent) {
      top += at.offsetTop;
    }
    return top;
  }

  /**
   * A question that has just opened under a chip, and the chip, brought clear of the
   * notice at the foot: once, as it opens, and no further than that takes.
   */
  function bringUp(chip: HTMLElement | undefined, more: HTMLElement): void {
    if (chip === undefined) return;
    if (typeof requestAnimationFrame !== 'function') return;
    requestAnimationFrame(() => {
      const body = chip.closest<HTMLElement>('.body');
      if (!body || more.hidden) return;
      const frame = body.getBoundingClientRect();
      // The notice, and the edge over what is running where something is. The notice may
      // still be on its way up, so this is where it comes to rest and not where it is.
      const over = [...document.querySelectorAll<HTMLElement>('.said, .fade')].map(restsAt);
      const foot = Math.min(frame.bottom, ...over) - CLEAR;
      const under = more.getBoundingClientRect().bottom - foot;
      // The chip stays in sight, below what fades under the header, whatever its follow-up needs.
      const room = chip.getBoundingClientRect().top - frame.top - CLEAR;
      const by = Math.min(under, room);
      if (by > 0) body.scrollBy({ top: by, behavior: deps.byMinute() ? 'instant' : 'smooth' });
    });
  }

  const aboutRow = (id: string, onOpen: () => void): HTMLElement =>
    row(id, LOG.aboutTool, undefined, onOpen);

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

  /** The questions over one tool's days. */
  function questions<D extends DayRecord>(rules: DayRules<D>) {
    const answer = (
      date: IsoDate,
      what: Readonly<Partial<D>>,
      /** The answer in words, for the notice to name. */
      said: Said,
      options: ChangeOptions = {},
    ): void =>
      change((state, since) => rules.answer(state, date, what, said, deps.now(), since), options);

    const typed = (date: IsoDate, id: string, what: (day: D) => Partial<D>): void =>
      later(id, (state) => rules.type(state, date, what(rules.dayOf(state, date)), deps.now()));

    /**
     * A time, as its picker stops at it. The stops of one opening are one act, named by what
     * was held before the first of them, which is what Undo puts back. Where it ends as it
     * began nothing was done, so nothing is kept of it and nothing is offered.
     */
    function atStop(
      date: IsoDate,
      key: string,
      stop: { was: string | undefined; time: string },
      what: () => Partial<D>,
      words: (time: string) => string,
    ): void {
      flush();
      const run = under(key);
      const was = run?.was ?? stop.was ?? '';
      if (stop.time !== was) {
        answer(date, what(), saidTime(stop.time, was, words), { key, was });
      } else if (run) {
        deps.drop();
        deps.write(run.undo.inverse(deps.read(), deps.now()));
      }
    }

    /** A time beside its question, saved at each stop and undone as one. */
    function timePart(
      date: IsoDate,
      id: string,
      text: string,
      read: (day: D) => string | undefined,
      write: (day: D, time: string) => Partial<D>,
      words: (time: string) => string,
    ): Part<D> {
      const pill = timePill(`l-${id}`, text, (time) => {
        const day = () => rules.dayOf(deps.read(), date);
        const stop = { was: read(day()), time };
        atStop(date, `${date} ${id} ${run()}`, stop, () => write(day(), time), words);
      });
      const run = runOf(pill.el);
      return { el: valueRow(`l-${id}`, text, pill.el), show: (day) => pill.set(read(day)) };
    }

    /** Hours asleep, beside what the two times say. Each tool gives what it shows, and the line. */
    function hoursPart(
      date: IsoDate,
      text: string,
      shows: (day: D) => { hours: string; line: string },
    ): Part<D> {
      const line = h('p', { class: 'hint13', id: 'l-hours-h' });
      const field = numberField({ id: 'l-hours', class: 'vnum' }, (hours) =>
        typed(date, 'hours', () => ({ hours }) as unknown as Partial<D>),
      );
      field.el.setAttribute('aria-describedby', 'l-hours-h');
      return {
        el: h('div', {}, valueRow('l-hours', text, field.el), field.note, line),
        show(day) {
          const { hours, line: words } = shows(day);
          field.set(hours);
          line.textContent = words;
        },
      };
    }

    return { answer, typed, atStop, timePart, hoursPart };
  }

  /**
   * A row that says what it holds and opens where it stands (ADR-059). It is open
   * from the start where something in it is answered already.
   */
  function fold(props: {
    id: string;
    title: string;
    line?: string;
    parts: readonly HTMLElement[];
    open: boolean;
    onTurn?: () => void;
  }): HTMLElement[] {
    const inside = h(
      'div',
      { class: 'questions inside', id: `l-in-${props.id}`, hidden: !props.open },
      ...props.parts,
    );
    const turn = h(
      'button',
      {
        class: 'morerow',
        type: 'button',
        id: `l-more-${props.id}`,
        'aria-expanded': String(props.open),
        'aria-controls': inside.id,
        onclick: () => {
          inside.hidden = !inside.hidden;
          turn.setAttribute('aria-expanded', String(!inside.hidden));
          props.onTurn?.();
        },
      },
      h(
        'span',
        { class: 'rt' },
        h('span', { text: props.title }),
        ...(props.line === undefined ? [] : [spoken(','), ' ', h('small', { text: props.line })]),
      ),
      icon('down', 20),
    );
    return [turn, inside];
  }

  /** A way to add a day, and every one with something in it, the newest first. */
  function recordsPage(page: {
    key: string;
    back: string;
    dates: readonly IsoDate[];
    lines: (date: IsoDate) => (Node | string)[][];
    title: string;
    /** On the row that adds one. */
    add: string;
    empty: string;
    onOpen: (date: IsoDate) => void;
  }): Built {
    const rows = page.dates.map((date) =>
      row(
        `ld-${date}`,
        shortDated(date, today()),
        page
          .lines(date)
          .filter((line) => line.length > 0)
          .map((line) => h('span', { class: 'ln' }, ...line)),
        () => page.onOpen(date),
      ),
    );

    // The phone's own date field lies over the row, so one tap opens its picker.
    const input = h('input', {
      type: 'date',
      id: 'l-addday',
      'aria-label': page.add,
      max: today(),
      onclick: openPicker,
    }) as HTMLInputElement;
    const choose = (): void => {
      const date = input.value;
      // A year being typed is a date at each of its digits: 0002 is not a day.
      if (!isIsoDate(date) || date < '2000' || !mayOpen(date, today())) return;
      input.value = '';
      page.onOpen(date);
    };
    // An iPhone's calendar reports a day as soon as it is touched and stays open;
    // the day is taken when it closes. Every other picker closes on its choice.
    const waits = typeof CSS !== 'undefined' && CSS.supports?.('-webkit-touch-callout', 'none');
    input.addEventListener(waits ? 'blur' : 'change', choose);

    return pageOf(
      page.key,
      header(page.back),
      titleOf(page.title),
      h('label', { class: 'addstep over' }, icon('plus', 24), h('span', { text: page.add }), input),
      ...(rows.length > 0
        ? [h('ul', { class: 'llist', 'data-list': true }, ...rows)]
        : [
            h('p', { class: 'none', text: LOG.noRecords }),
            h('p', { class: 't-meta soft', text: page.empty }),
          ]),
    );
  }

  /** "⋯": turn it off or take it off Home, or delete what is in it. */
  function moreSheet(
    props: ShellProps,
    off: () => void,
    confirm: LogSheetKind,
    words: { off: string; line: string },
    /** Whether anything is written in it: with nothing there, there is nothing to delete. */
    held: boolean,
  ): Built {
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
              off();
            },
          },
          h('span', { text: words.off }),
        ),
      ),
      ...(words.line === '' ? [] : [h('p', { class: 'ts-line t-meta', text: words.line })]),
      ...(held
        ? [
            h('button', {
              class: 'textbtn quiet m-delete',
              type: 'button',
              id: 'l-delete',
              text: LOG.deleteData,
              onclick: () => deps.onSheet(confirm, today(), 'b-more'),
            }),
          ]
        : []),
    ]);
  }

  function deleteSheet(
    props: ShellProps,
    name: string,
    gone: (state: AppDomains) => Changed,
  ): Built {
    return shell(props, 'delete', [
      h('p', { class: 'ts-line t-meta', text: LOG.deleteQuestion(name) }),
      h('button', {
        class: 'pill quiet pad',
        type: 'button',
        id: 'l-delete-yes',
        text: LOG.deleteData,
        onclick: () => {
          deps.onCloseSheet('close');
          deps.drop();
          change(gone);
        },
      }),
    ]);
  }

  return {
    today,
    header,
    titleOf,
    pageOf,
    litPage,
    row,
    dayLine,
    bringUp,
    aboutRow,
    change,
    runOf,
    later,
    flush,
    holds: (id: string) => pending.has(id),
    watchTyping,
    questions,
    fold,
    recordsPage,
    moreSheet,
    deleteSheet,
  };
}
