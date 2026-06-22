// ============================================
// BOSS — Epic multi-phase boss fights
// ============================================

import { spawnParticles } from '../engine/particles.js';
import { resolvePlatformCollision } from '../engine/collision.js';
import { spawnProjectile } from './projectiles.js';
import { shakeCamera } from '../engine/camera.js';
import { playSound } from '../engine/audio.js';
import { floatMessage } from '../ui/messages.js';
import { showBossBar, updateBossBar, hideBossBar, addScore } from '../ui/hud.js';
import { drawBossSprite } from '../rendering/sprites.js';
import { createEnemy, attachEnemyMethods } from './enemy.js';
import { GROUND_Y } from '../world/levels.js';

const BOSS_DATA = [
  { name: '☠ GRAVEMIND ☠',    hp: 600,  dmg: 25, color: '#8e44ad', color2: '#6c3483', phases: ['Necrotic Swarm', 'Phantom Blades', 'Void Collapse'] },
  { name: '⚔ IRON OVERLORD ⚔', hp: 900,  dmg: 35, color: '#5d6d7e', color2: '#2c3e50', phases: ['Shield Slam', 'Arrow Storm', 'Rampage'] },
  { name: '🔥 THE INFERNAX 🔥', hp: 1200, dmg: 45, color: '#c0392b', color2: '#922b21', phases: ['Hellfire Rain', 'Lava Surge', 'Apocalypse'] },
];

export function createBoss(x, zoneIndex) {
  const cfg = BOSS_DATA[zoneIndex % 3];
  const b = {
    x, y: GROUND_Y - 82,
    w: 64, h: 80,
    vx: 0, vy: 0,
    maxHp: cfg.hp, hp: cfg.hp,
    dmg: cfg.dmg,
    color: cfg.color, color2: cfg.color2,
    name: cfg.name,
    phases: cfg.phases,
    phase: 0,
    facingRight: false,
    grounded: false,
    dead: false,
    deathTimer: 0,
    attackTimer: 0,
    attackCooldown: 30,
    hitFlash: 0,
    jumpTimer: 80,
    auraTimer: 0,
    animFrame: 0,
    animTimer: 0,
    _hitThisSwing: false,
    _spawnedMinions: false,
  };

  showBossBar(cfg.name);
  playSound('boss_roar');
  shakeCamera(10, 15);

  return b;
}

