// The clock of the Focus timer or a practice, pinned over the tabs while it runs
// (ADR-058): what it is on, the bar, and the minutes left. It stands where the
// Now capsule does and is built from the same parts, because it is the same thing:
// what is running now.

import type { ClockFacts } from '../app/clocks';
import { CLOCK, T, TOOLS } from '../app/strings';
import { bar, h, patchBar, type BarLook } from './ui';

export interface ClockLook {
  /** What it is on, in the person's words where they gave any. */
  name: string;
  words: string;
  label: string;
  bar: BarLook;
}

export function clockLook(facts: ClockFacts, byMinute: boolean): ClockLook {
  const { clock, over, left } = facts;
  const name = clock.rest ? CLOCK.rest : (clock.what ?? TOOLS.names[clock.tool]);
  return {
    name,
    words: over ? CLOCK.up : CLOCK.left(left),
    label: over ? CLOCK.over(name) : CLOCK.running(name, left, facts.ends),
    bar: {
      state: over ? 'over' : 'burn',
      p: byMinute ? left / clock.minutes : facts.p,
      frozen: false,
    },
  };
}

export interface ClockPillProps {
  look: ClockLook;
  /** Lifted on charcoal; plain charcoal on white. */
  lifted: boolean;
  current: () => ClockLook | undefined;
  onOpen: () => void;
}

export function clockPill({ look, lifted, current, onOpen }: ClockPillProps) {
  const theBar = bar('capsule', look.bar);
  const words = h('b', { text: look.words });
  const el = h(
    'button',
    {
      class: lifted ? 'capsule lift' : 'capsule',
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
    h('span', { class: 'c2', 'aria-hidden': 'true' }, words),
  );
  return {
    el,
    patch() {
      const now = current();
      if (!now) return;
      patchBar(theBar, 'capsule', now.bar);
      if (words.textContent !== now.words) words.textContent = now.words;
      if (el.getAttribute('aria-label') !== now.label) el.setAttribute('aria-label', now.label);
    },
  };
}
