// Okoling szerver (Cloudflare Worker + D1)
// /ai     – AI-továbbítás: az app ide küldi a kérést, a szerver számolja a limitet és ő hívja az AI-t a saját (titkos) kulcsával
// /ai/status – a mai felhasználás és a limitek egy eszközre
// /sync/new, /sync/put, /sync/get – mentőkód: a haladás mentése és visszatöltése (több eszköz között is)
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

// ---------- mentőkód ----------
const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';           // összetéveszthető jelek (0/O, 1/I/L) nélkül
const MAX_SYNC = 900000;                                 // egy mentés legfeljebb ~0,9 MB
const MISS_PER_DAY = 30;                                 // ennyi rossz kód / nap / IP, utána a betöltés aznapra áll
const normCode = c => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
const codeOk = c => c.length === 10 && [...c].every(x => ABC.includes(x));
function newCode() { const a = new Uint8Array(10); crypto.getRandomValues(a); return [...a].map(x => ABC[x % ABC.length]).join(''); }

async function syncNew(req, env) {
  let b; try { b = await req.json(); } catch (e) { return json({ ok: false, code: 'bad' }, 400); }
  if (!devOk(b.d)) return json({ ok: false, code: 'bad' }, 400);
  for (let i = 0; i < 5; i++) {
    const c = newCode();
    const r = await env.DB.prepare('INSERT OR IGNORE INTO sync(code,t,data,created,dev) VALUES(?,0,\'\',?,?)').bind(c, Date.now(), b.d).run();
    if (r.meta && r.meta.changes) return json({ ok: true, c });
  }
  return json({ ok: false, code: 'error' }, 500);
}
async function syncPut(req, env) {
  let b; try { b = await req.json(); } catch (e) { return json({ ok: false, code: 'bad' }, 400); }
  const c = normCode(b.c), t = +b.t || 0, data = typeof b.data === 'string' ? b.data : '';
  if (!codeOk(c) || !t || !data || data.length > MAX_SYNC) return json({ ok: false, code: 'bad' }, 400);
  const d = day(), ip = await hash(req.headers.get('CF-Connecting-IP') || 'x');
  const miss = await env.DB.prepare('SELECT n FROM syncmiss WHERE day=? AND ip=?').bind(d, ip).first();
  if (miss && miss.n >= MISS_PER_DAY) return json({ ok: false, code: 'limit' }, 429);
  const row = await env.DB.prepare('SELECT t FROM sync WHERE code=?').bind(c).first();
  if (!row) {
    await env.DB.prepare('INSERT INTO syncmiss(day,ip,n) VALUES(?,?,1) ON CONFLICT(day,ip) DO UPDATE SET n=n+1').bind(d, ip).run();
    return json({ ok: false, code: 'nocode' }, 404);
  }
  if (row.t > t) return json({ ok: false, code: 'older', t: row.t }, 409);   // a szerveren frissebb van (másik eszközről)
  await env.DB.prepare('UPDATE sync SET t=?, data=? WHERE code=?').bind(t, data, c).run();
  return json({ ok: true, t });
}
async function syncGet(req, url, env) {
  const c = normCode(url.searchParams.get('c')), d = day();
  const ip = await hash(req.headers.get('CF-Connecting-IP') || 'x');
  const miss = await env.DB.prepare('SELECT n FROM syncmiss WHERE day=? AND ip=?').bind(d, ip).first();
  if (miss && miss.n >= MISS_PER_DAY) return json({ ok: false, code: 'limit' }, 429);
  const row = codeOk(c) ? await env.DB.prepare('SELECT t, data FROM sync WHERE code=?').bind(c).first() : null;
  if (!row) {
    await env.DB.prepare('INSERT INTO syncmiss(day,ip,n) VALUES(?,?,1) ON CONFLICT(day,ip) DO UPDATE SET n=n+1').bind(d, ip).run();
    return json({ ok: false, code: 'nocode' }, 404);
  }
  if (url.searchParams.get('only') === 't') return json({ ok: true, t: row.t });   // csak az időbélyeg (olcsó ellenőrzés indításkor)
  return json({ ok: true, t: row.t, data: row.data });
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
    try {
      if (url.pathname === '/health') return json({ ok: true, v: 2, ai: !!env.ANTHROPIC_API_KEY });
      if (url.pathname === '/ai' && req.method === 'POST') return await ai(req, env);
      if (url.pathname === '/ai/status') return await status(url, env);
      if (url.pathname === '/sync/new' && req.method === 'POST') return await syncNew(req, env);
      if (url.pathname === '/sync/put' && req.method === 'POST') return await syncPut(req, env);
      if (url.pathname === '/sync/get') return await syncGet(req, url, env);
      return json({ ok: true, name: 'okoling-api' });
    } catch (e) { return json({ ok: false, code: 'error' }, 500); }
  }
};
