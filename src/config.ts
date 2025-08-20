export const Base = {
  width: 1000,
  height: 600,
};

export const DesktopScaleCap = {
  width: 1280,
  height: 768,
};

export const Move = {
  speed: 450,
  curvature: 0.25,
  minDistance: 8,
};

function randomColor() {
  return Math.floor(Math.random() * 0xffffff);
}
function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export const Anim = {
  size: randomInt(400, 500),
  frames: randomInt(5, 12),
  fps: randomInt(8, 16),
  petalCount: randomInt(5, 10),
  petalLength: 0.3 + Math.random() * 0.5,
};

export const Colors = {
  bg: 0x1b2333,
  accent: randomColor(),
  accent2: randomColor(),
};
