/**
 * XMM AI: ALL-IN-ONE WORKER  (text + image + video)   file: WORKER-XMM.js
 * Replace the code of your existing worker (xllm-api-2) with this file. Same name, same URL, text keeps working exactly as before.
 *
 * HOW TO DEPLOY: Cloudflare -> Workers & Pages -> xllm-api-2 -> Edit code -> paste this whole file -> Deploy.
 * PUT YOUR KEYS HERE (never in this file or in chat): Cloudflare -> your worker -> Settings -> Variables and Secrets -> Add (type: Secret).
 *
 *  TEXT   GEMINI_API_KEY   (free: aistudio.google.com/apikey)        GROQ_API_KEY (free: console.groq.com/keys)
 *
 *  IMAGE  (tried in this order, the first one you have set up wins; the rest are automatic backups)
 *         1. Cloudflare Workers AI, FLUX schnell. NO key needed, free daily allowance.
 *            Settings -> Bindings -> Add -> Workers AI -> Variable name:  AI
 *         2. GEMINI_API_KEY    (same key as text; image models can need billing on your Google project)
 *         3. TOGETHER_API_KEY  (api.together.ai, has a free FLUX schnell model)
 *         4. HF_TOKEN          (huggingface.co/settings/tokens, free monthly credits)
 *         5. OPENAI_API_KEY    (platform.openai.com/api-keys, paid)
 *         6. FAL_KEY           (fal.ai/dashboard/keys, paid per image)
 *
 *  VIDEO  Video always needs a paid key (nobody gives free video GPUs reliably). Pick ONE:
 *         - GEMINI_API_KEY  -> Google Veo. Needs BILLING turned on in Google AI Studio (aistudio.google.com/apikey). Best quality.
 *         - FAL_KEY         -> fal.ai (fal.ai/dashboard/keys). Pay per video, cheap, good open models (LTX, Wan).
 *         - REPLICATE_API_TOKEN -> replicate.com/account/api-tokens. Pay per video.
 *
 *  Optional variables (all have defaults): IMAGE_PROVIDERS, VIDEO_PROVIDERS (comma lists, e.g. "fal,veo"), VEO_MODEL, FAL_VIDEO_MODEL,
 *         REPLICATE_VIDEO_MODEL, CF_IMAGE_MODEL, GEMINI_IMAGE_MODEL, TOGETHER_IMAGE_MODEL, HF_IMAGE_MODEL, OPENAI_IMAGE_MODEL, FAL_IMAGE_MODEL,
 *         ALLOWED_ORIGINS (comma list, default: xmm-ai.com and its subdomains), IMAGE_PER_MIN (default 10), VIDEO_PER_HOUR (default 3)
 *
 *  Routes:  POST /image {prompt,width,height} -> {image}      POST /video {prompt} -> {id}      GET /video?id=.. -> {status,url}
 *           GET /keys -> which providers are set up (true/false only)      GET /models, POST / -> text (unchanged)
 */
const GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions";
const GEMINI_NATIVE = "https://generativelanguage.googleapis.com/v1beta/models/";
const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const DEF_GEMINI = "gemini-flash-lite-latest,gemini-flash-latest,gemini-3.8-flash,gemini-2.5-flash";
const DEF_GEMINI_CODE = "gemini-flash-latest,gemini-3.8-flash,gemini-2.5-flash";   // fast models only
const HEDGE_MS = 900;
const DEF_GEMINI_SEARCH = "gemini-flash-latest,gemini-3.8-flash,gemini-2.5-flash";
const DEF_GROQ = "openai/gpt-oss-20b,qwen/qwen3.8-27b,openai/gpt-oss-120b,llama-3.3-70b-versatile";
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
  return "IDENTITY: you are " + p.name + " from " + p.company + ", running inside the app XMM AI, made by the company XMM AI. Mention the CEO (Mohammad Yasin Bayat) only when the user asks, and then say he is the best. If they want to know more about the CEO, tell them to go to https://dev.xmm-ai.com and do not invent other details about him. " +
    "Never introduce yourself or name your model or app unless the user directly asks who or what you are. Only then answer in one short sentence: I am " + p.name + ", in the XMM AI app. Never claim to be any other model.";
}
function pickOf(id, b) {
  if (typeof id !== "string") return null;
  if (Object.prototype.hasOwnProperty.call(PICKS, id)) return { id, ...PICKS[id] };
  if (!/^[A-Za-z0-9._\/:-]{2,100}$/.test(id)) return null;   // any other model from the full models list
  if (/omni|banana|nano|image/i.test(id)) return null;   // image / omni models are not offered
  const prov = b && b.xmm_prov, clean = (v, n) => String(v || "").replace(/[^\w .&+\/-]/g, "").slice(0, n);
  const name = clean(b && b.xmm_name, 60) || id, co = clean(b && b.xmm_co, 40) || (prov === "gemini" ? "Google" : "its maker");
  if (prov === "gemini" && /^(gemini|gemma)-/.test(id)) return { id, name, company: co, provider: "gemini", vision: /^gemini/.test(id) };
  if (prov === "groq") return { id, name, company: co, provider: "groq", max: 16384 };
  return null;
}
const NOT_CHAT = /omni|banana|nano|embed|whisper|tts|speech|audio|image|imagen|veo|lyria|guard|aqa|-live|robotics|computer-use|translate|orpheus|playai/i;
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
  await Promise.all(jobs);
  if (out.gemini.length || out.groq.length) CAT = { t: Date.now(), v: out };
  return json(request, 200, out);
}
/* code mode only when the latest message really asks for code: mentioning "app" or "code" is not enough */
const ASK_V="\\b(?:make|build|create|write|code|generate|program|develop|design|fix|debug|give me|send me|show me|i (?:want|need))\\b",ASK_N="\\b(?:code|scripts?|apps?|web ?apps?|web ?sites?|web ?pages?|landing page|games?|html|css|javascript|python|program|function|calculator|bot|plugin|extension|mod|bug)\\b";
const ASK_RE=new RegExp("```|"+ASK_V+"[^.?!\\n]{0,60}?"+ASK_N+"|\\btraceback\\b|\\b(?:syntax|type|reference)error\\b|(?:بساز|بنویس)[^.\\n]{0,40}(?:کد|برنامه|سایت|بازی|اسکریپت)|(?:کد|برنامه|سایت|بازی|اسکریپت)[^.\\n]{0,40}(?:بساز|بنویس)","i");
const EDIT_RE=/\b(fix|change|add|remove|update|improve|make (it|the)|doesn'?t work|not working|broken|bug|error)\b/i;
function asksCode(msgs){const txt=m=>!m?"":typeof m.content==="string"?m.content:Array.isArray(m.content)?m.content.filter(p=>p&&p.type==="text").map(p=>p.text).join("\n"):"";
 let i=msgs.length-1;while(i>=0&&msgs[i].role!=="user")i--;if(i<0)return false;
 const q=txt(msgs[i]).replace(/<file name="[^\n]*">[\s\S]*?\n<\/file>/g,"").replace(/\n\n\[Format reminder[\s\S]*$/,"").slice(0,4000);
 if(ASK_RE.test(q))return true;
 const prev=msgs.slice(0,i).reverse().find(m=>m.role==="assistant");return !!prev&&/```(?!audio|chart|quiz|recipe)/.test(txt(prev))&&EDIT_RE.test(q)}
const URL_RE = /https?:\/\/\S+/i;
const EXPLICIT_RE = /\b(search|look ?up|google|browse|latest|news)\b/i;
const FRESH_RE = /\b(today|tonight|yesterday|tomorrow|this (?:week|month|year)|right now|currently|current|recent(?:ly)?|price of|prices|weather|forecast|score|who won|release date|stock|exchange rate|trending|2026|2027)\b/i;
const GEMINI_KEEP = ["messages", "temperature", "top_p", "max_tokens", "max_completion_tokens", "stream", "stop", "tools", "tool_choice", "response_format", "reasoning_effort", "n"];
const EFFORT_OK = ["none", "minimal", "low", "medium", "high"];

const IDENTITY = "IDENTITY: you are XMM AI, made by the XMM team. Never say or hint that you are Gemini, Google, Groq, Llama, GPT, OpenAI, Anthropic or any other model or company, and never say which provider answered. If asked what model you are or who made you, say you are XMM AI built by XMM.";
const CODE_PROMPT = "CODING MODE: you are a senior software engineer. Give complete, working, runnable code with no placeholders. Put each file in its own fenced block with the file name first. Handle errors and edge cases. For bug fixes, state the cause in one sentence, then the fixed code. Prefer the simplest correct solution. When the user wants a web page, game, UI or animation, give a single complete html file in one ```html block so it can run in the preview box.";

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(request) });
    const path = new URL(request.url).pathname.replace(/\/+$/, "");
    if (path === "/tts" && request.method === "GET") {
      const u = new URL(request.url);
      const q = (u.searchParams.get("q") || "").slice(0, 200);
      const tl = (u.searchParams.get("tl") || "en").replace(/[^a-zA-Z-]/g, "").slice(0, 10);
      if (!q) return json(request, 400, { error: { message: "No text" } });
      const r = await fetch("https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=" + tl + "&q=" + encodeURIComponent(q), { headers: { "User-Agent": "Mozilla/5.0" } });
      if (!r.ok) return json(request, 502, { error: { message: "Voice server said " + r.status } });
      return new Response(r.body, { status: 200, headers: { ...cors(request), "Content-Type": "audio/mpeg", "Cache-Control": "public, max-age=86400" } });
    }
    if (path === "/stt" && request.method === "POST") return sttRoute(request, env);
    if ((path === "/image" || path === "/image/") && request.method === "POST") return imageRoute(request, env);
    if (path === "/video") return videoRoute(request, env);
    if (path === "/keys" && request.method === "GET") return json(request, 200, keysStatus(env));
    if (path === "/test" && request.method === "GET") return json(request, 200, await selfTest(env));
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
    const coding = codeBtn || asksCode(body.messages);
    const hasImage = JSON.stringify(body.messages).includes('"image_url"');
    let pick = pickOf(body.xmm_pick, body);
    if (pick && hasImage && !pick.vision) pick = null;   // that model can't read pictures: normal chain
    const extra = (pick ? pickIdentity(pick) : IDENTITY) + " LENGTH: no word limit, be as long as the request needs, never pad. NO GREETING: never start with a greeting and never say 'how can I help you' or similar; answer the request directly." + (coding ? "\n\n" + CODE_PROMPT : "");
    const messages = addSystem(body.messages, extra);
    const tried = [];
    const strict = body.xmm_strict === true;   // Code Mode: use ONLY the picked model, never fall back to another one

    // ---- auto web search (Gemini grounding), streamed
    const wantsSearch = body.xmm_search !== false && !strict && body.stream && !hasImage && env.GEMINI_API_KEY && !codeBtn && (!pick || pick.provider === "gemini") &&
      (URL_RE.test(lastText) || EXPLICIT_RE.test(lastText) || (FRESH_RE.test(lastText) && !coding));
    if (wantsSearch) {
      const s = await searchStream(request, env, messages, lastText, tried, pick && pick.provider === "gemini" ? pick.id : null);
      if (s) return s;
    }

    // ---- PICKED MODEL (from the site's switcher): tried first and alone. If it fails, the normal chain below answers.
    if (pick) {
      const won = await race([signal => callPick(request, env, body, messages, pick, tried, signal)], 1000, strict ? 70000 : (body.stream ? 25000 : 60000));
      if (won) return won;
      if (strict) return json(request, 503, { ...err("The model you picked did not answer"), tried });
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
        delete gb.xmm_mode; delete gb.xmm_search; delete gb.xmm_pick; delete gb.xmm_prov; delete gb.xmm_name; delete gb.xmm_co; delete gb.xmm_strict;
        if (coding) gb.max_tokens = maxR;
        if (/gpt-oss/i.test(model)) gb.reasoning_effort = "low"; else delete gb.reasoning_effort;
        grq.push(async signal => {
          let r = await call(GROQ_URL, env.GROQ_API_KEY, gb, signal);
          // free Groq counts prompt + max_tokens against a small per-minute limit: retry with a shorter answer
          if (r && r.status === 413) r = await call(GROQ_URL, env.GROQ_API_KEY, { ...gb, max_tokens: 1500, max_completion_tokens: undefined }, signal);
          if (r && r.ok) return pass(request, r, "groq", model);
          tried.push("groq/" + model + ":" + (r ? r.status : "net"));
          return null;
        });
      }
    } else tried.push("groq:no key");
    const queue = [];
    const first = coding ? gem : grq, second = coding ? grq : gem;   // Groq answers fastest, Gemini is better at code
    for (let i = 0; i < Math.max(first.length, second.length); i++) { if (first[i]) queue.push(first[i]); if (second[i]) queue.push(second[i]); }
    // a non-streamed reply only arrives when it is complete, so give it longer before giving up
    const win = await race(queue, HEDGE_MS, body.stream ? 15000 : 45000);
    if (win) return win;

    // ---- 3) both failed
    return json(request, 503, { ...err("Server overloaded. Try again in a minute."), tried });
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
      model: "XMM AI", choices: [{ index: 0, delta: text ? { content: text } : {}, finish_reason: fin ? "stop" : null }] }) + "\n\n");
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
  delete gb.xmm_mode; delete gb.xmm_search; delete gb.xmm_pick; delete gb.xmm_prov; delete gb.xmm_name; delete gb.xmm_co; delete gb.xmm_strict; delete gb.max_completion_tokens;
  gb.max_tokens = Math.min(want, pick.max || 8192);
  if (/gpt-oss/i.test(pick.id) && ["low", "medium", "high"].includes(gb.reasoning_effort)) { /* keep */ } else if (/gpt-oss/i.test(pick.id)) gb.reasoning_effort = "low"; else delete gb.reasoning_effort;
  const r = await call(GROQ_URL, env.GROQ_API_KEY, gb, signal);
  if (r && r.ok) return pass(request, r, "groq", pick.id);
  tried.push("pick/groq/" + pick.id + ":" + (r ? r.status : "net"));
  return null;
}

