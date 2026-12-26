// Family (ADR-061, design/lantern/app/family.md): the children, and each child's own
// pages. A parent's screens, every one. The code comes when Family is first opened.
//
// What is written about a child is changed through that child's view of the state
// (src/app/family.ts), by the same kit as every other tool. Each tool opens on the
// thing done there (ADR-059), and says how sure anybody is until it has been used.

import { pause } from '../../app/actions';
import * as rules from '../../app/family';
import { FAMILY as F } from '../../app/family-words';
import { forChild } from '../../app/for-child';
import { dotted, stepCount } from '../../app/format';
import { typeIn, typedIn } from '../../app/kit';
import { LOG } from '../../app/log-words';
import { isChildPage, type AppDomains, type FamilyPage } from '../../app/state';
import { FAMILY_NAMES as NAMES, T, TOOLS } from '../../app/strings';
import { KIT, ROUTINES as R } from '../../app/tool-words';
import type { Routine } from '../../domains/routines';
import { running, type Task } from '../../domains/tasks';
import { formatClockTime } from '../../kernel/dates';
import { THIRTEEN_PLUS_STRINGS as OLDER } from '../../kernel/family/guidance';
import { AGE_BANDS, AGE_BAND_LABELS, type AgeBand } from '../../kernel/family/profiles';
import type { Tier } from '../../kernel/registry/types';
import type { RangeChoice } from '../../kernel/reports/types';
import { describe } from '../../modules/family-observations/entries';
import {
  TOOL_STRINGS as NOTED,
  WHERE,
  WHERE_LABELS,
} from '../../modules/family-observations/strings';
import { reachedGoal } from '../../modules/family-routines/state';
import { CHART_STRINGS as C, FIRST_THEN_STRINGS as P } from '../../modules/family-routines/strings';
import {
  chips,
  followUps,
  neverEmpty,
  numberField,
  optionRows,
  timePill,
  valueRow,
  wordsField,
} from '../controls';
import type { Built } from '../frame';
import { composing, h, icon } from '../ui';
import { NOT_LOADED } from '../words';
import { dated, dayKit, shortDated, tierLines, type LogDeps } from './daykit';
import { readingPages } from './family-read';
import { loadReport, loadedReport } from './report-load';
import { routineEditor } from './routines';
import { scheduleOf } from './schedule';
import { shell, type ShellProps } from './sheets';
import { mark, toolkit } from './toolkit';
import './family.css';

/** Each asks one thing. The page underneath says which child it is about. */
export type FamilySheet = 'logFamilyRemove' | 'logFamilyAgain' | 'logFamilyDays';

export interface FamilyBook {
  pageKey: (page: FamilyPage) => unknown;
  page: (page: FamilyPage) => Built;
  sheet: (kind: FamilySheet, props: Omit<ShellProps, 'title' | 'onClose'>) => Built;
  flush: () => void;
  onPage: (page: FamilyPage | undefined) => void;
}

type Child = ReturnType<typeof childBook>;

/** The state's readers and writers, as one child's tools have them. */
function depsOf(deps: LogDeps, id: string): Omit<LogDeps, 'read'> & { read: () => rules.View } {
  let last: { state: AppDomains; view: rules.View } | undefined;
  const read = (): rules.View => {
    const state = deps.read();
    if (last?.state !== state) last = { state, view: rules.viewOf(state, id) };
    return last.view;
  };
  let offered: { given: Parameters<LogDeps['offer']>[0]; whole: unknown } | undefined;
  return {
    ...deps,
    read,
    write(next) {
      if (next !== read()) deps.write(rules.withView(deps.read(), id, next as rules.View));
    },
    // What Undo brings back is brought back in the child's view as well.
    offer(given) {
      const whole = {
        ...given,
        inverse: (state: AppDomains, now: Date) =>
          rules.withView(state, id, given.inverse(rules.viewOf(state, id), now) as rules.View),
      };
      offered = { given, whole };
      deps.offer(whole);
    },
    live() {
      const undo = deps.live();
      return undo !== undefined && undo === offered?.whole ? offered.given : undo;
    },
  };
}

