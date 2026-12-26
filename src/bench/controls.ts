// The controls the medication log's entry is answered with
// (design/lantern/app/medication-sleep.md section 5): the choice chip, the 1 to 5
// scale, the pill that holds a time or a number, and a field that grows with its
// words. Each is built once and moved in place by `set`, so an answer never
// rebuilds the page under a finger, a picker or a keyboard.

import { formatClockTime } from '../kernel/dates';
import { LOG } from '../app/log-words';
import { h, icon } from './ui';

export interface Control<V> {
  el: HTMLElement;
  /** Shows `value`. A field being typed in keeps what is in it. */
  set: (value: V) => void;
}

export interface Option {
  v: string;
  l: string;
}

const STEP: Record<string, number> = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 };

interface GroupProps {
  id: string;
  /** The question: it is the group's name. */
  label: string;
  options: readonly Option[];
  /** Each part's spoken name, where it says more than its words do. */
  spoken?: (option: Option) => string;
}

/**
 * One choice of a few, or none: tapping the chosen one takes it back. A radio
 * group to a screen reader, with one stop for Tab and the arrow keys inside it.
 */
function group(
  props: GroupProps,
  className: string,
  part: (option: Option) => Node[],
  onChoose: (value: string | undefined) => void,
): Control<string | undefined> {
  let chosen: string | undefined;
  const parts = props.options.map((option) =>
    h(
      'button',
      {
        class: className,
        type: 'button',
        role: 'radio',
        id: `${props.id}-${option.v}`,
        'aria-label': props.spoken?.(option),
        onclick: () => onChoose(option.v === chosen ? undefined : option.v),
      },
      ...part(option),
    ),
  );
  const el = h(
    'div',
    {
      class: className === 'chip' ? 'chips' : 'seg five',
      role: 'radiogroup',
      'aria-labelledby': `${props.id}-l`,
    },
    ...parts,
  );
  el.addEventListener('keydown', (event) => {
    const step = STEP[event.key];
    const at = parts.indexOf(event.target as HTMLElement);
    if (step === undefined || at === -1) return;
    event.preventDefault();
    const next = (at + step + parts.length) % parts.length;
    parts[next]?.focus();
    onChoose(props.options[next]?.v);
  });
  const set = (value: string | undefined): void => {
    chosen = props.options.some((option) => option.v === value) ? value : undefined;
    parts.forEach((node, index) => {
      const on = props.options[index]?.v === chosen;
      node.setAttribute('aria-checked', String(on));
      node.setAttribute('tabindex', on || (chosen === undefined && index === 0) ? '0' : '-1');
    });
  };
  set(undefined);
  return { el, set };
}

/** A chip's ring or check, then its words, which keep their room at 700. */
const chipParts = (option: Option): Node[] => [
  h('span', { class: 'g', 'aria-hidden': 'true' }, icon('check-s', 16)),
  h('span', { class: 'ct', 'data-text': option.l, text: option.l }),
];

export const label = (id: string, text: string): HTMLElement =>
  h('h2', { class: 'qlabel t-label', id: `${id}-l`, text });

/** A question with a few named answers, one of which may be chosen. */
export function chips(
  props: GroupProps,
  onChoose: (value: string | undefined) => void,
): Control<string | undefined> {
  const built = group(props, 'chip', chipParts, onChoose);
  return { el: h('div', { class: 'q' }, label(props.id, props.label), built.el), set: built.set };
}

/** The same chips where any number may be ticked. */
export function chipsMany(
  props: GroupProps,
  onTick: (value: string, on: boolean) => void,
): Control<readonly string[]> {
  let ticked: readonly string[] = [];
  const parts = props.options.map((option) =>
    h(
      'button',
      {
        class: 'chip',
        type: 'button',
        role: 'checkbox',
        id: `${props.id}-${option.v}`,
        onclick: () => onTick(option.v, !ticked.includes(option.v)),
      },
      ...chipParts(option),
    ),
  );
  return {
    el: h(
      'div',
      { class: 'q' },
      label(props.id, props.label),
      h('div', { class: 'chips', role: 'group', 'aria-labelledby': `${props.id}-l` }, ...parts),
    ),
    set(value) {
      ticked = value;
      parts.forEach((node, index) =>
        node.setAttribute('aria-checked', String(value.includes(props.options[index]?.v ?? ''))),
      );
    },
  };
}

