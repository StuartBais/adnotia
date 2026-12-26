import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// Where a control the keyboard reaches comes to rest, from the stylesheet
// (WCAG 2.4.7 and 2.4.11). The places' body and the drawer's lists run on
// under what covers their foot: the dock line with the capsule and capture,
// and the drawer's covered row. A browser scrolls a focused control into the
// scroller's box, which includes that band, so the scrollers say how much of
// it to keep clear. jsdom lays nothing out, so the rules are read as text and
// worked out at 390 × 844 with the board's insets of 54 and 34.

const css = readFileSync(resolve(process.cwd(), 'src/bench/bench.css'), 'utf8').replace(
  /\/\*[\s\S]*?\*\//g,
  '',
);

const tokens = new Map(
  [...(/:root\s*\{([^}]*)\}/.exec(css)?.[1] ?? '').matchAll(/(--[a-z0-9-]+):\s*([^;]+);/g)].map(
    (match) => [match[1]!, match[2]!.trim()],
  ),
);

/** A screen to work lengths out on: its safe areas, its height, and any token it sets itself. */
interface Screen {
  top: number;
  bottom: number;
  height: number;
  tokens?: Record<string, string>;
}
const BOARD: Screen = { top: 54, bottom: 34, height: 844 };

/** A length in px, its custom properties and the safe areas worked out. */
function px(value: string, on: Screen = BOARD): number {
  const expression = value
    .replace(/env\(safe-area-inset-top[^)]*\)/g, `${on.top}px`)
    .replace(/env\(safe-area-inset-bottom[^)]*\)/g, `${on.bottom}px`)
    .replace(/var\((--[a-z0-9-]+)(?:,[^)]*)?\)/g, (_, name: string) => {
      const raw = on.tokens?.[name] ?? tokens.get(name);
      if (raw === undefined) throw new Error(`No ${name} in :root`);
      return `(${px(raw, on)})`;
    })
    .replace(/100%/g, `${on.height}px`)
    .replace(/(-?[\d.]+)px/g, '$1')
    .replace(/\bcalc\b/g, '')
    .replace(/\bmax\b/g, 'Math.max');
  if (!/^[\d\s.+\-*/(),Mathmax]*$/.test(expression)) throw new Error(`Not a length: ${value}`);
  return Number(new Function(`return ${expression};`)());
}

/** The bottom of a rule's scroll-padding, in px. */
function paddingBottom(selector: string): number {
  const body = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].find(
    (match) => match[1]!.trim() === selector,
  )?.[2];
  const value = /scroll-padding:\s*([^;]+);/.exec(body ?? '')?.[1];
  if (value === undefined) throw new Error(`${selector} has no scroll-padding`);
  // "top right bottom", as written here: split on spaces outside brackets.
  const parts: string[] = [''];
  let depth = 0;
  for (const char of value.trim()) {
    if (char === '(') depth++;
    if (char === ')') depth--;
    if (char === ' ' && depth === 0) parts.push('');
    else parts[parts.length - 1] += char;
  }
  return px(parts[2] ?? parts[0]!);
}

const RING = 4;
/** An upright phone too short to pin the whole of Focus in. */
const UPRIGHT = '(min-height: 500px) and (max-height: 739px)';

describe('a focused control stops clear of what covers a scroller’s foot', () => {
  it('on the places, above the dock line with its ring', () => {
    // The body ends at the folded drawer's top; the dock line's top is 64
    // above the dock line's foot.
    const under = px('var(--dock-b)') + 64 - px('var(--fold-b)');
    expect(under).toBe(78);
    expect(paddingBottom('.body')).toBeGreaterThanOrEqual(under + RING);
  });

  it('in the drawer’s lists, above the covered row with its ring', () => {
    expect(paddingBottom('.list')).toBeGreaterThanOrEqual(44 + RING);
  });
});

interface Rule {
  /** The media query the rule sits in, or '' at the top level. */
  media: string;
  selector: string;
  body: string;
}

