// ============================================
// COLLISION — AABB detection & tile resolution
// ============================================

/**
 * Check if two rectangles overlap.
 */
export function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x &&
         a.y < b.y + b.h && a.y + a.h > b.y;
}

/**
 * Distance between two entity centers.
 */
export function distBetween(a, b) {
  const dx = (a.x + a.w / 2) - (b.x + b.w / 2);
  const dy = (a.y + a.h / 2) - (b.y + b.h / 2);
  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Resolve entity vs platform list collision.
 * Mutates entity position and velocity.
 * Returns true if entity is grounded.
 */
export function resolvePlatformCollision(entity, platforms, groundY) {
  let grounded = false;

  // Check platforms (one-way: only from top)
  for (const p of platforms) {
    if (
      entity.x + entity.w > p.x &&
      entity.x < p.x + p.w &&
      entity.y + entity.h > p.y &&
      entity.y + entity.h < p.y + p.h + 18 &&
      entity.vy >= 0
    ) {
      entity.y = p.y - entity.h;
      entity.vy = 0;
      grounded = true;
    }
  }

  // Ground
  if (entity.y + entity.h >= groundY) {
    entity.y = groundY - entity.h;
    entity.vy = 0;
    grounded = true;
  }

  return grounded;
}

/**
 * Check if a point is within a rect.
 */
export function pointInRect(px, py, rect) {
  return px >= rect.x && px <= rect.x + rect.w &&
         py >= rect.y && py <= rect.y + rect.h;
}