export function updateBoss(boss, player, platforms, enemies, items, time, camX_fn, zoneIndex) {
  if (boss.dead) {
    boss.deathTimer++;
    if (boss.deathTimer % 5 === 0) {
      spawnParticles(
        boss.x + boss.w / 2 + (Math.random() - 0.5) * 40,
        boss.y + boss.h / 2 + (Math.random() - 0.5) * 40,
        boss.color, 3, 5, 5, 25
      );
    }
    return boss.deathTimer < 90;
  }

  boss.auraTimer++;
  if (boss.hitFlash > 0) boss.hitFlash--;

  const dx = player.x - boss.x;
  const dist = Math.abs(dx);
  boss.facingRight = dx > 0;

  // Phase transitions
  const hpPct = boss.hp / boss.maxHp;
  const newPhase = hpPct < 0.33 ? 2 : hpPct < 0.66 ? 1 : 0;
  if (newPhase > boss.phase) {
    boss.phase = newPhase;
    floatMessage(400, 200, `⚡ ${boss.phases[boss.phase]} ⚡`, boss.color, 20);
    shakeCamera(15, 15);
    playSound('boss_roar');
    spawnParticles(boss.x + boss.w / 2, boss.y + boss.h / 2, boss.color, 30, 8, 5, 45);
  }

  // Movement
  const spd = 1.4 + boss.phase * 0.6;
  if (dist > 80) boss.vx = Math.sign(dx) * spd;
  else boss.vx *= 0.8;

  // Jump
  boss.jumpTimer--;
  if (boss.jumpTimer <= 0 && boss.grounded) {
    boss.vy = -13;
    boss.jumpTimer = Math.max(60, 120 - boss.phase * 25);
  }

  // Attacks
  if (boss.attackCooldown > 0) boss.attackCooldown--;
  if (boss.attackCooldown <= 0) {
    boss.attackCooldown = Math.max(25, 80 - boss.phase * 20);
    const atk = Math.floor(Math.random() * (boss.phase + 2));

    switch (atk % 4) {
      case 0: // Ground pound
        if (!player.dead) {
          shakeCamera(10, 8);
          spawnParticles(boss.x + boss.w / 2, boss.y + boss.h, boss.color, 15, 5, 4, 25);
          if (dist < 120) player.takeDamage(boss.dmg);
        }
        break;

      case 1: // Projectile burst
        for (let i = -2; i <= 2; i++) {
          spawnProjectile(boss.x + boss.w / 2, boss.y + boss.h / 3,
            Math.sign(dx) * 5 + i * 1.5, i * 0.7 - 2,
            { color: boss.color, dmg: Math.floor(boss.dmg * 0.65), life: 55, size: 8, type: 'boss_proj', owner: 'enemy' }
          );
        }
        playSound('magic');
        break;

      case 2: // Summon minion
        if (enemies.filter(e => !e.dead).length < 4) {
          const types = ['skeleton', 'goblin', 'wraith'];
          const mType = types[Math.floor(Math.random() * 3)];
          const minion = createEnemy(boss.x + (Math.random() - 0.5) * 100, GROUND_Y - 42, mType, zoneIndex);
          attachEnemyMethods(minion, player, items, camX_fn);
          enemies.push(minion);
          spawnParticles(minion.x + minion.w / 2, minion.y + minion.h / 2, '#9b59b6', 10, 4, 3, 20);
        }
        break;

      case 3: // Leap attack
        if (boss.grounded) {
          boss.vy = -16;
          boss.vx = Math.sign(dx) * 8;
          spawnParticles(boss.x + boss.w / 2, boss.y + boss.h, '#ff4444', 10, 5, 4, 20);
        }
        break;
    }
  }

  // Physics
  boss.vy += 0.55;
  boss.x += boss.vx;
  boss.y += boss.vy;
  boss.grounded = resolvePlatformCollision(boss, platforms, GROUND_Y);
  boss.x = Math.max(10, Math.min(boss.x, 4200 - boss.w - 10));

  // Anim
  boss.animTimer++;
  if (boss.animTimer >= 8) { boss.animTimer = 0; boss.animFrame = (boss.animFrame + 1) % 6; }

  updateBossBar(boss.hp / boss.maxHp);

  // Contact damage
  if (!player.dead && !player.blocking &&
      Math.abs(player.x - boss.x) < boss.w && Math.abs(player.y - boss.y) < boss.h) {
    player.takeDamage(Math.floor(boss.dmg * 0.4));
  }

  // Enraged fire particles
  if (boss.phase >= 2 && time % 3 === 0) {
    spawnParticles(
      boss.x + boss.w / 2 + (Math.random() - 0.5) * 30,
      boss.y + (Math.random() - 0.5) * 20,
      ['#ff4444', '#ff6600', '#ffaa00'][Math.floor(Math.random() * 3)],
      1, 2, 2, 12, { gravity: -0.08, upward: 2 }
    );
  }

  return true;
}

export function damageBoss(boss, dmg, color, player, camX) {
  if (boss.dead) return;
  boss.hp -= dmg;
  boss.hitFlash = 6;
  playSound('hit');
  spawnParticles(boss.x + boss.w / 2, boss.y + boss.h / 2, color || '#e74c3c', 8, 5, 4, 18);
  floatMessage(boss.x + boss.w / 2 - camX, boss.y - 10, `-${dmg}`, '#f39c12', 16);

  if (boss.hp <= 0) {
    boss.dead = true;
    boss.deathTimer = 0;
    shakeCamera(20, 25);
    playSound('explosion');
    addScore(500 + boss.phase * 200);
    player.gainXP(200);

    // Epic death particles
    for (let i = 0; i < 8; i++) {
      setTimeout(() => {
        spawnParticles(
          boss.x + boss.w / 2 + (Math.random() - 0.5) * 50,
          boss.y + boss.h / 2 + (Math.random() - 0.5) * 50,
          ['#ff4444', '#ffaa44', '#ffdd44', '#44ff44', '#4488ff', '#cc44ff'][Math.floor(Math.random() * 6)],
          8, 7, 5, 50
        );
      }, i * 100);
    }

    floatMessage(400, 200, '⚡ BOSS DEFEATED! ⚡', '#f1c40f', 24);
    hideBossBar();
  }
}

export function attachBossMethods(boss, player, camX_fn) {
  boss.takeDamage = function(dmg, color) {
    damageBoss(this, dmg, color, player, camX_fn());
  };
}

export function drawBoss(ctx, boss, camX, time, W) {
  const sx = boss.x - camX;
  if (sx < -100 || sx > W + 100) return;
  if (boss.dead && boss.deathTimer >= 90) return;

  drawBossSprite(
    ctx, sx, boss.y, boss.w, boss.h,
    boss.facingRight, boss.phase, boss.hp, boss.maxHp,
    boss.hitFlash, boss.dead, boss.deathTimer,
    boss.auraTimer, boss.color, boss.color2, time
  );
}
