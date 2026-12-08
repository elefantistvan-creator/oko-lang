// Szintfelmérő szimuláció: kitalált tanulók (valódi szint 0–10) végigmennek a 4 szövegen.
// Futtatás: node tools/szintfelmeres-szimulacio.js [map]
'use strict';
const fs = require('fs'), vm = require('vm'), path = require('path');
const D = path.join(__dirname, '..', 'docs');
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(D,'words.js'),'utf8') + ';this.WORDS=WORDS;this.wKey=wKey;this.wordStart=wordStart;', ctx);
const g = fs.readFileSync(path.join(D,'gyakorlo.js'),'utf8');
const grab = name => { const i = g.indexOf('const '+name+' ='); const j = g.slice(i).search(/[\]}];/) + i + 1; return vm.runInNewContext('('+g.slice(g.indexOf('=',i)+1, j)+')'); };
const FM_TEXTS = grab('FM_TEXTS'), FM_NAMES = grab('FM_NAMES'), FM_FAKES = grab('FM_FAKES');
const sz = fs.readFileSync(path.join(D,'szotar.js'),'utf8');
const smallKeys = new Set([...sz.slice(sz.indexOf('const D_SMALL'), sz.indexOf('};', sz.indexOf('const D_SMALL'))).matchAll(/['"]?([A-Za-zäöüßÄÖÜ]+)['"]?\s*:/g)].map(m=>m[1].toLowerCase()));
const { WORDS, wKey, wordStart } = ctx;
const RANK = new Map(); WORDS.forEach((w,i)=>{ const k = wKey(w); if(!RANK.has(k)) RANK.set(k,i); });
const clean = w => w.replace(/[.,!?;:]/g,'');
// szóalak → szótári rang (heurisztika: ragok, ge-, elváló igekötő)
// rendhagyó alakok és a lista furcsaságai: a valós nehézséghez igazítva (a lista sorrendje nem mindig a valós gyakoriság)
const FIX = { lebe:150, weil:200, dass:250, wenn:300, obwohl:600, seit:500, musste:400, konnte:400, 'hätte':700, 'würde':600, wurde:600, verstanden:200, letzten:400, ab:300, 'nächstem':300, lange:200 };
function rank(tok){
  const w = clean(tok).toLowerCase();
  if(w in FIX) return FIX[w];
  if(RANK.has(w)) return RANK.get(w);
  if(smallKeys.has(w)) return 40;
  const cands = new Set();
  const stems = [w];
  for(const e of ['en','et','est','st','te','ten','t','e','n','er','es','em','s']) if(w.endsWith(e) && w.length-e.length >= 3) stems.push(w.slice(0,-e.length));
  for(const s of stems){
    cands.add(s); cands.add(s+'en'); cands.add(s+'n'); cands.add(s+'e');
    const m = s.match(/^(ab|an|auf|aus|ein|mit|nach|vor|zu|weg|zurück|fest|um|be|ver|er)?ge(.+)$/);
    if(m){ cands.add((m[1]||'')+m[2]+'en'); cands.add((m[1]||'')+m[2]); }
    const z = s.match(/^(.+?)zu(.+)$/); if(z) cands.add(z[1]+z[2]+'en');
  }
  let best = null; for(const c of cands) if(RANK.has(c)) best = best===null ? RANK.get(c) : Math.min(best, RANK.get(c));
  return best === null ? 4000 : best;     // ismeretlen a listán: ritka szó
}
const TXT = FM_TEXTS.map(t => { const u = {}; t.split(' ').forEach(x=>{ const c = clean(x); if(!FM_NAMES[c]) u[c] = 1; }); return Object.keys(u).map(w=>({ w, fake:!!FM_FAKES[w], r:FM_FAKES[w]?null:rank(w) })); });
if(process.argv[2] === 'map'){ TXT.forEach((t,i)=>console.log('--- szöveg '+(i+1)+'\n'+t.map(o=>o.w+':'+(o.fake?'KITALÁLT':o.r)).join('  '))); process.exit(); }

// tanuló: valódi szint L → valós szókincs (kb. KER-szerint: 2 ≈ A1, 4 ≈ A2, 6 ≈ B1, 8 ≈ B2, 10 ≈ C1)
const VOC = [0,150,400,700,1000,1400,1900,2500,3200,4000,5000];
const V = L => VOC[L];
const rnd = (s=>()=> (s = (s*1103515245+12345) & 0x7fffffff) / 0x7fffffff)(42);
function knows(r, L){ const v = V(L); if(v <= 0) return false; const p = 1/(1+Math.exp((r - v)/(0.2*v+30))); return rnd() < p; }
// jelölő típus: óvatos (néha az ismertet is megjelöli), átlagos, magabiztos (a nem ismertet néha ismertnek hagyja)
const TYPES = { 'óvatos':{ miss:0.08, guess:0.0, fake:0.05 }, 'átlagos':{ miss:0.03, guess:0.10, fake:0.25 }, 'magabiztos':{ miss:0.0, guess:0.25, fake:0.6 } };
const STAT = {};
const ALT = process.argv[2] === 'uj';
function run(L, ty, tk){
  let t = 0, fakes = 0, known = [];
  const finish = lv => { let pen = fakes; known.sort((a,b)=>b.t-a.t); known.slice(0,2).forEach(k=>{ if(!k.real && rnd() > 0.33) pen++; }); return Math.max(0, Math.min(10, lv - pen - 1)); };
  for(;;){
    let unk = 0, n = 0;
    for(const o of TXT[t]){
      if(o.fake){ if(rnd() < ty.fake) fakes++; continue; }
      const real = knows(o.r, L);
      const markKnown = real ? rnd() >= ty.miss : rnd() < ty.guess;
      n++; if(!markKnown) unk++; else known.push({ t, real });
    }
    const u = unk / n; const key = tk+L+'_'+t; (STAT[key] = STAT[key] || []).push(u);
    if(ALT){   // javaslat: közvetlen végső szint (nincs külön −1), a 2. szöveg zajhatára fölött, a 4. szöveg tagolva
      const fin = lv => finish(lv + 1);
      if(t === 0){ if(u >= 0.5) return fin(0); if(u >= 0.2) return fin(1); }
      else if(t === 1){ if(u >= 0.3) return fin(1); if(u >= 0.15) return fin(2); if(u >= 0.1) return fin(3); }
      else if(t === 2){ if(u >= 0.26) return fin(3); if(u >= 0.2) return fin(4); if(u >= 0.15) return fin(5); }
      else return fin(u >= 0.55 ? 6 : u >= 0.45 ? 7 : u >= 0.35 ? 8 : u >= 0.23 ? 9 : 10);
      t++; continue;
    }
    if(t === 0){ if(u >= 0.5) return finish(0); if(u >= 0.2) return finish(1); }
    else if(t === 1){ if(u >= 0.35) return finish(2); if(u >= 0.15) return finish(3); if(u >= 0.06) return finish(4); }
    else if(t === 2){ if(u >= 0.25) return finish(4); if(u >= 0.1) return finish(5); }
    else return finish(u >= 0.3 ? 6 : u >= 0.1 ? 7 : 8);
    t++;
  }
}
const N = 400;
console.log('valódi | ' + Object.keys(TYPES).map(k=>k.padEnd(22)).join(' | '));
for(let L=0; L<=10; L++){
  const row = Object.entries(TYPES).map(([k,ty])=>{ const res = Array.from({length:N}, ()=>run(L,ty,k)); const avg = res.reduce((a,b)=>a+b,0)/N; const h = {}; res.forEach(r=>h[r]=(h[r]||0)+1); const top = Object.entries(h).sort((a,b)=>b[1]-a[1]).slice(0,2).map(([v,c])=>v+':'+Math.round(c/N*100)+'%').join(' '); return (avg.toFixed(1)+' ('+top+')').padEnd(22); });
  console.log(String(L).padStart(6) + ' | ' + row.join(' | '));
}

console.log('\nÁtlagos jelölő: ismeretlennek jelölt arány szövegenként (csak aki odáig eljutott)');
for(let L=0; L<=10; L++) console.log(String(L).padStart(6)+' | '+[0,1,2,3].map(t=>{ const a = STAT['átlagos'+L+'_'+t]; return a ? (Math.round(a.reduce((x,y)=>x+y,0)/a.length*100)+'%').padStart(5) : '    -'; }).join(' '));
