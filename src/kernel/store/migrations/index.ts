// Kernel migrations.
//
// Two levels exist. The kernel migrates the document shape (`schemaVersion`);
// each module migrates its own slice (`manifest.version`). This file is the
// first. See docs/06-data-model.md "Migration rules" and
// docs/05-architecture.md "Migrations".
//
// Rules that hold for every migration here:
//   - pure functions, `(doc) => doc`, applied in order;
//   - safe to run twice;
//   - a migration may rename or restructure but never drops a key it does not
//     recognise.

import { SCHEMA_VERSION, type AdnotiaDocument } from '../document';
import { DOMAIN_SLICES, PROFILE_PARTS, isObject, withoutVersion } from '../addresses';
import { emptyDomains } from '../domains';
import { gatherLog } from '../log';

export interface MigrationContext {
  now?: Date;
}

/** One step up. Keyed by the version being migrated *from*. */
export type SchemaMigration = (document: unknown, context: MigrationContext) => unknown;

type Bag = Record<string, unknown>;

/**
 * 1 to 2: add the shared domains (ADR-046). Nothing that was there moves or
 * changes. A `domains` object already present is kept, with any of its own keys,
 * and only the parts it lacks are filled in, so running this twice changes
 * nothing.
 */
export function migrateOneToTwo(document: unknown): unknown {
  if (!isObject(document)) throw new Error('That is not an Adnotia document.');
  const held = isObject(document['domains']) ? document['domains'] : {};
  return { ...document, schemaVersion: 2, domains: { ...emptyDomains(), ...held } };
}

/** Move one slice. Where something is already at the new address it stands, its
 * gaps are filled, and the old copy is left where it was rather than dropped. */
function moveSlice(from: Bag, id: string, to: Bag, key: string): void {
  const slice = from[id];
  if (!isObject(slice)) return;
  const moved = withoutVersion(slice);
  const there = to[key];
  if (there === undefined) {
    to[key] = moved;
    delete from[id];
    return;
  }
  if (isObject(there)) to[key] = fillGaps(moved, there);
}

/** `there` over `moved`, two levels into `days`, so a day keeps every answer it has. */
function fillGaps(moved: Bag, there: Bag): Bag {
  const filled: Bag = { ...moved, ...there };
  if (!isObject(moved['days']) || !isObject(there['days'])) return filled;
  const days: Bag = { ...moved['days'], ...there['days'] };
  for (const [date, record] of Object.entries(there['days'])) {
    const older = moved['days'][date];
    if (isObject(older) && isObject(record)) days[date] = { ...older, ...record };
  }
  return { ...filled, days };
}

/**
 * 2 to 3: the rebuilt parts become domains, and everything about a child sits
 * directly in the child's profile (ADR-051). Nothing is dropped, and no night
 * is copied between the sleep log and the medication log.
 */
export function migrateTwoToThree(document: unknown): unknown {
  if (!isObject(document)) throw new Error('That is not an Adnotia document.');

  const modules: Bag = isObject(document['modules']) ? { ...document['modules'] } : {};
  const domains: Bag = isObject(document['domains'])
    ? { ...document['domains'] }
    : { ...emptyDomains() };
  for (const id of DOMAIN_SLICES) moveSlice(modules, id, domains, id);

  const family: Bag = isObject(document['family']) ? { ...document['family'] } : {};
  const children: Bag = {};
  for (const [id, held] of Object.entries(isObject(family['children']) ? family['children'] : {})) {
    children[id] = isObject(held) ? migrateProfile(held) : held;
  }

  return gatherLog({
    ...document,
    schemaVersion: 3,
    modules,
    domains,
    family: { ...family, children },
  } as unknown as AdnotiaDocument);
}

function migrateProfile(held: Bag): Bag {
  const profile: Bag = { ...held };
  const modules: Bag = isObject(held['modules']) ? { ...held['modules'] } : {};
  profile['modules'] = modules;
  moveSlice(modules, 'family-observations', profile, 'observations');

  const routines = modules['family-routines'];
  if (isObject(routines)) {
    const rest: Bag = { ...routines };
    for (const part of PROFILE_PARTS) {
      if (rest[part] === undefined || profile[part] !== undefined) continue;
      profile[part] = rest[part];
      delete rest[part];
    }
    modules['family-routines'] = rest;
  }
  return profile;
}

/**
 * Version 1 is the first shape anybody's data is in: ADR-042 removed the v0
 * import before release, when there was no v0 data anywhere to import. The
 * first real migration is 1 to 2.
 */
export const schemaMigrations: Readonly<Record<number, SchemaMigration>> = {
  1: migrateOneToTwo,
  2: migrateTwoToThree,
};

/** The version of a document read back from storage. */
export function detectSchemaVersion(document: unknown): number {
  if (typeof document === 'object' && document !== null) {
    const version = (document as { schemaVersion?: unknown }).schemaVersion;
    if (typeof version === 'number') return version;
  }
  throw new Error('That is not an Adnotia document: it has no schemaVersion.');
}

/**
 * Bring a document up to the current schema version, one step at a time.
 *
 * A document from a *newer* build is returned untouched rather than mangled:
 * unknown fields are preserved everywhere, so an older build should hand it
 * back intact if the person opens the newer build again.
 */
export function migrateDocument(
  document: unknown,
  context: MigrationContext = {},
): AdnotiaDocument {
  let current = document;
  let version = detectSchemaVersion(current);

  while (version < SCHEMA_VERSION) {
    const step = schemaMigrations[version];
    if (step === undefined) {
      throw new Error(`No migration from schema version ${version} to ${version + 1}.`);
    }
    current = step(current, context);
    const next = detectSchemaVersion(current);
    if (next <= version) {
      throw new Error(`The migration from schema version ${version} did not raise it.`);
    }
    version = next;
  }

  return current as AdnotiaDocument;
}
