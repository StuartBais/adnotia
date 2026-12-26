// What the app works on: the shared domains, with the children beside them.
//
// A child's record is in the child's own profile (docs/06-data-model.md), not in the
// domains, so that removing the child removes it. The rules, Undo, the check that a
// copy can be read and the comparing of two tabs each work on one thing, so the
// children are put beside the domains as they are read, and go back where they belong
// as they are written (ADR-061).

import type { AdnotiaDocument, ChildProfile, DomainsState } from '../kernel/store';
import type { AppDomains } from './state';

export type Children = Readonly<Record<string, ChildProfile>>;

/** The app's state, from a document or from anything that was stored as one. */
export function held(document: {
  domains: DomainsState;
  family?: { children?: Children };
}): AppDomains {
  const children = document.family?.children;
  return (
    children === undefined || Object.keys(children).length === 0
      ? document.domains
      : { ...document.domains, children }
  ) as AppDomains;
}

/** The same, each part where the document keeps it. */
export function apart(
  state: DomainsState,
  family: AdnotiaDocument['family'],
): Pick<AdnotiaDocument, 'domains' | 'family'> {
  const { children, ...domains } = state as AppDomains;
  return {
    domains: domains as DomainsState,
    family: { ...family, children: (children ?? {}) as Record<string, ChildProfile> },
  };
}
