# Zapier MCP

Connect ADI agents and assistants to [Zapier](https://zapier.com/mcp) through Zapier's official remote Model Context Protocol (MCP) server. Give your agents controlled access to thousands of SaaS actions across your Zapier-connected apps.

| kind | name | what it is |
| --- | --- | --- |
| mcp | `zapier` | Zapier's official Streamable HTTP MCP server (`https://mcp.zapier.com/api/v1/connect`) |

## What it does

- **8,000+ app integrations** — Bridge ADI agents to your existing Zapier app connections.
- **Fine-grained action control** — Enable only the exact actions you want agents to execute.
- **Cross-tool automation** — Chain lookups and actions across your entire SaaS stack.

## Install it

```sh
adi-mono marketplace install adi/zapier
```

This registers the `zapier` MCP server definition (`https://mcp.zapier.com/api/v1/connect`, Streamable HTTP transport) in your ADI MCP store.

Attach it to any ADI agent in **Settings → Agents** or via CLI:

```sh
adi-mono agents save <your-agent> --mcp zapier
```

Verify the server definition:

```sh
adi-mono mcp show zapier
```

## Authentication

- **Transport**: Streamable HTTP (`https://mcp.zapier.com/api/v1/connect`)
- **Auth**: OAuth 2.1 — sign in with your Zapier account when prompted.

## Verify

Once connected and authenticated, try asking your agent:

> "List the Zapier actions currently enabled for my account."

## Links

- Official MCP documentation: https://zapier.com/mcp
