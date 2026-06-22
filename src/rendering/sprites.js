// ============================================
// SPRITES — Procedural character drawing
// ============================================

/**
 * Draw the hero character.
 */
export function drawHeroSprite(ctx, x, y, w, h, facing, state, animFrame, weapon, attackTimer, attackSpeed, blocking, dashTimer, invincible, time, glowColor) {
  const dir = facing ? 1 : -1;
  const bob = state === 'run' ? Math.sin(time * 0.2) * 2.5 : 0;
  const cx = x + w / 2;
  const cy = y + h / 2;

  ctx.save();
  ctx.translate(cx, cy);
  if (!facing) ctx.scale(-1, 1);

  // ---- Shadow ----
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(0, h / 2 + 3, 14, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // ---- Cape ----
  const capeWave = Math.sin(time * 0.04) * 5;
  const capeGrad = ctx.createLinearGradient(-8, -8 + bob, -16 + capeWave, 16 + bob);
  capeGrad.addColorStop(0, '#6c3483');
  capeGrad.addColorStop(1, '#1a0030');
  ctx.fillStyle = capeGrad;
  ctx.beginPath();
  ctx.moveTo(-5, -8 + bob);
  ctx.quadraticCurveTo(-18 + capeWave, 6 + bob, -14 + capeWave, 20 + bob);
  ctx.lineTo(-4, 16 + bob);
  ctx.closePath();
  ctx.fill();

  // ---- Legs ----
  const legSwing = state === 'run' ? Math.sin(time * 0.22) * 14 : 0;
  ctx.fillStyle = '#2c3e50';
  // Left leg
  ctx.save();
  ctx.translate(-4, 10 + bob);
  ctx.rotate((legSwing + 5) * Math.PI / 180);
  ctx.fillRect(-3, 0, 6, 14);
  // Boot
  ctx.fillStyle = '#1a252f';
  ctx.fillRect(-4, 11, 8, 4);
  ctx.restore();
  // Right leg
  ctx.save();
  ctx.translate(4, 10 + bob);
  ctx.rotate((-legSwing + 5) * Math.PI / 180);
  ctx.fillStyle = '#2c3e50';
  ctx.fillRect(-3, 0, 6, 14);
  ctx.fillStyle = '#1a252f';
  ctx.fillRect(-4, 11, 8, 4);
  ctx.restore();

  // ---- Torso / Armor ----
  const armorGrad = ctx.createLinearGradient(-10, -12 + bob, 10, 10 + bob);
  armorGrad.addColorStop(0, '#5d6d7e');
  armorGrad.addColorStop(1, '#2c3e50');
  ctx.fillStyle = armorGrad;
  ctx.fillRect(-10, -12 + bob, 20, 24);
  // Armor highlight
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fillRect(-8, -10 + bob, 7, 9);
  // Top edge
  ctx.fillStyle = '#85929e';
  ctx.fillRect(-10, -12 + bob, 20, 3);
  // Belt
  ctx.fillStyle = '#8a6a3a';
  ctx.fillRect(-10, 8 + bob, 20, 3);
  ctx.fillStyle = '#ccaa44';
  ctx.fillRect(-2, 7 + bob, 4, 4);

  // ---- Chest emblem glow ----
  ctx.fillStyle = glowColor;
  ctx.shadowBlur = 10;
  ctx.shadowColor = glowColor;
  ctx.beginPath();
  ctx.arc(0, -2 + bob, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  // ---- Back arm ----
  const armSwing = state === 'attack' ? -40 : (state === 'run' ? -legSwing * 0.5 : 0);
  ctx.save();
  ctx.translate(-7, -7 + bob);
  ctx.rotate((armSwing * 0.4) * Math.PI / 180);
  ctx.fillStyle = '#5d6d7e';
  ctx.fillRect(-3, 0, 6, 13);
  ctx.restore();

  // ---- Front arm + weapon ----
  ctx.save();
  ctx.translate(7, -7 + bob);
  const wAngle = state === 'attack' ? (-60 + (1 - attackTimer / attackSpeed) * 140) : 10;
  ctx.rotate(wAngle * Math.PI / 180);
  ctx.fillStyle = '#5d6d7e';
  ctx.fillRect(-3, 0, 6, 13);

  // Draw weapon
  drawWeaponOnArm(ctx, weapon, state === 'attack', time);
  ctx.restore();

  // ---- Head ----
  const headGrad = ctx.createLinearGradient(-7, -28 + bob, 7, -14 + bob);
  headGrad.addColorStop(0, '#fad7a0');
  headGrad.addColorStop(1, '#e59866');
  ctx.fillStyle = headGrad;
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(-7, -28 + bob, 14, 16, 3);
  else ctx.rect(-7, -28 + bob, 14, 16);
  ctx.fill();

  // ---- Helmet ----
  const helmGrad = ctx.createLinearGradient(-8, -35 + bob, 8, -22 + bob);
  helmGrad.addColorStop(0, '#808b96');
  helmGrad.addColorStop(1, '#2c3e50');
  ctx.fillStyle = helmGrad;
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(-8, -35 + bob, 16, 15, 3);
  else ctx.rect(-8, -35 + bob, 16, 15);
  ctx.fill();

  // Visor glow
  ctx.fillStyle = glowColor;
  ctx.shadowBlur = 8;
  ctx.shadowColor = glowColor;
  ctx.fillRect(-5, -27 + bob, 10, 4);
  ctx.shadowBlur = 0;

  // Plume
  ctx.strokeStyle = '#c0392b';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -35 + bob);
  ctx.quadraticCurveTo(8, -44 + bob, 5, -50 + bob);
  ctx.stroke();

  // ---- Block shield ----
  if (blocking) {
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.strokeStyle = '#3498db';
    ctx.lineWidth = 3;
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#3498db';
    ctx.beginPath();
    ctx.arc(16, 0 + bob, 22, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
    ctx.restore();
  }

  // ---- Dash trail ----
  if (dashTimer > 0) {
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = '#9b59b6';
    ctx.fillRect(-12, -20 + bob, 24, 40);
    ctx.globalAlpha = 1;
  }

  ctx.restore();
}

function drawWeaponOnArm(ctx, weaponType, attacking, time) {
  ctx.save();
  switch (weaponType) {
    case 'sword': {
      // Blade
      const sg = ctx.createLinearGradient(0, 12, 0, 52);
      sg.addColorStop(0, '#f1c40f');
      sg.addColorStop(0.5, '#ecf0f1');
      sg.addColorStop(1, 'rgba(255,255,255,0.2)');
      ctx.fillStyle = sg;
      ctx.shadowBlur = attacking ? 15 : 8;
      ctx.shadowColor = '#f1c40f';
      ctx.beginPath();
      ctx.moveTo(-1, 12);
      ctx.lineTo(2, 12);
      ctx.lineTo(1, 50);
      ctx.lineTo(-2, 50);
      ctx.closePath();
      ctx.fill();
      // Guard
      ctx.fillStyle = '#85929e';
      ctx.fillRect(-5, 9, 10, 4);
      ctx.shadowBlur = 0;
      break;
    }
    case 'bow': {
      ctx.strokeStyle = '#8d6e63';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 24, 18, -Math.PI * 0.65, Math.PI * 0.65);
      ctx.stroke();
      // String
      ctx.strokeStyle = '#bbb';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(Math.cos(-Math.PI * 0.65) * 18, 24 + Math.sin(-Math.PI * 0.65) * 18);
      ctx.lineTo(0, 24);
      ctx.lineTo(Math.cos(Math.PI * 0.65) * 18, 24 + Math.sin(Math.PI * 0.65) * 18);
      ctx.stroke();
      break;
    }
    case 'magic': {
      ctx.fillStyle = '#7f8c8d';
      ctx.fillRect(-1.5, 12, 3, 28);
      ctx.shadowBlur = 12;
      ctx.shadowColor = '#3498db';
      ctx.fillStyle = '#3498db';
      ctx.beginPath();
      ctx.arc(0, 10, 5 + Math.sin(time * 0.08) * 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(52,152,219,0.25)';
      ctx.beginPath();
      ctx.arc(0, 10, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      break;
    }
    case 'explosive': {
      ctx.fillStyle = '#6d4c41';
      ctx.fillRect(-2, 12, 4, 20);
      ctx.fillStyle = '#555';
      ctx.beginPath();
      ctx.arc(0, 36, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e74c3c';
      ctx.beginPath();
      ctx.arc(0, 36, 5.5, 0, Math.PI * 2);
      ctx.fill();
      // Fuse
      ctx.strokeStyle = '#ff8800';
      ctx.lineWidth = 1;
      ctx.shadowBlur = 4;
      ctx.shadowColor = '#ff4400';
      ctx.beginPath();
      ctx.moveTo(0, 29);
      ctx.lineTo(2, 25);
      ctx.stroke();
      ctx.shadowBlur = 0;
      break;
    }
  }
  ctx.restore();
}

// ============================================
// ENEMY SPRITES
// ============================================

const ENEMY_COLORS = {
  skeleton: { body: '#e8dcc0', accent: '#d4c8a0', eye: '#ff3333' },
  goblin: { body: '#27ae60', accent: '#1e8449', eye: '#ff6600' },
  wraith: { body: '#9b59b6', accent: '#7d3c98', eye: '#ff44ff' },
  knight: { body: '#5d6d7e', accent: '#2c3e50', eye: '#ff4444' },
  archer: { body: '#e67e22', accent: '#d35400', eye: '#ffff00' },
  mage: { body: '#3498db', accent: '#2471a3', eye: '#ff66ff' },
  demon: { body: '#c0392b', accent: '#922b21', eye: '#ffcc00' },
  hellknight: { body: '#922b21', accent: '#641e16', eye: '#ff8800' },
  phoenix: { body: '#f39c12', accent: '#d68910', eye: '#ffffff' },
};

export function drawEnemySprite(ctx, x, y, w, h, type, facingRight, animFrame, hitFlash, dead, deathTimer, time) {
  const colors = ENEMY_COLORS[type] || ENEMY_COLORS.skeleton;

  ctx.save();

  if (dead) {
    ctx.globalAlpha = Math.max(0, 1 - deathTimer / 40);
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate((facingRight ? 1 : -1) * deathTimer * 0.07);
    ctx.translate(-w / 2, -h / 2);
  } else {
    ctx.translate(x, y);
  }

  const bob = Math.sin(time * 0.08 + x * 0.01) * 2;
  const dir = facingRight ? 1 : -1;

  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(w / 2, h + 2, w * 0.4, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Body
  const bg = ctx.createLinearGradient(0, bob, w, h + bob);
  bg.addColorStop(0, colors.body);
  bg.addColorStop(1, colors.accent);
  ctx.fillStyle = bg;
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(3, 10 + bob, w - 6, h - 16, 4);
  else ctx.rect(3, 10 + bob, w - 6, h - 16);
  ctx.fill();

  // Head
  ctx.fillStyle = colors.body;
  ctx.beginPath();
  ctx.arc(w / 2, 8 + bob, w / 2 - 3, 0, Math.PI * 2);
  ctx.fill();

  // Eye
  ctx.fillStyle = '#111';
  ctx.beginPath();
  ctx.arc(w / 2 + dir * (w * 0.15), 6 + bob, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = colors.eye;
  ctx.beginPath();
  ctx.arc(w / 2 + dir * (w * 0.15), 6 + bob, 1.8, 0, Math.PI * 2);
  ctx.fill();

  // Type-specific details
  if (type === 'skeleton' || type === 'knight' || type === 'hellknight') {
    // Weapon
    ctx.fillStyle = '#aaa';
    ctx.fillRect(w / 2 + dir * (w * 0.3), 8 + bob, 2, h * 0.5);
  }
  if (type === 'archer') {
    // Bow
    ctx.strokeStyle = '#8d6e63';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(w / 2 + dir * 8, h * 0.4 + bob, 10, -Math.PI * 0.5, Math.PI * 0.5, dir < 0);
    ctx.stroke();
  }
  if (type === 'mage') {
    // Staff orb
    ctx.fillStyle = '#3498db';
    ctx.beginPath();
    ctx.arc(w / 2 + dir * 10, 4 + bob, 4 + Math.sin(time * 0.08) * 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
  if (type === 'phoenix' || type === 'demon') {
    // Aura
    ctx.globalAlpha = 0.15;
    ctx.fillStyle = colors.body;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2 + bob, w * 0.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  if (type === 'wraith') {
    // Ghostly fade
    ctx.globalAlpha = 0.6 + Math.sin(time * 0.06) * 0.2;
  }

  // Cheap hit flash overlay
  if (hitFlash > 0) {
    ctx.globalAlpha = hitFlash / 8;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = 1;
  }

  ctx.restore();
}

// ============================================
// BOSS SPRITE
// ============================================

export function drawBossSprite(ctx, x, y, w, h, facingRight, phase, hp, maxHp, hitFlash, dead, deathTimer, auraTimer, color, color2, time) {
  const dir = facingRight ? 1 : -1;
  const isEnraged = phase >= 2;

  ctx.save();

  if (dead) {
    ctx.globalAlpha = Math.max(0, 1 - deathTimer / 90);
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate(dir * deathTimer * 0.04);
    ctx.translate(-w / 2, -h / 2);
  } else {
    ctx.translate(x, y);
  }

  const bob = Math.sin(time * 0.05) * 3;

  // Aura
  ctx.save();
  ctx.globalAlpha = 0.12 + Math.sin(auraTimer * 0.08) * 0.06;
  ctx.fillStyle = color;
  ctx.shadowBlur = 20;
  ctx.shadowColor = color;
  ctx.beginPath();
  ctx.arc(w / 2, h / 2 + bob, 60 + Math.sin(auraTimer * 0.04) * 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(w / 2, h + 4, 32, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Body
  const bodyGrad = ctx.createLinearGradient(0, bob, w, h + bob);
  bodyGrad.addColorStop(0, isEnraged ? '#8a1a1a' : color);
  bodyGrad.addColorStop(0.5, color2);
  bodyGrad.addColorStop(1, '#000');
  ctx.fillStyle = bodyGrad;
  ctx.shadowBlur = 20;
  ctx.shadowColor = color;
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(8, 22 + bob, w - 16, h - 28, 6);
  else ctx.rect(8, 22 + bob, w - 16, h - 28);
  ctx.fill();
  ctx.shadowBlur = 0;

  // Shoulder pauldrons
  ctx.fillStyle = isEnraged ? '#6a2a1a' : color;
  ctx.beginPath();
  ctx.arc(6, 28 + bob, 10, 0, Math.PI * 2);
  ctx.arc(w - 6, 28 + bob, 10, 0, Math.PI * 2);
  ctx.fill();

  // Pauldron spikes
  ctx.fillStyle = isEnraged ? '#aa4444' : color2;
  ctx.beginPath();
  ctx.moveTo(-2, 22 + bob); ctx.lineTo(6, 10 + bob); ctx.lineTo(14, 22 + bob);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(w - 14, 22 + bob); ctx.lineTo(w - 6, 10 + bob); ctx.lineTo(w + 2, 22 + bob);
  ctx.fill();

  // Chest emblem
  ctx.fillStyle = isEnraged ? '#ff4444' : '#8888cc';
  ctx.shadowBlur = 8;
  ctx.shadowColor = isEnraged ? '#ff4444' : '#8888cc';
  ctx.beginPath();
  ctx.moveTo(w / 2, 30 + bob);
  ctx.lineTo(w / 2 - 6, 40 + bob);
  ctx.lineTo(w / 2, 50 + bob);
  ctx.lineTo(w / 2 + 6, 40 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;

  // Head
  const headGrad = ctx.createLinearGradient(w / 2 - 20, bob, w / 2 + 20, 24 + bob);
  headGrad.addColorStop(0, color);
  headGrad.addColorStop(1, color2);
  ctx.fillStyle = headGrad;
  ctx.shadowBlur = 12;
  ctx.shadowColor = color;
  ctx.beginPath();
  ctx.arc(w / 2, 14 + bob, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  // Eyes
  ctx.fillStyle = isEnraged ? '#ff2200' : '#f1c40f';
  ctx.shadowBlur = 12;
  ctx.shadowColor = isEnraged ? '#ff2200' : '#f1c40f';
  ctx.beginPath();
  ctx.arc(w / 2 + dir * 6, 12 + bob, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(w / 2 + dir * 6 - dir * 8, 12 + bob, 3.5, 0, Math.PI * 2);
  ctx.fill();
  // Pupils
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.arc(w / 2 + dir * 6, 12 + bob, 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  // Crown/horns
  ctx.fillStyle = color;
  ctx.shadowBlur = 8;
  ctx.shadowColor = color;
  for (let i = 0; i < 3; i++) {
    const hx = w / 2 - 12 + i * 12;
    ctx.beginPath();
    ctx.moveTo(hx - 4, -2 + bob);
    ctx.lineTo(hx, -16 + bob + Math.sin(auraTimer * 0.04 + i) * 3);
    ctx.lineTo(hx + 4, -2 + bob);
    ctx.closePath();
    ctx.fill();
  }
  ctx.shadowBlur = 0;

  // Weapon — great sword
  ctx.save();
  ctx.translate(w / 2 + dir * 24, 30 + bob);
  ctx.fillStyle = isEnraged ? '#cc4422' : '#9999bb';
  ctx.fillRect(-2, -20, 4, 50);
  ctx.fillStyle = '#ccaa44';
  ctx.fillRect(-4, 0, 8, 5);
  ctx.fillStyle = isEnraged ? '#ff6644' : '#bbbbdd';
  ctx.fillRect(-3, -24, 6, 6);
  ctx.restore();

  // Cheap hit flash overlay
  if (hitFlash > 0) {
    ctx.globalAlpha = hitFlash / 6;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = 1;
  }

  ctx.restore();
}
