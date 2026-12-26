// The pages of the tools that keep things and ask for nothing by the day (ADR-058):
// the Focus timer, If-then plans, Mindfulness, Exercise and Preparing for an
// assessment. Each opens ready to use, with what is done first at the top (ADR-059).
// Until it has been used it says how well founded it is, under that and on the same
// page; after that it says so under About this tool. Nothing is counted, and no page says a day was missed.

import type { Changed } from '../../app/actions';
import { clockFacts, startClock, stopClock, type ClockFacts, type Stretch } from '../../app/clocks';
import { allEntries, entriesOn } from '../../app/entries';
import { clock24 } from '../../app/format';
import * as rules from '../../app/kit';
import type { KitTool } from '../../app/kit';
import type { Clock, KitPage } from '../../app/state';
import { LOG } from '../../app/log-words';
import { CLOCK, T, TOOLS, startInsteadSentence } from '../../app/strings';
import { TIER_OF, used } from '../../app/tools';
import { KIT, MOVE, PLANS, PREP, SIT, TIMER } from '../../app/tool-words';
import { running } from '../../domains/tasks';
import { isIsoDate, type IsoDate } from '../../kernel/dates';
import {
  KIND_LABELS,
  KINDS,
  LIMIT_NOTE as MOVE_LIMIT,
  TOOL_STRINGS as MOVED,
} from '../../modules/exercise/strings';
import type { Movement } from '../../modules/exercise/state';
import { PRACTICES, byId, type Practice } from '../../modules/mindfulness/practices';
import type { Session } from '../../modules/mindfulness/state';
import { LIMIT_NOTE as SIT_LIMIT, TOOL_STRINGS as SAT } from '../../modules/mindfulness/strings';
import { FOCUS_STRINGS, INTENTION_STRINGS } from '../../modules/planning/strings';
import { describe, type PreparationEntry } from '../../modules/preparation/entries';
import {
  CHILDHOOD_STRINGS,
  LABELS,
  TOOL_STRINGS as WRITTEN,
  WHERE,
} from '../../modules/preparation/strings';
import { chips, numberField, openPicker, valueRow, wordsField } from '../controls';
import type { Built } from '../frame';
import { bar, h, icon, patchBar } from '../ui';
import { dated, shortDated, tierLines, type DayKit, type LogDeps } from './daykit';
import './toolkit.css';

const LENGTHS = [5, 10, 15, 25, 45] as const;
const BREAK = 5;

/** The pages here. A routine's are in routines.ts, and the sheet to print is with the report's. */
export type ToolkitPage = Exclude<
  KitPage,
  { kind: 'routines' } | { kind: 'routine' } | { kind: 'newRoutine' } | { kind: 'prepSheet' }
>;

export type Toolkit = ReturnType<typeof toolkit>;

