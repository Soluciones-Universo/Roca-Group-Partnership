export const clamp = (t) => Math.max(0, Math.min(1, t));
export const ease = (t) => t * t * (3 - 2 * t);

const rad = Math.PI / 180;
export const openingShot = {
  az: 155 * rad,
  el: -2 * rad,
  dist: 102,
  bank: -2 * rad,
  width: 0.69,
};
