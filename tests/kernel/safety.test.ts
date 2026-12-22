import { describe, expect, it } from 'vitest';
import {
  ABOUT_STRINGS,
  CRISIS_LINES,
  CRISIS_REVIEWED,
  CRISIS_REVIEW_MONTHS,
  CRISIS_STRINGS,
  FAMILY_CRISIS_LINES,
  FAMILY_CRISIS_STRINGS,
  LICENCE,
  SOURCE_URL,
  aboutPage,
  crisisPage,
} from '../../src/kernel/index';

// The two pages docs/03-scope.md requires by name: "if things are bad right now"
// under "Safety and comorbidity", and About under "Data and privacy commitments".

function render(page: { render(container: HTMLElement): void }): HTMLElement {
  const host = document.createElement('div');
  page.render(host);
  return host;
}

const flat = (node: HTMLElement): string => (node.textContent ?? '').replace(/\s+/g, ' ');

describe('if things are bad right now', () => {
  const page = render(crisisPage());
  const text = flat(page);

  it('says plainly that the app cannot help', () => {
    expect(text).toContain('Adnotia cannot help in a crisis');
  });

  it('leads with the local emergency number, which cannot go out of date', () => {
    const first = page.querySelector('.crisis-first');
    expect(first?.textContent).toContain('call your local emergency number');
    // Before any helpline, because a compiled list is the fallible part.
    expect(text.indexOf('local emergency number')).toBeLessThan(text.indexOf(CRISIS_LINES[0]!.who));
  });

  it('lists a small number of lines, not a directory', () => {
    expect(CRISIS_LINES.length).toBeGreaterThanOrEqual(3);
    expect(CRISIS_LINES.length).toBeLessThanOrEqual(8);
  });

  it('says where each line applies and who answers it', () => {
    for (const entry of CRISIS_LINES) {
      expect(text, entry.who).toContain(entry.where);
      expect(text, entry.who).toContain(entry.who);
      expect(text, entry.who).toContain(entry.contact);
    }
  });

  it('lets a phone dial in one tap without leaking where the tap came from', () => {
    for (const link of page.querySelectorAll('a[href^="tel:"]')) {
      expect(link.getAttribute('rel')).toContain('noreferrer');
    }
    expect(page.querySelectorAll('a[href^="tel:"]').length).toBe(
      CRISIS_LINES.filter((entry) => entry.dial !== undefined).length,
    );
  });

  it('prints when the list was last checked', () => {
    expect(text).toContain(`last checked in ${CRISIS_REVIEWED}`);
    expect(CRISIS_REVIEWED).toMatch(/^\d{4}-\d{2}$/);
  });

  it('admits the numbers have not been confirmed by a person', () => {
    // Removed by passing checked: true, which nobody should do until they have.
    expect(text).toContain('have not yet been confirmed');
    expect(flat(render(crisisPage({ checked: true })))).not.toContain(
      'have not yet been confirmed',
    );
  });

  it('goes stale, so reviewing it is a build step and not an intention', () => {
    // docs/03-scope.md: "reviewed and updated with each release".
    const [year, month] = CRISIS_REVIEWED.split('-').map(Number) as [number, number];
    const reviewed = new Date(Date.UTC(year, month - 1, 1));
    const months = (Date.now() - reviewed.getTime()) / (1000 * 60 * 60 * 24 * 30.44);
    expect(
      months,
      `The crisis list was reviewed in ${CRISIS_REVIEWED} and is now ${Math.floor(months)} months old. ` +
        'Check every number against its organisation and move CRISIS_REVIEWED on.',
    ).toBeLessThan(CRISIS_REVIEW_MONTHS);
  });

  it('asks nothing, records nothing and reacts to nothing', () => {
    // "and nothing else". No input, no form, and no reading of the document:
    // crisisPage takes no store, which is the mechanical form of that rule.
    expect(page.querySelectorAll('input, textarea, select, form')).toHaveLength(0);
    expect(crisisPage.length).toBeLessThanOrEqual(1);
  });

  it('never asks how the person is, which would be a question it cannot answer', () => {
    expect(text).not.toMatch(/how (are|do) you|are you (ok|okay|safe)|rate your/i);
  });

  it('is not alarmed, and does not instruct', () => {
    expect(text).not.toMatch(/!|urgent|emergency!|you must|you should/i);
  });
});

