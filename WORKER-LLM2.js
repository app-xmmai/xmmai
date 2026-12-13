/**
 * XMM AI — xllm-api-2  (Gemini first, Groq second, free providers only)
 * OpenAI-compatible chat endpoint. Order: every Gemini model in GEMINI_MODELS -> every Groq model in GROQ_MODELS.
 * Gemini is always the main provider. Groq is used only if Gemini fails (rate limit, error, no key).
 * If both fail the worker answers with an error (it never uses a paid or third provider).
 *
 * SETUP (about 3 minutes, no code editing needed):
 *  1. Cloudflare dashboard -> Workers & Pages -> Create -> Create Worker -> name it  xllm-api-2  -> Deploy.
 *  2. Click "Edit code", delete everything, paste THIS whole file, click Deploy.
 *  3. Worker -> Settings -> Variables and Secrets -> Add:
 *       GEMINI_API_KEY   (type: Secret)  = your Gemini key from aistudio.google.com/apikey
 *       GROQ_API_KEY     (type: Secret)  = your Groq key from console.groq.com  (optional but recommended as backup)
 *     Optional plain variables:
 *       GEMINI_MODELS       default: gemini-flash-latest,gemini-3.8-flash,gemini-2.5-flash
 *       GEMINI_CODE_MODELS  default: gemini-2.5-pro,gemini-3.8-flash,gemini-flash-latest   (used for coding questions)
 *       GROQ_MODELS         default: openai/gpt-oss-120b,llama-3.3-70b-versatile
 *     Click Deploy again after adding variables.
 *  4. Open the worker link in a browser. You should see {"ok":true,"gemini":true,"groq":true,...}
 *  5. Put the link in chat/config.js as  LLM_API: "https://xllm-api-2.YOURNAME.workers.dev"
 *
 * NEVER paste your API keys into chat, into the repo, or into this file. Only into Cloudflare Secrets.
 */
const GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions";
const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const DEF_GEMINI = "gemini-flash-latest,gemini-3.8-flash,gemini-2.5-flash";
const DEF_GEMINI_CODE = "gemini-2.5-pro,gemini-3.8-flash,gemini-flash-latest";
const DEF_GROQ = "openai/gpt-oss-120b,llama-3.3-70b-versatile";
const GROQ_VISION = "meta-llama/llama-4-scout-17b-16e-instruct";
const CODE_RE = /```|\b(code|coding|function|bug|debug|error|exception|traceback|stack ?trace|compile|script|regex|sql|html|css|javascript|typescript|python|java|c\+\+|c#|rust|golang|php|react|vue|node|npm|git|docker|refactor|algorithm|component|endpoint|json|class)\b/i;
const CODE_PROMPT = "CODING MODE: you are a senior software engineer. Give complete, working, runnable code with no placeholders. Put each file in its own fenced block with the file name first. Handle errors and edge cases. For bug fixes, state the cause in one sentence, then the fixed code. Prefer the simplest correct solution.";
const GEMINI_KEEP = ["messages", "temperature", "top_p", "max_tokens", "max_completion_tokens", "stream", "stop", "tools", "tool_choice", "response_format", "reasoning_effort", "n"];
const EFFORT_OK = ["none", "minimal", "low", "medium", "high"];

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(request) });
    if (request.method === "GET") {
      return json(request, 200, { ok: true, name: "xllm-api-2", gemini: !!env.GEMINI_API_KEY, groq: !!env.GROQ_API_KEY,
        gemini_models: list(env.GEMINI_MODELS, DEF_GEMINI), groq_models: list(env.GROQ_MODELS, DEF_GROQ) });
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
    const lastText = last ? (typeof last.content === "string" ? last.content : JSON.stringify(last.content || "")) : "";
    const coding = CODE_RE.test(lastText.slice(0, 4000));
    const hasImage = JSON.stringify(body.messages).includes('"image_url"');
    const messages = coding ? addSystem(body.messages, CODE_PROMPT) : body.messages;
    const tried = [];

    // 1) Gemini (main)
    if (env.GEMINI_API_KEY) {
      const gb = {};
      for (const k of GEMINI_KEEP) if (body[k] !== undefined) gb[k] = body[k];
      if (gb.reasoning_effort && !EFFORT_OK.includes(gb.reasoning_effort)) delete gb.reasoning_effort;
      gb.messages = messages;
      const models = list(coding ? env.GEMINI_CODE_MODELS : env.GEMINI_MODELS, coding ? DEF_GEMINI_CODE : DEF_GEMINI);
      for (const model of models) {
        const r = await call(GEMINI_URL, env.GEMINI_API_KEY, { ...gb, model });
        if (r && r.ok) return pass(request, r, "gemini", model);
        tried.push("gemini/" + model + ":" + (r ? r.status : "net"));
      }
    } else tried.push("gemini:no key");

    // 2) Groq (only when Gemini failed)
    if (env.GROQ_API_KEY) {
      const models = hasImage ? [GROQ_VISION] : list(env.GROQ_MODELS, DEF_GROQ);
      for (const model of models) {
        const gb = { ...body, messages, model };
        const r = await call(GROQ_URL, env.GROQ_API_KEY, gb);
        if (r && r.ok) return pass(request, r, "groq", model);
        tried.push("groq/" + model + ":" + (r ? r.status : "net"));
      }
    } else tried.push("groq:no key");

    // 3) both failed
    return json(request, 503, err("Gemini and Groq are both busy or failed. Try again in a minute. (" + tried.join(", ") + ")"));
  }
};

function list(v, d) { return String(v || d).split(",").map(s => s.trim()).filter(Boolean); }
function addSystem(msgs, text) {
  const m = msgs.map(x => ({ ...x }));
  const i = m.findIndex(x => x.role === "system" && typeof x.content === "string");
  if (i >= 0) m[i].content += "\n\n" + text; else m.unshift({ role: "system", content: text });
  return m;
}
async function call(url, key, body) {
  const ac = new AbortController();
  const t = setTimeout(() => ac.abort(), 40000);
  try {
    const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + key }, body: JSON.stringify(body), signal: ac.signal });
    clearTimeout(t);
    return r;
  } catch { clearTimeout(t); return null; }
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
