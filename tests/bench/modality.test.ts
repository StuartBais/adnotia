import { afterEach, describe, expect, it } from 'vitest';
import { watchModality } from '../../src/bench/modality';
import {
  button,
  keyDown,
  keyPress,
  mount,
  outlastSheet,
  press,
  tap,
  tapOn,
  type,
  unmount,
  type Mounted,
} from './mount';

// Keys or touch (src/bench/modality.ts). Focus the app lands after a sheet is
// drawn with its ring for a person on the keys, always, and with none after a
// tap (design/lantern/SPEC.md section 5.5 draws none after Save).

const TUE_1005 = '2026-11-24T10:05:00';
const ASK = 'Ask Ana about Friday';

afterEach(unmount);

const id = (m: Mounted, key: string) => m.container.querySelector<HTMLElement>(`#${key}`);
/** Focus is where the app put it with no ring. */
const quiet = () => (document.activeElement as HTMLElement).dataset['quiet'] !== undefined;

describe('telling keys from touch', () => {
  const key = (on: Element, name: string) =>
    on.dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true }));
  const watched = () => {
    const modality = watchModality(document);
    const field = document.createElement('input');
    const knob = document.createElement('button');
    document.body.append(field, knob);
    return {
      modality,
      field,
      knob,
      done() {
        modality.destroy();
        field.remove();
        knob.remove();
      },
    };
  };

  it('starts on touch, goes to keys on a key and back on a pointer', () => {
    const w = watched();
    expect(w.modality.keys()).toBe(false);
    key(w.knob, 'Tab');
    expect(w.modality.keys()).toBe(true);
    w.knob.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    expect(w.modality.keys()).toBe(false);
    key(w.knob, 'Enter');
    expect(w.modality.keys()).toBe(true);
    w.done();
  });

  it('hears a key before a handler that stops it', () => {
    const w = watched();
    w.knob.addEventListener('keydown', (event) => event.stopPropagation());
    key(w.knob, ' ');
    expect(w.modality.keys()).toBe(true);
    w.done();
  });

  it('takes no modifier alone, and no click alone, as a key', () => {
    const w = watched();
    key(w.knob, 'Shift');
    key(w.knob, 'Meta');
    w.knob.click();
    expect(w.modality.keys()).toBe(false);
    w.done();
  });

  it('takes typing as neither: a phone’s keyboard sends keys too, its return among them', () => {
    const w = watched();
    for (const name of ['a', 'Backspace', 'ArrowLeft', 'Enter']) key(w.field, name);
    expect(w.modality.keys()).toBe(false);
    // What no on-screen keyboard has.
    key(w.field, 'Escape');
    expect(w.modality.keys()).toBe(true);
    w.knob.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    key(w.field, 'Tab');
    expect(w.modality.keys()).toBe(true);
    // Typing after coming by keys leaves the person on them.
    key(w.field, 'a');
    expect(w.modality.keys()).toBe(true);
    w.done();
  });

  it('stops listening when it is done with', () => {
    const w = watched();
    w.modality.destroy();
    key(w.knob, 'Tab');
    expect(w.modality.keys()).toBe(false);
    w.done();
  });
});

describe('the ring after a sheet, by keys and by touch', () => {
  it('shows after capture is saved from the keys: by Return in the field, and by Return on Save', async () => {
    const m = await mount(TUE_1005);
    keyPress(m.container, 'Write it down');
    expect(document.activeElement).toBe(id(m, 'c-field'));
    type(m, ASK);
    keyDown('Enter');
    expect(m.container.dataset['sheet']).toBeUndefined();
    expect(document.activeElement).toBe(id(m, 'b-lit'));
    expect(quiet()).toBe(false);
    unmount();

    const again = await mount(TUE_1005);
    keyPress(again.container, 'Write it down');
    type(again, ASK);
    keyPress(again.container, 'Save');
    expect(document.activeElement).toBe(id(again, 'b-lit'));
    expect(quiet()).toBe(false);
  });

  it('shows after capture is closed from the keys, on Today, in Focus and on a place', async () => {
    const m = await mount(TUE_1005);
    keyPress(m.container, 'Write it down');
    keyPress(m.container, 'Close');
    expect(document.activeElement).toBe(id(m, 'b-lit'));
    expect(quiet()).toBe(false);

    keyPress(m.container, /^Now/);
    keyPress(m.container, 'Write it down');
    type(m, ASK);
    keyPress(m.container, 'Save');
    expect(document.activeElement).toBe(id(m, 'f-step'));
    expect(quiet()).toBe(false);
    unmount();

    const place = await mount(TUE_1005);
    keyPress(place.container, 'All tasks');
    keyPress(place.container, 'Write it down');
    keyPress(place.container, 'Close');
    expect(document.activeElement).toBe(id(place, 'b-capture'));
    expect(quiet()).toBe(false);
  });

  it('shows none after a tap, whether Save or the phone’s return key saved', async () => {
    const m = await mount(TUE_1005);
    tap(m.container, 'Write it down');
    type(m, ASK);
    tap(m.container, 'Save');
    expect(document.activeElement).toBe(id(m, 'b-lit'));
    expect(quiet()).toBe(true);
    unmount();

    const returned = await mount(TUE_1005);
    tap(returned.container, 'Write it down');
    type(returned, ASK);
    keyDown('Enter');
    expect(document.activeElement).toBe(id(returned, 'b-lit'));
    expect(quiet()).toBe(true);
  });

  it('follows the person from keys to touch and back', async () => {
    const m = await mount(TUE_1005);
    keyPress(m.container, 'Write it down');
    // A finger on Close: touch now, whatever opened the sheet.
    tap(m.container, 'Close');
    expect(quiet()).toBe(true);
    outlastSheet();
    tap(m.container, 'Write it down');
    keyPress(m.container, 'Close');
    expect(document.activeElement).toBe(id(m, 'b-lit'));
    expect(quiet()).toBe(false);
  });

  it('shows on a task’s sheet and back on what raised it, from the keys; none by touch', async () => {
    const m = await mount(TUE_1005);
    press(m.container, /^Next/);
    press(m.container, /^10:30, Call the dentist/);
    keyPress(m.container, /^When: /);
    const title = m.container.querySelector<HTMLElement>('[data-sheet-home]');
    expect(document.activeElement).toBe(title);
    expect(quiet()).toBe(false);
    keyPress(m.container, 'Done');
    expect(document.activeElement).toBe(id(m, 'p-when'));
    expect(quiet()).toBe(false);
    outlastSheet();

    tapOn(button(m.container, /^When: /));
    expect(document.activeElement).toBe(m.container.querySelector('[data-sheet-home]'));
    expect(quiet()).toBe(true);
    tap(m.container, 'Done');
    expect(document.activeElement).toBe(id(m, 'p-when'));
    expect(quiet()).toBe(true);
  });
});
