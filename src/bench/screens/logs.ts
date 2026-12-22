// The tools that keep a day, in a file of their own that comes when one is chosen
// or about to be (logs-load.ts). The app opens without them.

import { isSleepPage, type LogPage } from '../../app/state';
import type { IsoDate } from '../../kernel/dates';
import type { Built } from '../frame';
import { dayKit, type LogDeps } from './daykit';
import { medicationBook, type MedicationSheet } from './medication';
import { sleepBook, type SleepSheet } from './sleep';
import type { ShellProps } from './sheets';

/** The sheets these tools raise. Each begins "log", which is how they are told apart. */
export type LogSheetKind = MedicationSheet | SleepSheet;

const isSleepSheet = (kind: LogSheetKind): kind is SleepSheet => kind.startsWith('logSleep');

export interface LogBooks {
  pageKey: (page: LogPage) => unknown;
  page: (page: LogPage) => Built;
  sheet: (kind: LogSheetKind, date: IsoDate, props: Omit<ShellProps, 'title' | 'onClose'>) => Built;
  /** Takes what is typed into the store now. */
  flush: () => void;
  /** Said at each draw: the page the person is on, when it is one of these. */
  onPage: (page: LogPage | undefined) => void;
}

export function logBooks(deps: LogDeps): LogBooks {
  const kit = dayKit(deps);
  const sleep = sleepBook(deps, kit);
  const medication = medicationBook(deps, kit);
  return {
    pageKey: (page) => (isSleepPage(page) ? sleep.pageKey(page) : medication.pageKey(page)),
    page: (page) => (isSleepPage(page) ? sleep.page(page) : medication.page(page)),
    sheet: (kind, date, props) =>
      isSleepSheet(kind) ? sleep.sheet(kind, props) : medication.sheet(kind, date, props),
    flush: kit.flush,
    onPage: (page) => medication.onPage(page && !isSleepPage(page) ? page : undefined),
  };
}
