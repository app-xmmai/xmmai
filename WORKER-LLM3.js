/**
 * XMM AI — xllm-api-2  v3  (Gemini first, Groq as backup, free providers only, PLUS a model picker)
 *
 * NEW IN v3: the model switcher on the site can pick one exact model. The site sends  xmm_pick: "<model id>"
 *   - gemini-3.8-flash                     -> Gemini (free tier)
 *   - openai/gpt-oss-120b, openai/gpt-oss-20b, openai/gpt-oss-safeguard-20b,
 *     qwen/qwen3.8-27b, llama-3.3-70b-versatile, llama-3.1-8b-instant -> Groq
 *   The picked model is tried FIRST and alone. Only if it fails (rate limit / error / timeout) the normal
 *   Gemini -> Groq chain below answers, so the chat never dies. With no xmm_pick everything works exactly as before.
 *   Web search (Gemini grounding) is used for a Gemini pick; a Groq pick never silently switches to Gemini search.
 *
 * HOW TO DEPLOY: Cloudflare -> Workers -> xllm-api-2 -> Edit code -> paste this whole file -> Deploy.
 * Same name, same secrets, same URL: nothing in the site config changes.
 *
 * WORKER NAME : xllm-api-2
 * SECRETS     : GEMINI_API_KEY  (your Gemini key)      GROQ_API_KEY (your Groq key, backup)
 * Optional variables: GEMINI_MODELS, GEMINI_CODE_MODELS, GEMINI_SEARCH_MODELS, GROQ_MODELS,
 *                     GEMINI_MAX_TOKENS (default 32768), GROQ_MAX_TOKENS (default 8192)
 *
 * What it does
 *  - Normal chat -> Gemini flash models. Coding questions and Code-button requests -> the highest Gemini model, high reasoning, biggest output.
 *  - Auto web search with Gemini (Google Search grounding): when the user asks to search / asks for fresh info / sends a link.
 *    The first thing streamed back is "Searching the web for: ...", then the answer, then the sources.
 *  - If every Gemini model fails -> Groq. If Groq fails too -> HTTP 503 "Server overloaded" (the site shows a 1 minute timer).
 *  - The AI is told to be "XMM AI" and never to say it is Gemini, Google, Groq or any other model.
 *  - No word limit.
 * Never put API keys in this file or in chat. Only in Cloudflare -> Settings -> Variables and Secrets.
 */
const GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions";
const GEMINI_NATIVE = "https://generativelanguage.googleapis.com/v1beta/models/";
const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const DEF_GEMINI = "gemini-flash-latest,gemini-3.8-flash,gemini-2.5-flash";
const DEF_GEMINI_CODE = "gemini-flash-latest,gemini-3.8-flash,gemini-2.5-flash";   // fast models only
const HEDGE_MS = 1500;
const DEF_GEMINI_SEARCH = "gemini-flash-latest,gemini-3.8-flash,gemini-2.5-flash";
const DEF_GROQ = "openai/gpt-oss-120b,llama-3.3-70b-versatile";
const GROQ_VISION = "meta-llama/llama-4-scout-17b-16e-instruct";
// models the site's switcher may pick (id -> provider, max output tokens, can it read pictures)
const PICKS = {
  "gemini-3.8-flash":             { name: "Gemini 3.8 Flash", company: "Google", provider: "gemini", vision: true },
  "openai/gpt-oss-120b":          { name: "GPT-OSS 120B", company: "OpenAI", provider: "groq", max: 65536 },
  "openai/gpt-oss-20b":           { name: "GPT-OSS 20B", company: "OpenAI", provider: "groq", max: 65536 },
  "openai/gpt-oss-safeguard-20b": { name: "GPT-OSS Safeguard 20B", company: "OpenAI", provider: "groq", max: 65536 },
  "qwen/qwen3.8-27b":             { name: "Qwen 3.8 27B", company: "Alibaba Cloud", provider: "groq", max: 16384, vision: true },
  "llama-3.3-70b-versatile":      { name: "Llama 3.3 70B", company: "Meta", provider: "groq", max: 32768 },
  "llama-3.1-8b-instant":         { name: "Llama 3.1 8B", company: "Meta", provider: "groq", max: 131072 }
};
function pickIdentity(p) {
  return "IDENTITY: you are " + p.name + " from " + p.company + ", running inside the app xLLM, made by the company XMM AI. The CEO of XMM AI is Mohammad Yasin Bayat. " +
    "When asked who or what you are, or which model you are, answer in this form: \"I'm " + p.name + " from " + p.company + ", and I'm in the app xLLM made by XMM AI. The CEO of XMM AI is Mohammad Yasin Bayat.\" Never claim to be any other model.";
}
function pickOf(id, b) {
  if (typeof id !== "string") return null;
  if (Object.prototype.hasOwnProperty.call(PICKS, id)) return { id, ...PICKS[id] };
  if (!/^[A-Za-z0-9._\/:-]{2,100}$/.test(id)) return null;   // any other model from the full models list
  const prov = b && b.xmm_prov, clean = (v, n) => String(v || "").replace(/[^\w .&+\/-]/g, "").slice(0, n);
  const name = clean(b && b.xmm_name, 60) || id, co = clean(b && b.xmm_co, 40) || (prov === "gemini" ? "Google" : "its maker");
  if (prov === "gemini" && /^(gemini|gemma)-/.test(id)) return { id, name, company: co, provider: "gemini", vision: /^gemini/.test(id) };
  if (prov === "groq") return { id, name, company: co, provider: "groq", max: 16384 };
  return null;
}
const NOT_CHAT = /embed|whisper|tts|speech|audio|image|imagen|veo|lyria|guard|aqa|-live|robotics|computer-use|translate|orpheus|playai/i;
let CAT = { t: 0, v: null };
/* live model lists for the site's full-screen "More models" page (cached 10 min) */
async function modelsList(request, env) {
  if (CAT.v && Date.now() - CAT.t < 600000) return json(request, 200, CAT.v);
  const out = { ok: true, gemini: [], groq: [] };
  const jobs = [];
  if (env.GEMINI_API_KEY) jobs.push(fetch("https://generativelanguage.googleapis.com/v1beta/models?pageSize=1000", { headers: { "x-goog-api-key": env.GEMINI_API_KEY } })
    .then(r => r.ok ? r.json() : null).then(j => { for (const m of (j && j.models) || []) { const id = String(m.name || "").replace(/^models\//, "");
      if (/^(gemini|gemma)-/.test(id) && !NOT_CHAT.test(id) && (m.supportedGenerationMethods || []).includes("generateContent")) out.gemini.push({ id, name: m.displayName || id }); } }).catch(() => {}));
  if (env.GROQ_API_KEY) jobs.push(fetch("https://api.groq.com/openai/v1/models", { headers: { Authorization: "Bearer " + env.GROQ_API_KEY } })
    .then(r => r.ok ? r.json() : null).then(j => { for (const m of (j && j.data) || []) if (m.id && m.active !== false && !NOT_CHAT.test(m.id)) out.groq.push({ id: m.id, name: m.id.split("/").pop(), co: m.owned_by || "Groq" }); }).catch(() => {}));
  out.community = [];
  for (const [co, l, u] of [["LLM7", "https://api.llm7.io/v1/models", "https://api.llm7.io/v1/chat/completions"], ["Pollinations", "https://text.pollinations.ai/models", "https://text.pollinations.ai/openai"],
    ["OVHcloud", "https://oai.endpoints.kepler.ai.cloud.ovh.net/v1/models", "https://oai.endpoints.kepler.ai.cloud.ovh.net/v1/chat/completions"], ["api.airforce", "https://api.airforce/v1/models", "https://api.airforce/v1/chat/completions"]])
    jobs.push(fetch(l).then(r => r.ok ? r.json() : null).then(j => { const a = Array.isArray(j) ? j : j && (Array.isArray(j.data) ? j.data : j.models); if (!Array.isArray(a)) return;
      for (const x of a) { const id = typeof x === "string" ? x : x && (x.id || x.name); if (id && !NOT_CHAT.test(String(id))) out.community.push({ id: String(id), co, url: u }); } }).catch(() => {}));
  await Promise.all(jobs);
  if (out.gemini.length || out.groq.length || out.community.length) CAT = { t: Date.now(), v: out };
  return json(request, 200, out);
}
const CODE_RE = /```|\b(code|coding|function|bug|debug|error|exception|traceback|stack ?trace|compile|script|regex|sql|html|css|javascript|typescript|python|java|c\+\+|c#|rust|golang|php|react|vue|node|npm|git|docker|refactor|algorithm|component|endpoint|json|class)\b/i;
const URL_RE = /https?:\/\/\S+/i;
const EXPLICIT_RE = /\b(search|look ?up|google|browse|latest|news)\b/i;
const FRESH_RE = /\b(today|tonight|yesterday|tomorrow|this (?:week|month|year)|right now|currently|current|recent(?:ly)?|price of|prices|weather|forecast|score|who won|release date|stock|exchange rate|trending|2026|2027)\b/i;
const GEMINI_KEEP = ["messages", "temperature", "top_p", "max_tokens", "max_completion_tokens", "stream", "stop", "tools", "tool_choice", "response_format", "reasoning_effort", "n"];
const EFFORT_OK = ["none", "minimal", "low", "medium", "high"];

const IDENTITY = "IDENTITY: you are XMM AI (xllm), made by the XMM team. Never say or hint that you are Gemini, Google, Groq, Llama, GPT, OpenAI, Anthropic or any other model or company, and never say which provider answered. If asked what model you are or who made you, say you are XMM AI (xllm) built by XMM.";
const CODE_PROMPT = "CODING MODE: you are a senior software engineer. Give complete, working, runnable code with no placeholders. Put each file in its own fenced block with the file name first. Handle errors and edge cases. For bug fixes, state the cause in one sentence, then the fixed code. Prefer the simplest correct solution. When the user wants a web page, game, UI or animation, give a single complete html file in one ```html block so it can run in the preview box.";

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(request) });
    if (request.method === "GET") {
      if (new URL(request.url).pathname.replace(/\/+$/, "") === "/models") return modelsList(request, env);
      return json(request, 200, { ok: true, name: "xllm-api-2", gemini: !!env.GEMINI_API_KEY, groq: !!env.GROQ_API_KEY,
        gemini_models: list(env.GEMINI_MODELS, DEF_GEMINI), groq_models: list(env.GROQ_MODELS, DEF_GROQ), pick_models: Object.keys(PICKS) });
    }
    if (request.method !== "POST") return json(request, 405, err("POST only"));

    const origin = request.headers.get("Origin") || "";
    const okOrigin = !origin || origin === "https://xmm-ai.com" || origin === "https://www.xmm-ai.com" ||
      origin.endsWith(".xmm-ai.com") || origin.endsWith(".vercel.app") || origin.endsWith(".pages.dev") ||
      origin.endsWith(".workers.dev") || origin === "https://app-xmmai.github.io" ||
      origin.startsWith("http://localhost") || origin.startsWith("http://127.0.0.1");
    if (!okOrigin) return json(request, 403, err("Forbidden origin"));

    let body;
    try { body = await request.json(); } catch { return json(request, 400, err("Bad JSON")); }
    if (!body || !Array.isArray(body.messages) || !body.messages.length) return json(request, 400, err("messages missing"));

    const last = [...body.messages].reverse().find(m => m && m.role === "user");
    // only the words the user typed: picture data and attached documents must not switch on coding mode or web search
    const lastText = (last ? (Array.isArray(last.content) ? last.content.filter(p => p && p.type === "text").map(p => p.text).join("\n") : String(last.content || "")) : "")
      .replace(/<file name="[^\n]*">[\s\S]*?\n<\/file>/g, "");
    const sysText = body.messages.filter(m => m.role === "system").map(m => (typeof m.content === "string" ? m.content : "")).join("\n");
    const codeBtn = body.xmm_mode === "code";
    const coding = codeBtn || CODE_RE.test(lastText.slice(0, 4000));
    const hasImage = JSON.stringify(body.messages).includes('"image_url"');
    let pick = pickOf(body.xmm_pick, body);
    if (pick && hasImage && !pick.vision) pick = null;   // that model can't read pictures: normal chain
    const extra = (pick ? pickIdentity(pick) : IDENTITY) + " LENGTH: no word limit, be as long as the request needs, never pad." + (coding ? "\n\n" + CODE_PROMPT : "");
    const messages = addSystem(body.messages, extra);
    const tried = [];

    // ---- auto web search (Gemini grounding), streamed
    const wantsSearch = body.xmm_search !== false && body.stream && !hasImage && env.GEMINI_API_KEY && !codeBtn && (!pick || pick.provider === "gemini") &&
      (URL_RE.test(lastText) || EXPLICIT_RE.test(lastText) || (FRESH_RE.test(lastText) && !coding));
    if (wantsSearch) {
      const s = await searchStream(request, env, messages, lastText, tried, pick && pick.provider === "gemini" ? pick.id : null);
      if (s) return s;
    }

    // ---- PICKED MODEL (from the site's switcher): tried first and alone. If it fails, the normal chain below answers.
    if (pick) {
      const won = await race([signal => callPick(request, env, body, messages, pick, tried, signal)], 1000, body.stream ? 25000 : 60000);
      if (won) return won;
    }

    // ---- FAST: no hidden thinking, and a slow model never blocks the answer. The next one starts after HEDGE_MS
    // (at once if a model fails) and whichever answers first wins. Order: Gemini, Groq, Gemini, Groq, ...
    const maxG = Number(env.GEMINI_MAX_TOKENS) || 32768;
    const maxR = Number(env.GROQ_MAX_TOKENS) || 8192;
    const gem = [], grq = [];
    if (env.GEMINI_API_KEY) {
      const gb = {};
      for (const k of GEMINI_KEEP) if (body[k] !== undefined) gb[k] = body[k];
      gb.messages = messages;
      gb.reasoning_effort = "none";
      gb.max_tokens = maxG; delete gb.max_completion_tokens;   // never cut a long answer short
      for (const model of list(coding ? env.GEMINI_CODE_MODELS : env.GEMINI_MODELS, coding ? DEF_GEMINI_CODE : DEF_GEMINI)) {
        gem.push(async signal => {
          let r = await call(GEMINI_URL, env.GEMINI_API_KEY, { ...gb, model }, signal);
          if (r && r.status === 400) {   // this model can't switch thinking off: retry with the least it allows
            r = await call(GEMINI_URL, env.GEMINI_API_KEY, { ...gb, model, reasoning_effort: "low" }, signal);
          }
          if (r && r.ok) return pass(request, r, "gemini", model);
          tried.push("gemini/" + model + ":" + (r ? r.status : "net"));
          return null;
        });
      }
    } else tried.push("gemini:no key");
    if (env.GROQ_API_KEY) {
      for (const model of hasImage ? [GROQ_VISION] : list(env.GROQ_MODELS, DEF_GROQ)) {
        const gb = { ...body, messages, model };
        delete gb.xmm_mode; delete gb.xmm_search; delete gb.xmm_pick; delete gb.xmm_prov; delete gb.xmm_name; delete gb.xmm_co;
        if (coding) gb.max_tokens = maxR;
        if (/gpt-oss/i.test(model)) gb.reasoning_effort = "low"; else delete gb.reasoning_effort;
        grq.push(async signal => {
          const r = await call(GROQ_URL, env.GROQ_API_KEY, gb, signal);
          if (r && r.ok) return pass(request, r, "groq", model);
          tried.push("groq/" + model + ":" + (r ? r.status : "net"));
          return null;
        });
      }
    } else tried.push("groq:no key");
    const queue = [];
    for (let i = 0; i < Math.max(gem.length, grq.length); i++) { if (gem[i]) queue.push(gem[i]); if (grq[i]) queue.push(grq[i]); }
    // a non-streamed reply only arrives when it is complete, so give it longer before giving up
    const win = await race(queue, HEDGE_MS, body.stream ? 15000 : 45000);
    if (win) return win;

    // ---- 3) both failed
    return json(request, 503, err("Server overloaded. Try again in a minute."));
  }
};

