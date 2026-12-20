/**
 * XMM AI — Gemini Developer API proxy (Free Tier) for Cloudflare Workers
 *
 * Deploy:   wrangler secret put GEMINI_API_KEY      (get a free key at https://aistudio.google.com/apikey)
 *           wrangler secret put GROQ_API_KEY        (free key at https://console.groq.com/keys): automatic backup when Gemini says 429
 *           wrangler deploy
 *
 * The browser keeps talking in the usual chat format ({model, messages, stream, ...}).
 * This Worker converts it to Gemini's native format, calls the Gemini REST API, and streams the answer back
 * in the same chat format, so the site needs no other changes.
 *
 * Only the models in MODELS below can ever be called. Default: gemini-helium.
 * Optional variable: MAX_OUT (max output tokens, default and hard cap 65536 for Gemini; Groq is capped at 6000).
 */

// public name (what the site sends)  ->  real Gemini API model id
const MODELS = {
  "gemini-helium": "gemini-helium",
  "gemini-hydrogen": "gemini-4-hydrogen",
  "gemini-4-hydrogen": "gemini-4-hydrogen",
  "gemini-3.8-flash": "gemini-3.8-flash",
  "gemini-3.6-flash": "gemini-3.6-flash",
  "gemini-3.5-flash-lite": "gemini-3.5-flash-lite",
  "gemma-4-31b-it": "gemma-4-31b-it",
  "gemma-4-26b-a4b-it": "gemma-4-26b-a4b-it"
};
const DEFAULT_MODEL = "gemini-helium";
// Groq (OpenAI-compatible). Used as the automatic backup when Gemini answers 429, and when picked in the app.  Secret: GROQ_API_KEY (free: console.groq.com/keys)
const GROQ_API = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_VISION = "meta-llama/llama-4-scout-17b-16e-instruct";
const GROQ_MODELS = {
  "groq": "llama-3.3-70b-versatile",
  "groq-llama-3.3-70b": "llama-3.3-70b-versatile",
  "groq-gpt-oss-120b": "openai/gpt-oss-120b",
  "groq-llama-4-scout": GROQ_VISION
};
// tried in this order when the picked Gemini model is rate limited (429) or down
const GEMINI_BACKUPS = ["gemini-3.5-flash-lite", "gemini-3.6-flash", "gemma-4-26b-a4b-it"];
const API = "https://generativelanguage.googleapis.com/v1beta/models/";
const MAX_OUT_DEFAULT = 65536;
const GEMINI_MAX_OUT = 65536; // hard limit: Gemini answers
const GROQ_MAX_OUT = 6000;    // hard limit: Groq answers

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(request) });
    const path = new URL(request.url).pathname;

    if (path === "/image") return handleImage(request, env);
    if (path === "/weather") return handleWeather(request);

    if (path === "/tts" && request.method === "GET") {
      const u = new URL(request.url);
      const q = (u.searchParams.get("q") || "").slice(0, 200);
      const tl = (u.searchParams.get("tl") || "en").replace(/[^a-zA-Z-]/g, "").slice(0, 10);
      if (!q) return json(request, 400, { error: { message: "No text" } });
      const r = await fetch("https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=" + tl + "&q=" + encodeURIComponent(q), { headers: { "User-Agent": "Mozilla/5.0" } });
      if (!r.ok) return json(request, 502, { error: { message: "Voice server said " + r.status } });
      return new Response(r.body, { status: 200, headers: { ...cors(request), "Content-Type": "audio/mpeg", "Cache-Control": "public, max-age=86400" } });
    }

    // Speech to text (Firefox voice mode) through Gemini
    if (path === "/stt" && request.method === "POST") return handleStt(request, env);

    // Health check: open the Worker URL in a browser
    if (request.method === "GET") {
      return json(request, 200, {
        ok: true,
        provider: "gemini",
        has_key: !!env.GEMINI_API_KEY,
        has_groq: !!env.GROQ_API_KEY,
        default_model: DEFAULT_MODEL,
        models: Object.keys(MODELS).filter((m) => m !== "gemini-4-hydrogen")
      });
    }
    if (request.method !== "POST") return json(request, 405, { error: { message: "Method not allowed" } });

    if (!env.GEMINI_API_KEY && !env.GROQ_API_KEY) return json(request, 500, { error: { message: "No API key on the Worker. Set GEMINI_API_KEY and/or GROQ_API_KEY (wrangler secret put ...).", type: "config" } });

    let body;
    try { body = await request.json(); } catch { return json(request, 400, { error: { message: "Body must be JSON", type: "bad_request" } }); }
    if (!body || typeof body !== "object") body = {};

    // ---- model allowlist (missing -> default; anything else not listed -> 400) ----
    const asked = body.model == null || body.model === "" ? DEFAULT_MODEL : String(body.model);
    const groqAsked = Object.prototype.hasOwnProperty.call(GROQ_MODELS, asked);
    if (!groqAsked && !Object.prototype.hasOwnProperty.call(MODELS, asked)) {
      return json(request, 400, { error: { message: "Model not allowed: " + asked, type: "model_not_allowed", allowed: Object.keys(MODELS).filter((m) => m !== "gemini-4-hydrogen").concat(Object.keys(GROQ_MODELS)) } });
    }

    // ---- messages -> Gemini contents / systemInstruction ----
    const { system, contents } = toGemini(body.messages);
    if (!contents.length) return json(request, 400, { error: { message: "No user message", type: "bad_request" } });
    const hasImage = JSON.stringify(body.messages).includes('"image_url"');

    const ceiling = Math.min(Number(env.MAX_OUT) || MAX_OUT_DEFAULT, GEMINI_MAX_OUT);
    const asking = Number(body.max_tokens || body.max_completion_tokens) || 2048;
    const gen = { maxOutputTokens: Math.max(16, Math.min(asking, ceiling)) };
    if (typeof body.temperature === "number") gen.temperature = Math.max(0, Math.min(2, body.temperature));
    if (typeof body.top_p === "number") gen.topP = Math.max(0, Math.min(1, body.top_p));
    if (body.stop) gen.stopSequences = [].concat(body.stop).map(String).slice(0, 5);

    const stream = body.stream === true;

    const callGemini = (model) => {
      const payload = { contents: JSON.parse(JSON.stringify(contents)), generationConfig: gen };
      const isGemma = /^gemma/.test(model);
      if (system && isGemma) { const f = payload.contents[0]; if (f && f.parts) f.parts.unshift({ text: system + "\n\n" }); } // Gemma: no systemInstruction, put the rules in the first user turn
      else if (system) payload.systemInstruction = { parts: [{ text: system }] };
      if (body.xmm_search && !isGemma) payload.tools = [{ google_search: {} }]; // web search (Google Search grounding; with "auto" Gemini decides by itself when it is unsure)
      if (body.xmm_search === "auto" && !isGemma) {
        const hint = "If you are not sure about something, or it may be recent or changing (news, prices, versions, people, events), search the web with Google Search before answering. If you already know the answer well, just answer.";
        payload.systemInstruction = { parts: [{ text: (system ? system + "\n\n" : "") + hint }] };
      }
      const url = API + model + (stream ? ":streamGenerateContent?alt=sse&key=" : ":generateContent?key=") + env.GEMINI_API_KEY;
      return fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    };
    const callGroq = (model) => {
      const vision = model === GROQ_VISION;
      const msgs = [];
      for (const m of Array.isArray(body.messages) ? body.messages : []) {
        if (!m) continue;
        const role = m.role === "model" ? "assistant" : m.role;
        let content = m.content;
        if (!vision && Array.isArray(content)) content = content.filter((p) => p && p.type === "text").map((p) => p.text).join("\n");
        if (typeof content === "string" ? !content.trim() : !content || !content.length) continue;
        msgs.push({ role, content });
      }
      const gb = { model, messages: msgs, stream, max_tokens: Math.max(16, Math.min(asking, GROQ_MAX_OUT)) };
      if (typeof body.temperature === "number") gb.temperature = Math.max(0, Math.min(2, body.temperature));
      if (typeof body.top_p === "number") gb.top_p = Math.max(0, Math.min(1, body.top_p));
      if (body.stop) gb.stop = [].concat(body.stop).map(String).slice(0, 4);
      return fetch(GROQ_API, { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + env.GROQ_API_KEY }, body: JSON.stringify(gb) });
    };

    // ---- try in order. A 429 (or any failure) just moves on to the next model, and finally to Groq ----
    const order = [];
    if (groqAsked) {
      order.push({ k: "groq", m: hasImage ? GROQ_VISION : GROQ_MODELS[asked] });
      order.push({ k: "gemini", m: MODELS[DEFAULT_MODEL] });
      GEMINI_BACKUPS.forEach((x) => order.push({ k: "gemini", m: MODELS[x] }));
    } else {
      order.push({ k: "gemini", m: MODELS[asked] });
      GEMINI_BACKUPS.filter((x) => MODELS[x] !== MODELS[asked] && !(hasImage && /^gemma/.test(x))).forEach((x) => order.push({ k: "gemini", m: MODELS[x] }));
      order.push({ k: "groq", m: hasImage ? GROQ_VISION : GROQ_MODELS.groq });
    }
    let r = null, kind = "", used = "", firstErr = null;
    for (const it of order) {
      if (it.k === "gemini" && !env.GEMINI_API_KEY) continue;
      if (it.k === "groq" && !env.GROQ_API_KEY) continue;
      let x = null;
      try { x = it.k === "gemini" ? await callGemini(it.m) : await callGroq(it.m); } catch { x = null; }
      if (x && x.ok) { r = x; kind = it.k; used = it.m; break; }
      if (x && !firstErr) firstErr = x;
    }
    if (!r) return firstErr ? upstreamError(request, firstErr) : json(request, 502, { error: { message: "Could not reach the AI servers", type: "network" } });
    if (kind === "groq") {
      return new Response(r.body, { status: 200, headers: { ...cors(request), "Content-Type": r.headers.get("content-type") || (stream ? "text/event-stream" : "application/json"), "Cache-Control": "no-store", "X-Accel-Buffering": "no", "X-XMM-Provider": kind, "X-XMM-Model": used } });
    }

    const id = "chatcmpl-" + crypto.randomUUID();
    const created = Math.floor(Date.now() / 1000);

    if (!stream) {
      const j = await r.json();
      const cand = (j.candidates || [])[0] || {};
      const text = ((cand.content && cand.content.parts) || []).map((p) => p.text || "").join("");
      if (!text && j.promptFeedback && j.promptFeedback.blockReason) {
        return json(request, 400, { error: { message: "Blocked by Gemini safety: " + j.promptFeedback.blockReason, type: "blocked" } });
      }
      const um = j.usageMetadata || {};
      return json(request, 200, {
        id, object: "chat.completion", created, model: asked,
        choices: [{ index: 0, message: { role: "assistant", content: text }, finish_reason: finish(cand.finishReason) }],
        usage: { prompt_tokens: um.promptTokenCount || 0, completion_tokens: um.candidatesTokenCount || 0, total_tokens: um.totalTokenCount || 0 }
      });
    }

    // ---- streaming: Gemini SSE -> chat-completion SSE ----
    const enc = new TextEncoder(), dec = new TextDecoder();
    const { readable, writable } = new TransformStream();
    const w = writable.getWriter();
    const send = (o) => w.write(enc.encode("data: " + (typeof o === "string" ? o : JSON.stringify(o)) + "\n\n"));
    const chunk = (delta, fr) => ({ id, object: "chat.completion.chunk", created, model: asked, choices: [{ index: 0, delta, finish_reason: fr || null }] });
    (async () => {
      let buf = "", fr = null, sentQ = false, sentSrc = 0;
      try {
        await send(chunk({ role: "assistant", content: "" }));
        const reader = r.body.getReader();
        const handle = async (line) => {
          line = line.trim();
          if (!line.startsWith("data:")) return;
          const d = line.slice(5).trim();
          if (!d || d === "[DONE]") return;
          let j; try { j = JSON.parse(d); } catch { return; }
          const cand = (j.candidates || [])[0];
          if (!cand) return;
          const gm = cand.groundingMetadata;
          if (gm) {
            const qs = (gm.webSearchQueries || []).filter(Boolean);
            const web = (gm.groundingChunks || []).map((g) => g && g.web).filter((x) => x && x.uri);
            if (qs.length && !sentQ) { sentQ = true; await send(chunk({ executed_tools: [{ index: 0, type: "search", arguments: { query: qs.slice(0, 3).join(" · ") }, search_results: { results: [] } }] })); }
            if (web.length && web.length !== sentSrc) { sentSrc = web.length; await send(chunk({ executed_tools: [{ index: 0, type: "search", arguments: { query: qs.slice(0, 3).join(" · ") }, search_results: { results: web.slice(0, 8).map((x) => ({ url: x.uri, title: x.title || "" })) } }] })); }
          }
          const t = ((cand.content && cand.content.parts) || []).map((p) => p.text || "").join("");
          if (t) await send(chunk({ content: t }));
          if (cand.finishReason) fr = finish(cand.finishReason);
        };
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          buf += dec.decode(value, { stream: true });
          let n;
          while ((n = buf.indexOf("\n")) >= 0) { const line = buf.slice(0, n); buf = buf.slice(n + 1); await handle(line); }
        }
        if (buf) await handle(buf);
        await send(chunk({}, fr || "stop"));
        await send("[DONE]");
      } catch (e) {
        try { await send({ error: { message: "Stream interrupted", type: "stream" } }); await send("[DONE]"); } catch {}
      } finally { try { await w.close(); } catch {} }
    })();
    return new Response(readable, { status: 200, headers: { ...cors(request), "Content-Type": "text/event-stream", "Cache-Control": "no-store", "X-Accel-Buffering": "no", "X-XMM-Provider": kind, "X-XMM-Model": used } });
  }
};