/** Every rule in the stylesheet, with the media query around it. */
function rules(text: string, media = ''): Rule[] {
  const found: Rule[] = [];
  let at = 0;
  while (at < text.length) {
    const open = text.indexOf('{', at);
    if (open === -1) break;
    let depth = 1;
    let close = open + 1;
    while (close < text.length && depth > 0) {
      if (text[close] === '{') depth++;
      if (text[close] === '}') depth--;
      close++;
    }
    const head = text.slice(at, open).trim().replace(/\s+/g, ' ');
    const body = text.slice(open + 1, close - 1);
    if (head.startsWith('@media')) found.push(...rules(body, head.slice(6).trim()));
    else if (!head.startsWith('@')) found.push({ media, selector: head, body });
    at = close;
  }
  return found;
}

const sheet = rules(css);

/** What a property is set to by the rule with this selector, in this media query. */
function declared(selector: string, property: string, media = ''): string | undefined {
  for (const rule of sheet) {
    if (rule.media !== media) continue;
    // One of the rule's selectors: split on the commas outside any brackets.
    if (!rule.selector.split(/,(?![^(]*\))/).some((part) => part.trim() === selector)) continue;
    const value = new RegExp(`(?:^|;)\\s*${property}:\\s*([^;]+);`).exec(rule.body)?.[1];
    if (value !== undefined) return value.trim();
  }
  return undefined;
}

describe('a capsule riding a sheet', () => {
  it('is put away where the app finds it no room under the header', () => {
    expect(declared('.app[data-noride] :is(.c-ride, .ts-ride)', 'display')).toBe('none');
  });
});

describe('the live region', () => {
  it('is spoken and never drawn: one clipped point, on every place', () => {
    expect(declared('.live', 'position')).toBe('absolute');
    expect(declared('.live', 'width')).toBe('1px');
    expect(declared('.live', 'height')).toBe('1px');
    expect(declared('.live', 'overflow')).toBe('hidden');
    expect(declared('.live', 'clip')).toBe('rect(0 0 0 0)');
    expect(declared('.live', 'white-space')).toBe('nowrap');
  });
});

describe('the handle’s line beside Undo', () => {
  it('stops short of the pill with an ellipsis, however long the title it names', () => {
    // Undo is 78 wide, 24 from the right: its edge is 102 in, and the line ends 12 before it.
    expect(px(declared('.handle.with-undo .h-l1', 'right')!)).toBe(102 + 12);
    expect(declared('.handle.with-undo .h-l1', 'overflow')).toBe('hidden');
    expect(declared('.handle.with-undo .h-l1', 'text-overflow')).toBe('ellipsis');
    // Compact, where the handle is one line: the words give way inside its padding.
    const compact = '(max-height: 739px)';
    expect(declared('.handle.with-undo .h-sec', 'min-width', compact)).toBe('0');
    expect(declared('.handle.with-undo .h-sec', 'overflow', compact)).toBe('hidden');
    expect(declared('.handle.with-undo .h-sec', 'text-overflow', compact)).toBe('ellipsis');
  });
});

describe('a row’s title too long for its row', () => {
  it('is cut with an ellipsis, and beside a Now or Paused tag the tag keeps its place', () => {
    expect(declared('.rrow .rt > span', 'text-overflow')).toBe('ellipsis');
    expect(declared('.rrow .rt > span', 'overflow')).toBe('hidden');
    expect(declared('.tagged', 'display')).toBe('flex');
    expect(declared('.tagged .tt', 'text-overflow')).toBe('ellipsis');
    expect(declared('.tagged .ntag', 'flex')).toBe('none');
  });
});

describe('under 300 pt wide, a page zoomed to 150% on a phone', () => {
  const ZOOMED = '(max-width: 299px)';

  it('Step done sets its two words on two lines in its 64 pt, with no tick', () => {
    expect(declared('.dock .stepdone', 'white-space', ZOOMED)).toBe('normal');
    expect(declared('.dock .stepdone', 'text-align', ZOOMED)).toBe('center');
    expect(declared('.dock .stepdone > svg', 'display', ZOOMED)).toBe('none');
  });
});

