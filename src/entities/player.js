// ============================================
// PLAYER — Hero entity with full RPG mechanics
// ============================================

import { keys, justPressed, detectDoubleTap } from '../engine/input.js';
import { playSound } from '../engine/audio.js';
import { spawnParticles, spawnTrail } from '../engine/particles.js';
import { resolvePlatformCollision } from '../engine/collision.js';
import { shakeCamera } from '../engine/camera.js';
import { WEAPONS } from './weapons.js';
import { spawnProjectile } from './projectiles.js';
import { floatMessage } from '../ui/messages.js';
import { updateHUD, updateWeaponHUD, updateCombo, addScore } from '../ui/hud.js';
import { drawHeroSprite } from '../rendering/sprites.js';
import { GROUND_Y } from '../world/levels.js';

export function createPlayer() {
  return {
    x: 180, y: GROUND_Y - 44,
    w: 28, h: 44,
    vx: 0, vy: 0,
    speed: 3.8,
    jumpPower: -12,
    facingRight: true,
    grounded: false,
    jumpCount: 0,

    // Stats
    hp: 100, maxHp: 100,
    mp: 80, maxMp: 80,
    stamina: 100, maxStamina: 100,
    xp: 0, xpToNext: 80, level: 1,

    // Combat
    weaponIndex: 0,
    attackTimer: 0,
    attackCooldown: 0,
    specialTimer: 0,
    specialActive: false,
    blocking: false,
    invincible: 0,
    combo: 0,
    comboTimer: 0,

    // Movement
    dashTimer: 0,
    dashCooldown: 0,
    dashDir: 0,

    // State
    dead: false,
    deathTimer: 0,
    state: 'idle', // idle, run, jump, fall, attack, hurt
    animFrame: 0,
    animTimer: 0,
    glowColor: WEAPONS[0].color,
    bodyAnimTime: 0,

    get weapon() { return WEAPONS[this.weaponIndex]; },
  };
}

