import * as T from "three";

// Two strips of tarmac with threshold markings, inset lights and a dashed centreline.
export function runway(arrival) {
  const canvas = document.createElement("canvas");
  canvas.width = 2048;
  canvas.height = 256;
  const g = canvas.getContext("2d");
  const surface = g.createLinearGradient(0, 0, 0, 256);
  surface.addColorStop(0, "#242734");
  surface.addColorStop(0.5, arrival ? "#48495a" : "#42444e");
  surface.addColorStop(1, "#171922");
  g.fillStyle = surface;
  g.fillRect(0, 0, 2048, 256);
  g.fillStyle = "#e5e1d6";
  for (let x = 0; x < 2048; x += 128) g.fillRect(x, 125, 68, 6);
  for (const y of [12, 241]) {
    g.fillStyle = "#b4bcc7";
    g.fillRect(0, y, 2048, 3);
    g.shadowBlur = 16;
    g.shadowColor = g.fillStyle = arrival ? "#99e4ff" : "#ffca77";
    for (let x = 0; x < 2048; x += 42) g.fillRect(x, y - 3, 6, 9);
    g.shadowBlur = 0;
  }
  g.fillStyle = "#e2ded4";
  for (let y = 36; y < 230; y += 16) g.fillRect(arrival ? 1210 : 810, y, 98, 9);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 8;
  const mesh = new T.Mesh(
    new T.PlaneGeometry(240, 30),
    new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = -5;
  return mesh;
}
