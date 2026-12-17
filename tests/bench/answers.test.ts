import { afterEach, describe, expect, it } from 'vitest';
import { CRISIS_STRINGS, crisisPage } from '../../src/kernel/shell/crisis';
import { CRISIS_LINK } from '../../src/bench/screens/places';
import { drawnText, mount, nameOf, press, unmount, type Mounted } from './mount';

// What the answers of 17 December 2026 changed in the prototype
// (design/lantern/QUESTIONS.md; ADR-049; design/lantern/app/CHANGES-FROM-ANSWERS.md,
// section 2). Each block names the answers it holds, and each test fails
// without the change it is about. Times are the board's scenes in local time.

const TUE_1005 = '2026-11-24T10:05:00';

afterEach(unmount);

const id = (m: Mounted, key: string) => m.container.querySelector<HTMLElement>(`#${key}`);

describe('the crisis page (answers 15, 108 and 109)', () => {
  const opened = async () => {
    const m = await mount(TUE_1005);
    press(m.container, 'Me');
    press(m.container, 'If things are bad right now');
    return m;
  };
  const paragraphs = (root: ParentNode) =>
    [...root.querySelectorAll('.prose > p, .prose > h2')].map((node) => drawnText(node));

  it('puts a number before the disclaimer: the emergency sentence, its note, the lines, somewhere else, then "cannot help"', async () => {
    const m = await opened();
    const prose = m.container.querySelector('.screen .prose')!;
    const order = [...prose.children].map((node) =>
      node.matches('ul.lines') ? 'the lines' : drawnText(node),
    );
    expect(order).toEqual([
      CRISIS_STRINGS.emergency,
      CRISIS_STRINGS.emergencyNote,
      CRISIS_STRINGS.linesTitle,
      CRISIS_STRINGS.linesSub,
      'the lines',
      CRISIS_STRINGS.elsewhere,
      CRISIS_STRINGS.elsewhereBody,
      CRISIS_LINK.text,
      CRISIS_STRINGS.cannotHelp,
      CRISIS_STRINGS.reviewed('2026-09'),
      CRISIS_STRINGS.unchecked,
    ]);
    expect(paragraphs(m.container)).toContain(CRISIS_STRINGS.cannotHelp);
  });

  it('sets the emergency numbers and the disclaimer in the reading role, not as a footnote', async () => {
    const m = await opened();
    const reading = [...m.container.querySelectorAll('.prose .reading')].map(drawnText);
    expect(reading).toEqual([CRISIS_STRINGS.emergencyNote, CRISIS_STRINGS.cannotHelp]);
  });

  it('carries the link out word for word as the app’s own page has it', async () => {
    // The app's page, built: its link's words and address are the prototype's.
    const host = document.createElement('div');
    crisisPage().render(host);
    const theirs = host.querySelector<HTMLAnchorElement>('a[href^="https://"]')!;
    const m = await opened();
    const ours = id(m, 'm-elsewhere') as HTMLAnchorElement;
    expect(ours.textContent).toBe(theirs.textContent);
    expect(ours.getAttribute('href')).toBe(theirs.getAttribute('href'));
    expect(ours.getAttribute('rel')).toBe(theirs.getAttribute('rel'));
    expect(ours.getAttribute('target')).toBe('_blank');
    expect(nameOf(ours)).toBe('Open findahelpline.com');
    // The emergency numbers are text, never links: a mistaken tap rings one.
    expect(m.container.querySelector('.prose .reading a')).toBeNull();
  });

  it('shows "Next" with no countdown on the handle there, drawn and spoken', async () => {
    const m = await mount(TUE_1005);
    press(m.container, 'Me');
    expect(drawnText(id(m, 'b-handle')!)).toContain('in 25 min');
    press(m.container, 'If things are bad right now');
    const handle = id(m, 'b-handle')!;
    expect(drawnText(handle)).toContain('Next');
    expect(drawnText(handle)).toContain('Call the dentist');
    expect(drawnText(handle)).not.toMatch(/\bin \d+ min/);
    expect(nameOf(handle)).toBe('Next: 10:30, Call the dentist. Rest of today');
    // Back on Me, the handle counts again.
    press(m.container, /^Back/);
    expect(drawnText(id(m, 'b-handle')!)).toContain('in 25 min');
  });
});