const finish = (f) => (f === "MAX_TOKENS" ? "length" : f === "SAFETY" || f === "RECITATION" || f === "BLOCKLIST" ? "content_filter" : "stop");

// chat messages -> { system, contents }
function toGemini(messages) {
  const sys = [], contents = [];
  for (const m of Array.isArray(messages) ? messages : []) {
    if (!m) continue;
    const parts = partsOf(m.content);
    if (!parts.length) continue;
    if (m.role === "system") { sys.push(parts.map((p) => p.text || "").join("")); continue; }
    const role = m.role === "assistant" || m.role === "model" ? "model" : "user";
    const last = contents[contents.length - 1];
    if (last && last.role === role) last.parts.push(...parts); else contents.push({ role, parts });
  }
  while (contents.length && contents[0].role !== "user") contents.shift(); // Gemini wants the first turn to be the user's
  return { system: sys.join("\n\n").trim(), contents };
}
function partsOf(c) {
  if (typeof c === "string") return c.trim() ? [{ text: c }] : [];
  if (!Array.isArray(c)) return [];
  const out = [];
  for (const p of c) {
    if (!p) continue;
    if (p.type === "text" && p.text) out.push({ text: String(p.text) });
    else if (p.type === "image_url" && p.image_url && p.image_url.url) {
      const mm = /^data:([^;,]+);base64,(.+)$/s.exec(p.image_url.url);
      if (mm) out.push({ inlineData: { mimeType: mm[1], data: mm[2] } });
    }
  }
  return out;
}

