import { cities } from "../domain/navigation";
import { Vector3 } from "three";
import atlas from "world-atlas/countries-110m.json";
import { mesh } from "topojson-client";

const rad = Math.PI / 180;
function point([x, y]) {
  return new Vector3()
    .setFromSphericalCoords(1, (90 - y) * rad, (x + 62) * rad)
    .applyAxisAngle(new Vector3(1, 0, 0), 10 * rad);
}
export function init(host, reduced) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1100;
  host.append(canvas);
  const c = canvas.getContext("2d");
  c.translate(550, 550);
  const lines = mesh(atlas, atlas.objects.countries).coordinates.map((line) =>
    line.map(point),
  );
  for (let i = -90; i < 90; i += 10)
    lines.push(Array.from({ length: 361 }, (_, j) => point([j, i])));
  for (let i = 0; i < 360; i += 10)
    lines.push(Array.from({ length: 181 }, (_, j) => point([i, j - 90])));
  const origin = point(cities.VVI);
  const codes = ["GRU", "EZE", "MIA", "MAD"];
  const ends = codes.map((code) => point(cities[code]));
  let index = 0,
    target = 0,
    angle = reduced ? 0 : -0.85,
    frame,
    visible = false;
  const gradient = c.createRadialGradient(-170, -190, 10, 0, 0, 500);
  gradient.addColorStop(0, "#525564");
  gradient.addColorStop(0.87, "#171a23");
  gradient.addColorStop(1, "#6a6a74");
  function draw(time) {
    c.clearRect(-550, -550, 1100, 1100);
    const reveal = reduced
      ? 1
      : Number(host.style.getPropertyValue("--orbit-reveal") || 1);
    const longitude = angle - 0.72 * (1 - reveal);
    const a = Math.cos(longitude),
      b = Math.sin(longitude);
    function project(v) {
      const z = v.z * a - v.x * b,
        k = 1704 / (3.9 - z);
      return [(v.x * a + v.z * b) * k, -v.y * k, z];
    }
    c.beginPath();
    c.arc(0, 0, 452, 0, 2 * Math.PI);
    c.fillStyle = gradient;
    c.shadowColor = "#b7b9c8";
    c.shadowBlur = 34;
    c.fill();
    c.shadowBlur = 0;
    c.save();
    c.clip();
    lines.forEach((line, i) => {
      c.beginPath();
      let pen = false;
      for (const v of line) {
        const [x, y, z] = project(v);
        if (z < 0.257) {
          pen = false;
          continue;
        }
        if (pen) c.lineTo(x, y);
        else c.moveTo(x, y);
        pen = true;
      }
      c.lineWidth = i < lines.length - 54 ? 2 : 1;
      c.strokeStyle = i < lines.length - 54 ? "#ece5d899" : "#cdcfdb38";
      c.stroke();
    });
    c.restore();
    for (const [i, dest] of ends.entries()) {
      c.beginPath();
      for (let j = 0; j <= Math.round(80 * reveal); j++) {
        const t = j / 80;
        const [x, y] = project(
          origin
            .clone()
            .lerp(dest, t)
            .normalize()
            .multiplyScalar(1 + 0.32 * Math.sin(t * Math.PI)),
        );
        c.lineTo(
          x + 55 * Math.sin(t * Math.PI),
          y - 58 * Math.sin(t * Math.PI),
        );
      }
      c.lineWidth = i === index ? 5 : 2;
      c.strokeStyle = i === index ? "#fff1c9" : "#dddce480";
      c.setLineDash(i === index ? [12, 6] : []);
      c.lineDashOffset = -time / 32;
      c.stroke();
      c.setLineDash([]);
    }
    [origin, ...ends].forEach((p, i) => {
      const [x, y] = project(p);
      c.fillStyle = "white";
      c.font = "bold 35px sans-serif";
      c.beginPath();
      c.arc(x, y, 9, 0, Math.PI * 2);
      c.fill();
      c.fillText(["VVI", ...codes][i], x + (i ? 16 : -83), y + 8);
    });
  }
  function tick(t) {
    angle += (target - angle) * 0.045;
    draw(t);
    if (visible && !reduced) frame = requestAnimationFrame(tick);
  }
  const observer = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    cancelAnimationFrame(frame);
    if (visible) frame = requestAnimationFrame(tick);
  });
  observer.observe(host);
  host.onpointermove = (e) => {
    if (!reduced) target = (e.offsetX / host.clientWidth - 0.5) * 0.74;
  };
  host.onpointerleave = () => (target = 0);
  return {
    select(i) {
      index = i;
      target = i ? -0.24 : -0.35;
      draw(0);
    },
    dispose() {
      observer.disconnect();
      cancelAnimationFrame(frame);
      canvas.remove();
      host.onpointermove = host.onpointerleave = null;
    },
  };
}
