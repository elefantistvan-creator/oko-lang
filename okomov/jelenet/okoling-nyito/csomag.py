import re
P='/home/claude/r_oko-lang/okomov/atadas/okoling-nyito/'
h=open('index.html').read()
svg=h[h.index('<svg viewBox'):h.index('</svg>',h.index('<svg viewBox'))+6]
a=svg.index('<g id="bk">');b=svg.index('<g id="k">');svg=svg[:a]+svg[b:]                      # könyv ki
svg=re.sub(r'<linearGradient id="p[bj]">.*?</linearGradient>','',svg);svg=re.sub(r'<radialGradient id="fm".*?</radialGradient>','',svg,flags=re.S)
svg=svg.replace(' style="display:none"','');svg=re.sub(r'\n+','',svg)
ids=set(re.findall(r'id="(\w+)"',svg));svg=re.sub(r'id="(\w+)"',r'id="ny_\1"',svg);svg=re.sub(r'url\(#(\w+)\)',r'url(#ny_\1)',svg)
js=h[h.rindex('<script>')+8:h.rindex('</script>')]
D=re.search(r'const D=(\{.*?\}),\$=',js).group(1);SZ=re.search(r'SZ=(\[\[.*?\]\]);',js).group(1)
k=js[js.index('function kep(t){')+len('function kep(t){'):js.index('let t0=0')].rstrip()[:-1]
k=re.sub(r"\n \$\('bk'\).*",'',k);k=k.replace("$('mel').style.opacity=v*.9;",'')
i=k.index(' // egy lap');j=k.index(' // buborék');k=k[:i]+k[j:];k=re.sub(r"if\(mod=='b'\)\{(.*)\}\n",r"{\1}\n",k)
k=re.sub(r"\$\('sp'\)\.style\.opacity=[^;]*;",'',k)
seg=js[js.index('const rug='):js.index('function kep(t)')]
sz=js[js.index('const [,w,d]=SZ[ny]'):js.index("function indul")].rstrip()[:-1].replace('SZ[ny]','SZ[0]')
out=f'''// Okoling – nyitókép (2027-01-01, István döntése): fix, sötét, minden témán ugyanaz, legfeljebb 3 mp, hang nélkül.
// Oko begurul, nekimegy a betűknek, kacsint, a második O-ból „Hello!” buborék pattan ki.
// Oko előre kirajzolt képkockákból él (nyito-oko.webp, 9x9 kocka), nem kell hozzá three.js.
// Használat: okolingNyito(document.getElementById('splash'), vege)  – a vege() egyszer fut le, amikor a kép eltűnt; hiba esetén is.
// Ne módosítsd kézzel: a forrás az okomov/jelenet/okoling-nyito (build.py) és csomag.py.
'use strict';
function okolingNyito(host, vege, kepUt = 'nyito-oko.webp'){{
const HATTER='radial-gradient(circle at 50% 46%,#1d2c40 0,#131d2a 38%,#0d141d 75%)',VEGE=3,HIT=.6,FADE=.35,D={D},SZ={SZ};
let kesz=false;const zar=()=>{{if(kesz)return;kesz=true;host.style.transition='opacity .35s ease';host.style.opacity=0;host.style.pointerEvents='none';setTimeout(()=>{{host.remove();if(vege)vege();}},FADE*1000);}};
host.style.cssText='position:fixed;inset:0;z-index:100;display:flex;align-items:center;justify-content:center;background:'+HATTER;
host.innerHTML=`<div style="position:relative;width:min(76vw,380px);aspect-ratio:290/152;transform:translateX(1%);top:14px;opacity:0" id="ny_lg">{svg}<canvas id="ny_oko" width="336" height="336"></canvas></div>`;
const $=i=>document.getElementById('ny_'+i),lg=$('lg'),sv=lg.querySelector('svg');sv.style.cssText='position:absolute;inset:0;width:100%;height:100%;overflow:visible';
const cv=$('oko'),x=cv.getContext('2d'),U=122.5;cv.style.cssText=`position:absolute;width:${{U/290*100}}%;top:${{(46.5+14-U/2)/152*100}}%`;
{{{sz}}}
{seg}function kep(t){{{k}}}
const im=new Image();im.src=kepUt;setTimeout(zar,4500);                 // biztonsági háló: sosem ragad be
const el=()=>{{let t0=0;requestAnimationFrame(function lep(n){{if(!t0)t0=n;const t=(n-t0)/1000;if(kesz)return;kep(Math.min(t,VEGE-FADE));if(t>=VEGE-FADE)zar();else requestAnimationFrame(lep);}});}};
im.decode().then(el,zar);okolingNyito.kep=kep;
}}
'''
open(P+'nyito.js','w').write(out);print(len(out))
open(P+'proba.html','w').write('<!DOCTYPE html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="margin:0;background:#F6E3EA"><p id="p" style="padding:40px;font:20px sans-serif">app</p><div id="splash" style="position:fixed;inset:0;background:#0d141d"></div><script src="nyito.js"></script><script>const T=performance.now();okolingNyito(document.getElementById("splash"),()=>{document.getElementById("p").textContent="kész "+Math.round(performance.now()-T)+" ms"})</script>')
