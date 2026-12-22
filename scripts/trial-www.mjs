// The web files the Android trial carries: the prototype's page as index.html,
// and only the assets it names. The welcome page, the first build and the
// service worker stay out. Run after `npm run build`; written into www/.
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const from = resolve('dist');
const to = resolve('www');
rmSync(to, { recursive: true, force: true });
mkdirSync(to, { recursive: true });

const seen = new Set();
/** Copies an asset and whatever its text names in turn (a script's chunks, a stylesheet's font). */
function take(name) {
  if (seen.has(name)) return;
  seen.add(name);
  const target = resolve(to, name);
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(resolve(from, name), target);
  if (/\.(js|css)$/.test(name)) follow(readFileSync(resolve(from, name), 'utf8'));
}
function follow(text) {
  for (const [, file] of text.matchAll(
    /(?:\/assets\/|\.\/|url\(["']?)([\w.-]+\.(?:js|css|woff2|png|svg))/g,
  )) {
    take(`assets/${file}`);
  }
}

const html = readFileSync(resolve(from, 'bench/index.html'), 'utf8');
follow(html);
take('icon-180.png');
mkdirSync(resolve(to, 'bench'), { recursive: true });
copyFileSync(resolve(from, 'bench/OFL.txt'), resolve(to, 'bench/OFL.txt'));
writeFileSync(resolve(to, 'index.html'), html);
console.log(`www/: index.html and ${seen.size} files\n  ${[...seen].join('\n  ')}`);
