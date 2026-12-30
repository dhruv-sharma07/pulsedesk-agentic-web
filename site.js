import { App } from "./script.js";
import { ChatFollow } from "./chat-follow.js";

export class AssistantMount {
  static GREETING =
    "I'm the PulseDesk coordinator. I check active alerts, delegate shelter filtering (oxygen, wheelchair, pediatric) to our triage specialist agent, manage your relief kit cart, and submit a confirmed demo pickup ticket.";

  static DIALOGS = {
    submit_relief_request: {
      title: "Submit this demo relief ticket?",
      sentence:
        "This creates a simulated demo pickup ticket in your browser tab. No real dispatch, SMS, or payment occurs.",
      confirm: "Submit demo ticket",
      decline: "Cancel",
    },
  };

  static async start() {
    const status = document.querySelector("#assistant-status");
    const siteBase = new URL("./", import.meta.url).href;
    try {
      const { boot } = await import("./runtime/index.js");
      const booted = await boot("#agent-app", {
        originUrl: siteBase,
        sandboxWorkerUrl: new URL("runtime/sandbox-worker.js", siteBase).href,
      });
      AssistantMount.engine = booted.engine;
      AssistantMount.defaultReview = booted.engine.onActionConfirm;
      booted.engine.onActionConfirm = AssistantMount.review;
      ChatFollow.start(document.querySelector("#agent-app"));
      const needsKey =
        !booted.engine.mockLLM &&
        !booted.engine.publisherFundedLLM &&
        (!booted.engine.byokKey || booted.engine.byokKey === "demo");
      status.textContent = needsKey
        ? "Assistant ready — add your Otari or compatible LLM API key under AI model settings below."
        : "Assistant connected to PulseDesk.";
      if (!needsKey) {
        const first = document.querySelector("#ns-msgs .ns-msg.bot");
        if (first) first.textContent = AssistantMount.GREETING;
      }
      return booted.engine;
    } catch (error) {
      status.textContent = "The assistant could not load. You can still use PulseDesk directly.";
      console.error("PulseDesk assistant startup failed", error);
      return null;
    }
  }

  static async review(items) {
    const pageOrigin = new URL(document.URL).origin;
    if (items.length === 1 && items[0].origin === pageOrigin && items[0].action === "submit_relief_request") {
      const check = App.page.checkRequest(items[0].arguments || {});
      if (!check.ok) throw new Error(check.reason);
      return AssistantMount.openModal(items[0].arguments, check);
    }
    return AssistantMount.defaultReview(items);
  }

  static openModal(args, check) {
    return new Promise((resolve) => {
      const dlg = document.createElement("dialog");
      dlg.className = "confirm-dialog";
      const h = document.createElement("h3");
      h.textContent = AssistantMount.DIALOGS.submit_relief_request.title;
      const p = document.createElement("p");
      p.textContent = AssistantMount.DIALOGS.submit_relief_request.sentence;
      const dl = document.createElement("dl");
      const pairs = [
        ["Requester", check.requesterName],
        ["Pickup Shelter", check.shelter.name],
        ["Window", check.pickupWindow],
        ["Items", check.cart.items.map((i) => `${i.name} × ${i.quantity}`).join(", ")],
        ["Total Weight", `${check.cart.totalWeightKg} kg`],
      ];
      for (const [k, v] of pairs) {
        const dt = document.createElement("dt");
        dt.textContent = k;
        const dd = document.createElement("dd");
        dd.textContent = v;
        dl.append(dt, dd);
      }
      const actions = document.createElement("div");
      actions.className = "dialog-actions";
      const no = document.createElement("button");
      no.type = "button";
      no.className = "btn-secondary";
      no.textContent = AssistantMount.DIALOGS.submit_relief_request.decline;
      const yes = document.createElement("button");
      yes.type = "button";
      yes.className = "btn-primary";
      yes.textContent = AssistantMount.DIALOGS.submit_relief_request.confirm;
      const finish = (val) => {
        dlg.close();
        dlg.remove();
        resolve(val);
      };
      no.addEventListener("click", () => finish(false));
      yes.addEventListener("click", () => finish(true));
      dlg.addEventListener("cancel", (e) => {
        e.preventDefault();
        finish(false);
      });
      actions.append(no, yes);
      dlg.append(h, p, dl, actions);
      document.body.append(dlg);
      dlg.showModal();
      yes.focus();
    });
  }
}

AssistantMount.start();
