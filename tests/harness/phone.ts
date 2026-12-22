import type {
  Haptic,
  LockScreenNote,
  LockScreenPress,
  Phone,
  PlannedAlert,
  ShareResult,
} from '../../src/app/phone';
import { memoryStorageAdapter } from '../../src/kernel/store/adapters';

export interface FakePhone extends Phone {
  /** Everything the app has asked of it, to look at. */
  seen: {
    haptics: Haptic[];
    alerts: readonly PlannedAlert[];
    shared: { name: string; text: string }[];
    printed: { title: string; html: string }[];
    lockScreen: LockScreenNote | undefined;
  };
  /** Things a person or the phone does. */
  does: {
    unlock: 'accept' | 'refuse';
    alerts: 'allowed' | 'refused';
    exact: boolean;
    share: ShareResult;
    press(press: LockScreenPress): void;
    setTime(at: Date): void;
  };
}

export function fakePhone(at: Date): FakePhone {
  let now = at;
  let key: Uint8Array | undefined;
  let presses: LockScreenPress[] = [];
  const seen: FakePhone['seen'] = {
    haptics: [],
    alerts: [],
    shared: [],
    printed: [],
    lockScreen: undefined,
  };
  const does: FakePhone['does'] = {
    unlock: 'accept',
    alerts: 'allowed',
    exact: true,
    share: 'handedOver',
    press: (press) => presses.push(press),
    setTime: (next) => (now = next),
  };
  return {
    seen,
    does,
    storage: memoryStorageAdapter(),
    clock: { now: () => new Date(now) },
    haptics: { play: (which) => void seen.haptics.push(which) },
    keys: {
      unlocksWith: async () => 'Face ID',
      keep: async (next) => void (key = next.slice()),
      release: async () => (does.unlock === 'accept' ? key?.slice() : undefined),
      forget: async () => void (key = undefined),
    },
    alerts: {
      ask: async () => does.alerts,
      exact: async () => does.exact,
      plan: async (alerts) => void (seen.alerts = [...alerts]),
    },
    share: {
      file: async ({ name, text }) => {
        if (does.share !== 'cancelled') seen.shared.push({ name, text });
        return does.share;
      },
    },
    printer: { print: async (page) => void seen.printed.push({ ...page }) },
    lockScreen: {
      show: async (note) => void (seen.lockScreen = { ...note }),
      clear: async () => void (seen.lockScreen = undefined),
      presses: async () => {
        const taken = presses;
        presses = [];
        return taken;
      },
    },
  };
}
