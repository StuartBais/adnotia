// Routines (ADR-058): the list, a routine's own page, running one, and changing one.
// Running shows the step it is at, large, over every step in order. A step can be passed,
// any can be ticked, a tick can be taken back, and nothing is said about one that was not.

import type { Routine, Step } from '../../domains/routines';
import { stepCount } from '../../app/format';
import * as rules from '../../app/kit';
import type { Changed } from '../../app/actions';
import type { AppDomains, KitPage, Page } from '../../app/state';
import { LOG } from '../../app/log-words';
import { T } from '../../app/strings';
import { KIT, ROUTINES as R } from '../../app/tool-words';
import { loggingDay } from '../../kernel/dates';
import { neverEmpty, numberField } from '../controls';
import type { Built } from '../frame';
import { composing, h, icon, sep, spoken } from '../ui';
import type { DayKit, LogDeps } from './daykit';
import { mark, type Toolkit } from './toolkit';

export type RoutinePage = Extract<
  KitPage,
  { kind: 'routines' } | { kind: 'routine' } | { kind: 'newRoutine' }
>;

/** What an adult's routines and a child's say differently while one is being written. */
export interface RoutineWords {
  name: string;
  placeholder: string;
  adding: string;
  naming: string;
  /** The page one is on. */
  page: (id: string) => Page;
  /** Under the name of a new one: those ready to begin from. */
  ready?: () => HTMLElement[];
  /** Under its name, where it is put away with it. */
  more?: (routine: Routine) => HTMLElement[];
}

