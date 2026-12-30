import { HubData } from "./data.js";
import { App } from "./script.js";

/**
 * Registers PulseDesk's verified Open Agentic Web tools with the browser runtime.
 * `submit_relief_request` is marked `irreversible` so the runtime asks the visitor to confirm.
 */
class SiteActions {
  static registerActions(actions) {
    actions.register({
      name: "get_hub_state",
      description:
        "Read live PulseDesk state: active civic alerts, relief shelters, relief kit catalog/limits, current kit cart with version, latest demo ticket in this tab, current timestamp, and site limitations. Call this before answering questions about alerts, shelters, or kits, and in the same turn before submit_relief_request.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => App.page.getState(),
    });

    actions.register({
      name: "find_shelters",
      description:
        "Filter PulseDesk relief shelters and health centers by zone, minimum open beds, wheelchair access, oxygen support, or pediatric care.",
      effect: "read",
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
      execute: (args) => App.page.findShelters(args),
    });

    actions.register({
      name: "add_kit_items",
      description:
        "Add a quantity of one relief kit to the visible kit request cart (reversible). Use kit IDs from website_get_hub_state.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["id", "quantity"],
        properties: {
          id: { type: "string", enum: HubData.kitIds() },
          quantity: { type: "integer", minimum: 1, maximum: 6 },
        },
      },
      execute: (args) => App.page.addItem(args.id, args.quantity),
    });

    actions.register({
      name: "set_kit_quantities",
      description:
        "Set exact quantities for listed relief kits (0 removes an item). Validates every line before changing the cart.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["items"],
        properties: {
          items: {
            type: "array",
            minItems: 1,
            maxItems: HubData.KITS.length,
            items: {
              type: "object",
              additionalProperties: false,
              required: ["id", "quantity"],
              properties: {
                id: { type: "string", enum: HubData.kitIds() },
                quantity: { type: "integer", minimum: 0, maximum: 6 },
              },
            },
          },
        },
      },
      execute: (args) => App.page.setQuantities(args.items),
    });

    actions.register({
      name: "submit_relief_request",
      description:
        "Submit a simulated demo relief-kit pickup ticket for the entire current kit cart. Call website_get_hub_state in the same turn first to pass expectedVersion. Triggers visitor confirmation before running. No real dispatch or SMS occurs.",
      effect: "irreversible",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["requesterName", "shelterId", "expectedVersion"],
        properties: {
          requesterName: { type: "string", maxLength: 80 },
          shelterId: { type: "string", enum: HubData.shelterIds() },
          pickupWindow: { type: "string", maxLength: 40 },
          accessibilityNote: { type: "string", maxLength: 180 },
          expectedVersion: { type: "integer", minimum: 0 },
        },
      },
      execute: (args) => App.page.submitRequest(args),
    });
  }
}

export const registerActions = SiteActions.registerActions;
