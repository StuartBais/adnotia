// Settings, under Me (PROTOTYPE-PLAN.md section 4, "Four switches"): the
// owner's choices for this round, three since the wording of a session the
// app closed stopped being one (answers 16 and 48). SPEC 12 names a Settings
// page (lock, backup, rewards, reminders, text and display) but does not draw it; these
// are only the switches the prototype needs to be judged by, each a switch of
// two equal parts (SPEC 9.6). Each takes effect at once.
//
// The page is one list, each row a setting with its own switch, as Me above
// it is a list of rows. SPEC 12 names what Settings holds and draws no page
// for it; a list is what SPEC 3 counts once however many rows it has, which
// keeps the page within five choices with the capsule and capture beside it.

import { SETTINGS } from '../../app/strings';
import { T } from '../../app/strings';
import { TITLE, backPill, meButton, type Built } from '../frame';
import { h, segmented, type SegmentOption } from '../ui';
import type { AppSettings } from '../../app/state';

/** What the page shows: the bench's own settings, and the real doneList. */
export interface SettingsView extends AppSettings {
  doneList: boolean;
}

export interface SettingsActions {
  onBack: () => void;
  onMe: () => void;
  onChange: (change: Partial<SettingsView>) => void;
}

function setting<V extends string>(
  key: string,
  label: string,
  help: string,
  options: readonly SegmentOption<V>[],
  value: V,
  onChoose: (value: V) => void,
): HTMLElement {
  const labelId = `s-${key}`;
  const helpId = `s-${key}-help`;
  return h(
    'li',
    { class: 'setting' },
    h('h2', { class: 't-control', id: labelId, text: label }),
    // Read once, as the switch's description: shown, and kept from being
    // read again on its own as the line before it.
    h('p', { class: 'helper t-meta', id: helpId, 'aria-hidden': 'true', text: help }),
    segmented({
      id: `s-${key}`,
      labelledBy: labelId,
      describedBy: helpId,
      options,
      value,
      onChoose,
    }),
  );
}

export function settingsScreen(view: SettingsView, actions: SettingsActions): Built {
  return {
    nodes: [
      h(
        'header',
        { class: 'hdr' },
        backPill(T.me, actions.onBack, T.back),
        h('span', { class: 'grow' }),
        meButton(actions.onMe, 'b-me', true),
      ),
      h(
        'div',
        { class: 'body', 'data-scroll-key': 'settings' },
        h('h1', { class: 'page-title t-idle', ...TITLE, text: T.settings }),
        h(
          'ul',
          { class: 'settings', 'data-list': true },
          setting(
            'places',
            SETTINGS.places,
            SETTINGS.placesHelp,
            [
              { value: 'charcoal', text: SETTINGS.charcoal },
              { value: 'white', text: SETTINGS.white },
            ],
            view.places,
            (places) => actions.onChange({ places }),
          ),
          setting(
            'done',
            SETTINGS.doneList,
            SETTINGS.doneListHelp,
            [
              { value: 'off', text: SETTINGS.off },
              { value: 'on', text: SETTINGS.on },
            ],
            view.doneList ? 'on' : 'off',
            (value) => actions.onChange({ doneList: value === 'on' }),
          ),
          setting(
            'motion',
            SETTINGS.motion,
            SETTINGS.motionHelp,
            [
              { value: 'system', text: SETTINGS.asPhone },
              { value: 'reduced', text: SETTINGS.reduced },
            ],
            view.motion,
            (motion) => actions.onChange({ motion }),
          ),
        ),
      ),
    ],
  };
}
