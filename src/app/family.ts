// The rules of Family (ADR-061): the children, and what a parent keeps for each.
// Pure, as actions.ts is.
//
// A child's own tools are drawn and changed by the same code as an adult's, over a view
// of the state in which the routines, and the words half typed, are that child's. The
// view holds no other child, so nothing about one can reach another's page.

import * as routines from '../domains/routines';
import type { IsoDate } from '../kernel/dates';
import { AGE_BANDS, isValidNickname, newProfileId } from '../kernel/family/profiles';
import type { ChildProfile } from '../kernel/store';
import type { Observation } from '../modules/family-observations/entries';
import { award, startAgain, type Chart, type FirstThen } from '../modules/family-routines/state';
import { CHART_STRINGS } from '../modules/family-routines/strings';
import type { Changed } from './actions';
import { allEntries, dropEntry, entriesOn, putEntry, withEntries } from './entries';
import { FAMILY } from './family-words';
import { clearTyped, freshId, removeEntry, routineOf, saved, typedIn, typeIn } from './kit';
import { LOG } from './log-words';
import { isChildPage, ofChild, type AppDomains } from './state';
import { FAMILY_NAMES } from './strings';
import { use } from './tools';

export type Child = ChildProfile & { id: string };

/** Oldest first, so the order never moves under a parent. */
export const childrenOf = (state: AppDomains): Child[] =>
  Object.entries(state.children ?? {})
    .map(([id, child]) => ({ ...child, id }))
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));

export const childOf = (state: AppDomains, id: string): ChildProfile | undefined =>
  state.children?.[id];

/** The first of the bands is what stands until another is chosen. */
export const FIRST_BAND: string = AGE_BANDS[0].v;

export function addChild(
  state: AppDomains,
  nickname: string,
  ageBand: string,
  now: Date,
): { state: AppDomains; id: string } | undefined {
  if (!isValidNickname(nickname)) return undefined;
  let id = newProfileId();
  while (state.children?.[id] !== undefined) id = newProfileId();
  const child: ChildProfile = {
    nickname: nickname.trim(),
    ageBand,
    createdAt: now.toISOString(),
    modules: {},
  };
  const next = { ...state, children: { ...state.children, [id]: child } };
  return { state: clearTyped(use(next, 'family'), 'family'), id };
}

const withChild = (state: AppDomains, id: string, change: Partial<ChildProfile>): AppDomains => {
  const child = childOf(state, id);
  return child === undefined
    ? state
    : { ...state, children: { ...state.children, [id]: { ...child, ...change } } };
};

/** A name cleared while it is typed keeps its last words, so no child is nameless. */
export const nameChild = (state: AppDomains, id: string, nickname: string): AppDomains =>
  isValidNickname(nickname) ? withChild(state, id, { nickname: nickname.trim() }) : state;

export const setBand = (state: AppDomains, id: string, ageBand: string): Changed => ({
  state: withChild(state, id, { ageBand }),
  announce: LOG.saved,
});

/** Everything about them goes, the words half typed and the pages open with it. There is no Undo. */
export function removeChild(state: AppDomains, id: string): Changed {
  const { [id]: gone, ...others } = state.children ?? {};
  if (gone === undefined) return { state };
  const { children: _all, ...rest } = state;
  const { drafts, ui } = state.bench;
  const stack = ui?.stack.filter((page) => !isChildPage(page) || page.id !== id) ?? [];
  const fields = Object.fromEntries(
    Object.entries(drafts.fields).filter(([key]) => !key.startsWith(ofChild(id))),
  );
  const bench = {
    ...state.bench,
    drafts: { ...drafts, fields },
    ...(ui === undefined ? {} : { ui: { ...ui, stack } }),
  };
  return {
    state: {
      ...rest,
      bench,
      ...(Object.keys(others).length === 0 ? {} : { children: others }),
    } as AppDomains,
    announce: FAMILY.removed(gone.nickname),
  };
}

// ---------------------------------------------------------------- one child's view

/** The state as one child's tools see it. */
export type View = AppDomains & Pick<ChildProfile, 'firstThen' | 'chart'>;

const KEPT = ['routines', 'observations', 'firstThen', 'chart'] as const;
const NO_ROUTINES: routines.Shelf = Object.freeze({ routines: [], runs: [] });

