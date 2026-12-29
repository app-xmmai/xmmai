// Public API: checks the caller's xmmAPI- key, then forwards to the XMM Worker (which holds the Gemini and Groq keys).
const SB = 'https://kapvamkfrpzxnchoecju.supabase.co';
const ANON = 'sb_publishable_XHldgs1V_6Vue8gLmv6IWQ_29-8v_Bo';
const WORKER = 'https://xllm-api-2.xbm-bayat.workers.dev';
const MODELS = ['xmm-ai', 'gemini-3.8-flash', 'gemini-3.6-flash', 'gemini-3.5-flash-lite', 'gemma-4-31b-it', 'groq', 'groq-gpt-oss-120b', 'groq-llama-4-scout'];
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Authorization, Content-Type', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS' };
const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
const fail = (status, message) => json(status, { error: { message } });
const rpc = (fn, args) => fetch(`${SB}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: ANON, Authorization: 'Bearer ' + ANON, 'Content-Type': 'application/json' }, body: JSON.stringify(args) });

export default async function gateway(request, endpoint) {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  if (request.method === 'GET') return json(200, { ok: true, endpoint, models: MODELS });
  if (request.method !== 'POST') return fail(405, 'Use POST');
  const key = (request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '').trim();
  if (!/^xmmAPI-[A-Z0-9]{64}$/.test(key)) return fail(401, 'Send your key as: Authorization: Bearer xmmAPI-...');
  const raw = await request.text();
  if (raw.length > 200000) return fail(413, 'Request is too large');
  let body;
  try { body = JSON.parse(raw); } catch { return fail(400, 'Body must be JSON'); }
  const messages = body && (body.messages || (body.prompt && [{ role: 'user', content: String(body.prompt) }]));
  if (!Array.isArray(messages) || !messages.length) return fail(400, 'Send "messages" or "prompt"');
  const model = body.model || (endpoint === 2 ? 'groq' : 'xmm-ai');
  if (!MODELS.includes(model)) return fail(400, 'Unknown model. Use one of: ' + MODELS.join(', '));

  const started = Date.now();
  const s = await rpc('xmm_api_start', { p_key: key, p_model: model, p_endpoint: endpoint });
  if (!s.ok) {
    const why = await s.text();
    if (why.includes('bad_key')) return fail(401, 'Unknown or revoked key');
    if (why.includes('rate_limit')) return fail(429, 'Limit reached: 20 requests a minute, 500 a day');
    return fail(503, 'The API is not ready, try again');
  }
  const id = await s.json();
  let res;
  try {
    res = await fetch(WORKER, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({
      model: model === 'xmm-ai' ? undefined : model, messages, stream: body.stream === true,
      temperature: body.temperature, max_tokens: Math.min(Number(body.max_tokens) || 4096, 8192) }) });
  } catch { res = null; }
  await rpc('xmm_api_finish', { p_id: id, p_key: key, p_status: res ? res.status : 502, p_ms: Date.now() - started }).catch(() => {});
  if (!res) return fail(502, 'Could not reach the AI servers, try the other endpoint');
  return new Response(res.body, { status: res.status, headers: { ...CORS, 'Content-Type': res.headers.get('content-type') || 'application/json', 'Cache-Control': 'no-store' } });
}
