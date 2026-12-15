import { createChoreography } from "./choreography";
import { routeAt, traceRoute } from "./route";
import * as T from "three";
import { buildJet } from "./jet";
import { crossingAt, chapterAt, shotAt, clamp, ease } from "./shots";

// A high dynamic range sky with a warm western horizon and a darker ground
// hemisphere. The convolution is generated once and shared by the whole jet.
function reflections(renderer) {
  const w = 256,
    h = 128,
    pixels = new Float32Array(w * h * 4);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const y = (j / h - 0.5) * Math.PI,
        x = (i / w - 0.5) * Math.PI * 2;
      const sky = clamp(y * 9 + 0.5),
        band = Math.exp(-Math.abs(y - 0.07) * 5);
      const glow = Math.exp(-((x - 1.9) ** 2 + (y - 0.25) ** 2) * 9) * 11;
      const p = 4 * (j * w + i);
      pixels[p] = 0.055 + 0.24 * sky + 0.86 * band + glow;
      pixels[p + 1] = 0.1 + 0.46 * sky + 0.55 * band + glow * 0.76;
      pixels[p + 2] = 0.12 + 0.68 * sky + 0.23 * band + glow * 0.49;
      pixels[p + 3] = 1;
    }
  const texture = new T.DataTexture(pixels, w, h, T.RGBAFormat, T.FloatType);
  texture.mapping = T.EquirectangularReflectionMapping;
  texture.needsUpdate = true;
  const generator = new T.PMREMGenerator(renderer);
  const result = generator.fromEquirectangular(texture);
  generator.dispose();
  texture.dispose();
  return result;
}

