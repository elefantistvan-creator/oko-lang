// Okomov próbaműhely – a fal.ai kulcs csak itt él, az oldal soha nem látja.
import { IMG, VID } from './models.js';
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const day = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Budapest' });
const bad = (msg, s = 400) => json({ ok: false, msg }, s);
const mnev = x => String(x || '').replace(/\s+/g, ' ').trim().slice(0, 40);
const mappaba = (env, id, nev) => nev ? env.DB.prepare('INSERT OR REPLACE INTO mappak(job,nev) VALUES(?,?)').bind(id, nev).run() : null;
const uid = () => crypto.randomUUID().replace(/-/g, '');
const cap = env => Math.max(0, +env.NAPI_KERET_USD || 0);
const spent = async env => (await env.DB.prepare('SELECT COALESCE(SUM(cost),0) AS s FROM jobs WHERE day=?').bind(day()).first()).s;

async function auth(req, env) {
  if (!env.OKOMOV_KOD || env.OKOMOV_KOD.length < 8) return bad('A szerveren még nincs beállítva a belépőkód (legalább 8 karakter).', 503);
  const ip = req.headers.get('cf-connecting-ip') || '?', d = day();
  const m = await env.DB.prepare('SELECT n FROM miss WHERE day=? AND ip=?').bind(d, ip).first();
  if (m && m.n >= 20) return bad('Túl sok rossz kód mára.', 429);
  const enc = new TextEncoder(), h = async s => new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(s)));
  const [a, b] = [await h(req.headers.get('x-kod') || ''), await h(env.OKOMOV_KOD)];
  let x = 0; for (let i = 0; i < 32; i++) x |= a[i] ^ b[i];
  if (!x) return null;
  await env.DB.prepare('INSERT INTO miss(day,ip,n) VALUES(?,?,1) ON CONFLICT(day,ip) DO UPDATE SET n=n+1').bind(d, ip).run();
  return bad('Rossz belépőkód.', 401);
}

// A modell saját leírása mondja meg, milyen mezőket fogad. Amit nem ismer, kihagyjuk, és ezt meg is mondjuk.
async function fit(ep, input) {
  try {
    const r = await fetch('https://fal.ai/api/openapi/queue/openapi.json?endpoint_id=' + encodeURIComponent(ep), { cf: { cacheTtl: 3600 } });
    if (!r.ok) return { input, dropped: [] };
    const doc = await r.json(), sch = (doc.components || {}).schemas || {};
    const post = Object.values(doc.paths || {}).map(p => p.post).find(p => p && p.requestBody);
    const ref = post && post.requestBody.content['application/json'].schema.$ref;
    const props = ref && (sch[ref.split('/').pop()] || {}).properties;
    if (!props) return { input, dropped: [] };
    const out = {}, dropped = [];
    for (let [k, v] of Object.entries(input)) {
      if (k === 'image_urls' && !props[k] && props.reference_image_urls) k = 'reference_image_urls';   // a Muse-videó így hívja a mintaképeket
      if (!props[k]) { dropped.push(k); continue; }
      // van, ahol a hossz szövegként megy ("5"), van, ahol számként
      const p = props[k], types = [p.type, ...(p.anyOf || []).map(a => a.type)];
      out[k] = typeof v === 'number' && !types.includes('integer') && !types.includes('number') && types.includes('string') ? String(v) : v;
    }
    return { input: out, dropped };
  } catch { return { input, dropped: [] }; }
}
const errText = j => { const d = j && (j.detail || j.error || j.message); return (Array.isArray(d) ? d.map(x => x.msg || JSON.stringify(x)).join('; ') : typeof d === 'string' ? d : JSON.stringify(j || '')).slice(0, 400); };
// a repó egy klipje videóból videóhoz: a tárhelyünk nyilvános, a fal.ai ezen a címen éri el, helyes fájltípussal
const KLIP = /^\/api\/klip\/[a-z0-9-]{1,80}\.mp4$/;
const okUrl = u => { try { const x = new URL(u); return x.protocol === 'https:' && (x.hostname === 'fal.media' || x.hostname.endsWith('.fal.media')); } catch { return false; } };

