// Megrendelés végrehajtása a műhelyen keresztül. Futtatja: .github/workflows/okomov-rendeles.yml
// Megrendelés: okomov/rendeles/<név>.json = { mappa, tetelek: [{ nev, op: 'image'|'start'|'edit'|'sajat', model, prompt, refs, kep, video, src, sec, ar, max }] }
// edit: video = "okomov/klipek/x.mp4" (már fent a main ágon), src = a hossza másodpercben. A bemenet és a kimenet másodpercei is fizetnek.
// refs / kep: a repó egy képe ("okomov/klipek/x.jpg") vagy "@nev" = egy korábbi tétel eredménye ugyanebből a megrendelésből.
// max: István által jóváhagyott ár dollárban. E fölött a szerver nem indítja el. Kétszer ugyanaz a tétel nem fut le.
import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync } from 'node:fs';
const U = process.env.OKOMOV_URL, KOD = process.env.OKOMOV_KOD, D = 'okomov/rendeles/', K = D + 'kesz/', KI = 'okomov/klipek/';
if (!KOD) throw new Error('Hiányzik a belépőkód (OKOMOV_KOD).');
const var_ = ms => new Promise(r => setTimeout(r, ms));
async function api(p, o = {}, proba = 1) {
  for (let i = 1; ; i++) {
    try {
      const r = await fetch(U + '/api/' + p, { ...o, headers: { ...(o.headers || {}), 'x-kod': KOD } });
      if (p.startsWith('media')) { if (!r.ok) throw new Error('letöltés ' + r.status); return Buffer.from(await r.arrayBuffer()); }
      const j = await r.json(); if (!j.ok) throw Object.assign(new Error(j.msg), { vegleges: r.status < 500 }); return j;
    } catch (e) { if (e.vegleges || i >= proba) throw e; await var_(4000 * i); }
  }
}
const post = (p, b, n) => api(p, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) }, n);
const feltolt = async f => (await api('upload', { method: 'POST', headers: { 'content-type': /\.png$/i.test(f) ? 'image/png' : 'image/jpeg' }, body: readFileSync(f) }, 3)).url;
mkdirSync(K, { recursive: true });
let hiba = 0;
for (const f of readdirSync(D).filter(f => f.endsWith('.json') && !existsSync(K + f)).sort()) {
  const R = JSON.parse(readFileSync(D + f, 'utf8')), nev = f.slice(0, -5), E = {};
  await Promise.all(R.tetelek.map(async (t, i) => {
    const e = E[t.nev] = { nev: t.nev, op: t.op, model: t.model, status: 'var' };
    let kesz; e.p = new Promise(r => kesz = r);
    Object.defineProperty(e, 'p', { enumerable: false });
    try {
      if (!/^[a-z0-9-]{1,60}$/.test(t.nev)) throw new Error('Rossz tételnév.');
      const forras = async x => { if (!x.startsWith('@')) return { url: await feltolt(x) }; await 0; const m = E[x.slice(1)]; if (!m) throw new Error('Nincs ilyen tétel: ' + x); await m.p; if (m.status !== 'ok') throw new Error('Nem készült el, amire épül: ' + x); return m; };
      if (t.op === 'sajat') { const j = (await post('own', { url: await feltolt(t.kep), mappa: R.mappa })).job; Object.assign(e, { id: j.id, url: j.url, cost: 0, status: 'ok' }); return; }
      if (!(t.max >= 0)) throw new Error('Nincs jóváhagyott ár (max).');
      const o = { op: t.op, model: t.model, prompt: t.prompt, ar: t.ar || '9:16', sec: t.sec, mappa: R.mappa, max: t.max, kulcs: nev + '/' + t.nev, refs: [] };
      for (const x of t.refs || []) o.refs.push((await forras(x)).url);
      if (t.op === 'start') { let k = await forras(t.kep); if (!k.id) k = (await post('own', { url: k.url, mappa: R.mappa })).job; o.image = k.url; o.parent = k.id; }
      if (t.op === 'edit') { const v = /^okomov\/klipek\/([a-z0-9-]+\.mp4)$/.exec(t.video || ''); if (!v || !existsSync(t.video) || !(t.src > 0)) throw new Error('Hiányzik a forrásvideó vagy a hossza.'); o.video = '/api/klip/' + v[1]; o.src = t.src; }
      const s = await post('submit', o, 3); Object.assign(e, { id: s.id, cost: s.cost, dropped: s.dropped, volt: s.volt });
      const veg = Date.now() + 25 * 6e4; let j;
      do { await var_(process.env.GYORS ? 200 : 6000); j = (await api('job/' + s.id, {}, 5)).job; } while (['run', 'send'].includes(j.status) && Date.now() < veg);
      Object.assign(e, { cost: j.cost, url: j.url, status: j.status, err: j.err });
      if (j.status === 'ok') { const b = await api('media?id=' + s.id, {}, 5), k = b.toString('latin1', 0, 12); e.file = KI + nev + '-' + t.nev + (t.op !== 'image' ? '.mp4' : k.startsWith('RIFF') ? '.webp' : k.startsWith('\xff\xd8') ? '.jpg' : '.png'); writeFileSync(e.file, b); }
    } catch (x) { e.status = 'err'; e.err = (e.err ? e.err + ' | ' : '') + x.message; } finally { kesz(); }
  }));
  const L = R.tetelek.map(t => E[t.nev]), ossz = L.reduce((a, e) => a + (e.cost || 0), 0);
  writeFileSync(K + f, JSON.stringify({ osszesen: Math.round(ossz * 1000) / 1000, tetelek: L }, null, 1));
  for (const e of L) { console.log(nev, e.nev, e.status, e.cost ?? '', e.file || '', e.err || ''); if (e.status !== 'ok') hiba++; }
}
if (hiba) console.log(hiba + ' tétel nem készült el.');
