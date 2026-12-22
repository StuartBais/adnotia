// Where each part's record lives in the document, from schema version 3.
//
// The medication log and the day logs are domains, beside tasks and routines.
// Everything about a child is directly in the child's profile. What has not
// been rebuilt (planning, and the first build's routines list) stays in
// `modules`. A module never sees any of this: the store resolves it, and so
// does the report engine, through the functions here. See ADR-051.

import type { AdnotiaDocument, ChildProfile, ModuleSlice } from './document';

/** The first build's adult modules that are domains from version 3, by the same names. */
export const DOMAIN_SLICES = [
  'medication',
  'sleep',
  'exercise',
  'mindfulness',
  'preparation',
] as const;

export type DomainSlice = (typeof DOMAIN_SLICES)[number];

/** The parts of the first build's family-routines slice that moved to the profile. */
export const PROFILE_PARTS = ['firstThen', 'chart'] as const;

/**
 * Free text a day of the medication log holds beside what the log itself asks.
 * The report's "What changed in daily life" and "In their words" are built from
 * them. `createdAt` is when the day was first written.
 */
export const LOG_TEXT = ['win', 'miss', 'notes'] as const;
const LOG_OWN = new Set<string>([...LOG_TEXT, 'createdAt']);

type Slice = Record<string, unknown>;
type Days = Record<string, Record<string, unknown>>;

export function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isDomainSlice(id: string): id is DomainSlice {
  return (DOMAIN_SLICES as readonly string[]).includes(id);
}

/** A slice that has moved carries no `version`: the document's stands for it. */
export function withoutVersion(slice: Readonly<Slice>): Slice {
  const { version: _version, ...rest } = slice;
  return rest;
}

/** One module's record. `profile` is the child in use, in the Family space. */
export function readSlice(
  document: Readonly<AdnotiaDocument>,
  id: string,
  profile?: Readonly<ChildProfile>,
): Slice | undefined {
  if (document.space === 'adult') {
    if (isDomainSlice(id)) return document.domains?.[id] as Slice | undefined;
    return document.modules[id];
  }
  if (profile === undefined) return undefined;
  if (id === 'family-observations') return profile.observations as Slice | undefined;
  const held = profile.modules?.[id];
  if (id !== 'family-routines') return held;

  const parts: Slice = {};
  for (const part of PROFILE_PARTS) if (profile[part] !== undefined) parts[part] = profile[part];
  if (held === undefined && Object.keys(parts).length === 0) return undefined;
  // What is in the profile stands over anything a migration left behind.
  return Object.freeze({ ...held, ...parts });
}

/** Write one module's record into a document the caller owns. `undefined` removes it. */
export function writeSlice(
  document: AdnotiaDocument,
  id: string,
  next: Readonly<Slice> | undefined,
  profile?: ChildProfile,
): void {
  if (document.space === 'adult') {
    if (isDomainSlice(id)) {
      const domains = document.domains as Record<string, unknown>;
      if (next === undefined) delete domains[id];
      else domains[id] = withoutVersion(next);
    } else if (next === undefined) delete document.modules[id];
    else document.modules[id] = next as ModuleSlice;
    return;
  }
  if (profile === undefined) throw new Error('No child profile is selected.');

  if (id === 'family-observations') {
    if (next === undefined) delete profile.observations;
    else profile.observations = withoutVersion(next);
    return;
  }
  if (id === 'family-routines') {
    const rest: Slice = { ...next };
    for (const part of PROFILE_PARTS) {
      if (rest[part] === undefined) delete profile[part];
      else (profile as unknown as Slice)[part] = rest[part];
      delete rest[part];
    }
    if (next === undefined) delete profile.modules[id];
    else profile.modules[id] = rest as ModuleSlice;
    return;
  }
  if (next === undefined) delete profile.modules[id];
  else profile.modules[id] = next as ModuleSlice;
}

/**
 * One module's days, as that module should see them.
 *
 * A day of the medication log also holds the day's free text and the time it
 * was first written. Those are the log's (./log.ts), not an answer to anything
 * the module asked, so a day holding nothing else is not a day of its own.
 */
export function daysOfSlice(
  document: Readonly<AdnotiaDocument>,
  id: string,
  profile?: Readonly<ChildProfile>,
): Readonly<Days> {
  const days = readSlice(document, id, profile)?.['days'];
  if (!isObject(days)) return {};
  if (id !== 'medication') return days as Days;

  const own: Days = {};
  for (const [date, record] of Object.entries(days)) {
    if (!isObject(record)) continue;
    const kept = Object.entries(record).filter(([key]) => !LOG_OWN.has(key));
    if (kept.length > 0) own[date] = Object.fromEntries(kept);
  }
  return own;
}
