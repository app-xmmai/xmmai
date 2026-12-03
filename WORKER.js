/**
 * XMM AI — Groq API proxy for Cloudflare Workers
 * 1. Cloudflare dashboard -> your Worker -> paste this file -> Deploy
 * 2. Settings -> Variables and Secrets, add:
 *      GROQ_API_KEY  (secret)   = your Groq API key (starts with gsk_)
 *      HORMOUZ_API_KEY (secret) = your Hormouz key (second server, used first for Iran IPs)
 *      MAX_OUT       (optional) = max output tokens per request (default 16384 = the model's ceiling)
 * 3. The model is forced to qwen/qwen3.8-27b for every request.
 *
 * NOTE: the old version clamped max_tokens to 900, which cut every generated file off.
 * The browser now decides how much to ask for (it knows your Groq tier); this Worker
 * only enforces the model's real ceiling.
 */

const MODEL = "qwen/qwen3.8-27b";
// Second provider (Hormouz). Only this ONE model is ever used on Hormouz.
// Secret needed: HORMOUZ_API_KEY
const HORMOUZ_URL = "https://api.hormouz.net/v1/chat/completions";
const HORMOUZ_MODEL = "google/gemma-4-26b-a4b-it:free";
const CONNECT_TIMEOUT_MS = 25000;
// Shown in the chat by the site (sent in the X-XMM-Notice header). Never names the provider.
const NOTICE_BUSY = "Main server busy, trying another server...";
const NOTICE_IRAN = "Using Iran compatible servers...";
const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const MODEL_MAX_OUT = 16384; // Groq's documented max completion tokens for this model

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cors(request) });
    }

    const ceiling = Math.min(Number(env.MAX_OUT) || MODEL_MAX_OUT, MODEL_MAX_OUT);

    // Image generation (Cloudflare Workers AI, free daily allowance, no extra key)
    if (new URL(request.url).pathname === "/image") return handleImage(request, env);

    // Speech to text (Firefox voice mode): forwards audio to Groq Whisper
    if (new URL(request.url).pathname === "/stt" && request.method === "POST") {
      const K = env.GROQ_API_KEY || env.API_KEY;
      if (!K) return json(request, 500, { error: { message: "GROQ_API_KEY missing on Worker" } });
      const inc = await request.formData();
      const fd = new FormData();
      fd.append("file", inc.get("file"), "a.webm");
      fd.append("model", "whisper-large-v3-turbo");
      const lg = inc.get("language"); if (lg) fd.append("language", lg);
      const r = await fetch("https://api.groq.com/openai/v1/audio/transcriptions", { method: "POST", headers: { Authorization: "Bearer " + K }, body: fd });
      const h = new Headers(cors(request)); h.set("Content-Type", "application/json");
      return new Response(await r.text(), { status: r.status, headers: h });
    }

    // Weather proxy (free keyless services, fetched from Cloudflare so it works for users in Iran)
    if (new URL(request.url).pathname === "/weather") return handleWeather(request);

    // Sandbox helpers for the in-browser terminal (git clone and curl). Only our own sites may use them.
    const _path = new URL(request.url).pathname;
    if (_path.startsWith("/git/")) return handleGit(request);
    if (_path === "/fetch") return handleFetch(request);

    // Diagnostics: open  <worker-url>/hormouz-test  in a browser. Shows your detected country and what Hormouz answers.
    if (new URL(request.url).pathname === "/hormouz-test") {
      const country = request.headers.get("CF-IPCountry") || (request.cf && request.cf.country) || "";
      if (!env.HORMOUZ_API_KEY) return json(request, 200, { country, hormouz_key: false, hint: "Add the HORMOUZ_API_KEY secret to this Worker" });
      try {
        const r = await callHormouz({ messages: [{ role: "user", content: "Say OK" }], stream: false, max_tokens: 20 }, env.HORMOUZ_API_KEY);
        const t = await r.text();
        return json(request, 200, { country, hormouz_key: true, hormouz_status: r.status, model: HORMOUZ_MODEL, hormouz_answer: t.slice(0, 600) });
      } catch (e) {
        return json(request, 200, { country, hormouz_key: true, hormouz_error: String((e && e.message) || e) });
      }
    }

    // Health check: open the Worker URL in a browser to see how it is configured
    if (request.method === "GET") {
      return json(request, 200, {
        ok: true,
        has_key: !!(env.GROQ_API_KEY || env.API_KEY),
        has_hormouz_key: !!env.HORMOUZ_API_KEY,
        country: request.headers.get("CF-IPCountry") || (request.cf && request.cf.country) || "",
        api_url: GROQ_URL,
        model: MODEL,
        max_output_tokens: ceiling
      });
    }

    if (request.method !== "POST") {
      return new Response("Method not allowed", { status: 405, headers: cors(request) });
    }

    const origin = request.headers.get("Origin") || "";
    const allowed = [
      "https://xmm-ai.com",
      "https://www.xmm-ai.com",
      "https://xmmai.vercel.app",
      "https://xmm-ai.pages.dev",
      "https://xmmai.freedev.app",
      "https://app-xmmai.github.io",
      "https://xmmcraft.qzz.io",
      "http://localhost:5500",
      "http://127.0.0.1:5500",
      "http://localhost:3000",
      "http://127.0.0.1:3000"
    ];
    const ok =
      !origin ||
      allowed.includes(origin) ||
      origin.endsWith(".vercel.app") || origin.endsWith(".xmm-ai.com") || origin.endsWith(".pages.dev") ||
      origin.endsWith(".workers.dev");
    // origin check relaxed: a 403 here was blocking some users (e.g. Persian replies); the key never leaves the Worker anyway
    if (!ok && !origin.startsWith("http")) {
      return new Response("Forbidden", { status: 403, headers: cors(request) });
    }

    const KEY = env.GROQ_API_KEY || env.API_KEY;
    if (!KEY) {
      return json(request, 500, { error: { message: "GROQ_API_KEY missing on Worker" } });
    }

    let payload;
    try { payload = await request.json(); } catch { payload = {}; }
    if (!payload || typeof payload !== "object") payload = {};

    // Web search: the client may ask for a Groq Compound model (built-in web search). Everything else stays on MODEL.
    const SEARCH_MODELS = ["groq/compound", "groq/compound-mini"];
    const isSearch = SEARCH_MODELS.includes(payload.model);
    payload.model = isSearch ? payload.model : MODEL;
    // Respect what the client asks for, but never exceed the model's real limit.
    payload.max_tokens = Math.max(16, Math.min(Number(payload.max_tokens) || 1024, ceiling));
    delete payload.max_completion_tokens;
    delete payload.response_format;
    delete payload.reasoning_format;
    // No hidden thinking = much faster first token (the client also sends /no_think).
    if (isSearch) delete payload.reasoning_effort;
    else if (!payload.reasoning_effort) payload.reasoning_effort = "none";

    // ---- Provider order: Iran IP -> Hormouz first, then Groq. Everywhere else -> Groq first, then Hormouz.
    const country = (request.headers.get("CF-IPCountry") || (request.cf && request.cf.country) || "").toUpperCase();
    const isIran = country === "IR";
    const HKEY = env.HORMOUZ_API_KEY;
    // Web search models only exist on Groq, so they never go to Hormouz.
    let order = isIran ? ["hormouz", "groq"] : ["groq", "hormouz"];
    if (isSearch || !HKEY) order = order.filter((n) => n === "groq");

    let lastStatus = 503, lastMsg = "All servers are busy";
    for (let i = 0; i < order.length; i++) {
      const name = order[i];
      let res;
      try {
        res = name === "groq" ? await tryGroq(payload, KEY) : await callHormouz(payload, HKEY);
      } catch (e) {
        lastStatus = 503; lastMsg = String((e && e.message) || e).slice(0, 200);
        continue;
      }
      if (!res.ok) {
        const txt = await res.text();
        lastStatus = res.status;
        lastMsg = txt.slice(0, 300);
        try { const j = JSON.parse(txt); lastMsg = (j.error && (j.error.message || j.error)) || j.message || lastMsg; } catch {}
        if (typeof lastMsg !== "string") lastMsg = JSON.stringify(lastMsg);
        continue; // try the next server
      }
      let notice = "";
      if (isIran && i === 0 && name === "hormouz") notice = NOTICE_IRAN;
      else if (i > 0) notice = NOTICE_BUSY;
      const headers = new Headers(res.headers);
      Object.entries(cors(request)).forEach(([k, v]) => headers.set(k, v));
      if (notice) headers.set("X-XMM-Notice", notice);
      return new Response(res.body, { status: res.status, headers });
    }

    return json(request, lastStatus, {
      error: { message: `All servers failed (last ${lastStatus}): ${lastMsg}` }
    });
  }
};

