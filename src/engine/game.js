// ============================================
// GAME — Main loop, state machine, orchestrator
// ============================================

import { initInput, clearJustPressed } from './input.js';
import { initAudio } from './audio.js';
import { updateParticles, drawParticles, clearAllParticles } from './particles.js';
import { camera, initCamera, updateCamera, applyCameraShake } from './camera.js';
import { rectsOverlap } from './collision.js';

import { WORLD_WIDTH, GROUND_Y, buildLevelData, updateGroundY } from '../world/levels.js';
import { drawBackground } from '../world/background.js';
import { drawPlatforms } from '../world/tiles.js';
import { Item } from '../world/items.js';
import { Portal } from '../world/portal.js';

import { createPlayer, updatePlayer, drawPlayer, resetPlayer, attachPlayerMethods } from '../entities/player.js';
import { updateWeaponHUD, setZoneBadge, hideBossBar, resetScore, getScore } from '../ui/hud.js';
import { clearMessages, updateMessages, drawMessages } from '../ui/messages.js';
import { showMenu, hideOverlay, showGameOver, showVictory } from '../ui/screens.js';
import { createEnemy, updateEnemy, drawEnemy, attachEnemyMethods, checkMeleeHits } from '../entities/enemy.js';
import { createBoss, updateBoss, drawBoss, attachBossMethods } from '../entities/boss.js';
import { projectiles, updateProjectiles, drawProjectiles, clearProjectiles } from '../entities/projectiles.js';
import { playSound } from './audio.js';

// ============================================
// STATE
// ============================================
const State = { MENU: 0, PLAYING: 1, GAMEOVER: 2, VICTORY: 3, TRANSITION: 4 };
let state = State.MENU;
let time = 0;
let zoneIndex = 0;

// Fixed timestep (60 fps target)
const FIXED_DT = 1000 / 60;
let lastTimestamp = 0;
let accumulator = 0;

// World
let platforms = [];
let enemies = [];
let items = [];
let portal = null;
let boss = null;
let bossSpawned = false;
let levelComplete = false;

// Player
let player = null;

// Canvas
let canvas, ctx, W, H;

// Transition
let transAlpha = 0;
let transDir = 0;
let transCallback = null;

export function initGame(_canvas) {
  canvas = _canvas;
  ctx = canvas.getContext('2d');

  // Full viewport sizing
  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W;
    canvas.height = H;
    updateGroundY(H);
    initCamera(WORLD_WIDTH, W, H);
  }
  resize();
  window.addEventListener('resize', resize);

  initInput();

  player = createPlayer();

  // Wire up buttons
  document.getElementById('btnStart')?.addEventListener('click', startGame);
  document.getElementById('btnRetry')?.addEventListener('click', startGame);
  document.getElementById('btnMenu')?.addEventListener('click', () => {
    state = State.MENU;
    showMenu();
  });

  showMenu();
  requestAnimationFrame(loop);
}

function startGame() {
  initAudio();
  state = State.PLAYING;
  zoneIndex = 0;
  resetScore();

  player = createPlayer();
  loadZone(0);

  hideOverlay();
}

function loadZone(zi) {
  zoneIndex = zi;
  const data = buildLevelData(zi);

  platforms = data.platforms;
  enemies = [];
  items = [];
  clearProjectiles();
  clearAllParticles();
  clearMessages();
  bossSpawned = false;
  levelComplete = false;
  boss = null;
  hideBossBar();

  // Spawn enemies
  const camX_fn = () => camera.x;
  attachPlayerMethods(player, camX_fn);

  for (const spawn of data.enemySpawns) {
    const e = createEnemy(spawn.x, spawn.y, spawn.type, zi);
    attachEnemyMethods(e, player, items, camX_fn);
    enemies.push(e);
  }

  // Spawn items
  for (const sp of data.itemSpawns) {
    items.push(new Item(sp.x, sp.y, sp.type));
  }

  // Portal
  portal = new Portal(data.portalX, GROUND_Y);

  // Reset player position but keep stats
  resetPlayer(player);
  updateWeaponHUD(player.weaponIndex);
  setZoneBadge(zi);
}

// ============================================
// MAIN LOOP
// ============================================
function loop(timestamp) {
  if (!lastTimestamp) lastTimestamp = timestamp;
  let dt = timestamp - lastTimestamp;
  lastTimestamp = timestamp;

  // Clamp to prevent spiral of death (e.g. tab was backgrounded)
  if (dt > 100) dt = 100;

  accumulator += dt;

  // Fixed timestep: run update at 60fps regardless of display refresh rate
  while (accumulator >= FIXED_DT) {
    time++;
    update();
    clearJustPressed();
    accumulator -= FIXED_DT;
  }

  draw();
  requestAnimationFrame(loop);
}

