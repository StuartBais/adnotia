// How a page was left, so that going back finds it like that (ADR-064): how far down it
// was scrolled, which of its rows with a down arrow were open, and what was tapped on it
// to leave. It is held in memory and by nothing else, so a page opened after a restart
// opens as it always has.

export interface LeftPage {
  /** Which page it was, and everything under it: the same page elsewhere is another. */
  page: string;
  /** How far down each scrolling part was, by its scroll key. */
  scroll: Record<string, number>;
  /** Its rows with a down arrow, by id, and whether each was open. */
  rows: Record<string, boolean>;
  /** The control that opened the page after it, by id. */
  opener?: string | undefined;
}

/** How far down each scrolling part of `root` is. */
export function scrollOf(root: ParentNode): Record<string, number> {
  const out: Record<string, number> = {};
  for (const node of root.querySelectorAll<HTMLElement>('[data-scroll-key]')) {
    out[node.dataset['scrollKey'] ?? ''] = node.scrollTop;
  }
  return out;
}

/**
 * Each scrolling part of `root` put where `scroll` has it, which is then crossed off. A
 * page whose own code is still on its way has no height to scroll in, so its place stays
 * in `scroll` for when it has.
 */
export function scrollTo(root: ParentNode, scroll: Record<string, number>): void {
  for (const node of root.querySelectorAll<HTMLElement>('[data-scroll-key]')) {
    const key = node.dataset['scrollKey'] ?? '';
    const top = scroll[key];
    if (top === undefined) continue;
    node.scrollTop = top;
    if (top === 0 || node.scrollTop > 0) delete scroll[key];
  }
}

/** The rows on `root` that open and close (daykit.ts, fold). */
const turning = (root: ParentNode) =>
  root.querySelectorAll<HTMLElement>('button[aria-expanded][aria-controls][id]');

export const leftAs = (page: string, root: ParentNode): LeftPage => ({
  page,
  scroll: scrollOf(root),
  rows: Object.fromEntries(
    [...turning(root)].map((row) => [row.id, row.getAttribute('aria-expanded') === 'true']),
  ),
});

/**
 * The rows as they were. Not by pressing them: a press is the person's, and may do more
 * than open the row. What was hidden has had no size until now, so the fields of the
 * person's own words are told to take theirs (controls.ts, wordsField), before the page
 * is put back at the place it was scrolled to.
 */
export function openAsLeft(root: ParentNode, rows: LeftPage['rows']): void {
  for (const row of turning(root)) {
    const open = rows[row.id];
    const inside = row.ownerDocument.getElementById(row.getAttribute('aria-controls') ?? '');
    if (open === undefined || !inside) continue;
    row.setAttribute('aria-expanded', String(open));
    inside.hidden = !open;
  }
  for (const field of root.querySelectorAll('textarea')) field.dispatchEvent(new Event('fit'));
}

/**
 * The pages under the one on screen, each as it was left. `turn` is told how the last page
 * was left and which pages are open now, the tab itself first and the one on screen last.
 * It answers with how that one was left, if it was gone back to, and forgets every page
 * that is no longer under it: opened again, a page starts at its top.
 */
export function pagesLeft() {
  const kept = new Map<string, LeftPage>();
  return {
    turn(left: LeftPage, open: readonly string[]): LeftPage | undefined {
      kept.set(left.page, left);
      const under = open.slice(0, -1);
      const back = kept.get(open[open.length - 1] ?? '');
      for (const page of [...kept.keys()]) if (!under.includes(page)) kept.delete(page);
      return back;
    },
    forget: () => kept.clear(),
  };
}