// Groq call, with the one-time retry if the model rejects reasoning_effort.
async function tryGroq(payload, key) {
  let r = await callGroq(payload, key);
  if (r.status === 400 && payload.reasoning_effort) {
    const txt = await r.clone().text();
    if (/reasoning/i.test(txt)) {
      const p2 = { ...payload }; delete p2.reasoning_effort;
      r = await callGroq(p2, key);
    }
  }
  return r;
}

// Gemma-style models often reject a "system" role or two messages with the same role in a row.
// So for Hormouz: fold system text into the first user message and merge same-role neighbours.
function hormouzMessages(msgs) {
  const flat = (c) => (typeof c === "string" ? c : Array.isArray(c) ? c.filter((x) => x && x.type === "text").map((x) => x.text).join("\n") : "");
  const sys = [], rest = [];
  for (const m of Array.isArray(msgs) ? msgs : []) {
    if (!m) continue;
    if (m.role === "system") sys.push(flat(m.content));
    else rest.push({ role: m.role === "assistant" ? "assistant" : "user", content: m.content });
  }
  const out = [];
  for (const m of rest) {
    const last = out[out.length - 1];
    if (last && last.role === m.role && typeof last.content === "string" && typeof m.content === "string") last.content += "\n\n" + m.content;
    else out.push({ ...m });
  }
  if (sys.length) {
    const pre = sys.filter(Boolean).join("\n\n");
    if (!out.length || out[0].role !== "user") out.unshift({ role: "user", content: pre });
    else if (typeof out[0].content === "string") out[0].content = pre + "\n\n" + out[0].content;
    else out[0].content = [{ type: "text", text: pre }, ...out[0].content];
  }
  return out;
}

