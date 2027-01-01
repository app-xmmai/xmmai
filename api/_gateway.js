// Public API: checks the caller's xmmAPI- key, then forwards to the XMM Worker (which holds the Gemini and Groq keys).
const SB = 'https://kapvamkfrpzxnchoecju.supabase.co';
const ANON = 'sb_publishable_XHldgs1V_6Vue8gLmv6IWQ_29-8v_Bo';
const WORKER = 'https://xllm-api-2.xbm-bayat.workers.dev';
const MODELS = ['xmm-ai', 'gemini-3.8-flash', 'gemini-3.6-flash', 'gemini-3.5-flash-lite', 'gemma-4-31b-it', 'groq', 'groq-gpt-oss-120b', 'groq-llama-4-scout'];
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Authorization, Content-Type', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS' };
const est = (text) => Math.ceil(String(text).length / 4);
const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
const fail = (status, message) => json(status, { error: { message } });
const rpc = (fn, args) => fetch(`${SB}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: ANON, Authorization: 'Bearer ' + ANON, 'Content-Type': 'application/json' }, body: JSON.stringify(args) });

export default async function gateway(request, endpoint) {
  // 1. Handle CORS preflight
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });

  // 2. THE SECURITY GATE (The fix you requested)
  // We only apply this to POST requests (the actual API calls) 
  // to allow GET requests (like your endpoint 1) to still show the model list.
  if (request.method === 'POST') {
    const key = (request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '').trim();
    
    // Check if the key matches the pattern xmmAPI- followed by 64 chars
    if (!/^xmmAPI-[A-Z0-9]{64}$/.test(key)) {
      return fail(401, 'Invalid or missing API key. Use: Bearer xmmAPI-...');
    }
  }

  // 3. Handle GET requests (Endpoint 1: Model list)
  if (request.method === 'GET') return json(200, { ok: true, endpoint, models: MODELS });
  
  // 4. Handle other methods
  if (request.method !== 'POST') return fail(405, 'Use POST');

  // 5. Process the POST request
  const raw = await request.text();
  if (raw.length > 200000) return fail(413, 'Request is too large');
  
  let body;
  try { 
    body = JSON.parse(raw); 
  } catch { 
    return fail(400, 'Body must be JSON'); 
  }

  const messages = body && (body.messages || (body.prompt && [{ role: 'user', content: String(body.prompt) }]));
  if (!Array.isArray(messages) || !messages.length) return fail(400, 'Send "messages" or "prompt"');

  const model = body.model || (endpoint === 2 ? 'groq' : 'xmm-ai');
  if (!MODELS.includes(model)) return fail(400, 'Unknown model. Use one of: ' + MODELS.join(', '));

  // Token calculation logic...
  const inTokens = est(JSON.stringify(messages, (k, v) => (k === 'image_url' ? 'x'.repeat(1032) : v)));
  const started = Date.now();

  // Reservation via Supabase
  const s = await rpc('xmm_api_start', { p_key: key, p_model: model, p_endpoint: endpoint, p_in: inTokens, p_want: Math.min(Number(body.max_tokens) || 2048, 6000) });
  
  if (!s.ok) {
    const why = await s.text();
    if (why.includes('bad_key')) return fail(401, 'Unknown or revoked key');
    if (why.includes('token_limit')) return fail(429, 'Token limit: 6000 tokens a minute per key. Wait a minute or send less');
    if (why.includes('rate_limit')) return fail(429, 'Limit reached: 20 requests a minute, 500 a day');
    return fail(503, 'The API is not ready, try again');
  }

  const { id, max } = await s.json();
  const done = (status, tokens) => rpc('xmm_api_finish', { p_id: id, p_key: key, p_status: status, p_ms: Date.now() - started, p_tokens: tokens }).catch(() => {});

  // Fetch from the actual AI Worker
  let res;
  try {
    res = await fetch(WORKER, { 
      method: 'POST', 
      headers: { 'Content-Type': 'application/json' }, 
      body: JSON.stringify({
        model: model === 'xmm-ai' ? undefined : model, 
        messages, 
        stream: body.stream === true,
        temperature: body.temperature, 
        max_tokens: max 
      }) 
    });
  } catch { res = null; }

  if (!res) { 
    await done(502, 0); 
    return fail(502, 'Could not reach the AI servers, try the other endpoint'); 
  }

  const headers = { ...CORS, 'Content-Type': res.headers.get('content-type') || 'application/json', 'Cache-Control': 'no-store' };

  // Handle Streaming
  if (body.stream === true && res.ok && res.body) {
    const dec = new TextDecoder();
    let rest = '', chars = 0, total = 0;
    const count = new TransformStream({
      transform(chunk, out) {
        out.enqueue(chunk);
        const lines = (rest + dec.decode(chunk, { stream: true })).split('\n');
        rest = lines.pop();
        for (const line of lines) {
          try {
            const j = JSON.parse(line.slice(5));
            chars += (j.choices?.[0]?.delta?.content || '').length;
            total = j.usage?.total_tokens || total;
          } catch {}
        }
      },
      flush() { done(res.status, total || inTokens + Math.ceil(chars / 4)); },
    });
    return new Response(res.body.pipeThrough(count), { status: res.status, headers });
  }

  // Handle Standard Response
  const text = await res.text();
  let used = 0;
  if (res.ok) {
    try {
      const j = JSON.parse(text);
      used = j.usage?.total_tokens || inTokens + est(j.choices?.[0]?.message?.content || '');
    } catch { used = inTokens + est(text); }
  }
  await done(res.status, used);
  return new Response(text, { status: res.status, headers });
}
