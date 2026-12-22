// The Today assembler.
//
// The shell owns one check-in for the day. Modules add fields to it; this
// collects them, groups by module in the person's chosen order, applies carry,
// and persists each value under modules.<id>.days[<date>].<fieldId>.
//
// Modules do not choose their own storage key for daily data, and fields never
// validate against each other across modules. See docs/05-architecture.md
// "Today assembler" and docs/01-module-contract.md.

import { loggingDay, type IsoDate } from '../dates/index';
import type { KernelDay } from '../store/document';
import { daysOfSlice } from '../store/addresses';
import type { KernelStore } from '../store/store';
import type { ModuleManifest, TodayField } from '../registry/types';
import {
  card,
  chips,
  chipsMulti,
  detailRow,
  el,
  numberInput,
  scale5,
  textInput,
  timeInput,
  timeList,
  toggleDetail,
  type Control,
} from '../ui/index';
import { carriedValue, readPath, writePath } from './carry';
import { measure, type Budget } from './budget';
import { KERNEL_TODAY } from './kernelFields';

export { carriedValue, readPath, writePath, type CarriedValue } from './carry';
export { BUDGET_STRINGS, measure, type Budget, type MeasureOptions } from './budget';
export { KERNEL_TODAY, kernelTodayCost, type KernelTodayGroup } from './kernelFields';
export {
  KERNEL_RECORDS_TITLE,
  renderKernelRecords,
  type KernelRecordsContext,
} from './kernelRecords';

type DayRecord = Record<string, unknown>;
type Days = Record<IsoDate, DayRecord>;

export interface TodayOptions {
  store: KernelStore;
  /** Enabled modules, in the person's chosen order. */
  modules: readonly ModuleManifest[];
  date?: IsoDate;
  now?: () => Date;
  /** Called after any value is written, for the save confirmation. */
  onSaved?: () => void;
}

export interface TodayView {
  element: HTMLElement;
  date(): IsoDate;
  setDate(date: IsoDate): void;
  budget(): Budget;
  /** Hide optional fields, offered when the check-in runs long. */
  setHideOptional(hide: boolean): void;
}

function daysOf(store: KernelStore, moduleId: string): Days {
  const document_ = store.document();
  const profileId = store.profile();
  const child = profileId === undefined ? undefined : document_.family.children[profileId];
  return daysOfSlice(document_, moduleId, child) as Days;
}

/**
 * One card in the check-in. Almost always a module, but the kernel has fields of
 * its own — wins, misses and the day's note — that no module owns, and they are
 * filled in the same way and by the same code. See ./kernelFields.ts.
 */
interface Group {
  id: string;
  name: string;
  sub?: string;
  fields: readonly TodayField[];
  /** Every day this group has, so carry can look backwards. */
  read: () => Days;
  write: (date: IsoDate, values: DayRecord, changedFieldId: string) => DayRecord;
  controls: Map<string, Control<unknown>>;
}

/** Build the control for one field, seeded from the day or from carry. */
function controlFor(
  field: TodayField,
  seed: unknown,
  onChange: (value: unknown) => void,
): Control<unknown> {
  switch (field.type) {
    case 'scale5':
      return scale5({
        label: field.label,
        anchors: field.anchors ?? [],
        value: typeof seed === 'number' ? seed : null,
        optional: field.optional ?? false,
        onChange,
      }) as unknown as Control<unknown>;

    case 'chips':
      return chips({
        label: field.label,
        options: field.options ?? [],
        value: typeof seed === 'string' ? seed : '',
        optional: field.optional ?? false,
        onChange,
      }) as unknown as Control<unknown>;

    case 'chipsMulti':
      return chipsMulti({
        label: field.label,
        options: field.options ?? [],
        value: Array.isArray(seed) ? (seed as string[]) : [],
        optional: field.optional ?? false,
        onChange,
      }) as unknown as Control<unknown>;

    case 'timeList':
      return timeList({
        label: field.label,
        value: Array.isArray(seed) ? (seed as string[]) : [],
        optional: field.optional ?? false,
        onChange,
      }) as unknown as Control<unknown>;

    case 'time':
      return timeInput({
        label: field.label,
        value: typeof seed === 'string' ? seed : '',
        optional: field.optional ?? false,
        ...(field.hint === undefined ? {} : { hint: field.hint }),
        onChange,
      }) as unknown as Control<unknown>;

    case 'number':
      return numberInput({
        label: field.label,
        value: seed === undefined || seed === null ? '' : String(seed),
        optional: field.optional ?? false,
        ...(field.hint === undefined ? {} : { hint: field.hint }),
        onChange,
      }) as unknown as Control<unknown>;

    case 'toggle':
      return chips({
        label: field.label,
        options: [
          { v: 'yes', l: 'Yes' },
          { v: 'no', l: 'No' },
        ],
        value: typeof seed === 'string' ? seed : '',
        optional: field.optional ?? false,
        onChange,
      }) as unknown as Control<unknown>;

    case 'text':
      return textInput({
        label: field.label,
        value: typeof seed === 'string' ? seed : '',
        optional: field.optional ?? false,
        onChange,
      }) as unknown as Control<unknown>;
  }
}

