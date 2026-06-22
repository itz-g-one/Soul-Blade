// ============================================
// CAMERA — Smooth follow with shake & parallax
// ============================================

export const camera = {
  x: 0,
  y: 0,
  shakeIntensity: 0,
  shakeDuration: 0,
  _shakeOffX: 0,
  _shakeOffY: 0,
};

let worldW = 4000;
let viewW = 800;
let viewH = 480;

export function initCamera(ww, vw, vh) {
  worldW = ww;
  viewW = vw;
  viewH = vh;
}

export function updateCamera(targetX, targetY) {
  // Smooth follow
  const tx = targetX - viewW / 2.5;
  const ty = targetY - viewH / 2;
  camera.x += (tx - camera.x) * 0.08;
  camera.y += (ty - camera.y) * 0.06;

  // Clamp to world bounds
  camera.x = Math.max(0, Math.min(camera.x, worldW - viewW));
  camera.y = Math.max(-50, Math.min(camera.y, 100));

  // Screen shake
  if (camera.shakeDuration > 0) {
    camera.shakeDuration--;
    camera._shakeOffX = (Math.random() - 0.5) * camera.shakeIntensity * 2;
    camera._shakeOffY = (Math.random() - 0.5) * camera.shakeIntensity * 2;
    camera.shakeIntensity *= 0.88;
  } else {
    camera._shakeOffX = 0;
    camera._shakeOffY = 0;
  }
}

export function shakeCamera(intensity, duration) {
  camera.shakeIntensity = Math.max(camera.shakeIntensity, intensity);
  camera.shakeDuration = Math.max(camera.shakeDuration, duration);
}

export function applyCameraShake(ctx) {
  if (camera._shakeOffX || camera._shakeOffY) {
    ctx.translate(camera._shakeOffX, camera._shakeOffY);
  }
}
