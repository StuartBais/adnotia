/**
 * The clipboard, with the same fallback the monolith used: some browsers refuse
 * `writeText` outside a user gesture they recognise, and a person who cannot
 * copy still has Print.
 */
export async function writeToClipboard(text: string): Promise<void> {
  const clipboard = globalThis.navigator?.clipboard;
  if (clipboard?.writeText !== undefined) {
    await clipboard.writeText(text);
    return;
  }
  const area = document.createElement('textarea');
  area.style.cssText = 'position:fixed;opacity:0';
  area.value = text;
  document.body.append(area);
  area.select();
  const copied = document.execCommand('copy');
  area.remove();
  if (!copied) throw new Error('copy refused');
}
