// ============================================
// BACKGROUND — Multi-layer parallax renderer
// ============================================

import { ZONE_THEMES } from './levels.js';

let _stars = [];
for (let i = 0; i < 50; i++) {
  _stars.push({
    x: Math.random() * 5000,
    y: Math.random() * 300,
    size: 1 + Math.random() * 1.5,
    speed: 0.1 + Math.random() * 0.3,
    phase: Math.random() * Math.PI * 2,
  });
}

// Cache sky gradient per zone+size
const _skyCache = {};
function getCachedSky(ctx, W, H, theme) {
  const key = `${W}x${H}|${theme.sky1}|${theme.sky2}|${theme.sky3}`;
  if (_skyCache[key]) return _skyCache[key];
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, theme.sky1);
  grad.addColorStop(0.5, theme.sky2);
  grad.addColorStop(1, theme.sky3);
  _skyCache[key] = grad;
  return grad;
}

// Cache ground gradient per zone+size
const _groundCache = {};
function getCachedGround(ctx, groundY, H, theme) {
  const key = `${groundY}x${H}|${theme.groundTop}|${theme.ground}|${theme.groundDeep}`;
  if (_groundCache[key]) return _groundCache[key];
  const grad = ctx.createLinearGradient(0, groundY, 0, H);
  grad.addColorStop(0, theme.groundTop);
  grad.addColorStop(0.15, theme.ground);
  grad.addColorStop(1, theme.groundDeep);
  _groundCache[key] = grad;
  return grad;
}

export function drawBackground(ctx, W, H, camX, zoneIndex, time) {
  const theme = ZONE_THEMES[zoneIndex % 3];

  // Sky gradient (cached)
  ctx.fillStyle = getCachedSky(ctx, W, H, theme);
  ctx.fillRect(0, 0, W, H);

  // Twinkling stars
  for (const s of _stars) {
    const sx = ((s.x - camX * s.speed * 0.15) % (W + 100));
    if (sx < -10 || sx > W + 10) continue;
    const twinkle = Math.sin(time * 0.025 + s.phase) * 0.4 + 0.6;
    ctx.globalAlpha = twinkle * 0.6;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(sx, s.y, s.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Far mountains (parallax 0.08)
  drawMountainRange(ctx, W, H, camX * 0.08, 0.4, theme.sky2, 0.35, time);

  // Mid mountains (parallax 0.18)
  drawMountainRange(ctx, W, H, camX * 0.18, 0.3, theme.sky3, 0.45, time * 0.7);

  // Fog layer
  drawFogLayer(ctx, W, H, camX * 0.25, theme.fogColor, time);

  // Decorative elements (parallax 0.3)
  drawDecorations(ctx, W, H, camX * 0.3, zoneIndex, time);

  // Ground fill (cached gradient)
  const groundY = H - 60;
  ctx.fillStyle = getCachedGround(ctx, groundY, H, theme);
  ctx.fillRect(0, groundY, W, 60);

  // Ground surface detail
  ctx.fillStyle = theme.groundTop;
  ctx.fillRect(0, groundY, W, 3);

  // Ground texture dots
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  for (let i = 0; i < 40; i++) {
    const gx = ((i * 53 + 17 - camX * 0.95) % (W + 40)) - 20;
    const gy = groundY + 8 + (i % 5) * 9;
    ctx.fillRect(gx, gy, 6 + (i % 3) * 3, 2);
  }

  // Grass tufts on ground
  ctx.fillStyle = theme.groundTop;
  for (let i = 0; i < 60; i++) {
    const gx = ((i * 37 + 11 - camX * 0.98) % (W + 20)) - 10;
    const sway = Math.sin(time * 0.02 + i * 0.7) * 1.5;
    ctx.fillRect(gx + sway, groundY - 3, 2, 5);
  }
}

function drawMountainRange(ctx, W, H, offset, heightFactor, color, alpha, timeSeed) {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-10, H);
  for (let x = -10; x <= W + 10; x += 12) {
    const nx = (x + offset) * 0.004;
    const h = Math.sin(nx) * H * heightFactor * 0.4
            + Math.sin(nx * 2.5 + 1) * H * heightFactor * 0.25
            + Math.sin(nx * 5.7 + 2) * H * heightFactor * 0.08;
    ctx.lineTo(x, H * 0.45 - h);
  }
  ctx.lineTo(W + 10, H);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
}

function drawFogLayer(ctx, W, H, offset, fogColor, time) {
  ctx.fillStyle = fogColor;
  for (let i = 0; i < 5; i++) {
    const fx = ((i * 350 + offset + Math.sin(time * 0.005 + i) * 40) % (W + 400)) - 200;
    const fy = H * 0.55 + Math.sin(time * 0.008 + i * 2) * 15;
    const fw = 220 + i * 35;
    const fh = 45 + i * 10;
    ctx.beginPath();
    ctx.ellipse(fx + fw / 2, fy, fw / 2, fh / 2, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawDecorations(ctx, W, H, offset, zoneIndex, time) {
  ctx.globalAlpha = 0.25;
  for (let i = 0; i < 12; i++) {
    const tx = ((i * 320 - offset) % (W + 500)) - 100;
    if (tx < -60 || tx > W + 60) continue;
    const th = 50 + Math.sin(i * 3.7) * 25;
    const tw = 12 + Math.sin(i * 2.1) * 4;
    const baseY = H - 60;

    if (zoneIndex % 3 === 0) {
      // Trees
      ctx.fillStyle = '#1a2a0a';
      ctx.fillRect(tx - tw / 4, baseY - th / 2, tw / 2, th / 2);
      ctx.fillStyle = '#2a4a1a';
      ctx.beginPath();
      ctx.arc(tx, baseY - th * 0.65, tw * 1.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(tx, baseY - th * 0.85, tw * 1.0, 0, Math.PI * 2);
      ctx.fill();
    } else if (zoneIndex % 3 === 1) {
      // Crystal pillars
      ctx.fillStyle = '#2a1a4a';
      ctx.fillRect(tx - tw / 3, baseY - th, tw * 0.6, th);
      ctx.fillStyle = '#4a3a7a';
      ctx.fillRect(tx - tw / 4, baseY - th, tw * 0.5, 8);
      // Crystal glow
      ctx.fillStyle = 'rgba(120,80,200,0.3)';
      ctx.beginPath();
      ctx.arc(tx, baseY - th, 6, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Lava pillars / ruins
      ctx.fillStyle = '#3a1a0a';
      ctx.fillRect(tx - tw / 3, baseY - th, tw * 0.6, th);
      // Ember glow
      if (i % 3 === 0) {
        ctx.fillStyle = 'rgba(255,100,20,0.3)';
        ctx.beginPath();
        ctx.arc(tx, baseY - th - 5, 4 + Math.sin(time * 0.05 + i) * 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  ctx.globalAlpha = 1;
}
