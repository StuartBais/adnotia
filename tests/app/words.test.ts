import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseSync } from 'vite';
import { describe, expect, it } from 'vitest';

// Every word a person can read or hear lives in one of two tables:
// src/app/strings.ts for what the app says, and src/bench/words.ts for what the
// prototype says about itself. This reads the screens' own code for a sentence
// that is in neither.

const root = resolve(import.meta.dirname, '../../src/bench');
/** Tables, and the example day, whose words stand in for a person's own. */
const TABLES = new Set(['words.ts', 'about-words.ts', 'example.ts']);

const files = (readdirSync(root, { recursive: true }) as string[]).filter(
  (file) => file.endsWith('.ts') && !TABLES.has(file),
);

/** A capital, then a second word: written to be read, not a class or a selector. */
const READS_AS_WORDS = /^\p{Lu}[\p{L}’']*,? [\p{L}\d“]/u;

interface Node {
  type: string;
  value?: unknown;
  callee?: { name?: string };
  quasis?: { value: { cooked: string } }[];
}

/** What a node says: a string, or a template with a figure where each value goes. */
function said(node: Node): string | undefined {
  if (node.type === 'Literal' && typeof node.value === 'string') return node.value;
  if (node.type === 'TemplateLiteral') return node.quasis!.map((q) => q.value.cooked).join('1');
  return undefined;
}

function sentences(code: string): string[] {
  const parsed = parseSync('screen.ts', code);
  expect(parsed.errors).toEqual([]);
  const found: string[] = [];
  const visit = (value: unknown): void => {
    if (Array.isArray(value)) return value.forEach(visit);
    if (typeof value !== 'object' || value === null) return;
    const node = value as Node;
    // What an error says is for whoever reads the console.
    if (node.type === 'NewExpression' && node.callee?.name?.endsWith('Error')) return;
    const words = said(node);
    if (words !== undefined && READS_AS_WORDS.test(words)) found.push(words);
    Object.values(node).forEach(visit);
  };
  visit(parsed.program.body);
  return found;
}

describe('words', () => {
  it('finds the screens', () => {
    expect(files).toContain('view.ts');
    expect(files.some((file) => file.startsWith('screens'))).toBe(true);
  });

  it('knows a sentence when it reads one', () => {
    expect(sentences("h('p', { class: 'reading', text: 'Nothing is running' })")).toEqual([
      'Nothing is running',
    ]);
    expect(sentences('const a: string = `Free until ${at}`')).toEqual(['Free until 1']);
    expect(sentences("throw new RangeError('Not a time of day')")).toEqual([]);
  });

  it.each(files)('%s keeps its words in a table', (file) => {
    expect(sentences(readFileSync(resolve(root, file), 'utf8'))).toEqual([]);
  });
});