export function viewOf(state: AppDomains, id: string): View {
  const { children: _every, ...rest } = state;
  const child = childOf(state, id);
  const fields = Object.fromEntries(
    Object.entries(state.bench.drafts.fields)
      .filter(([key]) => key.startsWith(ofChild(id)))
      .map(([key, text]) => [key.slice(ofChild(id).length), text]),
  );
  const view = {
    ...rest,
    bench: { ...state.bench, drafts: { fields } },
    ...Object.fromEntries(KEPT.map((key) => [key, child?.[key]])),
    routines: child?.routines ?? NO_ROUTINES,
  };
  return view as View;
}

/** The state with what one child's tools changed in it, and nothing else of theirs. */
export function withView(state: AppDomains, id: string, view: View): AppDomains {
  const child = childOf(state, id);
  if (child === undefined) return state;
  const next: ChildProfile = { ...child };
  let written = false;
  for (const key of KEPT) {
    const value = view[key];
    if (value === (child[key] ?? (key === 'routines' ? NO_ROUTINES : undefined))) continue;
    written = true;
    if (value === undefined) delete next[key];
    else Object.assign(next, { [key]: value });
  }
  const { drafts } = state.bench;
  const fields = {
    ...Object.fromEntries(
      Object.entries(drafts.fields).filter(([key]) => !key.startsWith(ofChild(id))),
    ),
    ...Object.fromEntries(
      Object.entries(view.bench.drafts.fields).map(([key, text]) => [ofChild(id) + key, text]),
    ),
  };
  const done = {
    ...state,
    children: { ...state.children, [id]: next },
    bench: { ...state.bench, drafts: { ...drafts, fields } },
  };
  // Writing in a tool puts it on Home, as it does for every other.
  return written ? use(done, 'family') : done;
}

// ---------------------------------------------------------------- what was noticed

export type Note = Observation & { date: IsoDate };

/** Each with its day, the last written first within one. */
export function notesOf(view: AppDomains): Note[] {
  const all = allEntries<Observation>(view, 'observations');
  const days = new Map<IsoDate, Note[]>();
  for (const note of all) days.set(note.date, [note, ...(days.get(note.date) ?? [])]);
  return [...days.values()].flat();
}

export const noteOf = (view: AppDomains, id: string): Note | undefined =>
  notesOf(view).find((note) => note.id === id);

/** An answer left blank is not kept as one. */
const answered = (note: Observation): Observation => {
  const { before = '', helped = '', ...rest } = note;
  return {
    ...rest,
    ...(before.trim() === '' ? {} : { before: before.trim() }),
    ...(helped.trim() === '' ? {} : { helped: helped.trim() }),
  } as Observation;
};

/** One taken back is in the form again, all of it, unless another is begun there. */
function formAgain(view: AppDomains, note: Note): AppDomains {
  const words = { what: note.what, before: note.before ?? '', helped: note.helped ?? '' };
  if (Object.keys(words).some((field) => typedIn(view, `note-${field}`).trim() !== '')) return view;
  return Object.entries({ ...words, where: note.where, when: note.date }).reduce(
    (state, [field, text]) => typeIn(state, `note-${field}`, text),
    view,
  );
}

/** The words stay out of the Next line: it stands under whatever page comes after. */
export function addNote(
  view: AppDomains,
  date: IsoDate,
  given: Omit<Observation, 'id'>,
  now: Date,
): Changed {
  const taken = notesOf(view).map((note) => note.id);
  const note = answered({ ...given, what: given.what.trim(), id: freshId(taken, now) });
  if (note.what === '') return { state: view };
  return saved(
    clearTyped(putEntry(view, 'observations', date, note, now), 'note'),
    FAMILY_NAMES.notes,
    (later) => {
      const held = noteOf(later, note.id);
      return held === undefined
        ? later
        : formAgain(dropEntry(later, 'observations', held.date, note.id), held);
    },
  );
}

/** When a day was first written in, which nothing changes. */
function madeOn(view: AppDomains, date: IsoDate): string | undefined {
  const made = view.observations?.days?.[date]?.['createdAt'];
  return typeof made === 'string' ? made : undefined;
}

/** Typed on its own page. What happened, cleared, keeps its last words. */
export function changeNote(
  view: AppDomains,
  id: string,
  change: Partial<Omit<Observation, 'id'>>,
): AppDomains {
  const note = noteOf(view, id);
  if (note === undefined || change.what?.trim() === '') return view;
  const { date } = note;
  const next = entriesOn<Observation>(view, 'observations', date).map((held) =>
    held.id === id ? answered({ ...held, ...change }) : held,
  );
  return withEntries(view, 'observations', date, next, madeOn(view, date));
}

