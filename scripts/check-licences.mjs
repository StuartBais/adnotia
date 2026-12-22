// Every dependency's licence, checked against an allowlist.
//
// Adnotia is AGPL-3.0 and its author can put it in Apple's store only because
// they own all of it. Code under the GPL or AGPL that they do not own would take
// that away, so none may ship (design/lantern/app/BUILD-PLAN.md section 5).
//
// Two rules, because two different things are at stake:
//   what ships  (`dependencies`)     permissive only, so the LGPL and MPL fail too
//   what builds (`devDependencies`)  anything but the GPL and AGPL
//
// It reads package-lock.json, which names every package and its licence,
// including the ones for other machines that are not installed here. A package
// with no licence fails: unknown is not permission. Part of `npm run check`.
//
// It does not read Swift or Kotlin packages. Those get their own line here when
// there is a native project to have any.

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const PERMISSIVE = new Set([
  'MIT',
  'MIT-0',
  'ISC',
  '0BSD',
  'BSD-2-Clause',
  'BSD-3-Clause',
  'Apache-2.0',
  'BlueOak-1.0.0',
  'CC0-1.0',
  'Unlicense',
  'Zlib',
  'OFL-1.1',
]);

/** Fine for a tool that builds the app and is not in it. */
const BUILD_ONLY = new Set([
  ...PERMISSIVE,
  'MPL-2.0',
  'LGPL-2.1-only',
  'LGPL-2.1-or-later',
  'LGPL-3.0-only',
  'LGPL-3.0-or-later',
  'CC-BY-4.0',
  'Python-2.0',
]);

/**
 * Whether an SPDX expression is allowed. `A OR B` is a choice, so one allowed
 * side is enough; `A AND B` binds to both. AND binds tighter, as SPDX says.
 */
export function allowed(expression, licences) {
  const tokens = expression.match(/\(|\)|[^\s()]+/g) ?? [];
  let at = 0;
  const atom = () => {
    if (tokens[at] === '(') {
      at++;
      const inner = either();
      at++; // the closing bracket
      return inner;
    }
    const name = tokens[at++];
    if (tokens[at] === 'WITH') at += 2;
    return licences.has(name);
  };
  const both = () => {
    let ok = atom();
    while (tokens[at] === 'AND') {
      at++;
      ok = atom() && ok;
    }
    return ok;
  };
  const either = () => {
    let ok = both();
    while (tokens[at] === 'OR') {
      at++;
      ok = both() || ok;
    }
    return ok;
  };
  return tokens.length > 0 && either() && at >= tokens.length;
}

/** The packages in a lockfile whose licence is not allowed where they are used. */
export function problems(lock) {
  const found = [];
  for (const [path, entry] of Object.entries(lock.packages)) {
    if (path === '' || entry.link === true) continue;
    const ships = entry.dev !== true && entry.devOptional !== true;
    const licence = typeof entry.license === 'string' ? entry.license : '';
    if (allowed(licence, ships ? PERMISSIVE : BUILD_ONLY)) continue;
    found.push({
      name: path.replace(/^.*node_modules\//, ''),
      licence: licence || 'no licence given',
      ships,
    });
  }
  return found;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const root = resolve(import.meta.dirname, '..');
  const lock = JSON.parse(readFileSync(resolve(root, 'package-lock.json'), 'utf8'));
  const found = problems(lock);
  if (found.length > 0) {
    console.error('Licence check failed.\n');
    for (const { name, licence, ships } of found) {
      console.error(`  ${name}  ${licence}  ${ships ? '(ships in the app)' : '(builds the app)'}`);
    }
    console.error('\nSee design/lantern/app/BUILD-PLAN.md section 5.');
    process.exit(1);
  }
  const count = Object.keys(lock.packages).length - 1;
  const shipped = Object.entries(lock.packages).filter(
    ([path, entry]) => path !== '' && entry.dev !== true && entry.devOptional !== true,
  ).length;
  console.log(`Licence check passed across ${count} package(s), ${shipped} of which ship.`);
}