describe('under 240 pt wide, a page zoomed to 200% on a phone (answer 23)', () => {
  const DOUBLED = '(max-width: 239px)';
  // A 390 × 844 phone at 200%: 195 × 422, with no safe areas in a tab.
  const TAB: Screen = {
    top: 0,
    bottom: 0,
    height: 422,
    tokens: {
      '--handle': declared(':root', '--handle', '(max-height: 739px)')!,
      '--stack': declared(':root', '--stack', DOUBLED)!,
    },
  };
  const WIDTH = 195 - 48;

  it('Step done has a row of its own above Pause and capture, the whole width and 48 tall', () => {
    const stepDone = '.dock .pill.dock-pill.stepdone';
    expect(px(declared(stepDone, 'right', DOUBLED)!)).toBe(0);
    expect(px(declared(stepDone, 'height', DOUBLED)!)).toBeGreaterThanOrEqual(44);
    // It ends 8 above the dock line's own row.
    const top = px(declared(stepDone, 'top', DOUBLED)!, TAB);
    expect(top + px(declared(stepDone, 'height', DOUBLED)!)).toBe(-8);
    // Under it, Pause's circle and capture's disc fit side by side with 10 between.
    expect(64 + 10 + 64).toBeLessThanOrEqual(WIDTH);
    // On one row it had no width at all: what is left beside the two circles.
    expect(WIDTH - px(declared('.dock .stepdone', 'right', '(max-width: 359px)')!)).toBeLessThan(
      44,
    );
  });

  it('the lantern and Focus end above that row, and scroll from their top', () => {
    expect(px('var(--stack)', TAB)).toBe(56);
    expect(px('var(--stack)')).toBe(0);
    // The lit block's foot and Focus's content both count the row in.
    expect(tokens.get('--lit-b')).toContain('var(--stack)');
    expect(declared('.fbody', 'bottom')).toContain('var(--stack)');
    const foot = 422 - px(declared('.lantern', 'bottom', DOUBLED)!, TAB);
    const stepDoneTop = 422 - px('var(--dock-b)', TAB) - 64 - 56;
    expect(foot).toBe(stepDoneTop - 8);
    // From 4 under the header row's 44, and no shorter than a Now line and a title.
    const room = px(declared('.lantern', 'max-height', DOUBLED)!, TAB);
    expect(foot - room).toBe(px('var(--hdr-t)', TAB) + 48);
    expect(room).toBeGreaterThanOrEqual(4 + 20 + 30 + 12);
    expect(declared('.lantern', 'overflow-y', DOUBLED)).toBe('auto');
    expect(declared('.lantern', 'overflow-x', DOUBLED)).toBe('hidden');
  });

  it('"Focus ›" is put away, so nothing is drawn over "step 2 of 3"', () => {
    expect(declared('.lantern .flabel', 'display', DOUBLED)).toBe('none');
  });

  it('Set aside follows the minutes in the block’s flow, and is never drawn over the title', () => {
    expect(declared('.lantern .aside', 'position')).toBe('absolute');
    expect(declared('.lantern .aside', 'position', DOUBLED)).toBe('static');
    expect(px(declared('.pill.p44', 'height')!)).toBeGreaterThanOrEqual(44);
  });

  it('capture’s Save has the row under the switch, at the right edge and inside it', () => {
    expect(declared('.c-row', 'flex-wrap', DOUBLED)).toBe('wrap');
    expect(declared('.c-row', 'height', DOUBLED)).toBe('auto');
    expect(declared('.c-row .seg', 'width', DOUBLED)).toBe('100%');
    expect(declared('.c-row .c-save', 'margin-left', DOUBLED)).toBe('auto');
    // Each part of the switch is then a target, and Save's 96 is inside the width.
    expect(WIDTH / 2).toBeGreaterThanOrEqual(44);
    expect(px(declared('.c-save', 'width')!)).toBeLessThanOrEqual(WIDTH);
  });
});