/** Writing a routine: its name first, then its steps, on the page it stays on. */
export function routineEditor(deps: LogDeps, kit: DayKit, tools: Toolkit, own: RoutineWords) {
  const { button, helper } = tools;
  /** The routine being changed on its page, if one is. */
  let changing: string | undefined;
  /** The step there whose minutes, place and Remove are showing. */
  let step: string | undefined;

  function newPage(): Built {
    const name = tools.draft('routine-name', own.name, own.placeholder);
    const make = (): void => {
      kit.flush();
      const made = rules.makeRoutine(deps.read(), name.read(), deps.now());
      if (!made) return name.focus();
      deps.write(made.state);
      changing = made.id;
      deps.onReplace(own.page(made.id));
      deps.announce(LOG.saved);
      // The name is written: what is written next is its first step.
      document.getElementById('k-step-title')?.focus();
    };
    name.el.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' || composing(event)) return;
      event.preventDefault();
      make();
    });
    const built = kit.pageOf(
      'new-routine',
      kit.header(deps.from()),
      kit.titleOf(T.newRoutine),
      h('div', { class: 'questions kitform' }, name.el),
      h('div', { class: 'acts' }, button('pill white', 'r-make', R.make, make)),
      ...(own.ready?.() ?? []),
    );
    kit.watchTyping(built.nodes[1] as HTMLElement, () => {});
    return built;
  }

  /**
   * Being changed: its steps, a step to add, and Done. What can be done to one step
   * shows under it once it is tapped, and its name and Delete are put away at the
   * foot, so that adding steps is all there is to do at first.
   */
  function changePage(routine: Routine): Built {
    const { id, steps } = routine;
    const input = (
      field: string,
      label: string,
      kept: () => string,
      take: (text: string) => void,
    ): HTMLInputElement => {
      const node = h('input', {
        class: 'words',
        type: 'text',
        id: field,
        'aria-label': label,
        autocomplete: 'off',
        autocapitalize: 'sentences',
        enterkeyhint: 'done',
        'data-typed': true,
        value: kept(),
        oninput: () => take(node.value),
        onkeydown: (event: KeyboardEvent) => {
          if (event.key === 'Enter' && !composing(event)) node.blur();
        },
      }) as HTMLInputElement;
      neverEmpty(node, () => (node.value = kept()));
      return node;
    };
    const now = (): Routine => rules.routineOf(deps.read(), id) ?? routine;
    const add = tools.draft('step-title', steps.length === 0 ? R.firstStep : R.nextStep);
    const take = (): void => {
      if (add.read() === '') return add.focus();
      const title = add.read();
      kit.flush();
      deps.write(rules.addStep(deps.read(), id, title, deps.now()));
      deps.announce(LOG.saved);
      // The next step is most often another step.
      document.getElementById('k-step-title')?.focus();
    };
    add.el.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' || composing(event)) return;
      event.preventDefault();
      take();
    });

    const rows = steps.map((one, index) => {
      const n = index + 1;
      const minutes = numberField(
        { id: `rm-${one.id}`, class: 'vnum', name: R.stepMinutes(n) },
        (text) => kit.later(`rm-${one.id}`, (state) => rules.timeStep(state, id, one.id, text)),
      );
      minutes.set(one.minutes === undefined ? '' : String(one.minutes));
      (minutes.el as HTMLInputElement).placeholder = R.minutes;
      const extras = h(
        'div',
        { class: 'editrow', hidden: step !== one.id },
        minutes.el,
        index === 0
          ? null
          : h(
              'button',
              {
                class: 'circ',
                type: 'button',
                id: `ru-${one.id}`,
                'aria-label': R.up(n),
                onclick: () => {
                  kit.flush();
                  deps.write(rules.moveStepUp(deps.read(), id, one.id));
                  const at = document.getElementById(`ru-${one.id}`);
                  (at ?? document.getElementById(`rn-${one.id}`))?.focus();
                },
              },
              icon('up', 20),
            ),
        h('button', {
          class: 'qremove',
          type: 'button',
          id: `x-${one.id}`,
          'aria-label': R.removeStep(n),
          text: KIT.remove,
          onclick: () => {
            step = undefined;
            kit.change((state) => rules.removeStep(state, id, one.id));
            document.getElementById('k-step-title')?.focus({ preventScroll: true });
          },
        }),
      );
      const el = h(
        'div',
        { class: 'editstep' },
        input(
          `rn-${one.id}`,
          R.step(n),
          () => now().steps.find((held) => held.id === one.id)?.title ?? one.title,
          (text) => kit.later(`rn-${one.id}`, (state) => rules.nameStep(state, id, one.id, text)),
        ),
        extras,
      );
      el.addEventListener('focusin', () => {
        step = one.id;
        for (const row of rows) row.extras.hidden = row.extras !== extras;
      });
      return { el, extras };
    });

    const title = kit.titleOf(routine.title);
    const built = kit.pageOf(
      'routine',
      kit.header(deps.from()),
      title,
      helper(own.adding),
      h(
        'div',
        { class: 'questions kitform', 'data-list': 'steps' },
        ...rows.map((row) => row.el),
        steps.length === 0 ? null : helper(R.tools),
        add.el,
      ),
      h(
        'div',
        { class: 'acts' },
        button(steps.length === 0 ? 'pill white' : 'pill ash', 'r-add', R.addStep, take),
        steps.length === 0
          ? null
          : button('pill white', 'r-changed', R.changed, () => {
              kit.flush();
              // Words left in the field are a step that nobody pressed Add for.
              if (add.read() !== '') {
                deps.write(rules.addStep(deps.read(), id, add.read(), deps.now()));
              }
              changing = undefined;
              deps.refresh();
              deps.onTitle();
            }),
      ),
      h(
        'div',
        { class: 'folds', 'data-list': 'steps' },
        ...kit.fold({
          id: 'name',
          title: own.naming,
          open: false,
          parts: [
            h(
              'div',
              { class: 'q' },
              h('label', { class: 'qlabel t-label', for: 'r-name', text: own.name }),
              input(
                'r-name',
                own.name,
                () => now().title,
                (text) => {
                  title.textContent = text.trim() === '' ? now().title : text;
                  kit.later('r-name', (state) => rules.nameRoutine(state, id, text));
                },
              ),
            ),
            ...(own.more?.(routine) ?? []),
            button('textbtn', 'r-delete', R.remove, () => {
              changing = undefined;
              kit.change((state) => rules.removeRoutine(state, id));
            }),
          ],
        }),
      ),
    );
    kit.watchTyping(built.nodes[1] as HTMLElement, () => {});
    return built;
  }

  return {
    newPage,
    changePage,
    changing: (id: string) => changing === id,
    change(id: string): void {
      changing = id;
      step = undefined;
      deps.refresh();
      deps.onTitle();
    },
    /** Said at each draw: leaving a routine leaves changing it too. */
    onPage(id: string | undefined): void {
      if (id !== changing) changing = undefined;
    },
  };
}

