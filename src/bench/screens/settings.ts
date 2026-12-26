// Display, under Settings (SPEC 9.6): the switches the prototype needs to be judged by,
// three since the wording of a session the app closed stopped being one (answers 16 and
// 48). They were Settings itself until it became an index (answer 134; ADR-060). Each is a
// switch of two equal parts and takes effect at once.
//
// The page is one list, each row a setting with its own switch, which is what SPEC 3
// counts once however many rows it has.

import { SETTINGS } from '../../app/log-words';
import { h, segmented, type SegmentOption } from '../ui';
import type { AppSettings } from '../../app/state';

/** What the page shows: the bench's own settings, and the real doneList. */
export interface SettingsView extends AppSettings {
  doneList: boolean;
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

export function displayList(
  view: SettingsView,
  onChange: (change: Partial<SettingsView>) => void,
): HTMLElement {
  return h(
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
      (places) => onChange({ places }),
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
      (value) => onChange({ doneList: value === 'on' }),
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
      (motion) => onChange({ motion }),
    ),
  );
}