async function submit(req, env, origin) {
  if (!env.FAL_KEY) return bad('A szerveren még nincs beállítva a fal.ai kulcs.', 503);
  const b = await req.json().catch(() => ({}));
  const prompt = String(b.prompt || '').trim().slice(0, 4000);
  if (!prompt) return bad('Írd le, mit szeretnél.');
  const own = u => typeof u === 'string' && (u.startsWith('/oko/') || u.startsWith('/api/file/') || KLIP.test(u)) ? origin + u : okUrl(u) ? u : null;
  let refs = (Array.isArray(b.refs) ? b.refs : []).map(own).filter(Boolean).slice(0, 6);
  const ar = b.ar === '9:16' ? '9:16' : '16:9';
  let ep, input, cost, sec = 0;
  if (b.op === 'image') {
    const m = Object.hasOwn(IMG, b.model) && IMG[b.model]; if (!m) return bad('Ismeretlen modell.');
    refs = refs.slice(0, m.maxRefs || 6);
    ep = refs.length ? m.ep : m.szoveg; input = m.input(prompt, refs, ar); if (!refs.length) delete input.image_urls;
    cost = m.cost(refs.length);
  } else {
    const m = Object.hasOwn(VID, b.model) && VID[b.model], o = m && ['start', 'next', 'edit'].includes(b.op) && m[b.op]; if (!o) return bad('Ismeretlen modell vagy művelet.');
    sec = Math.min(m.max, Math.max(m.min, Math.round(+b.sec || 5)));
    const src = +b.src || 0, image = own(b.image), video = own(b.video);
    if ((b.op === 'start' || o.frame) && !image) return bad('Hiányzik a kezdőkép.');
    if (b.op !== 'start' && !o.frame && !video) return bad('Hiányzik az előző videó.');
    if (b.op !== 'start' && !o.frame && !(src > 0 && src <= 30.5)) return bad('A forrásvideó legfeljebb 30 másodperces lehet.');
    ep = o.ep; input = o.input({ prompt, image, video, refs, sec, src, ar }); cost = o.cost(sec, src);
    if (b.op === 'edit') sec = src;
  }
  cost = Math.round(cost * 1000) / 1000;
  // megrendelésnél (kulcs) az azonosító a kulcsból jön: ugyanaz a megrendelés másodszor nem indul el és nem kerül pénzbe
  let id = uid();
  if (b.kulcs) {
    id = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('rendeles:' + b.kulcs)))].slice(0, 16).map(x => x.toString(16).padStart(2, '0')).join('');
    if (await env.DB.prepare('SELECT 1 FROM jobs WHERE id=?').bind(id).first()) return json({ ok: true, id, cost: 0, dropped: [], volt: true });
  }
  if (b.max !== undefined && !(cost <= +b.max + 1e-9)) return bad(`Az ár ${cost} $ lenne, a jóváhagyott ${b.max} $. Nem indítottam el.`, 402);
  const f = await fit(ep, input);
  // előbb lefoglaljuk a pénzt, utána küldünk: párhuzamos kattintás sem lépheti túl a keretet
  const ins = await env.DB.prepare("INSERT INTO jobs(id,t,day,op,model,parent,prompt,sec,cost,status,meta) SELECT ?,?,?,?,?,?,?,?,?,'send',? WHERE (SELECT COALESCE(SUM(cost),0) FROM jobs WHERE day=?)+?<=?")
    .bind(id, Date.now(), day(), b.op, b.model, b.parent || null, prompt, sec, cost, JSON.stringify({ ep, input: f.input, dropped: f.dropped }), day(), cost, cap(env)).run();
  if (!ins.meta.changes) return bad(`Ez ${cost.toFixed(2)} dollár lenne, de a mai ${cap(env)} dolláros keretbe már nem fér bele. Nem indítottam el.`, 402);
  await mappaba(env, id, mnev(b.mappa));
  let r, j;
  try {
    r = await fetch('https://queue.fal.run/' + ep, { method: 'POST', headers: { authorization: 'Key ' + env.FAL_KEY, 'content-type': 'application/json' }, body: JSON.stringify(f.input) });
    j = await r.json().catch(() => null);
  } catch (e) {
    // nem tudjuk, átment-e: a foglalás marad, nehogy észrevétlenül többet költsünk
    await env.DB.prepare("UPDATE jobs SET status='err', err=? WHERE id=?").bind('Megszakadt a kapcsolat küldés közben. Lehet, hogy a fal.ai mégis elkészítette, ezért beleszámoltam a keretbe.', id).run();
    return json({ ok: true, id, cost, dropped: f.dropped });
  }
  if (!r.ok || !j || !j.status_url) {
    await env.DB.prepare("UPDATE jobs SET status='err', cost=0, err=? WHERE id=?").bind(`fal.ai ${r.status}: ${errText(j)}`, id).run();
  } else await env.DB.prepare("UPDATE jobs SET status='run', su=?, ru=? WHERE id=?").bind(j.status_url, j.response_url, id).run();
  return json({ ok: true, id, cost, dropped: f.dropped });
}

