// About Adnotia.
//
// What it is, what it is not, and the promises the architecture keeps rather
// than the ones a policy could quietly drop. Everything here is checkable: the
// source is public, and the claims below are the ones a reader can go and verify.
//
// docs/03-scope.md "Data and privacy commitments" is the authority for the
// wording; this is that list in plainer words, with the one caveat that document
// requires be stated plainly — that data belongs to the address the app is
// served from.

import { card, el } from '../ui/index';
import type { OffTabPage } from './router';

export const SOURCE_URL = 'https://github.com/StuartBais/adnotia';
export const LICENCE = 'AGPL-3.0';

export const ABOUT_STRINGS = {
  title: 'About Adnotia',
  what:
    'Free, open-source tools for adults with ADHD, built on treatments with published ' +
    'evidence and honest about how strong that evidence is. It records what you tell it ' +
    'about your own days and makes that easier to use — by you, and where you choose, by ' +
    'the people who treat you.',
  notTitle: 'What it is not',
  not: [
    'It does not diagnose. It never tells anyone they have or do not have ADHD.',
    'It does not prescribe. It never says to start, stop, raise, lower, skip or time a medication.',
    'It is not a medical device. What it produces is a record of what you reported, not a measurement.',
    'It is not a crisis service. It links to help; it is not help.',
    'It is not a substitute for a clinician, a therapist or a coach.',
  ],
  privacyTitle: 'What happens to what you write',
  privacy: [
    'There is no server and no account. Nothing you enter leaves this device, including ' +
      'anonymised or aggregated versions of it, because there is nothing in the app that ' +
      'could send it.',
    'There is no analytics of any kind, and no third-party request of any kind.',
    'A passcode, if you set one, encrypts everything on this device with a key worked out ' +
      'from the code you chose. It cannot be recovered.',
    'Backups are yours to make, encrypted with a passphrase you choose, and restorable onto ' +
      'any copy of the app.',
    'Clearing your browser data deletes all of it. That is why the app asks about backups, ' +
      'no more than once a fortnight.',
  ],
  /**
   * The site is not the app, and the difference is the one thing on this page a
   * person could reasonably feel misled about.
   *
   * "No analytics of any kind, and no third-party request of any kind" is true
   * of the app and says nothing about how the app reached them. Fetching a page
   * is a request, and a web server sees requests. Somebody who read the list
   * above and concluded that no record of them exists anywhere would be wrong,
   * and docs/03-scope.md asks this app to be "honest about limits, including the
   * app's own".
   *
   * Every claim here is either verifiable from the source or true of every web
   * server. Nothing is asserted about what a particular host keeps, because that
   * is a deployment fact this code cannot check. See ADR-035.
   */
  /*
   * The one risk this app cannot do anything about, said rather than detected.
   *
   * There is no way for a page to enumerate browser extensions or their
   * permissions: no API, and the side channels that remain find only extensions
   * that visibly change a page — never the one that quietly reads what is
   * stored. A check would therefore be most confidently silent exactly where the
   * danger is real, which is worse than saying nothing. See ADR-039.
   */
  extensionsTitle: 'What a browser extension can see',
  extensions: [
    'Anything a browser stores can be read by an extension that has permission to see the ' +
      'pages you visit. That is true of every site you use, not only this one.',
    'No website can tell you which extensions you have, or what they are allowed to do. ' +
      'There is no way for a page to ask, and Adnotia does not pretend to check.',
    'A passcode helps, and it is why the app offers one at the start: what is stored is then ' +
      'encrypted, so an extension reading the browser\u2019s storage finds nothing it can use. ' +
      'It cannot protect what is on the screen while you are using the app, and nothing that ' +
      'runs in a browser can.',
    'If that matters to you, the surest answers are a browser profile with no extensions in ' +
      'it, or the one-file version below opened from your own disk. In Chrome an extension ' +
      'has to be given permission for files separately, and is not given it by default. ' +
      'Other browsers may not ask.',
  ],
  siteTitle: 'The website is a different thing from the app',
  site: [
    'Everything above is about the app once it is open. Getting it to you is a web request, ' +
      'and every web server sees those: which address was asked for, roughly when, the ' +
      'address it was asked from, and which browser asked. That is true of every site you ' +
      'visit and it is true of this one.',
    'Nothing is switched on here that would record more than that. There is no analytics, ' +
      'no tag manager and no tracking script, the app sets no cookie of its own, and once ' +
      'the page has loaded it asks the network for nothing else.',
    'If that still matters to you, the one-file version answers it completely. Download it ' +
      'once, keep it, and open it from your own disk: after that there is no request to ' +
      'make and nothing for anyone to see.',
  ],
  originTitle: 'Your data belongs to the address, not to the app',
  origin:
    'A browser keeps what a site stores against the address it was served from. Adnotia has ' +
    'an address of its own that hosts nothing else, so your entries live there. Open the ' +
    'app from a different address, or open the one-file version from your own disk, and it ' +
    'starts empty — the entries are not gone, they are at the other address. Moving between ' +
    'them means downloading a backup and restoring it.',
  sourceTitle: 'Checking any of this',
  source:
    'The source is public, so none of the promises above has to be taken on trust. The ' +
    'licence is AGPL-3.0, which means anyone distributing a changed version has to publish ' +
    'their changes too: a closed fork with tracking in it is not permitted.',
  sourceAction: 'Read the source',
  singleFileTitle: 'The one-file version',
  singleFile:
    'Adnotia is also built as a single HTML file with everything inside it. It runs from ' +
    'any address you put it at, and it is the easiest way to satisfy yourself that nothing ' +
    'is being fetched from anywhere. Opened straight from disk, it can still be locked with ' +
    'a passcode in Chrome and Firefox. If a browser cannot encrypt there, the app says so.',
  singleFileAction: 'Releases and downloads',
  leaves: 'Opening either of these leaves Adnotia and uses the internet.',
} as const;

