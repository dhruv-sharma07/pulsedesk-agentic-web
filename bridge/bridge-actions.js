import { HubData } from "../data.js";

/**
 * Public read-only bridge actions shared with external Open Agentic Web partner sites.
 * Returns only public civic shelter/alert/kit info — never private visitor cart/request state.
 */
class BridgeActions {
  static EVERY_SITE = ["*"];

  static registerActions(actions) {
    actions.register({
      name: "get_hub_state",
      description:
        "Read public PulseDesk civic relief alerts, shelter capacities, relief kit catalog, operating hours, and demo limitations.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: async () => ({
        ok: true,
        site: { ...HubData.SITE_INFO },
        alerts: HubData.ALERTS.map((a) => ({ ...a })),
        shelters: HubData.SHELTERS.map((s) => ({ ...s })),
        kits: HubData.KITS.map((k) => ({ ...k })),
      }),
    });

    actions.register({
      name: "find_shelters",
      description:
        "Filter public PulseDesk shelters by zone, minimum open beds, wheelchair access, oxygen support, or pediatric care.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          zone: { type: "string", enum: ["any", "Central", "South", "South-West", "North-West"] },
          minBeds: { type: "integer", minimum: 0, maximum: 500 },
          wheelchairAccessible: { type: "boolean" },
          oxygenSupport: { type: "boolean" },
          pediatricCare: { type: "boolean" },
        },
      },
      execute: async (args) => {
        const matches = HubData.filterShelters(args);
        return { ok: true, count: matches.length, shelters: matches };
      },
    });
  }
}

export const registerActions = BridgeActions.registerActions;
