// Routines (ADR-058): the list, a routine's own page, running one, and changing one.
// Running shows the step that is next, large, over every step in order. Any step can
// be ticked, a tick can be taken back, and nothing is said about one that was not.

import { currentRun, nextStep, type Routine } from '../../domains/routines';
import { stepCount } from '../../app/format';
import * as rules from '../../app/kit';
import type { KitPage } from '../../app/state';
import { LOG, T } from '../../app/strings';
import { KIT, ROUTINES as R } from '../../app/tool-words';
import { loggingDay } from '../../kernel/dates';
import { numberField } from '../controls';
import type { Built } from '../frame';
import { composing, h, icon } from '../ui';
import type { DayKit, LogDeps } from './daykit';
import { mark, type Toolkit } from './toolkit';

export type RoutinePage = Extract<
  KitPage,
  { kind: 'routines' } | { kind: 'routine' } | { kind: 'newRoutine' }
>;

export function routinesBook(deps: LogDeps, kit: DayKit, tools: Toolkit) {
  const { button, helper } = tools;
  /** The routine being changed on its page, if one is. */
  let changing: string | undefined;

  const run = (id: string) => rules.runOf(deps.read(), id, deps.now());

  function listPage(): Built {
    const state = deps.read();
    const all = state.routines.routines;
    return tools.toolPage(
      'routines',
      R.line,
      all.length === 0
        ? h('p', { class: 'none', text: R.empty })
        : h(
            'ul',
            { class: 'llist', 'data-list': true },
            ...all.map((routine) => {
              const steps = stepCount(routine.steps.length);
              const now = run(routine.id)
                ? T.now
                : rules.ranToday(state, routine.id, deps.now())
                  ? T.ranToday
                  : undefined;
              return kit.row(
                `rt-${routine.id}`,
                routine.title,
                now === undefined ? steps : `${steps}. ${now}`,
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
          onclick: () => deps.onPush({ kind: 'newRoutine' }),
        },
        icon('plus', 24),
        h('span', { text: T.newRoutine }),
      ),
      h('ul', { class: 'llist', 'data-list': true }, tools.about('routines')),
    );
  }

  function newPage(): Built {
    const name = tools.draft('routine-name', R.name, R.namePlaceholder);
    const make = (): void => {
      kit.flush();
      const made = rules.makeRoutine(deps.read(), name.read(), deps.now());
      if (!made) return name.focus();
      deps.write(made.state);
      changing = made.id;
      deps.onReplace({ kind: 'routine', id: made.id });
      deps.announce(LOG.saved);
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
    );
    kit.watchTyping(built.nodes[1] as HTMLElement, () => {});
    return built;
  }

  // ------------------------------------------------------------ one of them

  /** Not running: its steps, and Start. */
  function restingPage(routine: Routine): Built {
    const { id, steps } = routine;
    const ran = rules.ranToday(deps.read(), id, deps.now());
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
            ...steps.map((step, index) =>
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
        ...(steps.length === 0
          ? []
          : [
              button('pill white', 'r-start', ran ? R.again : R.start, () => {
                kit.change((state) => rules.startRoutine(state, id, deps.now()));
                deps.onTitle();
              }),
            ]),
        button(steps.length === 0 ? 'pill white' : 'textbtn', 'r-change', R.change, () => {
          changing = id;
          deps.refresh();
          deps.onTitle();
        }),
      ),
    );
  }

  /** Running: the next step, large, then all of them with what is ticked. */
  function runningPage(routine: Routine): Built {
    const { id, steps } = routine;
    const now = currentRun(deps.read().routines.runs, id, loggingDay(deps.now()));
    const ticked = new Set(now?.ticked.map((tick) => tick.stepId));
    const next = nextStep(routine, now) ?? steps[0]!;
    const tick = (step: string) =>
      kit.change((state) =>
        ticked.has(step)
          ? { state: rules.untickStep(state, id, step, deps.now()) }
          : rules.tickStep(state, id, step, deps.now()),
      );
    return kit.pageOf(
      'routine',
      kit.header(deps.from()),
      kit.titleOf(routine.title),
      h(
        'div',
        { class: 'runstep' },
        h('p', { class: 't-label soft', text: R.at(steps.indexOf(next) + 1, steps.length) }),
        h('h2', { class: 'runnow', text: next.title }),
        next.minutes === undefined ? null : helper(KIT.minutes(next.minutes)),
      ),
      h(
        'div',
        { class: 'acts' },
        button('pill white', 'r-done', R.done, () => {
          tick(next.id);
          // Done went with the run it finished.
          if (!document.getElementById('r-done')) deps.onTitle();
        }),
        button('textbtn', 'r-finish', R.finish, () => {
          kit.change((state) => rules.finishRoutine(state, id, deps.now()));
          deps.onTitle();
        }),
      ),
      h(
        'ul',
        { class: 'rsteps ticks', 'data-list': true },
        ...steps.map((step, index) =>
          h(
            'li',
            { 'data-row': true, class: ticked.has(step.id) ? 'done' : undefined },
            h(
              'button',
              {
                type: 'button',
                role: 'checkbox',
                id: `rs-${step.id}`,
                'aria-checked': String(ticked.has(step.id)),
                onclick: () => {
                  tick(step.id);
                  if (!document.getElementById(`rs-${step.id}`)) deps.onTitle();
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

  /** Being changed: its name, each step with its minutes, and a step to add. */
  function changePage(routine: Routine): Built {
    const { id, steps } = routine;
    const input = (
      field: string,
      label: string,
      value: string,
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
        value,
        oninput: () => take(node.value),
        onkeydown: (event: KeyboardEvent) => {
          if (event.key === 'Enter' && !composing(event)) node.blur();
        },
      }) as HTMLInputElement;
      return node;
    };
    const add = tools.draft('step-title', steps.length === 0 ? R.addStep : R.nextStep);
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
    const built = kit.pageOf(
      'routine',
      kit.header(deps.from()),
      kit.titleOf(R.change),
      h(
        'div',
        { class: 'questions kitform', 'data-list': 'steps' },
        h(
          'div',
          { class: 'q' },
          h('label', { class: 'qlabel t-label', for: 'r-name', text: R.name }),
          input('r-name', R.name, routine.title, (text) =>
            kit.later('r-name', (state) => rules.nameRoutine(state, id, text)),
          ),
        ),
        ...steps.map((step, index) => {
          const n = index + 1;
          const minutes = numberField(
            { id: `rm-${step.id}`, class: 'vnum', name: R.stepMinutes(n) },
            (text) =>
              kit.later(`rm-${step.id}`, (state) => rules.timeStep(state, id, step.id, text)),
          );
          minutes.set(step.minutes === undefined ? '' : String(step.minutes));
          (minutes.el as HTMLInputElement).placeholder = R.minutes;
          return h(
            'div',
            { class: 'editstep' },
            input(`rn-${step.id}`, R.step(n), step.title, (text) =>
              kit.later(`rn-${step.id}`, (state) => rules.nameStep(state, id, step.id, text)),
            ),
            h(
              'div',
              { class: 'editrow' },
              minutes.el,
              index === 0
                ? null
                : h(
                    'button',
                    {
                      class: 'circ',
                      type: 'button',
                      id: `ru-${step.id}`,
                      'aria-label': R.up(n),
                      onclick: () => {
                        kit.flush();
                        deps.write(rules.moveStepUp(deps.read(), id, step.id));
                        const at = document.getElementById(`ru-${step.id}`);
                        (at ?? document.getElementById(`rn-${step.id}`))?.focus();
                      },
                    },
                    icon('up', 20),
                  ),
              h('button', {
                class: 'qremove',
                type: 'button',
                id: `x-${step.id}`,
                'aria-label': R.removeStep(n),
                text: KIT.remove,
                onclick: () => {
                  const near = steps[index + 1] ?? steps[index - 1];
                  kit.change((state) => rules.removeStep(state, id, step.id));
                  document.getElementById(near ? `x-${near.id}` : 'k-step-title')?.focus();
                },
              }),
            ),
          );
        }),
        add.el,
      ),
      h(
        'div',
        { class: 'acts' },
        button('pill ash', 'r-add', R.addStep, take),
        button('pill white', 'r-changed', R.changed, () => {
          kit.flush();
          // Words left in the field are a step that nobody pressed Add for.
          if (add.read() !== '') {
            deps.write(rules.addStep(deps.read(), id, add.read(), deps.now()));
          }
          changing = undefined;
          deps.refresh();
          deps.onTitle();
        }),
        button('textbtn', 'r-delete', R.remove, () => {
          changing = undefined;
          kit.change((state) => rules.removeRoutine(state, id));
        }),
      ),
    );
    kit.watchTyping(built.nodes[1] as HTMLElement, () => {});
    return built;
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
          if (changing === page.id) return ['change', routine?.steps.map((step) => step.id)];
          return [today, routine, state.routines.runs.filter((one) => one.routineId === page.id)];
        }
      }
    },
    page(page: RoutinePage): Built {
      switch (page.kind) {
        case 'routines':
          return listPage();
        case 'newRoutine':
          return newPage();
        case 'routine': {
          const routine = rules.routineOf(deps.read(), page.id);
          if (!routine) return listPage();
          if (changing === page.id) return changePage(routine);
          return run(page.id) && routine.steps.length > 0
            ? runningPage(routine)
            : restingPage(routine);
        }
      }
    },
    /** Said at each draw: leaving a routine leaves changing it too. */
    onPage(page: RoutinePage | undefined): void {
      if (page?.kind !== 'routine' || page.id !== changing) changing = undefined;
    },
  };
}