async function poll(id, env) {
  let j = await env.DB.prepare('SELECT * FROM jobs WHERE id=?').bind(id).first();
  if (!j) return bad('Nincs ilyen munka.', 404);
  if (j.status === 'run') {
    const H = { headers: { authorization: 'Key ' + env.FAL_KEY } };
    const s = await fetch(j.su, H).then(r => r.ok ? r.json() : null).catch(() => null);
    if (s && s.status === 'COMPLETED') {
      const r = await fetch(j.ru, H).catch(() => null), o = r && await r.json().catch(() => null);
      if (r && r.status < 500 || r && s.error) {
        const url = r.ok && o && ((o.video && o.video.url) || (o.videos && o.videos[0] && o.videos[0].url) || (o.images && o.images[0] && o.images[0].url) || (o.image && o.image.url));
        if (url) await env.DB.prepare("UPDATE jobs SET status='ok', url=? WHERE id=?").bind(url, id).run();
        else await env.DB.prepare("UPDATE jobs SET status='err', cost=0, err=? WHERE id=?").bind('Nem készült el: ' + errText(o), id).run();
        j = await env.DB.prepare('SELECT * FROM jobs WHERE id=?').bind(id).first();
      }
    }
  }
  return json({ ok: true, job: view(j) });
}
const view = j => ({ id: j.id, t: j.t, op: j.op, model: j.model, parent: j.parent, prompt: j.prompt, sec: j.sec, cost: j.cost, status: j.status, mappa: j.mappa || '', url: j.url, err: j.err, dropped: (JSON.parse(j.meta || '{}').dropped) || [] });