/** One child's pages. */
function childBook(all: LogDeps, id: string) {
  const deps = depsOf(all, id);
  const kit = dayKit(deps);
  const tools = toolkit(deps, kit);
  const { helper, heading, button, draft, needs } = tools;
  const view = deps.read;
  const nickname = (): string => rules.childOf(all.read(), id)?.nickname ?? '';
  const sure = (tier: Tier, used: boolean): HTMLElement[] =>
    used ? [] : tierLines(tier, LOG.tierProposed, 'family');
  const steps = (routine: Routine): string =>
    routine.steps.length === 0 ? F.noSteps : stepCount(routine.steps.length);
  const whenOf = ({ anchor }: Routine): string | undefined =>
    anchor && (anchor.kind === 'time' ? formatClockTime(anchor.time) : anchor.text);

  function pageOf(key: string, title: string, ...body: (Node | null)[]): Built {
    const built = kit.pageOf(
      key,
      kit.header(deps.from()),
      kit.titleOf(title),
      ...body.filter((node) => node !== null),
    );
    kit.watchTyping(built.nodes[1] as HTMLElement, () => {});
    return built;
  }

  // ------------------------------------------------------------ handing the phone over

  /** The press that is being acted on. Leaving the page before it is acted on takes it back. */
  let pressed: object | undefined;
  /** Why it was not handed over the last time, until the page is left. */
  let notHanded: string | undefined;

  async function handOver(): Promise<void> {
    if (pressed) return;
    const mine = {};
    pressed = mine;
    notHanded = undefined;
    deps.refresh();
    /** What was running, as it was before it was paused. */
    let task: Task | undefined;
    const came = await deps.safe.handOver(() => {
      if (pressed !== mine) return undefined;
      kit.flush();
      keepName();
      const before = all.read();
      task = running(before.tasks);
      if (task) all.write(pause(before, task.id, deps.now()).state);
      return forChild(view(), nickname());
    });
    const stayed = pressed === mine;
    if (stayed) pressed = undefined;
    if (came === 'done' || came === 'gone') return;
    // Still here, so what was being done goes on as it was.
    const was = task;
    if (was) {
      const state = all.read();
      all.write({ ...state, tasks: state.tasks.map((held) => (held.id === was.id ? was : held)) });
    }
    if (!stayed) return;
    notHanded = came === 'notLoaded' ? F.handNotLoaded : F.handNotSaved;
    deps.refresh();
    deps.announce(notHanded);
  }

  /**
   * Under the parent's own tools. With no passcode there would be no way to stop a child
   * leaving. It is the page's main button only once there is something here to show them.
   */
  function handing(): HTMLElement {
    const about = (id: string, text: string) => h('p', { class: 't-meta soft', id, text });
    if (!deps.safe.on()) {
      const set = button('pill ash', 'm-passcode', F.setCode, () =>
        deps.onPush({ kind: 'passcode' }),
      );
      set.setAttribute('aria-describedby', 'k-hand-line');
      return h('div', { class: 'handing' }, set, about('k-hand-line', F.needCode));
    }
    // Here by the time it is pressed.
    deps.safe.readyToHand();
    const { routines, pair, stars } = forChild(view(), '');
    const something = routines.length > 0 || pair !== undefined || stars > 0;
    const look = something && !pressed ? 'pill white' : 'pill ash';
    const hand = button(look, 'k-hand', F.handOver(nickname()), () => void handOver());
    if (pressed) hand.setAttribute('aria-disabled', 'true');
    hand.setAttribute('aria-describedby', 'k-hand-line');
    return h(
      'div',
      { class: 'handing' },
      hand,
      notHanded === undefined ? null : about('k-hand-not', notHanded),
      about('k-hand-line', F.handLine),
      running(all.read().tasks) ? about('k-hand-task', F.handPauses) : null,
    );
  }

  // ------------------------------------------------------------ the child's page

  /** Whether a row on the page is open as it stands, whoever opened it (left.ts may have). */
  const isOpen = (row: string): boolean =>
    document.getElementById(`l-more-${row}`)?.getAttribute('aria-expanded') === 'true';
  /** The two tools an older child's page folds away, once somebody has turned that row. */
  let younger: boolean | undefined;

  function childPage(): Built {
    const { routines, firstThen, chart } = view();
    const band = rules.childOf(all.read(), id)?.ageBand;
    const older = band === OLDER_BAND;
    const unfolded = younger ?? (firstThen !== undefined || chart !== undefined);
    const open = (kind: 'familyNotes' | 'familyRoutines' | 'familyPair' | 'familyChart') => () => {
      // Back from one of the two is to its own row, whatever became of it there.
      if (older && (kind === 'familyPair' || kind === 'familyChart')) younger = true;
      deps.onPush({ kind, id });
    };
    const remove = button('textbtn', 'k-family-remove', F.remove(nickname()), () =>
      deps.onSheet('logFamilyRemove', kit.today(), 'k-family-remove'),
    );
    const called = (text: string): void => {
      title.textContent = text;
      const hand = (built.nodes[1] as HTMLElement).querySelector('#k-hand');
      if (hand) hand.textContent = F.handOver(text);
      remove.textContent = F.remove(text);
    };
    const name = wordsField({ id: 'k-family-called', label: F.called }, (text) => {
      if (text.trim() !== '') called(text.trim());
      kit.later('k-family-called', (state) => state);
      renaming = text;
    });
    name.set(nickname());
    limit(name.el);
    name.el.addEventListener('focusout', keepName);
    neverEmpty(name.el, () => {
      name.set(nickname());
      called(nickname());
    });
    const age = chips({ id: 'k-family-age', label: F.age, options: AGE_BANDS }, (value) => {
      if (value === undefined) return;
      keepName();
      const change = rules.setBand(all.read(), id, value);
      all.write(change.state);
      deps.announce(LOG.saved);
      age.set(value);
    });
    age.set(band);
    const pairRow = kit.row(
      'm-familyPair',
      NAMES.pair,
      firstThen ? F.pair(firstThen.first, firstThen.then) : P.none,
      open('familyPair'),
    );
    const chartRow = kit.row(
      'm-familyChart',
      NAMES.chart,
      chart ? soFar(chart) : C.none,
      open('familyChart'),
    );
    const built = pageOf(
      'family-child',
      nickname(),
      h(
        'ul',
        { class: 'llist under', 'data-list': true },
        kit.row('m-familyNotes', NAMES.notes, F.notesLine, open('familyNotes')),
        kit.row(
          'm-familyRoutines',
          NAMES.routines,
          routines.routines.length === 0
            ? F.noRoutines
            : dotted(...routines.routines.map((routine) => routine.title)),
          open('familyRoutines'),
        ),
        ...(older
          ? [
              kit.row('fr-older', OLDER.title, undefined, () =>
                deps.onPush({ kind: 'familyRead', id: 'older' }),
              ),
            ]
          : [pairRow, chartRow]),
      ),
      older
        ? h(
            'div',
            { class: 'folds next' },
            ...kit.fold({
              id: 'younger',
              title: F.younger,
              open: unfolded,
              onTurn: () => (younger = isOpen('younger')),
              parts: [h('ul', { class: 'llist', 'data-list': true }, pairRow, chartRow)],
            }),
          )
        : null,
      handing(),
      h(
        'div',
        { class: 'folds' },
        ...kit.fold({
          id: 'child',
          title: F.naming,
          // An age chosen in it draws the page again, and it stays as it was.
          open: isOpen('child'),
          parts: [name.el, age.el, remove],
        }),
      ),
    );
    const title = (built.nodes[1] as HTMLElement).querySelector('h1')!;
    return built;
  }

  /** What stands in the field for the child's name, until it is kept. */
  let renaming: string | undefined;
  function keepName(): void {
    if (renaming === undefined) return;
    const text = renaming;
    renaming = undefined;
    all.write(rules.nameChild(all.read(), id, text));
  }

  // ------------------------------------------------------------ what was noticed

  /** Where it happened. One of the five is always chosen. */
  function whereField(value: string, onWhere: (value: string) => void): HTMLElement {
    const where = chips({ id: 'k-where', label: NOTED.where, options: WHERE }, (chosen) => {
      if (chosen === undefined) return;
      onWhere(chosen);
      where.set(chosen);
    });
    where.set(value);
    return where.el;
  }

  function notesPage(): Built {
    const notes = rules.notesOf(view());
    const what = draft('note-what', NOTED.what, NOTED.whatHint);
    const before = draft('note-before', NOTED.before, NOTED.beforeHint);
    const helped = draft('note-helped', NOTED.helped, NOTED.helpedHint);
    // Where and when are kept with what happened, from its first letter, and only with it.
    // Words finished tomorrow are still about today, and a place or a day chosen under a
    // note already saved is not waiting for the next one.
    const begun = what.read() !== '';
    let place = (begun && typedIn(view(), 'note-where')) || WHERE[0].v;
    const where = whereField(place, (value) => {
      place = value;
      tools.choose('note-where', value);
    });
    const when = tools.draftDay('note-when', NOTED.when, begun);
    what.el.addEventListener('input', () =>
      kit.later('note-with', (state) =>
        typeIn(typeIn(state, 'note-where', place), 'note-when', when.read()),
      ),
    );
    const need = needs('k-need', NOTED.needWhat);
    return pageOf(
      'family-notes',
      NAMES.notes,
      helper(F.noteLead),
      notes.length === 0 ? helper(F.noteHow) : null,
      h('div', { class: 'questions kitform', 'data-list': 'questions' }, what.el, where, when.el),
      // Over Save, because it is saved with the rest: words typed in it once the note was
      // saved would wait here for the next one.
      h(
        'div',
        { class: 'folds', 'data-list': 'questions' },
        ...kit.fold({
          id: 'more',
          ...F.noteMore,
          parts: [before.el, helped.el],
          open: before.read() !== '' || helped.read() !== '',
        }),
      ),
      h(
        'div',
        { class: 'acts' },
        button('pill white', 'k-add', KIT.save, () => {
          if (what.read() === '') {
            need.say();
            what.focus();
            return;
          }
          kit.flush();
          kit.change((state) =>
            rules.addNote(
              state,
              when.read(),
              {
                where: place,
                what: what.read(),
                before: before.read(),
                helped: helped.read(),
              },
              deps.now(),
            ),
          );
        }),
      ),
      need.el,
      ...sure('A', notes.length > 0),
      ...(notes.length === 0
        ? []
        : [
            h(
              'ul',
              { class: 'llist after', 'data-list': true },
              kit.row('m-familySheet', NAMES.sheet, F.sheetLine, () =>
                deps.onPush({ kind: 'familySheet', id }),
              ),
            ),
          ]),
      heading(NOTED.listTitle, 'g-had'),
      notes.length === 0
        ? helper(NOTED.empty)
        : h(
            'ul',
            { class: 'llist notes', 'data-list': true, 'aria-labelledby': 'g-had' },
            ...notes.map((note) =>
              kit.row(
                `n-${note.id}`,
                dotted(
                  shortDated(note.date, kit.today()),
                  WHERE_LABELS.get(note.where) ?? note.where,
                ),
                describe(note).map((text) => h('span', { class: 'ln', text })),
                () => deps.onPush({ kind: 'familyNote', id, of: note.id }),
              ),
            ),
          ),
    );
  }

  /** One of them, on a page of its own: the same questions, kept as they are changed. */
  function notePage(of: string): Built {
    const note = rules.noteOf(view(), of);
    if (note === undefined) return notesPage();
    const words = (field: 'what' | 'before' | 'helped', label: string, placeholder: string) => {
      const built = wordsField({ id: `k-note-${field}`, label, placeholder }, (text) =>
        kit.later(`note-${field}`, (state) => rules.changeNote(state, of, { [field]: text })),
      );
      built.set(note[field]);
      if (field === 'what') neverEmpty(built.el, () => built.set(rules.noteOf(view(), of)?.what));
      return built.el;
    };
    const title = () => dated(rules.noteOf(view(), of)?.date ?? note.date, kit.today());
    // The page is not drawn again for a new day: a date typed is one at each of its digits,
    // and the next digit belongs in the same field. One Undo takes back all of them.
    const when = tools.dayField(NOTED.when, note.date, (to) =>
      kit.change((state, since) => rules.moveNote(state, of, to, deps.now(), since as rules.View), {
        key: `note-when ${of}`,
      }),
    );
    const built = pageOf(
      'family-note',
      title(),
      helper(LOG.asYouGo),
      h(
        'div',
        { class: 'questions kitform', 'data-list': 'questions' },
        words('what', NOTED.what, NOTED.whatHint),
        whereField(note.where, (where) =>
          kit.change((state) => ({
            state: rules.changeNote(state, of, { where }),
            announce: LOG.saved,
          })),
        ),
        when.el,
        words('before', NOTED.before, NOTED.beforeHint),
        words('helped', NOTED.helped, NOTED.helpedHint),
      ),
      h(
        'div',
        { class: 'acts' },
        button('textbtn', 'k-note-remove', NOTED.remove, () => {
          kit.change((state) => rules.removeNote(state, rules.noteOf(state, of) ?? note));
          deps.onTitle();
        }),
      ),
    );
    const head = (built.nodes[1] as HTMLElement).querySelector('h1')!;
    return {
      ...built,
      patch() {
        const now = rules.noteOf(view(), of);
        if (now === undefined) return;
        when.show(now.date);
        if (head.textContent !== title()) head.textContent = title();
      },
    };
  }

  // ------------------------------------------------------------ the sheet to take

  let days: RangeChoice = 30;
  let failed = false;
  let sheet: ReturnType<NonNullable<ReturnType<typeof loadedReport>>['notesSheet']> | undefined;
  const report = () => (sheet ??= loadedReport()?.notesSheet(deps, kit));

  function bringReport(): void {
    if (loadedReport()) return;
    const came = (lost: boolean) => () => {
      failed = lost;
      deps.refresh();
    };
    void loadReport().then(came(false), came(true));
  }

  const sheetPage = (): Built =>
    report()?.page(view(), nickname(), days, () =>
      deps.onSheet('logFamilyDays', kit.today(), 'p-days'),
    ) ?? pageOf('log-sheet', F.sheetOf(nickname()), failed ? helper(NOT_LOADED) : null);

  // ------------------------------------------------------------ routines

  /** When it happens: a time, or after something else. Neither has to be chosen. */
  function whenPart(routine: Routine): HTMLElement[] {
    const { anchor } = routine;
    // Each keeps what it holds while the other is chosen. What is chosen is what is kept,
    // and while it is still empty that is nothing: not the other, which is no longer shown.
    const holds = {
      time: anchor?.kind === 'time' ? anchor.time : '',
      event: anchor?.kind === 'event' ? anchor.text : '',
    };
    const anchorOf = (kind: keyof typeof holds): Routine['anchor'] =>
      holds[kind] === ''
        ? undefined
        : kind === 'time'
          ? { kind, time: holds.time }
          : { kind, text: holds.event };
    const set = (next: Routine['anchor']): void =>
      kit.change((state) => ({
        state: rules.setAnchor(state, routine.id, next),
        announce: LOG.saved,
      }));
    const time = timePill('k-at-time', F.whenTime, (value) => {
      holds.time = value;
      set(anchorOf('time'));
      time.set(value);
    });
    time.set(holds.time || undefined);
    const after = wordsField(
      { id: 'k-after', label: F.whenEvent, placeholder: F.whenEventHint },
      (text) => {
        holds.event = text.trim();
        kit.later('k-after', (state) => rules.setAnchor(state, routine.id, anchorOf('event')));
      },
    );
    after.set(holds.event || undefined);
    const parts = {
      time: followUps(valueRow('k-at-time', F.whenTime, time.el)),
      event: followUps(after.el),
    };
    const which = chips({ id: 'k-when', label: F.when, options: F.whenOptions }, (value) => {
      show(value);
      if (value === undefined) {
        holds.time = holds.event = '';
        time.set(undefined);
        after.set(undefined);
      }
      set(value === undefined ? undefined : anchorOf(value as keyof typeof holds));
    });
    const show = (value: string | undefined): void => {
      which.set(value);
      parts.time.hidden = value !== 'time';
      parts.event.hidden = value !== 'event';
    };
    show(anchor?.kind);
    return [which.el, parts.time, parts.event];
  }

  const editor = routineEditor(deps, kit, tools, {
    name: F.routineName,
    placeholder: F.routineExample,
    adding: F.addFirst,
    naming: F.routineNaming,
    page: (of) => ({ kind: 'familyRoutine', id, of }),
    more: whenPart,
  });

  /** To the page that prints them, once there is a step to print. */
  const printRow = (): HTMLElement =>
    h(
      'ul',
      { class: 'llist after', 'data-list': true },
      kit.row('m-familySchedule', NAMES.schedule, F.scheduleLine, () =>
        deps.onPush({ kind: 'familySchedule', id }),
      ),
    );

  function routinesPage(): Built {
    const held = view().routines.routines;
    const add = (): void => deps.onPush({ kind: 'familyNewRoutine', id });
    return pageOf(
      'family-routines',
      NAMES.routines,
      helper(F.routinesLead),
      ...(held.length === 0
        ? [h('div', { class: 'acts' }, button('pill white', 'r-new', F.makeRoutine, add))]
        : [
            h(
              'ul',
              { class: 'llist under', 'data-list': true },
              ...held.map((routine) =>
                kit.row(
                  `rt-${routine.id}`,
                  routine.title,
                  dotted(steps(routine), whenOf(routine)),
                  () => deps.onPush({ kind: 'familyRoutine', id, of: routine.id }),
                ),
              ),
            ),
            h(
              'button',
              { class: 'addstep', type: 'button', id: 'r-new', onclick: add },
              icon('plus', 24),
              h('span', { text: T.newRoutine }),
            ),
          ]),
      ...sure('C', held.length > 0),
      // With no step in any of them the paper would be a name.
      held.some((routine) => routine.steps.length > 0) ? printRow() : null,
    );
  }

  /** Its steps in order. Nothing here is started or ticked (answer 120). */
  function routinePage(of: string): Built {
    const routine = view().routines.routines.find((held) => held.id === of);
    if (routine === undefined) return routinesPage();
    if (editor.changing(of)) return editor.changePage(routine);
    const when = whenOf(routine);
    return pageOf(
      'routine',
      routine.title,
      when === undefined ? null : helper(when),
      routine.steps.length === 0
        ? helper(F.addFirst)
        : h(
            'ol',
            { class: 'rsteps' },
            ...routine.steps.map((step, index) =>
              h(
                'li',
                {},
                mark(false, index + 1),
                h('span', { class: 's', text: step.title }),
                step.minutes === undefined
                  ? null
                  : h('span', { class: 'sm', text: KIT.minutes(step.minutes) }),
              ),
            ),
          ),
      h(
        'div',
        { class: 'acts' },
        button(routine.steps.length === 0 ? 'pill white' : 'pill ash', 'r-change', R.change, () =>
          editor.change(of),
        ),
      ),
      routine.steps.length === 0 ? null : printRow(),
    );
  }

  const schedule = scheduleOf(kit);
  const onPaper = () => ({ nickname: nickname(), routines: view().routines.routines });

  // ------------------------------------------------------------ first and then

  function pairPage(): Built {
    const pair = view().firstThen;
    const first = draft('pair-first', P.first, P.firstPlaceholder, pair?.first);
    const then = draft('pair-then', P.then, P.thenPlaceholder, pair?.then);
    const need = needs('k-need', P.needBoth);
    const save = [
      h(
        'div',
        { class: 'acts' },
        button('pill white', 'k-pair', KIT.save, () => {
          const given = { first: first.read(), then: then.read() };
          if (given.first === '' || given.then === '') {
            need.say();
            (given.first === '' ? first : then).focus();
            return;
          }
          kit.flush();
          kit.change((state) => rules.setPair(state as rules.View, given));
          // Saved as it was, the page is not drawn again: the form still folds away.
          const turn = document.getElementById('l-more-pair');
          if (turn?.getAttribute('aria-expanded') === 'true') turn.click();
          deps.onTitle();
        }),
        pair === undefined
          ? null
          : button('textbtn', 'k-pair-clear', P.clear, () => {
              kit.change((state) => rules.clearPair(state as rules.View));
              deps.onTitle();
            }),
      ),
      need.el,
    ];
    if (pair === undefined) {
      return pageOf(
        'family-pair',
        NAMES.pair,
        helper(`${F.pairLine} ${F.pairHow}`),
        h('div', { class: 'questions kitform', 'data-list': 'questions' }, first.el, then.el),
        ...save,
        ...sure('C', false),
      );
    }
    return pageOf(
      'family-pair',
      NAMES.pair,
      helper(F.pairLine),
      h(
        'dl',
        { class: 'pair' },
        h('div', {}, h('dt', { text: P.first }), h('dd', { text: pair.first })),
        h('div', {}, h('dt', { text: P.then }), h('dd', { text: pair.then })),
      ),
      h(
        'div',
        { class: 'folds', 'data-list': 'questions' },
        ...kit.fold({
          id: 'pair',
          title: R.change,
          // Words half typed are not folded away.
          open: first.read() !== pair.first || then.read() !== pair.then,
          parts: [first.el, then.el, ...save],
        }),
      ),
    );
  }

  // ------------------------------------------------------------ the star chart

  /** Once the goal is reached it is out of nothing, so what is said is how many there are. */
  const soFar = (chart: NonNullable<rules.View['chart']>): string =>
    chart.goal !== undefined && !reachedGoal(chart)
      ? F.soFar(chart.points, chart.goal)
      : chart.points === 0
        ? F.noStars
        : F.stars(chart.points);

  /** What earns one, how many, and the reward: the same fields to set it up and to change it. */
  function chartForm(chart: rules.View['chart']): { parts: HTMLElement[]; save: HTMLElement[] } {
    const held = {
      earns: chart?.earns ?? '',
      goal: chart?.goal === undefined ? '' : String(chart.goal),
      reward: chart?.reward ?? '',
    };
    const typed = (field: keyof typeof held) => typedIn(view(), `chart-${field}`) || held[field];
    const given = { earns: typed('earns'), goal: typed('goal'), reward: typed('reward') };
    const take = (field: keyof typeof held) => (text: string) => {
      given[field] = text;
      kit.later(`chart-${field}`, (state) => typeIn(state, `chart-${field}`, text));
    };
    const earns = wordsField(
      { id: 'k-earns', label: C.earns, placeholder: C.earnsPlaceholder },
      take('earns'),
    );
    const goal = numberField({ id: 'k-goal', class: 'vnum' }, take('goal'));
    const reward = wordsField(
      { id: 'k-reward', label: C.reward, placeholder: C.rewardPlaceholder },
      take('reward'),
    );
    earns.set(given.earns);
    goal.set(given.goal);
    reward.set(given.reward);
    const need = needs('k-need', C.needEarns);
    return {
      parts: [earns.el, valueRow('k-goal', C.goal, goal.el), reward.el],
      save: [
        h(
          'div',
          { class: 'acts' },
          button(chart ? 'pill ash' : 'pill white', 'k-chart', KIT.save, () => {
            if (given.earns.trim() === '') {
              need.say();
              document.getElementById('k-earns')?.focus();
              return;
            }
            kit.flush();
            kit.change((state) => rules.setChart(state as rules.View, given));
            deps.onTitle();
          }),
        ),
        need.el,
      ],
    };
  }

  function chartPage(): Built {
    const { chart } = view();
    const form = chartForm(chart);
    if (chart === undefined) {
      return pageOf(
        'family-chart',
        NAMES.chart,
        helper(C.sub),
        h('div', { class: 'questions kitform', 'data-list': 'questions' }, ...form.parts),
        ...form.save,
        ...sure('C', false),
      );
    }
    const { points } = chart;
    // At the goal the next thing is the next chart. Another star can still be given.
    const reached = reachedGoal(chart);
    const again = button(reached ? 'pill white' : 'textbtn', 'k-again', C.startAgain, () =>
      deps.onSheet('logFamilyAgain', kit.today(), 'k-again'),
    );
    return pageOf(
      'family-chart',
      NAMES.chart,
      helper(C.sub),
      h(
        'div',
        { class: 'starbox' },
        h('h2', { text: F.chartOf(nickname()) }),
        chart.earns === '' ? null : helper(F.chartFor(chart.earns)),
        points === 0
          ? null
          : h(
              'p',
              { class: 'stars', role: 'img', 'aria-label': F.stars(points) },
              ...Array.from({ length: Math.min(points, MOST_STARS) }, () =>
                h('span', { class: 'star' }),
              ),
            ),
        h('p', { class: 'starcount', text: soFar(chart) }),
        chart.reward === undefined ? null : helper(F.theReward(chart.reward)),
        reached ? helper(C.reached) : null,
      ),
      h(
        'div',
        { class: 'acts' },
        reached ? again : null,
        button(reached ? 'pill ash' : 'pill white', 'k-star', C.award, () =>
          kit.change((state) => rules.giveStar(state as rules.View)),
        ),
      ),
      h(
        'div',
        { class: 'folds', 'data-list': 'questions' },
        ...kit.fold({
          id: 'chart',
          title: F.chartChange,
          line: F.chartChangeLine,
          open: false,
          parts: [...form.parts, ...form.save],
        }),
      ),
      points === 0 || reached ? null : again,
      helper(C.neverTakes),
    );
  }

  // ------------------------------------------------------------ all of them

  type ChildPage = Extract<FamilyPage, { id: string }>;

  return {
    page(page: ChildPage): Built {
      switch (page.kind) {
        case 'familyNotes':
          return notesPage();
        case 'familyNote':
          return notePage(page.of);
        case 'familySheet':
          return sheetPage();
        case 'familyRoutines':
          return routinesPage();
        case 'familyNewRoutine':
          return editor.newPage();
        case 'familyRoutine':
          return routinePage(page.of);
        case 'familySchedule':
          return schedule.page(deps.from(), onPaper());
        case 'familyPair':
          return pairPage();
        case 'familyChart':
          return chartPage();
        default:
          return childPage();
      }
    },

    pageKey(page: ChildPage): unknown {
      const { observations, routines, firstThen, chart } = view();
      const today = kit.today();
      switch (page.kind) {
        case 'familyNotes':
          return [today, observations];
        // What is typed on the page is already on it, and so is the day.
        case 'familyNote':
          return [today, rules.noteOf(view(), page.of) !== undefined];
        case 'familySheet':
          return [today, report() !== undefined, failed, days, observations, nickname()];
        case 'familyRoutine': {
          const routine = routines.routines.find((held) => held.id === page.of);
          return editor.changing(page.of)
            ? ['change', routine?.steps.map((step) => step.id)]
            : routine;
        }
        case 'familyNewRoutine':
          return null;
        case 'familyRoutines':
        case 'familySchedule':
          return [routines, nickname()];
        case 'familyPair':
          return firstThen;
        case 'familyChart':
          return [chart, nickname()];
        default:
          return [
            routines,
            firstThen,
            chart,
            rules.childOf(all.read(), id)?.ageBand,
            deps.safe.on(),
            running(all.read().tasks)?.id,
            notHanded,
            pressed !== undefined,
          ];
      }
    },

    sheet(kind: FamilySheet, given: Omit<ShellProps, 'title' | 'onClose'>): Built {
      const props = (title: string): ShellProps => ({
        ...given,
        title,
        onClose: deps.onCloseSheet,
      });
      if (kind === 'logFamilyRemove') {
        return shell(props(F.remove(nickname())), 'delete', [
          h('p', { class: 'ts-line t-meta', text: F.removeAsk(nickname()) }),
          button('pill quiet pad', 'k-family-gone', F.removeYes, () => {
            deps.onCloseSheet('close');
            deps.drop();
            renaming = undefined;
            const gone = rules.removeChild(all.read(), id);
            all.write(gone.state);
            deps.onTitle();
            if (gone.announce !== undefined) deps.announce(gone.announce);
          }),
        ]);
      }
      if (kind === 'logFamilyAgain') {
        return shell(props(F.againAsk), 'delete', [
          h('p', { class: 'ts-line t-meta', text: F.againLine }),
          button('pill quiet pad', 'k-again-yes', C.startAgain, () => {
            deps.onCloseSheet('close');
            kit.change((state) => rules.chartAgain(state as rules.View));
            deps.onTitle();
          }),
        ]);
      }
      const list = optionRows(
        'ts-title',
        F.ranges.map(({ choice, text }) => ({ id: `d-c-${choice}`, text, value: String(choice) })),
        (value) => {
          days = F.ranges.find((range) => String(range.choice) === value)?.choice ?? days;
          deps.onCloseSheet('close');
          deps.refresh();
        },
      );
      list.set(String(days));
      return shell(props(F.days), 'cover', [list.el]);
    },

    flush(): void {
      kit.flush();
      keepName();
    },

    /** Said at each draw: the page of this child's that is open, if one is. */
    onPage(page: ChildPage | undefined, arrived: boolean): void {
      if (arrived && page?.kind === 'familySheet') bringReport();
      if (page?.kind !== 'familyChild') {
        keepName();
        notHanded = undefined;
        pressed = undefined;
      }
      editor.onPage(page?.kind === 'familyRoutine' ? page.of : undefined);
      const open = page !== undefined && rules.childOf(all.read(), id) !== undefined;
      // Asked for here as well as by the page, which may have been drawn before it came.
      report()?.onPaper(open && page.kind === 'familySheet' ? view() : undefined, days);
      schedule.onPaper(open && page.kind === 'familySchedule' ? onPaper() : undefined);
    },
  };
}

