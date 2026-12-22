import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import tokens from '../../src/app/tokens.json';

// The design as data, held equal to the two places it is also written: the
// specification it came from and the stylesheet the prototype draws with.

const root = resolve(import.meta.dirname, '../..');
const spec = readFileSync(resolve(root, 'design/lantern/SPEC.md'), 'utf8');
const css = readFileSync(resolve(root, 'src/bench/bench.css'), 'utf8');

const plain = (value: string) => value.toLowerCase().replace(/\s+/g, '');
const long = (hex: string) =>
  /^#[0-9a-f]{3}$/.test(hex) ? `#${[...hex.slice(1)].map((c) => c + c).join('')}` : hex;

describe('colour', () => {
  const declared = new Map<string, string>();
  const block = css.slice(css.indexOf(':root {'), css.indexOf('}', css.indexOf(':root {')));
  for (const [, name, value] of block.matchAll(/--([\w-]+):\s*([^;]+);/g)) {
    declared.set(name!, long(plain(value!)));
  }

  it.each(Object.entries(tokens.colour))('%s is what the stylesheet uses', (name, value) => {
    const cssName = name === 'terracotta' ? 'terra' : name;
    expect(declared.get(cssName)).toBe(plain(value));
  });

  it('leaves out no colour the stylesheet names', () => {
    const colours = [...declared]
      .filter(([, value]) => /^(#[0-9a-f]{6}|rgba\([\d.,]+\))$/.test(value))
      .map(([name]) => (name === 'terra' ? 'terracotta' : name));
    expect(colours.sort()).toEqual(Object.keys(tokens.colour).sort());
  });

  it.each(Object.entries(tokens.colour).filter(([, v]) => v.startsWith('#')))(
    '%s is in the specification',
    (_name, value) => {
      expect(spec.toLowerCase()).toContain(value);
    },
  );

  const luminance = (hex: string) => {
    const [r, g, b] = [1, 3, 5].map((at) => {
      const c = parseInt(hex.slice(at, at + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
  };
  const colour = tokens.colour as Record<string, string>;
  const pairs = tokens.text.flatMap(({ ink, on }) => on.map((ground) => [ink, ground] as const));

  it.each(pairs)('%s on %s can be read as text', (ink, ground) => {
    const [a, b] = [luminance(colour[ink]!), luminance(colour[ground]!)].sort((x, y) => y - x);
    expect((a! + 0.05) / (b! + 0.05)).toBeGreaterThanOrEqual(4.5);
  });
});

describe('type', () => {
  it('is the specification’s table, row for row', () => {
    const table = spec.slice(spec.indexOf('## 8. Type'), spec.indexOf('**Floors.**'));
    const rows = table
      .split('\n')
      .map((line) => line.split('|').map((cell) => cell.trim()))
      .filter((cells) => /^\d+\/\d+/.test(cells[2] ?? ''))
      .map(([, role, size, weight, tracking]) => ({
        role,
        size: Number(/^\d+/.exec(size!)![0]),
        line: Number(/\/(\d+)/.exec(size!)![1]),
        weights: weight!.match(/\d{3}/g)!.map(Number),
        tracking: Number(tracking!.replace('−', '-').replace('+', '').replace('em', '')),
      }));
    expect(rows.length).toBeGreaterThan(10);
    expect(
      tokens.type.map(({ weight, ...rest }) => ({ ...rest, weights: [weight].flat() })),
    ).toEqual(rows);
  });

  it('gives the stylesheet every size and line it sets', () => {
    const known = new Set(tokens.type.map(({ size, line }) => `${size}/${line}`));
    // Set by a place rather than a role: words in a note, a point looser than a
    // row; the idle status, centred in its 22 pt slot; and Step done on a screen
    // too narrow for one line of it.
    const besides = new Set(['17/23', '15/22', '15/18']);
    const used = [
      ...css.matchAll(
        /font-size: calc\((\d+) \* var\(--pt\)\);\s*line-height: calc\((\d+) \* var\(--pt\)\)/g,
      ),
    ].map(([, size, line]) => `${size}/${line}`);
    expect(used.length).toBeGreaterThan(40);
    expect([...new Set(used)].filter((pair) => !known.has(pair) && !besides.has(pair))).toEqual([]);
  });
});
