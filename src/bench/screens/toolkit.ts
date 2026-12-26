// The pages of the tools that keep things and ask for nothing by the day (ADR-058):
// the Focus timer, If-then plans, Mindfulness, Exercise and Preparing for an
// assessment. Each opens ready to use, with what is done first at the top (ADR-059).
// Until it has been used it says how well founded it is, under that and on the same
// page; after that it says so under "What the evidence says". Nothing is counted, and no
// page says a day was missed.

import type { Changed } from '../../app/actions';
import {
  clockFacts,
  clockName,
  startClock,
  stopClock,
  type ClockFacts,
  type Stretch,
} from '../../app/clocks';
import { allEntries, entriesOn } from '../../app/entries';
import * as rules from '../../app/kit';
import type { KitTool } from '../../app/kit';
import type { Clock, KitPage } from '../../app/state';
import { LOG } from '../../app/log-words';
import { CLOCK, HOME, T, TOOLS, say, startEnds, startInsteadSentence } from '../../app/strings';
import { TIER_OF, used } from '../../app/tools';
import { KIT, MOVE, PLANS, PREP, SIT, TIMER } from '../../app/tool-words';
import { running } from '../../domains/tasks';
import { isIsoDate, type IsoDate } from '../../kernel/dates';
import type { Plan } from '../../kernel/store/domains';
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
import { TITLE, type Built } from '../frame';
import { bar, h, icon, patchBar } from '../ui';
import { dated, shortDated, tierLines, type DayKit, type LogDeps } from './daykit';
import './toolkit.css';

/** The timer's box, as its draft is kept. */
const WHAT = 'timer-what';
const LENGTHS: readonly number[] = [5, 10, 15, 25, 45];
/** The length chosen before anybody chooses, and the one for somebody who cannot get started. */
const LENGTH = 10;
const SHORT = 5;
const BREAK = 5;

/** The pages here. A routine's are in routines.ts, and the sheet to print is with the report's. */
export type ToolkitPage = Exclude<
  KitPage,
  { kind: 'routines' } | { kind: 'routine' } | { kind: 'newRoutine' } | { kind: 'prepSheet' }
>;

export type Toolkit = ReturnType<typeof toolkit>;

/** A field whose words are a draft until they are added. */
interface Draft {
  el: HTMLElement;
  read: () => string;
  focus: () => void;
  /** Puts words in it, in place of what is there. */
  fill: (words: string) => void;
}