async function postHormouz(body, key) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), CONNECT_TIMEOUT_MS);
  try {
    return await fetch(HORMOUZ_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify(body),
      signal: ctrl.signal
    });
  } finally { clearTimeout(timer); }
}

// Hormouz call: forced model, Groq-only options removed. If it says "bad request", retry once with a minimal body.
async function callHormouz(payload, key) {
  const full = {
    model: HORMOUZ_MODEL,
    messages: hormouzMessages(payload.messages),
    stream: payload.stream === true,
    temperature: payload.temperature,
    max_tokens: payload.max_tokens
  };
  if (full.temperature === undefined) delete full.temperature;
  let r = await postHormouz(full, key);
  if (r.status === 400 || r.status === 422) {
    const mini = { model: HORMOUZ_MODEL, messages: full.messages, stream: full.stream, max_tokens: Math.min(Number(full.max_tokens) || 2048, 4096) };
    r = await postHormouz(mini, key);
  }
  return r;
}

function callGroq(payload, key) {
  return fetch(GROQ_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify(payload)
  });
}

function json(request, status, obj) {
  return new Response(JSON.stringify(obj, null, 2), {
    status,
    headers: { ...cors(request), "Content-Type": "application/json" }
  });
}

function cors(request) {
  const origin = request.headers.get("Origin") || "https://xmmai.vercel.app";
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Git-Protocol, Accept, Authorization",
    "Access-Control-Expose-Headers": "X-XMM-Notice",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin"
  };
}


/* ---------- IMAGES: Cloudflare Workers AI (free DAILY allowance, works from Iran) ----------
 * Setup: Worker -> Settings -> Bindings -> Add -> Workers AI -> Variable name: AI
 * Free plan: 10,000 neurons per day, resets every day (no monthly limit).
 * One image per 20 seconds per user IP address.
 */
const IMG_COOLDOWN = 20; // seconds, per user IP

