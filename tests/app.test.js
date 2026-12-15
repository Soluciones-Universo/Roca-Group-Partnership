import { crossingAt, chapterAt, shotAt } from "../src/graphics/shots.js";
import { chromium } from "playwright";
import { spawn } from "node:child_process";
import assert from "node:assert/strict";
import { once } from "node:events";
import { DatabaseSync } from "node:sqlite";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
const dir = mkdtempSync(tmpdir() + "/altura-");
const DB = dir + "/test.sqlite";
const server = spawn(process.execPath, ["server/index.js"], {
  env: { ...process.env, DB, PORT: 5178, SLOTS: "2099-02-10T10:00" },
  stdio: ["ignore", "pipe", "inherit"],
});
let browser;
try {
  await once(server.stdout, "data");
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
  await p.setViewportSize({ width: 360, height: 820 });
  const click = (s) => p.locator(s).first().click();
  const check = async (s, t) =>
    assert.ok((await p.locator(s).innerText()).includes(t), t);
  await click(".play");
  await click("#ticket label:nth-of-type(3)");
  await check("#review", "530");
  await click("#ticket label:nth-of-type(3)");
  await check("#review", "435");
  await click("#review");
  await click("#confirm");
  await check("#error", "Revise");
  await click("#accept");
  await click("#confirm");
  await check("#ticket", "completa");
  await click("#again");
  await click("#markets button:last-child");
  await check("#scenario", "120 min");
  await p.waitForSelector("#globe canvas");
  await p.screenshot({ path: "/tmp/all.jpg", fullPage: true });
  await p.locator("figure").screenshot({ path: "/tmp/map.jpg" });
  await click("#generate");
  await click("#cases button:last-child");
  await check("#events", "factura");
  await click("#batches button:nth-child(2)");
  await check("#batch", "pendiente");
  await click("#agroenergia .link");
  await check("#reunion", "Agenda próximamente disponible");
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
  for (const mobile of [true, false]) {
    let prev;
    for (let y = 0; y <= 5500; y++) {
      const point = crossingAt(y, [1000, 2000, 3000, 4000, 5000], 1000, mobile);
      assert.ok(
        Math.abs(point.side) <= 1 && point.bridge >= 0 && point.bridge <= 1,
      );
      assert.ok(point.vertical > 0.28 && point.vertical < 0.72);
      if (prev) {
        assert.ok(Math.abs(point.side - prev.side) < 0.006);
        assert.ok(Math.abs(point.vertical - prev.vertical) < 0.004);
      }
      prev = point;
    }
  }
  const views = Array.from({ length: 601 }, (_, i) => shotAt(i / 100));
  for (const [i, view] of views.entries()) {
    assert.ok(Object.values(view).every(Number.isFinite));
    assert.ok(view.width > 0.33 && view.width < 0.71);
    if (i) {
      assert.ok(Math.abs(view.az - views[i - 1].az) < 0.04);
      assert.ok(Math.abs(view.el - views[i - 1].el) < 0.04);
      assert.ok(Math.abs(view.width - views[i - 1].width) < 0.01);
    }
  }
  assert.equal(chapterAt(450, [0, 300, 600, 900]), 1.5);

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
  const activeModel = await model.elementHandle();
  const ids = [
    "historia",
    "cruzair",
    "neosur",
    "logistica",
    "agroenergia",
    "reunion",
  ];
  // Scrub in both directions and verify each midpoint, including the
  // crossover from the last form back to the first demo.
  for (const i of [0, 1, 2, 3, 4, 5, 4, 3, 2, 1, 0]) {
    const anchor = ids[i];
    const section = p.locator("#" + anchor);
    if (i > 0) {
      await section.evaluate((el) =>
        scrollTo({ top: el.offsetTop - innerHeight / 2, behavior: "instant" }),
      );
      await p.waitForFunction(() => {
        const x = parseFloat(
          document.querySelector(".aircraft").style.getPropertyValue("--cx"),
        );
        return Math.abs(x - innerWidth * 0.5) < 4;
      });
    }
    await section.evaluate((el) =>
      el.scrollIntoView({ block: "center", behavior: "instant" }),
    );
    await p.waitForFunction((index) => {
      const x = parseFloat(
        document.querySelector(".aircraft").style.getPropertyValue("--cx"),
      );
      return index % 2 ? x > innerWidth * 0.7 : x < innerWidth * 0.3;
    }, i);
    const box = await section.boundingBox();
    assert.ok(i % 2 ? box.x + box.width < 683 : box.x > 683);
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
  const phone = '#cruzair [data-beat="demo"]';
  await seekBeat(title, 0.68);
  const fades = await p
    .locator(title)
    .evaluate((el) =>
      [".tag", "h2", "p"].map((sel) =>
        Number(getComputedStyle(el.querySelector(sel)).opacity),
      ),
    );
  assert.ok(fades[0] > fades[1] && fades[1] > fades[2]);
  await seekBeat(phone, 0.72);
  const phoneOpacity = () =>
    p.locator(".phone").evaluate((el) => Number(getComputedStyle(el).opacity));
  const partial = await phoneOpacity();
  assert.ok(partial > 0.2 && partial < 0.8);
  await seekBeat(phone, 0.06);
  assert.equal(await phoneOpacity(), 1);
  const pinned = (await p.locator(".phone").boundingBox()).y;
  await seekBeat(phone, 0);
  assert.ok(Math.abs((await p.locator(".phone").boundingBox()).y - pinned) < 2);
  await seekBeat(phone, 0.72);
  assert.ok(Math.abs((await phoneOpacity()) - partial) < 0.04);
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
  await click("#ticket label:nth-of-type(3)");
  await p.evaluate(() =>
    scrollTo({
      top: document.getElementById("neosur").offsetTop,
      behavior: "instant",
    }),
  );
  await check("#review", "530");

  await p.waitForSelector("#globe canvas");
  await p.locator("#globe canvas").hover();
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
  await p.waitForFunction(
    () =>
      parseFloat(
        document.querySelector(".aircraft").style.getPropertyValue("--cy"),
      ) < 120,
  );
  assert.ok(await model.isVisible());
  for (const [i, id] of ids.entries()) {
    await p
      .locator("#" + id)
      .evaluate((el) =>
        el.scrollIntoView({ block: "center", behavior: "instant" }),
      );
    await p.waitForFunction((index) => {
      const x = parseFloat(
        document.querySelector(".aircraft").style.getPropertyValue("--cx"),
      );
      return index % 2 ? x > innerWidth * 0.6 : x < innerWidth * 0.4;
    }, i);
  }
  assert.equal(
    await p.evaluate(() => document.documentElement.scrollWidth),
    360,
  );
  await p.emulateMedia({ reducedMotion: "reduce" });
  await model.waitFor({ state: "detached" });
  assert.ok(await p.locator(".aircraft.static").isVisible());
  assert.equal(errors.length, 0);
  console.log("React flows, WebGL scroll and reduced motion passed");
} finally {
  await browser?.close();
  server.kill();
}
