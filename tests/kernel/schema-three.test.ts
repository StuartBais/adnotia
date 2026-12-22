import { afterEach, describe, expect, it } from 'vitest';
import {
  buildReport,
  createDocument,
  createStore,
  memoryStorageAdapter,
  migrateDocument,
  migrateTwoToThree,
  mountToday,
  SCHEMA_VERSION,
  type AdnotiaDocument,
  type KernelStore,
} from '../../src/kernel/index';
import { MODULES } from '../../src/kernel/registry';
import { RESERVED_FIELD_IDS } from '../../src/kernel/registry/types';

// Schema version 3 moves the rebuilt parts into domains, and everything about a
// child into the child's profile. See ADR-051 and docs/06-data-model.md.

type Bag = Record<string, unknown>;
const AT = '2026-09-04T21:30:00.000Z';

/** A document as version 2 wrote it, with something unknown at every level. */
function versionTwo(change: (doc: Bag & { modules: Bag; kernel: Bag }) => void = () => {}): Bag {
  const doc = {
    ...createDocument({ now: new Date('2026-09-01T00:00:00Z') }),
    schemaVersion: 2,
    unknownTop: 1,
    kernel: {
      ...createDocument().kernel,
      enabledModules: ['medication', 'sleep'],
      unknownKernel: 2,
      baseline: { focus: 2, mood: 2, sleep: '6', note: '' },
      overall: 'mi',
      lastAppointment: '2026-08-14',
      questions: [{ id: 'q1', text: 'Is the dip the dose?', added: '2026-09-01' }],
      days: {
        '2026-09-04': { createdAt: AT, win: 'Got out', miss: '', notes: 'Fine', unknownDay: 3 },
        '2026-09-05': { createdAt: AT, win: 'Only a win' },
        '2026-09-06': { createdAt: AT },
      },
    },
    modules: {
      medication: {
        version: 3,
        unknownSlice: 4,
        days: { '2026-09-04': { dose: '50', unknownField: 5 } },
      },
      sleep: { version: 1, days: { '2026-09-04': { bed: '23:40', wake: '07:00' } } },
      exercise: { version: 1, days: { '2026-09-04': { sessions: [] } } },
      mindfulness: { version: 1, days: {} },
      preparation: { version: 1, days: {}, childhood: 'Always late.' },
      planning: { version: 1, tasks: [{ id: 't' }] },
      future: { version: 9 },
    },
    family: {
      unknownFamily: 6,
      children: {
        c_1: {
          nickname: 'Sam',
          ageBand: '6-11',
          createdAt: AT,
          unknownProfile: 7,
          modules: {
            'family-observations': { version: 1, days: { '2026-09-04': { entries: [] } } },
            'family-routines': {
              version: 1,
              routines: [{ id: 'r', name: 'Morning', steps: [] }],
              firstThen: { first: 'Shoes', then: 'Tablet' },
              chart: { earns: 'Shoes on', points: 3 },
            },
            'child-tools': { version: 1 },
          },
        },
      },
    },
  };
  change(doc as never);
  return doc;
}

const three = (doc: Bag) => migrateDocument(structuredClone(doc)) as AdnotiaDocument;

