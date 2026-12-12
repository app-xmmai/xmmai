/**
 * XMM AI — VIDEO Worker (Cloudflare Workers AI binding -> partner text-to-video model)
 * Default model: minimax/h3  ->  text -> real AI video (4-15 s). Docs: developers.cloudflare.com/ai/models/minimax/h3/
 *
 * !! THIS ONE IS NOT FREE !! Partner video models are billed to your Cloudflare account
 *    (minimax/h3 is about $0.08 per second of video at 768P, so a 5 s clip is about $0.40).
 *    Keep the protections below on, and set a spend limit in your Cloudflare billing.
 *
 * SETUP (dashboard, about 3 minutes):
 *  1. Cloudflare dashboard -> Workers & Pages -> Create -> Create Worker -> name it  xmmai-video  -> Deploy.
 *  2. Click "Edit code", delete everything, paste THIS file, click Deploy.
 *  3. Worker -> Settings -> Bindings -> Add -> "Workers AI" -> Variable name: AI   (exactly "AI") -> Save.
 *  4. Worker -> Settings -> Variables and Secrets -> add (all optional, recommended):
 *       ACCESS_CODE  (secret) = a password only you / your trusted users know. If set, every request needs it.
 *       MAX_SECONDS  = longest clip allowed (default 5, hard max 15)
 *       COOLDOWN     = seconds between videos per IP (default 120)
 *       VIDEO_MODEL  = model id (default minimax/h3). Cheaper try: minimax/h3-lite
 *       RESOLUTION   = 768P (default) or 2K (more expensive; minimax/h3-lite uses 480P or 768P)
 *  5. Make sure billing for partner models is on (Workers Paid plan and/or AI Gateway credits).
 *     If a request returns a billing/permission error, that is the reason.
 *  6. Copy the worker link (looks like https://xmmai-video.YOURNAME.workers.dev) and put it in
 *     chat/config.js as  VIDEO_WORKER: "https://xmmai-video.YOURNAME.workers.dev"
 *
 * Test: open the worker link in a browser -> you should see {"ok":true,"ai_binding":true,...}
 */
const RATIOS = ["adaptive", "21:9", "16:9", "4:3", "1:1", "3:4", "9:16"];

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(request) });
    const url = new URL(request.url);
    const model = env.VIDEO_MODEL || "minimax/h3";

    if (request.method === "GET") return json(request, 200, { ok: true, ai_binding: !!env.AI, model, needs_code: !!env.ACCESS_CODE });
    if (request.method !== "POST" || url.pathname !== "/video") return json(request, 404, { error: "POST /video" });

    const origin = request.headers.get("Origin") || "";
    const okOrigin = !origin || origin === "https://xmm-ai.com" || origin === "https://www.xmm-ai.com" ||
      origin.endsWith(".xmm-ai.com") || origin.endsWith(".vercel.app") || origin.endsWith(".pages.dev") ||
      origin.endsWith(".workers.dev") || origin === "https://app-xmmai.github.io" ||
      origin.startsWith("http://localhost") || origin.startsWith("http://127.0.0.1");
    if (!okOrigin) return json(request, 403, { error: "Forbidden origin" });
    if (!env.AI) return json(request, 500, { error: "Workers AI binding missing: add a binding named AI" });
    if (env.ACCESS_CODE && request.headers.get("X-Code") !== env.ACCESS_CODE) return json(request, 401, { error: "Access code needed" });

    // per-IP cooldown (this costs money, so only one video every COOLDOWN seconds per person)
    const COOLDOWN = Math.max(10, Number(env.COOLDOWN) || 120);
    const ip = request.headers.get("CF-Connecting-IP") || "unknown";
    const cache = caches.default;
    const ckey = new Request("https://xmm-video-cooldown.local/" + encodeURIComponent(ip));
    const hit = await cache.match(ckey);
    if (hit) {
      const wait = Math.max(1, Math.ceil(((Number(hit.headers.get("X-Until")) || 0) - Date.now()) / 1000));
      return json(request, 429, { error: "Please wait " + wait + "s before the next video", wait });
    }
    await cache.put(ckey, new Response("1", { headers: { "Cache-Control": "max-age=" + COOLDOWN, "X-Until": String(Date.now() + COOLDOWN * 1000) } }));

    let b = {};
    try { b = await request.json(); } catch {}
    const prompt = String(b.prompt || "").trim().slice(0, 1500);
    if (!prompt) { await cache.delete(ckey); return json(request, 400, { error: "No prompt" }); }
    const maxS = Math.min(15, Math.max(4, Number(env.MAX_SECONDS) || 5));
    const duration = Math.min(maxS, Math.max(4, Math.round(Number(b.duration) || 4)));
    const ratio = RATIOS.includes(b.ratio) ? b.ratio : "16:9";
    const resolution = env.RESOLUTION || "768P";

    try {
      const out = await env.AI.run(model, { content: [{ type: "text", text: prompt }], duration, ratio, resolution });
      const task = (out && out.task) || out || {};
      const vurl = task.content && task.content.url;
      if (task.status && task.status !== "succeeded") {
        await cache.delete(ckey);
        return json(request, 502, { error: "Video not finished: " + task.status });
      }
      if (!vurl) { await cache.delete(ckey); return json(request, 502, { error: "No video came back" }); }
      const v = await fetch(vurl);
      if (!v.ok) { await cache.delete(ckey); return json(request, 502, { error: "Could not download the video" }); }
      return new Response(v.body, { status: 200, headers: { ...cors(request), "Content-Type": "video/mp4", "Cache-Control": "no-store" } });
    } catch (e) {
      await cache.delete(ckey);
      return json(request, 502, { error: "Video failed: " + String((e && e.message) || e).slice(0, 200) });
    }
  }
};

function json(request, status, obj) {
  return new Response(JSON.stringify(obj), { status, headers: { ...cors(request), "Content-Type": "application/json" } });
}
function cors(request) {
  return {
    "Access-Control-Allow-Origin": request.headers.get("Origin") || "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, X-Code",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin"
  };
}