describe('the phone turned sideways (answer 25)', () => {
  // 844 × 390: under 600 pt high, so the short screen's rules are the ones in force.
  const SHORT = '(max-height: 599px)';

  it('Today’s block starts under the header row and scrolls, so the step can be reached', () => {
    expect(declared('.lantern', 'overflow-y', SHORT)).toBe('auto');
    // Its box is capped from the content line down: it never rises past the top.
    expect(declared('.lantern', 'max-height', SHORT)).toContain('var(--content-t)');
  });

  it('Focus’s content scrolls from its top there: the whole of it is pinned only from 740 pt up', () => {
    expect(declared('.fbody', 'overflow-y')).toBe('auto');
    expect(declared('.fbody', 'overflow', '(min-height: 740px)')).toBe('hidden');
    for (const lower of ['(max-height: 739px)', SHORT]) {
      expect(declared('.fbody', 'overflow', lower)).toBeUndefined();
      expect(declared('.fbody', 'display', lower)).toBeUndefined();
    }
  });

  it('nothing holds the screen upright or asks for it to be turned', () => {
    expect(css).not.toMatch(/orientation\s*:/);
  });
});

describe('under 360 pt wide', () => {
  const NARROW = '(max-width: 359px)';

  it('Pause is a 64 pt circle with its word put away, and Step done has room for its words', () => {
    expect(declared('.dock .pause', 'width', NARROW)).toBe('64px');
    expect(declared('.dock .pause .pw', 'clip', NARROW)).toBe('rect(0 0 0 0)');
    // Capture's 64 and its 10, then the circle and 10 more.
    expect(px(declared('.dock .stepdone', 'right', NARROW)!)).toBe(74 + 64 + 10);
    // On a 320 pt screen the dock line is 272 wide: "Step done" with its tick is 109.
    expect(320 - 48 - px(declared('.dock .stepdone', 'right', NARROW)!)).toBeGreaterThanOrEqual(
      112,
    );
  });

  it('the running task’s bar gives way, so its minutes and end time stay inside the screen', () => {
    expect(declared('.page .timerow .bar-page', 'flex', NARROW)).toBe('0 1 132px');
    expect(declared('.page .timerow .bar-page', 'width', NARROW)).toBe('auto');
    // "18 min left" and "ends 10:23" take 164, and 12 between them and the bar.
    const least = px(declared('.page .timerow .bar-page', 'min-width', NARROW)!);
    expect(least + 12 + 164).toBeLessThanOrEqual(320 - 48);
  });

  it('Today’s end time goes under the minutes where the row has no room for both', () => {
    expect(declared('.mins', 'flex-wrap', NARROW)).toBe('wrap');
    // And the block, where it scrolls on a very short screen, never scrolls sideways.
    expect(declared('.lantern', 'overflow-x', '(max-height: 599px)')).toBe('hidden');
  });

  it('a half drawer’s titles still end 16 short of the capture disc', () => {
    // The row's words start 40 in; capture's 64 and the 16 are kept clear at the right.
    expect(declared('.rrow.lane .rt', 'max-width', NARROW)).toBe('calc(100% - 80px)');
  });

  it('one-line row texts are set at width 95, which keeps the example day’s whole at 320', () => {
    expect(declared('.trow .ti', 'font-stretch', NARROW)).toBe('95%');
    expect(declared('.tagged .tt', 'font-stretch', NARROW)).toBe('95%');
    expect(declared('.lrow .rt small', 'font-stretch', NARROW)).toBe('95%');
  });
});