describe('the 2 to 3 migration', () => {
  it('is the current version', () => {
    expect(SCHEMA_VERSION).toBe(3);
    expect(three(versionTwo()).schemaVersion).toBe(3);
  });

  it('moves the day logs, each without its version and with everything else', () => {
    const { domains, modules } = three(versionTwo());
    expect(domains.sleep).toEqual({ days: { '2026-09-04': { bed: '23:40', wake: '07:00' } } });
    expect(domains.exercise).toEqual({ days: { '2026-09-04': { sessions: [] } } });
    expect(domains.mindfulness).toEqual({ days: {} });
    expect(domains.preparation).toEqual({ days: {}, childhood: 'Always late.' });
    // What is not rebuilt, and what is not known, stays.
    expect(modules).toEqual({
      planning: { version: 1, tasks: [{ id: 't' }] },
      future: { version: 9 },
    });
  });

  it('gives the medication log everything its report reads', () => {
    const { domains, kernel } = three(versionTwo());
    expect(domains.medication).toEqual({
      unknownSlice: 4,
      days: {
        '2026-09-04': {
          dose: '50',
          unknownField: 5,
          createdAt: AT,
          win: 'Got out',
          miss: '',
          notes: 'Fine',
        },
        '2026-09-05': { createdAt: AT, win: 'Only a win' },
      },
      baseline: { focus: 2, mood: 2, sleep: '6', note: '' },
      overall: 'mi',
      lastAppointment: '2026-08-14',
      questions: [{ id: 'q1', text: 'Is the dip the dose?', added: '2026-09-01' }],
    });
    // A date with only a time on it is a day another tool was used. It stays.
    expect(kernel.days).toEqual({
      '2026-09-04': { unknownDay: 3 },
      '2026-09-06': { createdAt: AT },
    });
    expect(kernel).toMatchObject({ unknownKernel: 2, questions: [] });
    for (const key of ['baseline', 'overall', 'lastAppointment'])
      expect(kernel).not.toHaveProperty(key);
  });

  it('copies no night into the medication log', () => {
    const days = three(versionTwo()).domains.medication!.days!;
    for (const day of Object.values(days)) {
      for (const key of ['bed', 'wake', 'hours']) expect(day).not.toHaveProperty(key);
    }
  });

  it('leaves the kernel’s days and settings alone where there is no medication log', () => {
    const before = versionTwo((doc) => delete doc.modules['medication']);
    const after = three(before);
    expect(after.kernel).toEqual(before['kernel']);
    expect(after.domains).not.toHaveProperty('medication');
  });

  it('puts everything about a child directly in the profile', () => {
    const { family } = three(versionTwo());
    expect(family).toMatchObject({ unknownFamily: 6 });
    expect(family.children['c_1']).toEqual({
      nickname: 'Sam',
      ageBand: '6-11',
      createdAt: AT,
      unknownProfile: 7,
      observations: { days: { '2026-09-04': { entries: [] } } },
      firstThen: { first: 'Shoes', then: 'Tablet' },
      chart: { earns: 'Shoes on', points: 3 },
      modules: {
        'family-routines': { version: 1, routines: [{ id: 'r', name: 'Morning', steps: [] }] },
        'child-tools': { version: 1 },
      },
    });
  });

  it('keeps every key it does not know', () => {
    const text = JSON.stringify(three(versionTwo()));
    for (const key of ['Top', 'Kernel', 'Day', 'Slice', 'Field', 'Family', 'Profile']) {
      expect(text).toContain(`"unknown${key}"`);
    }
  });

  it('is pure, and safe to run twice', () => {
    const before = versionTwo();
    const copy = structuredClone(before);
    const once = migrateTwoToThree(before);
    expect(before).toEqual(copy);
    expect(migrateTwoToThree(once)).toEqual(once);
  });

  it('lets what is already at the new address stand, fills gaps and drops nothing', () => {
    const before = versionTwo((doc) => {
      doc['domains'] = {
        ...(doc['domains'] as Bag),
        medication: { overall: 'vi', days: { '2026-09-04': { dose: '70', win: 'Kept' } } },
      };
    });
    const after = three(before);
    expect(after.domains.medication?.overall).toBe('vi');
    expect(after.domains.medication?.days?.['2026-09-04']).toMatchObject({
      dose: '70',
      win: 'Kept',
      unknownField: 5,
      notes: 'Fine',
    });
    // The answers that lost are still where they were.
    expect(after.modules['medication']).toEqual((before['modules'] as Bag)['medication']);
    expect(after.kernel.overall).toBe('mi');
    expect(after.kernel.days['2026-09-04']?.win).toBe('Got out');
    expect(migrateTwoToThree(after)).toEqual(after);
  });

  it('runs from version 1 as well', () => {
    const { domains: _absent, ...one } = versionTwo();
    const after = three({ ...one, schemaVersion: 1 });
    expect(after.domains.tasks).toEqual([]);
    expect(after.domains.medication?.days?.['2026-09-04']).toMatchObject({ dose: '50' });
  });
});

