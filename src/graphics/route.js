import { clamp, ease } from "./shots.js";

// Plot in page coordinates so the wake stays on the route as the page moves.
export function routeAt(scroll, width, height) {
  const t = scroll / height;
  const phase = t * 2.65;
  const x = width * (0.5 - 0.333 * Math.sin(phase));
  const y = scroll + height * (0.25 + 0.44 * Math.sin(t * 0.97) ** 2);
  const dx = ((-0.333 * 2.65 * width) / height) * Math.cos(phase);
  const dy = 1 + 0.44 * 0.97 * Math.sin(t * 1.94);
  return { x, y, heading: Math.atan2(dy, -dx) };
}

export function traceRoute(host) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.classList.add("wake");
  const trails = [-1, 1].map(() => {
    const path = document.createElementNS(ns, "path");
    svg.append(path);
    return path;
  });
  host.prepend(svg);
  let previous;
  function draw(scroll, w, h, size, finish) {
    const key = [scroll, w, h, finish].join("/");
    if (previous === key) return;
    previous = key;
    const route = routeAt(scroll, w, h);
    const fade =
      ease(clamp((scroll / h - 0.32) / 0.36)) *
      (1 - ease(clamp(finish / 0.22)));
    svg.style.opacity = fade;
    if (fade) {
      const paths = ["", ""];
      for (let i = 0; i <= 64; i++) {
        const step = scroll - (i / 64) * h;
        const { x, y, heading } = routeAt(step, w, h);
        const offset = size * (0.15 + 0.001 * i);
        for (const j of [0, 1]) {
          const d = j ? offset : -offset;
          const px = x + Math.sin(heading) * d;
          const py = y - scroll + Math.cos(heading) * d;
          paths[j] += (i ? "L" : "M") + px.toFixed(1) + " " + py.toFixed(1);
        }
        if (y < scroll - size || step < 0) break;
      }
      trails.forEach((path, j) => path.setAttribute("d", paths[j]));
      svg.style.setProperty("--tail", route.y - scroll + "px");
    }
  }
  return { draw, dispose: () => svg.remove() };
}
