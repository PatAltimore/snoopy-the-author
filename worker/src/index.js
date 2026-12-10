// Snoopy the Author push service (Cloudflare Worker).
//   POST /subscribe    { subscription, welcome? }  saves a browser push subscription
//   POST /unsubscribe  { endpoint }                removes it
//   cron (15:03 and 16:03 UTC)                     sends today's line at 8 AM Pacific
import { pickLine, citation, BOOK } from "../../pick.js";
import { sendPush, b64u } from "./webpush.js";

const SITE = "https://pataltimore.github.io/snoopy-the-author/";
const ALLOWED_ORIGINS = ["https://pataltimore.github.io", "http://localhost:8123"];
// Only real browser push services, so the worker can't be pointed at arbitrary URLs.
const PUSH_HOSTS = [/\.googleapis\.com$/, /\.push\.apple\.com$/, /\.mozilla\.com$/, /\.notify\.windows\.com$/];

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin");
    const cors = {
      "Access-Control-Allow-Origin": ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0],
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      Vary: "Origin",
    };
    const reply = (status, data) => Response.json(data, { status, headers: cors });
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });

    const { pathname } = new URL(request.url);
    if (request.method === "GET" && pathname === "/") return reply(200, { ok: true });
    if (request.method !== "POST") return reply(405, { error: "method not allowed" });

    const text = await request.text();
    if (text.length > 4096) return reply(413, { error: "too large" });
    let body;
    try { body = JSON.parse(text); } catch { return reply(400, { error: "bad json" }); }

    if (pathname === "/subscribe") {
      const sub = cleanSubscription(body?.subscription);
      if (!sub) return reply(400, { error: "bad subscription" });
      await env.SUBS.put(await keyFor(sub.endpoint), "", { metadata: sub });
      if (body.welcome) {
        const line = pickLine(await loadLines());
        const res = await sendPush(sub, message(line, "Happiness is notifications from Snoopy the author!"), vapid(env));
        if (!res.ok) return reply(502, { error: `push service said ${res.status}` });
      }
      return reply(200, { ok: true });
    }
    if (pathname === "/unsubscribe") {
      if (typeof body?.endpoint !== "string") return reply(400, { error: "missing endpoint" });
      await env.SUBS.delete(await keyFor(body.endpoint));
      return reply(200, { ok: true });
    }
    return reply(404, { error: "not found" });
  },

  async scheduled(event, env, ctx) {
    // Crons are UTC; both 15:03 and 16:03 run, and only the one that is 8 AM Pacific sends.
    if (!env.ALWAYS_SEND && pacificHour(new Date(event.scheduledTime)) !== 8) return;
    ctx.waitUntil(sendAll(env));
  },
};

async function sendAll(env) {
  const line = pickLine(await loadLines());
  const payload = message(line);
  let sent = 0, removed = 0, failed = 0, cursor;
  do {
    const page = await env.SUBS.list({ cursor });
    for (const { name, metadata: sub } of page.keys) {
      if (!sub) continue;
      const res = await sendPush(sub, payload, vapid(env));
      if (res.status === 404 || res.status === 410) { await env.SUBS.delete(name); removed++; }
      else if (res.ok) sent++;
      else { failed++; console.log(`push failed ${res.status}: ${await res.text()}`); }
    }
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor);
  console.log(`line ${line.id}: sent ${sent}, removed ${removed}, failed ${failed}`);
}

function message(line, title = "Snoopy the Author") {
  const source = line.strip_date ? citation(line) : line.book_page ? `${BOOK.title} (${BOOK.year})` : null;
  return {
    title,
    body: source ? `${line.text}\n— ${source}` : line.text,
    url: `${SITE}?id=${line.id}`,
  };
}

// Lines come from the live site, so editing lines.json needs no worker redeploy.
async function loadLines() {
  const res = await fetch(`${SITE}lines.json`, { cf: { cacheTtl: 300 } });
  if (!res.ok) throw new Error(`lines.json: ${res.status}`);
  return res.json();
}

function vapid(env) {
  return { jwk: JSON.parse(env.VAPID_PRIVATE_JWK), subject: SITE };
}

function pacificHour(date) {
  return Number(new Intl.DateTimeFormat("en-US", { timeZone: "America/Los_Angeles", hour: "numeric", hourCycle: "h23" }).format(date));
}

function cleanSubscription(s) {
  if (!s || typeof s.endpoint !== "string" || typeof s.keys?.p256dh !== "string" || typeof s.keys?.auth !== "string") return null;
  let url;
  try { url = new URL(s.endpoint); } catch { return null; }
  if (url.protocol !== "https:" || !PUSH_HOSTS.some(re => re.test(url.hostname))) return null;
  if (s.endpoint.length > 600 || s.keys.p256dh.length > 120 || s.keys.auth.length > 40) return null;
  return { endpoint: s.endpoint, keys: { p256dh: s.keys.p256dh, auth: s.keys.auth } };
}

async function keyFor(endpoint) {
  return b64u(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(endpoint)));
}