/** What has just ended, and is on the screen until the page is left. */
interface Ended {
  tool: 'timer' | 'mindfulness' | 'routines';
  /** The stretch, the practice noted or the run: an Undo takes it, and the ending with it. */
  id: string;
  again: () => void;
  /** Stopped before its end, which is what it is then called. */
  stopped?: boolean;
}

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
      /** A tap on the words themselves, and what that is called. */
      use?: { name: string; onUse: () => void } | undefined;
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
            item.use ? 'button' : 'div',
            {
              class: 'qtext',
              ...(item.use
                ? {
                    type: 'button',
                    id: `u-${item.id}`,
                    'aria-label': item.use.name,
                    onclick: item.use.onUse,
                  }
                : {}),
            },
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
  function draft(field: string, label: string, placeholder?: string, held = ''): Draft {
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
      fill(words) {
        const area = built.el.querySelector('textarea')!;
        area.value = words;
        // Kept and grown as typing is, by the field's own listener and nobody else's:
        // no keyboard has come up for this.
        area.dispatchEvent(new Event('input'));
      },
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

  // ------------------------------------------------------------ how things end

  let ended: Ended | undefined;

  /** Said as something ends, before the page is drawn again, or as something begins. */
  function end(what?: Ended): void {
    ended = what;
  }

  /** What ended on this page and is still as it was, or nothing. */
  const endingOf = (tool: Ended['tool'], id: string | undefined): Ended | undefined =>
    id !== undefined && ended?.tool === tool && ended.id === id ? ended : undefined;

  /**
   * One kind of ending for a timer, a practice and a routine (ADR-064): that it is over,
   * what was kept, the way back to Home, and the same again. The light has gone out.
   */
  function endPage(what: Ended, kept: string): Built {
    return {
      nodes: [
        kit.header(deps.from()),
        h(
          'div',
          { class: `body page log ended kit-${what.tool}`, 'data-scroll-key': 'ended' },
          h(
            'p',
            { class: 'whose' },
            icon(what.tool, 20),
            h('span', { text: TOOLS.names[what.tool] }),
          ),
          h(
            'div',
            { class: 'nowblock' },
            h('h1', { class: 't-step', ...TITLE, text: what.stopped ? KIT.stopped : KIT.ending }),
            h('p', { class: 'kept', text: KIT.kept(kept) }),
          ),
          h(
            'div',
            { class: 'acts' },
            button('pill white', 'k-home', say.backTo(HOME.name), deps.onHome),
            button('textbtn', 'k-redo', KIT.again, what.again),
          ),
        ),
      ],
    };
  }

  // ------------------------------------------------------------ the clock

  const facts = (): ClockFacts | undefined => clockFacts(deps.read(), deps.clock());

  /** What starting a clock would stop, if there is something. One whose time is up has stopped. */
  function instead(): HTMLElement | null {
    const task = running(deps.read().tasks);
    if (task) return helper(startInsteadSentence(task.title, undefined));
    const now = facts();
    return now && !now.over ? helper(startEnds(now.clock)) : null;
  }

  const start = (clock: Omit<Clock, 'startedAt'>): void => {
    kit.flush();
    end();
    // An Undo of what was just stopped would have nothing to go back to under this one.
    deps.drop();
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

  /** The length "Another" and "Again" go on with: a break's is that of the stretch before it. */
  const lengthOf = ({ rest, minutes }: Clock): number =>
    rest ? (rules.stretchesBefore(deps.read())[0]?.minutes ?? length()) : minutes;

  /**
   * Put away, with six seconds to find it was not meant: `said` is "Finished" or "Stopped",
   * as the button was. What was kept is shown as an ending. A stretch under a minute was
   * not, so its words go back in the box, and a practice is kept only when the person says
   * they did it.
   */
  function stop(said: string): void {
    kit.change((state) => {
      const { clock } = state.bench;
      if (clock === undefined) return { state };
      const { timer: was } = state;
      const { rest, startedAt: _began, ...same } = clock;
      let after = stopClock(state, deps.now());
      const written = after.timer !== was;
      const last = rules.stretchesBefore(after)[0];
      const back = clock.tool === 'timer' && !written && !rest ? clock.what : undefined;
      end();
      if (last && clock.tool === 'timer' && (written || rest)) {
        const again = { ...same, minutes: lengthOf(clock) };
        const stopped = said === TIMER.stopped;
        end({ tool: 'timer', id: last.id, again: () => start(again), stopped });
      } else if (back !== undefined) {
        after = rules.typeIn(after, WHAT, back);
      }
      return {
        state: after,
        announce: `${said}.`,
        undo: {
          lines: { line1: said, line2: clockName(clock) },
          name: LOG.undo(said),
          inverse(later) {
            if (later.bench.clock !== undefined || running(later.tasks)) return later;
            const { timer: _now, ...others } = later;
            const held = written ? (was === undefined ? others : { ...others, timer: was }) : later;
            const going = { ...held, bench: { ...later.bench, clock } } as typeof later;
            // Only the words that Stop put in the box come out of it again.
            return back !== undefined && rules.typedIn(going, WHAT) === back
              ? rules.typeIn(going, WHAT, '')
              : going;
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
    const restOver = first.clock.rest === true && first.over;
    const alone = what === undefined && large;
    const left = h('strong', {
      class: alone ? 't-step' : first.over ? 't-min still' : 't-min',
      text: words(first),
    });
    const theBar = bar('today', look(first));
    if (restOver) {
      const { what: was } = first.clock;
      return {
        el: h(
          'div',
          { class: 'nowblock' },
          h('h2', { class: 't-step', id: 'k-what', text: CLOCK.restOver }),
          was === undefined ? null : helper(TIMER.wasOn(was)),
          theBar,
        ),
        patch: () => {},
      };
    }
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

  /** The length chosen since the timer was opened. */
  let picked: number | undefined;
  const length = (): number => picked ?? (deps.need() === 'start' ? SHORT : LENGTH);

  function timerPage(): Built {
    const own = facts()?.clock.tool === 'timer' ? facts() : undefined;
    if (own) return timingPage(own);
    const before = rules.stretchesBefore(deps.read());
    const last = before.find((one) => endingOf('timer', one.id));
    if (last && ended) return endPage(ended, TIMER.stretch(last.minutes, last.what));

    const what = draft(WHAT, TIMER.what, TIMER.placeholder);
    what.el
      .querySelector('label')!
      .after(h('p', { class: 't-meta soft', id: 'k-what-h', text: TIMER.whatHelp }));
    what.el.querySelector('textarea')!.setAttribute('aria-describedby', 'k-what-h');
    const titles = rules.taskTitles(deps.read(), deps.now());
    const tasks = chips(
      {
        id: 'k-task',
        label: TIMER.fromTasks,
        options: titles.map((title, index) => ({ v: String(index), l: title })),
      },
      (value) => fill(value === undefined ? '' : (titles[Number(value)] ?? '')),
    );
    tasks.el.classList.add('fill');
    // Tapped, what is next is Start. The arrow keys only move among the chips.
    tasks.el.addEventListener('click', ({ target }) => {
      const chip = target instanceof Element ? target.closest('[role="radio"]') : null;
      if (chip?.getAttribute('aria-checked') === 'true') toStart();
    });
    // A chip is chosen while its words are what is in the box, however they got there.
    const match = (): void => {
      const at = titles.indexOf(what.read());
      tasks.set(at === -1 ? undefined : String(at));
    };
    function fill(words: string): void {
      what.fill(words);
      match();
    }
    what.el.addEventListener('input', match);
    match();

    const lengths = chips(
      {
        id: 'k-length',
        label: TIMER.length,
        options: LENGTHS.map((n) => ({ v: String(n), l: `${n} min` })),
        spoken: ({ v }) => KIT.minutes(Number(v)),
      },
      (value) => {
        // One length is always chosen: a timer with none could not be started.
        if (value !== undefined) picked = Number(value);
        lengths.set(String(length()));
      },
    );
    lengths.set(String(length()));

    // Straight after what it needs, so that no number of tasks puts it out of sight.
    const begin = button('pill white', 'k-start', TIMER.start, () => {
      const text = what.read();
      kit.flush();
      deps.write(rules.typeIn(rules.keepTool(deps.read(), 'timer'), WHAT, ''));
      start({ tool: 'timer', minutes: length(), ...(text === '' ? {} : { what: text }) });
    });

    begin.setAttribute('aria-describedby', 'k-under');

    /** On to Start, with what it will start on in sight over it where both have room. */
    function toStart(): void {
      begin.focus({ preventScroll: true });
      for (const node of [what.el, begin]) node.scrollIntoView?.({ block: 'nearest' });
    }

    /** The same again: its words in the box, and its length where that is one of the chips. */
    function reuse(one: Stretch): void {
      fill(one.what ?? '');
      if (LENGTHS.includes(one.minutes)) picked = one.minutes;
      lengths.set(String(length()));
      toStart();
    }

    return toolPage(
      'timer',
      TOOLS.lines.timer,
      h('div', { class: 'questions kitform', 'data-list': 'questions' }, what.el, lengths.el),
      h('div', { class: 'acts' }, begin),
      h('div', { class: 'under', id: 'k-under' }, helper(TIMER.silent), instead()),
      ...(titles.length === 0 ? [] : [tasks.el]),
      ...(before.length === 0
        ? []
        : [
            heading(TIMER.before, 'g-before'),
            helper(TIMER.beforeHelp),
            itemList(
              before.map((one) => {
                const said = TIMER.stretch(one.minutes, one.what);
                return {
                  id: one.id,
                  lines: [said],
                  spoken: said,
                  gone: () => rules.removeEntry(deps.read(), 'timer', one.date, one.id, said),
                  // One with no words has nothing to put in the box.
                  use:
                    one.what === undefined
                      ? undefined
                      : { name: TIMER.useAgain(said), onUse: () => reuse(one) },
                };
              }),
              'k-start',
              'g-before',
            ),
          ]),
      helper(TIMER.convention),
      ...sure('timer'),
      h('ul', { class: 'llist', 'data-list': true }, about('timer')),
    );
  }

  /** A stretch or its break, running or up. */
  function timingPage(own: ClockFacts): Built {
    const { clock } = own;
    const what = clock.what === undefined ? {} : { what: clock.what };
    const again = lengthOf(clock);
    const block = clockBlock(own, clock.rest ? CLOCK.rest : clock.what);
    const more = () => start({ tool: 'timer', minutes: again, ...what });
    const rest = () => start({ tool: 'timer', minutes: BREAK, rest: true, ...what });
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
              button('textbtn', 'k-stop', TIMER.finish, () => stop(TIMER.finished)),
            ]
          : [
              clock.rest ? button('pill white', 'k-again', FOCUS_STRINGS.skipBreak, more) : null,
              button('pill ash', 'k-stop', clock.rest ? TIMER.finish : TIMER.stop, () =>
                stop(clock.rest ? TIMER.finished : TIMER.stopped),
              ),
            ]),
      ),
      h('ul', { class: 'llist', 'data-list': true }, about('timer')),
    );
    return { ...built, patch: block.patch };
  }

  // ------------------------------------------------------------ If-then plans

  /** The plan being changed, if one is, and whether a new one is being written. */
  let changing: string | undefined;
  let adding = false;
  /** Counted up as one is put down again: half changed and come back to, only its words say it is open. */
  let left = 0;

  /** Both halves of a plan and Save, for a new one and for changing one where it stands. */
  function planForm(
    prefix: string,
    held: { cue: string; action: string },
    id: string,
    save: (cue: string, action: string) => void,
    ...more: HTMLElement[]
  ): HTMLElement[] {
    const cue = draft(`${prefix}cue`, PLANS.if, PLANS.ifHint, held.cue);
    const action = draft(`${prefix}action`, PLANS.then, PLANS.thenHint, held.action);
    const both = needs('k-need', INTENTION_STRINGS.needBoth);
    return [
      h('div', { class: 'questions kitform', 'data-list': 'questions' }, cue.el, action.el),
      h(
        'div',
        { class: 'acts' },
        button('pill white', id, KIT.save, () => {
          if (cue.read() === '' || action.read() === '') {
            both.say();
            (cue.read() === '' ? cue : action).focus();
            return;
          }
          save(cue.read(), action.read());
        }),
        ...more,
      ),
      both.el,
    ];
  }

  const focusOn = (id: string): void => document.getElementById(id)?.focus();

  function plansPage(): Built {
    const state = deps.read();
    const plans = rules.plansOf(state);
    const typed = (field: string): boolean => rules.typedIn(state, field) !== '';
    // Words left half typed are never out of sight.
    const half = (prefix: string): boolean => typed(`${prefix}cue`) || typed(`${prefix}action`);
    const open = adding
      ? undefined
      : plans.find(
          ({ id }) => id === changing || (changing === undefined && half(rules.planField(id))),
        )?.id;
    const writing = plans.length === 0 || adding || (open === undefined && half('plan-'));

    const card = (plan: Plan): HTMLElement =>
      h(
        'button',
        {
          class: 'plancard',
          type: 'button',
          id: `pl-${plan.id}`,
          'aria-label': PLANS.change(PLANS.whole(plan.cue, plan.action)),
          onclick: () => {
            kit.flush();
            changing = plan.id;
            adding = false;
            deps.refresh();
            focusOn(`k-${rules.planField(plan.id)}cue`);
          },
        },
        h(
          'span',
          { class: 'halves' },
          h('b', { text: PLANS.if }),
          h('span', { text: plan.cue }),
          h('b', { text: PLANS.then }),
          h('span', { text: plan.action }),
        ),
        h('span', { class: 'go', text: LOG.change }),
      );

    const changeForm = (plan: Plan, index: number): HTMLElement[] =>
      planForm(
        rules.planField(plan.id),
        plan,
        'k-save',
        (cue, action) => {
          changing = undefined;
          left += 1;
          kit.change((now) => rules.changePlan(now, plan.id, cue, action));
          deps.refresh();
          focusOn(`pl-${plan.id}`);
        },
        button('textbtn', 'k-leave', PLANS.leave, () => {
          kit.flush();
          changing = undefined;
          left += 1;
          deps.write(rules.clearTyped(deps.read(), rules.planField(plan.id)));
          deps.refresh();
          focusOn(`pl-${plan.id}`);
        }),
        h('button', {
          class: 'textbtn',
          type: 'button',
          id: `x-${plan.id}`,
          'aria-label': KIT.removeWhat(PLANS.whole(plan.cue, plan.action)),
          text: KIT.remove,
          onclick: () => {
            changing = undefined;
            const next = plans[index + 1] ?? plans[index - 1];
            kit.change((now) => rules.removePlan(now, plan.id));
            focusOn(next === undefined ? 'k-plan-cue' : `pl-${next.id}`);
          },
        }),
      );

    const newForm = (): HTMLElement[] =>
      planForm('plan-', { cue: '', action: '' }, 'k-add', (cue, action) => {
        adding = false;
        kit.change((now) => rules.addPlan(now, cue, action, deps.now()));
        const made = rules.plansOf(deps.read());
        focusOn(`pl-${made[made.length - 1]?.id}`);
      });

    const written =
      plans.length === 0
        ? []
        : [
            h(
              'ul',
              { class: 'plans', 'data-list': true, 'aria-label': PLANS.yours },
              ...plans.map((plan, index) =>
                h(
                  'li',
                  { 'data-row': true },
                  ...(plan.id === open ? changeForm(plan, index) : [card(plan)]),
                ),
              ),
            ),
          ];
    return toolPage(
      'plans',
      PLANS.line,
      ...written,
      ...(writing
        ? newForm()
        : [
            h(
              'button',
              {
                class: 'addstep',
                type: 'button',
                id: 'k-new',
                onclick: () => {
                  kit.flush();
                  adding = true;
                  deps.refresh();
                  focusOn('k-plan-cue');
                },
              },
              icon('plus', 24),
              h('span', { text: PLANS.add }),
            ),
          ]),
      ...(plans.length === 0 ? [helper(PLANS.empty)] : []),
      ...sure('plans'),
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
          what: SIT.entry(byId(one.practice)?.name ?? one.practice, one.minutes),
        })),
      ),
      h('ul', { class: 'llist', 'data-list': true }, about('mindfulness')),
    );
  }

  function practicePage(one: Practice): Built {
    const now = facts();
    const own = now?.clock.practice === one.id ? now : undefined;
    const noted = allEntries<Session>(deps.read(), 'mindfulness');
    if (!own && ended && noted.some(({ id }) => endingOf('mindfulness', id))) {
      return endPage(ended, SIT.entry(one.name, one.minutes));
    }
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
            button('pill ash', 'k-stop', TIMER.stop, () => stop(TIMER.stopped)),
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
        button('pill white', 'k-start', SIT.start, () => sit(one)),
        button('textbtn', 'k-did', SIT.already, () => did(one)),
      ),
      ...[instead()].filter((node): node is HTMLElement => node !== null),
      helper(SIT.record),
      helper(SIT_LIMIT),
    );
  }

  function sit(one: Practice): void {
    deps.write(rules.keepTool(deps.read(), 'mindfulness'));
    start({ tool: 'mindfulness', minutes: one.minutes, practice: one.id, what: one.name });
  }

  function did(one: Practice): void {
    kit.change((state) => {
      const changed = rules.didPractice(state, one, deps.now());
      const today = entriesOn<Session>(changed.state, 'mindfulness', kit.today());
      const { id } = today[today.length - 1]!;
      end({ tool: 'mindfulness', id, again: () => sit(one) });
      return changed;
    });
    deps.onTitle();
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
    // One with no words is let go now, or it would come back with the next that are typed.
    if (!begun && kept !== '') kit.later(field, (state) => rules.typeIn(state, field, ''));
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
    end,
    endingOf,
    endPage,

    /** Said at each draw. What a page was in the middle of goes when it is no longer open. */
    onPage(): void {
      const open = deps.pages().map(({ kind }) => kind);
      const its = { timer: 'timer', mindfulness: 'practice', routines: 'routine' } as const;
      if (ended && !open.includes(its[ended.tool])) ended = undefined;
      if (!open.includes('timer')) picked = undefined;
      if (!open.includes('plans')) {
        changing = undefined;
        adding = false;
      }
    },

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
            ended?.id,
            rules.stretchesBefore(state),
            rules.taskTitles(state, deps.now()),
          ];
        case 'plans':
          return [used(state, 'plans'), state.plans, changing, adding, left];
        case 'mindfulness':
          return [used(state, 'mindfulness'), kit.today(), state.mindfulness];
        case 'practice':
          return [clock, task, ended?.id, state.mindfulness];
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
