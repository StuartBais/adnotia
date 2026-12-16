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

/** A length in px, its custom properties and the safe areas worked out. */
function px(value: string): number {
  const expression = value
    .replace(/env\(safe-area-inset-top[^)]*\)/g, '54px')
    .replace(/env\(safe-area-inset-bottom[^)]*\)/g, '34px')
    .replace(/var\((--[a-z0-9-]+)\)/g, (_, name: string) => {
      const raw = tokens.get(name);
      if (raw === undefined) throw new Error(`No ${name} in :root`);
      return `(${px(raw)})`;
    })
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
});
