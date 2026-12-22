import { describe, expect, it } from 'vitest';
import { alertWords, lockScreenNote, mayShowWords } from '../../src/app/phone';
import { fakePhone } from '../harness/phone';

const full = {
  state: 'running',
  startedAt: '2026-12-22T09:58:00.000Z',
  endsAt: '2026-12-22T10:23:00.000Z',
  step: 'Find the last email from school',
  task: 'Write the school email',
  doneTaskId: 'task-1',
} as const;

describe('what a locked phone may say (answer 139)', () => {
  const reminder = { source: 'reminder', reminderId: 'r', fireAt: full.endsAt } as const;

  it('shows the words where there is no passcode, or the person chose to', () => {
    for (const privacy of [
      { passcode: false, showWords: false },
      { passcode: true, showWords: true },
    ]) {
      expect(mayShowWords(privacy)).toBe(true);
      expect(lockScreenNote(full, privacy)).toEqual(full);
      expect(alertWords(reminder, 'Call the dentist', privacy)).toBe('Call the dentist');
    }
  });

  it('keeps every word back once there is a passcode, and leaves the bar', () => {
    const privacy = { passcode: true, showWords: false };
    const note = lockScreenNote(full, privacy);
    expect(note).toEqual({
      state: 'running',
      startedAt: full.startedAt,
      endsAt: full.endsAt,
    });
    expect(alertWords(reminder, 'Call the dentist', privacy)).toBe('A reminder you set');
  });
});

describe('the fake phone', () => {
  it('keeps a key and gives it back only through the phone’s unlock', async () => {
    const phone = fakePhone(new Date(full.startedAt));
    await phone.keys.keep(new Uint8Array([1, 2, 3]));
    expect(await phone.keys.release('Open Adnotia')).toEqual(new Uint8Array([1, 2, 3]));
    phone.does.unlock = 'refuse';
    expect(await phone.keys.release('Open Adnotia')).toBeUndefined();
    phone.does.unlock = 'accept';
    await phone.keys.forget();
    expect(await phone.keys.release('Open Adnotia')).toBeUndefined();
  });

  it('replaces the planned alerts, and hands a press over once', async () => {
    const phone = fakePhone(new Date(full.startedAt));
    const one = { id: 'a', at: new Date(full.endsAt), words: 'One' };
    await phone.alerts.plan([one]);
    await phone.alerts.plan([]);
    expect(phone.seen.alerts).toEqual([]);
    phone.does.press({ kind: 'done', taskId: 'task-1', at: full.endsAt });
    expect(await phone.lockScreen.presses()).toHaveLength(1);
    expect(await phone.lockScreen.presses()).toEqual([]);
  });

  it('says a cancelled share was cancelled', async () => {
    const phone = fakePhone(new Date(full.startedAt));
    phone.does.share = 'cancelled';
    expect(await phone.share.file({ name: 'a.json', type: 'application/json', text: '{}' })).toBe(
      'cancelled',
    );
    expect(phone.seen.shared).toEqual([]);
  });
});