export function routinesBook(deps: LogDeps, kit: DayKit, tools: Toolkit) {
  const { button, helper } = tools;
  const editor = routineEditor(deps, kit, tools, {
    name: R.name,
    placeholder: R.namePlaceholder,
    adding: R.adding,
    naming: R.naming,
    page: (id) => ({ kind: 'routine', id }),
    ready: () => starters(deps.onReplace),
  });

  /** Three to begin from, less any the person has: a tap makes one and opens it. */
  function starters(open: (page: Page) => void): HTMLElement[] {
    const left = rules.startersLeft(deps.read());
    if (left.length === 0) return [];
    return [
      tools.heading(R.starters, 'g-starters'),
      h(
        'ul',
        { class: 'llist', 'data-list': true, 'aria-labelledby': 'g-starters' },
        ...left.map(({ id, title, steps }) =>
          kit.row(`st-${id}`, title, steps.join(', '), () => {
            const made = rules.starterRoutine(deps.read(), title, steps, deps.now());
            kit.change(() => made);
            open({ kind: 'routine', id: made.id });
          }),
        ),
      ),
    ];
  }

  const openNew = (): void => deps.onPush({ kind: 'newRoutine' });

  /** Before there is one: what it does, a button, and those to begin from (ADR-059). */
  function firstPage(): Built {
    return tools.toolPage(
      'routines',
      R.empty,
      h('div', { class: 'acts' }, button('pill white', 'r-new', R.own, openNew)),
      ...starters(deps.onPush),
      ...tools.sure('routines'),
      h('ul', { class: 'llist', 'data-list': true }, tools.about('routines')),
    );
  }

  function listPage(): Built {
    const state = deps.read();
    const all = state.routines.routines;
    if (all.length === 0) return firstPage();
    return tools.toolPage(
      'routines',
      R.line,
      h(
        'ul',
        { class: 'llist', 'data-list': true },
        ...all.map((routine) => {
          const steps = stepCount(routine.steps.length);
          const place = rules.placeOf(state, routine, deps.now());
          const ran = rules.ranToday(state, routine.id, deps.now());
          return kit.row(
            `rt-${routine.id}`,
            routine.title,
            place ? R.at(place.n, routine.steps.length) : ran ? `${steps}. ${T.ranToday}` : steps,
            () => deps.onPush({ kind: 'routine', id: routine.id }),
          );
        }),
      ),
      h(
        'button',
        {
          class: 'addstep',
          type: 'button',
          id: 'r-new',
          onclick: openNew,
        },
        icon('plus', 24),
        h('span', { text: T.newRoutine }),
      ),
      ...tools.sure('routines'),
      h('ul', { class: 'llist', 'data-list': true }, tools.about('routines')),
    );
  }

  // ------------------------------------------------------------ one of them

  const begin = (id: string): void => {
    tools.end();
    kit.change((state) => rules.startRoutine(state, id, deps.now()));
    deps.onTitle();
  };

  /** Not running: its steps, with what was ticked today until the day turns, and Start. */
  function restingPage(routine: Routine): Built {
    const { id, steps } = routine;
    const ran = rules.runToday(deps.read(), id, deps.now());
    const ticked = new Set(ran?.ticked.map((tick) => tick.stepId));
    return kit.pageOf(
      'routine',
      kit.header(deps.from()),
      kit.titleOf(routine.title),
      ...(ran ? [helper(T.ranToday)] : []),
      steps.length === 0
        ? helper(R.noSteps)
        : h(
            'ol',
            { class: 'rsteps' },
            ...steps.map((step, index) => {
              const done = ticked.has(step.id);
              return h(
                'li',
                { class: done ? 'done' : undefined },
                mark(done, index + 1),
                h('span', { class: 's' }, step.title, done ? spoken(R.ticked) : null),
                step.minutes === undefined
                  ? null
                  : h('span', { class: 'sm', text: KIT.minutes(step.minutes) }),
              );
            }),
          ),
      h(
        'div',
        { class: 'acts' },
        ...(steps.length === 0
          ? []
          : [button('pill white', 'r-start', ran ? R.again : R.start, () => begin(id))]),
        button(steps.length === 0 ? 'pill white' : 'textbtn', 'r-change', R.change, () =>
          editor.change(id),
        ),
      ),
    );
  }

  /** Running: the step it is at, large, then all of them with what is ticked. */
  function runningPage(routine: Routine, next: Step, n: number): Built {
    const { id, steps } = routine;
    const run = rules.runOf(deps.read(), id, deps.now())!;
    const ticked = new Set(run.ticked.map((tick) => tick.stepId));
    /** A step ticked, passed or taken back, or all of it stopped, and then where that leaves it. */
    const act = (make: (state: AppDomains) => Changed, stopped = false): void => {
      tools.end({ tool: 'routines', id: run.id, again: () => begin(id), stopped });
      kit.change(make);
    };
    const tick = (step: string): void =>
      act((state) =>
        ticked.has(step)
          ? { state: rules.untickStep(state, id, step, deps.now()) }
          : rules.tickStep(state, id, step, deps.now()),
      );
    /** The button went with the run it ended. */
    const settle = (button: string): void => {
      if (!document.getElementById(button)) deps.onTitle();
    };
    return kit.litPage(
      'routine',
      kit.header(deps.from()),
      'routines',
      routine.title,
      h(
        'div',
        { class: 'nowblock' },
        h(
          'p',
          { class: 'nowline' },
          h('span', { class: 'nowtag', text: T.now }),
          ' ',
          sep(),
          ` ${R.at(n, steps.length).toLowerCase()}`,
        ),
        h('h2', { class: 't-step', text: next.title }),
        next.minutes === undefined ? null : helper(KIT.minutes(next.minutes)),
      ),
      h(
        'div',
        { class: 'acts' },
        button('pill white', 'r-done', R.done, () => {
          tick(next.id);
          settle('r-done');
        }),
        button('textbtn', 'r-skip', R.skip, () => {
          act((state) => rules.skipStep(state, id, deps.now()));
          settle('r-skip');
        }),
        button('textbtn', 'r-finish', R.stop, () => {
          act((state) => rules.finishRoutine(state, id, deps.now()), true);
          deps.onTitle();
        }),
      ),
      h(
        'ul',
        { class: 'rsteps ticks', 'data-list': true },
        ...steps.map((step, index) =>
          h(
            'li',
            {
              'data-row': true,
              class: ticked.has(step.id) ? 'done' : undefined,
              'aria-current': step.id === next.id ? 'step' : undefined,
            },
            h(
              'button',
              {
                type: 'button',
                role: 'checkbox',
                id: `rs-${step.id}`,
                'aria-checked': String(ticked.has(step.id)),
                onclick: () => {
                  tick(step.id);
                  settle(`rs-${step.id}`);
                },
              },
              mark(ticked.has(step.id), index + 1),
              h('span', { class: 's', text: step.title }),
            ),
          ),
        ),
      ),
    );
  }

  return {
    pageKey(page: RoutinePage): unknown {
      const state = deps.read();
      const today = loggingDay(deps.now());
      switch (page.kind) {
        case 'routines':
          return [today, state.bench.tools, state.routines];
        case 'newRoutine':
          return null;
        case 'routine': {
          const routine = rules.routineOf(state, page.id);
          // What is typed on the page is already on it: only the steps there are and
          // their order make it another page.
          if (editor.changing(page.id)) return ['change', routine?.steps.map((step) => step.id)];
          // One under way is the same page after 04:00: a tap that turns the day still lands.
          const at = rules.runOf(state, page.id, deps.now())?.id;
          return [
            at ?? today,
            routine,
            state.routines.runs.filter((one) => one.routineId === page.id),
          ];
        }
      }
    },
    page(page: RoutinePage): Built {
      switch (page.kind) {
        case 'routines':
          return listPage();
        case 'newRoutine':
          return editor.newPage();
        case 'routine': {
          const routine = rules.routineOf(deps.read(), page.id);
          if (!routine) return listPage();
          if (editor.changing(page.id)) return editor.changePage(routine);
          const place = rules.placeOf(deps.read(), routine, deps.now());
          if (place) return runningPage(routine, place.step, place.n);
          const last = rules.runToday(deps.read(), page.id, deps.now());
          const ending = tools.endingOf('routines', last?.id);
          return ending ? tools.endPage(ending, R.ran(routine.title)) : restingPage(routine);
        }
      }
    },
    onPage: (page: RoutinePage | undefined) =>
      editor.onPage(page?.kind === 'routine' ? page.id : undefined),
  };
}
