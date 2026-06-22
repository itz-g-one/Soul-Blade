// ============================================
// PROJECTILES — Arrows, orbs, bombs, effects
// ============================================

import { spawnParticles } from '../engine/particles.js';
import { playSound } from '../engine/audio.js';
import { shakeCamera } from '../engine/camera.js';

export const projectiles = [];

export function spawnProjectile(x, y, vx, vy, opts) {
  projectiles.push({
    x, y, vx, vy,
    color: opts.color || '#fff',
    dmg: opts.dmg || 10,
    life: opts.life || 60,
    maxLife: opts.life || 60,
    size: opts.size || 6,
    type: opts.type || 'orb',   // 'arrow','orb','slash','bomb','enemy_proj','boss_proj'
    owner: opts.owner || 'player',
    bounce: opts.bounce || 0,
    rain: opts.rain || false,
    trail: [],
  });
}

export function updateProjectiles(player, enemies, boss, platforms, groundY) {
  for (let i = projectiles.length - 1; i >= 0; i--) {
    const p = projectiles[i];
    p.x += p.vx;
    p.y += p.vy;

    // Gravity for arrows/bombs
    if (p.type === 'arrow' || p.type === 'bomb') p.vy += 0.12;
    if (p.type !== 'slash' && p.type !== 'rain') p.vy += 0.02;

    // Trail
    p.trail.push({ x: p.x, y: p.y, a: 0.5 });
    if (p.trail.length > 6) p.trail.shift();
    for (const t of p.trail) t.a -= 0.08;

    p.life--;

    // Bomb bounce
    if (p.type === 'bomb' && p.y + p.size >= groundY && p.bounce > 0) {
      p.vy *= -0.55;
      p.y = groundY - p.size;
      p.bounce--;
      spawnParticles(p.x, p.y, '#888', 3, 2, 2, 10);
    }

    // Bomb explode
    if (p.type === 'bomb' && (p.life <= 0 || (p.y + p.size >= groundY && p.bounce <= 0))) {
      explodeBomb(p, enemies, boss, player);
      projectiles.splice(i, 1);
      continue;
    }

    // Rain arrow: stop at ground
    if (p.rain && p.y + p.size >= groundY) {
      p.vy = 0; p.vx = 0;
      p.life = Math.min(p.life, 8);
    }

    // Out of bounds
    if (p.y > groundY + 50 || p.x < -50 || p.x > 5000) {
      projectiles.splice(i, 1);
      continue;
    }

    // Hit detection — player projectiles hit enemies
    if (p.owner === 'player') {
      let hit = false;
      for (const e of enemies) {
        if (e.dead) continue;
        if (p.x > e.x && p.x < e.x + e.w && p.y > e.y && p.y < e.y + e.h) {
          e.takeDamage(p.dmg, p.color, player);
          if (p.type !== 'slash') hit = true;
          break;
        }
      }
      if (!hit && boss && !boss.dead) {
        if (p.x > boss.x && p.x < boss.x + boss.w && p.y > boss.y && p.y < boss.y + boss.h) {
          boss.takeDamage(p.dmg, p.color, player);
          if (p.type !== 'slash') hit = true;
        }
      }
      if (hit) { projectiles.splice(i, 1); continue; }
    }

    // Hit detection — enemy projectiles hit player
    if (p.owner === 'enemy') {
      if (!player.dead &&
          p.x > player.x && p.x < player.x + player.w &&
          p.y > player.y && p.y < player.y + player.h) {
        player.takeDamage(p.dmg);
        projectiles.splice(i, 1);
        continue;
      }
    }

    if (p.life <= 0) { projectiles.splice(i, 1); }
  }
}

function explodeBomb(p, enemies, boss, player) {
  shakeCamera(12, 10);
  playSound('explosion');
  spawnParticles(p.x, p.y, '#e74c3c', 25, 8, 6, 35);
  spawnParticles(p.x, p.y, '#f39c12', 15, 6, 4, 25);
  spawnParticles(p.x, p.y, '#ffffff', 5, 4, 2, 15);

  const blastR = 90;
  for (const e of enemies) {
    if (!e.dead && Math.hypot(e.x + e.w / 2 - p.x, e.y + e.h / 2 - p.y) < blastR) {
      e.takeDamage(p.dmg, '#e74c3c', player);
    }
  }
  if (boss && !boss.dead && Math.hypot(boss.x + boss.w / 2 - p.x, boss.y + boss.h / 2 - p.y) < blastR) {
    boss.takeDamage(p.dmg, '#e74c3c', player);
  }
}

export function drawProjectiles(ctx, camX, W) {
  for (const p of projectiles) {
    const sx = p.x - camX;
    if (sx < -30 || sx > W + 30) continue;

    // Trail
    for (const t of p.trail) {
      if (t.a <= 0) continue;
      ctx.globalAlpha = t.a * 0.5;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(t.x - camX, t.y, p.size * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.save();
    ctx.fillStyle = p.color;

    if (p.type === 'arrow' || p.type === 'rain') {
      // Arrow shaft
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 2;
      const angle = Math.atan2(p.vy, p.vx);
      ctx.save();
      ctx.translate(sx, p.y);
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.moveTo(-p.size, 0);
      ctx.lineTo(p.size, 0);
      ctx.stroke();
      // Arrowhead
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.moveTo(p.size + 3, 0);
      ctx.lineTo(p.size - 2, -3);
      ctx.lineTo(p.size - 2, 3);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else if (p.type === 'slash') {
      // Slash arc
      ctx.globalAlpha = p.life / p.maxLife;
      ctx.beginPath();
      ctx.arc(sx, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.type === 'bomb') {
      // Bomb
      ctx.fillStyle = '#333';
      ctx.beginPath();
      ctx.arc(sx, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e74c3c';
      ctx.beginPath();
      ctx.arc(sx, p.y, p.size - 2, 0, Math.PI * 2);
      ctx.fill();
      // Fuse
      ctx.strokeStyle = '#ff8800';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(sx, p.y - p.size);
      ctx.lineTo(sx + 3, p.y - p.size - 5);
      ctx.stroke();
    } else {
      // Generic orb
      ctx.beginPath();
      ctx.arc(sx, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      // Core glow
      ctx.fillStyle = '#ffffff';
      ctx.globalAlpha = 0.6;
      ctx.beginPath();
      ctx.arc(sx, p.y, p.size * 0.35, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}

export function clearProjectiles() {
  projectiles.length = 0;
}