describe('under 600 pt high', () => {
  const SHORT = '(max-height: 599px)';
  const COMPACT = '(max-height: 739px)';
  // Display Zoom on a small phone: 320 × 568, a 20 pt status bar and no home
  // indicator, with the compact handle every screen under 740 has.
  const ZOOMED: Screen = {
    top: 20,
    bottom: 0,
    height: 568,
    tokens: { '--handle': declared(':root', '--handle', '(max-height: 739px)')! },
  };
  const at = (selector: string, property: string) =>
    px(declared(selector, property, SHORT)!, ZOOMED);

  it('Today’s lantern holds a two-line step under the header row, without the note', () => {
    expect(declared('.lantern .lit-block .note', 'display', SHORT)).toBe('none');
    // The Now line, the task, the step on two lines, the bar and the minutes.
    const block =
      20 +
      (4 + 26) +
      (at('.lantern .lit-block .step', 'margin-top') + 92) +
      (at('.lantern .lit-block .bar', 'margin-top') + 10) +
      (14 + 28);
    // Paused, the minutes row stands 10 lower, for Set aside.
    const paused = block + 10;
    const room = at('.lantern', 'max-height') - (4 + 12);
    expect(paused).toBeLessThanOrEqual(room);
    // The box's top is no higher than 4 above the content line, under the header row.
    const top = 568 - at('.lantern', 'bottom') - at('.lantern', 'max-height');
    expect(top).toBeGreaterThanOrEqual(px('var(--hdr-t)', ZOOMED) + 44);
    // Past that it scrolls, so a longer step is never cut and never on the date.
    expect(declared('.lantern', 'overflow-y', SHORT)).toBe('auto');
  });

  it('Focus holds its minutes and "+5 min" whole above the dock line', () => {
    const top = px('var(--content-t)', ZOOMED);
    const foot = 568 - px(declared('.fbody', 'bottom')!, ZOOMED);
    const content =
      at('.fbody', 'padding-top') +
      20 +
      (at('.fdone', 'margin-top') + 24) +
      (at('.fstep', 'margin-top') + 2 * at('.fstep', 'line-height')) +
      (at('.fafter', 'margin-top') + 22) +
      (at('.fbody > .bar', 'margin-top') + 12) +
      (at('.frow', 'margin-top') + 50);
    // With 8 pt to spare above the drawn edge the content ends on: no fade
    // lies over it (answer 68).
    expect(top + content).toBeLessThanOrEqual(foot - 8);
    expect(declared('.fbody', 'box-shadow', COMPACT)).toBe('0 1px 0 var(--hair-dark)');
    expect(declared('.fbody', 'box-shadow', SHORT)).toBeUndefined();
    expect(declared('.fbody', 'mask-image', SHORT)).toBeUndefined();
  });

  it('a long step takes no more room than that, and scrolls in it (answer 27)', () => {
    const top = px('var(--content-t)', ZOOMED);
    const foot = 568 - px(declared('.fbody', 'bottom')!, ZOOMED);
    // The step's most is a share of the content box: the space less its padding.
    const box = foot - top - at('.fbody', 'padding-top') - at('.fbody', 'padding-bottom');
    const most = px(
      declared('.fbody > .fstep', 'max-height', UPRIGHT)!
        .replace('100%', `${box}px`)
        .replace('var(--around)', declared('.fbody', '--around', SHORT)!),
    );
    const around =
      at('.fbody', 'padding-top') +
      20 +
      (at('.fdone', 'margin-top') + 24) +
      at('.fstep', 'margin-top') +
      (at('.fafter', 'margin-top') + 22) +
      (at('.fbody > .bar', 'margin-top') + 12) +
      (at('.frow', 'margin-top') + 50);
    // The bar and the minutes row end above the drawn edge whatever the step's length,
    expect(top + around + most).toBeLessThanOrEqual(foot - 8);
    // a two-line step at this height's size is still shown whole,
    expect(most).toBeGreaterThanOrEqual(2 * at('.fstep', 'line-height'));
    // and a longer one scrolls where it is, letting a drag through to the note.
    expect(declared('.fbody > .fstep', 'overflow-y', UPRIGHT)).toBe('auto');
    expect(declared('.fbody > .fstep', 'overscroll-behavior', UPRIGHT)).toBeUndefined();
    // Sideways, under 500 high, nothing is pinned (answer 25).
    expect(390).toBeLessThan(500);
  });
});

