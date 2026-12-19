import { timingSafeEqual } from "node:crypto";
import { agents, events, secrets, trigger } from "@adi/sdk";

if (!trigger.hasPayload()) {
  console.log("[zapier-webhook] empty payload (manual test fire) — nothing to process");
  process.exit(0);
}

const rawBytes = await trigger.rawPayload();
const headers = await trigger.headers();

const secretVar = trigger.extra("webhook_secret_env", "ZAPIER_WEBHOOK_SECRET")!;
const secretHeaderName = trigger.extra("secret_header", "x-zapier-secret")!.toLowerCase();
const webhookSecret = await secrets.get(secretVar);

if (webhookSecret) {
  let provided = headers[secretHeaderName] ?? "";
  if (secretHeaderName === "authorization" && /^bearer\s+/i.test(provided)) {
    provided = provided.replace(/^bearer\s+/i, "").trim();
  }
  const a = Buffer.from(provided, "utf8");
  const b = Buffer.from(webhookSecret, "utf8");
  if (!provided || a.length !== b.length || !timingSafeEqual(a, b)) {
    console.error(`[zapier-webhook] invalid or missing ${secretHeaderName} header`);
    process.exit(1);
  }
} else {
  console.warn(
    `[zapier-webhook] ${secretVar} is not set — skipping ${secretHeaderName} verification`,
  );
}

let payload: Record<string, any>;
try {
  payload = JSON.parse(new TextDecoder().decode(rawBytes));
} catch (err) {
  console.error(`[zapier-webhook] payload is not valid JSON: ${err}`);
  process.exit(1);
}

function clean(v: string): string {
  return v
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

const rawEvent = String(
  payload.event ?? payload.type ?? payload.trigger ?? headers["x-zapier-event"] ?? "event",
);
const eventKey = clean(rawEvent) || "event";
const source: string = payload.source ?? payload.app ?? "";
const title: string = payload.title ?? payload.subject ?? payload.name ?? rawEvent;
const message: string = payload.message ?? payload.summary ?? payload.body ?? "";
const url: string = payload.url ?? payload.link ?? "";

console.log(
  `[zapier-webhook] ${eventKey}${source ? ` [${source}]` : ""}: ${title}${url ? ` (${url})` : ""}`,
);

const summary = {
  event: eventKey,
  ...(source ? { source } : {}),
  title,
  ...(message ? { message: String(message).slice(0, 1000) } : {}),
  ...(url ? { url } : {}),
  payload,
};

if (trigger.extraBool("emit_events", true)) {
  const eventName = `zapier.${eventKey}`;
  try {
    await events.emit(eventName, summary);
  } catch (err) {
    console.error(`[zapier-webhook] failed to emit ${eventName}: ${err}`);
  }
}

const agent = trigger.extra("agent");
const eventsRaw = trigger.extra("events", "*")!;
const allowedEvents =
  eventsRaw === "*"
    ? null
    : new Set(
        eventsRaw
          .split(",")
          .map((s) => clean(s.trim()))
          .filter(Boolean),
      );

if (agent && (!allowedEvents || allowedEvents.has(eventKey))) {
  const lines = [
    `Zapier webhook (${eventKey})${source ? ` from ${source}` : ""}: ${title}`,
    message ? `Message: ${String(message).slice(0, 1000)}` : "",
    url ? `URL: ${url}` : "",
    `Payload: ${JSON.stringify(payload).slice(0, 1500)}`,
    "",
    "Handle this Zapier event using the zapier MCP server (and any other relevant tools) and summarize the actions taken.",
  ].filter((line, idx, arr) => line !== "" || (idx > 0 && idx < arr.length - 1));

  try {
    await agents.run(agent, { message: lines.join("\n") });
  } catch (err) {
    console.error(`[zapier-webhook] failed to launch agent ${agent}: ${err}`);
    process.exit(1);
  }
}