/**
 * To another day, where it is the last written. `since` is as it was before a run of
 * these, and is what Undo goes back to.
 */
export function moveNote(
  view: AppDomains,
  id: string,
  to: IsoDate,
  now: Date,
  since: AppDomains = view,
): Changed {
  const note = noteOf(view, id);
  if (note === undefined || note.date === to) return { state: view };
  const { date: on, ...entry } = note;
  const from = noteOf(since, id)?.date ?? on;
  const at = entriesOn(since, 'observations', from).findIndex((held) => held.id === id);
  const made = madeOn(since, from);
  const next = putEntry(dropEntry(view, 'observations', on, id), 'observations', to, entry, now);
  return saved(next, FAMILY_NAMES.notes, (later) => {
    const held = noteOf(later, id);
    if (held?.date !== to) return later;
    const { date: _to, ...words } = held;
    const off = dropEntry(later, 'observations', to, id);
    const day = [...entriesOn(off, 'observations', from)];
    day.splice(at, 0, words);
    return withEntries(off, 'observations', from, day, made);
  });
}

export const removeNote = (view: AppDomains, note: Note): Changed =>
  removeEntry(view, 'observations', note.date, note.id, FAMILY_NAMES.notes);

// ---------------------------------------------------------------- when a routine happens

export const setAnchor = (
  view: AppDomains,
  id: string,
  anchor: routines.Anchor | undefined,
): AppDomains => {
  if (routineOf(view, id) === undefined) return view;
  const kept = anchor?.kind === 'event' && anchor.text.trim() === '' ? undefined : anchor;
  const next = routines.setAnchor(view.routines.routines, id, kept);
  return { ...view, routines: { ...view.routines, routines: next } };
};

// ---------------------------------------------------------------- first and then

const withPair = (view: AppDomains, firstThen: FirstThen | undefined): AppDomains =>
  ({ ...view, firstThen }) as View;

/** Both halves, or neither. */
export function setPair(view: View, given: FirstThen): Changed {
  const pair = { ...view.firstThen, first: given.first.trim(), then: given.then.trim() };
  if (pair.first === '' || pair.then === '') return { state: view };
  const was = view.firstThen;
  return saved(clearTyped(withPair(view, pair), 'pair'), FAMILY_NAMES.pair, (later) =>
    withPair(later, was),
  );
}

export function clearPair(view: View): Changed {
  const was = view.firstThen;
  if (was === undefined) return { state: view };
  return {
    state: clearTyped(withPair(view, undefined), 'pair'),
    announce: LOG.cleared,
    undo: {
      lines: { line1: FAMILY.cleared, line2: FAMILY_NAMES.pair },
      name: LOG.undo(FAMILY.cleared),
      inverse: (later) => ((later as View).firstThen === undefined ? withPair(later, was) : later),
      about: [],
    },
  };
}

// ---------------------------------------------------------------- the star chart

/** A chart as it is typed: the goal is what stands in its field. */
export interface ChartForm {
  earns: string;
  goal: string;
  reward: string;
}

/** What the chart is for. The stars on it are never changed by this. */
export function setChart(view: View, given: ChartForm): Changed {
  const earns = given.earns.trim();
  if (earns === '') return { state: view };
  const { goal: _goal, reward: _reward, ...rest } = view.chart ?? { earns, points: 0 };
  const goal = Math.round(Number(given.goal));
  const reward = given.reward.trim();
  const chart: Chart = {
    ...rest,
    earns,
    ...(Number.isFinite(goal) && goal >= 1 ? { goal: Math.min(goal, 100) } : {}),
    ...(reward === '' ? {} : { reward }),
  };
  return { state: clearTyped({ ...view, chart } as View, 'chart'), announce: LOG.saved };
}

/** One, because a parent pressed it. Nothing takes one back, so there is no Undo (answer 123). */
export const giveStar = (view: View): Changed =>
  view.chart === undefined
    ? { state: view }
    : {
        state: { ...view, chart: award(view.chart) } as View,
        announce: CHART_STRINGS.awarded,
      };

export const chartAgain = (view: View): Changed =>
  view.chart === undefined
    ? { state: view }
    : { state: { ...view, chart: startAgain(view.chart) } as View, announce: LOG.saved };
