# PulseDesk — Open Agentic Community Relief & Emergency Hub

Built for the **Cognizant Open Agentic Web Challenge** (*Worldwide Agentic Web / Mozilla Otari*).

PulseDesk is a zero-server, offline-resilient civic relief and emergency shelter hub built with plain HTML, CSS, and native ES modules — **no bundler, no backend LLM bills, pure HTTPS + CORS**. Both human visitors and external AI agents can discover active civic alerts, filter accessible shelters (oxygen, wheelchair, pediatric care), build a relief-kit request cart, and submit a visitor-confirmed demo pickup ticket.

## Open Agentic Web Artifacts

- `agent-manifest.json`: Public manifest declaring the `pulsedesk` network, `pulsedesk_assistant` front agent, Otari BYOK router (`https://api.otari.ai/api/v1`), and registered tools.
- `pulsedesk.hocon` → `pulsedesk.network.json`: Declarative data-only agent network with grounding rules, emergency safety guardrails, and CRUSE rendering instructions.
- `site-actions.js`: Runtime action definitions (`get_hub_state`, `find_shelters`, `add_kit_items`, `set_kit_quantities`, and irreversible `submit_relief_request` with `expectedVersion` optimistic concurrency).
- `bridge/bridge-actions.js` & `bridge/action-bridge.html`: Public read-only bridge allowing external agentic websites to query shelter capacity and active civic alerts without accessing visitor cart/request state.
- `runtime/`: Official Open Agentic Web browser runtime (copied unchanged from `cognizant-ai-labs/agentic-web`).
- `.well-known/` & `agent-mcp.json` & `links.json`: Generated conformance discovery files.

## Run Locally (with CORS)

```bash
node ../_refs/agentic-web/skills/agentify-website/scripts/serve_site.mjs . --host 127.0.0.1 --port 8093
```

Open `http://127.0.0.1:8093/`.

## Rebuild Network Artifacts

```bash
node ../_refs/agentic-web/skills/agentify-website/scripts/build_network.mjs pulsedesk.hocon --manifest agent-manifest.json
```

## Conformance Check & Unit Tests

```bash
# Unit tests
node --test tests/pulsedesk.test.mjs

# Official Open Agentic Web Stage 1 Conformance Check
node ../_refs/agentic-web/conformance/check_site.mjs http://127.0.0.1:8093/ --local-site --scripted-only
```

## Safety & Demo Notice

All shelter counts, alerts, and pickup tickets are demonstration data stored only in browser tab memory. PulseDesk cannot dial 112, dispatch ambulances, collect donations, or send SMS/email alerts.

## License

MIT
