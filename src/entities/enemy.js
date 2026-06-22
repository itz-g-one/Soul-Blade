// ============================================
// ENEMY — 9 types with AI state machines
// ============================================

import { spawnParticles } from '../engine/particles.js';
import { resolvePlatformCollision } from '../engine/collision.js';
import { spawnProjectile } from './projectiles.js';
import { playSound } from '../engine/audio.js';
import { floatMessage } from '../ui/messages.js';
import { addScore } from '../ui/hud.js';
import { drawEnemySprite } from '../rendering/sprites.js';
import { GROUND_Y } from '../world/levels.js';
import { Item } from '../world/items.js';

const CONFIGS = {
  skeleton:   { hp: 45, dmg: 10, speed: 1.5, xp: 15, alertR: 260, atkR: 50, w: 30, h: 38, ranged: false },
  goblin:     { hp: 30, dmg: 8,  speed: 2.2, xp: 12, alertR: 240, atkR: 40, w: 26, h: 32, ranged: false },
  wraith:     { hp: 55, dmg: 14, speed: 1.8, xp: 20, alertR: 280, atkR: 50, w: 30, h: 38, ranged: false },
  knight:     { hp: 80, dmg: 18, speed: 1.2, xp: 30, alertR: 260, atkR: 55, w: 34, h: 42, ranged: false },
  archer:     { hp: 40, dmg: 18, speed: 1.4, xp: 25, alertR: 300, atkR: 260, w: 28, h: 36, ranged: true },
  mage:       { hp: 50, dmg: 22, speed: 1.0, xp: 35, alertR: 320, atkR: 280, w: 30, h: 40, ranged: true },
  demon:      { hp: 90, dmg: 22, speed: 1.7, xp: 40, alertR: 280, atkR: 55, w: 36, h: 44, ranged: false },
  hellknight: { hp:110, dmg: 28, speed: 1.3, xp: 50, alertR: 260, atkR: 55, w: 38, h: 46, ranged: false },
  phoenix:    { hp: 70, dmg: 18, speed: 2.0, xp: 45, alertR: 300, atkR: 50, w: 32, h: 38, ranged: false },
};

export function createEnemy(x, y, type, zoneIndex) {
  const cfg = CONFIGS[type] || CONFIGS.skeleton;
  const scale = 1 + zoneIndex * 0.25;
  return {
    x, y,
    w: cfg.w, h: cfg.h,
    vx: 0, vy: 0,
    type,
    maxHp: Math.floor(cfg.hp * scale),
    hp: Math.floor(cfg.hp * scale),
    dmg: Math.floor(cfg.dmg * scale),
    speed: cfg.speed,
    xpReward: cfg.xp,
    alertRange: cfg.alertR,
    attackRange: cfg.atkR,
    ranged: cfg.ranged,

    facingRight: false,
    grounded: false,
    dead: false,
    deathTimer: 0,
    attackTimer: 0,
    attackCooldown: 0,
    hitFlash: 0,
    active: false,
    patrol: Math.random() * 1000,
    animFrame: 0,
    animTimer: 0,
    _hitThisSwing: false,
  };
}

export function updateEnemy(e, player, platforms, time, items) {
  if (e.dead) {
    e.deathTimer++;
    return e.deathTimer < 40;
  }

  const dx = player.x - e.x;
  const dist = Math.abs(dx);

  // Activate when player is near
  if (dist < 650) e.active = true;
  if (!e.active) return true;

  // Timers
  if (e.hitFlash > 0) e.hitFlash--;
  if (e.attackCooldown > 0) e.attackCooldown--;

  // Animation
  e.animTimer++;
  if (e.animTimer >= 10) { e.animTimer = 0; e.animFrame = (e.animFrame + 1) % 4; }

  const agro = dist < e.alertRange;

  if (agro) {
    e.facingRight = dx > 0;

    if (dist > e.attackRange) {
      // Chase
      e.vx = Math.sign(dx) * e.speed;
    } else {
      e.vx *= 0.7;

      // Attack init — starts when cooldown is ready
      if (e.attackCooldown <= 0 && !player.dead) {
        e.attackCooldown = e.ranged ? 85 : 55;
        e.attackTimer = 15;

        if (e.ranged) {
          const dir = Math.sign(dx);
          spawnProjectile(e.x + e.w / 2, e.y + e.h / 2, dir * 5.5, -0.8, {
            color: e.type === 'archer' ? '#e67e22' : '#3498db',
            dmg: e.dmg, life: 55, size: 5,
            type: 'enemy_proj', owner: 'enemy'
          });
          playSound(e.type === 'mage' ? 'magic' : 'bow');
        }
      }

      // Melee damage — only at swing midpoint, once per attack
      if (!e.ranged && e.attackTimer === 7 && !player.dead) {
        if (dist < e.attackRange + 10 && !player.blocking) {
          player.takeDamage(e.dmg);
          spawnParticles(player.x + player.w / 2, player.y + player.h / 2, '#e74c3c', 5, 3, 3, 12);
        }
      }
    }
  } else {
    // Patrol
    e.patrol++;
    e.vx = Math.sin(e.patrol * 0.018) * e.speed * 0.4;
    e.facingRight = e.vx > 0;
  }

  if (e.attackTimer > 0) e.attackTimer--;

  // Physics
  e.vy += 0.55;
  e.x += e.vx;
  e.y += e.vy;
  e.grounded = resolvePlatformCollision(e, platforms, GROUND_Y);
  e.x = Math.max(0, Math.min(e.x, 4200 - e.w));

  return true;
}