async function handleImage(request, env) {
  if (request.method !== "POST") return json(request, 405, { error: "POST only" });
  const origin = request.headers.get("Origin") || "";
  const okOrigin =
    !origin ||
    origin.endsWith(".vercel.app") || origin.endsWith(".pages.dev") ||
    origin.endsWith(".workers.dev") ||
    origin.endsWith(".freedev.app") ||
    origin === "https://xmm-ai.com" || origin === "https://www.xmm-ai.com" || origin.endsWith(".xmm-ai.com") ||
    origin === "https://app-xmmai.github.io" ||
    origin === "https://xmmcraft.qzz.io" ||
    origin.startsWith("http://localhost") ||
    origin.startsWith("http://127.0.0.1");
  if (!okOrigin) return json(request, 403, { error: "Forbidden origin" });
  if (!env.AI) return json(request, 500, { error: "Workers AI binding missing: add a binding named AI" });

  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  const cache = caches.default;
  const ckey = new Request("https://xmm-cooldown.local/" + encodeURIComponent(ip));
  const hit = await cache.match(ckey);
  if (hit) {
    const t = Number(hit.headers.get("X-Until")) || 0;
    const wait = Math.max(1, Math.ceil((t - Date.now()) / 1000));
    return json(request, 429, { error: "Cool down: wait " + wait + "s", wait });
  }
  await cache.put(ckey, new Response("1", {
    headers: { "Cache-Control": "max-age=" + IMG_COOLDOWN, "X-Until": String(Date.now() + IMG_COOLDOWN * 1000) }
  }));

  let b = {};
  try { b = await request.json(); } catch {}
  const prompt = String(b.prompt || "").slice(0, 1000);
  if (!prompt) return json(request, 400, { error: "No prompt" });
  const snap = (n) => Math.max(256, Math.min(1024, Math.round((Number(n) || 1024) / 64) * 64));
  const w = snap(b.width), h = snap(b.height);

  const flux = () => env.AI.run("@cf/black-forest-labs/flux-1-schnell", { prompt, steps: 6 });
  const sdxl = () => env.AI.run("@cf/bytedance/stable-diffusion-xl-lightning", { prompt, width: w, height: h });
  const dream = () => env.AI.run("@cf/lykon/dreamshaper-8-lcm", { prompt, width: Math.min(w, 768), height: Math.min(h, 768) });
  const runs = w === h ? [flux, sdxl, dream] : [sdxl, flux, dream];

  let lastErr = "";
  for (const run of runs) {
    try {
      const out = await run();
      let data;
      if (out && typeof out === "object" && out.image) data = "data:image/jpeg;base64," + out.image;
      else {
        const u8 = new Uint8Array(await new Response(out).arrayBuffer());
        let bin = "";
        for (let i = 0; i < u8.length; i += 0x8000) bin += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
        data = "data:image/png;base64," + btoa(bin);
      }
      if (data.length > 2000) return json(request, 200, { image: data });
    } catch (e) {
      lastErr = String((e && e.message) || e).slice(0, 160);
    }
  }
  await cache.delete(ckey);
  return json(request, 502, { error: "Image engines failed: " + lastErr });
}


/* ---------- WEATHER: GET /weather?q=City or ?lat=..&lng=..&q=Label ----------
 * Uses Open-Meteo + OpenStreetMap (Nominatim) and falls back to wttr.in. No keys needed.
 * The browser calls this Worker, so users where those sites are blocked (Iran) still get weather. */
