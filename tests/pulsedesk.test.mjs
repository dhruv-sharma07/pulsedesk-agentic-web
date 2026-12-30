import test from "node:test";
import assert from "node:assert/strict";
import { HubData } from "../data.js";
import { App } from "../script.js";
import { registerActions as registerSiteActions } from "../site-actions.js";
import { registerActions as registerBridgeActions } from "../bridge/bridge-actions.js";

function collectActions(fn) {
  const map = new Map();
  fn({
    register(def) {
      map.set(def.name, def);
    },
  });
  return map;
}

test("filterShelters filters oxygen + wheelchair + pediatric correctly", () => {
  const res = HubData.filterShelters({ oxygenSupport: true, wheelchairAccessible: true, pediatricCare: true });
  assert.equal(res.length, 1);
  assert.equal(res[0].id, "shelter-arera");
});

test("filterShelters handles zone and minBeds safely", () => {
  const res = HubData.filterShelters({ zone: "Central", minBeds: 50 });
  assert.equal(res.length, 1);
  assert.equal(res[0].id, "shelter-habibganj");
  const none = HubData.filterShelters({ zone: "North-West", minBeds: 1 });
  assert.equal(none.length, 0);
});

test("cart version increments and enforces maxPerRequest", () => {
  const app = new App();
  assert.equal(app.version, 0);
  const ok = app.addItem("kit-ors-pack", 2);
  assert.equal(ok.ok, true);
  assert.equal(app.version, 1);
  const tooMany = app.addItem("kit-ors-pack", 10);
  assert.equal(tooMany.ok, false);
  assert.equal(app.version, 1);
});

test("setQuantities validates atomically before mutating", () => {
  const app = new App();
  app.addItem("kit-first-aid", 1);
  const bad = app.setQuantities([
    { id: "kit-ors-pack", quantity: 2 },
    { id: "kit-first-aid", quantity: 99 },
  ]);
  assert.equal(bad.ok, false);
  assert.equal(app.cartSummary().items.length, 1);
});

test("submitRequest enforces expectedVersion and clears cart on success", () => {
  const app = new App();
  App.fixedNow = "2026-12-29T18:00:00Z";
  app.addItem("kit-solar-lantern", 1);
  const stale = app.submitRequest({
    requesterName: "Priya Sharma",
    shelterId: "shelter-arera",
    expectedVersion: 0,
  });
  assert.equal(stale.ok, false);
  assert.equal(stale.field, "expectedVersion");

  const placed = app.submitRequest({
    requesterName: "Priya Sharma",
    shelterId: "shelter-arera",
    pickupWindow: "17:00-18:00 IST",
    expectedVersion: app.version,
  });
  assert.equal(placed.ok, true);
  assert.match(placed.ticketId, /^PD-\d+$/);
  assert.equal(app.cartSummary().totalItems, 0);
});

test("site-actions registers expected effects including irreversible submit", () => {
  const actions = collectActions(registerSiteActions);
  assert.equal(actions.size, 5);
  assert.equal(actions.get("get_hub_state").effect, "read");
  assert.equal(actions.get("find_shelters").effect, "read");
  assert.equal(actions.get("add_kit_items").effect, "write");
  assert.equal(actions.get("set_kit_quantities").effect, "write");
  assert.equal(actions.get("submit_relief_request").effect, "irreversible");
});

test("bridge-actions exposes ONLY public read actions and never leaks cart state", async () => {
  const actions = collectActions(registerBridgeActions);
  assert.deepEqual([...actions.keys()].sort(), ["find_shelters", "get_hub_state"]);
  assert.equal(actions.get("get_hub_state").availability, "bridge");
  assert.equal(actions.get("find_shelters").availability, "bridge");
  App.page.addItem("kit-ors-pack", 2);
  const state = await actions.get("get_hub_state").execute({});
  assert.equal("cart" in state, false, "Bridge must never leak visitor cart!");
  assert.equal("latestRequest" in state, false, "Bridge must never leak visitor ticket!");
  assert.ok(Array.isArray(state.shelters) && state.shelters.length === 4);
  const filtered = await actions.get("find_shelters").execute({ oxygenSupport: true });
  assert.equal(filtered.count, 2);
});
