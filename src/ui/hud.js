// ============================================
// HUD — Health, Mana, Stamina, Weapons, Score
// ============================================

import { WEAPONS } from '../entities/weapons.js';
import { ZONE_NAMES } from '../world/levels.js';

let _score = 0;

// Cached DOM references (resolved once at load)
const _els = {};
function el(id) {
  if (!(id in _els)) _els[id] = document.getElementById(id);
  return _els[id];
}

export function getScore() { return _score; }
export function addScore(n) { _score += n; updateScoreDisplay(); }
export function resetScore() { _score = 0; updateScoreDisplay(); }

function updateScoreDisplay() {
  const e = el('scoreDisplay');
  if (e) e.textContent = `SCORE: ${_score}`;
}

/**
 * Update all HUD bars from player state.
 */
export function updateHUD(player) {
  const hpBar = el('hpBar');
  const hpText = el('hpText');
  if (hpBar) hpBar.style.width = `${(player.hp / player.maxHp) * 100}%`;
  if (hpText) hpText.textContent = `${Math.ceil(player.hp)}/${player.maxHp}`;

  const mpBar = el('mpBar');
  const mpText = el('mpText');
  if (mpBar) mpBar.style.width = `${(player.mp / player.maxMp) * 100}%`;
  if (mpText) mpText.textContent = `${Math.ceil(player.mp)}/${player.maxMp}`;

  const stBar = el('stBar');
  if (stBar) stBar.style.width = `${(player.stamina / player.maxStamina) * 100}%`;

  const xpBar = el('xpBar');
  const xpText = el('xpText');
  if (xpBar) xpBar.style.width = `${(player.xp / player.xpToNext) * 100}%`;
  if (xpText) xpText.textContent = `Lv.${player.level}`;
}

/**
 * Highlight the active weapon slot.
 */
export function updateWeaponHUD(index) {
  for (let i = 0; i < 4; i++) {
    const slot = el(`wslot${i}`);
    if (slot) {
      slot.classList.toggle('active', i === index);
    }
  }
  const nameEl = el('weaponName');
  if (nameEl) nameEl.textContent = WEAPONS[index].name;
}

/**
 * Update combo display.
 */
export function updateCombo(count, timer) {
  const display = el('comboDisplay');
  const countEl = el('comboCount');
  const labelEl = el('comboLabel');
  if (!display) return;

  if (count >= 2 && timer > 0) {
    display.classList.add('visible');
    countEl.textContent = `${count}x`;
    labelEl.textContent = count >= 10 ? 'UNSTOPPABLE' : count >= 7 ? 'RAMPAGE' : count >= 5 ? 'FRENZY' : 'COMBO';
  } else {
    display.classList.remove('visible');
  }
}

/**
 * Show/hide/update boss health bar.
 */
export function showBossBar(name) {
  const bar = el('bossBar');
  const nameEl = el('bossName');
  if (bar) bar.classList.add('visible');
  if (nameEl) nameEl.textContent = name;
}

export function updateBossBar(ratio) {
  const inner = el('bossHpBar');
  if (inner) inner.style.width = `${Math.max(0, ratio * 100)}%`;
}

export function hideBossBar() {
  const bar = el('bossBar');
  if (bar) bar.classList.remove('visible');
}

/**
 * Update zone badge text.
 */
export function setZoneBadge(zoneIndex) {
  const e = el('zoneBadge');
  if (e) e.textContent = ZONE_NAMES[zoneIndex % 3];
}
