/**
 * Public civic relief dataset for PulseDesk (zero DOM access — safe in browser & bridge).
 * Note: Demonstration data modeled for Bhopal neighborhoods.
 */
export class HubData {
  static SITE_INFO = {
    name: "PulseDesk",
    city: "Bhopal, Madhya Pradesh (Demo Network)",
    helplineDisplay: "National Emergency: 112 | Disaster Control Demo: +91-755-270-0100",
    hours: "Relief desks open daily 06:00–22:00 IST (24×7 intake at Central Hub during active alerts)",
    address: "Civic Relief Command Demo Center, Arera Colony Sector E-4, Bhopal 462016",
    limitations: [
      "This static demo site cannot dial 112 or dispatch real ambulances or police.",
      "No payment or donations are collected.",
      "No SMS, WhatsApp, or email confirmations are sent.",
      "Submitted relief requests stay only in this browser tab's memory and cannot be edited or cancelled once placed.",
    ],
  };

  static ALERTS = [
    {
      id: "alert-heat-01",
      severity: "advisory",
      title: "High Heat Advisory — Ward 14 & Old City",
      window: "11:00–16:30 IST",
      guidance: "ORS and chilled drinking water refills are available at all active water stations. Limit outdoor transit between 12:00 and 15:30.",
    },
    {
      id: "alert-power-02",
      severity: "info",
      title: "Scheduled Feeder Maintenance — Kolar Road Block B",
      window: "14:00–17:00 IST",
      guidance: "Cold-chain pharmacy backup generators remain active at Kolar Community Health Center.",
    },
  ];

  static SHELTERS = [
    {
      id: "shelter-arera",
      name: "Arera Community Relief Center",
      zone: "South",
      address: "E-4 Sector Ground, Arera Colony",
      type: "shelter_and_medical",
      bedsOpen: 42,
      capacity: 120,
      wheelchairAccessible: true,
      oxygenSupport: true,
      pediatricCare: true,
      backupPower: true,
      hours: "24×7 during alerts",
      phone: "+91-755-246-0112",
    },
    {
      id: "shelter-kolar",
      name: "Kolar Community Health Center",
      zone: "South-West",
      address: "Main Road Block B, Kolar",
      type: "clinic",
      bedsOpen: 14,
      capacity: 40,
      wheelchairAccessible: true,
      oxygenSupport: true,
      pediatricCare: false,
      backupPower: true,
      hours: "06:00–22:00 IST",
      phone: "+91-755-279-0144",
    },
    {
      id: "shelter-habibganj",
      name: "Habibganj Station Transit Hall",
      zone: "Central",
      address: "East Wing Civic Hall, Near Rani Kamlapati",
      type: "shelter",
      bedsOpen: 68,
      capacity: 150,
      wheelchairAccessible: true,
      oxygenSupport: false,
      pediatricCare: true,
      backupPower: true,
      hours: "06:00–23:00 IST",
      phone: "+91-755-245-0190",
    },
    {
      id: "shelter-bairagarh",
      name: "Bairagarh Relief & Water Depot",
      zone: "North-West",
      address: "Market Chowk Municipal Hall",
      type: "water_and_supply",
      bedsOpen: 0,
      capacity: 0,
      wheelchairAccessible: true,
      oxygenSupport: false,
      pediatricCare: false,
      backupPower: false,
      hours: "07:00–21:00 IST",
      phone: "+91-755-264-0177",
    },
  ];

  static KITS = [
    {
      id: "kit-ors-pack",
      name: "Hydration & ORS Pack (10 sachets)",
      category: "medical",
      available: 120,
      maxPerRequest: 6,
      unitWeightKg: 0.4,
      summary: "WHO-formula oral rehydration sachets plus water purification tablets.",
    },
    {
      id: "kit-first-aid",
      name: "Compact First-Aid Kit",
      category: "medical",
      available: 48,
      maxPerRequest: 3,
      unitWeightKg: 0.9,
      summary: "Bandages, antiseptic swabs, thermal blanket, and trauma dressing.",
    },
    {
      id: "kit-solar-lantern",
      name: "Solar Lantern & USB Powerbank",
      category: "power",
      available: 35,
      maxPerRequest: 2,
      unitWeightKg: 0.6,
      summary: "Rechargeable LED lantern with 12-hour runtime for blackout resilience.",
    },
    {
      id: "kit-family-hygiene",
      name: "Family Hygiene & Sanitation Pack",
      category: "hygiene",
      available: 75,
      maxPerRequest: 4,
      unitWeightKg: 1.8,
      summary: "Soap bars, disinfectant, masks, and sanitary supplies for 4 people / 3 days.",
    },
  ];

  static filterShelters(filters = {}) {
    const zone = typeof filters.zone === "string" ? filters.zone.trim().toLowerCase() : "";
    const minBeds = Number.isFinite(filters.minBeds) ? Math.max(0, Number(filters.minBeds)) : 0;
    return HubData.SHELTERS.filter((s) => {
      if (zone && zone !== "any" && s.zone.toLowerCase() !== zone) return false;
      if (minBeds > 0 && s.bedsOpen < minBeds) return false;
      if (filters.wheelchairAccessible === true && !s.wheelchairAccessible) return false;
      if (filters.oxygenSupport === true && !s.oxygenSupport) return false;
      if (filters.pediatricCare === true && !s.pediatricCare) return false;
      return true;
    }).map((s) => ({ ...s }));
  }

  static kitIds() {
    return HubData.KITS.map((k) => k.id);
  }

  static shelterIds() {
    return HubData.SHELTERS.map((s) => s.id);
  }
}
