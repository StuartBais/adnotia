// Code that comes in a file of its own, once, when it is wanted.

export interface Lazily<T> {
  loaded: () => T | undefined;
  load: () => Promise<T>;
}

/** The style sheets that did not come, for any of the files here. */
const missing = new Set<HTMLLinkElement>();
if (typeof window !== 'undefined') {
  // Heard on the way down: what fails to load does not bubble.
  window.addEventListener(
    'error',
    ({ target }) => {
      if (target instanceof HTMLLinkElement && target.rel === 'stylesheet') missing.add(target);
    },
    true,
  );
}

/**
 * Asks again for a style sheet that did not come. The bundler asks for each one once, and
 * then takes it to be there, so what is brought the second time would come undressed.
 */
function dress(): Promise<unknown> {
  return Promise.all(
    [...missing].map(
      (link) =>
        new Promise<void>((resolve, reject) => {
          const again = link.cloneNode() as HTMLLinkElement;
          again.addEventListener('load', () => resolve());
          again.addEventListener('error', () => reject(new Error(`No ${link.href}`)));
          missing.delete(link);
          link.replaceWith(again);
        }),
    ),
  );
}

export function lazily<T>(bring: () => Promise<T>): Lazily<T> {
  let here: T | undefined;
  let coming: Promise<T> | undefined;
  return {
    loaded: () => here,
    load() {
      coming ??= bring()
        .then((module) => (missing.size > 0 ? dress().then(() => module) : module))
        .then(
          (module) => (here = module),
          (reason: unknown) => {
            coming = undefined;
            throw reason;
          },
        );
      return coming;
    },
  };
}