export function updatePlayer(player, platforms, time) {
  if (player.dead) {
    player.deathTimer++;
    return;
  }

  const wep = player.weapon;
  let moving = false;

  // ---- Weapon switch ----
  for (let i = 1; i <= 4; i++) {
    if (justPressed[`Digit${i}`]) {
      player.weaponIndex = i - 1;
      player.glowColor = WEAPONS[i - 1].color;
      updateWeaponHUD(i - 1);
    }
  }

  // ---- Dash (double-tap or shift) ----
  if (player.dashCooldown > 0) player.dashCooldown--;

  if (player.dashTimer > 0) {
    player.dashTimer--;
    player.vx = player.dashDir * 10;
    player.invincible = Math.max(player.invincible, 4);
    if (time % 2 === 0) {
      spawnTrail(player.x + player.w / 2, player.y + player.h / 2, '#9b59b6', -player.dashDir * 2);
    }
  } else {
    // Check for dash trigger
    const wantDash = (justPressed['ShiftLeft'] || justPressed['ShiftRight'] ||
                      detectDoubleTap('KeyA') || detectDoubleTap('KeyD'));
    if (wantDash && player.dashCooldown <= 0 && player.stamina >= 20) {
      player.dashTimer = 10;
      player.dashDir = player.facingRight ? 1 : -1;
      if (detectDoubleTap('KeyA')) player.dashDir = -1;
      if (detectDoubleTap('KeyD')) player.dashDir = 1;
      player.stamina -= 20;
      player.dashCooldown = 35;
      playSound('dash');
      spawnParticles(player.x + player.w / 2, player.y + player.h / 2, '#9b59b6', 8, 3, 3, 15);
    }

    // ---- Movement ----
    if (keys['KeyA'] || keys['ArrowLeft']) {
      player.vx = -player.speed;
      player.facingRight = false;
      moving = true;
    } else if (keys['KeyD'] || keys['ArrowRight']) {
      player.vx = player.speed;
      player.facingRight = true;
      moving = true;
    } else {
      player.vx *= 0.72;
      if (Math.abs(player.vx) < 0.2) player.vx = 0;
    }
  }

  // ---- Jump (double jump) ----
  if ((justPressed['Space'] || justPressed['KeyW'] || justPressed['ArrowUp']) && player.jumpCount < 2) {
    player.vy = player.jumpPower * (player.jumpCount === 1 ? 0.82 : 1);
    player.jumpCount++;
    playSound('jump');
    if (player.jumpCount === 2) {
      spawnParticles(player.x + player.w / 2, player.y + player.h, '#f1c40f', 6, 2.5, 2, 12);
    }
  }

  // ---- Physics ----
  player.vy += 0.55;
  if (player.vy > 14) player.vy = 14;
  player.x += player.vx;
  player.y += player.vy;

  // ---- Collision ----
  player.grounded = resolvePlatformCollision(player, platforms, GROUND_Y);
  if (player.grounded) player.jumpCount = 0;

  // World bounds
  player.x = Math.max(0, Math.min(player.x, 4200 - player.w));

  // ---- Attack ----
  if (player.attackCooldown > 0) player.attackCooldown--;
  if ((justPressed['KeyZ'] || justPressed['KeyJ']) && player.attackCooldown <= 0) {
    player.attackTimer = wep.speed;
    player.attackCooldown = wep.cooldown;
    player.combo++;
    player.comboTimer = 90;

    playSound(wep.type === 'sword' ? 'sword' : wep.type === 'bow' ? 'bow' : wep.type === 'magic' ? 'magic' : 'bomb');
    spawnParticles(
      player.x + (player.facingRight ? player.w + 15 : -15),
      player.y + player.h / 2,
      wep.color, 4, 3, 2, 10
    );

    // Ranged weapons fire projectiles on attack
    if (wep.type === 'bow') {
      const dir = player.facingRight ? 1 : -1;
      spawnProjectile(player.x + player.w / 2, player.y + player.h / 2 - 5, dir * 9, -1, {
        color: wep.color, dmg: wep.dmg, life: 50, size: 5, type: 'arrow', owner: 'player'
      });
    }
    if (wep.type === 'magic' && player.mp >= wep.mana) {
      player.mp -= wep.mana;
      const dir = player.facingRight ? 1 : -1;
      spawnProjectile(player.x + player.w / 2, player.y + player.h / 2, dir * 7, 0, {
        color: wep.color, dmg: wep.dmg, life: 45, size: 9, type: 'orb', owner: 'player'
      });
    }
    if (wep.type === 'explosive') {
      const dir = player.facingRight ? 1 : -1;
      spawnProjectile(player.x + player.w / 2, player.y + player.h / 2, dir * 6, -4, {
        color: wep.color, dmg: wep.dmg, life: 80, size: 8, type: 'bomb', owner: 'player', bounce: 2
      });
    }
  }
  if (player.attackTimer > 0) player.attackTimer--;

  // ---- Special ----
  if ((justPressed['KeyX'] || justPressed['KeyK']) && player.mp >= wep.specialMana) {
    player.mp -= wep.specialMana;
    player.specialTimer = 20;
    player.specialActive = true;
    triggerSpecial(player);
  }
  if (player.specialTimer > 0) player.specialTimer--;
  else player.specialActive = false;

  // ---- Block ----
  player.blocking = (keys['KeyL'] || keys['KeyC']) && player.stamina > 5;
  if (player.blocking) player.stamina = Math.max(0, player.stamina - 0.5);

  // ---- Regen ----
  if (!player.blocking && player.dashTimer <= 0) {
    player.stamina = Math.min(player.maxStamina, player.stamina + 0.35);
  }
  player.mp = Math.min(player.maxMp, player.mp + 0.08);

  // ---- Combo timer ----
  if (player.comboTimer > 0) player.comboTimer--;
  else player.combo = 0;

  // ---- Invincibility ----
  if (player.invincible > 0) player.invincible--;

  // ---- State ----
  if (player.attackTimer > 0) player.state = 'attack';
  else if (!player.grounded) player.state = player.vy < 0 ? 'jump' : 'fall';
  else if (moving) player.state = 'run';
  else player.state = 'idle';

  // ---- Animation ----
  player.animTimer++;
  if (player.animTimer >= 8) { player.animTimer = 0; player.animFrame = (player.animFrame + 1) % 4; }
  if (moving && player.grounded) player.bodyAnimTime += 0.2;

  // ---- Fall death ----
  if (player.y > GROUND_Y + 150) player.hp = 0;
  if (player.hp <= 0 && !player.dead) {
    player.dead = true;
    player.deathTimer = 0;
    playSound('death');
    spawnParticles(player.x + player.w / 2, player.y + player.h / 2, '#e74c3c', 25, 6, 5, 40);
  }

  // ---- HUD ----
  updateHUD(player);
  updateCombo(player.combo, player.comboTimer);
}

function triggerSpecial(player) {
  const wep = player.weapon;
  const dir = player.facingRight ? 1 : -1;
  shakeCamera(8, 8);
  spawnParticles(player.x + player.w / 2, player.y + player.h / 2, wep.specialColor, 20, 6, 4, 30);
  floatMessage(player.x + player.w / 2, player.y - 40, wep.special + '!', wep.specialColor, 16);

  switch (wep.type) {
    case 'sword': // Whirlwind
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        setTimeout(() => {
          spawnProjectile(player.x + player.w / 2, player.y + player.h / 2,
            Math.cos(a) * 5, Math.sin(a) * 5,
            { color: '#f1c40f', dmg: wep.specialDmg, life: 22, size: 7, type: 'slash', owner: 'player' });
        }, i * 35);
      }
      break;
    case 'bow': // Arrow Rain
      for (let i = 0; i < 7; i++) {
        setTimeout(() => {
          spawnProjectile(player.x + dir * (70 + i * 35), -10, 0, 8,
            { color: '#8e44ad', dmg: wep.specialDmg, life: 70, size: 5, type: 'arrow', owner: 'player', rain: true });
        }, i * 70);
      }
      break;
    case 'magic': // Mana Burst
      for (let i = 0; i < 5; i++) {
        setTimeout(() => {
          spawnProjectile(player.x + player.w / 2, player.y + player.h / 2,
            dir * (4 + i * 1.5), (Math.random() - 0.5) * 3,
            { color: '#2980b9', dmg: wep.specialDmg, life: 38, size: 11, type: 'orb', owner: 'player' });
        }, i * 55);
      }
      break;
    case 'explosive': // Mega Bomb
      spawnProjectile(player.x + player.w / 2, player.y + player.h / 2, dir * 5, -6,
        { color: '#c0392b', dmg: wep.specialDmg, life: 70, size: 14, type: 'bomb', owner: 'player', bounce: 1 });
      break;
  }
}