export function fly(host, art) {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2", { antialias: true, alpha: true });
  if (!context) return;
  const renderer = new T.WebGLRenderer({
    canvas,
    context,
    alpha: true,
    antialias: true,
  });
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(36, 1, 0.6, 260);
  const plane = buildJet(art);
  const fans = plane.children.filter((c) => c.name === "fan");
  const environment = reflections(renderer);
  scene.environment = environment.texture;
  const sky = new T.HemisphereLight(0xd8efff, 0x637893, 1);
  scene.add(plane, sky);
  function sun(color, x, y, z) {
    const light = new T.DirectionalLight(color, 1);
    light.position.set(x, y, z);
    scene.add(light);
    return light;
  }
  const key = sun(0xfff1da, 24, 32, -18);
  const rim = sun(0xe3ebff, -18, 12, 24);
  const fill = sun(0xaab7cc, -16, 7, -25);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  key.castShadow = true;
  Object.assign(key.shadow.camera, {
    left: -24,
    right: 24,
    top: 24,
    bottom: -24,
    near: 1,
    far: 85,
  });
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.normalBias = 0.035;
  // Only the fans animate in world space. Cache the self-shadow of the airframe.
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  plane.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = !o.isInstancedMesh;
      o.receiveShadow = true;
    }
  });
  renderer.toneMapping = T.AgXToneMapping;
  renderer.toneMappingExposure = 0.91;
  renderer.autoClear = false;
  const wakeTrail = traceRoute(host);
  let flightMap,
    mapLoading = false;
  host.append(canvas);
  const hero = document.getElementById("inicio");
  const finale = document.querySelector(".final-flight");
  const chapters = [...document.querySelectorAll("main section")];
  const network = document.getElementById("neosur");
  let networkStart;
  const choreography = createChoreography(chapters);
  const origin = new T.Vector3();
  // Project the extreme points of the nose, winglets, engines and tail.
  // Fit their envelope instead of resizing a rectangular canvas on scroll.
  const bounds = [];
  for (const sign of [-1, 1]) {
    for (const [x, y, z] of [
      [19, -0.5, 0],
      [14, 2, 1],
      [-19, 1, 0],
      [-17.55, 7.25, 0],
      [-15.55, 7.25, 0],
      [-17.65, 1.9, 6.7],
      [-6.15, 3.16, 18.05],
      [-5, 1.22, 17.5],
      [4.24, -3.5, 5.86],
      [4.24, -2.25, 7.18],
      [-1, -3.2, 5.86],
      [-5, 2.2, 0],
    ]) {
      bounds.push(new T.Vector3(x, y, z * sign));
    }
  }
  const temp = new T.Vector3();
  let w,
    h,
    anchors,
    steps,
    boundaries,
    heroHeight,
    endScroll,
    finalY,
    raf,
    prev = 0,
    px = 0,
    py = 0,
    mx = 0,
    my = 0,
    scroll = scrollY,
    stopped = false;
  function wake() {
    if (!raf && !stopped && !document.hidden) raf = requestAnimationFrame(draw);
  }
  function measure() {
    heroHeight = hero.offsetHeight;
    networkStart = network.getBoundingClientRect().top + scrollY;
    if (w <= 820) {
      endScroll = document.documentElement.scrollHeight - h;
      finalY =
        finale.getBoundingClientRect().top +
        scrollY +
        finale.offsetHeight / 2 -
        endScroll;
      wake();
      return;
    }
    choreography.measure(h);
    const focus = h * 0.5;
    boundaries = chapters.slice(2).map((el) => el.offsetTop);
    // Align the orbit to the point where each layer is fully open, even
    // when a disclosure opens or a demo changes height.
    anchors = [0, heroHeight * 0.38];
    steps = [0, 0.5];
    for (const [i, el] of chapters.entries()) {
      if (!i) continue;
      if (i === 1) {
        anchors.push(el.offsetTop + el.offsetHeight * 0.5 - focus);
        steps.push(1);
      } else {
        const [copy, demo] = choreography.landmarks(el);
        anchors.push(el.offsetTop - focus, copy, demo);
        steps.push(i - 0.5, i - 0.155, i + 0.16);
      }
    }
    wake();
  }
  function layout() {
    const wasDesktop = w > 820;
    w = document.documentElement.clientWidth;
    if (wasDesktop && w <= 820) choreography.dispose();
    h = innerHeight;
    renderer.setPixelRatio(
      Math.min(devicePixelRatio, 2, Math.sqrt(2400000 / (w * h))),
    );
    renderer.setSize(w, h, false);
    measure();
    if (w > 820 && !mapLoading) {
      mapLoading = true;
      import("./flightMap")
        .then(({ createFlightMap }) => {
          if (!stopped) flightMap = createFlightMap(host);
        })
        .catch((error) => console.warn("Flight map unavailable", error));
    }
  }
  function move(e) {
    if (e.pointerType === "touch") return;
    mx = (e.clientX / w - 0.5) * 0.126;
    my = (e.clientY / h - 0.5) * 0.049;
    wake();
  }
  const observer = new ResizeObserver(measure);
  observer.observe(finale.parentElement);
  chapters.forEach((el) => observer.observe(el));
  document
    .querySelectorAll(".beat > *, .story")
    .forEach((el) => observer.observe(el));
  const reset = () => {
    mx = my = 0;
    wake();
  };
  function draw(ms) {
    raf = 0;
    if (stopped || !w || !h) return;
    const delta = Math.min(100, ms - prev);
    if (delta < 31 && Math.abs(scroll - scrollY) < 0.4) {
      wake();
      return;
    }
    prev = ms;
    scroll += (scrollY - scroll) * (1 - Math.exp(-delta / 66));
    if (Math.abs(scrollY - scroll) < 0.35) scroll = scrollY;
    px += (mx - px) * 0.1;
    py += (my - py) * 0.1;
    const time = ms / 1000;
    const mobile = w <= 820;
    const progress = mobile ? 0 : chapterAt(scroll, anchors, steps);
    // From the river dolphin to the macaw as the route network takes flight.
    plane.userData.setLivery(
      ease(clamp((scroll + h * 0.95 - networkStart) / (h * 0.9))),
    );
    // Reverse the opening camera move as the last stretch of runway enters.
    const finish = mobile
      ? clamp(1 - (endScroll - scroll) / (heroHeight * 0.46))
      : 0;
    const intro =
      ease(clamp(scroll / (heroHeight * (mobile ? 0.46 : 0.68)))) *
      (1 - ease(finish));
    const reveal = 1 - ease(clamp(scroll / (heroHeight * 0.245)));
    let { az, el, dist, bank, width } = shotAt(progress);
    const mark = mobile ? null : crossingAt(scrollY, boundaries, h, false);
    const size = Math.min(w * 0.32, h * 0.2, 182);
    let cx, cy;
    if (mobile) {
      const route = routeAt(scroll, w, heroHeight);
      const approach = ease(clamp(finish / 0.85));
      cx = route.x + (w / 2 - route.x) * approach;
      cy = (route.y - scroll) * (1 - approach) + finalY * approach;
      // The nose points along +X. Look down from the port side, then
      // rotate the view to follow the tangent of the ground track.
      az += (Math.PI - az) * intro;
      el += (1.48 - el) * intro;
      bank += (route.heading - bank) * intro;
      wakeTrail.draw(scroll, w, heroHeight, size, finish);
      host.style.setProperty(
        "--flight",
        1 -
          0.68 *
            ease(clamp(scroll / (heroHeight * 0.14))) *
            (1 - ease(clamp((finish - 0.65) / 0.35))),
      );
    } else {
      choreography.render(scroll, bank);
      cx = w * (0.5 + mark.side * 0.355 * intro);
      cy =
        0.337 * heroHeight * (1 - intro) +
        h * (mark.vertical - 0.05 * (1 - mark.bridge)) * intro;
      const passed = boundaries.filter((y) => y < scrollY + h * 0.1).length;
      flightMap?.draw(w, h, cx, cy, mark, intro, progress, passed);
    }
    const skyShift = 0.5 + 0.5 * Math.sin(az - 1.9);
    host.style.setProperty("--cx", cx + "px");
    host.style.setProperty("--cy", cy + "px");
    host.style.setProperty("--deck", heroHeight * 0.5 + "px");
    host.style.setProperty("--strength", reveal);
    hero.style.setProperty("--intro", reveal);
    hero.style.setProperty(
      "--rise",
      Math.min(scroll, heroHeight * 0.4) * 0.83 + "px",
    );
    hero.inert = !mobile && reveal === 0 && scrollY > heroHeight * 0.26;
    for (const fan of fans) fan.rotation.x = time * 6.5;
    camera.position.setFromSphericalCoords(
      dist,
      Math.PI / 2 - el - py - 0.008 * Math.sin(time * 0.69),
      az + px + 0.012 * Math.sin(time * 0.62),
    );
    camera.lookAt(origin);
    camera.rotateZ(-bank - 0.007 * Math.sin(time * 0.65));
    camera.updateMatrixWorld();
    let left = Infinity,
      right = -Infinity,
      bottom = Infinity,
      top = -Infinity;
    for (const point of bounds) {
      temp.copy(point).applyMatrix4(camera.matrixWorldInverse);
      const x = -temp.x / temp.z,
        y = -temp.y / temp.z;
      left = Math.min(left, x);
      right = Math.max(right, x);
      bottom = Math.min(bottom, y);
      top = Math.max(top, y);
    }
    const span = mobile
      ? Math.min(w * 0.93, 590) * (1 - intro) + size * intro
      : w * Math.min(width, 0.247 + 0.26 * mark.bridge + 0.443 * (1 - intro));
    const maxWidth = Math.min(
      span,
      2 * Math.min(cx, w - cx) - w * (mobile ? 0.094 : 0.04),
    );
    let maxHeight = mobile
      ? heroHeight * 0.228 * (1 - intro) + size * intro
      : heroHeight * 0.32 * (1 - intro) +
        h * (0.36 + 0.18 * mark.bridge) * intro;
    if (!mobile && mark.crossing !== -1) {
      const seam = boundaries[mark.crossing] - scrollY;
      const reach = Math.abs(mark.side) * 0.355 - 0.21;
      // As soon as a wing approaches the other column, fit the silhouette
      // inside the shared vertical padding. Ease in while still on our side.
      const contact = ease(clamp((maxWidth / (2 * w) - reach + 0.02) / 0.038));
      const clearance = Math.max(0.15 * h, 0.49 * h - 2 * Math.abs(seam - cy));
      maxHeight += (Math.min(maxHeight, clearance) - maxHeight) * contact;
    }
    const focal = Math.min(
      maxWidth / (right - left),
      maxHeight / (top - bottom),
    );
    camera.fov = (Math.atan(h / (2 * focal)) * 360) / Math.PI;
    camera.setViewOffset(
      w,
      h,
      w / 2 - cx + (focal * (right + left)) / 2,
      h / 2 - cy - (focal * (top + bottom)) / 2,
      w,
      h,
    );
    plane.userData.cabin.emissiveIntensity = 0.06 + 0.26 * intro * skyShift;
    for (const light of plane.userData.lights) light.material.opacity = 0.18;
    key.intensity = 2.95 + 0.26 * skyShift;
    rim.intensity = 3.2;
    fill.intensity = 0.37;
    sky.intensity = 0.47;
    scene.environmentIntensity = 0.33;
    renderer.clear();
    renderer.render(scene, camera);
    host.classList.add("ready");
    wake();
  }
  function stop() {
    if (stopped) return;
    stopped = true;
    cancelAnimationFrame(raf);
    observer.disconnect();
    choreography.dispose();
    window.removeEventListener("scroll", wake);
    window.removeEventListener("resize", layout);
    window.removeEventListener("pointermove", move);
    document.removeEventListener("pointerleave", reset);
    hero.style.removeProperty("--intro");
    hero.style.removeProperty("--rise");
    hero.inert = false;
    document.removeEventListener("visibilitychange", wake);
    host.removeAttribute("style");
    host.classList.remove("ready");
    host.classList.add("static");
    flightMap?.dispose();
    wakeTrail.dispose();
    canvas.remove();
    plane.traverse((obj) => {
      obj.geometry?.dispose();
      obj.material?.map?.dispose();
      obj.material?.emissiveMap?.dispose();
      obj.material?.dispose();
      if (obj.isInstancedMesh) obj.dispose();
    });
    key.shadow.dispose();
    environment.dispose();
    renderer.dispose();
  }
  canvas.addEventListener("webglcontextlost", stop, { once: true });
  document.addEventListener("visibilitychange", wake);
  window.addEventListener("scroll", wake, { passive: true });
  window.addEventListener("resize", layout);
  window.addEventListener("pointermove", move);
  document.addEventListener("pointerleave", reset);
  layout();
  return stop;
}