/** What every one of these pages is drawn from. */
export function toolkit(deps: LogDeps, kit: DayKit) {
  const helper = (text: string): HTMLElement => h('p', { class: 't-meta soft', text });
  const heading = (text: string, id?: string): HTMLElement =>
    h('h2', { class: 't-label soft sofar', id, text });
  const button = (look: string, id: string, text: string, onclick: () => void): HTMLElement =>
    h('button', { class: look, type: 'button', id, text, onclick });

  /** How sure anybody is, on a tool's page until it has been used. */
  const sure = (id: KitTool): HTMLElement[] =>
    used(deps.read(), id) ? [] : tierLines(TIER_OF[id], LOG.tierProposed);

  /** A tool's own page: its name, what to do with it, and the doing of it. */
  function toolPage(id: KitTool, line: string, ...body: Node[]): Built {
    const built = kit.pageOf(
      `kit-${id}`,
      kit.header(deps.from(), 'logToolMore'),
      kit.titleOf(TOOLS.names[id]),
      helper(line),
      ...body,
    );
    kit.watchTyping(built.nodes[1] as HTMLElement, () => {});
    return built;
  }

  const about = (id: KitTool): HTMLElement =>
    kit.aboutRow('m-evidence', () => deps.onPush({ kind: 'evidence', id }));

  /**
   * Things written down, each with a way to take it out again. What had the finger
   * goes with its row, so focus moves to the next one, or to `after`.
   */
  function itemList(
    items: readonly {
      id: string;
      lines: readonly string[];
      spoken: string;
      gone: () => Changed;
    }[],
    after: string,
    labelledBy?: string,
  ): HTMLElement {
    return h(
      'ul',
      { class: 'qlist', 'data-list': true, 'aria-labelledby': labelledBy },
      ...items.map((item, index) =>
        h(
          'li',
          { class: 'question', 'data-row': true },
          h(
            'div',
            { class: 'qtext' },
            ...item.lines.map((text, at) =>
              at === 0 ? h('span', { class: 'ln', text }) : h('small', { class: 'ln', text }),
            ),
          ),
          h('button', {
            class: 'qremove',
            type: 'button',
            id: `x-${item.id}`,
            'aria-label': KIT.removeWhat(item.spoken),
            text: KIT.remove,
            onclick: () => {
              const next = items[index + 1] ?? items[index - 1];
              kit.change(item.gone);
              document
                .getElementById(next === undefined ? after : `x-${next.id}`)
                ?.focus({ preventScroll: true });
            },
          }),
        ),
      ),
    );
  }

  /**
   * A field whose words are kept as they are typed, until they are added. It begins with
   * what is `held` already, where it is for changing that.
   */
  function draft(
    field: string,
    label: string,
    placeholder?: string,
    held = '',
  ): { el: HTMLElement; read: () => string; focus: () => void } {
    const id = `k-${field}`;
    let text = rules.typedIn(deps.read(), field) || held;
    const built = wordsField(
      { id, label, ...(placeholder === undefined ? {} : { placeholder }) },
      (typed) => {
        text = typed;
        kit.later(id, (state) => rules.typeIn(state, field, typed));
      },
    );
    built.set(text);
    return {
      el: built.el,
      read: () => text.trim(),
      focus: () => document.getElementById(id)?.focus(),
    };
  }

  /** Where something cannot be added yet: said once, beside the button, when it is pressed. */
  function needs(id: string, text: string): { el: HTMLElement; say: () => void } {
    const el = h('p', { class: 't-meta soft', id, hidden: true, text });
    return {
      el,
      say() {
        el.hidden = false;
        deps.announce(text);
      },
    };
  }

  /** A day already gone by, or today. A year being typed is a date at each of its digits. */
  const mayHaveBeen = (value: string, today: IsoDate): value is IsoDate =>
    isIsoDate(value) && value >= '1900' && value <= today;

  // ------------------------------------------------------------ the clock

  const facts = (): ClockFacts | undefined => clockFacts(deps.read(), deps.now());

  /** What starting a clock would stop, if there is something. */
  function instead(): HTMLElement | null {
    const state = deps.read();
    const task = running(state.tasks);
    const { clock } = state.bench;
    const title = task?.title ?? (clock && (clock.what ?? TOOLS.names[clock.tool]));
    return title === undefined ? null : helper(startInsteadSentence(title, undefined));
  }

  const start = (clock: Omit<Clock, 'startedAt'>): void => {
    kit.flush();
    const words = FOCUS_STRINGS;
    kit.change((state) => ({
      state: startClock(state, clock, deps.now()),
      announce: clock.rest
        ? words.onBreak
        : clock.tool === 'timer'
          ? clock.what === undefined
            ? words.focusingNothing
            : words.focusing(clock.what)
          : `${T.start}.`,
    }));
    deps.onTitle();
  };

  /** Put away, with six seconds to find it was not meant. */
  function stop(): void {
    kit.change((state) => {
      const { clock } = state.bench;
      if (clock === undefined) return { state };
      const after = stopClock(state, deps.now());
      const written = after.timer !== state.timer;
      const { timer: was } = state;
      const name = clock.rest ? CLOCK.rest : (clock.what ?? TOOLS.names[clock.tool]);
      return {
        state: after,
        announce: `${TIMER.stopped}.`,
        undo: {
          lines: { line1: TIMER.stopped, line2: name },
          name: LOG.undo(TIMER.stopped),
          inverse(later) {
            if (later.bench.clock !== undefined || running(later.tasks)) return later;
            const { timer: _now, ...rest } = later;
            const back = written ? (was === undefined ? rest : { ...rest, timer: was }) : later;
            return { ...back, bench: { ...later.bench, clock } } as typeof later;
          },
          about: [],
        },
      };
    });
    deps.onTitle();
  }

  /**
   * What is running, as Tasks sets a running task (ADR-064): "Now", the words, the bar,
   * and the minutes with when it ends. With no words given, the minutes are the words.
   */
  function clockBlock(
    first: ClockFacts,
    what?: string,
    large = true,
  ): { el: HTMLElement; patch: () => void } {
    const look = (now: ClockFacts) => ({
      state: now.over ? ('over' as const) : ('burn' as const),
      p: deps.byMinute() ? now.left / now.clock.minutes : now.p,
      frozen: false,
    });
    const words = (now: ClockFacts) => (now.over ? CLOCK.up : CLOCK.left(now.left));
    const alone = what === undefined && large;
    const left = h('strong', {
      class: alone ? 't-step' : first.over ? 't-min still' : 't-min',
      text: words(first),
    });
    const theBar = bar('today', look(first));
    const ends = h('span', {
      class: 'rest t-meta',
      text: first.over ? TIMER.upLine : TIMER.ends(first.ends),
    });
    return {
      el: h(
        'div',
        { class: 'nowblock' },
        h(
          'p',
          { class: 'nowline' },
          first.over
            ? h('b', { text: TIMER.finished })
            : h('span', { class: 'nowtag', text: T.now }),
        ),
        what === undefined ? null : h('h2', { class: 't-step', id: 'k-what', text: what }),
        alone ? h('p', { class: 'mins' }, left) : null,
        theBar,
        h('p', { class: 'mins' }, alone ? null : left, ends),
      ),
      patch() {
        const now = facts();
        if (!now) return;
        patchBar(theBar, 'today', look(now));
        if (left.textContent !== words(now)) left.textContent = words(now);
      },
    };
  }

  // ------------------------------------------------------------ the Focus timer

  /** The length chosen on the page, which "Another 10 minutes" goes on using. */
  let length = 10;

  function timerPage(): Built {
    const state = deps.read();
    const own = facts()?.clock.tool === 'timer' ? facts() : undefined;
    const today = entriesOn<Stretch>(state, 'timer', kit.today());
    const done =
      today.length === 0
        ? []
        : [
            heading(T.today, 'g-today'),
            itemList(
              today.map((one) => {
                const what = TIMER.stretch(one.minutes, one.what);
                return {
                  id: one.id,
                  lines: [what, clock24(new Date(one.at))],
                  spoken: what,
                  gone: () => rules.removeEntry(deps.read(), 'timer', kit.today(), one.id, what),
                };
              }),
              own ? 'k-stop' : 'k-start',
              'g-today',
            ),
          ];

    if (own) {
      const { clock } = own;
      const what = clock.what === undefined ? {} : { what: clock.what };
      const again = clock.rest ? length : clock.minutes;
      const block = clockBlock(own, clock.rest ? CLOCK.rest : clock.what);
      const more = () => start({ tool: 'timer', minutes: again, ...what });
      const rest = () => start({ tool: 'timer', minutes: BREAK, rest: true, ...what });
      length = again;
      const built = kit.litPage(
        'kit-timer',
        kit.header(deps.from(), 'logToolMore'),
        'timer',
        TOOLS.names.timer,
        block.el,
        h(
          'div',
          { class: 'acts' },
          ...(own.over
            ? [
                button('pill white', 'k-again', TIMER.again(again), more),
                clock.rest ? null : button('pill ash', 'k-rest', TIMER.takeBreak, rest),
                button('textbtn', 'k-stop', TIMER.finish, stop),
              ]
            : [
                clock.rest ? button('pill white', 'k-again', FOCUS_STRINGS.skipBreak, more) : null,
                button('pill ash', 'k-stop', clock.rest ? TIMER.finish : TIMER.stop, stop),
              ]
          ).filter((node): node is HTMLElement => node !== null),
        ),
        ...done,
        h('ul', { class: 'llist', 'data-list': true }, about('timer')),
      );
      return { ...built, patch: block.patch };
    }

    const what = draft('timer-what', TIMER.what, TIMER.placeholder);
    const lengths = chips(
      {
        id: 'k-length',
        label: TIMER.length,
        options: LENGTHS.map((n) => ({ v: String(n), l: `${n} min` })),
        spoken: ({ v }) => KIT.minutes(Number(v)),
      },
      (value) => {
        // One length is always chosen: a timer with none could not be started.
        if (value !== undefined) length = Number(value);
        lengths.set(String(length));
      },
    );
    lengths.set(String(length));
    return toolPage(
      'timer',
      TOOLS.lines.timer,
      h('div', { class: 'questions kitform' }, what.el, lengths.el),
      h(
        'div',
        { class: 'acts' },
        button('pill white', 'k-start', TIMER.start, () => {
          const text = what.read();
          kit.flush();
          deps.write(rules.typeIn(rules.keepTool(deps.read(), 'timer'), 'timer-what', ''));
          start({ tool: 'timer', minutes: length, ...(text === '' ? {} : { what: text }) });
        }),
      ),
      ...[instead()].filter((node): node is HTMLElement => node !== null),
      helper(TIMER.convention),
      ...sure('timer'),
      ...done,
      h('ul', { class: 'llist', 'data-list': true }, about('timer')),
    );
  }

  // ------------------------------------------------------------ If-then plans

  function plansPage(): Built {
    const I = INTENTION_STRINGS;
    const plans = rules.plansOf(deps.read());
    const cue = draft('plan-cue', PLANS.if, PLANS.ifHint);
    const action = draft('plan-action', PLANS.then, PLANS.thenHint);
    const both = needs('k-need', I.needBoth);
    return toolPage(
      'plans',
      PLANS.line,
      h('div', { class: 'questions kitform' }, cue.el, action.el),
      h(
        'div',
        { class: 'acts' },
        button('pill white', 'k-add', KIT.save, () => {
          if (cue.read() === '' || action.read() === '') {
            both.say();
            (cue.read() === '' ? cue : action).focus();
            return;
          }
          kit.change((state) => rules.addPlan(state, cue.read(), action.read(), deps.now()));
        }),
      ),
      both.el,
      ...sure('plans'),
      heading(PLANS.yours, 'g-plans'),
      plans.length === 0
        ? helper(PLANS.empty)
        : itemList(
            plans.map((plan) => ({
              id: plan.id,
              lines: [PLANS.whole(plan.cue, plan.action)],
              spoken: PLANS.whole(plan.cue, plan.action),
              gone: () => rules.removePlan(deps.read(), plan.id),
            })),
            'k-add',
            'g-plans',
          ),
      h('ul', { class: 'llist', 'data-list': true }, about('plans')),
    );
  }

  // ------------------------------------------------------------ Mindfulness

  /** Days with something in them, newest first, each thing with its way out. */
  function history(
    title: string,
    tool: 'mindfulness' | 'exercise',
    after: string,
    items: readonly { id: string; date: IsoDate; what: string; note?: string }[],
  ): HTMLElement[] {
    if (items.length === 0) return [];
    return [
      heading(title, 'g-had'),
      itemList(
        items.map(({ id, date, what, note }) => ({
          id,
          lines: [
            what,
            ...(note === undefined || note === '' ? [] : [note]),
            shortDated(date, kit.today()),
          ],
          spoken: `${what}, ${shortDated(date, kit.today())}`,
          gone: () => rules.removeEntry(deps.read(), tool, date, id, what),
        })),
        after,
        'g-had',
      ),
    ];
  }

  function sitPage(): Built {
    return toolPage(
      'mindfulness',
      SIT.line,
      h(
        'ul',
        { class: 'llist', 'data-list': true },
        ...PRACTICES.map((one) =>
          kit.row(
            `pr-${one.id}`,
            one.name,
            // Its name may say how long it is already.
            one.id === 'three-minutes' ? one.about : `${KIT.minutes(one.minutes)}. ${one.about}`,
            () => deps.onPush({ kind: 'practice', id: one.id }),
          ),
        ),
      ),
      ...sure('mindfulness'),
      ...history(
        SAT.history,
        'mindfulness',
        `pr-${PRACTICES[0]!.id}`,
        allEntries<Session>(deps.read(), 'mindfulness').map((one) => ({
          id: one.id,
          date: one.date,
          what: `${byId(one.practice)?.name ?? one.practice}, ${KIT.minutes(one.minutes)}`,
        })),
      ),
      h('ul', { class: 'llist', 'data-list': true }, about('mindfulness')),
    );
  }

  function practicePage(one: Practice): Built {
    const now = facts();
    const own = now?.clock.practice === one.id ? now : undefined;
    const steps = h('ol', { class: 'kitsteps' }, ...one.steps.map((text) => h('li', { text })));
    if (own) {
      const block = clockBlock(own, undefined, false);
      return {
        ...kit.litPage(
          'practice',
          kit.header(deps.from()),
          'mindfulness',
          one.name,
          block.el,
          steps,
          h(
            'div',
            { class: 'acts' },
            button('pill white', 'k-did', SAT.log, () => did(one)),
            button('pill ash', 'k-stop', TIMER.stop, stop),
          ),
        ),
        patch: block.patch,
      };
    }
    return kit.pageOf(
      'practice',
      kit.header(deps.from()),
      kit.titleOf(one.name),
      helper(one.about),
      steps,
      h(
        'div',
        { class: 'acts' },
        button('pill white', 'k-start', SIT.start, () => {
          deps.write(rules.keepTool(deps.read(), 'mindfulness'));
          start({ tool: 'mindfulness', minutes: one.minutes, practice: one.id });
        }),
        button('textbtn', 'k-did', SIT.already, () => did(one)),
      ),
      ...[instead()].filter((node): node is HTMLElement => node !== null),
      helper(SIT.record),
      helper(SIT_LIMIT),
    );
  }

  function did(one: Practice): void {
    kit.change((state) => rules.didPractice(state, one, deps.now()));
    if (!document.activeElement || document.activeElement === document.body) deps.onTitle();
  }

  // ------------------------------------------------------------ Exercise

  /** A choice kept as a draft, so that leaving the page half done loses nothing. */
  const choose = (field: string, value: string): void => {
    kit.flush();
    deps.write(rules.typeIn(deps.read(), field, value));
  };

  /** Whether a length is one of the chips. */
  const onChip = (text: string): boolean => MOVE.lengths.some((n) => String(n) === text);

  function movePage(): Built {
    const typed = (field: string) => rules.typedIn(deps.read(), field);
    const kind = chips({ id: 'k-kind', label: MOVED.kind, options: KINDS }, (value) => {
      choose('move-kind', value ?? '');
      kind.set(value);
    });
    kind.set(typed('move-kind') || undefined);
    const show = (text: string) => {
      minutes.set(onChip(text) ? text : undefined);
      other.set(onChip(text) ? '' : text);
    };
    const minutes = chips(
      {
        id: 'k-minutes',
        label: MOVED.minutes,
        options: MOVE.lengths.map((n) => ({ v: String(n), l: `${n} min` })),
        spoken: ({ v }) => KIT.minutes(Number(v)),
      },
      (value) => {
        choose('move-minutes', value ?? '');
        show(value ?? '');
      },
    );
    const other = numberField({ id: 'k-other', class: 'vnum' }, (text) => {
      minutes.set(undefined);
      kit.later('k-minutes', (state) => rules.typeIn(state, 'move-minutes', text));
    });
    show(typed('move-minutes'));
    const note = draft('move-note', MOVED.note, MOVED.notePlaceholder);
    const need = needs('k-need', MOVED.needMinutes);
    return toolPage(
      'exercise',
      MOVE.line,
      h('div', { class: 'questions kitform', 'data-list': 'questions' }, kind.el, minutes.el),
      h(
        'div',
        { class: 'folds', 'data-list': 'questions' },
        ...kit.fold({
          id: 'more',
          title: MOVE.more,
          parts: [valueRow('k-other', MOVE.other, other.el), note.el],
          open:
            note.read() !== '' || (typed('move-minutes') !== '' && !onChip(typed('move-minutes'))),
        }),
      ),
      h(
        'div',
        { class: 'acts' },
        button('pill white', 'k-add', KIT.save, () => {
          kit.flush();
          const long = Math.round(Number(typed('move-minutes')));
          if (!(long >= 1)) {
            need.say();
            document.getElementById('k-minutes-5')?.focus();
            return;
          }
          const which = typed('move-kind') || 'other';
          const words = note.read();
          kit.change((state) =>
            rules.noteMovement(
              state,
              { kind: which, minutes: long, ...(words === '' ? {} : { note: words }) },
              MOVE.entry(KIND_LABELS.get(which) ?? which, long),
              deps.now(),
            ),
          );
        }),
      ),
      need.el,
      ...sure('exercise'),
      helper(MOVE_LIMIT),
      ...history(
        MOVED.history,
        'exercise',
        'k-add',
        allEntries<Movement>(deps.read(), 'exercise').map((one) => ({
          id: one.id,
          date: one.date,
          what: MOVE.entry(KIND_LABELS.get(one.kind) ?? one.kind, one.minutes),
          ...(one.note === undefined ? {} : { note: one.note }),
        })),
      ),
      h('ul', { class: 'llist', 'data-list': true }, about('exercise')),
    );
  }

  // ------------------------------------------------------------ Preparing

  /** The day something happened: today until another is picked, and never one to come. */
  function dayField(
    label: string,
    from: IsoDate = kit.today(),
    onDay?: (date: IsoDate) => void,
  ): { el: HTMLElement; read: () => IsoDate; show: (date: IsoDate) => void } {
    const today = kit.today();
    let date = from;
    const text = h('span', { 'aria-hidden': 'true', text: dated(date, today) });
    const input = h('input', {
      type: 'date',
      id: 'k-when',
      'aria-label': label,
      max: today,
      onclick: openPicker,
      onchange: () => {
        const { value } = input;
        if (!mayHaveBeen(value, today)) return;
        date = value;
        text.textContent = dated(date, today);
        onDay?.(date);
      },
    }) as HTMLInputElement;
    input.value = date;
    return {
      el: valueRow('k-when', label, h('span', { class: 'vpill' }, text, input)),
      read: () => date,
      // Left alone where it says this already: a date can be half typed in it.
      show(to) {
        if (to === date) return;
        date = to;
        input.value = to;
        text.textContent = dated(to, today);
      },
    };
  }

  /**
   * The same, for something not saved yet: the day is kept with the words half typed, and
   * only with them, so that a day chosen last week is never waiting for today's.
   */
  function draftDay(field: string, label: string, begun: boolean): ReturnType<typeof dayField> {
    const kept = rules.typedIn(deps.read(), field);
    const today = kit.today();
    return dayField(label, begun && mayHaveBeen(kept, today) ? kept : today, (date) =>
      choose(field, date),
    );
  }

  function preparationPage(): Built {
    const entries = allEntries<PreparationEntry>(deps.read(), 'preparation');
    const typed = (field: string) => rules.typedIn(deps.read(), field);
    const what = draft('prep-what', WRITTEN.what, WRITTEN.whatHint);
    const where = chips({ id: 'k-where', label: WRITTEN.where, options: WHERE }, (value) => {
      choose('prep-where', value ?? '');
      where.set(value);
    });
    where.set(typed('prep-where') || undefined);
    const more = {
      before: draft('prep-before', WRITTEN.before, WRITTEN.beforeHint),
      cost: draft('prep-cost', WRITTEN.cost, WRITTEN.costHint),
    };
    const begun = more.before.read() !== '' || more.cost.read() !== '';
    const when = draftDay('prep-when', WRITTEN.when, begun || what.read() !== '');
    const rest = [more.before.el, more.cost.el];
    const need = needs('k-need', WRITTEN.needWhat);
    return toolPage(
      'preparation',
      PREP.line,
      h('h2', { class: 'eligible', text: WRITTEN.title }),
      helper(PREP.how),
      h(
        'div',
        { class: 'questions kitform', 'data-list': 'questions' },
        what.el,
        where.el,
        when.el,
      ),
      h(
        'div',
        { class: 'folds', 'data-list': 'questions' },
        ...kit.fold({ id: 'more', ...PREP.more, parts: rest, open: begun }),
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
          const [before, cost] = [more.before.read(), more.cost.read()];
          kit.change((state) =>
            rules.addExample(
              state,
              when.read(),
              {
                where: typed('prep-where') || 'elsewhere',
                what: what.read(),
                ...(before === '' ? {} : { before }),
                ...(cost === '' ? {} : { cost }),
              },
              deps.now(),
            ),
          );
        }),
      ),
      need.el,
      ...sure('preparation'),
      heading(WRITTEN.listTitle, 'g-had'),
      entries.length === 0
        ? helper(WRITTEN.empty)
        : itemList(
            entries.map((one) => ({
              id: one.id,
              lines: [
                ...describe(one),
                `${shortDated(one.date, kit.today())}. ${LABELS.get(one.where) ?? one.where}`,
              ],
              spoken: one.what,
              gone: () =>
                rules.removeEntry(
                  deps.read(),
                  'preparation',
                  one.date,
                  one.id,
                  TOOLS.names.preparation,
                ),
            })),
            'k-add',
            'g-had',
          ),
      heading(PREP.appointment, 'g-take'),
      h(
        'ul',
        { class: 'llist', 'data-list': true, 'aria-labelledby': 'g-take' },
        kit.row('m-prepSheet', PREP.sheet, PREP.sheetLine, () =>
          deps.onPush({ kind: 'prepSheet' }),
        ),
        kit.row('m-childhood', CHILDHOOD_STRINGS.title, PREP.childhoodLine, () =>
          deps.onPush({ kind: 'childhood' }),
        ),
        about('preparation'),
      ),
    );
  }

  function childhoodPage(): Built {
    const C = CHILDHOOD_STRINGS;
    const field = wordsField({ id: 'k-childhood', label: C.label }, (text) =>
      kit.later('k-childhood', (state) => rules.typeChildhood(state, text)),
    );
    field.set(rules.childhoodOf(deps.read()));
    const built = kit.pageOf(
      'childhood',
      kit.header(deps.from()),
      kit.titleOf(C.title),
      helper(C.sub),
      h('ul', { class: 'kitsteps dots' }, ...C.wherePrompts.map((text) => h('li', { text }))),
      h('div', { class: 'questions kitform' }, field.el),
      h('p', { class: 'hint13', text: C.hint }),
    );
    kit.watchTyping(built.nodes[1] as HTMLElement, () => {});
    return built;
  }

  // ------------------------------------------------------------ all of them

  return {
    toolPage,
    about,
    sure,
    helper,
    heading,
    button,
    itemList,
    draft,
    needs,
    dayField,
    draftDay,
    choose,

    pageKey(page: ToolkitPage): unknown {
      const state = deps.read();
      const now = facts();
      const clock = now && [now.clock, now.over];
      const task = running(state.tasks)?.title;
      switch (page.kind) {
        case 'timer':
          return [
            used(state, 'timer'),
            clock,
            task,
            kit.today(),
            entriesOn(state, 'timer', kit.today()),
          ];
        case 'plans':
          return [used(state, 'plans'), state.plans];
        case 'mindfulness':
          return [used(state, 'mindfulness'), kit.today(), state.mindfulness];
        case 'practice':
          return [clock, task];
        case 'exercise':
          return [used(state, 'exercise'), kit.today(), state.exercise];
        case 'preparation':
          return [used(state, 'preparation'), kit.today(), state.preparation?.days];
        case 'childhood':
          return null;
      }
    },

    page(page: ToolkitPage): Built {
      switch (page.kind) {
        case 'timer':
          return timerPage();
        case 'plans':
          return plansPage();
        case 'mindfulness':
          return sitPage();
        case 'practice':
          // A practice this build does not have: the list it would have been in.
          return byId(page.id) ? practicePage(byId(page.id)!) : sitPage();
        case 'exercise':
          return movePage();
        case 'preparation':
          return preparationPage();
        case 'childhood':
          return childhoodPage();
      }
    },
  };
}

/** The mark before a step still to come, and the one that is done. */
export const mark = (done: boolean, number: number): HTMLElement =>
  h(
    'span',
    { class: done ? 'mk done' : 'mk next', 'aria-hidden': 'true' },
    done ? icon('check-s', 16) : String(number),
  );
