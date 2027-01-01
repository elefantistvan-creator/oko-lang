import re,json,base64
s=open('logo.svg').read();L=re.findall(r'<path d="([^"]+)" fill="#FFFFFF"/>',s);K,LING=L
BK=re.search(r'<path d="(M27 112[^"]+)"',s).group(1)
D=json.load(open('oko.json'));W=base64.b64encode(open('oko.webp','rb').read()).decode()
def cl(i,x,w,y=10,h=90):return f'<clipPath id="{i}"><rect x="{x}" y="{y}" width="{w}" height="{h}"/></clipPath>'
g=lambda i,c,d=LING:f'<g id="{i}"><path fill="#fff" d="{d}"'+(f' clip-path="url(#{c})"' if c else '')+'/></g>'
html=f'''<!DOCTYPE html><html lang="hu"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Okoling nyitókép próba</title><meta name="claude:search" content="Okoling nyitókép próba: a kék Oko begurul, nekimegy a logó betűinek, majd kacsint. Legfeljebb 3 másodperces app-indító animáció, újrajátszás és lassítás gombbal.">
<style>
html,body{{margin:0;height:100%;background:#0d141d;color:#dfe8f5;font:16px system-ui,sans-serif;overflow:hidden}}
#sp{{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 46%,#1d2c40 0,#131d2a 38%,#0d141d 75%)}}
#lg{{position:relative;width:min(76vw,380px);aspect-ratio:290/152;transform:translateX(1%)}}
#lg svg,#lg canvas{{position:absolute;overflow:visible}}#lg svg{{inset:0;width:100%;height:100%}}
#ut{{position:fixed;left:0;right:0;bottom:max(28px,env(safe-area-inset-bottom));display:flex;gap:12px;justify-content:center;opacity:0;pointer-events:none;transition:opacity .25s}}
#ut.be{{opacity:1;pointer-events:auto}}button{{font:inherit;color:#fff;background:#1E6FE0;border:0;border-radius:14px;padding:14px 22px;min-height:48px}}button+button{{background:#26364a}}
button:focus-visible{{outline:3px solid #FFA41B;outline-offset:2px}}
</style></head><body>
<div id="sp" role="img" aria-label="Okoling"><div id="lg"><svg viewBox="0 -14 290 152" aria-hidden="true">
<defs>{cl('cl',170,22.5)}{cl('cid',192.5,15.5,-20,57.5)}{cl('ci',192.5,15.5,37.5,50)}{cl('cn',208,35.5)}{cl('cg',243.5,42)}</defs>
<g id="bk"><path d="{BK}" fill="#1E8BFF"/><path d="M41 104 Q89 90 139 110M249 104 Q201 90 151 110" stroke="#0B5FD1" stroke-width="4" fill="none" stroke-linecap="round"/></g>
<ellipse id="ar" cx="38" cy="84" rx="25" ry="3.6" fill="#000" opacity=".35"/>
{g('k','',K)}
<g id="o2"><circle cx="141.264" cy="47" r="28" fill="none" stroke="#1E8BFF" stroke-width="11"/><path id="ms" d="M128.264 50 Q141.264 61 154.264 50" stroke="#1E8BFF" stroke-width="7" fill="none" stroke-linecap="round" pathLength="100" stroke-dasharray="100 200"/></g>
{g('l','cl')}{g('i','ci')}{g('id','cid')}{g('n','cn')}{g('g','cg')}
<g stroke="#FFA41B" stroke-width="6" stroke-linecap="round"><path id="r1" d="M121.264 10 L113.264 1"/><path id="r2" d="M141.264 4 L141.264 -8"/><path id="r3" d="M161.264 10 L169.264 1"/></g>
<g id="ut3" stroke="#FFA41B" stroke-width="4" stroke-linecap="round"><path d="M77 20 L80 9"/><path d="M84 25 L93 17"/><path d="M70 17 L68 6"/></g>
</svg><canvas id="oko" width="336" height="336" aria-hidden="true"></canvas></div></div>
<div id="ut"><button id="uj">Még egyszer</button><button id="la">Lassítva</button></div>
<script>
const D={json.dumps(D,separators=(',',':'))},$=i=>document.getElementById(i),HIT=.6,VEGE=3;
const im=new Image();im.src="data:image/webp;base64,{W}";
const cv=$('oko'),x=cv.getContext('2d'),U=122.5;cv.style.width=U/290*100+'%';cv.style.top=((46.5+14-U/2)/152*100)+'%';
const rug=(t,t0,A,f,d)=>t<t0?0:A*Math.exp(-d*(t-t0))*Math.sin(2*Math.PI*f*(t-t0)),cl=(v,a,b)=>v<a?a:v>b?b:v,pop=(t,t0,d)=>{{const p=cl((t-t0)/d,0,1);return p<=0?0:1+2.7*Math.pow(p-1,3)+1.7*Math.pow(p-1,2)}};
const forg=(i,a,px,py,dx=0,dy=0)=>$(i).setAttribute('transform',`translate(${{dx}} ${{dy}}) rotate(${{a}} ${{px}} ${{py}})`);
function kep(t){{
 const q=D.idx[Math.min(D.idx.length-1,Math.floor(t*30+1e-6))],S=D.S;x.clearRect(0,0,S,S);x.drawImage(im,q%D.C*S,Math.floor(q/D.C)*S,S,S,0,0,S,S);
 const u=Math.min(D.x.length-1.001,t*60),n=Math.floor(u),X=D.x[n]+(D.x[n+1]-D.x[n])*(u-n);cv.style.left=(X-U/2)/290*100+'%';$('ar').setAttribute('cx',X);
 const ak=rug(t,HIT,26,2,5),a2=rug(t,HIT+.07,11,2,5),al=rug(t,HIT+.13,26,2,5),ai=rug(t,HIT+.18,24,2.1,5),an=rug(t,HIT+.24,20,1.9,4.6),ag=rug(t,HIT+.31,62,1.05,3.1);
 forg('k',ak,ak>0?104:80,72.6);forg('o2',a2*1.2,141.264,47,a2*.6);forg('l',al,al>0?190:181,72.6);forg('i',ai,ai>0?205:196,72.6);forg('n',an,an>0?241:211,72.6);forg('g',ag,ag>0?279:248,80);
 const tj=t-HIT-.18,hj=tj>0&&tj<.5?-62*tj*(1-tj/.5)*2.2:tj>=.5&&tj<.68?-14*(tj-.5)*(1-(tj-.5)/.18)*4:0;forg('id',tj>0&&tj<.5?tj*720:0,200.5,30,0,hj);
 $('bk').setAttribute('transform',`translate(0 ${{rug(t,HIT,5,3,6)}})`);
 const m=cl((t-1.6)/.22,0,1);$('ms').style.strokeDashoffset=100*(1-m);$('ms').style.opacity=m>0?1:0;
 [['r2',141,4],['r1',121,10],['r3',161,10]].forEach(([i,a,b],j)=>$(i).setAttribute('transform',`translate(${{a}} ${{b}}) scale(${{pop(t,1.76+j*.06,.24)}}) translate(${{-a}} ${{-b}})`));
 const s=(t-HIT)/.24,z=$('ut3');z.style.opacity=s>0&&s<1?1-s*s:0;z.setAttribute('transform',`translate(${{77*(1-.7-s*.6)}} ${{24*(1-.7-s*.6)}}) scale(${{.7+s*.6}})`);
 $('lg').style.opacity=cl(t/.12,0,1);$('sp').style.opacity=t>VEGE-.35?cl((VEGE-t)/.35,0,1):1;
}}
let t0=0,seb=1,fut=0;function lep(n){{const t=(n-t0)/1000*seb;kep(Math.min(Math.max(t,0),VEGE));if(t<VEGE)fut=requestAnimationFrame(lep);else{{kep(2.6);$('ut').classList.add('be')}}}}
function indul(s){{cancelAnimationFrame(fut);seb=s;$('ut').classList.remove('be');fut=requestAnimationFrame(n=>{{t0=n;lep(n)}})}}
$('uj').onclick=()=>indul(1);$('la').onclick=()=>indul(.35);window.kep=kep;
im.decode().then(()=>{{window.kesz=1;if(!location.hash)indul(1);else kep(2.6)}});
</script></body></html>'''
open('index.html','w').write(html);print(len(html))