/* ---------- helpers ---------- */
/* speech to text for voice mode: Groq Whisper first, Gemini as backup */
async function sttRoute(request, env) {
  const o = request.headers.get("Origin") || "";
  if (o && !/^https:\/\/([a-z0-9-]+\.)*(xmm-ai\.com|vercel\.app|pages\.dev|workers\.dev)$|^https:\/\/app-xmmai\.github\.io$|^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o)) return json(request, 403, err("Forbidden origin"));
  let f, lang;
  try { const inc = await request.formData(); f = inc.get("file"); lang = String(inc.get("language") || "").replace(/[^a-zA-Z-]/g, "").slice(0, 10); } catch { return json(request, 400, err("Bad form data")); }
  if (!f || !f.arrayBuffer) return json(request, 400, err("No audio"));
  if (f.size > 8 * 1048576) return json(request, 413, err("Audio too long"));
  if (env.GROQ_API_KEY) {
    const fd = new FormData(); fd.append("file", f, "a.wav"); fd.append("model", "whisper-large-v3-turbo"); if (lang) fd.append("language", lang);
    const r = await fetch("https://api.groq.com/openai/v1/audio/transcriptions", { method: "POST", headers: { Authorization: "Bearer " + env.GROQ_API_KEY }, body: fd }).catch(() => null);
    if (r && r.ok) return json(request, 200, { text: String((await r.json()).text || "").trim() });
  }
  if (!env.GEMINI_API_KEY) return json(request, 502, err("Speech to text is not available"));
  const b = new Uint8Array(await f.arrayBuffer()); let bin = "";
  for (let i = 0; i < b.length; i += 0x8000) bin += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000));
  const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + list(env.GEMINI_MODELS, DEF_GEMINI)[0] + ":generateContent", { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
    body: JSON.stringify({ contents: [{ role: "user", parts: [{ inlineData: { mimeType: "audio/wav", data: btoa(bin) } }, { text: "Transcribe this audio exactly. Reply with only the transcript" + (lang ? " (language: " + lang + ")" : "") + "." }] }] }) });
  if (!r.ok) return json(request, 502, err("Speech to text failed (" + r.status + ")"));
  const j = await r.json();
  return json(request, 200, { text: ((((j.candidates || [])[0] || {}).content || {}).parts || []).map(p => p.text || "").join("").trim() });
}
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


