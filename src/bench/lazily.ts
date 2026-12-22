// Code that comes in a file of its own, once, when it is wanted.

export interface Lazily<T> {
  loaded: () => T | undefined;
  load: () => Promise<T>;
}

export function lazily<T>(bring: () => Promise<T>): Lazily<T> {
  let here: T | undefined;
  let coming: Promise<T> | undefined;
  return {
    loaded: () => here,
    load() {
      coming ??= bring().then(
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
