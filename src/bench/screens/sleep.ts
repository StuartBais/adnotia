// Sleep (design/lantern/app/medication-sleep.md 3.8, ADR-059): last night's
// questions, the nights before it, and its evidence. The medication log has a night of its own, and
// neither reads the other (ADR-044). Nothing here says how much sleep is enough.

import * as sleep from '../../app/sleep';
import type { SleepPage } from '../../app/state';
import { homeSwitch, homeWords } from '../../app/kit';
import { LOG, SLEEP } from '../../app/log-words';
import { holds, used } from '../../app/tools';
import type { IsoDate } from '../../kernel/dates';
import { library } from '../../modules/sleep/library';
import { NIGHT_QUALITY, strings as S } from '../../modules/sleep/strings';
import { chipsMany, followUps, numberField, valueRow, wordsField } from '../controls';
import type { Built } from '../frame';
import { h } from '../ui';
import { dated, partNodes, tierLines, type DayKit, type LogDeps, type Part } from './daykit';
import type { ShellProps } from './sheets';
import { aboutPage } from './tool-about';

export type SleepSheet = 'logSleepMore' | 'logSleepDelete';

export interface SleepBook {
  pageKey: (page: SleepPage) => unknown;
  page: (page: SleepPage) => Built;
  sheet: (kind: SleepSheet, props: Omit<ShellProps, 'title' | 'onClose'>) => Built;
}

export function sleepBook(deps: LogDeps, kit: DayKit): SleepBook {
  const { today, header, titleOf, pageOf, row, change, watchTyping } = kit;
  const helper = (text: string): HTMLElement => h('p', { class: 't-meta soft', text });
  const { answer, typed, timePart, hoursPart } = kit.questions<sleep.Night>(sleep);

  /** A night in lines: what was answered, then the person's own note. */
  function lines(date: IsoDate): (Node | string)[][] {
    const { parts, note } = sleep.nightRow(deps.read(), date);
    return [partNodes(parts), note === '' ? [] : [note]];
  }

  /** Last night's questions, how sure anybody is until it is used, and the nights before. */
  function lastNightPage(): Built {
    const date = today();
    return nightPage(
      date,
      'sleep-index',
      header(deps.from(), 'logSleepMore'),
      titleOf(S.name),
      helper(SLEEP.thisOne),
      ...(used(deps.read(), 'sleep') ? [] : tierLines(library.tier, LOG.tierProposed)),
      h(
        'ul',
        { class: 'llist after', 'data-list': true },
        row('m-sleepRecords', SLEEP.records, SLEEP.recordsLine, () =>
          deps.onPush({ kind: 'sleepRecords' }),
        ),
        kit.aboutRow('m-sleepAbout', () => deps.onPush({ kind: 'sleepAbout' })),
      ),
    );
  }

  /** How it went, and how long it took to drop off once that is ticked. */
  function qualityPart(date: IsoDate): Part<sleep.Night> {
    const latency = numberField({ id: 'l-latency', class: 'vnum' }, (text) =>
      typed(date, 'latency', () => ({ latency: text })),
    );
    const more = followUps(valueRow('l-latency', S.latency, latency.el));
    const built = chipsMany(
      { id: 'l-quality', label: S.quality, options: NIGHT_QUALITY },
      (value, on) => {
        const held = sleep.dayOf(deps.read(), date).quality ?? [];
        const quality = on ? [...held, value] : held.filter((item) => item !== value);
        answer(date, { quality }, S.quality, {
          also: on && value === 'latency' ? `${S.latency}.` : undefined,
        });
      },
    );
    return {
      el: h('div', { class: 'qgroup' }, built.el, more),
      show(night) {
        built.set(night.quality ?? []);
        more.hidden = !(night.quality ?? []).includes('latency');
        latency.set(night.latency);
      },
    };
  }

  function notePart(date: IsoDate): Part<sleep.Night> {
    const field = wordsField({ id: 'l-note', label: S.note }, (text) =>
      typed(date, 'note', () => ({ note: text })),
    );
    return { el: field.el, show: (night) => field.set(night.note) };
  }

  /** A night's questions, on Sleep's own page and on a night's. */
  function nightPage(
    date: IsoDate,
    key: string,
    head: HTMLElement,
    title: HTMLElement,
    line: HTMLElement,
    ...after: Node[]
  ): Built {
    const time = (id: 'bed' | 'wake') =>
      timePart(
        date,
        id,
        S[id],
        (night) => night[id],
        (_night, at) => ({ [id]: at }),
      );
    const daily = [time('bed'), time('wake'), hoursPart(date, S.hours, S.hoursHint)];
    const how = [qualityPart(date), notePart(date)];

    let drawn: unknown = null;
    const show = (): void => {
      const state = deps.read();
      drawn = state.sleep;
      const night = sleep.dayOf(state, date);
      for (const part of [...daily, ...how]) part.show(night);
    };
    const built = pageOf(
      key,
      head,
      title,
      line,
      h('div', { class: 'questions', 'data-list': 'questions' }, ...daily.map((part) => part.el)),
      h(
        'div',
        { class: 'folds', 'data-list': 'questions' },
        ...kit.fold({
          id: 'how',
          ...SLEEP.how,
          parts: how.map((part) => part.el),
          // As the page opened: it does not move while it is in use.
          open: sleep.saidHow(sleep.dayOf(deps.read(), date)),
          onTurn: show,
        }),
      ),
      ...after,
    );
    watchTyping(built.nodes[1] as HTMLElement, show);
    show();
    return {
      ...built,
      patch() {
        if (deps.read().sleep !== drawn) show();
      },
    };
  }

  return {
    pageKey(page) {
      const state = deps.read();
      switch (page.kind) {
        case 'sleep':
          return today();
        case 'sleepRecords':
          return [today(), sleep.writtenDays(state).map((date) => sleep.nightRow(state, date))];
        default:
          return null;
      }
    },
    page(page) {
      switch (page.kind) {
        case 'sleep':
          return lastNightPage();
        case 'sleepDay':
          return nightPage(
            page.date,
            'sleep-day',
            header(deps.from()),
            titleOf(dated(page.date, today())),
            helper(SLEEP.lastNight),
          );
        case 'sleepRecords':
          return kit.recordsPage({
            key: 'sleep-records',
            back: S.name,
            dates: sleep.writtenDays(deps.read()),
            lines,
            title: SLEEP.records,
            add: SLEEP.addNight,
            empty: SLEEP.noRecordsLine,
            onOpen: (date) => deps.onPush({ kind: 'sleepDay', date }),
          });
        case 'sleepAbout':
          return aboutPage(kit, 'sleep-about', S.name, S.name, library);
      }
    },
    sheet(kind, given) {
      const props = (title: string): ShellProps => ({
        ...given,
        title,
        onClose: deps.onCloseSheet,
      });
      return kind === 'logSleepMore'
        ? kit.moreSheet(
            props(S.name),
            () => change((state) => homeSwitch(state, 'sleep', deps.now())),
            'logSleepDelete',
            homeWords(deps.read(), 'sleep'),
            holds(deps.read(), 'sleep'),
          )
        : kit.deleteSheet(props(LOG.deleteData), S.name, sleep.deleteNights);
    },
  };
}
