// Okoling szerver (Cloudflare Worker + D1)
// /ai     – AI-továbbítás: az app ide küldi a kérést, a szerver számolja a limitet és ő hívja az AI-t a saját (titkos) kulcsával
// /ai/status – a mai felhasználás és a limitek egy eszközre
// /health – életjel
// Az API-kulcs a Cloudflare titkos változójában van (ANTHROPIC_API_KEY), a repóba és az appba sosem kerül.

const MODEL = 'claude-haiku-5-5';
const PRICE_IN = 0.10 / 1e6, PRICE_OUT = 0.50 / 1e6;       // Haiku 5.5, dollár / token
const MAX_PROMPT = 16000, MAX_TOKENS = 2400;               // egy kérés felső határa
// alapértékek – a cfg táblában felülírhatók (később az admin menüből)
const DEFAULTS = {
  free_calls: 60,       // AI-hívás / nap / eszköz ingyenes felhasználónak
  prem_calls: 200,      // ugyanez prémiumnak
  ip_calls: 400,        // AI-hívás / nap / IP-cím (ha valaki új eszközazonosítókkal próbálkozna)
  day_cost_usd: 3,      // vészfék: ennyi dollár / nap fölött a szerver mindenkinek megáll
  balance_usd: 0,       // induló egyenleg (admin állítja), és ...
  balance_since: ''     // ... ettől a naptól számolja a költést
};

const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS', 'Access-Control-Allow-Headers': 'content-type' };
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, 'Content-Type': 'application/json' } });
const day = () => new Date().toISOString().slice(0, 10);
const devOk = d => typeof d === 'string' && /^[A-Za-z0-9_-]{8,64}$/.test(d);

async function hash(s) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('okoling:' + s));
  return [...new Uint8Array(b)].slice(0, 12).map(x => x.toString(16).padStart(2, '0')).join('');
}
async function cfg(env) {
  const out = { ...DEFAULTS };
  try { const r = await env.DB.prepare('SELECT k, v FROM cfg').all(); for (const x of r.results) out[x.k] = isNaN(+x.v) || x.v === '' ? x.v : +x.v; } catch (e) {}
  return out;
}
async function usedDev(env, d, dev) { const r = await env.DB.prepare('SELECT n, cost FROM usage WHERE day=? AND dev=?').bind(d, dev).first(); return r || { n: 0, cost: 0 }; }

async function ai(req, env) {
  let b; try { b = await req.json(); } catch (e) { return json({ ok: false, code: 'bad' }, 400); }
  const dev = b.d, prompt = String(b.p || ''), prem = !!b.prem;
  const maxT = Math.max(100, Math.min(MAX_TOKENS, +b.m || 1500));
  if (!devOk(dev) || !prompt || prompt.length > MAX_PROMPT) return json({ ok: false, code: 'bad' }, 400);
  if (!env.ANTHROPIC_API_KEY) return json({ ok: false, code: 'srv_nokey' }, 503);

  const d = day(), c = await cfg(env);
  const ip = await hash(req.headers.get('CF-Connecting-IP') || 'x');
  const [u, ipu, g] = await Promise.all([
    usedDev(env, d, dev),
    env.DB.prepare('SELECT n FROM ipuse WHERE day=? AND ip=?').bind(d, ip).first(),
    env.DB.prepare('SELECT n, cost FROM daily WHERE day=?').bind(d).first()
  ]);
  const lim = prem ? c.prem_calls : c.free_calls;
  if ((g && g.cost >= c.day_cost_usd)) return json({ ok: false, code: 'srv_brake' }, 429);
  if (u.n >= lim) return json({ ok: false, code: 'limit', used: u.n, max: lim }, 429);
  if (ipu && ipu.n >= c.ip_calls) return json({ ok: false, code: 'limit' }, 429);

  // a hívást előre lefoglaljuk (így párhuzamos kérések sem szaladnak túl)
  await env.DB.batch([
    env.DB.prepare('INSERT INTO usage(day,dev,n) VALUES(?,?,1) ON CONFLICT(day,dev) DO UPDATE SET n=n+1').bind(d, dev),
    env.DB.prepare('INSERT INTO ipuse(day,ip,n) VALUES(?,?,1) ON CONFLICT(day,ip) DO UPDATE SET n=n+1').bind(d, ip),
    env.DB.prepare('INSERT INTO daily(day,n) VALUES(?,1) ON CONFLICT(day) DO UPDATE SET n=n+1').bind(d)
  ]);

  let r;
  try {
    r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model: MODEL, max_tokens: maxT, thinking: { type: 'disabled' }, messages: [{ role: 'user', content: prompt }] })
    });
  } catch (e) { return json({ ok: false, code: 'upstream' }, 502); }
  const txt = await r.text();
  if (r.status === 401 || r.status === 403) return json({ ok: false, code: 'srv_auth' }, 502);
  if (r.status === 429) return json({ ok: false, code: 'rate_limited' }, 429);
  if (r.status >= 400) return json({ ok: false, code: /credit/i.test(txt) ? 'srv_credit' : 'http' + r.status }, 502);
  let j; try { j = JSON.parse(txt); } catch (e) { return json({ ok: false, code: 'error' }, 502); }
  const cost = j.usage ? (j.usage.input_tokens || 0) * PRICE_IN + (j.usage.output_tokens || 0) * PRICE_OUT : 0;
  if (cost) await env.DB.batch([
    env.DB.prepare('UPDATE usage SET cost=cost+? WHERE day=? AND dev=?').bind(cost, d, dev),
    env.DB.prepare('UPDATE daily SET cost=cost+? WHERE day=?').bind(cost, d)
  ]);
  let out = (j.content || []).filter(x => x.type === 'text').map(x => x.text).join('').trim();
  if (j.stop_reason === 'max_tokens') out += ' …';
  return json({ ok: true, text: out, used: u.n + 1, max: lim });
}

async function status(url, env) {
  const dev = url.searchParams.get('d'), prem = url.searchParams.get('prem') === '1';
  if (!devOk(dev)) return json({ ok: false, code: 'bad' }, 400);
  const c = await cfg(env), u = await usedDev(env, day(), dev);
  return json({ ok: true, used: u.n, max: prem ? c.prem_calls : c.free_calls, ready: !!env.ANTHROPIC_API_KEY });
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
    try {
      if (url.pathname === '/health') return json({ ok: true, v: 2, ai: !!env.ANTHROPIC_API_KEY });
      if (url.pathname === '/ai' && req.method === 'POST') return await ai(req, env);
      if (url.pathname === '/ai/status') return await status(url, env);
      return json({ ok: true, name: 'okoling-api' });
    } catch (e) { return json({ ok: false, code: 'error' }, 500); }
  }
};
