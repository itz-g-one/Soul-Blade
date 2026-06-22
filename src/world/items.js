// ============================================
// ITEMS — Pickup system (HP, Mana, XP orbs)
// ============================================

import { spawnParticles } from '../engine/particles.js';
import { playSound } from '../engine/audio.js';
import { floatMessage } from '../ui/messages.js';

export class Item {
  constructor(x, y, type) {
    this.x = x;
    this.y = y;
    this.type = type; // 'hp', 'mp', 'xp'
    this.collected = false;
    this.bobPhase = Math.random() * Math.PI * 2;
    this.sparkleTimer = 0;
  }

  get visualY() {
    return this.y + Math.sin(this.bobPhase) * 5 - 12;
  }

  update(time) {
    this.bobPhase += 0.04;
    this.sparkleTimer++;
  }

  draw(ctx, camX, time, W) {
    const sx = this.x - camX;
    if (sx < -30 || sx > W + 30) return;
    const sy = this.visualY;

    // Glow aura
    const colors = { hp: '#e74c3c', mp: '#3498db', xp: '#f1c40f' };
    const col = colors[this.type] || '#fff';

    ctx.save();
    ctx.globalAlpha = 0.25 + Math.sin(time * 0.06) * 0.1;
    ctx.fillStyle = col;
    ctx.shadowBlur = 15;
    ctx.shadowColor = col;
    ctx.beginPath();
    ctx.arc(sx, sy, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.shadowBlur = 8;
    ctx.shadowColor = col;

    if (this.type === 'hp') {
      // Heart
      ctx.fillStyle = '#ff4466';
      ctx.beginPath();
      ctx.arc(sx - 3.5, sy - 2, 4.5, 0, Math.PI * 2);
      ctx.arc(sx + 3.5, sy - 2, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(sx - 8, sy);
      ctx.lineTo(sx, sy + 9);
      ctx.lineTo(sx + 8, sy);
      ctx.closePath();
      ctx.fill();
      // Highlight
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.beginPath();
      ctx.arc(sx - 3, sy - 4, 2, 0, Math.PI * 2);
      ctx.fill();
    } else if (this.type === 'mp') {
      // Mana diamond
      ctx.fillStyle = '#5dade2';
      ctx.beginPath();
      ctx.moveTo(sx, sy - 9);
      ctx.lineTo(sx - 6, sy);
      ctx.lineTo(sx, sy + 9);
      ctx.lineTo(sx + 6, sy);
      ctx.closePath();
      ctx.fill();
      // Inner glow
      ctx.fillStyle = '#aaddff';
      ctx.beginPath();
      ctx.moveTo(sx, sy - 5);
      ctx.lineTo(sx - 3, sy);
      ctx.lineTo(sx, sy + 5);
      ctx.lineTo(sx + 3, sy);
      ctx.closePath();
      ctx.fill();
    } else {
      // XP star
      ctx.fillStyle = '#f1c40f';
      drawStar(ctx, sx, sy, 5, 8, 4);
      ctx.fill();
      ctx.fillStyle = '#fff8dc';
      drawStar(ctx, sx, sy, 5, 4, 2);
      ctx.fill();
    }

    // Sparkle
    if (this.sparkleTimer % 20 < 5) {
      ctx.fillStyle = '#ffffff';
      ctx.globalAlpha = 0.7;
      const angle = (time * 0.08) % (Math.PI * 2);
      const spx = sx + Math.cos(angle) * 10;
      const spy = sy + Math.sin(angle) * 10;
      ctx.fillRect(spx - 1, spy - 1, 2, 2);
    }

    ctx.restore();
  }

  collect(player, camX) {
    if (this.collected) return;
    this.collected = true;
    playSound('pickup');

    switch (this.type) {
      case 'hp':
        player.hp = Math.min(player.maxHp, player.hp + 25);
        spawnParticles(this.x, this.y, '#2ecc71', 10, 3, 3, 20);
        floatMessage(this.x - camX, this.y - 25, '+25 HP', '#2ecc71', 14);
        break;
      case 'mp':
        player.mp = Math.min(player.maxMp, player.mp + 30);
        spawnParticles(this.x, this.y, '#3498db', 10, 3, 3, 20);
        floatMessage(this.x - camX, this.y - 25, '+30 MP', '#3498db', 14);
        break;
      case 'xp':
        player.gainXP(20);
        spawnParticles(this.x, this.y, '#f1c40f', 10, 3, 3, 20);
        break;
    }
  }
}

function drawStar(ctx, cx, cy, points, outerR, innerR) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / points - Math.PI / 2;
    const method = i === 0 ? 'moveTo' : 'lineTo';
    ctx[method](cx + Math.cos(angle) * r, cy + Math.sin(angle) * r);
  }
  ctx.closePath();
}
