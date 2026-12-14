// Satzbau – alkalmazkodó réteg
// 1) ÉRZÉKELÉS: minden válasznál rögzít: idő (ms), kérdéstípus, magabiztosság, helyes-e, témacímkék
// 2) EMLÉKEZET: S.log – az összes válasz (max 4000), ebből számol mindent
// 3) VÁLASZ: score() – mi jöjjön előbb. A „biztos, de rossz” (tévhit) mindig elöl.
'use strict';
window.AD = (function(){
  let S = null;
  const LOGMAX = 4000;
  let idx = null, tagCache = null, baseCache = {};
  const dirty = () => { idx = null; tagCache = null; baseCache = {}; };

  function init(state){ S = state; if(!S.log) S.log = []; if(!S.flags) S.flags = []; dirty(); }

  // ---------- 1) érzékelés ----------
  // e = { k: elem kulcs, ty: 'sent'|'place'|'word'|'look', ok: true|false|null(nem tudom), su: true|false|null, ms, n: szavak száma, g: [címkék] }
  function record(e){
    e.t = Date.now();
    S.log.push(e);
    if(S.log.length > LOGMAX) S.log.splice(0, S.log.length - LOGMAX);
    dirty();
    return e;
  }

  // ---------- 2) emlékezet ----------
  function index(){
    if(idx) return idx;
    idx = new Map();
    S.log.forEach(e=>{ if(!idx.has(e.k)) idx.set(e.k, []); idx.get(e.k).push(e); });
    return idx;
  }
  const hist = k => index().get(k) || [];
  const last = k => { const h = hist(k); return h[h.length-1] || null; };

  // saját tempó: helyes válaszok mediánja (ms / szó), típusonként
  function baseline(ty){
    if(ty in baseCache) return baseCache[ty];
    const a = S.log.filter(e=>(e.ty===ty || (ty==='sent' && e.ty==='place')) && e.ok && e.ms && e.n).slice(-60).map(e=>e.ms/e.n).sort((x,y)=>x-y);
    return baseCache[ty] = a.length >= 8 ? a[a.length>>1] : null;
  }
  function isSlow(e){
    if(!e || !e.ok || !e.ms || !e.n) return false;
    const b = baseline(e.ty==='place' ? 'sent' : e.ty);
    return b ? e.ms/e.n > b*1.6 : false;
  }

  // négy mező + „nem tudom”
  // SR = biztos+jó · UR = nem biztos+jó · UW = nem biztos+rossz · SW = biztos+rossz (tévhit) · DK = nem tudom
  function cls(e){
    if(!e) return 'NEW';
    if(e.ok === null) return 'DK';
    if(e.ok) return e.su ? (isSlow(e) ? 'SRs' : 'SR') : 'UR';
    return e.su ? 'SW' : 'UW';
  }

  // címke-gyengeség: a címkét tartalmazó utolsó 30 válaszból hány nem volt „biztos+jó”
  function tagStats(){
    if(tagCache) return tagCache;
    const m = {};
    for(let i=S.log.length-1; i>=0; i--){
      const e = S.log[i]; if(e.ty==='look') continue;
      (e.g||[]).forEach(t=>{
        const o = m[t] || (m[t] = { n:0, bad:0 });
        if(o.n < 30){ o.n++; const c = cls(e); if(c!=='SR' && c!=='SRs') o.bad++; }
      });
    }
    return tagCache = m;
  }
  function tagWeak(t){ const o = tagStats()[t]; return o && o.n>=3 ? o.bad/o.n*100 : 0; }
  function weakTags(min=3){
    const m = tagStats();
    return Object.keys(m).filter(t=>m[t].n>=min && !t.startsWith('ige:') && t!=='szó')
      .map(t=>({ t, n:m[t].n, w: Math.round(m[t].bad/m[t].n*100) }))
      .filter(x=>x.w>0).sort((a,b)=>b.w-a.w);
  }

  // ---------- 3) válasz ----------
  const BASE = { SW:100, DK:80, UW:70, UR:40, SRs:25, SR:0, NEW:50 };
  function score(k, tags){
    const e = last(k), c = cls(e);
    let s = BASE[c];
    if(c === 'SR'){
      // ami rég jött, lassan visszakúszik; ha többször egymás után biztos+jó volt, lassabban
      const h = hist(k); let streak = 0;
      for(let i=h.length-1; i>=0 && cls(h[i])==='SR'; i--) streak++;
      s += Math.min(30, (Date.now()-e.t)/864e5 * 6 / Math.max(1, streak));
    }
    if(tags && tags.length) s += tags.reduce((a,t)=>a+tagWeak(t),0)/tags.length * 0.25;
    return s;
  }

  // ---------- címkék (kérdéstípus / nyelvtani téma) ----------
  const PART_RE = /^(rauf|runter|rein|raus|weg|ein|aus|auf)?ge[a-zäöüß]+(t|en)$/;
  const NOT_PART = new Set(['gemüse','geschäft','gestern']);
  function tagsSent(de, l){
    const w = de.replace(/[.,!?]/g,'').split(' ').map(x=>x.toLowerCase());
    const g = ['ige: ' + l.verb];
    const haben = w.some(x=>['habe','hast','hat','haben'].includes(x));
    const sein = w.some(x=>['bin','bist','ist','sind'].includes(x));
    const part = w.some(x=>PART_RE.test(x) && !NOT_PART.has(x));
    if(w.includes('morgen')) g.push('jövő (Morgen …)');
    else if(part && haben) g.push('múlt: haben + ge-');
    else if(part && sein) g.push('múlt: sein + ge-');
    else g.push('jelen idő');
    if(de.trim().endsWith('?')) g.push('kérdő mondat');
    const first = w[0];
    if(!['ich','du','wir','er','sie','der','die','das'].includes(first)) g.push('fordított szórend');
    if(w.includes('ich')) g.push('személy: ich'); else if(w.includes('du')) g.push('személy: du');
    else if(w.includes('wir')) g.push('személy: wir'); else g.push('személy: er/sie');
    ['rauf','runter','rein','raus','weg'].forEach(d=>{ if(w.some(x=>x===d || (x.startsWith(d) && x.length>d.length+3))) g.push('irány: ' + d); });
    if(['ein','aus','auf','weg','rauf','runter','rein','raus'].includes(w[w.length-1])) g.push('igekötő a mondat végén');
    for(let i=0;i<w.length;i++){
      const a = w[i], b = w[i+1];
      if(a==='ins' || ((a==='in'||a==='auf'||a==='neben') && ['den','die','das'].includes(b))) g.push('hová? (in/auf + den/die/das)');
      if(a==='im' || ((a==='in'||a==='auf') && ['dem','der'].includes(b))) g.push('hol? (im / in der / auf dem)');
      if(a==='aus' || a==='von') if(['dem','der','den'].includes(b)) g.push('honnan? (aus/von)');
      if(a==='zum' || a==='zur' || a==='nach') g.push('hová? (zu / nach)');
      if(a==='mit' && ['dem','der'].includes(b)) g.push('mivel? (mit dem)');
    }
    return [...new Set(g)];
  }
  function tagsWord(k, isPart){ return isPart ? ['szó','múlt idejű igenév'] : ['szó']; }

  // ---------- összesítők ----------
  function grid(sinceMs){
    const o = { SR:0, UR:0, UW:0, SW:0, DK:0, slow:0, n:0 };
    S.log.forEach(e=>{
      if(e.ty==='look' || (sinceMs && e.t < sinceMs)) return;
      let c = cls(e); if(c==='SRs'){ o.slow++; c='SR'; }
      o[c]++; o.n++;
    });
    return o;
  }
  // kulcsok, ahol a legutóbbi válasz tévhit volt
  function pendingSW(prefix){
    const out = [];
    index().forEach((h,k)=>{ if(prefix && !k.startsWith(prefix)) return; const e = [...h].reverse().find(x=>x.ty!=='look'); if(e && cls(e)==='SW') out.push(k); });
    return out;
  }
  function todayCount(){ const d = new Date(); d.setHours(0,0,0,0); return S.log.filter(e=>e.t>=d.getTime() && e.ty!=='look').length; }
  function tempo(ty, fromMs, toMs){
    const a = S.log.filter(e=>e.ty===ty && e.ok && e.ms && e.n && e.t>=fromMs && e.t<toMs).map(e=>e.ms/e.n).sort((x,y)=>x-y);
    return a.length>=3 ? a[a.length>>1] : null;
  }

  function flag(k, text){ if(!S.flags.some(f=>f.k===k)){ S.flags.push({ k, text, t:Date.now() }); if(typeof fbAdd === 'function') fbAdd({ kind:'flag', cat:'nyelv', text, ctx:k }); } }

  return { init, record, hist, last, cls, score, tagsSent, tagsWord, tagWeak, weakTags, grid, pendingSW, todayCount, tempo, flag, isSlow };
})();
