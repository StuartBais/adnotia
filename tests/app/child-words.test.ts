import { describe, expect, it } from 'vitest';
import { CHILD } from '../../src/app/child-words';

// Every word a child is shown is the first build's, and was approved as it stands (answer
// 170). This is the whole list. If it changes, the owner is asked before anything else is
// done: wording shown to a child is not an agent's to choose (CLAUDE.md, "When to stop and
// ask the human"). docs/review/child-screens.md shows the owner each one where it stands.

const EVERY = [
  'Give it back',
  'Enter your code to give the phone back.',
  'Parent code',
  'Continue',
  'That code did not match. Try again.',
  'Timer',
  'How long?',
  '1 min',
  '2 min',
  '5 min',
  '10 min',
  '20 min',
  'Start',
  'Pause',
  'Resume',
  'Reset',
  '4:12 remaining',
  'Time is up.',
  'What is happening',
  'Nothing on the list.',
  'First and then',
  'First',
  'Then',
  'Nothing set.',
  'Your stars',
  'No stars yet.',
  '1 star',
  '3 stars',
  '2 of 5 so far.',
];

/** Each string in the table, and what each of its functions says for an ordinary value. */
function said(value: unknown, key = ''): string[] {
  if (typeof value === 'string') return [value];
  if (key === 'lengths') return CHILD.lengths.map((n) => CHILD.timer.minutes(n));
  if (key === 'minutes') return [];
  if (key === 'remaining') return [CHILD.timer.remaining('4:12')];
  if (key === 'spoken') return [CHILD.stars.spoken(1), CHILD.stars.spoken(3)];
  if (key === 'soFar') return [CHILD.stars.soFar(2, 5)];
  if (typeof value === 'object' && value !== null) {
    return Object.entries(value).flatMap(([name, held]) => said(held, name));
  }
  throw new Error(`What does "${key}" say?`);
}

describe('what a child can read', () => {
  it('is this, and nothing else', () => {
    expect(new Set(said(CHILD))).toEqual(new Set(EVERY));
  });

  it('asks nothing of them, and never judges', () => {
    for (const words of EVERY) {
      expect(words).not.toMatch(/!|\bmiss|\blate\b|well done|great|good|bad|streak|must|should/i);
    }
  });
});