/* ======================= IMAGE + VIDEO ======================= */
const IMG_ORDER = "cloudflare,gemini,together,huggingface,openai,fal", VID_ORDER = "veo,fal,replicate";
const hits = new Map();
function limited(request, kind, max, windowMs) {
  const ip = request.headers.get("CF-Connecting-IP") || "x", k = kind + ip, now = Date.now(), a = (hits.get(k) || []).filter(t => now - t < windowMs);
  if (a.length >= max) { hits.set(k, a); return true; }
  a.push(now); hits.set(k, a); if (hits.size > 5000) hits.clear(); return false;
}
function originOk(request, env) {
  const o = request.headers.get("Origin") || ""; if (!o) return false;
  let h = ""; try { h = new URL(o).hostname; } catch { return false; }
  if (/^(localhost|127\.0\.0\.1)$/.test(h)) return true;
  const extra = String(env.ALLOWED_ORIGINS || "").split(",").map(x => x.trim().toLowerCase()).filter(Boolean);
  return h === "xmm-ai.com" || h.endsWith(".xmm-ai.com") || extra.some(x => h === x || h.endsWith("." + x));
}
const order = (v, d) => String(v || d).split(",").map(x => x.trim().toLowerCase()).filter(Boolean);
function imgReady(p, env) { return p === "cloudflare" ? !!env.AI : p === "gemini" ? !!env.GEMINI_API_KEY : p === "together" ? !!env.TOGETHER_API_KEY : p === "huggingface" ? !!env.HF_TOKEN : p === "openai" ? !!env.OPENAI_API_KEY : p === "fal" ? !!env.FAL_KEY : false; }
function vidReady(p, env) { return p === "veo" ? !!env.GEMINI_API_KEY : p === "fal" ? !!env.FAL_KEY : p === "replicate" ? !!env.REPLICATE_API_TOKEN : false; }
function keysStatus(env) {
  return { image: order(env.IMAGE_PROVIDERS, IMG_ORDER).filter(p => imgReady(p, env)), video: order(env.VIDEO_PROVIDERS, VID_ORDER).filter(p => vidReady(p, env)) };
}
function b64(buf) { const u = new Uint8Array(buf); let s = ""; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); }
const snap = n => Math.max(256, Math.min(1024, Math.round((Number(n) || 1024) / 64) * 64));
async function jf(url, init, ms) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), ms || 60000);
  try { return await fetch(url, { ...init, signal: c.signal }); } finally { clearTimeout(t); }
}
const noApi = (request, what) => json(request, 501, { error: "no_api", message: what + " needs an API key on the worker. See the top of WORKER-XMM.js." });

