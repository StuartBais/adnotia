// Settings and the pages under it (design/lantern/app/first-run-lock-backup.md sections
// 6 to 9 and 11; ADR-060): the passcode, when it locks, backups, display, and what is
// kept here. What does the work is `deps.safe`, from boot.ts.
//
// A passcode or a passphrase is never a draft. It is in its field and nowhere else, and
// the field is emptied when its sheet closes or the app is left.

import { deleteAll } from '../../app/kit';
import { dayMonth } from '../../app/format';
import { BACK, DATA, FIRST, INDEX, LOCKS, NOT_DONE, PASS, fileName } from '../../app/keep-words';
import { holds } from '../../app/tools';
import { LOCK_RULES, type BackupFile, type LockRule, type Restored } from '../../app/safe';
import { deleteNights } from '../../app/sleep';
import { OPEN_TOOLS, type KeepPage, type OpenTool } from '../../app/state';
import { LOG } from '../../app/log-words';
import { KEEP, T, TOOLS } from '../../app/strings';
import { toIsoDate, type IsoDate } from '../../kernel/dates';
import { optionRows } from '../controls';
import { TITLE, type Built } from '../frame';
import { h } from '../ui';
import type { DayKit, LogDeps } from './daykit';
import { pageHeader } from './places';
import { displayList } from './settings';
import { shell, type ShellProps } from './sheets';
import './keep.css';

export type KeepSheet =
  | 'logKeepSet'
  | 'logKeepChange'
  | 'logKeepRemove'
  | 'logKeepSave'
  | 'logKeepRestore'
  | 'logKeepDelete'
  | 'logKeepAll';

/** The tools whose data goes from Your data. The others' goes where it is kept (answer 144). */
type Listed = Exclude<OpenTool, 'tasks' | 'routines' | 'family'>;
const ELSEWHERE: readonly OpenTool[] = ['tasks', 'routines', 'family'];
const LISTED = OPEN_TOOLS.filter((id): id is Listed => !ELSEWHERE.includes(id));

