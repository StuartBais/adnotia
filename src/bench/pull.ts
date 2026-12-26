// A sheet under a finger (design/lantern/SPEC.md sections 9.9 and 10): pulled down by its
// top band it goes with the finger, and let go it either goes on down from there, at the
// speed the finger had, or comes back up. What draws the way down is moves.ts, which asks
// where the finger left it and how fast (`letGo`). Under Reduce Motion it still follows the
// finger, and fades from where it was let go.

import { velocityOf } from './drawer';
import { SHEET_RESPONSE, animateNative, springCurve } from './motion';

/** Let go this far down (px), or flicked down this fast (px a second), a sheet closes. */
export const PULL = { distance: 64, speed: 500, least: 16 } as const;

export interface LetGo {
  /** How far below its place the sheet is. */
  y: number;
  /** How fast it was going down, in px a second. */
  speed: number;
}

const left = new WeakMap<Element, LetGo>();

/** Where a finger let go of this sheet as it closed it: at rest, where none did. */
export const letGo = (panel: Element): LetGo => left.get(panel) ?? { y: 0, speed: 0 };

function put(panel: HTMLElement, y: number): void {
  if (y > 0) panel.style.transform = `translateY(${y}px)`;
  else panel.style.removeProperty('transform');
}

/** How far down a sheet still on its way is drawn. Whatever was carrying it lets it go. */
function caught(panel: HTMLElement): number {
  const moving = typeof panel.getAnimations === 'function' ? panel.getAnimations() : [];
  if (moving.length === 0) return 0;
  const y = new DOMMatrixReadOnly(getComputedStyle(panel).transform).m42;
  for (const one of moving) one.cancel();
  return Math.max(0, y);
}

/**
 * Up to its place from `from` px below it: on its spring with motion on, and at once
 * without. After a pull that was not far enough, and when the keyboard lifts it.
 */
export function riseFrom(panel: HTMLElement, from: number): void {
  put(panel, 0);
  if (from <= 0 || !panel.closest('[data-anim]')) return;
  const { easing, duration } = springCurve(SHEET_RESPONSE);
  animateNative(panel, [{ transform: `translateY(${from}px)` }, { transform: 'none' }], {
    duration,
    easing,
  });
}

/** A pull on `bands`, or on the bare sheet. A drag in a field, a switch or a button is theirs. */
export function pullToClose(panel: HTMLElement, bands: HTMLElement[], onClose: () => void): void {
  let pulling = false;
  let finger: number | undefined;
  /** Where the finger is when the sheet is at its place. */
  let rest = 0;
  let samples: { y: number; at: number }[] = [];
  const below = (y: number) => Math.max(0, y - rest);

  panel.addEventListener('pointerdown', (event) => {
    const target = event.target as Element | null;
    if (pulling || target?.closest('button, input, .seg')) return;
    if (!(target === panel || bands.some((band) => band.contains(target)))) return;
    pulling = true;
    finger = event.pointerId;
    const from = caught(panel);
    rest = event.clientY - from;
    put(panel, from);
    samples = [{ y: event.clientY, at: event.timeStamp }];
    try {
      panel.setPointerCapture(finger);
    } catch {
      // A pointer the browser no longer tracks: follow it without capture.
    }
  });
  panel.addEventListener('pointermove', (event) => {
    if (!pulling || event.pointerId !== finger) return;
    samples.push({ y: event.clientY, at: event.timeStamp });
    put(panel, below(event.clientY));
  });
  const end = (event: PointerEvent, cancelled: boolean) => {
    if (!pulling || event.pointerId !== finger) return;
    pulling = false;
    const y = below(cancelled ? samples[samples.length - 1]!.y : event.clientY);
    const speed = velocityOf(samples, event.timeStamp);
    const closes =
      !cancelled &&
      ((y > PULL.distance && speed > -PULL.speed) || (y > PULL.least && speed > PULL.speed));
    if (!closes) return riseFrom(panel, y);
    put(panel, y);
    left.set(panel, { y, speed: Math.max(0, speed) });
    onClose();
    // What closes a sheet leaves it on its way out. One that had to stay comes back.
    if (panel.isConnected && !panel.closest('[data-leaving]')) {
      left.delete(panel);
      riseFrom(panel, y);
    }
  };
  panel.addEventListener('pointerup', (event) => end(event, false));
  panel.addEventListener('pointercancel', (event) => end(event, true));
}
