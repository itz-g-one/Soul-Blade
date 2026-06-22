// ============================================
// MAIN — Entry point
// ============================================

import { initGame } from './engine/game.js';

window.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('gameCanvas');
  if (!canvas) {
    console.error('Canvas element not found!');
    return;
  }
  initGame(canvas);
});