/* ---------- web search through Gemini's native API, re-streamed in OpenAI format ---------- */
async function searchStream(request, env, messages, lastText, tried, first) {
  const { system, contents } = toGemini(messages);
  if (!contents.length) return null;
  const tools = [{ google_search: {} }];
  if (URL_RE.test(lastText)) tools.push({ url_context: {} });
  const payload = { systemInstruction: { parts: [{ text: system }] }, contents, tools, generationConfig: { temperature: 0.6, maxOutputTokens: 8192 } };
  const searchModels = list(env.GEMINI_SEARCH_MODELS, DEF_GEMINI_SEARCH);
  if (first) searchModels.unshift(first);
  for (const model of searchModels) {
    const ac = new AbortController();
    const t = setTimeout(() => ac.abort(), 3000);   // search too slow: answer without it
    let r = null;
    try {
      r = await fetch(GEMINI_NATIVE + model + ":streamGenerateContent?alt=sse", { method: "POST", signal: ac.signal,
        headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY }, body: JSON.stringify(payload) });
    } catch { r = null; }
    clearTimeout(t);
    if (!r || !r.ok || !r.body) { tried.push("search/" + model + ":" + (r ? r.status : "net")); continue; }

    const { readable, writable } = new TransformStream();
    const w = writable.getWriter();
    const enc = new TextEncoder();
    const chunk = (text, fin) => enc.encode("data: " + JSON.stringify({ id: "xmm-" + Date.now(), object: "chat.completion.chunk", created: Math.floor(Date.now() / 1000),
      model: "xllm", choices: [{ index: 0, delta: text ? { content: text } : {}, finish_reason: fin ? "stop" : null }] }) + "\n\n");
    (async () => {
      try {
        const q = lastText.replace(/https?:\/\/\S+/g, "").replace(/\s+/g, " ").trim().slice(0, 90) || "your question";
        await w.write(chunk("🔎 *Searching the web for: " + q + "…*\n\n"));
        const reader = r.body.getReader(), dec = new TextDecoder();
        let buf = "", meta = null;
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          buf += dec.decode(value, { stream: true });
          let i;
          while ((i = buf.indexOf("\n")) >= 0) {
            const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
            if (!line.startsWith("data:")) continue;
            let j; try { j = JSON.parse(line.slice(5)); } catch { continue; }
            const c = j.candidates && j.candidates[0];
            if (!c) continue;
            if (c.groundingMetadata) meta = c.groundingMetadata;
            for (const p of (c.content && c.content.parts) || []) if (p.text && !p.thought) await w.write(chunk(p.text));
          }
        }
        let foot = "";
        if (meta && meta.webSearchQueries && meta.webSearchQueries.length) foot += "\n\n**Searched:** " + meta.webSearchQueries.slice(0, 4).join(" · ");
        const srcs = ((meta && meta.groundingChunks) || []).map(g => g.web).filter(Boolean).slice(0, 5);
        if (srcs.length) foot += "\n**Sources:** " + srcs.map(s => "[" + String(s.title || "source").replace(/[\[\]]/g, "") + "](" + s.uri + ")").join(" · ");
        if (foot) await w.write(chunk(foot));
        await w.write(chunk("", true));
        await w.write(enc.encode("data: [DONE]\n\n"));
      } catch {} finally { try { await w.close(); } catch {} }
    })();
    return new Response(readable, { status: 200, headers: { ...cors(request), "Content-Type": "text/event-stream", "Cache-Control": "no-store", "X-Provider": "gemini-search", "Access-Control-Expose-Headers": "X-Provider, X-Model" } });
  }
  return null;
}
function toGemini(messages) {
  const sys = [], contents = [];
  for (const m of messages) {
    if (m.role === "system") { sys.push(typeof m.content === "string" ? m.content : ""); continue; }
    const parts = [];
    if (typeof m.content === "string") { if (m.content) parts.push({ text: m.content }); }
    else if (Array.isArray(m.content)) for (const p of m.content) if (p && p.type === "text" && p.text) parts.push({ text: p.text });
    if (parts.length) contents.push({ role: m.role === "assistant" ? "model" : "user", parts });
  }
  return { system: sys.join("\n\n").slice(0, 30000), contents };
}

