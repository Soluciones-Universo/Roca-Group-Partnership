export const clamp = (t) => Math.max(0, Math.min(1, t));
export const ease = (t) => t * t * (3 - 2 * t);

const rad = Math.PI / 180;
export const openingShot = {
  az: 155 * rad,
  el: 0.085,
  dist: 102,
  bank: 0,
  width: 0.69,
};
