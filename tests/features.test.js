import { test } from "node:test";
import assert from "node:assert/strict";
import { quote } from "../src/features/cargo/domain/quote.js";
import { scenarios, track } from "../src/features/cargo/domain/tracking.js";
import { createCargoStore } from "../src/features/cargo/application/cargo.js";
import { journeyStore } from "../src/features/journey/application/journey.js";
import { ordersStore } from "../src/features/operations/application/orders.js";
import { pending } from "../src/features/operations/domain/report.js";
import { batchStore } from "../src/features/agroenergy/application/batches.js";
import {
  batches,
  plantCost,
} from "../src/features/agroenergy/domain/batches.js";

test("quote uses the higher of actual and rounded volumetric weight", () => {
  assert.deepEqual(quote("La Paz", [45, 80, 60, 50]), {
    volume: 40,
    rate: 7,
    price: 315,
    total: 410,
  });
  assert.equal(quote("Cochabamba", ["10", "80", "60", "51"]).total, 300);
  for (const v of [
    ["", 1, 1, 1],
    [5001, 1, 1, 1],
    [1, 301, 1, 1],
    [1, 1, 1.5, 1],
  ])
    assert.equal(quote("La Paz", v), null);
});
test("issue one guide per valid quote and keep inputs when restarting", () => {
  let id = 10000;
  const store = createCargoStore({ nextGuide: () => ++id });
  const { setField, generate, restart, setMode } = store.getState();
  setField(0, "");
  generate();
  assert.equal(id, 10000);
  setField(0, "90");
  generate();
  generate();
  assert.equal(store.getState().guide, 10001);
  setMode(2);
  restart();
  assert.equal(store.getState().guide, null);
  assert.equal(store.getState().mode, 0);
  assert.equal(store.getState().values[0], "90");
});
test("tracking stops at the simulated incident", () => {
  assert.equal(track(scenarios[0]).at(-1).status, "16:15");
  assert.equal(track(scenarios[1])[2].status, "Demora · 12:05");
  assert.equal(track(scenarios[2])[3].status, "Falta factura · 14:20");
  assert.equal(track(scenarios[2])[4].status, "Pendiente de confirmación");
});
test("switching batches resets the surcharge", () => {
  const { setSeason, setBatch } = batchStore.getState();
  setSeason(100);
  setBatch(1);
  assert.equal(plantCost(batches[1], batchStore.getState().season), 490);
  setBatch(0);
  assert.equal(plantCost(batches[0], batchStore.getState().season), 400);
});
test("receipts are reversible and independent of the daily report", () => {
  const { select, toggleReceipt } = ordersStore.getState();
  toggleReceipt();
  select(1);
  toggleReceipt();
  select(0);
  toggleReceipt();
  assert.deepEqual(ordersStore.getState().received, {
    "OT-041": false,
    "OT-042": true,
  });
  assert.equal(pending.flatMap((area) => area.items).length, 4);
});
test("a delayed pause event cannot stop the next story", () => {
  const { play, stop } = journeyStore.getState();
  play("Cruzair");
  play("Neosur");
  stop("Cruzair");
  assert.equal(journeyStore.getState().activeAudio, "Neosur");
  stop("Neosur");
  assert.equal(journeyStore.getState().activeAudio, null);
});