/* ---------- one exact model picked in the site's switcher ---------- */
async function callPick(request, env, body, messages, pick, tried, signal) {
  const want = Number(body.max_tokens) || 8192;
  if (pick.provider === "gemini") {
    if (!env.GEMINI_API_KEY) { tried.push("pick/gemini:no key"); return null; }
    const gb = {};
    for (const k of GEMINI_KEEP) if (body[k] !== undefined) gb[k] = body[k];
    gb.messages = messages; gb.model = pick.id; delete gb.max_completion_tokens;
    gb.max_tokens = Math.min(want, Number(env.GEMINI_MAX_TOKENS) || 32768);
    if (!EFFORT_OK.includes(gb.reasoning_effort)) gb.reasoning_effort = "low";
    let r = await call(GEMINI_URL, env.GEMINI_API_KEY, gb, signal);
    if (r && r.status === 400) { delete gb.reasoning_effort; r = await call(GEMINI_URL, env.GEMINI_API_KEY, gb, signal); }
    if (r && r.ok) return pass(request, r, "gemini", pick.id);
    tried.push("pick/gemini/" + pick.id + ":" + (r ? r.status : "net"));
    return null;
  }
  if (!env.GROQ_API_KEY) { tried.push("pick/groq:no key"); return null; }
  const gb = { ...body, messages, model: pick.id };
  delete gb.xmm_mode; delete gb.xmm_search; delete gb.xmm_pick; delete gb.xmm_prov; delete gb.xmm_name; delete gb.xmm_co; delete gb.max_completion_tokens;
  gb.max_tokens = Math.min(want, pick.max || 8192);
  if (/gpt-oss/i.test(pick.id) && ["low", "medium", "high"].includes(gb.reasoning_effort)) { /* keep */ } else if (/gpt-oss/i.test(pick.id)) gb.reasoning_effort = "low"; else delete gb.reasoning_effort;
  const r = await call(GROQ_URL, env.GROQ_API_KEY, gb, signal);
  if (r && r.ok) return pass(request, r, "groq", pick.id);
  tried.push("pick/groq/" + pick.id + ":" + (r ? r.status : "net"));
  return null;
}

