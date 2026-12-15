import { clamp, ease } from "./shots.js";

// Spend the reading portion of each chapter rounding the airport, and
// traverse the long part of each leg in the whitespace between chapters.
export function flightPosition(scroll, boundaries, height) {
  const radius = 0.46 * height;
  let start = 0;
  for (const [i, boundary] of boundaries.entries()) {
    const middle = boundary - height / 2;
    const before = middle - radius;
    if (scroll < before) {
      const t = clamp((scroll - start) / Math.max(1, before - start));
      return i + (i ? 0.28 * (2 * t - 1) : 0.28 * t);
    }
    if (scroll <= middle + radius)
      return i + 0.28 + 0.44 * ease((scroll - before) / (2 * radius));
    start = middle + radius;
  }
  return (
    boundaries.length - 0.28 + 0.28 * ease(clamp((scroll - start) / height))
  );
}

// Illustrative itinerary only. Coordinates are longitude, latitude.
export const cities = {
  VVI: [-63.14, -17.64, "Santa Cruz"],
  MIA: [-80.29, 25.8, "Miami"],
  MAD: [-3.57, 40.47, "Madrid"],
  GRU: [-46.47, -23.43, "São Paulo"],
  ASU: [-57.52, -25.24, "Asunción"],
  EZE: [-58.54, -34.82, "Buenos Aires"],
};
const stops = ["VVI", "GRU", "ASU", "EZE", "VVI", "MIA", "VVI", "MAD"];

// Azimuthal equidistant projection centered on Viru Viru. Radial lines
// retain the initial great-circle bearing and distance from the hub.
const rad = Math.PI / 180;
const lat0 = cities.VVI[1] * rad;
export function project([lon, lat]) {
  const d = (lon - cities.VVI[0]) * rad,
    phi = lat * rad;
  const east = Math.cos(phi) * Math.sin(d);
  const north =
    Math.cos(lat0) * Math.sin(phi) -
    Math.sin(lat0) * Math.cos(phi) * Math.cos(d);
  const sinC = Math.hypot(east, north);
  const cosC =
    Math.sin(lat0) * Math.sin(phi) +
    Math.cos(lat0) * Math.cos(phi) * Math.cos(d);
  const k = sinC ? Math.atan2(sinC, cosC) / sinC / rad : 1;
  return [k * east, -k * north];
}
export const airports = Object.fromEntries(
  Object.entries(cities).map(([id, city]) => [id, project(city)]),
);

export function trackAt(position, w, h) {
  const leg = Math.min(Math.floor(position), stops.length - 2);
  const from = stops[leg],
    to = stops[leg + 1];
  const [x0, y0] = airports[from],
    [x1, y1] = airports[to];
  // A slight offset separates the two directions. Tangents match at
  // every stop, including the change of destination over Santa Cruz.
  const bend = (leg % 2 ? -1 : 1) * Math.hypot(x1 - x0, y1 - y0) * 0.085;
  const slope = 0.65;
  const t = position - leg;
  const offset = 3 * t * (1 - t) * bend;
  const dx = x1 - x0,
    dy = y1 - y0;
  // Pan the north-up chart beneath the aircraft. Keep the reading column
  // clear while retaining the projected trajectory relative to the ground.
  const groundX = x0 + dx * ease(t) + offset;
  const groundY = y0 + dy * ease(t) + slope * offset;
  const scale = Math.max(w / 55, h / 60);
  const x = w * (0.84 + 0.024 * Math.tanh(groundX / 17));
  const y = h * (0.5 + 0.225 * Math.tanh(groundY / 24));
  const ox = x - scale * groundX,
    oy = y - scale * groundY;
  const tangent = 3 * (1 - 2 * t) * bend;
  return {
    from,
    to,
    t,
    leg,
    position,
    span: Math.min(
      0.255 * w,
      2 * (x - w * 0.706),
      2 * Math.min(x, w - x) - 0.034 * w,
      h * 0.48,
    ),
    scale,
    ox,
    oy,
    path: `M${x0} ${y0} C${x0 + bend} ${y0 + slope * bend} ${x1 + bend} ${y1 + slope * bend} ${x1} ${y1}`,
    x,
    y,
    heading: Math.atan2(
      6 * t * (1 - t) * dy + slope * tangent,
      6 * t * (1 - t) * dx + tangent,
    ),
  };
}