export const TODAY_STRINGS = {
  /**
   * Not "your day so far" and not a score of it. It names what is underneath —
   * things that already happened — so that the questions below read as the rest
   * of the same record rather than as a separate form.
   */
  soFar: 'So far today',
  /**
   * What is behind the fold, said as a number rather than as "more". A person
   * deciding whether to open it wants to know what it costs, and "if it applies"
   * is the honest framing: these are questions that will often not.
   */
  more: (n: number): string =>
    n === 1 ? 'One more question, if it applies' : `${n} more questions, if they apply`,
  empty: 'Nothing to record yet',
  emptySub:
    'This is where the day gets written down. Turning a tool on in Settings puts its ' +
    'questions here.',
} as const;

export function mountToday(options: TodayOptions): TodayView {
  const { store, modules } = options;
  const now = options.now ?? (() => new Date());

  let date: IsoDate = options.date ?? loggingDay(now());
  let hideOptional = false;

  const root = el('div', { class: 'today' });

  /**
   * Set on first save and never changed. The record-quality footer uses it to
   * tell a same-day entry from one filled in later, so a later edit must not
   * move it. The medication log keeps its own on the day itself (ADR-051).
   */
  function stampCreatedAt(): void {
    store.updateKernel((kernel) => {
      const existing = kernel.days[date];
      if (existing?.createdAt !== undefined) return kernel;
      return {
        ...kernel,
        days: {
          ...kernel.days,
          ...{
            [date]: { ...(existing ?? {}), createdAt: now().toISOString() },
          },
        },
      };
    });
  }

  /** Write one module's working values, and stamp the day as begun. */
  function persist(manifest: ModuleManifest, values: DayRecord, changedFieldId: string): DayRecord {
    const slice = (store.get<Record<string, unknown>>(manifest.id) ?? {
      version: manifest.version,
    }) as Record<string, unknown>;
    const days = { ...((slice['days'] as Days) ?? {}) };

    // A dotted field id is a path: docs/06-data-model.md nests side-effect
    // detail rather than flattening it.
    const record: DayRecord = structuredClone(days[date] ?? {});
    for (const [fieldId, value] of Object.entries(values)) writePath(record, fieldId, value);
    const updates: DayRecord = {};
    if (typeof manifest.derive === 'function') {
      const stored = record['_derived'];
      const automatic: DayRecord =
        typeof stored === 'object' && stored !== null && !Array.isArray(stored)
          ? { ...(stored as DayRecord) }
          : {};
      delete automatic[changedFieldId];
      const derived = manifest.derive(record);
      for (const fieldId of new Set([...Object.keys(automatic), ...Object.keys(derived)])) {
        if (fieldId === '_derived') continue;
        const current = readPath(record, fieldId);
        const wasAutomatic =
          Object.hasOwn(automatic, fieldId) &&
          JSON.stringify(automatic[fieldId]) === JSON.stringify(current);
        if (current !== undefined && current !== '' && current !== null && !wasAutomatic) {
          delete automatic[fieldId];
          continue;
        }
        const computed = derived[fieldId];
        if (computed === undefined && !wasAutomatic) continue;
        const next = computed ?? '';
        writePath(record, fieldId, next);
        values[fieldId] = next;
        updates[fieldId] = next;
        if (computed === undefined) delete automatic[fieldId];
        else automatic[fieldId] = computed;
      }
      if (Object.keys(automatic).length > 0) {
        record['_derived'] = automatic;
        values['_derived'] = automatic;
      } else {
        delete record['_derived'];
        delete values['_derived'];
      }
    }
    const isLog = manifest.id === 'medication';
    if (isLog && record['createdAt'] === undefined) record['createdAt'] = now().toISOString();
    days[date] = record;
    store.set(manifest.id, { ...slice, version: manifest.version, days });

    if (!isLog) stampCreatedAt();
    options.onSaved?.();
    return updates;
  }

  /** The day's free text goes where the document keeps it: see store/log.ts. */
  function persistText(values: DayRecord): DayRecord {
    store.updateLog((log) => {
      const record: DayRecord = structuredClone(log.days[date] ?? {});
      for (const [fieldId, value] of Object.entries(values)) writePath(record, fieldId, value);
      if (record['createdAt'] === undefined) record['createdAt'] = now().toISOString();
      return {
        ...log,
        days: { ...log.days, [date]: record as KernelDay },
      };
    });
    options.onSaved?.();
    return {};
  }

  function groups(): Group[] {
    const list: Group[] = modules
      .filter((manifest) => (manifest.contributes.today ?? []).length > 0)
      .map((manifest) => ({
        id: manifest.id,
        name: manifest.name,
        fields: manifest.contributes.today ?? [],
        read: () => daysOf(store, manifest.id),
        write: (_date, values, changedFieldId) => persist(manifest, values, changedFieldId),
        controls: new Map(),
      }));

    // Last: a person reflects on the day after recording it, and these are the
    // only fields that ask them to write a sentence.
    if (list.length > 0) {
      for (const group of KERNEL_TODAY) {
        list.push({
          id: group.id,
          name: group.name,
          sub: group.sub,
          fields: group.fields,
          read: () => store.log().days as Days,
          write: (_date, values) => persistText(values),
          controls: new Map(),
        });
      }
    }
    return list;
  }

  /**
   * Whether this field already holds something for this day, counting a value
   * carried forward from an earlier one.
   *
   * Nothing that has been answered is ever put away. Hiding a field a person
   * filled in takes their own record off the screen and leaves no way to correct
   * it, which is a worse failure than a long form.
   */
  function answered(field: TodayField, values: DayRecord, group: Group): boolean {
    const carried = carriedValue(field, date, group.read());
    const value = carried === undefined ? values[field.id] : carried.value;
    if (value === undefined || value === null || value === '') return false;
    return !Array.isArray(value) || value.length > 0;
  }

  function renderField(
    group: Group,
    field: TodayField,
    values: DayRecord,
    into: HTMLElement,
  ): void {
    if (hideOptional && field.optional === true && !answered(field, values, group)) return;

    const days = group.read();
    const carried = carriedValue(field, date, days);
    if (carried !== undefined) values[field.id] = carried.value;

    // Follow-ups live in a detail block that is hidden until the parent has a
    // value. followUp is the only way a module may ask for detail.
    const detail = detailRow({ children: [] });
    toggleDetail(detail, false);

    const control = controlFor(field, carried?.value, (value) => {
      values[field.id] = value;
      const updates = group.write(date, values, field.id);
      for (const [fieldId, computed] of Object.entries(updates)) {
        group.controls.get(fieldId)?.set(computed);
      }
      paintFollowUp(value);
    });
    group.controls.set(field.id, control);

    function paintFollowUp(value: unknown): void {
      if (typeof field.followUp !== 'function') return;
      const more = field.followUp(value);
      const show = Array.isArray(more) && more.length > 0;
      detail.replaceChildren();
      if (show) {
        for (const child of more) renderField(group, child, values, detail);
      }
      toggleDetail(detail, show);
    }

    if (field.heading !== undefined) {
      into.append(el('h3', { class: 'field-heading', text: field.heading.title }));
      if (field.heading.sub !== undefined) {
        into.append(el('p', { class: 'hint', text: field.heading.sub }));
      }
    }
    into.append(control.element);
    if (typeof field.followUp === 'function') {
      into.append(detail);
      paintFollowUp(carried?.value);
    }

    if (carried?.from !== undefined && carried.from !== date) {
      const note = el('p', {
        class: 'hint',
        text:
          carried.backwards === true
            ? `Carried back from ${carried.from}, because there is nothing earlier.`
            : `Carried from ${carried.from}.`,
      });
      into.append(note);
    }
  }

  /**
   * What already happened today, across every enabled module, in words.
   *
   * This is what stops the day's record being a form. `groups()` builds a card
   * only for a module that asks a daily question, so a module whose whole
   * contribution is a tool — mindfulness, exercise — recorded something real and
   * appeared nowhere on this screen. It reads its own day record and nothing
   * else, the same as `derive` and the day table do.
   *
   * A quiet day prints nothing at all: no card, no heading, no empty row. A gap
   * is a fact, never a failure, and the absence of a line is how that is said.
   */
  function logCard(): HTMLElement | undefined {
    const lines: { weight: number; text: string }[] = [];
    for (const manifest of modules) {
      const log = manifest.contributes.log;
      if (log === undefined) continue;
      const day = (daysOf(store, manifest.id)[date] ?? {}) as Readonly<Record<string, unknown>>;
      for (const text of log.lines(day)) {
        if (text.trim() !== '') lines.push({ weight: log.weight, text });
      }
    }
    if (lines.length === 0) return undefined;

    lines.sort((a, b) => a.weight - b.weight);
    const list = el('ul', { class: 'sofar' });
    for (const line of lines) list.append(el('li', { text: line.text }));
    return card({ title: TODAY_STRINGS.soFar, children: [list] });
  }

  function paint(): void {
    root.replaceChildren();

    const sofar = logCard();
    if (sofar !== undefined) root.append(sofar);

    for (const group of groups()) {
      const body = el('div', {});
      // A deep copy: the store hands back frozen objects, and a shallow spread
      // would leave the nested ones frozen for writePath to fail on.
      const values: DayRecord = structuredClone(group.read()[date] ?? {}) as DayRecord;

      // A card opens at what it needs and keeps the rest within reach.
      //
      // The medication log declares thirteen fields, six of them optional, and
      // rendered all thirteen at once — which is why the day's record read as a
      // dose form even once the other modules appeared above it. Optional
      // questions now sit behind one disclosure, and docs/01-module-contract.md
      // already fails "a field shown unconditionally that most people leave
      // blank" on review; this is that rule with somewhere to put the answer.
      //
      // Anything already answered stays open, so nothing a person wrote is ever
      // put away, and a card whose optional fields are all filled in shows no
      // disclosure at all.
      const open: TodayField[] = [];
      const more: TodayField[] = [];
      for (const field of group.fields) {
        (field.optional === true && !answered(field, values, group) ? more : open).push(field);
      }

      // A card with nothing open has no opening to keep short. Folding all of it
      // costs a click and hides a two-question card behind a heading, so a card
      // that is entirely optional simply shows itself.
      if (open.length === 0) {
        open.push(...more.splice(0, more.length));
      }

      for (const field of open) renderField(group, field, values, body);

      if (more.length > 0 && !hideOptional) {
        const rest = el('div', { class: 'more-body' });
        for (const field of more) renderField(group, field, values, rest);
        const fold = el('details', { class: 'more' });
        fold.append(el('summary', { text: TODAY_STRINGS.more(more.length) }), rest);
        body.append(fold);
      }

      root.append(
        card({
          title: group.name,
          children: [body],
          ...(group.sub === undefined ? {} : { sub: group.sub }),
        }),
      );
    }

    // Whether anything was drawn, not whether anything is enabled.
    //
    // These are not the same question, and testing the wrong one left the Family
    // space with a blank tab: both parent modules are enabled, neither declares
    // a `today` field — the observation log is a tool — so `groups()` was empty,
    // the empty state did not fire, and Today rendered a date picker over
    // nothing at all.
    if (root.children.length === 0) {
      root.append(card({ title: TODAY_STRINGS.empty, sub: TODAY_STRINGS.emptySub }));
    }
  }

  paint();

  return {
    element: root,
    date: () => date,
    setDate(next) {
      date = next;
      paint();
    },
    budget: () => measure(modules, { includeKernel: true }),
    setHideOptional(hide) {
      hideOptional = hide;
      paint();
    },
  };
}