export function damageEnemy(e, dmg, color, player, items, camX) {
  if (e.dead) return;
  e.hp -= dmg;
  e.hitFlash = 8;
  playSound('hit');
  spawnParticles(e.x + e.w / 2, e.y + e.h / 2, color || '#e74c3c', 6, 4, 3, 15);
  floatMessage(e.x + e.w / 2 - camX, e.y - 12, `-${dmg}`, '#e74c3c', 14);

  if (e.hp <= 0) {
    e.dead = true;
    e.deathTimer = 0;
    playSound('death');
    spawnParticles(e.x + e.w / 2, e.y + e.h / 2, '#ffaa44', 18, 5, 4, 35);
    addScore(e.xpReward * 3);
    player.gainXP(e.xpReward);

    // Drop item
    if (Math.random() < 0.35 && items) {
      items.push(new Item(e.x + e.w / 2, e.y, Math.random() < 0.6 ? 'hp' : 'mp'));
    }
  }
}

// Attach takeDamage method to enemy
export function attachEnemyMethods(e, player, items, camX_fn) {
  e.takeDamage = function(dmg, color) {
    damageEnemy(this, dmg, color, player, items, camX_fn());
  };
}

export function drawEnemy(ctx, e, camX, time, W) {
  const sx = e.x - camX;
  if (sx < -60 || sx > W + 60) return;
  if (e.dead && e.deathTimer >= 40) return;

  drawEnemySprite(ctx, sx, e.y, e.w, e.h, e.type, e.facingRight, e.animFrame, e.hitFlash, e.dead, e.deathTimer, time);

  // HP bar
  if (!e.dead && e.hp < e.maxHp) {
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(sx - 2, e.y - 10, e.w + 4, 5);
    ctx.fillStyle = '#2ecc71';
    ctx.fillRect(sx, e.y - 9, (e.w) * (e.hp / e.maxHp), 3);
  }
}

/**
 * Check player melee attack hits against enemies.
 */
export function checkMeleeHits(player, enemies, boss, camX) {
  if (player.attackTimer <= 0 || player.weapon.type === 'bow' || player.weapon.type === 'magic' || player.weapon.type === 'explosive') return;

  const wep = player.weapon;
  const dir = player.facingRight ? 1 : -1;
  const ax = player.x + player.w / 2 + dir * (wep.range * 0.4);
  const ay = player.y + player.h * 0.4;
  const comboDmg = Math.floor(wep.dmg * (1 + (player.combo > 3 ? (player.combo - 3) * 0.12 : 0)));

  for (const e of enemies) {
    if (e.dead || e._hitThisSwing) continue;
    const ex = e.x + e.w / 2;
    const ey = e.y + e.h / 2;
    if (Math.abs(ex - ax) < wep.range * 0.6 && Math.abs(ey - ay) < 50) {
      e.takeDamage(comboDmg, wep.color);
      e._hitThisSwing = true;
      setTimeout(() => { e._hitThisSwing = false; }, 250);
    }
  }

  if (boss && !boss.dead && !boss._hitThisSwing) {
    const bx = boss.x + boss.w / 2;
    const by = boss.y + boss.h / 2;
    if (Math.abs(bx - ax) < wep.range * 0.7 && Math.abs(by - ay) < 60) {
      boss.takeDamage(comboDmg, wep.color);
      boss._hitThisSwing = true;
      setTimeout(() => { boss._hitThisSwing = false; }, 180);
    }
  }
}
