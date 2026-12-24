// Okoling – „Mikor, mit, hol?” szórend-játék (2026-12-24), a régi „Az ige vándorol” helyett. Csak németeseknek és angolosoknak.
// Két lépés mondatonként: 1) a színes mondatrészeket sorba rakod; 2) Oko előretesz egy részt, és a mondatot újra kell rendezni.
// Nyugodt játék, nincs időmérés. Minden helyes sorrendet elfogad:
//  • német: az ige a 2. helyen; ha nem az alany áll elöl, az alany közvetlenül az ige után; a mikor a hol előtt (ha nem, „majdnem”).
//  • angol: ki – ige – mit – hol – mikor; a mikor a mondat elejére is mehet; ha a mikor a hol elé kerül, „majdnem”.
// A 3. szinttől nyílik meg. A mondatok helyben készülnek (AI-hívás nincs).
'use strict';
const WO_LV = 30, WO_N = 5;
const woOn = () => TGT === 'de' || TGT === 'en';
const woOpen = () => (G().sub || 0) >= WO_LV || S.unl;
const WO_DATA = {
  de: {
    subj: [{ k:'i', w:'ich' }, { k:'w', w:'wir' }],
    verbs: [
      { i:'mache', w:'machen', o:['den Abwasch', 'die Hausaufgaben', 'das Frühstück'], p:['in der Küche', 'zu Hause'] },
      { i:'lese', w:'lesen', o:['ein Buch', 'die Zeitung'], p:['im Park', 'zu Hause', 'im Zug'] },
      { i:'trinke', w:'trinken', o:['einen Kaffee', 'einen Tee'], p:['im Café', 'in der Küche', 'im Büro'] },
      { i:'kaufe', w:'kaufen', o:['Brot', 'Obst', 'eine Zeitung'], p:['im Supermarkt', 'in der Stadt'] },
      { i:'treffe', w:'treffen', o:['{P}en Freund', '{P}e Nachbarn'], p:['im Park', 'in der Stadt', 'im Café'] },
      { i:'koche', w:'kochen', o:['das Abendessen', 'eine Suppe'], p:['zu Hause', 'in der Küche'] },
      { i:'sehe', w:'sehen', o:['einen Film'], p:['im Kino', 'zu Hause'] } ],
    poss: { i:'mein', w:'unser' },
    time: ['heute', 'morgen', 'am Montag', 'am Abend', 'am Wochenende', 'jetzt', 'um acht Uhr'] },
  en: {
    subj: [{ k:'i', w:'I' }, { k:'w', w:'we' }],
    verbs: [
      { i:'do', w:'do', o:['the dishes', '{P} homework'], p:['in the kitchen', 'at home'] },
      { i:'read', w:'read', o:['a book', 'the newspaper'], p:['in the park', 'at home', 'on the train'] },
      { i:'drink', w:'drink', o:['a coffee', 'some tea'], p:['at the café', 'in the kitchen', 'at work'] },
      { i:'buy', w:'buy', o:['bread', 'some fruit'], p:['at the supermarket', 'in town'] },
      { i:'meet', w:'meet', o:['{P} friend', '{P} neighbours'], p:['in the park', 'in town', 'at the café'] },
      { i:'cook', w:'cook', o:['dinner', 'some soup'], p:['at home', 'in the kitchen'] },
      { i:'watch', w:'watch', o:['a film'], p:['at the cinema', 'at home'] } ],
    poss: { i:'my', w:'our' },
    time: ['today', 'tomorrow', 'on Monday', 'in the evening', 'at the weekend', "at eight o'clock"] } };
