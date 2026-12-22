import { describe, expect, it, vi } from 'vitest';
import { mountApplication } from '../../src/kernel/shell/application';
import { createDocument, DOCUMENT_KEY } from '../../src/kernel/store/document';
import { memoryStorageAdapter } from '../../src/kernel/store/adapters';
import { mountShell } from '../../src/kernel/shell/shell';
import { createStore } from '../../src/kernel/store/store';
import { envelopeOf, unseal } from '../../src/kernel/crypto/envelope';

describe('the passcode workflow', () => {
  it('sets, locks, unlocks and removes a code through Settings while retaining the document', async () => {
    const data = createDocument();
    data.kernel.settings.firstRunComplete = true;
    data.modules['future'] = { version: 9, note: 'Synthetic private data' };
    const adapter = memoryStorageAdapter({
      [DOCUMENT_KEY]: JSON.stringify(data),
    });
    const root = document.createElement('div');
    const application = await mountApplication({
      container: root,
      adapter,
      offerDownload: vi.fn(),
      iterations: 1000,
    });
    const click = (text: string) =>
      [...root.querySelectorAll('button')].find((node) => node.textContent === text)!.click();
    const input = (label: string, value: string) => {
      (root.querySelector(`[aria-label="${label}"]`) as HTMLInputElement).value = value;
    };
    function settings(): void {
      click('Settings');
      (
        [...root.querySelectorAll('.linkrow')].find((node) =>
          node.textContent?.startsWith('Passcode'),
        ) as HTMLButtonElement
      ).click();
    }
    async function backup(): Promise<void> {
      input('Backup passphrase', 'synthetic-backup-secret');
      click('Download an encrypted backup');
      await vi.waitFor(() => expect(root.textContent).toContain('Backup downloaded.'));
    }
    try {
      settings();
      await backup();
      input('New passcode', '123456');
      input('Repeat new passcode', '123456');
      root.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
      await vi.waitFor(() => expect(root.textContent).toContain('Passcode saved.'));
      expect(envelopeOf((await adapter.read(DOCUMENT_KEY))!)).not.toBeNull();
      click('Lock now');
      await vi.waitFor(() => expect(root.textContent).toContain('Unlock your data'));
      expect(root.querySelector('[role="tab"]')).toBeNull();
      // docs/07-design-system.md sizes the lock screen's mark at 44 × 40, which
      // is `.brand.big` — the only place that class is for. It went unused, and
      // unnoticed, because nothing rendered the mark anywhere.
      expect(root.querySelector('.brand.big svg.logo')).not.toBeNull();
      input('Passcode', '123456');
      root.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
      await vi.waitFor(() => expect(root.querySelectorAll('[role="tab"]')).toHaveLength(4));
      settings();
      await backup();
      input('Current passcode', '000000');
      click('Remove passcode');
      await vi.waitFor(() =>
        expect(root.textContent).toContain('That does not open this document.'),
      );
      const encrypted = envelopeOf((await adapter.read(DOCUMENT_KEY))!);
      expect(JSON.parse(await unseal('123456', encrypted!)).modules.future.note).toBe(
        'Synthetic private data',
      );
      input('Current passcode', '123456');
      click('Remove passcode');
      await vi.waitFor(() => expect(root.textContent).toContain('Passcode removed.'));
      const restored = JSON.parse((await adapter.read(DOCUMENT_KEY))!);
      expect(restored.kernel.settings.passcodeEnabled).toBe(false);
      expect(restored.modules.future).toEqual(data.modules['future']);
    } finally {
      application.destroy();
    }
  });
});

describe('a passcode set during first run', () => {
  const click = (root: HTMLElement, text: string) =>
    [...root.querySelectorAll('button')].find((node) => node.textContent === text)!.click();

  const type = (root: HTMLElement, label: string, value: string) => {
    (root.querySelector(`[aria-label="${label}"]`) as HTMLInputElement).value = value;
  };

  /**
   * Waits on real turns of the event loop. `vi.waitFor` moves fake timers on as
   * it waits, which would fire the very debounce these tests hold still.
   */
  async function until(done: () => boolean | Promise<boolean>): Promise<void> {
    for (let turn = 0; turn < 2000; turn += 1) {
      if (await done()) return;
      await new Promise((resolve) => setImmediate(resolve));
    }
    throw new Error('Waited, and it did not happen.');
  }

  it('saves that first run is finished without waiting for the debounce', async () => {
    const adapter = memoryStorageAdapter();
    const root = document.createElement('div');
    const application = await mountApplication({ container: root, adapter, iterations: 1000 });
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    try {
      click(root, 'This is for me');
      click(root, 'Continue');
      type(root, 'Passcode', '123456');
      type(root, 'Type it again', '123456');
      click(root, 'Set a passcode');
      await until(() => root.querySelectorAll('[role="tab"]').length === 4);

      await until(async () => {
        const envelope = envelopeOf((await adapter.read(DOCUMENT_KEY))!)!;
        return (
          JSON.parse(await unseal('123456', envelope)).kernel.settings.firstRunComplete === true
        );
      });
    } finally {
      vi.useRealTimers();
      application.destroy();
    }
  });

  it('does not offer the step again when a passcode is already set', async () => {
    // What a reload used to leave: encrypted, with first run unfinished.
    const data = createDocument();
    data.kernel.settings.passcodeEnabled = true;
    const store = createStore({
      adapter: memoryStorageAdapter({ [DOCUMENT_KEY]: JSON.stringify(data) }),
      debounceMs: 0,
    });
    await store.load();
    const root = document.createElement('div');
    mountShell({
      container: root,
      store,
      security: {
        change: async () => {
          throw new Error('The empty string is not the current passcode.');
        },
        remove: async () => undefined,
        lock: async () => undefined,
      },
    });
    click(root, 'This is for me');
    click(root, 'Continue');

    expect(root.textContent).not.toContain('Lock this with a passcode?');
    expect(root.querySelectorAll('[role="tab"]')).toHaveLength(4);
  });
});
