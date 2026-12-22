// Static no-network audit over the shipped source.
//
// The CSP enforces this in the browser and tests/harness/no-network.ts enforces it
// under test. This catches it earlier: at `npm run check`, before anything runs.
//
// Scope is deliberately narrow — the served documents, src/, and the phone app's
// native sources once they exist — because tests/ and reference/ mention these
// APIs legitimately.
//
// The native half is written before there is anything for it to read, so the
// first Swift or Kotlin file in the repository is held to the rule. It covers
// what the app must never contain. It cannot see inside a compiled dependency:
// Android leaves the internet permission out for that (answer 154), and iOS has
// no such switch, so its dependencies are read by hand.
//
// Part of `npm run check`, alongside the contrast check. Linting is the one
// piece of `check` still missing; it needs a linter, which is a dependency
// decision for a human.

import { readFileSync } from 'node:fs';
import { readdir } from 'node:fs/promises';
import { join, relative, resolve } from 'node:path';
import { FORBIDDEN_WEB, nativeRules, violations } from './network-rules.mjs';

const root = resolve(import.meta.dirname, '..');

const EXTENSIONS = ['.ts', '.js', '.mjs', '.css', '.html'];

/** Where native code may sit. `plugins` is for the ones written here (answer 150). */
const NATIVE = ['ios', 'android', 'plugins'];
/** Built or fetched, not written here. */
const SKIPPED = new Set(['node_modules', 'Pods', 'build', '.gradle', 'DerivedData']);

async function filesUnder(dir, wanted = (name) => EXTENSIONS.some((ext) => name.endsWith(ext))) {
  const found = [];
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return found;
  }
  for (const entry of entries) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!SKIPPED.has(entry.name)) found.push(...(await filesUnder(path, wanted)));
    } else if (wanted(entry.name)) found.push(path);
  }
  return found;
}

/**
 * Every document the build serves, and each is named rather than globbed.
 *
 * This used to audit one `index.html` and swallow a missing file. When the app
 * moved to `app/index.html` that would have kept printing "audit passed" while
 * checking the welcome page and not the app — hard rule 1 unenforced, silently,
 * with a green tick. A named file that is absent is now a failure.
 *
 * The benchmark prototype is the third. It is linked from nowhere, but it is
 * served from the same origin and held on the owner's phone, so the rule is the
 * same for it as for the app.
 */
const REQUIRED = [
  join(root, 'index.html'),
  join(root, 'app', 'index.html'),
  join(root, 'bench', 'index.html'),
];
const targets = [...REQUIRED, ...(await filesUnder(join(root, 'src')))];
const native = (
  await Promise.all(
    NATIVE.map((dir) => filesUnder(join(root, dir), (name) => nativeRules(name) !== undefined)),
  )
).flat();
const failures = [];

function report(path, found) {
  for (const { line, what, text } of found) {
    failures.push(`${relative(root, path)}:${line}  ${what}\n    ${text}`);
  }
}

for (const path of targets) {
  let source;
  try {
    source = readFileSync(path, 'utf8');
  } catch {
    if (REQUIRED.includes(path)) {
      failures.push(
        `${relative(root, path)}  is missing, so this audit was not covering it. ` +
          'Point REQUIRED at wherever it went.',
      );
    }
    continue;
  }
  report(path, violations(source, FORBIDDEN_WEB));
}
for (const path of native) report(path, violations(readFileSync(path, 'utf8'), nativeRules(path)));

if (failures.length > 0) {
  console.error('No-network audit failed. Adnotia sends nothing anywhere.\n');
  for (const failure of failures) console.error(`  ${failure}\n`);
  console.error('See docs/03-scope.md "Data and privacy commitments".');
  process.exit(1);
}

console.log(
  `No-network audit passed across ${targets.length} web file(s) and ` +
    `${native.length} native file(s).`,
);
