// Storage that is full or refuses: what is here stays, and the page says it is not saved.

import { afterEach, describe, expect, it, vi } from 'vitest';
import { UNSAVED } from '../../src/app/strings';
import { isLocalStorageAvailable } from '../../src/kernel/store/adapters';
import { button, choices, mount, press, said, unmount, visibleText, type Mounted } from './mount';

afterEach(() => {
  unmount();
  vi.restoreAllMocks();
});

const TUE = '2026-11-24T10:05:00';
const bar = (m: Mounted) => m.container.querySelector<HTMLElement>('.unsaved')!;
const full = (m: Mounted) =>
  vi
    .spyOn(m.storage, 'write')
    .mockRejectedValue(new DOMException('The quota has been exceeded.', 'QuotaExceededError'));

describe('a save that fails', () => {
  it('is said over the page, and on Me with a backup and another try, until it goes through', async () => {
    const m = await mount(TUE);
    await m.store.flush();
    expect(bar(m).hidden).toBe(true);

    const write = full(m);
    press(m.container, 'Step done: Write the question');
    await m.store.flush().catch(() => undefined);
    expect(bar(m).hidden).toBe(false);
    expect(bar(m).textContent).toBe(UNSAVED.line);
    expect(document.documentElement.hasAttribute('data-unsaved')).toBe(true);
    expect(said(m)).toBe(UNSAVED.line);

    press(m.container, 'Me');
    expect(visibleText(m.container)).toContain(UNSAVED.why);
    expect(choices(m.container)).toBeLessThanOrEqual(5);

    write.mockRestore();
    button(m.container, UNSAVED.again).click();
    await vi.waitFor(() => expect(bar(m).hidden).toBe(true));
    expect(document.documentElement.hasAttribute('data-unsaved')).toBe(false);
    expect(visibleText(m.container)).not.toContain(UNSAVED.why);
  });
});

describe('a browser that keeps nothing', () => {
  it('says so over every page, and offers a backup and no second try', async () => {
    const m = await mount(TUE, 'example', undefined, { able: 'keepsNothing' });
    expect(bar(m).hidden).toBe(false);
    expect(bar(m).textContent).toBe(UNSAVED.never);
    press(m.container, 'Me');
    expect(visibleText(m.container)).toContain(UNSAVED.whyNever);
    expect(m.container.querySelector('#m-backup')).not.toBeNull();
    expect(m.container.querySelector('#m-notnow')).toBeNull();
  });
});

describe('storage that is only full', () => {
  it('is still used, so what was stored in it opens', () => {
    localStorage.setItem('adnotia-bench', '{}');
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('The quota has been exceeded.', 'QuotaExceededError');
    });
    expect(isLocalStorageAvailable()).toBe(true);
    localStorage.clear();
    expect(isLocalStorageAvailable()).toBe(false);
  });
});
