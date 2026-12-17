import manifest from './bench.webmanifest?no-inline';

/**
 * A manifest of the prototype's own (answers 54 and 153), so `/bench/` can be
 * installed from Chrome on Android and opened full screen, apart from the
 * app. Its scope and start are `/bench/` and nothing else. It is linked from
 * here, when the prototype starts, and not from the page: the build takes the
 * app's own manifest link off this page, and the app's pages never load this
 * file, so neither can install the other.
 */
export function linkManifest(doc: Document = document): void {
  if (doc.querySelector('link[rel="manifest"]')) return;
  const link = doc.createElement('link');
  link.rel = 'manifest';
  link.href = manifest;
  doc.head.append(link);
}