/** The band whose own page is to read, and for whom the last two tools are folded away. */
const OLDER_BAND: AgeBand = '12-17';

/** As many as are drawn. The words under them say how many there are. */
const MOST_STARS = 100;

/** The longest a nickname may be (src/kernel/family/profiles.ts). */
const LONGEST = '40';
const limit = (el: HTMLElement): void =>
  el.querySelector('textarea')?.setAttribute('maxlength', LONGEST);

export function familyBook(deps: LogDeps): FamilyBook {
  const kit = dayKit(deps);
  const tools = toolkit(deps, kit);
  const { helper, heading, button } = tools;
  const reading = readingPages(deps, kit, tools);

  const books = new Map<string, Child>();
  function bookOf(id: string): Child {
    const held = books.get(id) ?? childBook(deps, id);
    books.set(id, held);
    return held;
  }

  // ------------------------------------------------------------ the children

  /** A name and an age, and Add. */
  function newChild(onAdded: (id: string) => void): HTMLElement[] {
    const name = tools.draft('family-name', F.called, F.calledExample);
    limit(name.el);
    const band = () => typedIn(deps.read(), 'family-age') || rules.FIRST_BAND;
    const age = chips({ id: 'k-family-age', label: F.age, options: AGE_BANDS }, (value) => {
      if (value === undefined) return;
      tools.choose('family-age', value);
      age.set(value);
    });
    age.set(band());
    const need = tools.needs('k-need', F.needName);
    const add = (): void => {
      kit.flush();
      const made = rules.addChild(deps.read(), name.read(), band(), deps.now());
      if (made === undefined) {
        need.say();
        name.focus();
        return;
      }
      deps.write(made.state);
      onAdded(made.id);
      // Their name in the list redrew this page, and what was pressed went with it.
      deps.onTitle();
    };
    name.el.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' || composing(event)) return;
      event.preventDefault();
      add();
    });
    return [
      h(
        'div',
        { class: 'questions kitform', 'data-list': 'questions' },
        h('div', {}, name.el, h('p', { class: 'hint13', text: F.calledHint })),
        age.el,
      ),
      h('div', { class: 'acts' }, button('pill white', 'k-family-add', F.add, add)),
      need.el,
      helper(F.only),
    ];
  }

  function pageOf(key: string, title: string, ...body: Node[]): Built {
    const built = kit.pageOf(key, kit.header(deps.from()), kit.titleOf(title), ...body);
    kit.watchTyping(built.nodes[1] as HTMLElement, () => {});
    return built;
  }

  function familyPage(): Built {
    const children = rules.childrenOf(deps.read());
    return pageOf(
      'family',
      TOOLS.names.family,
      helper(F.line),
      ...(children.length === 0
        ? newChild((id) => deps.onPush({ kind: 'familyChild', id }))
        : [
            heading(F.children, 'g-children'),
            h(
              'ul',
              { class: 'llist', 'data-list': true, 'aria-labelledby': 'g-children' },
              ...children.map((child) =>
                kit.row(`c-${child.id}`, child.nickname, AGE_BAND_LABELS.get(child.ageBand), () =>
                  deps.onPush({ kind: 'familyChild', id: child.id }),
                ),
              ),
            ),
            h(
              'button',
              {
                class: 'addstep',
                type: 'button',
                id: 'm-familyNew',
                onclick: () => deps.onPush({ kind: 'familyNew' }),
              },
              icon('plus', 24),
              h('span', { text: NAMES.newChild }),
            ),
          ]),
      heading(F.toRead, 'g-read'),
      reading.list('g-read'),
    );
  }

  let last: FamilyPage | undefined;

  return {
    page(page) {
      if (page.kind === 'family') return familyPage();
      if (page.kind === 'familyRead') return reading.page(page.id);
      if (page.kind === 'familyNew') {
        return pageOf(
          'family-new',
          NAMES.newChild,
          ...newChild((id) => deps.onReplace({ kind: 'familyChild', id })),
        );
      }
      return bookOf(page.id).page(page);
    },
    pageKey(page) {
      if (page.kind === 'family') {
        return rules
          .childrenOf(deps.read())
          .map((child) => [child.id, child.nickname, child.ageBand]);
      }
      if (page.kind === 'familyRead' || page.kind === 'familyNew') return null;
      return bookOf(page.id).pageKey(page);
    },
    sheet(kind, props) {
      return bookOf(last !== undefined && 'id' in last ? last.id : '').sheet(kind, props);
    },
    flush() {
      kit.flush();
      for (const book of books.values()) book.flush();
    },
    onPage(page) {
      const arrived = page?.kind !== last?.kind;
      last = page;
      const own = page !== undefined && isChildPage(page) ? page : undefined;
      // The app can open on a page of a child's before anything has asked for the child.
      if (own) bookOf(own.id);
      for (const [id, book] of books) book.onPage(own?.id === id ? own : undefined, arrived);
    },
  };
}