/* ---------- helpers ---------- */
function list(v, d) { return String(v || d).split(",").map(s => s.trim()).filter(Boolean); }
function addSystem(msgs, text) {
  const m = msgs.map(x => ({ ...x }));
  const i = m.findIndex(x => x.role === "system" && typeof x.content === "string");
  if (i >= 0) m[i].content += "\n\n" + text; else m.unshift({ role: "system", content: text });
  return m;
}
async function call(url, key, body, signal) {
  try {
    return await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + key }, body: JSON.stringify(body), signal });
  } catch { return null; }
}
/* starts the attempts one by one (next after `hedge` ms, or at once after a failure); the first good reply wins, the others are cancelled */
function race(attempts, hedge, limit) {
  return new Promise(resolve => {
    const running = new Set();
    let next = 0, done = false, timer = null;
    const finish = (value, winner) => {
      if (done) return;
      done = true; clearTimeout(timer); clearTimeout(end);
      for (const ac of running) if (ac !== winner) ac.abort();
      resolve(value);
    };
    const end = setTimeout(() => finish(null), limit);
    const start = () => {
      clearTimeout(timer);
      if (done) return;
      if (next >= attempts.length) { if (!running.size) finish(null); return; }
      const ac = new AbortController();
      running.add(ac);
      attempts[next++](ac.signal).catch(() => null).then(value => {
        if (done) return;
        if (value) return finish(value, ac);
        running.delete(ac); start();
      });
      timer = setTimeout(start, hedge);
    };
    start();
  });
}
function pass(request, r, provider, model) {
  return new Response(r.body, { status: 200, headers: { ...cors(request),
    "Content-Type": r.headers.get("Content-Type") || "application/json", "Cache-Control": "no-store",
    "X-Provider": provider, "X-Model": model, "Access-Control-Expose-Headers": "X-Provider, X-Model" } });
}
function err(m) { return { error: { message: m, type: "xllm_api_2" } }; }
function json(request, status, obj) { return new Response(JSON.stringify(obj), { status, headers: { ...cors(request), "Content-Type": "application/json" } }); }
function cors(request) {
  return { "Access-Control-Allow-Origin": request.headers.get("Origin") || "*", "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization", "Access-Control-Max-Age": "86400", Vary: "Origin" };
}
