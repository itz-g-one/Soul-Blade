// ============================================
// PORTAL — Level exit with glow effects
// ============================================

import { spawnParticles } from '../engine/particles.js';

export class Portal {
  constructor(x, groundY) {
    this.x = x;
    this.y = groundY - 70;
    this.w = 40;
    this.h = 70;
    this.active = false;
    this.timer = 0;
  }

  update(time) {
    this.timer = time;
    if (this.active && time % 6 === 0) {
      spawnParticles(
        this.x + this.w / 2 + (Math.random() - 0.5) * 20,
        this.y + Math.random() * this.h,
        '#88ddff', 1, 1.5, 2, 20,
        { gravity: -0.05, upward: 1 }
      );
    }
  }

  draw(ctx, camX, time, W) {
    const sx = this.x - camX;
    if (sx < -60 || sx > W + 60) return;

    if (!this.active) {
      // Inactive portal — dim stone arch
      ctx.fillStyle = '#333340';
      ctx.fillRect(sx, this.y, 6, this.h);
      ctx.fillRect(sx + this.w - 6, this.y, 6, this.h);
      ctx.fillRect(sx, this.y - 4, this.w, 8);
      ctx.fillStyle = '#222230';
      ctx.fillRect(sx + 8, this.y + 6, this.w - 16, this.h - 6);
      return;
    }

    // Active portal
    const pulse = Math.sin(time * 0.04) * 0.15 + 0.85;

    // Outer glow
    ctx.save();
    ctx.globalAlpha = 0.2 * pulse;
    ctx.fillStyle = '#44aaff';
    ctx.shadowBlur = 40;
    ctx.shadowColor = '#44aaff';
    ctx.beginPath();
    ctx.ellipse(sx + this.w / 2, this.y + this.h / 2, 35, 45, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Stone arch
    ctx.fillStyle = '#4a4a6a';
    ctx.fillRect(sx, this.y, 7, this.h);
    ctx.fillRect(sx + this.w - 7, this.y, 7, this.h);
    ctx.fillRect(sx - 2, this.y - 5, this.w + 4, 10);

    // Runes on arch
    ctx.fillStyle = '#88ddff';
    ctx.shadowBlur = 6;
    ctx.shadowColor = '#88ddff';
    for (let i = 0; i < 4; i++) {
      const ry = this.y + 15 + i * 15;
      ctx.fillRect(sx + 1, ry, 4, 4);
      ctx.fillRect(sx + this.w - 5, ry, 4, 4);
    }
    ctx.shadowBlur = 0;

    // Inner swirl
    const innerGrad = ctx.createRadialGradient(
      sx + this.w / 2, this.y + this.h / 2, 3,
      sx + this.w / 2, this.y + this.h / 2, 18
    );
    innerGrad.addColorStop(0, 'rgba(200,240,255,0.8)');
    innerGrad.addColorStop(0.5, 'rgba(68,170,255,0.4)');
    innerGrad.addColorStop(1, 'rgba(30,80,150,0.1)');
    ctx.fillStyle = innerGrad;
    ctx.beginPath();
    ctx.ellipse(sx + this.w / 2, this.y + this.h / 2, 14 * pulse, 28 * pulse, 0, 0, Math.PI * 2);
    ctx.fill();

    // Sparkle ring
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 6; i++) {
      const angle = time * 0.03 + (i * Math.PI * 2) / 6;
      const rx = sx + this.w / 2 + Math.cos(angle) * 16;
      const ry = this.y + this.h / 2 + Math.sin(angle) * 30;
      ctx.globalAlpha = 0.6 + Math.sin(time * 0.06 + i) * 0.3;
      ctx.fillRect(rx - 1, ry - 1, 2, 2);
    }
    ctx.globalAlpha = 1;
  }
}