function update() {
  if (state === State.PLAYING) {
    updatePlayer(player, platforms, time);

    // Enemies
    for (let i = enemies.length - 1; i >= 0; i--) {
      if (!updateEnemy(enemies[i], player, platforms, time, items)) {
        enemies.splice(i, 1);
      }
    }

    // Boss spawn — when player reaches ~80% of world
    if (!bossSpawned && player.x > WORLD_WIDTH * 0.78) {
      bossSpawned = true;
      const camX_fn = () => camera.x;
      boss = createBoss(WORLD_WIDTH - 300, zoneIndex);
      attachBossMethods(boss, player, camX_fn);
    }

    // Boss update
    if (boss) {
      const camX_fn = () => camera.x;
      if (!updateBoss(boss, player, platforms, enemies, items, time, camX_fn, zoneIndex)) {
        boss = null;
        levelComplete = true;
        portal.active = true;
      }
    }

    // Melee hit detection
    checkMeleeHits(player, enemies, boss, camera.x);

    // Projectiles
    updateProjectiles(player, enemies, boss, platforms, GROUND_Y);

    // Items
    for (let i = items.length - 1; i >= 0; i--) {
      items[i].update(time);
      // Collection check
      if (!items[i].collected &&
          Math.abs(player.x + player.w / 2 - items[i].x) < 22 &&
          Math.abs(player.y + player.h / 2 - items[i].visualY) < 22) {
        items[i].collect(player, camera.x);
      }
      if (items[i].collected) items.splice(i, 1);
    }

    // Portal
    portal.update(time);
    if (portal.active && !player.dead) {
      if (Math.abs(player.x + player.w / 2 - portal.x - portal.w / 2) < 30 &&
          Math.abs(player.y + player.h / 2 - portal.y - portal.h / 2) < 40) {
        if (zoneIndex < 2) {
          // Transition to next zone
          startTransition(() => {
            loadZone(zoneIndex + 1);
          });
          playSound('portal');
        } else {
          // Victory!
          state = State.VICTORY;
          showVictory(getScore(), player.level);
        }
      }
    }

    // Camera
    updateCamera(player.x, player.y);

    // Death
    if (player.dead && player.deathTimer > 60) {
      state = State.GAMEOVER;
      showGameOver(getScore(), player.level, zoneIndex);
    }
  }

  if (state === State.TRANSITION) {
    updateTransition();
  }

  updateParticles();
  updateMessages();
}

function draw() {
  ctx.clearRect(0, 0, W, H);

  if (state === State.MENU) {
    // Draw animated background for menu
    drawBackground(ctx, W, H, time * 0.3, 0, time);
    return;
  }

  ctx.save();
  applyCameraShake(ctx);

  // Background
  drawBackground(ctx, W, H, camera.x, zoneIndex, time);

  // Platforms
  drawPlatforms(ctx, platforms, camera.x, W, zoneIndex);

  // Portal
  portal.draw(ctx, camera.x, time, W);

  // Items
  for (const item of items) {
    item.draw(ctx, camera.x, time, W);
  }

  // Enemies
  for (const e of enemies) {
    drawEnemy(ctx, e, camera.x, time, W);
  }

  // Boss
  if (boss) drawBoss(ctx, boss, camera.x, time, W);

  // Player
  drawPlayer(ctx, player, camera.x, time);

  // Projectiles
  drawProjectiles(ctx, camera.x, W);

  // Particles
  drawParticles(ctx, camera.x, W);

  // Floating messages
  drawMessages(ctx);

  ctx.restore();

  // Transition overlay
  if (state === State.TRANSITION) {
    ctx.fillStyle = `rgba(0,0,0,${transAlpha})`;
    ctx.fillRect(0, 0, W, H);
  }
}

// ============================================
// TRANSITIONS
// ============================================
function startTransition(callback) {
  state = State.TRANSITION;
  transAlpha = 0;
  transDir = 1;
  transCallback = callback;
}

function updateTransition() {
  if (transDir === 1) {
    transAlpha += 0.035;
    if (transAlpha >= 1) {
      transDir = -1;
      if (transCallback) {
        transCallback();
        transCallback = null;
      }
    }
  } else {
    transAlpha -= 0.035;
    if (transAlpha <= 0) {
      transAlpha = 0;
      state = State.PLAYING;
    }
  }
}
