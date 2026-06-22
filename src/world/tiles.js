// ============================================
// TILES — Platform & ground rendering
// ============================================

import { ZONE_THEMES, GROUND_Y } from './levels.js';

/**
 * Draw all platforms for the current zone.
 */
export function drawPlatforms(ctx, platforms, camX, W, zoneIndex) {
  const theme = ZONE_THEMES[zoneIndex % 3];

  for (let i = 1; i < platforms.length; i++) { // skip ground (index 0)
    const p = platforms[i];
    const sx = p.x - camX;
    if (sx + p.w < -10 || sx > W + 10) continue;

    // Platform body
    const pg = ctx.createLinearGradient(sx, p.y, sx, p.y + p.h);
    pg.addColorStop(0, theme.platformTop);
    pg.addColorStop(1, theme.platformFill);
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.roundRect(sx, p.y, p.w, p.h, 3);
    ctx.fill();

    // Top surface highlight
    ctx.fillStyle = theme.platformTop;
    ctx.fillRect(sx + 2, p.y, p.w - 4, 3);

    // Edge shadows
    ctx.fillStyle = theme.platformEdge;
    ctx.fillRect(sx, p.y + p.h - 2, p.w, 2);

    // Rivets / detail
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    ctx.fillRect(sx + 6, p.y + 5, 3, 3);
    ctx.fillRect(sx + p.w - 9, p.y + 5, 3, 3);

    // Moss / zone-specific detail
    if (zoneIndex % 3 === 0) {
      ctx.fillStyle = 'rgba(74,138,63,0.3)';
      for (let m = 0; m < Math.floor(p.w / 15); m++) {
        ctx.fillRect(sx + 4 + m * 15, p.y - 2, 6, 3);
      }
    } else if (zoneIndex % 3 === 1) {
      // Crystal shards
      ctx.fillStyle = 'rgba(120,80,200,0.2)';
      ctx.beginPath();
      ctx.moveTo(sx + p.w / 2, p.y - 6);
      ctx.lineTo(sx + p.w / 2 - 4, p.y);
      ctx.lineTo(sx + p.w / 2 + 4, p.y);
      ctx.closePath();
      ctx.fill();
    } else {
      // Cracks
      ctx.strokeStyle = 'rgba(255,100,50,0.15)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(sx + 10, p.y + 4);
      ctx.lineTo(sx + 25, p.y + 8);
      ctx.lineTo(sx + 20, p.y + 12);
      ctx.stroke();
    }

    // Bottom shadow
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    ctx.fillRect(sx + 4, p.y + p.h, p.w - 8, 4);
  }
}