/**
 * Apply damage to the player.
 */
export function damagePlayer(player, dmg, camX) {
  if (player.invincible > 0 || player.dead) return;
  if (player.blocking && dmg < 50) {
    spawnParticles(player.x + player.w / 2, player.y + player.h / 2, '#3498db', 10, 4, 3, 15);
    floatMessage(player.x + player.w / 2 - camX, player.y - 20, 'BLOCKED!', '#3498db', 14);
    playSound('block');
    shakeCamera(3, 4);
    return;
  }
  player.hp = Math.max(0, player.hp - dmg);
  player.invincible = 45;
  shakeCamera(6, 8);
  playSound('hurt');
  spawnParticles(player.x + player.w / 2, player.y + player.h / 2, '#e74c3c', 12, 5, 4, 20);
  floatMessage(player.x + player.w / 2 - camX, player.y - 20, `-${dmg}`, '#e74c3c', 17);
}

// Attach takeDamage to player object for use by enemies
export function attachPlayerMethods(player, camX_fn) {
  player.takeDamage = function(dmg) {
    damagePlayer(this, dmg, camX_fn());
  };
  player.gainXP = function(amt) {
    this.xp += amt;
    floatMessage(this.x + this.w / 2 - camX_fn(), this.y - 40, `+${amt} XP`, '#f1c40f', 13);
    addScore(amt * 2);
    if (this.xp >= this.xpToNext) {
      this.level++;
      this.xp -= this.xpToNext;
      this.xpToNext = Math.floor(this.xpToNext * 1.4);
      this.maxHp += 15;
      this.hp = this.maxHp;
      this.maxMp += 10;
      this.mp = this.maxMp;
      floatMessage(this.x + this.w / 2 - camX_fn(), this.y - 65, '✦ LEVEL UP! ✦', '#f39c12', 18);
      playSound('levelup');
      shakeCamera(5, 6);
      spawnParticles(this.x + this.w / 2, this.y + this.h / 2, '#f1c40f', 25, 6, 4, 40);
    }
  };
  player.heal = function(amt) {
    this.hp = Math.min(this.maxHp, this.hp + amt);
    spawnParticles(this.x + this.w / 2, this.y, '#2ecc71', 10, 3, 3, 20);
    floatMessage(this.x + this.w / 2 - camX_fn(), this.y - 25, `+${amt} HP`, '#2ecc71', 14);
  };
}

export function drawPlayer(ctx, player, camX, time) {
  if (player.dead && player.deathTimer > 60) return;

  const sx = player.x - camX;
  const sy = player.y;

  // Invincibility flicker
  if (player.invincible > 0 && Math.floor(player.invincible / 3) % 2 === 0) return;

  drawHeroSprite(
    ctx, sx, sy, player.w, player.h,
    player.facingRight, player.state, player.animFrame,
    player.weapon.type, player.attackTimer, player.weapon.speed,
    player.blocking, player.dashTimer, player.invincible,
    time, player.glowColor
  );

  // Special aura effect
  if (player.specialActive) {
    ctx.save();
    ctx.globalAlpha = 0.3 * (player.specialTimer / 20);
    ctx.strokeStyle = player.weapon.specialColor;
    ctx.lineWidth = 2;
    ctx.shadowBlur = 20;
    ctx.shadowColor = player.weapon.specialColor;
    for (let r = 18; r <= 60; r += 18) {
      ctx.beginPath();
      ctx.arc(sx + player.w / 2, sy + player.h / 2, r + Math.sin(time * 0.1) * 4, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
}

export function resetPlayer(player) {
  player.x = 180;
  player.y = GROUND_Y - player.h;
  player.vx = 0;
  player.vy = 0;
  player.hp = player.maxHp;
  player.mp = player.maxMp;
  player.stamina = player.maxStamina;
  player.dead = false;
  player.deathTimer = 0;
  player.invincible = 60;
  player.combo = 0;
  player.comboTimer = 0;
  player.attackTimer = 0;
  player.attackCooldown = 0;
  player.specialTimer = 0;
  player.specialActive = false;
  player.blocking = false;
  player.dashTimer = 0;
  player.dashCooldown = 0;
  player.jumpCount = 0;
  player.grounded = false;
  player.state = 'idle';
}
