// ============================================
// FLOATING MESSAGES — Canvas-rendered damage numbers
// ============================================

const messages = [];
const MAX_MESSAGES = 40;

/**
 * Show a floating message at screen position.
 * Now rendered on canvas instead of DOM — no layout thrashing.
 */
export function floatMessage(screenX, screenY, text, color = '#fff', fontSize = 14) {
  if (messages.length >= MAX_MESSAGES) {
    // Recycle oldest
    messages.shift();
  }
  messages.push({
    x: screenX,
    y: screenY,
    text,
    color,
    fontSize,
    life: 60, // frames
    maxLife: 60,
    vy: -1.5,
  });
}

/**
 * Update all floating messages. Call once per frame.
 */
export function updateMessages() {
  for (let i = messages.length - 1; i >= 0; i--) {
    const m = messages[i];
    m.y += m.vy;
    m.vy *= 0.97;
    m.life--;
    if (m.life <= 0) {
      messages.splice(i, 1);
    }
  }
}

/**
 * Draw all floating messages on canvas. Call in draw loop.
 */
export function drawMessages(ctx) {
  for (const m of messages) {
    const alpha = Math.min(1, m.life / (m.maxLife * 0.3));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = m.color;
    ctx.font = `bold ${m.fontSize}px monospace`;
    ctx.textAlign = 'center';
    ctx.fillText(m.text, m.x, m.y);
    ctx.restore();
  }
}

/**
 * Clear all floating messages.
 */
export function clearMessages() {
  messages.length = 0;
}