/** One of two or three, in the switch's shape, where none may be chosen yet. */
export function unitSwitch(
  props: GroupProps,
  onChoose: (value: string | undefined) => void,
): Control<string | undefined> {
  const built = group(
    props,
    'seg-part',
    (option) => [h('span', { 'data-text': option.l, text: option.l })],
    onChoose,
  );
  built.el.className = 'seg units';
  return built;
}

/**
 * The 1 to 5 scale. The line under it holds the two end labels until a part is
 * chosen, then that part's own anchor (answer 89). With `ends` they never give
 * way, for Before medication, which has no anchors between them.
 */
export function scale(
  props: { id: string; label: string; anchors: readonly string[]; ends?: boolean },
  onChoose: (value: number | null) => void,
): Control<number | null | undefined> {
  const anchor = (value: string) => props.anchors[Number(value)] ?? '';
  const built = group(
    {
      id: props.id,
      label: props.label,
      options: ['1', '2', '3', '4', '5'].map((v) => ({ v, l: v })),
      spoken: ({ v }) => (anchor(v) === '' ? v : `${v}: ${anchor(v)}`),
    },
    'seg-part',
    (option) => [h('span', { 'data-text': option.l, text: option.l })],
    (value) => onChoose(value === undefined ? null : Number(value)),
  );
  // Each part's spoken name has its anchor, so the line is not read again.
  const line = h('p', { class: 'anchors', 'aria-hidden': 'true' });
  return {
    el: h('div', { class: 'q' }, label(props.id, props.label), built.el, line),
    set(value) {
      built.set(typeof value === 'number' ? String(value) : undefined);
      const chosen = typeof value === 'number' && props.ends !== true;
      line.classList.toggle('sel', chosen);
      line.replaceChildren(
        ...(chosen ? [anchor(String(value))] : [anchor('1'), anchor('5')]).map((text) =>
          h('span', { text }),
        ),
      );
    },
  };
}

/** Opens the phone's own picker where a tap on the field alone would not. */
export function openPicker(event: Event): void {
  const input = event.currentTarget as HTMLInputElement;
  try {
    input.showPicker();
  } catch {
    // The browser opens it itself, or has none: the field still takes the keys.
  }
}

/**
 * The pill that holds a time. The phone's own time field lies over it, unseen,
 * so the pill can say "9:30am" as the record does while the tap, the picker and
 * the spoken value are the phone's.
 */
export function timePill(
  id: string,
  name: string,
  onTime: (time: string) => void,
): Control<string | undefined> {
  const text = h('span', { 'aria-hidden': 'true' });
  const input = h('input', {
    type: 'time',
    id,
    'aria-label': name,
    onclick: openPicker,
    onchange: () => onTime(input.value),
  }) as HTMLInputElement;
  const el = h('span', { class: 'vpill' }, text, input);
  return {
    el,
    set(value) {
      const time = value ?? '';
      if (document.activeElement !== input && input.value !== time) input.value = time;
      el.classList.toggle('unset', time === '');
      text.replaceChildren(
        ...(time === '' ? [icon('plus', 16), LOG.setTime] : [formatClockTime(time)]),
      );
    },
  };
}

/** Digits and one point, however the keyboard writes it. */
const figure = (text: string): string => {
  const [whole = '', ...rest] = text
    .replace(/,/g, '.')
    .replace(/[^\d.]/g, '')
    .split('.');
  return rest.length === 0 ? whole : `${whole}.${rest.join('')}`;
};

/** A field for a number, in the pill's shape or the sheet's. */
export function numberField(
  attrs: { id: string; class: string; name?: string; labelledBy?: string },
  onInput: (text: string) => void,
): Control<string | undefined> {
  let dirty = false;
  const input = h('input', {
    class: attrs.class,
    type: 'text',
    inputmode: 'decimal',
    autocomplete: 'off',
    enterkeyhint: 'done',
    'data-typed': true,
    id: attrs.id,
    'aria-label': attrs.name,
    'aria-labelledby': attrs.labelledBy,
    oninput: () => {
      dirty = true;
      const clean = figure(input.value);
      if (clean !== input.value) input.value = clean;
      onInput(clean);
    },
    onkeydown: (event: KeyboardEvent) => {
      if (event.key === 'Enter') input.blur();
    },
    onblur: () => {
      dirty = false;
    },
  }) as HTMLInputElement;
  return {
    el: input,
    set(value) {
      // What is typed and not yet kept stands; once it is kept the two agree,
      // and anything that changes the figure after that shows.
      if (input.value === (value ?? '')) dirty = false;
      else if (!dirty) input.value = value ?? '';
    },
  };
}