describe('the store on a version 3 document', () => {
  let store: KernelStore;
  afterEach(() => store.dispose());

  function open(change: (doc: AdnotiaDocument) => void = () => {}): KernelStore {
    store = createStore({ adapter: memoryStorageAdapter() });
    const doc = createDocument();
    change(doc);
    store.replaceDocument(doc);
    return store;
  }

  it('takes a person’s earlier day notes into the log as it is first turned on', () => {
    open((doc) => {
      doc.kernel.days = { '2026-09-01': { createdAt: AT, win: 'Before the log' } };
      doc.kernel.questions = [{ id: 'q', text: 'Why', added: '2026-09-01' }];
    });
    expect(store.log().days['2026-09-01']?.win).toBe('Before the log');
    store.set('medication', { version: 1, days: {} });
    expect(store.log().days['2026-09-01']?.win).toBe('Before the log');
    expect(store.log().questions).toHaveLength(1);
    expect(store.document().kernel.days).toEqual({});
  });

  it('takes everything the report reads with it when the log’s data is deleted', () => {
    open();
    store.set('medication', { days: {} });
    store.updateLog((log) => ({
      ...log,
      overall: 'mi',
      days: { '2026-09-01': { createdAt: AT, win: 'x' } },
    }));
    store.deleteSlice('medication');
    expect(JSON.stringify(store.document())).not.toContain('"x"');
    expect(store.log()).toEqual({ days: {}, questions: [] });
  });

  it('keeps a dose and a note written on one screen, in either order', () => {
    open();
    const manifest = MODULES.find((one) => one.id === 'medication')!;
    const view = mountToday({
      store,
      modules: [manifest],
      date: '2026-09-04',
      now: () => new Date(AT),
    });
    const type = (label: string, value: string) => {
      const input = view.element.querySelector(`[aria-label="${label}"]`) as HTMLInputElement;
      input.value = value;
      input.dispatchEvent(new Event('input', { bubbles: true }));
    };
    type('What you take', 'Elvanse');
    type('Went better than it usually does', 'Got out');
    type('Dose', '50');
    type('Went better than it usually does', 'Got out on time');
    expect(store.document().domains.medication?.days).toEqual({
      '2026-09-04': expect.objectContaining({
        createdAt: AT,
        med: 'Elvanse',
        dose: '50',
        win: 'Got out on time',
      }),
    });
    expect(store.document().kernel.days).toEqual({});
  });

  it('writes no medication name anywhere under a child', () => {
    open((doc) => {
      doc.family.children['c_1'] = { nickname: 'Sam', ageBand: '6-11', createdAt: AT, modules: {} };
    });
    store.useSpace('family');
    store.useProfile('c_1');
    for (const manifest of MODULES.filter((one) => one.audience !== 'adult')) {
      store.set(manifest.id, manifest.fixtures!.thirtyDays);
      expect(store.get(manifest.id)).toBeDefined();
    }
    const keys: string[] = [];
    JSON.stringify(store.document().family, (key, value: unknown) => {
      keys.push(key);
      return value;
    });
    expect(keys).toContain('observations');
    expect(keys).toContain('chart');
    for (const id of RESERVED_FIELD_IDS) expect(keys).not.toContain(id);
  });
});

describe('the clinician’s report reads the log and nothing else', () => {
  const now = new Date('2026-09-10T12:00:00');
  const doc = createDocument();
  doc.domains.medication = {
    days: Object.fromEntries(
      ['2026-09-03', '2026-09-04', '2026-09-05'].map((date) => [
        date,
        { med: 'Elvanse', dose: '50' },
      ]),
    ),
  };
  doc.domains.sleep = { days: { '2026-09-01': { bed: '01:11', wake: '09:09', hours: '8' } } };
  doc.domains.preparation = { days: { '2026-08-20': { entries: [{ id: 'p', what: 'Lost it' }] } } };

  it('prints no night from the sleep log, and is not widened by one', () => {
    const report = buildReport({ document: doc, modules: MODULES, choice: 'all', now });
    expect(report.context.range.from).toBe('2026-09-03');
    expect(report.context.coverage).toMatchObject({ logged: 3, ofDays: 3 });
    expect(report.text).not.toMatch(/1:11|9:09|nights recorded/);
  });

  it('keeps the log’s questions and dates off a child’s sheet', () => {
    const own = structuredClone(doc);
    own.space = 'family';
    own.domains.medication!.questions = [{ id: 'q', text: 'About my dose', added: '2026-09-01' }];
    own.family.children['c_1'] = {
      nickname: 'Sam',
      ageBand: '6-11',
      createdAt: AT,
      modules: {},
      observations: {
        days: { '2026-09-08': { entries: [{ id: 'o', where: 'home', what: 'Shoes' }] } },
      },
    };
    const report = buildReport({
      document: own,
      profileId: 'c_1',
      modules: MODULES,
      report: 'observations',
      choice: 'all',
      now,
    });
    expect(report.context.range.dates).toEqual(['2026-09-08']);
    expect(report.text).not.toContain('About my dose');
  });
});
