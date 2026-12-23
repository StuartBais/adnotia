// Sleep (design/lantern/app/medication-sleep.md 3.8): its page, a night, its
// records and its evidence. The medication log has a night of its own, and
// neither reads the other (ADR-044). Nothing here says how much sleep is enough.

import { longDate } from '../../app/format';
import * as sleep from '../../app/sleep';
import type { SleepPage } from '../../app/state';
import { homeSwitch, homeWords } from '../../app/kit';
import { LOG, SLEEP } from '../../app/strings';
import { has } from '../../app/tools';
import type { IsoDate } from '../../kernel/dates';
import { TODAY_STRINGS } from '../../kernel/today';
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
  const { answer, typed, timePart, hoursPart } = kit.questions<sleep.Night>(sleep);

  /** A night in lines: what was answered, then the person's own note. */
  function lines(date: IsoDate): (Node | string)[][] {
    const { parts, note } = sleep.nightRow(deps.read(), date);
    return [partNodes(parts), note === '' ? [] : [note]];
  }

  function indexPage(): Built {
    const date = today();
    const [line = [], note = []] = lines(date);
    const said = line.length > 0 ? line : note;
    return pageOf(
      'sleep-index',
      header(deps.from(), 'logSleepMore'),
      titleOf(S.name),
      h('p', { class: 't-meta soft', text: S.summary }),
      ...(has(deps.read(), 'sleep') ? [] : tierLines(library.tier, LOG.tierProposed)),
      h('h2', { class: 't-label soft sofar', text: LOG.soFarToday }),
      h(
        'ul',
        { class: 'llist', 'data-list': true },
        row('m-sleepDay', longDate(date), said.length > 0 ? said : LOG.nothingYet, () =>
          deps.onPush({ kind: 'sleepDay', date: today() }),
        ),
        row('m-sleepRecords', LOG.records, undefined, () => deps.onPush({ kind: 'sleepRecords' })),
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

  function nightPage(date: IsoDate): Built {
    const time = (id: 'bed' | 'wake') =>
      timePart(
        date,
        id,
        S[id],
        (night) => night[id],
        (_night, at) => ({ [id]: at }),
      );
    // Which questions stand outside the row is as the page opened, and does not
    // move while it is in use.
    const folded = sleep.behind(sleep.dayOf(deps.read(), date));
    const more = { quality: qualityPart(date), note: notePart(date) };
    const out = (['quality', 'note'] as const).filter((id) => !folded.includes(id));
    const daily = [
      time('bed'),
      time('wake'),
      hoursPart(date, S.hours, S.hoursHint),
      ...out.map((id) => more[id]),
    ];
    const behind = folded.map((id) => more[id]);

    let drawn: unknown = null;
    const show = (): void => {
      const state = deps.read();
      drawn = state.sleep;
      const night = sleep.dayOf(state, date);
      for (const part of [...daily, ...behind]) part.show(night);
    };
    const built = pageOf(
      'sleep-day',
      header(S.name),
      titleOf(dated(date, today())),
      h('p', { class: 't-meta soft', text: SLEEP.lastNight }),
      h('div', { class: 'questions', 'data-list': 'questions' }, ...daily.map((part) => part.el)),
      ...kit.foldRow(
        TODAY_STRINGS.more(behind.length),
        behind.map((part) => part.el),
        show,
      ),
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
          return [today(), has(state, 'sleep'), sleep.nightRow(state, today())];
        case 'sleepRecords':
          return [today(), sleep.writtenDays(state).map((date) => sleep.nightRow(state, date))];
        default:
          return null;
      }
    },
    page(page) {
      switch (page.kind) {
        case 'sleep':
          return indexPage();
        case 'sleepDay':
          return nightPage(page.date);
        case 'sleepRecords':
          return kit.recordsPage({
            key: 'sleep-records',
            back: S.name,
            dates: sleep.writtenDays(deps.read()),
            lines,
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
          )
        : kit.deleteSheet(props(LOG.deleteData), S.name, sleep.deleteNights);
    },
  };
}
