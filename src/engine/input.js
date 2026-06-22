// ============================================
// INPUT MANAGER — Keyboard state tracking
// ============================================

export const keys = {};
export const justPressed = {};

let _doubleTapTimers = {};

export function initInput() {
  window.addEventListener('keydown', e => {
    if (!keys[e.code]) justPressed[e.code] = true;
    keys[e.code] = true;
    // Prevent scrolling
    if (['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)) {
      e.preventDefault();
    }
  });

  window.addEventListener('keyup', e => {
    keys[e.code] = false;
  });
}

export function clearJustPressed() {
  for (const k in justPressed) delete justPressed[k];
}

/**
 * Detect double-tap on a key (for dash).
 * Returns true on the second tap within `windowMs`.
 */
export function detectDoubleTap(code, windowMs = 250) {
  if (!justPressed[code]) return false;
  const now = Date.now();
  const prev = _doubleTapTimers[code] || 0;
  _doubleTapTimers[code] = now;
  return (now - prev) < windowMs;
}
