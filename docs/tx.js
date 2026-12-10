// Okoling – fordítás-tár a kézzel írt tartalomhoz.
// A tanult nyelv tartalma (nyelvtan, olvasó, Oko súgásai) magyarul és románul kézzel írt; más anyanyelven
// a magyar szöveget egyszer lefordítja az AI, és a telefon megjegyzi (utána nem fogy rá token, internet sem kell).
'use strict';
const TX_KEY = 'oko.tx.' + LANG;
let TX_MEM = null;
const txMem = () => { if(!TX_MEM){ try{ TX_MEM = JSON.parse(localStorage.getItem(TX_KEY)) || {}; }catch(e){ TX_MEM = {}; } } return TX_MEM; };
const txSave = () => { try{ localStorage.setItem(TX_KEY, JSON.stringify(txMem())); }catch(e){} };
// van-e kézzel írt szöveg ezen az anyanyelven
const txOwn = o => !!(o && o[LANG]);
// azonnal: a kézzel írt, a tárolt fordítás, vagy (amíg nincs) a magyar
function txs(o){
  if(!o) return '';
  if(typeof o === 'string') o = { hu:o };
  if(o[LANG]) return o[LANG];
  return txMem()[o.hu] || o.hu;
}
const txHave = o => !o || txOwn(o) || !!txMem()[o.hu || o];
// több szöveg lefordítása egy hívással; a kész fordítások a tárba kerülnek
let txBusy = null;
async function txBatch(list){
  const need = [...new Set(list.filter(Boolean).map(o => typeof o === 'string' ? o : (o[LANG] ? null : o.hu)).filter(h => h && !txMem()[h]))];
  if(!need.length) return true;
  if(txBusy) await txBusy;
  const sample = await claudeSample; if(!sample) return false;
  const run = (async () => {
    try{
      const r = await sample(`Translate each Hungarian text into natural, simple ${LANG_NAME}. They are explanations and example sentences in a language-learning app; keep any ${TGT_NAME} words, symbols and sentence examples inside them unchanged. Where a text compares ${TGT_NAME} with Hungarian, rewrite that comparison for a ${LANG_NAME} speaker (compare with ${LANG_NAME}) or leave it out; Hungarian example words become their ${LANG_NAME} equivalents. Reply ONLY with a JSON array of strings in the same order, nothing else.\n<texts>${JSON.stringify(need)}</texts>`, { modelTier:'default', maxTokens:3000 });
      const t = String((r && r.text) || ''), a = t.indexOf('['), b = t.lastIndexOf(']');
      const arr = a >= 0 ? JSON.parse(t.slice(a, b + 1)) : null;
      let got = 0;
      if(Array.isArray(arr)) need.forEach((h, i) => { if(typeof arr[i] === 'string' && arr[i]){ txMem()[h] = arr[i]; got++; } });
      txSave(); return got > 0;
    }catch(e){ return false; }
  })();
  txBusy = run; const ok = await run; txBusy = null; return ok;
}
// ha valami még nincs lefordítva: háttérben lefordítja, utána újrarajzolja a képernyőt (redraw)
function txEnsure(list, redraw){
  if(list.every(txHave)) return;
  txBatch(list).then(ok => { if(ok && redraw) redraw(); });
}
