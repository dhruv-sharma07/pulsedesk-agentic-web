import { HubData } from "./data.js";

/**
 * PulseDesk interactive page controller & single source of truth shared by UI and agent tools.
 */
export class App {
  static fixedNow = null;

  static now() {
    return App.fixedNow ? new Date(App.fixedNow) : new Date();
  }

  constructor() {
    this.cart = new Map();
    this.version = 0;
    this.latestRequest = null;
    this.seq = 1001;
    this.initDOM();
  }

  initDOM() {
    if (typeof document === "undefined") return;
    this.renderAlerts();
    this.renderShelters();
    this.renderKits();
    this.renderCart();
    this.bindControls();
  }

  bindControls() {
    const form = document.querySelector("#request-form");
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        const res = this.submitRequest({
          requesterName: String(fd.get("requesterName") || ""),
          shelterId: String(fd.get("shelterId") || ""),
          pickupWindow: String(fd.get("pickupWindow") || ""),
          accessibilityNote: String(fd.get("accessibilityNote") || ""),
          expectedVersion: this.version,
        });
        const msg = document.querySelector("#request-feedback");
        if (msg) {
          if (res.ok) {
            msg.className = "feedback ok";
            msg.textContent = `Demo ticket ${res.ticketId} recorded for ${res.shelterName}. Total weight: ${res.totalWeightKg} kg.`;
          } else {
            msg.className = "feedback err";
            msg.textContent = res.reason;
          }
        }
      });
    }

    const filterBtn = document.querySelector("#apply-filters");
    if (filterBtn) {
      filterBtn.addEventListener("click", () => this.renderShelters());
    }
    const zoneSel = document.querySelector("#zone-filter");
    if (zoneSel) {
      zoneSel.addEventListener("change", () => this.renderShelters());
    }
    ["f-oxygen", "f-pediatric", "f-wheelchair"].forEach((id) => {
      const el = document.querySelector(`#${id}`);
      if (el) el.addEventListener("change", () => this.renderShelters());
    });
  }

  renderAlerts() {
    const box = document.querySelector("#alerts-list");
    if (!box) return;
    box.innerHTML = "";
    for (const a of HubData.ALERTS) {
      const card = document.createElement("article");
      card.className = `alert-card ${a.severity}`;
      const badge = document.createElement("span");
      badge.className = "tag";
      badge.textContent = `${a.severity.toUpperCase()} · ${a.window}`;
      const h = document.createElement("h3");
      h.textContent = a.title;
      const p = document.createElement("p");
      p.textContent = a.guidance;
      card.append(badge, h, p);
      box.append(card);
    }
  }

  renderShelters() {
    const box = document.querySelector("#shelters-grid");
    if (!box) return;
    const zone = document.querySelector("#zone-filter")?.value || "any";
    const oxygenSupport = Boolean(document.querySelector("#f-oxygen")?.checked);
    const pediatricCare = Boolean(document.querySelector("#f-pediatric")?.checked);
    const wheelchairAccessible = Boolean(document.querySelector("#f-wheelchair")?.checked);

    const rows = HubData.filterShelters({ zone, oxygenSupport, pediatricCare, wheelchairAccessible });
    box.innerHTML = "";
    if (!rows.length) {
      const tr = document.createElement("tr");
      const td = document.createElement("td");
      td.colSpan = 5;
      td.className = "muted";
      td.textContent = "No relief centers match those filters right now.";
      tr.append(td);
      box.append(tr);
      return;
    }

    for (const s of rows) {
      const tr = document.createElement("tr");

      const tdFac = document.createElement("td");
      const name = document.createElement("div");
      name.className = "fac-name";
      name.textContent = s.name;
      const addr = document.createElement("div");
      addr.className = "fac-addr";
      addr.textContent = s.address;
      tdFac.append(name, addr);

      const tdZone = document.createElement("td");
      tdZone.textContent = s.zone;

      const tdCaps = document.createElement("td");
      tdCaps.className = "cap-text";
      const flags = [];
      if (s.wheelchairAccessible) flags.push("Wheelchair");
      if (s.oxygenSupport) flags.push("Oxygen");
      if (s.pediatricCare) flags.push("Pediatric");
      if (s.backupPower) flags.push("Backup power");
      tdCaps.textContent = flags.length ? flags.join(" · ") : "General";

      const tdBeds = document.createElement("td");
      tdBeds.className = s.bedsOpen > 0 ? "num beds-open" : "num beds-none";
      tdBeds.textContent = s.bedsOpen > 0 ? `${s.bedsOpen} / ${s.capacity}` : "Supplies only";

      const tdHours = document.createElement("td");
      const hr = document.createElement("div");
      hr.textContent = s.hours;
      const ph = document.createElement("div");
      ph.className = "mono fac-addr";
      ph.textContent = s.phone;
      tdHours.append(hr, ph);

      tr.append(tdFac, tdZone, tdCaps, tdBeds, tdHours);
      box.append(tr);
    }

    const sel = document.querySelector("#shelter-select");
    if (sel && !sel.options.length) {
      for (const s of HubData.SHELTERS) {
        const opt = document.createElement("option");
        opt.value = s.id;
        opt.textContent = `${s.name} (${s.zone})`;
        sel.append(opt);
      }
    }
  }

  makeChip(text) {
    const span = document.createElement("span");
    span.className = "chip";
    span.textContent = text;
    return span;
  }

  renderKits() {
    const box = document.querySelector("#kits-grid");
    if (!box) return;
    box.innerHTML = "";
    for (const k of HubData.KITS) {
      const row = document.createElement("article");
      row.className = "supply-row";
      const info = document.createElement("div");
      const h = document.createElement("h3");
      h.textContent = k.name;
      const p = document.createElement("p");
      p.textContent = k.summary;
      const meta = document.createElement("div");
      meta.className = "supply-meta";
      meta.textContent = `${k.available} in stock · limit ${k.maxPerRequest}/slip · ${k.unitWeightKg} kg`;
      info.append(h, p, meta);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn-outline";
      btn.textContent = "Add 1";
      btn.addEventListener("click", () => this.addItem(k.id, 1));
      row.append(info, btn);
      box.append(row);
    }
  }

  renderCart() {
    if (typeof document === "undefined") return;
    const list = document.querySelector("#cart-list");
    const verEl = document.querySelector("#cart-version");
    const latestEl = document.querySelector("#latest-receipt");
    if (verEl) verEl.textContent = `v${this.version}`;

    if (list) {
      list.innerHTML = "";
      const summary = this.cartSummary();
      if (!summary.items.length) {
        const li = document.createElement("li");
        li.className = "muted";
        li.textContent = "No relief kits selected yet.";
        list.append(li);
      } else {
        for (const item of summary.items) {
          const li = document.createElement("li");
          li.className = "cart-row";
          const label = document.createElement("span");
          label.textContent = `${item.name} × ${item.quantity} (${item.lineWeightKg} kg)`;
          const rm = document.createElement("button");
          rm.type = "button";
          rm.className = "btn-link";
          rm.textContent = "Remove";
          rm.addEventListener("click", () => this.setQuantities([{ id: item.id, quantity: 0 }]));
          li.append(label, rm);
          list.append(li);
        }
      }
      const weightEl = document.querySelector("#cart-weight");
      if (weightEl) weightEl.textContent = `${summary.totalWeightKg} kg`;
    }

    if (latestEl) {
      if (this.latestRequest) {
        latestEl.hidden = false;
        latestEl.textContent = `Latest Demo Ticket: ${this.latestRequest.ticketId} · ${this.latestRequest.shelterName} · ${this.latestRequest.requesterName} (${this.latestRequest.totalWeightKg} kg)`;
      } else {
        latestEl.hidden = true;
      }
    }
  }

  catalogIds() {
    return HubData.kitIds();
  }

  shelterIds() {
    return HubData.shelterIds();
  }

  cartSummary() {
    const items = [];
    let totalWeightKg = 0;
    for (const [id, qty] of this.cart.entries()) {
      const kit = HubData.KITS.find((k) => k.id === id);
      if (!kit || qty <= 0) continue;
      const lineWeightKg = Number((kit.unitWeightKg * qty).toFixed(2));
      totalWeightKg += lineWeightKg;
      items.push({ id: kit.id, name: kit.name, quantity: qty, unitWeightKg: kit.unitWeightKg, lineWeightKg });
    }
    return {
      version: this.version,
      items,
      totalItems: items.reduce((s, x) => s + x.quantity, 0),
      totalWeightKg: Number(totalWeightKg.toFixed(2)),
    };
  }

  getState() {
    const now = App.now();
    return {
      ok: true,
      nowIso: now.toISOString(),
      site: { ...HubData.SITE_INFO },
      alerts: HubData.ALERTS.map((a) => ({ ...a })),
      shelters: HubData.SHELTERS.map((s) => ({ ...s })),
      kits: HubData.KITS.map((k) => ({ ...k })),
      cart: this.cartSummary(),
      latestRequest: this.latestRequest ? { ...this.latestRequest } : null,
    };
  }

  findShelters(filters = {}) {
    const matches = HubData.filterShelters(filters);
    return { ok: true, count: matches.length, shelters: matches };
  }

  addItem(id, quantity) {
    const kit = HubData.KITS.find((k) => k.id === id);
    if (!kit) return { ok: false, field: "id", reason: `Unknown relief kit id: ${id}` };
    if (!Number.isInteger(quantity) || quantity < 1) {
      return { ok: false, field: "quantity", reason: "Quantity must be a positive integer." };
    }
    const current = this.cart.get(id) || 0;
    const next = current + quantity;
    if (next > kit.maxPerRequest) {
      return {
        ok: false,
        field: "quantity",
        reason: `${kit.name} is capped at ${kit.maxPerRequest} per relief request (current: ${current}).`,
      };
    }
    this.cart.set(id, next);
    this.version += 1;
    this.renderCart();
    return { ok: true, cart: this.cartSummary() };
  }

  setQuantities(lines) {
    if (!Array.isArray(lines) || !lines.length) {
      return { ok: false, field: "items", reason: "Provide at least one item line." };
    }
    const staged = new Map(this.cart);
    for (const line of lines) {
      const kit = HubData.KITS.find((k) => k.id === line?.id);
      if (!kit) return { ok: false, field: "id", reason: `Unknown relief kit id: ${line?.id}` };
      if (!Number.isInteger(line.quantity) || line.quantity < 0 || line.quantity > kit.maxPerRequest) {
        return {
          ok: false,
          field: "quantity",
          reason: `Quantity for ${kit.name} must be an integer between 0 and ${kit.maxPerRequest}.`,
        };
      }
      if (line.quantity === 0) staged.delete(kit.id);
      else staged.set(kit.id, line.quantity);
    }
    this.cart = staged;
    this.version += 1;
    this.renderCart();
    return { ok: true, cart: this.cartSummary() };
  }

  checkRequest(details = {}) {
    if (!Number.isInteger(details.expectedVersion) || details.expectedVersion !== this.version) {
      return {
        ok: false,
        field: "expectedVersion",
        reason: `Kit request changed (current version is ${this.version}). Call get_hub_state first and retry.`,
      };
    }
    const cart = this.cartSummary();
    if (!cart.items.length) {
      return { ok: false, field: "cart", reason: "Add at least one relief kit before submitting a request." };
    }
    const name = String(details.requesterName || "").trim();
    if (name.length < 2) {
      return { ok: false, field: "requesterName", reason: "Enter a requester name (at least 2 characters)." };
    }
    const shelter = HubData.SHELTERS.find((s) => s.id === details.shelterId);
    if (!shelter) {
      return { ok: false, field: "shelterId", reason: `Unknown pickup shelter id: ${details.shelterId}` };
    }
    return {
      ok: true,
      requesterName: name,
      shelter,
      pickupWindow: String(details.pickupWindow || "next available").trim().slice(0, 40),
      accessibilityNote: String(details.accessibilityNote || "").trim().slice(0, 180),
      cart,
    };
  }

  submitRequest(details = {}) {
    const check = this.checkRequest(details);
    if (!check.ok) return check;
    const ticketId = `PD-${this.seq++}`;
    const receipt = {
      ok: true,
      demoOnly: true,
      ticketId,
      createdAt: App.now().toISOString(),
      requesterName: check.requesterName,
      shelterId: check.shelter.id,
      shelterName: check.shelter.name,
      pickupWindow: check.pickupWindow,
      accessibilityNote: check.accessibilityNote,
      items: check.cart.items,
      totalWeightKg: check.cart.totalWeightKg,
    };
    this.latestRequest = receipt;
    this.cart.clear();
    this.version += 1;
    this.renderCart();
    return receipt;
  }
}

App.page = new App();