const WO_ROLE = { S:'Ki?', V:'ige', T:'Mikor?', O:'Mit?', P:'Hol?' };
const woPick = a => a[Math.floor(Math.random() * a.length)];
function woMake(){
  const D = WO_DATA[TGT], s = woPick(D.subj), v = woPick(D.verbs);
  const o = woPick(v.o).replace('{P}', D.poss[s.k]);
  return [{ r:'S', w:s.w }, { r:'V', w:v[s.k] }, { r:'T', w:woPick(D.time) }, { r:'O', w:o }, { r:'P', w:woPick(v.p) }];
}
// a sorrend ellenőrzése: 'ok' | 'near' | 'bad' (+ melyik szabály sérült)
function woCheck(roles, front){
  if(front && roles[0] !== front) return { v:'bad', why:T('Oko ezt a részt tette előre – az marad az első.') };
  if(TGT === 'de'){
    if(roles[1] !== 'V') return { v:'bad', why:T('Az ige mindig a 2. helyen áll.') };
    if(roles[0] !== 'S' && roles[2] !== 'S') return { v:'bad', why:T('Ha nem az alany áll elöl, az alany közvetlenül az ige után jön.') };
    const t = roles.indexOf('T'), p = roles.indexOf('P');
    if(t > 0 && p > 0 && t > p && roles[0] !== 'P') return { v:'near', why:T('Így is értik, de a mikor a hol előtt szokott állni.') };
    return { v:'ok' };
  }
  const base = roles.join('');
  if(base === 'SVOPT' || base === 'TSVOP') return { v:'ok' };
  if(base === 'SVOTP') return { v:'near', why:T('Így is értik, de angolban a mikor a hol után, a mondat végén szokott állni.') };
  if(roles[0] === 'T' ? base.slice(1, 3) !== 'SV' : base.slice(0, 2) !== 'SV') return { v:'bad', why:T('Angolban az alany és az ige együtt marad: ki – ige.') };
  return { v:'bad', why:T('Angolban: ki – ige – mit – hol – mikor. A mikor a mondat elejére is mehet.') };
}
function woText(parts){
  let t = parts.map(x => x.w).join(' ');
  t = t.charAt(0).toUpperCase() + t.slice(1);
  return t + '.';
}
function jWo(){
  if(!woOn()) return homeJ();
  if(!woOpen()){ box(T('Ez a játék a 3. szinttől nyílik meg.')); return; }
  const tasks = [...Array(WO_N)].map(() => woMake());
  let k = 0, step = 0, score = 0, tries = 0;
  const run = () => {
    if(k >= tasks.length) return jEnd('m', score, score >= WO_N * 4 * .85 ? T('Szórendmester!') : score >= WO_N * 2 ? T('Szép kör!') : T('Kör vége'));
    const parts = tasks[k];
    // 2. lépés: Oko előretesz egy részt (németben mikor, mit vagy hol; angolban csak a mikor mehet előre)
    const front = step === 1 ? (TGT === 'de' ? woPick(['T', 'O', 'P']) : 'T') : null;
    const fixed = front ? parts.find(x => x.r === front) : null;
    const pool = parts.filter(x => x !== fixed).sort(() => Math.random() - .5);
    const line = fixed ? [fixed] : [];
    tries = 0;
    const chip = (x, i, where) => `<button class="woc r${x.r}${x === fixed ? ' fx' : ''}" data-${where}="${i}"><small>${esc(x.r === 'V' ? T('ige') : T(WO_ROLE[x.r]))}</small>${esc(x === line[0] && x.r === 'S' ? x.w.charAt(0).toUpperCase() + x.w.slice(1) : x.w)}</button>`;
    const draw = (fb) => {
      app.innerHTML = `<div class="top czs"><button class="ghost bkc" id="jx">←</button><span>🧩 ${T('Mikor, mit, hol?')}</span><span>${k + 1} / ${tasks.length} · ${score}</span></div>
        <div class="bar"><i style="width:${(k * 2 + step) / (tasks.length * 2) * 100}%"></i></div>
        <div class="masc"><span class="mslot" data-size="40" data-mood="${front ? 'think' : 'wave'}"></span><span>${front ? T('Oko előretett egy részt. Rendezd át a mondatot!') : T('Rakd sorba a mondat részeit!')}</span></div>
        <div class="woline" id="woL">${line.length ? line.map((x, i) => chip(x, i, 'l')).join('') : `<span class="mut">${T('Koppints a részekre a helyes sorrendben')}</span>`}</div>
        <div class="wopool">${pool.map((x, i) => line.includes(x) ? '' : chip(x, i, 'p')).join('')}</div>
        <div class="fb" id="woFb">${fb || ''}</div>
        <div class="row" id="woB">${line.length === parts.length ? `<button class="pri" id="woOk">${T('Ellenőrzés')}</button>` : `<button class="ghost" id="woRule">💡 ${T('Szabály')}</button>`}</div>`;
      $('jx').onclick = homeJ;
      app.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { line.push(pool[+b.dataset.p]); draw(); });
      app.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { const x = line[+b.dataset.l]; if(x === fixed) return; line.splice(+b.dataset.l, 1); draw(); });
      if($('woRule')) $('woRule').onclick = () => { $('woFb').innerHTML = `<div class="mut">💡 ${TGT === 'de' ? T('Németben: ki – ige – mikor – mit – hol. Ha más áll elöl, az ige marad a 2. helyen, és az alany utána jön.') : T('Angolban: ki – ige – mit – hol – mikor. A mikor a mondat elejére is mehet, az alany és az ige együtt marad.')}</div>`; };
      if($('woOk')) $('woOk').onclick = () => {
        const res = woCheck(line.map(x => x.r), front), txt = woText(line);
        if(res.v === 'bad' && tries === 0){ tries++; return draw(`<div class="badt">${T('Még nem jó.')}</div><div class="mut">💡 ${esc(res.why)}</div>`); }
        const pts = res.v === 'ok' ? (tries ? 1 : 2) : res.v === 'near' ? 1 : 0; score += pts;
        const good = res.v === 'bad' ? woText(woRight(parts, front)) : txt;
        $('woFb').innerHTML = res.v === 'ok' ? `<div class="okt">${T('Jó!')} +${pts}</div><div><b>${esc(txt)}</b></div>`
          : res.v === 'near' ? `<div class="okt">${T('Majdnem jó!')} +1</div><div class="mut">💡 ${esc(res.why)}</div><div><b>${esc(woText(woRight(parts, front)))}</b></div>`
          : `<div class="badt">${T('Ez volt a helyes:')}</div><div><b>${esc(good)}</b></div><div class="mut">💡 ${esc(res.why)}</div>`;
        $('woB').innerHTML = `<button id="woSay">🔊</button>${typeof spkBtn === 'function' ? spkBtn(res.v === 'bad' ? good : txt) : ''}<button class="pri" id="woNx">${T('Tovább')}</button>`;
        app.querySelectorAll('[data-l],[data-p]').forEach(b => b.disabled = true);
        $('woSay').onclick = () => say(res.v === 'bad' ? good : txt); say(res.v === 'bad' ? good : txt);
        $('woNx').onclick = () => { if(step === 0) step = 1; else { step = 0; k++; } run(); };
      };
    };
    draw();
  };
  run();
}
// a szokásos helyes sorrend (megmutatáshoz)
function woRight(parts, front){
  const by = r => parts.find(x => x.r === r);
  const base = TGT === 'de' ? ['S', 'V', 'T', 'O', 'P'] : ['S', 'V', 'O', 'P', 'T'];
  if(!front || front === 'S') return base.map(by);
  if(TGT === 'de') return [front, 'V', 'S'].concat(base.filter(r => !['S', 'V', front].includes(r))).map(by);
  return ['T', 'S', 'V', 'O', 'P'].map(by);
}
