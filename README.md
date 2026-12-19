# Zapier

Connect ADI agents and assistants to [Zapier](https://zapier.com/mcp) through Zapier's official remote Model Context Protocol (MCP) server, and kick off ADI events or agents from any Zap using Webhooks by Zapier. Give your agents controlled access to thousands of SaaS actions across your Zapier-connected apps.

| kind | name | what it is |
| --- | --- | --- |
| mcp | `zapier` | Zapier's official Streamable HTTP MCP server (`https://mcp.zapier.com/api/v1/connect`) |
| trigger | `zapier-webhook` | Webhook trigger (`POST /api/hooks/zapier-webhook`) that verifies a shared secret header, emits `zapier.<event>` ADI events, and optionally launches an agent |

## What it does

- **8,000+ app integrations** — Bridge ADI agents to your existing Zapier app connections.
- **Fine-grained action control** — Enable only the exact actions you want agents to execute.
- **Cross-tool automation** — Chain lookups and actions across your entire SaaS stack.
- **Webhook automation** — Receive POST actions from **Webhooks by Zapier**, verify a shared header secret, emit `zapier.<event>` platform events, and optionally launch an ADI agent with the Zap payload.

## Install it

```sh
adi-mono marketplace install adi/zapier
```

This registers:

1. The `zapier` MCP server definition (`https://mcp.zapier.com/api/v1/connect`, Streamable HTTP transport) in your ADI MCP store.
2. The `zapier-webhook` webhook trigger (installed **disabled** by default).

Attach the MCP server to any ADI agent in **Settings → Agents** or via CLI:

```sh
adi-mono agents save <your-agent> --mcp zapier
```

Verify both elements:

```sh
adi-mono mcp show zapier
adi-mono triggers show zapier-webhook
```

## Configure the webhook trigger

1. **Register on ADI Relay and enable the trigger**:

```sh
adi-mono triggers save zapier-webhook --enabled true \
  --extra relay=public-eu \
  --extra agent=<your-agent>
```

2. **Add a Webhooks by Zapier POST step** — In any Zap, add a **Webhooks by Zapier → POST** action pointing to your relay URL with Payload Type `json`, include optional fields like `event`, `source`, `title`, `message`, and `url`, and add an HTTP Header `x-zapier-secret` with a random secret value.

3. **Store the secret in ADI** so `zapier-webhook` verifies every delivery:

```sh
adi-mono secrets set ZAPIER_WEBHOOK_SECRET "<your-zapier-webhook-secret>"
```

### Trigger settings (`[extra]`)

| key | default | description |
| --- | --- | --- |
| `webhook_secret_env` | `ZAPIER_WEBHOOK_SECRET` | Name of the ADI secret holding your shared Zapier webhook header secret. |
| `secret_header` | `x-zapier-secret` | Incoming HTTP header checked against the secret (supports `Authorization: Bearer <secret>` if set to `authorization`). |
| `agent` | `""` | Optional ADI agent id to launch when a matching webhook arrives. |
| `events` | `*` | Comma-separated `event` values that launch `agent` (`*` matches all). |
| `emit_events` | `true` | Emit `zapier.<event>` events onto the ADI event bus. |

## Authentication (MCP)

- **Transport**: Streamable HTTP (`https://mcp.zapier.com/api/v1/connect`)
- **Auth**: OAuth 2.1 — sign in with your Zapier account when prompted.

## Verify

Once connected and authenticated, try asking your agent:

> "List the Zapier actions currently enabled for my account."

## Links

- Official MCP documentation: https://zapier.com/mcp
- Webhooks by Zapier documentation: https://zapier.com/apps/webhook/integrations