/** A label at the left and its pill at the right; larger text stacks them. */
export const valueRow = (id: string, text: string, pill: HTMLElement): HTMLElement =>
  h('div', { class: 'vrow' }, h('label', { class: 't-label', for: id, id: `${id}-l`, text }), pill);

/** A few lines of the person's own words, on ash-8. It grows and never cuts them. */
/**
 * For words that are never kept empty: left empty, the field takes back the ones that are
 * kept. Staying blank, it would say that they had gone.
 */
export function neverEmpty(at: HTMLElement, back: () => void): void {
  at.addEventListener('focusout', ({ target }) => {
    if ((target as HTMLInputElement).value?.trim() === '') back();
  });
}

export function wordsField(
  props: { id: string; label: string; placeholder?: string },
  onInput: (text: string) => void,
): Control<string | undefined> {
  let dirty = false;
  const area = h('textarea', {
    class: 'words',
    id: props.id,
    rows: '1',
    autocapitalize: 'sentences',
    placeholder: props.placeholder,
    'data-typed': true,
    'aria-labelledby': `${props.id}-l`,
    // Asked for when a page is put back as it was left (left.ts).
    onfit: () => grow(),
    onblur: () => {
      dirty = false;
    },
    oninput: () => {
      dirty = true;
      grow();
      onInput(area.value);
    },
  }) as HTMLTextAreaElement;
  const grow = (): void => {
    if (area.offsetParent === null) return;
    area.style.height = 'auto';
    // An empty field is measured with its hint in it, so that a long hint is not cut.
    const empty = area.value === '';
    if (empty) area.value = area.placeholder;
    area.style.height = `${area.scrollHeight}px`;
    if (empty) area.value = '';
  };
  // It is measured once it is on the page, and again when its width or its type changes.
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(grow).observe(area);
  return {
    el: h(
      'div',
      { class: 'q' },
      h('label', {
        class: 'qlabel t-label',
        for: props.id,
        id: `${props.id}-l`,
        text: props.label,
      }),
      area,
    ),
    set(value) {
      if (area.value === (value ?? '')) dirty = false;
      else if (!dirty) area.value = value ?? '';
      grow();
    },
  };
}

/** What follows from a chip: inset behind a rail, there only while the chip is chosen. */
export const followUps = (...children: HTMLElement[]): HTMLElement =>
  h('div', { class: 'follow', hidden: true }, ...children);

/** One of a list of rows, where one is chosen. */
export interface RowChoice {
  id: string;
  text: string;
  value: string;
}

/**
 * Option rows, one of them chosen: a check, and its words at 700. The arrow keys
 * move along them and a press chooses, so that no row is taken on the way past.
 */
export function optionRows(
  labelledBy: string,
  choices: readonly RowChoice[],
  onChoose: (value: string) => void,
): { el: HTMLElement; set: (value: string) => void } {
  const rows = choices.map(({ id, text, value }) =>
    h(
      'button',
      { class: 'opt', type: 'button', role: 'radio', id, onclick: () => onChoose(value) },
      h('span', { 'data-text': text, text }),
      icon('check', 20),
    ),
  );
  const el = h(
    'div',
    { class: 'opts choices', role: 'radiogroup', 'aria-labelledby': labelledBy },
    rows,
  );
  const reach = (at: number): void =>
    rows.forEach((row, index) => row.setAttribute('tabindex', index === at ? '0' : '-1'));
  el.addEventListener('keydown', (event) => {
    const step = STEP[event.key];
    const at = rows.indexOf(event.target as HTMLElement);
    if (step === undefined || at === -1) return;
    event.preventDefault();
    const next = (at + step + rows.length) % rows.length;
    reach(next);
    rows[next]?.focus();
  });
  return {
    el,
    set(value) {
      const at = choices.findIndex((choice) => choice.value === value);
      rows.forEach((row, index) => row.setAttribute('aria-checked', String(index === at)));
      reach(Math.max(0, at));
    },
  };
}
