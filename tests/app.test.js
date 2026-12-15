import { routeAt } from "../src/features/flight/domain/route.js";
import { flightPosition, trackAt } from "../src/features/flight/domain/navigation.js";
import { chromium } from "playwright";
import { spawn } from "node:child_process";
import assert from "node:assert/strict";
import { once } from "node:events";
import { readFileSync } from "node:fs";
const server = spawn(process.execPath, ["server/index.js"], {
  env: { ...process.env, PORT: 5178 },
  stdio: ["ignore", "pipe", "inherit"],
});
const dev = spawn(process.execPath, ["server/index.js", "--dev"], {
  env: { ...process.env, PORT: 5179 },
  stdio: ["ignore", "pipe", "inherit"],
});
let browser;
try {
  await Promise.all([server, dev].map((s) => once(s.stdout, "data")));
  for (const port of [5178, 5179]) {
    const url = "http://127.0.0.1:" + port;
    assert.equal((await fetch(url)).status, 200);
    const pdf = await fetch(url + "/sumario.pdf");
    assert.equal(pdf.status, 200);
    assert.match(pdf.headers.get("content-type"), /^application\/pdf\b/);
    assert.ok(
      Buffer.from(await pdf.arrayBuffer()).equals(
        readFileSync(
          "docs/propuesta-alianza-tecnologica/propuesta-alianza-tecnologica.pdf",
        ),
      ),
      "The downloadable PDF must match the proposal",
    );
    for (const path of [
      "/docs/04-approach.md",
      "/research/comparable-systems.md",
      "/README.md",
      "/api/slots",
      "/api/book",
      "/api/event",
    ]) {
      const result = await fetch(url + path, {
        method: ["/api/book", "/api/event"].includes(path) ? "POST" : "GET",
      });
      assert.ok([403, 404].includes(result.status), path + " " + result.status);
    }
  }
  browser = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  const p = await browser.newPage({ reducedMotion: "reduce" });
  p.setDefaultTimeout(4000);
  const errors = [];
  p.on("pageerror", (e) => {
    console.log(e);
    errors.push(e);
  });
  const api = [];
  p.on("request", (r) => {
    if (r.url().includes("/api/")) api.push(r.url());
  });
  await p.goto("http://127.0.0.1:5178");
  await p.waitForSelector(".hero");
  assert.equal(await p.locator(".aircraft canvas").count(), 0);
  await p.evaluate(() => document.fonts.ready);
  for (const width of [1440, 360, 900, 390]) {
    await p.setViewportSize({ width, height: width > 800 ? 900 : 820 });
    await p.screenshot({ path: "/tmp/hero" + width + ".jpg" });
    assert.equal(
      await p.evaluate(() => document.documentElement.scrollWidth),
      width,
    );
  }
  await p.setViewportSize({ width: 320, height: 568 });
  const bounds = (selector) => p.locator(selector).boundingBox();
  const actions = await bounds(".actions");
  const hint = await bounds(".scroll");
  assert.ok(actions.y + actions.height < hint.y);
  assert.ok(hint.x + hint.width + 12 < (await bounds("#audio")).x);
  await p.locator("#menu").click();
  assert.ok(await p.locator("nav .mobile-next").isVisible());
  await p.keyboard.press("Escape");
  assert.ok(await p.locator("nav").isHidden());
  assert.equal(
    await p.evaluate(() => document.documentElement.scrollWidth),
    320,
  );
  await p.setViewportSize({ width: 360, height: 820 });
  const click = (s) => p.locator(s).first().click();
  const check = async (s, t) =>
    assert.ok(
      (await p.locator(s).innerText()).replace(/\s+/g, " ").includes(t),
      t,
    );
  const research = readFileSync("research/comparable-systems.md", "utf8");
  const sources = await p
    .locator(".reference a")
    .evaluateAll((links) => links.map((a) => a.href));
  assert.equal(sources.length, 4);
  for (const href of sources) {
    assert.ok(
      research
        .split("\n")
        .some((line) => line.includes("**(verified)**") && line.includes(href)),
      href,
    );
  }
  await click(".play");
  assert.equal(await p.evaluate(() => document.activeElement.id), "explorar");
  const startY = await p.evaluate(() => scrollY);
  for (const name of ["Carga", "Mantenimiento", "Agroenergía", "Dirección"]) {
    await p
      .getByRole("button", { name, exact: true })
      .and(p.locator(".explorer button"))
      .click();
    await check(".explorer", "Indicador");
    assert.equal(await p.evaluate(() => scrollY), startY);
    await click(".slides div:last-child button");
  }
  await click("#cruzair .chapter-switch button:first-child");
  assert.equal(await p.evaluate(() => scrollY), startY);
  assert.equal(
    await p.locator("#cruzair [data-beat=demo]").evaluate((el) => el.inert),
    true,
  );
  await click("#logistica .info-open");
  await p.waitForSelector("#logistica dialog[open]");
  await p.keyboard.press("Escape");
  assert.equal(await p.locator('.split a[href^="#"]').count(), 0);
  await check(".score", "4 pendientes");
  await click("#mantenimiento .chapter-switch button:last-child");
  await click("#receive");
  await check("#order", "listo para revisión");
  await click("#orders button:last-child");
  await click("#receive");
  await check("#order", "listo para revisión");
  await check(".score", "4 pendientes");
  await click("#markets button:last-child");
  await check("#scenario", "120 min");
  await click("#neosur .chapter-switch button:last-child");
  await p.waitForSelector("#globe canvas");
  await p.screenshot({ path: "/tmp/all.jpg", fullPage: true });
  await p.locator("figure").screenshot({ path: "/tmp/map.jpg" });
  await click("#logistica .chapter-switch button:last-child");
  await click("#generate");
  await click("#cases button:last-child");
  await check("#events", "factura");
  await click("#agroenergia .chapter-switch button:last-child");
  await click("#batches button:nth-child(2)");
  await check("#batch", "pendiente");
  await check(".score", "4 pendientes");
  await click("#inteligencia .chapter-switch button:last-child");
  await click("#breakdown button:first-child");
  await check("#priority", "factura");
  await click("#breakdown button:last-child");
  await check("#priority", "certificado");
  await check("#reunion", "hasta 12 personas");
  assert.equal(await p.locator(".shadows span").count(), 9);
  assert.equal(await p.locator("#reunion select").count(), 0);
  await check(".summary-download", "Descargar sumario en PDF");
  assert.equal(
    await p.locator("a.summary-download[download]").getAttribute("href"),
    "/sumario.pdf",
  );
  await p.evaluate(() => scrollBy(0, -150));
  await p.waitForSelector(".to-top");
  await click(".to-top");
  await p.waitForFunction(() => scrollY === 0);
  await p.locator(".to-top").waitFor({ state: "detached" });
  assert.equal(await p.locator("#meeting").count(), 0);
  await p.emulateMedia({ reducedMotion: "no-preference" });
  await p.setViewportSize({ width: 1366, height: 768 });
  await p.goto("http://127.0.0.1:5178/");
  const model = p.locator(".aircraft.ready canvas");
  await model.waitFor({ state: "visible", timeout: 10000 });
  assert.ok(await model.evaluate((el) => !!el.getContext("webgl2")));
  assert.ok((await model.boundingBox()).width > 700);
  await p.evaluate(() =>
    scrollTo({
      top: document.getElementById("cruzair").offsetTop,
      behavior: "instant",
    }),
  );
  assert.equal(await p.locator(".flyby").count(), 0);
  assert.doesNotMatch(
    await p.locator("body").innerText(),
    /Humberto|Roca|Propuesta para/i,
  );
  // The forward bearing must match the path even through the turnaround.
  for (const [w, h] of [
    [1366, 768],
    [900, 1100],
    [2200, 900],
  ]) {
    // North is up. Check independent initial bearings from Viru Viru.
    for (const [leg, degrees] of [
      [0, 113],
      [4, -21],
      [6, 42],
    ]) {
      const out = trackAt(leg + 0.5, w, h);

      assert.ok(Math.abs(90 + (out.heading * 180) / Math.PI - degrees) < 1);
      if (leg === 4)
        assert.ok(Math.cos(out.heading - trackAt(5.5, w, h).heading) < -0.999);
    }
    const bounds = Array.from({ length: 7 }, (_, i) => 2 * (i + 1) * h);
    let prev = trackAt(0, w, h);
    for (let y = 1; y < 15 * h; y++) {
      const track = trackAt(flightPosition(y, bounds, h), w, h);
      // Measure motion relative to the moving map.
      const dx = track.x - track.ox - (prev.x - prev.ox),
        dy = track.y - track.oy - (prev.y - prev.oy);
      assert.ok(track.x - track.span / 2 > 0.705 * w);
      assert.ok(track.span >= Math.min(w * 0.22, h * 0.48));
      if (Math.hypot(dx, dy) > 1e-6) {
        const heading = Math.atan2(dy, dx);
        assert.ok(Math.cos(heading - track.heading) > 0.999);
        assert.ok(Math.hypot(dx, dy) < 0.005 * w);
      }
      prev = track;
    }
  }

  await p.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await p.waitForFunction(() => scrollY === 0);
  await p.mouse.move(620, 360);
  await p.mouse.wheel(0, 580);
  await p.waitForFunction(() => window.scrollY > 420);
  await p.mouse.wheel(0, -700);
  await p.waitForFunction(() => window.scrollY < 1);
  await click("nav a[href='#cruzair']");
  await p.waitForFunction(
    () =>
      Math.abs(
        document.querySelector("#cruzair").getBoundingClientRect().top +
          innerHeight * 0.12,
      ) < 3,
  );
  await p.waitForFunction(
    () => !document.documentElement.classList.contains("lenis-scrolling"),
  );
  assert.equal(await p.locator(".route-info").count(), 0);
  const activeModel = await model.elementHandle();
  const ids = [
    "historia",
    "cruzair",
    "neosur",
    "logistica",
    "mantenimiento",
    "agroenergia",
    "inteligencia",
    "reunion",
  ];
  // Scrub in both directions and verify each midpoint, including the
  // crossover from the last form back to the first demo.
  for (const i of [0, 1, 2, 3, 4, 5, 6, 7, 6, 5, 4, 3, 2, 1, 0]) {
    const anchor = ids[i];
    const section = p.locator("#" + anchor);
    if (i > 0) {
      await section.evaluate((el) =>
        scrollTo({ top: el.offsetTop - innerHeight / 2, behavior: "instant" }),
      );
      const midpoint = trackAt(i - 0.5, 1366, 768);
      await p.waitForFunction(({ x, y }) => {
        const style = document.querySelector(".aircraft").style;
        return (
          Math.hypot(
            parseFloat(style.getPropertyValue("--cx")) - x,
            parseFloat(style.getPropertyValue("--cy")) - y,
          ) < 2
        );
      }, midpoint);
    }
    await section.evaluate((el) =>
      el.scrollIntoView({ block: "center", behavior: "instant" }),
    );
    const box = await section.boundingBox();
    assert.ok(Math.abs(box.x + box.width / 2 - 683) < 1);
    const airport = ["VVI", "GRU", "ASU", "EZE", "VVI", "MIA", "VVI", "MAD"][i];
    await p.waitForFunction(
      (code) =>
        document.querySelector(".map-pin.nearest text[data-code=" + code + "]"),
      airport,
    );
    assert.ok(
      await activeModel.evaluate(
        (el) =>
          el.isConnected &&
          !!el.getContext("webgl2") &&
          !el.getContext("webgl2").isContextLost(),
      ),
    );
    assert.ok(await model.isVisible());
  }
  // Scrub the same pose both ways and verify the stagger, not just the
  // presence of WebGL. Use layout offsets so transforms don't affect the test.
  async function seekBeat(selector, fraction) {
    await p.locator(selector).evaluate((beat, y) => {
      scrollTo({ top: beat.offsetTop - y * innerHeight, behavior: "instant" });
    }, fraction);
    await p.waitForFunction(
      ([selector, y]) => {
        const beat = document.querySelector(selector);
        const arrive = parseFloat(beat.style.getPropertyValue("--arrival"));
        const demo = beat.dataset.beat === "demo";
        const t = Math.max(0, Math.min(1, (0.99 - y) / (demo ? 0.59 : 0.5)));
        return Math.abs(arrive - t * t * (3 - 2 * t)) < 0.015;
      },
      [selector, fraction],
    );
  }
  const title = '#cruzair [data-beat="copy"]';
  const explorer = '#cruzair [data-beat="demo"]';
  await seekBeat(title, 0.68);
  const fades = await p
    .locator(title)
    .evaluate((el) =>
      [".tag", "h2", "p"].map((sel) =>
        Number(getComputedStyle(el.querySelector(sel)).opacity),
      ),
    );
  assert.ok(fades[0] > fades[1] && fades[1] > fades[2]);
  await seekBeat(explorer, 0.72);
  const explorerOpacity = () =>
    p
      .locator(".explorer")
      .evaluate((el) => Number(getComputedStyle(el).opacity));
  const partial = await explorerOpacity();
  assert.ok(partial > 0.2 && partial < 0.8);
  await seekBeat(explorer, 0.06);
  assert.equal(await explorerOpacity(), 1);
  const pinned = (await p.locator(".explorer").boundingBox()).y;
  await seekBeat(explorer, 0);
  assert.ok(
    Math.abs((await p.locator(".explorer").boundingBox()).y - pinned) < 2,
  );
  await seekBeat(explorer, 0.72);
  assert.ok(Math.abs((await explorerOpacity()) - partial) < 0.04);
  for (const id of ids.slice(2)) {
    const demo = "#" + id + ' [data-beat="demo"]';
    await seekBeat(demo, 0.72);
    assert.ok(
      await p
        .locator(demo)
        .evaluate((el) => getComputedStyle(el.firstElementChild).opacity < 0.8),
    );
    await seekBeat(demo, 0.21);
    assert.ok(
      await p
        .locator(demo)
        .evaluate(
          (el) => getComputedStyle(el.firstElementChild).opacity === "1",
        ),
    );
  }
  await p
    .locator("#cruzair")
    .evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
  await click("#neosur .chapter-switch button:last-child");
  await p.waitForSelector("#globe canvas");
  await p.locator("#globe canvas").hover();
  await click("#neosur .chapter-switch button:first-child");
  await click("#markets button:last-child");
  await check("#scenario", "120 min");
  await p.setViewportSize({ width: 360, height: 820 });
  await p.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await p.waitForFunction(
    () => document.querySelector(".aircraft canvas").clientWidth === 360,
  );
  await p
    .locator("#cruzair")
    .evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
  assert.ok((await bounds("#cruzair .chapter-switch")).y < 100);
  assert.equal(
    await p
      .locator(".explorer")
      .evaluate((el) => getComputedStyle(el).transform),
    "none",
  );
  assert.ok(await model.isVisible());
  // The jet crosses the reading area behind the page, then retraces its wake.
  const trace = async (y) => {
    await p.evaluate((top) => scrollTo({ top, behavior: "instant" }), y);
    const expected = routeAt(y, 360, 820);
    await p.waitForFunction(
      ({ x, cy }) => {
        const style = document.querySelector(".aircraft").style;
        return (
          Math.abs(parseFloat(style.getPropertyValue("--cx")) - x) < 0.001 &&
          Math.abs(parseFloat(style.getPropertyValue("--cy")) - cy) < 0.001
        );
      },
      { x: expected.x, cy: expected.y - y },
    );
    return p
      .locator(".aircraft")
      .evaluate((host) =>
        ["--cx", "--cy"].map((k) => parseFloat(host.style.getPropertyValue(k))),
      );
  };
  const left = await trace(500);
  const right = await trace(1450);
  assert.ok(left[0] < 100 && right[0] > 260);
  assert.ok(left[1] > 200 && right[1] > left[1] + 150);
  assert.deepEqual(await trace(500), left);
  await p.waitForFunction(
    () =>
      document
        .querySelector(".wake")
        .style.getPropertyValue("--wake-direction") === "to top",
  );
  await trace(1450);
  await p.waitForFunction(
    () =>
      document
        .querySelector(".wake")
        .style.getPropertyValue("--wake-direction") === "to bottom",
  );
  assert.equal(await p.locator(".wake path").count(), 2);
  assert.equal(
    await p.evaluate(() => document.documentElement.scrollWidth),
    360,
  );
  await p.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await p.waitForFunction(() => {
    const host = document.querySelector(".aircraft");
    const area = document
      .querySelector(".final-flight")
      .getBoundingClientRect();
    return (
      Math.abs(
        parseFloat(host.style.getPropertyValue("--cy")) -
          area.y -
          area.height / 2,
      ) < 1 && getComputedStyle(host.querySelector("canvas")).opacity === "1"
    );
  });
  const closing = await bounds(".final-flight");
  assert.equal(closing.x, 0);
  assert.equal(closing.width, 360);
  assert.equal(
    await p.locator(".wake").evaluate((el) => getComputedStyle(el).opacity),
    "0",
  );
  assert.ok((await bounds(".progress")).width > 359);
  await p.evaluate(() => scrollBy(0, -100));
  await click(".to-top");
  await p.waitForFunction(() => scrollY < 1);
  await p.emulateMedia({ reducedMotion: "reduce" });
  await model.waitFor({ state: "detached" });
  assert.ok(await p.locator(".aircraft.static").isVisible());
  assert.deepEqual(api, []);
  assert.equal(errors.length, 0);
  console.log("React flows, WebGL scroll and reduced motion passed");
} finally {
  await browser?.close();
  dev.kill();
  server.kill();
}
