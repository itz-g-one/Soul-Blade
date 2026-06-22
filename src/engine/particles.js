// ============================================
// PARTICLE SYSTEM — Visual effects engine
// ============================================

const pool = [];
const active = [];
const MAX_PARTICLES = 500;

class Particle {
  constructor() { this.active = false; }

  init(x, y, vx, vy, color, life, size, gravity, glow) {
    this.x = x; this.y = y;
    this.vx = vx; this.vy = vy;
    this.color = color;
    this.life = this.maxLife = life;
    this.size = size;
    this.gravity = gravity;
    this.glow = glow;
    this.active = true;
    active.push(this);
  }

  update() {
    this.x += this.vx;
    this.vy += this.gravity;
    this.y += this.vy;
    this.vx *= 0.97;
    this.life--;
    if (this.life <= 0) {
      this.active = false;
    }
  }

  draw(ctx, camX, W) {
    const a = this.life / this.maxLife;
    const sz = this.size * a;
    const sx = this.x - camX;
    if (sx < -20 || sx > W + 20) return;
    ctx.globalAlpha = a;
    ctx.fillStyle = this.color;
    if (this.glow) {
      ctx.shadowBlur = 8;
      ctx.shadowColor = this.color;
    }
    ctx.beginPath();
    ctx.arc(sx, this.y, Math.max(0.5, sz), 0, Math.PI * 2);
    ctx.fill();
    if (this.glow) {
      ctx.shadowBlur = 0;
    }
  }
}

// Pre-allocate particle pool
for (let i = 0; i < MAX_PARTICLES; i++) {
  pool.push(new Particle());
}

function getParticle() {
  for (const p of pool) {
    if (!p.active) return p;
  }
  return null;
}

/**
 * Spawn a burst of particles.
 */
export function spawnParticles(x, y, color, count = 8, speed = 4, size = 3, life = 25, opts = {}) {
  const gravity = opts.gravity !== undefined ? opts.gravity : 0.15;
  const glow = opts.glow !== undefined ? opts.glow : true;
  const upward = opts.upward || 0;

  for (let i = 0; i < count; i++) {
    const p = getParticle();
    if (!p) return;
    const angle = Math.random() * Math.PI * 2;
    const s = (Math.random() * 0.6 + 0.4) * speed;
    p.init(
      x + (Math.random() - 0.5) * 4,
      y + (Math.random() - 0.5) * 4,
      Math.cos(angle) * s,
      Math.sin(angle) * s - upward,
      color, life + Math.random() * 10,
      size * (0.6 + Math.random() * 0.8),
      gravity, glow
    );
  }
}

/**
 * Spawn directional trail particles.
 */
export function spawnTrail(x, y, color, dirX = 0, dirY = 0) {
  const p = getParticle();
  if (!p) return;
  p.init(x, y, dirX + (Math.random() - 0.5) * 1.5, dirY + (Math.random() - 0.5) * 1.5,
    color, 12, 2, 0.02, true);
}

export function updateParticles() {
  for (let i = active.length - 1; i >= 0; i--) {
    const p = active[i];
    p.update();
    if (!p.active) {
      active.splice(i, 1);
    }
  }
}

export function drawParticles(ctx, camX, W) {
  ctx.save();
  for (const p of active) {
    p.draw(ctx, camX, W);
  }
  ctx.restore();
}

export function clearAllParticles() {
  for (const p of pool) p.active = false;
  active.length = 0;
}