async function handleWeather(request) {
  const u = new URL(request.url);
  const q = (u.searchParams.get("q") || "").replace(/\s+/g, " ").trim().slice(0, 80);
  const lat = u.searchParams.get("lat"), lng = u.searchParams.get("lng");
  const get = async (url, ms = 8000) => {
    const c = new AbortController(), t = setTimeout(() => c.abort(), ms);
    try {
      const r = await fetch(url, { signal: c.signal, headers: { "User-Agent": "xmm-ai.com weather proxy", Accept: "application/json" } });
      if (!r.ok) throw new Error("HTTP " + r.status);
      return await r.json();
    } finally { clearTimeout(t); }
  };
  let hit = null;
  if (lat && lng && !isNaN(+lat) && !isNaN(+lng)) hit = { lat: +lat, lng: +lng, label: q || "Weather" };
  else if (q) {
    const ws = q.replace(/[,،]/g, " ").split(" ").filter(Boolean);
    const cands = [q];
    for (let n = ws.length - 1; n >= 1; n--) cands.push(ws.slice(0, n).join(" "));
    for (const c of cands) {
      if (hit) break;
      try {
        const g = await get("https://geocoding-api.open-meteo.com/v1/search?count=1&language=en&name=" + encodeURIComponent(c), 5000);
        const r = g.results && g.results[0];
        if (r) hit = { lat: r.latitude, lng: r.longitude, label: r.name + (r.admin1 ? ", " + r.admin1 : "") + (r.country ? ", " + r.country : "") };
      } catch {}
    }
    if (!hit) {
      try {
        const n = await get("https://nominatim.openstreetmap.org/search?format=json&accept-language=en&limit=1&q=" + encodeURIComponent(q), 6000);
        if (n && n[0]) hit = { lat: +n[0].lat, lng: +n[0].lon, label: String(n[0].display_name).split(",").slice(0, 3).join(",").trim() };
      } catch {}
    }
  }
  if (hit) {
    try {
      const om = await get("https://api.open-meteo.com/v1/forecast?latitude=" + hit.lat + "&longitude=" + hit.lng +
        "&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m" +
        "&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=7", 9000);
      return wjson(request, { label: hit.label, om });
    } catch {}
  }
  if (q) {
    for (const name of [q, q.split(/[ ,]+/)[0]]) {
      try { return wjson(request, { label: q, wttr: await get("https://wttr.in/" + encodeURIComponent(name) + "?format=j1", 9000) }); } catch {}
    }
  }
  return json(request, 404, { error: "Place not found" });
}

function wjson(request, obj) {
  return new Response(JSON.stringify(obj), {
    status: 200,
    headers: { ...cors(request), "Content-Type": "application/json", "Cache-Control": "public, max-age=600" }
  });
}


/* ---------- SANDBOX: git + curl proxies for the in-browser terminal ---------- */
function originOk(request) {
  const o = request.headers.get("Origin") || "";
  return !o || o === "https://xmm-ai.com" || o.endsWith(".xmm-ai.com") || o.endsWith(".vercel.app") ||
    o.endsWith(".pages.dev") || o.endsWith(".workers.dev") || o.startsWith("http://localhost") || o.startsWith("http://127.0.0.1");
}

// /git/<host>/<path>  ->  https://<host>/<path>   (isomorphic-git "corsProxy" format)
async function handleGit(request) {
  if (!originOk(request)) return json(request, 403, { error: "Forbidden origin" });
  const u = new URL(request.url);
  const rest = u.pathname.slice(5);
  const host = rest.split("/")[0].toLowerCase();
  if (!["github.com", "gitlab.com", "bitbucket.org", "codeberg.org"].includes(host)) {
    return json(request, 403, { error: "Only github.com, gitlab.com, bitbucket.org and codeberg.org are allowed" });
  }
  if (request.method !== "GET" && request.method !== "POST") return json(request, 405, { error: "Method not allowed" });
  const h = new Headers();
  for (const k of ["content-type", "accept", "git-protocol", "authorization"]) {
    const v = request.headers.get(k); if (v) h.set(k, v);
  }
  h.set("user-agent", "git/isomorphic-git");
  const r = await fetch("https://" + rest + u.search, {
    method: request.method, headers: h, redirect: "follow",
    body: request.method === "POST" ? request.body : undefined
  });
  const oh = new Headers();
  const ct = r.headers.get("content-type"); if (ct) oh.set("content-type", ct);
  Object.entries(cors(request)).forEach(([k, v]) => oh.set(k, v));
  return new Response(r.body, { status: r.status, headers: oh });
}

// /fetch?url=...  (GET only, text, size-capped) used by "curl" in the terminal
async function handleFetch(request) {
  if (!originOk(request)) return json(request, 403, { error: "Forbidden origin" });
  const target = new URL(request.url).searchParams.get("url") || "";
  if (!/^https?:\/\//i.test(target)) return json(request, 400, { error: "Bad URL" });
  try {
    const c = new AbortController(); const t = setTimeout(() => c.abort(), 15000);
    const r = await fetch(target, { signal: c.signal, headers: { "user-agent": "XMM-AI-sandbox/1.0", accept: "*/*" } });
    clearTimeout(t);
    const body = (await r.text()).slice(0, 400000);
    return json(request, 200, { status: r.status, type: r.headers.get("content-type") || "", body });
  } catch (e) {
    return json(request, 200, { error: String((e && e.message) || e) });
  }
}
