// ============================================
// SCREENS — Menu, GameOver, Victory overlays
// ============================================

/**
 * Show the main menu overlay.
 */
export function showMenu() {
  const overlay = document.getElementById('screenOverlay');
  const menu = document.getElementById('menuScreen');
  const go = document.getElementById('gameOverScreen');
  const vic = document.getElementById('victoryScreen');
  if (overlay) overlay.classList.remove('hidden');
  if (menu) menu.classList.remove('hidden');
  if (go) go.classList.add('hidden');
  if (vic) vic.classList.add('hidden');
}

/**
 * Hide the screen overlay (start game).
 */
export function hideOverlay() {
  const overlay = document.getElementById('screenOverlay');
  if (overlay) overlay.classList.add('hidden');
}

/**
 * Show game over screen with stats.
 */
export function showGameOver(score, level, zone) {
  const overlay = document.getElementById('screenOverlay');
  const menu = document.getElementById('menuScreen');
  const go = document.getElementById('gameOverScreen');
  const vic = document.getElementById('victoryScreen');
  if (overlay) overlay.classList.remove('hidden');
  if (menu) menu.classList.add('hidden');
  if (go) go.classList.remove('hidden');
  if (vic) vic.classList.add('hidden');

  const goScore = document.getElementById('goScore');
  const goLevel = document.getElementById('goLevel');
  const goZone = document.getElementById('goZone');
  if (goScore) goScore.textContent = score;
  if (goLevel) goLevel.textContent = level;
  if (goZone) goZone.textContent = zone + 1;
}

/**
 * Show victory screen with stats.
 */
export function showVictory(score, level) {
  const overlay = document.getElementById('screenOverlay');
  const menu = document.getElementById('menuScreen');
  const go = document.getElementById('gameOverScreen');
  const vic = document.getElementById('victoryScreen');
  if (overlay) overlay.classList.remove('hidden');
  if (menu) menu.classList.add('hidden');
  if (go) go.classList.add('hidden');
  if (vic) vic.classList.remove('hidden');

  const vScore = document.getElementById('vScore');
  const vLevel = document.getElementById('vLevel');
  if (vScore) vScore.textContent = score;
  if (vLevel) vLevel.textContent = level;
}