describe('the parent-facing version of it', () => {
  // docs/04-family-space.md: "A parent-facing 'if things are bad right now' page
  // carries child- and parent-specific resources alongside the general ones,
  // reviewed each release with the review date printed."
  const family = render(crisisPage({ space: 'family' }));
  const text = flat(family);
  const adult = flat(render(crisisPage({ space: 'adult' })));

  it('carries the child- and parent-specific lines', () => {
    expect(text).toContain(FAMILY_CRISIS_STRINGS.worriedTitle);
    expect(text).toContain(FAMILY_CRISIS_STRINGS.childTitle);
    expect(text).toContain(FAMILY_CRISIS_STRINGS.parentTitle);
    for (const entry of FAMILY_CRISIS_LINES) expect(text).toContain(entry.contact);
  });

  it('carries them alongside the general ones rather than instead of them', () => {
    // "alongside". A parent who opens this because they are the one who is not
    // all right must not have to work out that the general lines are elsewhere.
    for (const entry of CRISIS_LINES) expect(text).toContain(entry.contact);
    expect(text).toContain(CRISIS_STRINGS.emergency);
    expect(text).toContain('Adnotia cannot help in a crisis');
  });

  it('puts the parent’s own line before the child protection one', () => {
    // The commonest reason a parent opens this page is themselves.
    expect(text.indexOf(FAMILY_CRISIS_STRINGS.parentTitle)).toBeLessThan(
      text.indexOf(FAMILY_CRISIS_STRINGS.worriedTitle),
    );
  });

  it('does not put any of it in front of an adult with no children in the app', () => {
    expect(adult).not.toContain(FAMILY_CRISIS_STRINGS.worriedTitle);
    expect(adult).not.toContain(FAMILY_CRISIS_STRINGS.childTitle);
    for (const entry of FAMILY_CRISIS_LINES) expect(adult).not.toContain(entry.who);
  });

  it('says out loud that nothing here reads the log', () => {
    // docs/04-family-space.md: "No module attempts to detect risk, abuse,
    // neglect or mood disorder from anything recorded."
    expect(text).toContain('Nothing in this app reads what you have written');
    expect(text).toContain('No entry sets anything off');
  });

  it('does not detect anything, whatever is in the document', () => {
    // The mechanical half of the same rule: the page cannot vary with the data
    // because it is never given any.
    expect(crisisPage.length).toBeLessThanOrEqual(1);
    expect(family.querySelectorAll('input, textarea, select, form')).toHaveLength(0);
  });

  it('does not tell a parent they must be sure before they ring', () => {
    expect(text).toContain('Being unsure is the ordinary reason people ring');
  });

  it('keeps the child lines off the screen a child is handed, and says why', () => {
    expect(text).toContain('rather than on the screen you hand over');
  });

  it('does not treat a parent at the end of their rope as a safeguarding matter', () => {
    expect(text).toContain('not a failure and it is not a safeguarding matter');
  });

  it('is reviewed on the same date as the rest of the page', () => {
    // One review date for one page. A second date is a second thing to forget.
    expect(text).toContain(`last checked in ${CRISIS_REVIEWED}`);
    expect(text).toContain(CRISIS_STRINGS.unchecked);
  });

  it('prints that date after the family lines, not before them', () => {
    // Built-file check: with the note under the general lines, the family ones
    // sat below it and read as though nobody had checked how old they were.
    const last = FAMILY_CRISIS_LINES[FAMILY_CRISIS_LINES.length - 1];
    expect(last).toBeDefined();
    expect(text.indexOf(`last checked in ${CRISIS_REVIEWED}`)).toBeGreaterThan(
      text.indexOf(last?.contact ?? ''),
    );
  });

  it('is not alarmed, and does not instruct', () => {
    expect(text).not.toMatch(/!|urgent|emergency!|you must|you should/i);
  });
});

describe('the website, which is not the app', () => {
  // ADR-035. "No analytics of any kind, and no third-party request of any kind"
  // is true, and it is about the app. Fetching the page is a request and a
  // server sees requests; a reader who took that list to mean no record of them
  // exists anywhere would have been misled by the one page whose job is not to.
  const text = flat(render(aboutPage()));

  it('says a web server sees the request that fetched the page', () => {
    expect(text).toContain(ABOUT_STRINGS.siteTitle);
    expect(text).toContain('every web server sees those');
    expect(text).toMatch(/which address was asked for/);
  });

  it('does not let the app’s promises stand for the site’s', () => {
    // Both claims are on the page, and the second is what stops the first
    // being read as more than it says.
    expect(text).toContain('no third-party request of any kind');
    expect(text).toContain('Everything above is about the app once it is open');
  });

  it('offers the one-file build as the answer, because it is one', () => {
    expect(text).toMatch(/no request to make and nothing for anyone to see/);
  });

  it('claims nothing about the host it cannot check', () => {
    // A privacy statement that guesses is worse than one that is narrow. Log
    // retention, and any cookie a CDN sets, are deployment facts this source
    // cannot see; ADR-035 lists them as the operator's to confirm.
    const site = ABOUT_STRINGS.site.join(' ');
    expect(site).not.toMatch(/\b(never logged|not logged|no logs|deleted after|retained for)\b/i);
    expect(site).not.toMatch(/\bno cookies\b/i);
    // What it does claim about cookies is scoped to the app, which is checkable.
    expect(site).toContain('the app sets no cookie of its own');
  });

  it('makes no promise the source cannot back', () => {
    // Every sentence is either about this code or true of any web server.
    expect(ABOUT_STRINGS.site.length).toBeGreaterThanOrEqual(3);
    expect(flat(render(aboutPage()))).not.toMatch(/\b(anonymis|we do not store|we never)\b/i);
  });
});

