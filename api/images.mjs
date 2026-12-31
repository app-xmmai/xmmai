// XMM AI Image API: POST /api/images  (also /v1/images/generations)
// Checks the caller's xmmAPI- key, makes the picture with Pollinations (Cloudflare FLUX as backup),
// and returns it with the XMM AI tag in the bottom-right corner.
import sharp from 'sharp';
import TAG from './_tag.mjs';

const SB = 'https://kapvamkfrpzxnchoecju.supabase.co';
const ANON = 'sb_publishable_XHldgs1V_6Vue8gLmv6IWQ_29-8v_Bo';
const BACKUP = 'https://xmmai-image.xbm-bayat.workers.dev';
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Authorization, Content-Type', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS' };
const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
const fail = (status, message) => json(status, { error: { message } });
const rpc = (fn, args) => fetch(`${SB}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: ANON, Authorization: 'Bearer ' + ANON, 'Content-Type': 'application/json' }, body: JSON.stringify(args) });
const side = (v) => Math.min(1280, Math.max(256, Math.round(Number(v) || 1024)));

async function pollinations(prompt, w, h, seed) {
  const url = 'https://image.pollinations.ai/prompt/' + encodeURIComponent(prompt) +
    `?width=${w}&height=${h}&seed=${seed}&model=flux&nologo=true&private=true&safe=true`;
  const key = process.env.POLLINATIONS_KEY;
  const r = await fetch(url, { headers: key ? { Authorization: 'Bearer ' + key } : {}, signal: AbortSignal.timeout(40000) });
  if (!r.ok || !/^image\//.test(r.headers.get('content-type') || '')) throw new Error('pollinations ' + r.status);
  return Buffer.from(await r.arrayBuffer());
}

async function backup(prompt) {
  const r = await fetch(BACKUP, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prompt }), signal: AbortSignal.timeout(15000) });
  const data = r.ok && (await r.json()).image;
  if (!data) throw new Error('backup ' + r.status);
  return Buffer.from(data.split(',')[1], 'base64');
}

export async function tag(picture) {
  const { data, info } = await sharp(picture).jpeg({ quality: 95 }).toBuffer({ resolveWithObject: true });
  const width = Math.round(info.width * 0.34);
  const mark = await sharp(Buffer.from(TAG, 'base64')).resize({ width }).toBuffer({ resolveWithObject: true });
  const gap = Math.round(info.width * 0.015);
  return sharp(data)
    .composite([{ input: mark.data, left: info.width - width - gap, top: info.height - mark.info.height - gap }])
    .jpeg({ quality: 90 }).toBuffer();
}

export function OPTIONS() { return new Response(null, { status: 204, headers: CORS }); }

export function GET() {
  return json(200, { ok: true, name: 'XMM AI Image API', method: 'POST', docs: 'https://www.xmm-ai.com/image-api/' });
}

export async function POST(request) {
  const key = (request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '').trim();
  if (!/^xmmAPI-[A-Z0-9]{64}$/.test(key)) return fail(401, 'Send your key as: Authorization: Bearer xmmAPI-...');
  let body;
  try { body = await request.json(); } catch { return fail(400, 'Body must be JSON'); }
  const prompt = String(body?.prompt || '').trim().slice(0, 900);
  if (!prompt) return fail(400, 'Send "prompt"');
  const [sw, sh] = String(body.size || '').split('x');
  const w = side(body.width || sw), h = side(body.height || sh);
  const seed = Number.isInteger(body.seed) ? body.seed : Math.floor(Math.random() * 1e6);

  const started = Date.now();
  const s = await rpc('xmm_api_start', { p_key: key, p_model: 'xmm-image', p_endpoint: 1, p_in: Math.ceil(prompt.length / 4), p_want: 1 });
  if (!s.ok) {
    const why = await s.text();
    if (why.includes('bad_key')) return fail(401, 'Unknown or revoked key');
    if (why.includes('limit')) return fail(429, 'Limit reached: 20 requests a minute, 500 a day');
    return fail(503, 'The API is not ready, try again');
  }
  const { id } = await s.json();
  const done = (status) => rpc('xmm_api_finish', { p_id: id, p_key: key, p_status: status, p_ms: Date.now() - started, p_tokens: Math.ceil(prompt.length / 4) }).catch(() => {});

  let out;
  try {
    const raw = await pollinations(prompt, w, h, seed).catch(() => backup(prompt));
    out = await tag(raw);
  } catch {
    await done(502);
    return fail(502, 'The image servers are busy, try again in a moment');
  }
  await done(200);
  if (body.response_format === 'image') return new Response(out, { headers: { ...CORS, 'Content-Type': 'image/jpeg', 'Cache-Control': 'no-store' } });
  return json(200, { created: Math.floor(Date.now() / 1000), data: [{ b64_json: out.toString('base64'), mime_type: 'image/jpeg', revised_prompt: prompt }] });
}
