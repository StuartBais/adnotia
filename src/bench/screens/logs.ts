// The tools, in a file of their own that is asked for as soon as the app has opened
// (logs-load.ts), and Learn's pages with them. The app opens without waiting for it.

import * as rules from '../../app/kit';
import {
  isFamilyPage,
  isKeepPage,
  isKitPage,
  isLearnPage,
  isMedicationPage,
  isSleepPage,
  type BookPage,
  type FamilyPage,
  type KitPage,
} from '../../app/state';
import { LOG } from '../../app/log-words';
import { TOOLS } from '../../app/strings';
import { deleteTasks, tasksHome } from '../../app/tasks-tool';
import { holds } from '../../app/tools';
import { PREP } from '../../app/tool-words';
import type { IsoDate } from '../../kernel/dates';
import type { Built } from '../frame';
import { h } from '../ui';
import { aboutScreen } from './about';
import { dayKit, type LogDeps } from './daykit';
import type { FamilyBook, FamilySheet } from './family';
import { loadFamily, loadedFamily } from './family-load';
import { aboutTasks, keptScreen } from './first';
import { keepBook, type KeepSheet } from './keep';
import { learnBook } from './learn';
import { medicationBook, type MedicationSheet } from './medication';
import { loadReport, loadedReport } from './report-load';
import { routinesBook, type RoutinePage } from './routines';
import { sleepBook, type SleepSheet } from './sleep';
import { pageName } from './places';
import type { ShellProps } from './sheets';
import { toolkit } from './toolkit';
import { NOT_LOADED } from '../words';

/** What the other tools' "⋯" raises. */
type KitSheet = 'logToolMore' | 'logToolDelete';

/** The sheets these tools raise. Each begins "log", which is how they are told apart. */
export type LogSheetKind = MedicationSheet | SleepSheet | KitSheet | KeepSheet | FamilySheet;

const isSleepSheet = (kind: LogSheetKind): kind is SleepSheet => kind.startsWith('logSleep');
const isKeepSheet = (kind: LogSheetKind): kind is KeepSheet => kind.startsWith('logKeep');
const isFamilySheet = (kind: LogSheetKind): kind is FamilySheet => kind.startsWith('logFamily');
const isKitSheet = (kind: LogSheetKind): kind is KitSheet => kind.startsWith('logTool');

export interface LogBooks {
  pageKey: (page: BookPage) => unknown;
  page: (page: BookPage) => Built;
  aboutTasks: typeof aboutTasks;
  keptScreen: typeof keptScreen;
  sheet: (kind: LogSheetKind, date: IsoDate, props: Omit<ShellProps, 'title' | 'onClose'>) => Built;
  /** Takes what is typed into the store now. */
  flush: () => void;
  /** Said as a sheet closes and as the app is left: a secret typed in one goes. */
  closed: () => void;
  /** Said at each draw: the page the person is on, when it is one of these. */
  onPage: (page: BookPage | undefined) => void;
}

const isRoutinePage = (page: KitPage): page is RoutinePage =>
  page.kind === 'routines' || page.kind === 'routine' || page.kind === 'newRoutine';