function bullets(items: readonly string[]): HTMLElement {
  const list = el('ul', { class: 'plain' });
  for (const item of items) list.append(el('li', { text: item }));
  return list;
}

function outward(href: string, text: string): HTMLElement {
  return el('a', {
    class: 'btn',
    href,
    // No referrer: where a person reads about ADHD is their business.
    rel: 'noreferrer noopener',
    target: '_blank',
    text,
  });
}

export function aboutPage(): OffTabPage {
  return {
    id: 'about',
    title: ABOUT_STRINGS.title,
    render(container) {
      container.replaceChildren(
        card({ sub: ABOUT_STRINGS.what }),
        card({ title: ABOUT_STRINGS.notTitle, children: [bullets(ABOUT_STRINGS.not)] }),
        card({ title: ABOUT_STRINGS.privacyTitle, children: [bullets(ABOUT_STRINGS.privacy)] }),
        card({
          title: ABOUT_STRINGS.extensionsTitle,
          children: [bullets(ABOUT_STRINGS.extensions)],
        }),
        card({ title: ABOUT_STRINGS.siteTitle, children: [bullets(ABOUT_STRINGS.site)] }),
        card({
          title: ABOUT_STRINGS.originTitle,
          children: [el('p', { text: ABOUT_STRINGS.origin })],
        }),
        card({
          title: ABOUT_STRINGS.sourceTitle,
          children: [
            el('p', { text: ABOUT_STRINGS.source }),
            el('p', { class: 'hint', text: ABOUT_STRINGS.leaves }),
            el('div', { class: 'btnrow' }, [
              outward(SOURCE_URL, ABOUT_STRINGS.sourceAction),
              outward(`${SOURCE_URL}/releases`, ABOUT_STRINGS.singleFileAction),
            ]),
          ],
        }),
        card({
          title: ABOUT_STRINGS.singleFileTitle,
          children: [el('p', { text: ABOUT_STRINGS.singleFile })],
        }),
      );
    },
  };
}