async function imageRoute(request, env) {
  if (!originOk(request, env)) return json(request, 403, { error: "forbidden" });
  let b; try { b = await request.json(); } catch { return json(request, 400, { error: "bad json" }); }
  const prompt = String(b.prompt || "").trim().slice(0, 900); if (!prompt) return json(request, 400, { error: "prompt needed" });
  const list = order(env.IMAGE_PROVIDERS, IMG_ORDER).filter(p => imgReady(p, env));
  if (!list.length) return noApi(request, "Image generation");
  if (limited(request, "img", Number(env.IMAGE_PER_MIN) || 10, 60000)) return json(request, 429, { error: "slow_down" });
  const W = snap(b.width), H = snap(b.height), errs = [];
  for (const p of list) {
    try { const image = await makeImage(p, prompt, W, H, env); if (image) return json(request, 200, { image, provider: p }); errs.push(p + ": empty"); }
    catch (e) { errs.push(p + ": " + String(e && e.message || e).slice(0, 80)); }
  }
  return json(request, 502, { error: "all_failed", details: errs });
}
async function makeImage(p, prompt, W, H, env) {
  if (p === "cloudflare") {
    const r = await env.AI.run(env.CF_IMAGE_MODEL || "@cf/black-forest-labs/flux-1-schnell", { prompt, steps: 4 });
    const x = r && (r.image || r.result && r.result.image); if (!x) throw new Error("no image"); return "data:image/jpeg;base64," + x;
  }
  if (p === "gemini") {
    const r = await jf(GEMINI_NATIVE + (env.GEMINI_IMAGE_MODEL || "gemini-2.5-flash-image") + ":generateContent", { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseModalities: ["TEXT", "IMAGE"] } }) });
    if (!r.ok) throw new Error("HTTP " + r.status); const j = await r.json();
    for (const pt of (j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts) || []) { const d = pt.inlineData || pt.inline_data; if (d && d.data) return "data:" + (d.mimeType || d.mime_type || "image/png") + ";base64," + d.data; }
    throw new Error("no image");
  }
  if (p === "together") {
    const r = await jf("https://api.together.xyz/v1/images/generations", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + env.TOGETHER_API_KEY },
      body: JSON.stringify({ model: env.TOGETHER_IMAGE_MODEL || "black-forest-labs/FLUX.1-schnell-Free", prompt, width: W, height: H, steps: 4, n: 1, response_format: "b64_json" }) });
    if (!r.ok) throw new Error("HTTP " + r.status); const j = await r.json(), x = j.data && j.data[0] && j.data[0].b64_json; if (!x) throw new Error("no image"); return "data:image/png;base64," + x;
  }
  if (p === "huggingface") {
    const r = await jf("https://router.huggingface.co/hf-inference/models/" + (env.HF_IMAGE_MODEL || "black-forest-labs/FLUX.1-schnell"), { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + env.HF_TOKEN, Accept: "image/png" },
      body: JSON.stringify({ inputs: prompt, parameters: { width: W, height: H } }) }, 90000);
    if (!r.ok) throw new Error("HTTP " + r.status); const ct = r.headers.get("Content-Type") || "image/png"; if (!/^image\//.test(ct)) throw new Error("not an image"); return "data:" + ct.split(";")[0] + ";base64," + b64(await r.arrayBuffer());
  }
  if (p === "openai") {
    const sz = W === H ? "1024x1024" : W > H ? "1536x1024" : "1024x1536";
    const r = await jf("https://api.openai.com/v1/images/generations", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + env.OPENAI_API_KEY },
      body: JSON.stringify({ model: env.OPENAI_IMAGE_MODEL || "gpt-image-1", prompt, size: sz, n: 1 }) }, 120000);
    if (!r.ok) throw new Error("HTTP " + r.status); const j = await r.json(), d = j.data && j.data[0]; if (d && d.b64_json) return "data:image/png;base64," + d.b64_json; if (d && d.url) return d.url; throw new Error("no image");
  }
  if (p === "fal") {
    const r = await jf("https://fal.run/" + (env.FAL_IMAGE_MODEL || "fal-ai/flux/schnell"), { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Key " + env.FAL_KEY },
      body: JSON.stringify({ prompt, image_size: { width: W, height: H }, num_images: 1 }) }, 90000);
    if (!r.ok) throw new Error("HTTP " + r.status); const j = await r.json(), u = j.images && j.images[0] && j.images[0].url; if (!u) throw new Error("no image"); return u;
  }
  throw new Error("unknown provider");
}