async function upstreamError(request, r) {
  let msg = "", status = r.status;
  try { const j = await r.json(); msg = (j.error && j.error.message) || ""; } catch {}
  if (status === 429) {
    const h = new Headers(cors(request)); h.set("Content-Type", "application/json"); h.set("Retry-After", "30");
    return new Response(JSON.stringify({ error: { message: "Free-tier rate limit reached. Wait about a minute and try again, or switch model.", type: "rate_limit", code: 429, retry_after: 30 } }), { status: 429, headers: h });
  }
  if (status === 401 || status === 403) msg = "Gemini rejected the API key. Check the GEMINI_API_KEY secret.";
  else if (status === 404) msg = "That Gemini model is not available for this API key.";
  else if (status >= 500) { msg = "Gemini is busy right now. Try again in a moment."; status = 503; }
  return json(request, status, { error: { message: String(msg || "Gemini error " + status).slice(0, 300), type: "upstream", code: r.status } });
}

async function handleStt(request, env) {
  if (!env.GEMINI_API_KEY) return json(request, 500, { error: { message: "GEMINI_API_KEY is not set on the Worker" } });
  let inc; try { inc = await request.formData(); } catch { return json(request, 400, { error: { message: "Bad form data" } }); }
  const f = inc.get("file");
  if (!f || !f.arrayBuffer) return json(request, 400, { error: { message: "No audio" } });
  const bytes = new Uint8Array(await f.arrayBuffer());
  let bin = ""; for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  const lang = inc.get("language");
  const r = await fetch(API + MODELS[DEFAULT_MODEL] + ":generateContent?key=" + env.GEMINI_API_KEY, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ contents: [{ role: "user", parts: [{ inlineData: { mimeType: (f.type || "audio/webm").split(";")[0], data: btoa(bin) } }, { text: "Transcribe this audio exactly. Reply with only the transcript" + (lang ? " (language: " + lang + ")" : "") + "." }] }], generationConfig: { maxOutputTokens: 1024, temperature: 0 } })
  });
  if (!r.ok) return upstreamError(request, r);
  const j = await r.json();
  const t = (((j.candidates || [])[0] || {}).content || {}).parts;
  return json(request, 200, { text: (t || []).map((p) => p.text || "").join("").trim() });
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
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Expose-Headers": "X-XMM-Notice, X-XMM-Provider, X-XMM-Model",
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
