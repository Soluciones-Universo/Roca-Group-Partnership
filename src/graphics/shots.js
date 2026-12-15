export const clamp = (t) => Math.max(0, Math.min(1, t));
export const ease = (t) => t * t * (3 - 2 * t);

// Unwrapped azimuth, elevation, distance, bank and projected width.
// Integers frame the chapters, half steps track the jet across the aisle.
const keys = [
  [155, -2, 102, -2, 0.69],
  [107, -6, 61, -12, 0.51],
  [44, 9, 76, 6, 0.42], // History: climbing towards the reader
  [6, 5, 56, 5, 0.6], // A close port-side pass
  [-46, 13, 79, 8, 0.422], // Cruzair: cabin and engines
  [-99, 10, 59, -9, 0.56], // Follow the tail into the network
  [-148, 27, 74, -7, 0.413], // Neosur: look down past the wing
  [-182, 16, 65, -4, 0.57],
  [-220, 3, 69, 8, 0.428], // Cargo: below the wing
  [-269, 1, 52, 12, 0.59], // Head-on through the turn
  [-310, -7, 76, 3, 0.416], // Maintenance: rise from under the nacelle
  [-354, 22, 58, -8, 0.56],
  [-401, 65, 84, -4, 0.374], // Sourcing: survey from above
  [-448, 37, 64, 7, 0.55],
  [-493, 18, 80, 4, 0.411], // Overview: look back over the wing
  [-538, 10, 60, 4, 0.565],
  [-578, 6, 92, -4, 0.425], // Meeting: settle into a three-quarter view
];

export function shotAt(progress) {
  const end = keys.length - 1;
  const f = clamp((progress * 2) / end) * end;
  const j = Math.min(end - 1, Math.floor(f)),
    t = f - j;
  const [a, b, c, d] = [-1, 0, 1, 2].map(
    (k) => keys[Math.max(0, Math.min(end, j + k))],
  );
  const [az, el, dist, bank, width] = b.map((v, i) => {
    const u = j === 0 ? 0 : (c[i] - a[i]) / 2,
      w = j === end - 1 ? 0 : (d[i] - v) / 2;
    return (
      v +
      t * (u + t * (3 * (c[i] - v) - 2 * u - w + t * (2 * (v - c[i]) + u + w)))
    );
  });
  const rad = Math.PI / 180;
  return { az: az * rad, el: el * rad, dist, bank: bank * rad, width };
}

export function chapterAt(y, anchors, steps) {
  for (let i = 1; i < anchors.length; i++) {
    if (y > anchors[i]) continue;
    const t = clamp(
      (y - anchors[i - 1]) / Math.max(1, anchors[i] - anchors[i - 1]),
    );
    const start = steps?.[i - 1] ?? i - 1;
    return start + ((steps?.[i] ?? i) - start) * t;
  }
  return steps?.at(-1) ?? anchors.length - 1;
}

// Track real section boundaries. The lateral move follows native scroll
// exactly, while the camera may ease behind it without obscuring controls.
export function crossingAt(y, boundaries, height, mobile) {
  let side = -1;
  for (let i = 0; i < boundaries.length; i++) {
    const center = boundaries[i] - y;
    const relative = center / height;
    if (relative < 0.1) {
      side = -side;
      continue;
    }
    if (relative > 0.9) break;
    const t = clamp((0.9 - relative) / 0.8);
    // Begin the bank before moving across. The vertical arc levels
    // out while the jet passes the edge of the retiring panel.
    const sweep = mobile ? ease(t) : ease(clamp((t - 0.11) / 0.78));
    const edge = Math.min(t, 1 - t);
    const bridge = ease(clamp((edge - 0.125) / 0.34));
    return {
      side: side * (1 - 2 * sweep),
      bridge,
      // Follow the seam from below to above centre and level off at either end.
      vertical: mobile
        ? 0.48 + 0.056 * side * Math.sin(Math.PI * t)
        : 0.5 + 0.195 * Math.sin(2 * Math.PI * t) * ease(clamp(edge * 6)),
      crossing: i,
    };
  }
  return { side, bridge: 0, vertical: mobile ? 0.48 : 0.5, crossing: -1 };
}