describe('about Adnotia', () => {
  const page = render(aboutPage());
  const text = flat(page);

  it('says what it is not, item by item', () => {
    for (const claim of ABOUT_STRINGS.not) expect(text).toContain(claim);
    expect(text).toContain('does not diagnose');
    expect(text).toContain('does not prescribe');
  });

  it('states the privacy commitments the scope document makes', () => {
    expect(text).toContain('no server and no account');
    expect(text).toContain('no analytics');
    expect(text).toContain('Clearing your browser data deletes all of it');
  });

  it('states the origin caveat plainly, as docs/03-scope.md requires', () => {
    expect(text).toContain(ABOUT_STRINGS.originTitle);
    expect(text).toContain('starts empty');
    expect(text).toContain('downloading a backup and restoring it');
  });

  it('names the licence and points at the source', () => {
    expect(LICENCE).toBe('AGPL-3.0');
    expect(text).toContain('AGPL-3.0');
    expect(page.querySelector(`a[href="${SOURCE_URL}"]`)).not.toBeNull();
  });

  it('offers the one-file build and says what it is for', () => {
    expect(page.querySelector(`a[href="${SOURCE_URL}/releases"]`)).not.toBeNull();
    expect(text).toContain('nothing is being fetched from anywhere');
  });

  it('warns before sending anyone out of the app, and takes no referrer with them', () => {
    const outward = [...page.querySelectorAll('a[target="_blank"]')];
    expect(outward.length).toBeGreaterThan(0);
    for (const link of outward) {
      expect(link.getAttribute('rel')).toContain('noreferrer');
      expect(link.getAttribute('rel')).toContain('noopener');
    }
    expect(text).toContain('leaves Adnotia and uses the internet');
  });

  it('claims nothing the app does not do', () => {
    expect(text).not.toMatch(/\b(cure|proven to|guarantee|clinically validated)\b/i);
  });
});

describe('what a browser extension can see', () => {
  const text = flat(render(aboutPage()));

  /*
   * Said, not detected. There is no API that enumerates browser extensions or
   * their permissions, and the side channels that remain find only extensions
   * that visibly change a page — never the one that quietly reads what is
   * stored. A check would therefore be most confidently silent exactly where the
   * risk is real, which is worse than saying nothing at all. See ADR-039.
   */

  it('is on the About page at all', () => {
    expect(text).toContain(ABOUT_STRINGS.extensionsTitle);
    for (const claim of ABOUT_STRINGS.extensions) expect(text).toContain(claim);
  });

  it('says the app does not check, rather than implying it has', () => {
    expect(text).toContain('does not pretend to check');
    expect(text).toContain('No website can tell you which extensions you have');
  });

  it('does not claim a passcode is a cure for it', () => {
    // ADR-007 said "protects against ... a nosy extension" without splitting the
    // two cases. It protects against one reading storage in bulk. It does not
    // protect against one reading the screen while the app is open.
    expect(text).toContain('cannot protect what is on the screen');
    expect(text).not.toMatch(/passcode (?:stops|prevents|protects you from) (?:all|any) ?extensi/i);
  });

  it('offers the two things that actually help', () => {
    expect(text).toContain('browser profile with no extensions');
    expect(text).toContain('opened from your own disk');
  });

  it('does not give every browser the file permission only Chrome has', () => {
    // Firefox lets an extension allowed on every site run on file pages too.
    expect(text).toContain('In Chrome an extension has to be given permission for files');
    expect(text).toContain('Other browsers may not ask');
  });

  it('does not say the one-file version cannot be locked from disk', () => {
    expect(text).not.toContain('except for the passcode');
    expect(text).toContain('it can still be locked with a passcode in Chrome and Firefox');
  });

  it('never says it has scanned, checked or found anything', () => {
    // The wording that would turn an honest statement into a false all-clear.
    expect(text).not.toMatch(/\b(we scanned|no extensions found|none detected|you are safe)\b/i);
  });
});
