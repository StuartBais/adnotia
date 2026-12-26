// What is running, pinned over the tabs, where it is not a task (ADR-058): the clock of
// the Focus timer or a practice, with its bar and the minutes left, or a routine, with
// the step it is at (ADR-064). It stands where the Now capsule does and is built from the
// same parts, because it is the same thing: what is running now.

import type { ClockFacts, Pinned } from '../app/clocks';
import { CLOCK, T, TOOLS } from '../app/strings';
import { bar, h, patchBar, sep, type BarLook } from './ui';

export interface PinLook {
  /** What it is on, in the person's words where they gave any. */
  name: string;
  words: string;
  label: string;
  /** None where there is no length to draw. */
  bar?: BarLook;
  /** After the words, whose routine it is. */
  of?: string;
}

function clockLook(facts: ClockFacts, byMinute: boolean): PinLook {
  const { clock, over, left } = facts;
  const name = clock.rest ? CLOCK.rest : (clock.what ?? TOOLS.names[clock.tool]);
  const up = clock.rest ? CLOCK.restOver : CLOCK.up;
  return {
    name,
    words: over ? up : CLOCK.left(left),
    label: !over ? CLOCK.running(name, left, facts.ends) : clock.rest ? `${up}.` : CLOCK.over(name),
    bar: {
      state: over ? 'over' : 'burn',
      p: byMinute ? left / clock.minutes : facts.p,
      frozen: false,
    },
  };
}

export function pinLook(pin: Pinned, byMinute: boolean): PinLook {
  if (pin.kind === 'clock') return clockLook(pin.facts, byMinute);
  const words = CLOCK.at(pin.at, pin.of);
  const { title } = pin.routine;
  return { name: pin.step, words, of: title, label: CLOCK.routine(pin.step, words, title) };
}

export interface ClockPillProps {
  look: PinLook;
  /** Lifted on charcoal; plain charcoal on white. */
  lifted: boolean;
  current: () => PinLook | undefined;
  onOpen: () => void;
}

export function clockPill({ look, lifted, current, onOpen }: ClockPillProps) {
  const theBar = look.bar && bar('capsule', look.bar);
  const words = h('b', { class: look.bar ? undefined : 'still', text: look.words });
  const el = h(
    'button',
    {
      class: `capsule${lifted ? ' lift' : ''}${theBar ? '' : ' nobar'}`,
      type: 'button',
      id: 'b-clock',
      'aria-label': look.label,
      onclick: onOpen,
    },
    h(
      'span',
      { class: 'c1', 'aria-hidden': 'true' },
      h('span', { class: 'nowtag', text: T.now }),
      h('span', { class: 'cstep', text: look.name }),
    ),
    theBar,
    h(
      'span',
      { class: 'c2', 'aria-hidden': 'true' },
      words,
      look.of === undefined
        ? null
        : h('span', { class: 'tn' }, sep(), h('span', { text: look.of })),
    ),
  );
  return {
    el,
    patch() {
      const now = current();
      if (!now) return;
      if (theBar && now.bar) patchBar(theBar, 'capsule', now.bar);
      if (words.textContent !== now.words) words.textContent = now.words;
      if (el.getAttribute('aria-label') !== now.label) el.setAttribute('aria-label', now.label);
    },
  };
}