describe('from 600 to 739 pt high, as a phone’s browser leaves it', () => {
  const COMPACT = '(max-height: 739px)';
  const handle = { '--handle': declared(':root', '--handle', COMPACT)! };
  const at = (selector: string, property: string) => px(declared(selector, property, COMPACT)!);
  const line = 50; // the step at 44/50

  it.each([
    // An iPhone in Safari, one with a home button, and a small Android phone.
    { top: 47, bottom: 34, height: 664, tokens: handle },
    { top: 20, bottom: 0, height: 667, tokens: handle },
    { top: 47, bottom: 34, height: 640, tokens: handle },
  ])('Focus shows a two-line step whole, with a note on the task, at $height', (screen) => {
    const top = px('var(--content-t)', screen);
    const foot = screen.height - px(declared('.fbody', 'bottom')!, screen);
    const box = foot - top - at('.fbody', 'padding-top') - at('.fbody', 'padding-bottom');
    const most = px(
      declared('.fbody > .fstep', 'max-height', UPRIGHT)!
        .replace('100%', `${box}px`)
        .replace('var(--around)', `(${declared('.fbody', '--around', COMPACT)!})`),
      screen,
    );
    expect(most).toBeGreaterThanOrEqual(2 * line);
    // The bar and the minutes are above the drawn edge, whatever the step's length.
    const around =
      at('.fbody', 'padding-top') +
      20 +
      (at('.fdone', 'margin-top') + 24) +
      at('.fstep', 'margin-top') +
      (at('.fafter', 'margin-top') + 22) +
      (at('.fbody > .bar', 'margin-top') + 12) +
      (at('.frow', 'margin-top') + 50);
    expect(top + around + most).toBeLessThanOrEqual(foot);
    // The note comes after them, so it takes nothing from the step.
    expect(declared('.fbody', 'overflow', COMPACT)).toBeUndefined();
    expect(declared('.fbody > .note', 'display', COMPACT)).toBeUndefined();
  });
});

describe('Focus’s next step, too long for its line (answer 27)', () => {
  const PINNED = '(min-height: 740px)';

  it('is kept to two lines, so only the step gives way above the pinned clock', () => {
    // Where the clock is pinned nothing scrolls but the step, and everything
    // else keeps its own height: so everything else has to have a most.
    expect(declared('.fbody', 'overflow', PINNED)).toBe('hidden');
    expect(declared('.fbody > *', 'flex', PINNED)).toBe('none');
    expect(declared('.fbody > .fstep', 'flex', PINNED)).toBe('0 1 auto');
    expect(declared('.fafter', '-webkit-line-clamp')).toBe('2');
    expect(declared('.fafter', 'display')).toBe('-webkit-box');
    expect(declared('.fafter', '-webkit-box-orient')).toBe('vertical');
    expect(declared('.fafter', 'overflow')).toBe('hidden');
    // One line still stands at its drawn height, 366–388.
    expect(declared('.fafter', 'min-height')).toBe('22px');
  });
});

describe('the unlit lantern, with a long title on it', () => {
  const SHORTEST = '(max-height: 599px)';

  it('scrolls between the header and the drawer, at every size', () => {
    expect(declared('.idle', 'overflow-y')).toBe('auto');
    expect(declared('.idle', 'bottom')).toBe('var(--fold-b)');
    expect(declared('.idle > *', 'flex')).toBe('none');
    // What is last in it comes to rest over the disc, which stands 14 above the drawer.
    const foot = declared('.idle', 'padding')!.replace(/^8px 24px /, '');
    expect(px(foot)).toBeGreaterThanOrEqual(px('var(--dock-b)') - px('var(--fold-b)') + 64 + RING);
  });

  it('keeps what starting would stop clear of the disc, on a very short screen', () => {
    // The disc is 64 wide in the page's own 24, and 8 is between them.
    const clear = declared('.app:not([data-large]) .idle .ends', 'margin-right', SHORTEST)!;
    expect(px(clear)).toBe(64 + 8);
  });

  it('with nothing planned, stands on its foot and never rises past the header', () => {
    expect(declared('.planned', 'top')).toBe('var(--content-t)');
    expect(declared('.planned', 'bottom')).toBe('var(--lit-b)');
    expect(declared('.planned h1', 'margin-top')).toBe('auto');
  });
});