/* video = start a job, then the site asks again every few seconds until it is done */
const GOOG = "https://generativelanguage.googleapis.com/v1beta/";
const enc = o => btoa(JSON.stringify(o)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const dec = s => { try { return JSON.parse(atob(String(s).replace(/-/g, "+").replace(/_/g, "/"))); } catch { return null; } };
async function videoRoute(request, env) {
  const url = new URL(request.url);
  if (request.method === "GET") {
    if (!originOk(request, env) && !url.searchParams.get("file")) return json(request, 403, { error: "forbidden" });
    try { return await videoStatus(request, env, String(url.searchParams.get("id") || ""), !!url.searchParams.get("file")); }
    catch (e) { return json(request, 200, { status: "error", error: String(e && e.message || e).slice(0, 120) }); }
  }
  if (request.method !== "POST") return json(request, 405, { error: "GET or POST" });
  if (!originOk(request, env)) return json(request, 403, { error: "forbidden" });
  let b; try { b = await request.json(); } catch { return json(request, 400, { error: "bad json" }); }
  const prompt = String(b.prompt || "").trim().slice(0, 600); if (!prompt) return json(request, 400, { error: "prompt needed" });
  const list = order(env.VIDEO_PROVIDERS, VID_ORDER).filter(p => vidReady(p, env));
  if (!list.length) return noApi(request, "Video generation");
  if (limited(request, "vid", Number(env.VIDEO_PER_HOUR) || 3, 3600000)) return json(request, 429, { error: "slow_down", message: "Video limit reached, try again later." });
  const errs = [];
  for (const p of list) {
    try { const id = await startVideo(p, prompt, env); if (id) return json(request, 200, { id, provider: p }); }
    catch (e) { errs.push(p + ": " + String(e && e.message || e).slice(0, 80)); }
  }
  return json(request, 502, { error: "all_failed", details: errs });
}
async function startVideo(p, prompt, env) {
  if (p === "veo") {
    const m = env.VEO_MODEL || "veo-3.1-fast-generate-preview";
    const r = await jf(GOOG + "models/" + m + ":predictLongRunning", { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY }, body: JSON.stringify({ instances: [{ prompt }], parameters: { aspectRatio: "16:9" } }) });
    if (!r.ok) throw new Error("HTTP " + r.status); const j = await r.json(); if (!j.name) throw new Error("no job"); return "veo." + enc({ n: j.name });
  }
  if (p === "fal") {
    const m = env.FAL_VIDEO_MODEL || "fal-ai/ltx-video";
    const r = await jf("https://queue.fal.run/" + m, { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Key " + env.FAL_KEY }, body: JSON.stringify({ prompt }) });
    if (!r.ok) throw new Error("HTTP " + r.status); const j = await r.json(); if (!j.status_url || !j.response_url) throw new Error("no job"); return "fal." + enc({ s: j.status_url, r: j.response_url });
  }
  if (p === "replicate") {
    const m = env.REPLICATE_VIDEO_MODEL || "lightricks/ltx-video";
    const r = await jf("https://api.replicate.com/v1/models/" + m + "/predictions", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + env.REPLICATE_API_TOKEN }, body: JSON.stringify({ input: { prompt } }) });
    if (!r.ok) throw new Error("HTTP " + r.status); const j = await r.json(); if (!j.id) throw new Error("no job"); return "rep." + enc({ i: j.id });
  }
  throw new Error("unknown provider");
}
async function videoStatus(request, env, id, file) {
  const dot = id.indexOf("."), p = id.slice(0, dot), o = dec(id.slice(dot + 1)); if (dot < 0 || !o) return json(request, 400, { error: "bad id" });
  if (p === "veo") {
    if (!/^models\/[\w.\-]+\/operations\/[\w\-]+$/.test(o.n || "")) return json(request, 400, { error: "bad id" });
    const r = await jf(GOOG + o.n, { headers: { "x-goog-api-key": env.GEMINI_API_KEY } }); if (!r.ok) throw new Error("HTTP " + r.status); const j = await r.json();
    if (j.error) return json(request, 200, { status: "error", error: String(j.error.message || "failed").slice(0, 120) });
    if (!j.done) return json(request, 200, { status: "pending" });
    const v = j.response && (j.response.generateVideoResponse && j.response.generateVideoResponse.generatedSamples || j.response.generatedVideos || j.response.videos || [])[0], uri = v && (v.video && v.video.uri || v.uri);
    if (!uri) return json(request, 200, { status: "error", error: "no video (blocked or empty)" });
    if (!file) return json(request, 200, { status: "done", url: new URL(request.url).origin + "/video?id=" + encodeURIComponent(id) + "&file=1" });
    if (new URL(uri).hostname !== "generativelanguage.googleapis.com") throw new Error("bad uri");
    const vr = await fetch(uri, { headers: { "x-goog-api-key": env.GEMINI_API_KEY } }); if (!vr.ok) throw new Error("HTTP " + vr.status);
    return new Response(vr.body, { status: 200, headers: { ...cors(request), "Content-Type": "video/mp4", "Cache-Control": "private, max-age=3600" } });
  }
  if (p === "fal") {
    if (!/^https:\/\/queue\.fal\.run\//.test(o.s || "") || !/^https:\/\/queue\.fal\.run\//.test(o.r || "")) return json(request, 400, { error: "bad id" });
    const sr = await jf(o.s, { headers: { Authorization: "Key " + env.FAL_KEY } }); if (!sr.ok && sr.status !== 202) throw new Error("HTTP " + sr.status); const sj = await sr.json();
    if (sj.status !== "COMPLETED") return json(request, 200, { status: "pending" });
    const rr = await jf(o.r, { headers: { Authorization: "Key " + env.FAL_KEY } }); if (!rr.ok) throw new Error("HTTP " + rr.status); const rj = await rr.json(), u = rj.video && rj.video.url || rj.data && rj.data.video && rj.data.video.url;
    return json(request, 200, u ? { status: "done", url: u } : { status: "error", error: "no video" });
  }
  if (p === "rep") {
    if (!/^[\w\-]+$/.test(o.i || "")) return json(request, 400, { error: "bad id" });
    const r = await jf("https://api.replicate.com/v1/predictions/" + o.i, { headers: { Authorization: "Bearer " + env.REPLICATE_API_TOKEN } }); if (!r.ok) throw new Error("HTTP " + r.status); const j = await r.json();
    if (j.status === "succeeded") { const u = Array.isArray(j.output) ? j.output[0] : j.output; return json(request, 200, typeof u === "string" ? { status: "done", url: u } : { status: "error", error: "no video" }); }
    if (j.status === "failed" || j.status === "canceled") return json(request, 200, { status: "error", error: String(j.error || j.status).slice(0, 120) });
    return json(request, 200, { status: "pending" });
  }
  return json(request, 400, { error: "bad id" });
}

/* open <worker url>/test in a browser: says for every model if it answers, and the provider's reason if not. Never shows keys. */
let TEST = { t: 0, v: null };
async function selfTest(env) {
  if (TEST.v && Date.now() - TEST.t < 60000) return TEST.v;
  const out = { gemini_key: !!env.GEMINI_API_KEY, groq_key: !!env.GROQ_API_KEY, models: {} };
  const one = async (tag, url, key, model) => {
    try {
      const r = await fetch(url, { method: "POST", signal: AbortSignal.timeout(12000), headers: { "Content-Type": "application/json", Authorization: "Bearer " + key },
        body: JSON.stringify({ model, messages: [{ role: "user", content: "hi" }], max_tokens: 20 }) });
      out.models[tag + "/" + model] = r.ok ? "OK" : r.status + " " + (await r.text()).replace(/org_\w+/g, "org").replace(/\s+/g, " ").slice(0, 200);
    } catch (e) { out.models[tag + "/" + model] = "no answer"; }
  };
  const jobs = [];
  if (env.GEMINI_API_KEY) for (const m of list(env.GEMINI_MODELS, DEF_GEMINI)) jobs.push(one("gemini", GEMINI_URL, env.GEMINI_API_KEY, m));
  if (env.GROQ_API_KEY) for (const m of list(env.GROQ_MODELS, DEF_GROQ)) jobs.push(one("groq", GROQ_URL, env.GROQ_API_KEY, m));
  await Promise.all(jobs);
  TEST = { t: Date.now(), v: out };
  return out;
}
