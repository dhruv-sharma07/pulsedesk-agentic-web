# PulseDesk — Devpost Submission Packet (Cognizant Open Agentic Web Challenge)

> **Important Rule Reminder:** Devpost requires the final written description to be written in your own words (no raw AI-generated copy), and your YouTube video (< 2 min) must have your own voice narration (not AI-generated). Use the facts below as your outline.

## 1. Facts & Feature Outline (Rewrite in Your Own Voice)
- **Problem:** During heatwaves, outages, and local emergencies, static civic sites are hard to query quickly for specific needs (e.g., wheelchair + oxygen + open beds), while small municipal teams can't pay server-side LLM inference bills.
- **Solution:** PulseDesk is a zero-server, static HTTPS + CORS **Open Agentic Website** with a **two-agent network**:
  1. `pulsedesk_assistant` (front coordinator): reads alerts, kit stock, hours, manages the relief kit cart, and triggers confirmed demo pickup tickets.
  2. `shelter_triage_agent` (specialist sub-agent): filters accessible shelters and relaxes constraints if zero shelters match.
- **Conforming Tech:** Plain HTML/CSS/ES modules, official Open Agentic Web runtime (`runtime/`), `agent-manifest.json`, compiled `pulsedesk.network.json`, `.well-known/`, `agent-mcp.json`, and public read-only `bridge/bridge-actions.js` (never exposes visitor cart/request state!).
- **Safety & Guardrails:**
  - Optimistic concurrency (`expectedVersion`) prevents stale kit submissions.
  - Browser confirmation dialog gates irreversible `submit_relief_request`.
  - Grounding rules prohibit inventing bed counts, ticket IDs, or emergency numbers and direct life-threatening cases to dial `112`.
  - Zero server-side API keys (visitor BYOK with Otari default `https://api.otari.ai/api/v1`).

## 2. < 2-Minute YouTube Video Shot List
- **0:00–0:20:** Open PulseDesk on its public HTTPS URL. Briefly explain the zero-server civic relief concept (112 banner, active alerts, accessible shelter filters).
- **0:20–0:50:** Open `agent-manifest.json` and `pulsedesk.network.json` briefly, then show **AI model settings** (BYOK via Otari).
- **0:50–1:25:** Ask the assistant: *"Which shelters have oxygen support and wheelchair access right now?"* → watch `pulsedesk_assistant` delegate to `shelter_triage_agent` and call `website_find_shelters`.
- **1:25–1:55:** Ask *"Add 2 ORS hydration packs and submit a pickup request at Arera Community Relief Center under Priya Sharma."* → show the cart updating and the **confirmation dialog popping up** before the irreversible ticket executes!

## 3. Deploy Steps (Public HTTPS + CORS)
- **Cloudflare Pages / Netlify:** Deploy `civic-aid-agentic` as a static folder (`_headers` is already included for `Access-Control-Allow-Origin: *`).
- **Vercel:** Run `vercel --prod` from `civic-aid-agentic` (`vercel.json` is already included for CORS headers).
- **Verify Live URL:**
  ```bash
  node ../_refs/agentic-web/conformance/check_site.mjs https://YOUR-LIVE-URL/
  ```
  (Set `CONFORMANCE_OTARI_API_KEY` if you want to verify the single real Otari model call too.)

## 4. Otari Feedback Checklist (Required if using Mozilla Otari)
- Include your Otari account email on the Devpost form.
- Write 1–2 honest sentences on a real friction point you hit with Otari and how it could improve.
