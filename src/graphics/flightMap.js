import atlas from "world-atlas/countries-110m.json";
import { feature } from "topojson-client";
import { clamp, ease } from "./shots.js";

// Planned CruzAir destinations, not a timetable. https://erbol.com.bo/node/50015
const cities = {
  VVI: [-63.14, -17.64, "Santa Cruz"],
  GRU: [-46.47, -23.43, "São Paulo"],
  ASU: [-57.52, -25.24, "Asunción"],
  EZE: [-58.54, -34.82, "Buenos Aires"],
  LPB: [-68.19, -16.51, "La Paz"],
  CBB: [-66.18, -17.42, "Cochabamba"],
  IQQ: [-70.18, -20.54, "Iquique"],
};
const stops = ["VVI", "GRU", "VVI", "ASU", "VVI", "EZE", "VVI", "GRU"];
const project = ([lon, lat]) => [(lon + 63.14) * 10, (-17.64 - lat) * 8];
const points = Object.fromEntries(
  Object.entries(cities).map(([code, coords]) => [code, project(coords)]),
);
const ns = "http://www.w3.org/2000/svg";
function element(parent, tag, attrs) {
  const node = document.createElementNS(ns, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  parent.append(node);
  return node;
}

export function createFlightMap(host) {
  const svg = element(host, "svg", { class: "flight-map" });
  host.prepend(svg);
  const ground = element(svg, "g", {});
  const countries = feature(atlas, atlas.objects.countries).features;
  for (const { geometry } of countries) {
    const polygons =
      geometry.type === "Polygon"
        ? [geometry.coordinates]
        : geometry.coordinates;
    const d = polygons
      .filter(([[[x, y]]]) => x > -100 && x < -28 && y < 27 && y > -60)
      .flatMap((poly) =>
        poly.map(
          (ring) =>
            "M" +
            ring
              .map((p) =>
                project(p)
                  .map((n) => n.toFixed(2))
                  .join(","),
              )
              .join("L") +
            "Z",
        ),
      )
      .join("");
    if (d) element(ground, "path", { d, class: "country" });
  }
  let grid = "";
  for (let i = -600; i <= 600; i += 50)
    grid += "M" + i + " -600v1200 M-600 " + i + "h1200 ";
  element(ground, "path", { d: grid, class: "graticule" });
  const routes = {};
  for (const [code, [x, y]] of Object.entries(points)) {
    if (code !== "VVI")
      routes[code] = element(ground, "path", {
        d: `M0 0 Q${x / 2} ${y / 2 - 42} ${x} ${y}`,
        class: "connection",
      });
    element(ground, "circle", { cx: x, cy: y, r: 1.65, fill: "#e7cf9e" });
  }
  const pin = element(svg, "g", { class: "map-pin" });
  const stem = element(pin, "line", {
    stroke: "#f7dca680",
    "stroke-dasharray": "2 4",
    y2: -14,
  });
  element(pin, "circle", { r: 12, stroke: "#efd5a480", fill: "#efd5a41a" });
  element(pin, "circle", { r: 4, fill: "#ffe2af" });
  const title = element(pin, "text", { y: 37 });
  const caption = element(pin, "text", { y: 57, class: "map-caption" });
  caption.textContent = "RUTAS PREVISTAS";
  let previous;
  function draw(w, h, cx, cy, mark, intro, progress, passed) {
    const key = [
      w,
      h,
      cx,
      cy,
      progress,
      passed,
      mark.crossing,
      mark.bridge,
    ].join("/");
    if (previous === key) return;
    previous = key;
    svg.style.opacity = ease(clamp((intro - 0.42) / 0.58));
    svg.style.setProperty("--ink", 0.12 + 0.64 * mark.bridge);
    const leg = mark.crossing < 0 ? passed : mark.crossing;
    const t = mark.crossing < 0 ? 0 : (1 + mark.side * (leg % 2 ? -1 : 1)) / 2;
    const from = stops[leg],
      to = stops[leg + 1] ?? from;
    const code = from === "VVI" ? to : from;
    const f = from === "VVI" ? t : 1 - t;
    const [x, y] = points[code];
    // Follow the same quadratic arc used for the route ink. Pull back
    // during each crossing, then descend towards the next airport.
    const scale = Math.min(w / 520, h / 380) * (1 - 0.42 * mark.bridge);
    const depth = 0.77 + 0.1 * Math.cos(progress * Math.PI);
    const altitude = Math.min(h * 0.215, w * 0.15);
    const py = cy + altitude * (1 - 0.32 * mark.bridge);
    stem.setAttribute("y1", -altitude * 0.76);
    stem.style.opacity = 1 - mark.bridge;
    ground.setAttribute(
      "transform",
      `translate(${cx} ${py}) scale(${scale} ${scale * depth}) translate(${-x * f} ${-y * f + 84 * f * (1 - f)})`,
    );
    for (const [id, path] of Object.entries(routes)) {
      path.classList.toggle("active", id === code);
    }
    pin.setAttribute("transform", `translate(${cx} ${py})`);
    title.style.opacity = caption.style.opacity = 1 - mark.bridge;
    const city = t < 0.5 ? from : to;
    if (title.dataset.code !== city) {
      title.dataset.code = city;
      title.textContent = city + "  ·  " + cities[city][2];
    }
  }
  return { draw, dispose: () => svg.remove() };
}
