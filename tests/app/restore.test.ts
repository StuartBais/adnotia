import { describe, expect, it } from 'vitest';
import { restored } from '../../src/app/restore';
import { backupLineDue, lockDue, type Safe } from '../../src/app/safe';
import { migrateApp, type AppDomains } from '../../src/app/state';
import { has, use } from '../../src/app/tools';
import { loadScenario } from '../../src/bench/scenario';
import { mergeDocuments } from '../../src/kernel/backup';
import { createDocument, type AdnotiaDocument } from '../../src/kernel/store';

const NOW = new Date('2026-11-24T10:05:00');
const empty = (): AppDomains => migrateApp(createDocument({ now: NOW }).domains, NOW);
const day = (): AppDomains => loadScenario(empty(), 'example', NOW);
const holding = (domains: AppDomains): AdnotiaDocument => ({
  ...createDocument({ now: NOW }),
  domains,
});
function restore(live: AppDomains, file: AdnotiaDocument): AppDomains {
  const { document } = mergeDocuments(holding(live), file);
  return restored(live, document, file, NOW).domains as AppDomains;
}
const running = (state: AppDomains) =>
  state.tasks.filter((task) => task.sessions.some((session) => session.stop === undefined));

type Tools = Pick<AppDomains['bench'], 'tools' | 'off' | 'used'>;

describe('what a restore leaves as it was (ADR-060)', () => {
  it('keeps this phone’s display and its lock, and has the tools of both', () => {
    const live = empty();
    const here: AppDomains = {
      ...live,
      bench: {
        ...live.bench,
        settings: { places: 'white', motion: 'reduced', locks: 'leave' },
        tools: ['sleep'],
      },
    };
    const theirs = day();
    const file = holding({
      ...theirs,
      bench: { ...theirs.bench, tools: ['tasks', 'plans'], medicationOn: true },
    });
    const { bench, tasks } = restore(here, file);
    expect(bench.settings).toEqual(here.bench.settings);
    expect([...bench.tools!].sort()).toEqual(['plans', 'sleep', 'tasks']);
    expect(bench.medicationOn).toBe(true);
    expect(tasks).toHaveLength(theirs.tasks.length);
  });

  it('keeps off Home what was taken off on either, unless it is on Home here', () => {
    const tools = (live: Tools, theirs: Tools): Tools => {
      const file = holding({ ...empty(), bench: { ...empty().bench, ...theirs } });
      const { bench } = restore({ ...empty(), bench: { ...empty().bench, ...live } }, file);
      return Object.fromEntries(
        (['tools', 'off', 'used'] as const).filter((key) => key in bench).map((k) => [k, bench[k]]),
      );
    };
    const theirs: Tools = { tools: ['timer'], off: ['sleep'], used: ['timer', 'sleep'] };
    // On a new phone it is all as it was on the old one.
    expect(tools({}, theirs)).toEqual(theirs);
    // On one in use, what is on Home here stays there, and both have been used.
    expect(tools({ tools: ['sleep'], used: ['sleep'] }, theirs)).toEqual({
      tools: ['timer', 'sleep'],
      used: ['timer', 'sleep'],
    });
    expect(tools({ tools: ['plans'], off: ['timer'], used: ['timer', 'plans'] }, theirs)).toEqual({
      tools: ['plans'],
      off: ['timer', 'sleep'],
      used: ['timer', 'plans', 'sleep'],
    });
    // A file made before any of this was kept, or with something else in its place.
    expect(tools({}, { tools: ['timer'] })).toEqual({ tools: ['timer'] });
    expect(tools({ tools: [] }, { tools: [], off: 'sleep', used: {} } as unknown as Tools)).toEqual(
      { tools: [] },
    );
  });

  it('does not put a tool back on Home by using it, where that was so on the old phone', () => {
    const old = { ...empty(), bench: { ...empty().bench, tools: [], off: ['sleep'] as const } };
    const after = use(restore(empty(), holding(old)), 'sleep');
    expect(has(after, 'sleep')).toBe(false);
  });

  it('goes on with a task being worked on here, and starts none that was running in the file', () => {
    const file = holding(day());
    expect(running(file.domains as AppDomains)).toHaveLength(1);
    expect(running(restore(empty(), file))).toEqual([]);

    const live = day();
    const [mine] = running(live);
    const renamed: AppDomains = {
      ...live,
      tasks: live.tasks.map((task) => (task.id === mine!.id ? { ...task, title: 'Mine' } : task)),
    };
    const after = restore(renamed, file);
    expect(running(after).map((task) => task.title)).toEqual(['Mine']);
    expect(after.tasks).toHaveLength(live.tasks.length);
  });

  it('leaves the medication log off where neither had it', () => {
    expect(restore(empty(), holding(day())).bench.medicationOn).toBeUndefined();
  });
});

describe('when it locks', () => {
  const at = (minutes: number) => new Date(NOW.getTime() + minutes * 60_000);
  it('is after five minutes away, each time, or only when asked', () => {
    expect(lockDue('away', NOW, at(4.9))).toBe(false);
    expect(lockDue('away', NOW, at(5))).toBe(true);
    // Said nowhere yet: as the page has it chosen.
    expect(lockDue(undefined, NOW, at(5))).toBe(true);
    expect(lockDue('leave', NOW, at(0))).toBe(true);
    expect(lockDue('asked', NOW, at(9999))).toBe(false);
    // A page that was never out of sight has not been left.
    expect(lockDue('leave', undefined, at(0))).toBe(false);
  });
});

describe('the line about backups', () => {
  const safe = (last?: string, away?: string) =>
    ({ lastBackup: () => last, putAway: () => away }) as unknown as Safe;
  it('waits for something to lose, and a fortnight after a backup or "Not now"', () => {
    const today = '2026-11-24';
    expect(backupLineDue(empty(), safe(), today)).toBe(false);
    expect(backupLineDue(day(), safe(), today)).toBe(true);
    expect(backupLineDue(day(), safe('2026-11-11'), today)).toBe(false);
    expect(backupLineDue(day(), safe('2026-11-10'), today)).toBe(true);
    expect(backupLineDue(day(), safe('2026-11-10', '2026-11-11'), today)).toBe(false);
    const nights = (count: number): AppDomains => ({
      ...empty(),
      sleep: {
        days: Object.fromEntries(
          Array.from({ length: count }, (_, i) => [`2026-11-0${i + 1}`, { bed: '23:00' }]),
        ),
      },
    });
    expect(backupLineDue(nights(4), safe(), today)).toBe(false);
    expect(backupLineDue(nights(5), safe(), today)).toBe(true);
  });
});