describe('a sheet that has grown to the top', () => {
  it('stands over the clear button that is Me, so Done is Done', () => {
    expect(Number(declared('.c-panel', 'z-index'))).toBeGreaterThan(0);
    expect(declared('.c-me', 'z-index')).toBeUndefined();
  });

  it('on its side, lets its button come after the field and not over it', () => {
    const SIDE = '(max-height: 420px)';
    expect(declared('.ts-take .ts-scroll > .pill:last-child', 'position')).toBe('sticky');
    expect(declared('.ts-take .ts-scroll > .pill:last-child', 'position', SIDE)).toBe('static');
  });

  it('shows what was just written a whole line at a time', () => {
    // One with no room wraps into a column beside, which is out of sight.
    expect(declared('.c-wrote', 'flex-flow')).toBe('column wrap');
    expect(declared('.c-wrote', 'overflow')).toBe('hidden');
    expect(declared('.c-wrote li', 'width')).toBe('100%');
    expect(declared('.c-wrote li', 'flex')).toBe('none');
  });
});

describe('a notice outside Tasks', () => {
  it('has its room kept at a page’s foot, so nothing moves when it goes', () => {
    expect(declared('.app[data-bare] .body', 'padding-bottom')).toContain('var(--said-room)');
    expect(
      declared('.app[data-bare]:has(.dock > :not([hidden])) .body', 'padding-bottom'),
    ).toContain('var(--said-room)');
    // Nothing gives another figure for while it shows.
    for (const { selector, body } of sheet)
      if (selector.includes("[data-drawer='folded']") && selector.endsWith(' .body'))
        expect(body, selector).not.toContain('padding');
  });

  it('gives the answer the whole width at large text, with Undo over it', () => {
    expect(declared('.app[data-large] .said', 'flex-wrap')).toBe('wrap');
    expect(declared('.app[data-large] .said .sw > .s2', 'flex')).toBe('1 0 100%');
    // Over what is running too it has two lines, and the bar gives way for them.
    const over = '.app[data-large]:has(.dock > :not([hidden])) .said .sw > .s2';
    expect(declared(over, '-webkit-line-clamp')).toBe('2');
    expect(px(declared('.app[data-large][data-bare]', '--said-room')!)).toBeGreaterThanOrEqual(
      10 + 44 + 2 * 22 + 10,
    );
  });
});

describe('a word longer than its line', () => {
  it('breaks where the line ends, wherever a task is named', () => {
    for (const name of [
      '.t-idle',
      '.t-step',
      '.t-step-focus',
      '.rrow .rt',
      '.trow .ti',
      '.rail .s',
    ])
      expect(declared(name, 'overflow-wrap'), name).toBe('anywhere');
  });

  it('a tool’s card takes the width its longest name needs, or the whole row', () => {
    // "Mindfulness" at 15/20 is 85 wide, beside a 20 glyph, a 10 gap and 28 of padding.
    const least = /minmax\(min\(100%, (calc\(.*\))\), 1fr\)/.exec(
      declared('.toolcards', 'grid-template-columns')!.replace(/\s+/g, ' ').replace('( ', '('),
    )![1]!;
    expect(px(least)).toBeGreaterThanOrEqual(85 + 20 + 10 + 28);
    // Two of them still stand side by side on a 360 pt screen.
    expect(2 * px(least) + 8).toBeLessThanOrEqual(360 - 48);
  });
});

describe('at large text', () => {
  it('a task’s page and a long date take a second line and not the page’s edge', () => {
    expect(declared('.app[data-large] .page .timerow', 'flex-wrap')).toBe('wrap');
    expect(declared('.app[data-large] .page .when', 'flex-wrap')).toBe('wrap');
    expect(declared('.app[data-large] .page .tmeta', 'white-space')).toBe('normal');
    expect(declared('.app[data-large] .vpill', 'max-width')).toBe('100%');
    expect(declared('.app[data-large] .vpill > span', 'white-space')).toBe('normal');
  });

  it('what runs is named on a line of its own, under its time', () => {
    expect(declared('.app[data-large] .clockline .cl-name', 'flex')).toBe('1 0 100%');
  });
});

describe('white places', () => {
  it('a heading over what was written stays black, as every heading there is', () => {
    const muted = sheet.find(
      ({ selector, body }) => selector.includes('.log .soft') && body.includes('var(--muted)'),
    )!;
    expect(muted.selector).toContain('.log .soft:not(.sofar)');
  });
});
