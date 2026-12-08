// Ismétlési szabályok szimulációja: 180 nap, napi 2 új szó, napi max N ismétlés.
// Emlékezet-modell: minden szónak van „tartóssága” (S, nap). Felidézés esélye t nap után: exp(-t/S).
// Sikeres ismétléskor S nő (annál jobban, minél nehezebb volt felidézni – ez a térközös ismétlés lényege), hibánál visszaesik.
let seed = 3; const rnd = () => (seed = (seed * 16807) % 2147483647, (seed - 1) / 2147483646);
const LAD = [1, 3, 7, 21, 60];
function run({ fail, cap, S0, active, gate = false, days = 180, newPerDay = 2, seedv = 3 }){
  seed = seedv; const W = []; let reviews = 0, revDays = 0, retSum = 0, retN = 0, lapses = 0, sure = 0, maxBacklog = 0;
  for(let d = 0; d < days; d++){
    const on = rnd() < active;
    if(on){
      // esedékes ismétlések: a legrégebben esedékes elöl, napi plafonnal
      const due = W.filter(w => !w.done && w.due <= d).sort((a,b)=>a.due-b.due);
      maxBacklog = Math.max(maxBacklog, due.length);
      const todo = due.slice(0, cap); if(todo.length) revDays++;
      for(const w of todo){
        reviews++;
        const t = d - w.last, p = Math.exp(-t / w.S) * 0.97;   // 3% elcsúszás
        if(rnd() < p){
          w.S = w.S * (1.6 + 2.2 * (1 - p));                     // nehezebb felidézés → nagyobb tartósság-ugrás
          w.st++; if(w.st >= LAD.length){ w.done = true; sure++; } else w.due = d + LAD[w.st];
        } else {
          lapses++; w.S = Math.max(0.6, w.S * 0.45);
          w.st = fail === 'reset' ? 0 : Math.max(0, w.st - 1); w.due = d + LAD[w.st];
        }
        w.last = d;
      }
      if(!(gate && due.length > todo.length)) for(let i = 0; i < newPerDay; i++) W.push({ S:S0 * (0.7 + rnd()*0.6), last:d, st:0, due:d + 1, done:false });
    }
    // mai „tudás”: a tanult szavak hány %-át tudná most felidézni
    if(W.length){ retSum += W.reduce((a,w)=>a + Math.exp(-(d - w.last) / w.S), 0) / W.length; retN++; }
  }
  const last30 = W.length ? W.reduce((a,w)=>a + Math.exp(-(days - w.last) / w.S), 0) / W.length : 0;
  return { words:W.length, ret:Math.round(retSum/retN*100), retEnd:Math.round(last30*100), perDay:(reviews/days).toFixed(1), lapses, sure, maxBacklog };
}
const types = { 'átlagos':{ S0:6, active:0.85 }, 'felejtős':{ S0:2.8, active:0.85 }, 'ritkán gyakorló':{ S0:6, active:0.55 } };
for(const [name, t] of Object.entries(types)){
  console.log(`\n=== ${name} tanuló (180 nap) ===`);
  for(const [fail, cap, gate] of [['reset',999,false],['reset',20,true],['reset',25,true],['step',25,true]]){
    let acc = { ret:0, retEnd:0, perDay:0, sure:0, maxBacklog:0, lapses:0, words:0 }, N = 20;
    for(let s = 1; s <= N; s++){ const r = run({ fail, cap, gate, ...t, seedv:s*7 }); for(const k in acc) acc[k] += +r[k]; }
    for(const k in acc) acc[k] = (acc[k] / N).toFixed(k==='perDay'?1:0);
    console.log(`${fail==='reset'?'hiba→1 nap   ':'hiba→1 lépcső'} plafon ${String(cap).padStart(3)}${gate?' + új szó csak ha kész az ismétlés':'                                 '} | átlagos tudás ${acc.ret}% | a végén ${acc.retEnd}% | ismétlés/nap ${acc.perDay} | „biztos” szó ${acc.sure} | legnagyobb torlódás ${acc.maxBacklog} | tanult szó ${acc.words}`);
  }
}