export function logBooks(deps: LogDeps): LogBooks {
  const kit = dayKit(deps);
  const sleep = sleepBook(deps, kit);
  const medication = medicationBook(deps, kit);
  const tools = toolkit(deps, kit);
  const routines = routinesBook(deps, kit, tools);
  const learn = learnBook(deps, kit);
  const keep = keepBook(deps, kit);

  // ------------------------------------------------------------ the sheet to print

  let failed = false;
  let sheet: ReturnType<NonNullable<ReturnType<typeof loadedReport>>['prepSheet']> | undefined;
  const prep = () => (sheet ??= loadedReport()?.prepSheet(deps, kit));

  function bringReport(): void {
    if (loadedReport()) return;
    const came = (lost: boolean) => () => {
      failed = lost;
      deps.refresh();
    };
    void loadReport().then(came(false), came(true));
  }

  const waiting = (): Built =>
    kit.pageOf(
      'log-sheet',
      kit.header(deps.from()),
      kit.titleOf(PREP.sheet),
      ...(failed ? [h('p', { class: 't-meta soft', text: NOT_LOADED })] : []),
    );

  // ------------------------------------------------------------ Family

  let family: FamilyBook | undefined;
  let familyLost = false;
  const children = () => (family ??= loadedFamily()?.familyBook(deps));

  function bringFamily(): void {
    if (loadedFamily()) return;
    const came = (lost: boolean) => () => {
      familyLost = lost;
      deps.refresh();
    };
    void loadFamily().then(came(false), came(true));
  }

  /** Its own name over nothing yet, which is the page's own title once it is here. */
  const familyWaiting = (page: FamilyPage): Built =>
    kit.pageOf(
      'family',
      kit.header(deps.from()),
      kit.titleOf(pageName(page, deps.read().children) ?? TOOLS.names.family),
      ...(familyLost ? [h('p', { class: 't-meta soft', text: NOT_LOADED })] : []),
    );

  function kitPage(page: KitPage): Built {
    if (isRoutinePage(page)) return routines.page(page);
    if (page.kind === 'prepSheet') return prep()?.page() ?? waiting();
    return tools.page(page);
  }

  function kitKey(page: KitPage): unknown {
    if (isRoutinePage(page)) return routines.pageKey(page);
    if (page.kind === 'prepSheet') {
      return [prep() !== undefined, failed, kit.today(), deps.read().preparation];
    }
    return tools.pageKey(page);
  }

  // ------------------------------------------------------------ "⋯"

  /** The page the person is on, which is whose "⋯" was tapped. */
  let on: BookPage | undefined;

  function kitSheet(kind: KitSheet, given: Omit<ShellProps, 'title' | 'onClose'>): Built {
    // Tasks' own pages are not one of these, so where none of them is open it is Tasks'.
    const id = (on?.kind ?? 'tasks') as rules.KitTool | 'tasks';
    const props = (title: string): ShellProps => ({ ...given, title, onClose: deps.onCloseSheet });
    return kind === 'logToolMore'
      ? kit.moreSheet(
          props(TOOLS.names[id]),
          () =>
            kit.change((state) =>
              id === 'tasks'
                ? tasksHome(state, deps.now())
                : rules.homeSwitch(state, id, deps.now()),
            ),
          'logToolDelete',
          rules.homeWords(deps.read(), id),
          holds(deps.read(), id),
        )
      : kit.deleteSheet(props(LOG.deleteData), TOOLS.names[id], (state) =>
          id === 'tasks' ? deleteTasks(state) : rules.deleteAll(state, id),
        );
  }

  return {
    aboutTasks,
    keptScreen,
    pageKey(page) {
      if (isLearnPage(page) || page.kind === 'about') return null;
      if (isKitPage(page)) return kitKey(page);
      if (isKeepPage(page)) return keep.pageKey(page);
      if (isFamilyPage(page)) {
        // Some pages' own key is nothing at all, which is not the key of a page still waiting.
        const book = children();
        return book ? ['here', book.pageKey(page)] : ['waiting', familyLost];
      }
      return isSleepPage(page) ? sleep.pageKey(page) : medication.pageKey(page);
    },
    page(page) {
      if (page.kind === 'about') return aboutScreen(deps);
      if (isLearnPage(page)) return learn.page(page);
      if (isKitPage(page)) return kitPage(page);
      if (isKeepPage(page)) return keep.page(page);
      if (isFamilyPage(page)) return children()?.page(page) ?? familyWaiting(page);
      return isSleepPage(page) ? sleep.page(page) : medication.page(page);
    },
    sheet(kind, date, props) {
      if (isKitSheet(kind)) return kitSheet(kind, props);
      if (isKeepSheet(kind)) return keep.sheet(kind, date, props);
      if (isFamilySheet(kind)) return children()!.sheet(kind, props);
      return isSleepSheet(kind) ? sleep.sheet(kind, props) : medication.sheet(kind, date, props);
    },
    flush() {
      kit.flush();
      family?.flush();
    },
    closed: keep.closed,
    onPage(page) {
      const arrived = page?.kind !== on?.kind;
      on = page;
      const own = page && isKitPage(page) ? page : undefined;
      if (arrived && own?.kind === 'prepSheet') bringReport();
      if (arrived && page && isFamilyPage(page)) bringFamily();
      children()?.onPage(page && isFamilyPage(page) ? page : undefined);
      medication.onPage(page && isMedicationPage(page) ? page : undefined);
      keep.onPage(page && isKeepPage(page) ? page : undefined);
      prep()?.onPaper(own?.kind === 'prepSheet');
      tools.onPage();
      routines.onPage(own && isRoutinePage(own) ? own : undefined);
    },
  };
}
