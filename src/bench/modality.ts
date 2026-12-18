// Whether the person is moving by keys or by touch: what decides if focus the
// app moves for them is drawn with its ring (app.ts, focusOn).
//
// A click cannot say. Its `detail` is 0 for Return on a button, and for a
// screen reader's double tap, and for a tap some browsers synthesise. So the
// last thing the person did is watched instead, the way a browser decides
// :focus-visible: a key means keys, a pointer going down means touch.
//
// Typing is not moving. The keys of a phone's own keyboard arrive as keydown
// too, its return key among them, so a key pressed in a field says nothing,
// except Tab and Escape, which no on-screen keyboard has. A person who came
// to the field by keys is still on them when Return saves; one who tapped the
// disc is still on touch.

export interface Modality {
  /** The last thing the person did was a key that moves or acts. */
  keys(): boolean;
  destroy(): void;
}

const MODIFIERS = ['Shift', 'Control', 'Alt', 'Meta', 'AltGraph', 'CapsLock', 'Fn'];
/** Inputs that are pressed, not typed in. */
const PRESSED = ['button', 'submit', 'reset', 'checkbox', 'radio', 'range', 'color', 'file'];

function typedIn(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target instanceof HTMLTextAreaElement || target.isContentEditable) return true;
  return target instanceof HTMLInputElement && !PRESSED.includes(target.type);
}

/** Watches `doc` from the top, so it has heard a key before anything acts on it. */
export function watchModality(doc: Document): Modality {
  let keys = false;
  const onKey = (event: KeyboardEvent) => {
    if (MODIFIERS.includes(event.key)) return;
    if (typedIn(event.target) && event.key !== 'Tab' && event.key !== 'Escape') return;
    keys = true;
  };
  const onPointer = () => {
    keys = false;
  };
  doc.addEventListener('keydown', onKey, true);
  doc.addEventListener('pointerdown', onPointer, true);
  return {
    keys: () => keys,
    destroy() {
      doc.removeEventListener('keydown', onKey, true);
      doc.removeEventListener('pointerdown', onPointer, true);
    },
  };
}