export default {
  async fetch(req, env) {
    const u = new URL(req.url), p = u.pathname;
    try {
      // a feltöltött képet a fal.ai is innen olvassa; a neve 128 bites véletlen, nem kitalálható
      if (req.method === 'GET' && p.startsWith('/api/file/')) {
        const f = await env.DB.prepare('SELECT type, data FROM files WHERE id=?').bind(p.slice(10)).first();
        return f ? new Response(new Uint8Array(f.data), { headers: { 'content-type': f.type, 'cache-control': 'private, max-age=86400', 'x-content-type-options': 'nosniff' } }) : new Response('', { status: 404 });
      }
      if (req.method === 'GET' && KLIP.test(p)) {
        const r = await fetch('https://raw.githubusercontent.com/elefantistvan-creator/oko-lang/main/okomov/klipek/' + p.slice(10));
        return r.ok ? new Response(r.body, { headers: { 'content-type': 'video/mp4', ...(r.headers.get('content-length') && !r.headers.get('content-encoding') ? { 'content-length': r.headers.get('content-length') } : {}), 'cache-control': 'public, max-age=300' } }) : new Response('', { status: 404 });
      }
      if (!p.startsWith('/api/')) return env.ASSETS.fetch(req);
      const no = await auth(req, env); if (no) return no;
      if (p === '/api/state') {
        const r = await env.DB.prepare('SELECT jobs.*, mappak.nev AS mappa FROM jobs LEFT JOIN mappak ON mappak.job=jobs.id ORDER BY t DESC LIMIT 1000').all();
        const P = o => Object.fromEntries(Object.entries(o).map(([k, m]) => [k, { name: m.name, min: m.min, max: m.max, frame: !!(m.next && m.next.frame) }]));
        return json({ ok: true, jobs: r.results.map(view), spent: await spent(env), cap: cap(env), ready: !!env.FAL_KEY, img: P(IMG), vid: P(VID) });
      }
      // a megnyitott munka minden darabja átkerül a megadott nevű mappába (törlés nincs)
      if (p === '/api/mappa' && req.method === 'POST') {
        const b = await req.json().catch(() => ({})), honnan = mnev(b.honnan), hova = mnev(b.hova);
        if (!hova) return bad('Adj nevet a mappának.');
        if (honnan) await env.DB.prepare('UPDATE mappak SET nev=? WHERE nev=?').bind(hova, honnan).run();
        else await env.DB.prepare('INSERT INTO mappak(job,nev) SELECT id,? FROM jobs WHERE id NOT IN (SELECT job FROM mappak)').bind(hova).run();
        return json({ ok: true, nev: hova });
      }
      if (p === '/api/price') {
        const q = u.searchParams, sec = +q.get('sec') || 5, src = +q.get('src') || 0, out = {};
        for (const [k, m] of Object.entries(VID)) { const o = m[q.get('op')]; if (o && typeof o === 'object') out[k] = o.cost(Math.min(m.max, Math.max(m.min, sec)), src); }
        for (const [k, m] of Object.entries(IMG)) if (q.get('op') === 'image') out[k] = m.cost(+q.get('n') || 0);
        return json({ ok: true, price: out });
      }
      if (p === '/api/submit' && req.method === 'POST') return await submit(req, env, u.origin);
      if (p.startsWith('/api/job/')) return await poll(p.slice(9), env);
      if (p === '/api/upload' && req.method === 'POST') {
        const type = req.headers.get('content-type') || '', data = await req.arrayBuffer();
        if (!['image/jpeg', 'image/png'].includes(type)) return bad('Csak kép tölthető fel.');
        if (data.byteLength > 1.8e6) return bad('Túl nagy a kép.', 413);
        const id = uid(); await env.DB.prepare('INSERT INTO files(id,t,type,data) VALUES(?,?,?,?)').bind(id, Date.now(), type, data).run();
        return json({ ok: true, url: '/api/file/' + id });
      }
      if (p === '/api/own' && req.method === 'POST') {   // saját kész kép: ingyenes „munka”, hogy videó indulhasson belőle
        const b = await req.json().catch(() => ({})), url = String(b.url || ''), id = uid(), mp = mnev(b.mappa);
        if (!/^\/api\/file\/[0-9a-f]{32}$/.test(url) || !await env.DB.prepare('SELECT 1 FROM files WHERE id=?').bind(url.slice(10)).first()) return bad('Nincs ilyen feltöltött kép.');
        await env.DB.prepare("INSERT INTO jobs(id,t,day,op,model,prompt,sec,cost,status,url,meta) VALUES(?,?,?,'image','sajat','',0,0,'ok',?,'{}')").bind(id, Date.now(), day(), url).run();
        await mappaba(env, id, mp);
        return json({ ok: true, job: { ...view(await env.DB.prepare('SELECT * FROM jobs WHERE id=?').bind(id).first()), mappa: mp } });
      }
      if (p === '/api/media') {   // a kész videót saját címről adjuk, hogy az utolsó kockát ki lehessen venni belőle
        const j = await env.DB.prepare('SELECT url FROM jobs WHERE id=?').bind(u.searchParams.get('id') || '').first();
        if (!j || !j.url || !okUrl(j.url)) return new Response('', { status: 404 });
        const r = await fetch(j.url); return new Response(r.body, { status: r.status, headers: { 'content-type': r.headers.get('content-type') || 'application/octet-stream' } });
      }
      return bad('Nincs ilyen.', 404);
    } catch (e) { return bad('Szerverhiba: ' + (e && e.message), 500); }
  }
};