export function keepBook(deps: LogDeps, kit: DayKit) {
  const { safe } = deps;
  const { row, titleOf } = kit;
  const meta = (text: string): HTMLElement => h('p', { class: 't-meta soft', text });
  const reading = (text: string): HTMLElement => h('p', { class: 'reading', text });
  const pill = (look: string, id: string, text: string, onclick: () => void): HTMLElement =>
    h('button', { class: `pill ${look}`, type: 'button', id, text, onclick });

  function pageOf(key: string, title: string, ...body: (Node | null)[]): Built {
    const from = deps.from();
    // A passcode is asked for from a child's page too, and that is not under Me.
    const underMe = deps.pages().some((page) => page.kind === 'me');
    return {
      nodes: [
        pageHeader(from, deps, from === T.me ? T.back : from, underMe),
        h(
          'div',
          { class: `body page log keep keep-${key}`, 'data-scroll-key': key },
          titleOf(title),
          ...body,
        ),
      ],
    };
  }

  /** What was just done, said on the page it was done from until that page is left. */
  let said: { page: KeepPage['kind']; text: string } | undefined;
  function say(page: KeepPage['kind'], text: string): void {
    said = { page, text };
    deps.announce(text);
    deps.refresh();
  }
  const saidOn = (page: KeepPage['kind']): HTMLElement | null =>
    said?.page === page ? h('p', { class: 't-row keepsaid', text: said.text }) : null;

  // ------------------------------------------------------------ Settings

  function lastWords(): string | undefined {
    const last = safe.lastBackup();
    if (last === undefined) return undefined;
    const today = toIsoDate(deps.now());
    const day = dayMonth(last, today);
    return last === today ? BACK.today(day) : day;
  }

  function indexPage(): Built {
    const last = safe.lastBackup();
    return pageOf(
      'settings',
      T.settings,
      h(
        'ul',
        { class: 'llist', 'data-list': true },
        row('k-passcode', KEEP.passcode, safe.on() ? INDEX.on : INDEX.off, () =>
          deps.onPush({ kind: 'passcode' }),
        ),
        row(
          'k-backups',
          KEEP.backups,
          last === undefined
            ? INDEX.noBackup
            : INDEX.lastBackup(dayMonth(last, toIsoDate(deps.now()))),
          () => deps.onPush({ kind: 'backups' }),
        ),
        row('k-display', KEEP.display, INDEX.displayLine, () => deps.onPush({ kind: 'display' })),
        row('k-data', KEEP.data, INDEX.dataLine, () => deps.onPush({ kind: 'data' })),
      ),
    );
  }

  // ------------------------------------------------------------ Passcode

  const ruleNow = (): LockRule => deps.settings().locks ?? 'away';
  const raise = (kind: KeepSheet, opener: string): void => deps.onSheet(kind, kit.today(), opener);

  function passcodePage(): Built {
    if (safe.on()) {
      return pageOf(
        'passcode',
        KEEP.passcode,
        h('p', { class: 't-row keepsaid', text: PASS.isOn }),
        safe.first() ? meta(FIRST.passcode) : null,
        h(
          'ul',
          { class: 'llist', 'data-list': true },
          row('k-change', PASS.change, undefined, () => raise('logKeepChange', 'k-change')),
          row('k-locks', KEEP.locks, LOCKS.rules[ruleNow()], () => deps.onPush({ kind: 'locks' })),
          row('k-remove', PASS.remove, undefined, () => raise('logKeepRemove', 'k-remove')),
        ),
        saidOn('passcode'),
        h('div', { class: 'acts' }, pill('ash', 'k-lock', PASS.lockNow, lockNow)),
      );
    }
    const why =
      safe.able === 'keepsNothing'
        ? PASS.keepsNothing
        : safe.able === 'cannotEncrypt'
          ? PASS.cannotEncrypt
          : undefined;
    return pageOf(
      'passcode',
      KEEP.passcode,
      saidOn('passcode'),
      ...(why === undefined
        ? [
            reading(PASS.what),
            reading(PASS.noWayBack),
            meta(PASS.strength),
            safe.first() ? meta(FIRST.passcode) : null,
            h(
              'div',
              { class: 'acts' },
              pill('white', 'k-set', PASS.set, () => raise('logKeepSet', 'k-set')),
            ),
          ]
        : [reading(why)]),
      h(
        'ul',
        { class: 'llist' },
        row('k-first', PASS.backupFirst, PASS.backupLine, () => deps.onPush({ kind: 'backups' })),
      ),
    );
  }

  function lockNow(): void {
    void safe.lock().then((locked) => {
      if (!locked) say('passcode', PASS.notLocked);
    });
  }

  function locksPage(): Built {
    const list = optionRows(
      TITLE.id,
      LOCK_RULES.map((rule) => ({ id: `k-${rule}`, text: LOCKS.rules[rule], value: rule })),
      (value) => deps.onSettings({ locks: value as LockRule }),
    );
    const show = (): void => list.set(ruleNow());
    show();
    return {
      ...pageOf('locks', KEEP.locks, list.el, meta(LOCKS.timer), meta(LOCKS.reload)),
      patch: show,
    };
  }

  // ------------------------------------------------------------ Backups

  let chosen: File | undefined;

  /**
   * The phone's own file picker, behind a button. A field for a file cannot be drawn as
   * the rest is, so it is out of sight and the button opens it.
   */
  function picker(button: HTMLElement, onFile: (file: File) => void): HTMLElement {
    const input = h('input', {
      class: 'keepfile',
      type: 'file',
      accept: '.json,application/json',
      tabindex: '-1',
      'aria-hidden': 'true',
      onchange: () => {
        safe.outside(false);
        const file = input.files?.[0];
        input.value = '';
        if (file) onFile(file);
      },
    }) as HTMLInputElement;
    input.addEventListener('cancel', () => safe.outside(false));
    button.addEventListener('click', () => {
      safe.outside(true);
      input.click();
    });
    return input;
  }

  function backupsPage(): Built {
    const restore = pill('ash', 'k-restore', BACK.restore, () => {});
    const input = picker(restore, (file) => {
      chosen = file;
      raise('logKeepRestore', 'k-restore');
    });
    return pageOf(
      'backups',
      KEEP.backups,
      h('h2', { class: 't-label soft', text: BACK.last }),
      h('p', { class: 't-row', text: lastWords() ?? BACK.none }),
      saidOn('backups'),
      h(
        'div',
        { class: 'acts' },
        safe.able === 'cannotEncrypt'
          ? null
          : pill('white', 'k-save', KEEP.save, () => raise('logKeepSave', 'k-save')),
        restore,
        input,
      ),
      safe.able === 'cannotEncrypt' ? meta(BACK.cannotEncrypt) : null,
      reading(BACK.file),
      safe.aboutChild() ? meta(BACK.child) : null,
      reading(BACK.what),
      meta(BACK.safari),
    );
  }

  // ------------------------------------------------------------ Display and Your data

  function displayPage(): Built {
    return pageOf('display', KEEP.display, displayList(deps.settings(), deps.onSettings));
  }

  const listed = (): Listed[] => LISTED.filter((id) => holds(deps.read(), id));

  function dataPage(): Built {
    const tools = listed();
    const rest = DATA.elsewhere(deps.read().bench.medicationOn === true, safe.aboutChild());
    return pageOf(
      'data',
      KEEP.data,
      reading(DATA.what),
      meta(DATA.extensions),
      saidOn('data'),
      ...(tools.length === 0
        ? [meta(`${DATA.none} ${rest}`)]
        : [
            h('h2', { class: 't-label soft sofar', id: 'k-each', text: DATA.each }),
            h(
              'ul',
              { class: 'llist', 'data-list': true, 'aria-labelledby': 'k-each' },
              ...tools.map((id) =>
                row(`k-d-${id}`, TOOLS.names[id], undefined, () =>
                  deps.onSheet('logKeepDelete', id, `k-d-${id}`),
                ),
              ),
            ),
            meta(`${DATA.notListed} ${rest}`),
          ]),
      h('button', {
        class: 'textbtn keepall',
        type: 'button',
        id: 'k-all',
        text: DATA.all,
        onclick: () => raise('logKeepAll', 'k-all'),
      }),
    );
  }

  // ------------------------------------------------------------ the sheets with a secret in them

  interface Secret {
    id: string;
    label: string;
    /** Beside the label: what will do. */
    rule?: string;
    /** A passcode by its digits. A passphrase is words, and shows as typed (answer 141). */
    passcode?: 'current' | 'new';
  }

  /** The fields of the sheet that is open. */
  let fields: HTMLInputElement[] = [];
  /** A backup made and not yet handed over, for the words in the field as they are. */
  let made: BackupFile | undefined;

  /** The app was left, or the sheet closed, while what was typed was being used. */
  let left = false;

  function closed(): void {
    left = true;
    for (const field of fields) if (!field.readOnly) field.value = '';
  }

  function secret(from: Secret, first: boolean): Node[] {
    const id = first ? 'ts-field' : from.id;
    const field = h('input', {
      class: 'c-field',
      id,
      enterkeyhint: 'done',
      'aria-describedby': 'k-said',
      ...(from.passcode === undefined
        ? {
            type: 'text',
            autocomplete: 'off',
            autocorrect: 'off',
            autocapitalize: 'none',
            spellcheck: 'false',
          }
        : {
            type: 'password',
            inputmode: 'numeric',
            autocomplete: `${from.passcode}-password`,
          }),
      oninput: () => {
        made = undefined;
      },
    }) as HTMLInputElement;
    fields.push(field);
    return [
      h(
        'div',
        { class: 'keeplabel' },
        h('label', { class: 'qlabel t-label', for: id, text: from.label }),
        from.rule === undefined ? null : h('span', { class: 't-meta', text: from.rule }),
      ),
      field,
    ];
  }

  /**
   * A sheet that asks for something, does one thing with it, and closes when that is
   * done. `run` gives what to say where it was not, and the sheet stays as it is.
   */
  function askSheet(
    props: ShellProps,
    from: {
      before?: Node[];
      secrets: readonly Secret[];
      /** Under the fields until there is something to say. */
      hint?: string;
      after?: Node[];
      action: string;
      quiet?: boolean;
      working: string;
      run: (values: string[]) => Promise<string | undefined>;
    },
  ): Built {
    fields = [];
    const rows = from.secrets.flatMap((one, index) => secret(one, index === 0));
    const mine = fields;
    const line = h('p', { class: 'ts-line t-meta', id: 'k-said', role: 'status' });
    const tell = (text: string | undefined): void => {
      line.textContent = text ?? from.hint ?? '';
      line.classList.toggle('told', text !== undefined);
      line.hidden = line.textContent === '';
      // On the smallest phones the button is scrolled to, and this is above it.
      if (text !== undefined) line.scrollIntoView?.({ block: 'nearest' });
    };
    tell(undefined);
    const go = h('button', {
      class: `pill p44 ${from.quiet ? 'quiet' : 'present'}`,
      type: 'submit',
      id: 'k-go',
      text: from.action,
    });
    // The keyboard stays up through the tap, so what is said is said beside the field.
    go.addEventListener('mousedown', (event) => event.preventDefault());
    const busy = (on: boolean): void => {
      go.textContent = on ? from.working : from.action;
      if (on) go.setAttribute('aria-disabled', 'true');
      else go.removeAttribute('aria-disabled');
      for (const field of mine) field.readOnly = on;
    };
    const send = async (): Promise<void> => {
      if (go.hasAttribute('aria-disabled')) return;
      const values = mine.map((field) => field.value);
      busy(true);
      left = false;
      const wrong = await from.run(values).catch(() => NOT_DONE);
      busy(false);
      if (left) for (const field of mine) field.value = '';
      // Closed while it was being done, by the person or by its having been done.
      if (line.isConnected && fields === mine) tell(wrong);
    };
    return shell(props, 'take', [
      h(
        'form',
        {
          class: 'ts-scroll',
          novalidate: true,
          onsubmit: (event: Event) => {
            event.preventDefault();
            void send();
          },
        },
        ...(from.before ?? []),
        ...rows,
        line,
        ...(from.after ?? []),
        go,
      ),
    ]);
  }

  /** Closes the sheet, and says what was done on the page under it. */
  function finish(page: KeepPage['kind'], text: string): undefined {
    deps.onCloseSheet('close');
    say(page, text);
    landed();
    return undefined;
  }

  /** What opened the sheet can have gone with what was done, and focus with it. */
  function landed(): void {
    if (document.activeElement === document.body) deps.onTitle();
  }

  const digits = (text: string): boolean => /^\d{6,}$/.test(text);

  const setSheet = (props: ShellProps): Built =>
    askSheet(props, {
      secrets: [
        { id: 'k-one', label: PASS.passcode, rule: PASS.rule, passcode: 'new' },
        { id: 'k-two', label: PASS.again, passcode: 'new' },
      ],
      action: PASS.set,
      working: PASS.setting,
      run: async ([one = '', two = '']) => {
        if (!digits(one)) return PASS.notDigits;
        if (one !== two) return PASS.notSame;
        if ((await safe.set(one)) !== 'done') return PASS.notSet;
        // The page says it is on, so this is only for somebody who cannot see that.
        deps.onCloseSheet('close');
        deps.announce(PASS.wasSet);
        deps.refresh();
        landed();
        // Set so that a phone can be handed over: back to where that is done.
        const [under, page] = deps.pages().slice(-2);
        if (page?.kind === 'passcode' && under?.kind === 'familyChild') deps.onBack();
        return undefined;
      },
    });

  const changeSheet = (props: ShellProps): Built =>
    askSheet(props, {
      secrets: [
        { id: 'k-one', label: PASS.current, passcode: 'current' },
        { id: 'k-two', label: PASS.next, rule: PASS.rule, passcode: 'new' },
        { id: 'k-three', label: PASS.repeat, passcode: 'new' },
      ],
      action: PASS.change,
      working: PASS.changing,
      run: async ([current = '', next = '', repeat = '']) => {
        if (!digits(next) || next !== repeat) return PASS.notTwice;
        const came = await safe.change(current, next);
        if (came === 'done') return finish('passcode', PASS.wasChanged);
        return came === 'wrong' ? PASS.wrong : PASS.notChanged;
      },
    });

  const removeSheet = (props: ShellProps): Built =>
    askSheet(props, {
      before: [h('p', { class: 'ts-line t-meta', text: PASS.removeLine })],
      secrets: [{ id: 'k-one', label: PASS.current, passcode: 'current' }],
      action: PASS.remove,
      quiet: true,
      working: PASS.removing,
      run: async ([current = '']) => {
        const came = await safe.remove(current);
        if (came === 'done') return finish('passcode', PASS.wasRemoved);
        return came === 'wrong' ? PASS.wrong : PASS.notRemoved;
      },
    });

  function saveSheet(props: ShellProps): Built {
    made = undefined;
    return askSheet(props, {
      secrets: [{ id: 'k-one', label: BACK.passphrase }],
      hint: BACK.hint,
      after: [
        h('p', { class: 'ts-line t-meta', text: BACK.called(fileName(toIsoDate(deps.now()))) }),
      ],
      action: BACK.choose,
      working: BACK.preparing,
      run: async ([passphrase = '']) => {
        try {
          if (!made) {
            const came = await safe.backup(passphrase);
            if ('problem' in came) return came.problem;
            made = came;
          }
          const file = made;
          const came = await safe.hand(file);
          if (came === 'waiting') return BACK.ready;
          // Put away without choosing: the date is as it was, and nothing is said.
          if (came === 'cancelled') return undefined;
          return finish('backups', BACK.handed(file.name));
        } catch {
          return BACK.notMade;
        }
      },
    });
  }

  function restoreSheet(props: ShellProps): Built {
    const name = h('span', { text: chosen?.name ?? '' });
    const file = h(
      'button',
      { class: 'pill quiet p44 keepname', type: 'button', id: 'k-file' },
      name,
    );
    file.setAttribute('aria-label', `${BACK.fileLabel}: ${chosen?.name ?? ''}`);
    const input = picker(file, (next) => {
      chosen = next;
      name.textContent = next.name;
      file.setAttribute('aria-label', `${BACK.fileLabel}: ${next.name}`);
    });
    const words: Record<Exclude<Restored['kind'], 'restored'>, string> = {
      wrong: BACK.notOpened,
      notBackup: BACK.notBackup,
      unreadable: BACK.unreadable,
      needsPassphrase: BACK.needs,
      notSaved: BACK.notSaved,
    };
    return askSheet(props, {
      before: [
        h('p', { class: 'qlabel t-label', 'aria-hidden': 'true', text: BACK.fileLabel }),
        file,
        input,
      ],
      secrets: [{ id: 'k-one', label: BACK.theirs }],
      hint: safe.aboutChild() ? `${BACK.adds} ${BACK.addsChild}` : BACK.adds,
      action: BACK.restore,
      working: BACK.reading,
      run: async ([passphrase = '']) => {
        const text = await chosen?.text().catch(() => undefined);
        if (text === undefined) return BACK.notBackup;
        const came = await safe.restore(text, passphrase);
        if (came.kind !== 'restored') return words[came.kind];
        const { entriesAdded, entriesUpdated, profilesAdded } = came.counts;
        chosen = undefined;
        return finish('backups', BACK.restored(entriesAdded, entriesUpdated, profilesAdded));
      },
    });
  }

  function deleteSheet(props: ShellProps, id: Listed): Built {
    return kit.deleteSheet(props, TOOLS.names[id], (state) =>
      id === 'sleep' ? deleteNights(state) : deleteAll(state, id),
    );
  }

  const allSheet = (props: ShellProps): Built =>
    shell(props, 'delete', [
      h('p', { class: 'ts-line t-meta', text: DATA.allLine }),
      safe.first() ? h('p', { class: 'ts-line t-meta', text: FIRST.data }) : null,
      h(
        'div',
        { class: 'keepacts' },
        pill('present pad', 'k-savefirst', DATA.backupFirst, () => {
          deps.onCloseSheet('close');
          deps.onPush({ kind: 'backups' });
        }),
        pill('quiet pad', 'k-all-yes', DATA.all, () => {
          void deps.onDeleteAll().then((gone) => {
            if (gone) deps.announce(DATA.gone);
          });
        }),
      ),
    ]);

  // ------------------------------------------------------------ the book

  return {
    pageKey(page: KeepPage): unknown {
      const line = said?.page === page.kind ? said.text : null;
      switch (page.kind) {
        case 'settings':
          return [safe.on(), safe.lastBackup(), toIsoDate(deps.now())];
        case 'passcode':
          return [safe.on(), ruleNow(), line];
        case 'locks':
          return null;
        case 'backups':
          return [lastWords(), line, safe.aboutChild()];
        case 'display':
          return deps.settings();
        case 'data':
          return [listed(), line];
      }
    },
    page(page: KeepPage): Built {
      switch (page.kind) {
        case 'settings':
          return indexPage();
        case 'passcode':
          return passcodePage();
        case 'locks':
          return locksPage();
        case 'backups':
          return backupsPage();
        case 'display':
          return displayPage();
        case 'data':
          return dataPage();
      }
    },
    sheet(
      kind: KeepSheet,
      about: IsoDate | string,
      given: Omit<ShellProps, 'title' | 'onClose'>,
    ): Built {
      const props = (title: string): ShellProps => ({
        ...given,
        title,
        onClose: deps.onCloseSheet,
      });
      switch (kind) {
        case 'logKeepSet':
          return setSheet(props(PASS.set));
        case 'logKeepChange':
          return changeSheet(props(PASS.change));
        case 'logKeepRemove':
          return removeSheet(props(PASS.remove));
        case 'logKeepSave':
          return saveSheet(props(KEEP.save));
        case 'logKeepRestore':
          return restoreSheet(props(BACK.restore));
        case 'logKeepDelete':
          return deleteSheet(props(LOG.deleteData), about as Listed);
        case 'logKeepAll':
          return allSheet(props(DATA.all));
      }
    },
    closed,
    onPage(page: KeepPage | undefined): void {
      if (page?.kind !== said?.page) said = undefined;
    },
  };
}
