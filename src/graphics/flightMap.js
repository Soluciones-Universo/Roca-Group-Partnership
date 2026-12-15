import atlas from "world-atlas/countries-110m.json";
import { feature } from "topojson-client";
import { clamp, ease } from "./shots.js";

import { cities, airports, project } from "./navigation.js";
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
  const chart = element(svg, "g", { class: "chart" });
  const ground = element(chart, "g", {});
  const countries = feature(atlas, atlas.objects.countries).features;
  for (const { geometry } of countries) {
    const polygons =
      geometry.type === "Polygon"
        ? [geometry.coordinates]
        : geometry.coordinates;
    const d = polygons
      .filter(([[[x, y]]]) => x > -83 && x < -32 && y < 13 && y > -57)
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
  for (const [code, [x, y]] of Object.entries(airports)) {
    if (code !== "VVI")
      element(ground, "path", { class: "connection", d: `M0 0L${x} ${y}` });
  }
  const arc = element(ground, "path", { class: "connection active" });
  const pins = Object.entries(airports).map(([code, [x, y]]) => {
    const pin = element(chart, "g", { class: "map-pin" });
    const leader = element(pin, "line", { stroke: "#efd5a48c" });
    element(pin, "circle", { r: 7, stroke: "#efd5a480", fill: "#191d27" });
    element(pin, "circle", { r: 3, fill: "#ffe2af" });
    const title = element(pin, "text", {
      "data-code": code,
      y: 4,
      "text-anchor": code === "GRU" ? "start" : "end",
    });
    title.textContent = code;
    return { code, pin, leader, title, x, y };
  });
  const info = element(svg, "g", { class: "route-info" });
  const caption = element(info, "text", { y: -66, class: "map-caption" });
  caption.textContent = "RUTA PREVISTA";
  const route = element(info, "text", { class: "route-codes" });
  const names = element(info, "text", { y: 34 });
  element(info, "line", {
    x1: -85,
    x2: 85,
    y1: 64,
    y2: 64,
    stroke: "#ffffff35",
  });
  const progress = element(info, "line", {
    x1: -85,
    y1: 64,
    y2: 64,
    stroke: "#efd5a4",
    "stroke-width": 2,
  });
  let previous, previousLeg, size;
  function draw(w, h, track, intro) {
    const { ox, oy, scale, position, leg, from, to, t, path } = track;
    const key = [w, h, position, intro].join("/");
    if (previous === key) return;
    previous = key;
    svg.style.opacity = ease(clamp((intro - 0.42) / 0.58));
    chart.setAttribute("transform", `translate(${ox} ${oy})`);
    if (size !== w + "/" + h) {
      size = w + "/" + h;
      ground.setAttribute("transform", `scale(${scale})`);
      for (const { pin, leader, title, code, x, y } of pins) {
        const direction = code === "GRU" ? 1 : -1;
        const offset = direction * 22;
        leader.setAttribute("x2", offset);
        title.setAttribute("x", offset + direction * 5);
        pin.setAttribute("transform", `translate(${scale * x} ${scale * y})`);
      }
      info.setAttribute(
        "transform",
        `translate(${w * 0.15} ${h * 0.5}) scale(${Math.min(1.15, w / 1100)})`,
      );
    }
    if (previousLeg !== leg) {
      previousLeg = leg;
      arc.setAttribute("d", path);
      route.textContent = from + " → " + to;
      names.textContent = cities[from][2] + " · " + cities[to][2];
    }
    progress.setAttribute("x2", -85 + 170 * ease(t));
    for (const { pin, code, x, y } of pins) {
      pin.classList.toggle("nearest", code === (t < 0.5 ? from : to));
      const px = ox + scale * x,
        py = oy + scale * y;
      const proximity = Math.hypot(px - track.x, py - track.y);
      const clear = ease(
        clamp((proximity - track.span * 0.45) / (track.span * 0.28)),
      );
      const margin = ease(clamp((Math.abs(px / w - 0.5) - 0.21) / 0.055));
      pin.style.opacity =
        clear * margin * (code === from || code === to ? 1 : 0.46);
    }
  }
  return { draw, dispose: () => svg.remove() };
}
