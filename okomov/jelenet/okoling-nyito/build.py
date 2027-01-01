import re,json,base64
s=open('logo.svg').read();L=re.findall(r'<path d="([^"]+)" fill="#FFFFFF"/>',s);K,LING=L
BK=re.search(r'<path d="(M27 112[^"]+)"',s).group(1)
D=json.load(open('oko.json'));SZ=json.dumps([w for w in json.load(open('szavak.json')) if w[0]=='Hello!']);W=base64.b64encode(open('oko.webp','rb').read()).decode()
def cl(i,x,w,y=10,h=90):return f'<clipPath id="{i}"><rect x="{x}" y="{y}" width="{w}" height="{h}"/></clipPath>'
g=lambda i,c,d=LING:f'<g id="{i}"><path fill="#fff" d="{d}"'+(f' clip-path="url(#{c})"' if c else '')+'/></g>'
html=f'''<!DOCTYPE html><html lang="hu"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Okoling nyitókép próba</title><meta name="claude:search" content="Okoling nyitókép próba: a kék Oko begurul, nekimegy a logó betűinek, majd kacsint. Legfeljebb 3 másodperces app-indító animáció, újrajátszás és lassítás gombbal.">
<style>
html,body{{margin:0;height:100%;background:#0d141d;color:#dfe8f5;font:16px system-ui,sans-serif;overflow:hidden}}
#sp{{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 46%,#1d2c40 0,#131d2a 38%,#0d141d 75%)}}
#lg{{position:relative;width:min(76vw,380px);aspect-ratio:290/152;transform:translateX(1%)}}
#lg svg,#lg canvas{{position:absolute;overflow:visible}}#lg svg{{inset:0;width:100%;height:100%}}
#ut{{position:fixed;left:0;right:0;bottom:max(28px,env(safe-area-inset-bottom));display:flex;gap:12px;justify-content:center;opacity:0;pointer-events:none;transition:opacity .25s}}
#ut.be{{opacity:1;pointer-events:auto}}button{{font:inherit;color:#fff;background:#1E6FE0;border:0;border-radius:14px;padding:14px 18px;min-height:48px}}button{{background:#26364a}}button.akt{{background:#1E6FE0}}
button:focus-visible{{outline:3px solid #FFA41B;outline-offset:2px}}
</style></head><body>
<div id="sp" role="img" aria-label="Okoling"><div id="lg"><svg viewBox="0 -14 290 152" aria-hidden="true">
<defs>{cl('cl',170,22.5)}{cl('cid',192.5,15.5,-20,57.5)}{cl('ci',192.5,15.5,37.5,50)}{cl('cn',208,35.5)}{cl('cg',243.5,42)}
<linearGradient id="pb"><stop offset="0" stop-color="#E9F1FF"/><stop offset=".7" stop-color="#F7FAFF"/><stop offset=".92" stop-color="#C3D4EF"/><stop offset="1" stop-color="#8CA6D0"/></linearGradient><linearGradient id="pj"><stop offset="0" stop-color="#8CA6D0"/><stop offset=".09" stop-color="#C9D9F1"/><stop offset=".32" stop-color="#F7FAFF"/><stop offset="1" stop-color="#DFE9FA"/></linearGradient>
<radialGradient id="fm" gradientUnits="userSpaceOnUse" cx="141" cy="92" r="105"><stop offset="0" stop-color="#FFB13A" stop-opacity=".85"/><stop offset="1" stop-color="#FFB13A" stop-opacity="0"/></radialGradient>
<radialGradient id="fg"><stop offset="0" stop-color="#FFF3D6"/><stop offset=".16" stop-color="#FFC257" stop-opacity=".85"/><stop offset=".5" stop-color="#FF9A1E" stop-opacity=".28"/><stop offset="1" stop-color="#FF9A1E" stop-opacity="0"/></radialGradient>
<linearGradient id="iv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFD991"/><stop offset=".45" stop-color="#FFB13A" stop-opacity="0"/></linearGradient></defs>
<circle id="fe" cx="141.264" cy="1" r="70" fill="url(#fg)" opacity="0"/>
<ellipse id="fold" cx="150" cy="86" rx="140" ry="4" fill="#000" opacity=".22" style="display:none"/>
<ellipse id="ar" cx="38" cy="84" rx="25" ry="3.6" fill="#000" opacity=".35"/>
<g id="bk">
<path d="M25 104 L13 113.5 Q11 115.5 12 119 Q88 108 138 127 Q145 131.5 152 127 Q202 108 278 119 Q279 115.5 277 113.5 L265 104 L145 112Z" fill="#1568DE"/><path d="M12 119 Q88 108 138 127 Q145 131.5 152 127 Q202 108 278 119 L278 122 Q202 111.5 152 130.5 Q145 135 138 130.5 Q88 111.5 12 122Z" fill="#0A3F96"/>
<g id="lap"><path d="M22 111 Q90 101 145 119 Q200 101 268 111 L267 116.5 Q200 106.5 145 124.5 Q90 106.5 23 116.5Z" fill="#DCE7F8"/><path d="M22.3 112.9 Q90 102.9 145 120.9 Q200 102.9 267.7 112.9 M22.6 114.7 Q90 104.7 145 122.7 Q200 104.7 267.4 114.7" fill="none" stroke="#8FA9D2" stroke-width=".8"/>
<path d="M145 97 Q95 82 36 91 L22 111 Q90 101 145 119Z" fill="url(#pb)"/><path d="M145 97 Q195 82 254 91 L268 111 Q200 101 145 119Z" fill="url(#pj)"/>
<g fill="none" stroke="#7FA3DA" stroke-width="1.7" stroke-linecap="round" opacity=".75"><path d="M44 95.5 Q90 89 127 97.5M39.5 100 Q88 93.3 127 102.800M35 104.6 Q70 99.5 104 102.800"/><path d="M246 95.5 Q200 89 163 97.5M250.5 100 Q202 93.3 163 102.800M220 101.200 Q190 99.800 163 108"/></g>
<path id="mel" d="M145 97 Q95 82 36 91 L22 111 Q90 101 145 119 Q200 101 268 111 L254 91 Q195 82 145 97Z" fill="url(#fm)" opacity="0"/></g>
<path id="fl" fill="#F4F8FF" stroke="#A9C0E4" stroke-width=".8"/></g>

{g('k','',K)}
<g id="o2"><circle cx="141.264" cy="47" r="28" fill="none" stroke="#1E8BFF" stroke-width="11"/><path id="ms" d="M128.264 50 Q141.264 61 154.264 50" stroke="#1E8BFF" stroke-width="7" fill="none" stroke-linecap="round" pathLength="100" stroke-dasharray="100 200"/></g>
{g('l','cl')}{g('i','ci')}{g('id','cid')}{g('n','cn')}{g('g','cg')}
<circle id="iv2" cx="141.264" cy="47" r="28" fill="none" stroke="url(#iv)" stroke-width="11" opacity="0"/>
<g stroke="#FFA41B" stroke-width="6" stroke-linecap="round"><path id="r1" d="M121.264 10 L113.264 1"/><path id="r2" d="M141.264 4 L141.264 -8"/><path id="r3" d="M161.264 10 L169.264 1"/></g>
<g id="mag" stroke="#FFF6E0" stroke-width="3.6" stroke-linecap="round" opacity="0"><path d="M121.264 10 L113.264 1M141.264 4 L141.264 -8M161.264 10 L169.264 1"/><path id="cs" d="M141.264 -40 Q142.3 -5.5 176 -3 Q142.3 -.5 141.264 34 Q140.2 -.5 106 -3 Q140.2 -5.5 141.264 -40Z" fill="#FFF6E0" stroke="none"/></g>
<g id="bub" style="display:none"><path id="bt" fill="#F7FAFF"/><path id="bs" fill="#1565DB"/></g>
<g id="ut3" stroke="#FFA41B" stroke-width="4" stroke-linecap="round"><path d="M77 20 L80 9"/><path d="M84 25 L93 17"/><path d="M70 17 L68 6"/></g>
</svg><canvas id="oko" width="336" height="336" aria-hidden="true"></canvas></div></div>
<div id="ut"><button id="va" hidden>Könyves</button><button id="vb">Még egyszer</button><button id="la">Lassítva</button></div>
<script>
const D={json.dumps(D,separators=(',',':'))},$=i=>document.getElementById(i),HIT=.6,VEGE=3,SZ={SZ};let mod='b',ny=-1;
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
 [['r2',141,4],['r1',121,10],['r3',161,10]].forEach(([i,a,b],j)=>$(i).setAttribute('transform',`translate(${{a}} ${{b}}) scale(${{pop(t,1.9+j*.05,.2)}}) translate(${{-a}} ${{-b}})`));
 const v=t<1.97?0:t<2.05?(t-1.97)/.08:Math.exp(-(t-2.05)*9);$('fe').style.opacity=v;$('fe').setAttribute('r',46+34*v);$('mag').style.opacity=v;$('iv2').style.opacity=v;$('mel').style.opacity=v*.9;$('cs').setAttribute('transform',`translate(141.264 -3) rotate(${{(t-2.05)*50}}) scale(${{.35+.65*v}}) translate(-141.264 3)`);
 // egy lap átfordul balról jobbra, követi a betűk hullámát
 {{const p=cl((t-.72)/.62,0,1),e=p*p*(3-2*p),th=Math.PI*(1-e),c=Math.cos(th),h=Math.sin(th),f=$('fl');f.style.opacity=p>0&&p<1?1:0;
  const xb=145+109*c,yb=91-34*h+6*h,xe=145+123*c,ye=111-34*h,g=-16*h*(e<.5?1:-1);
  f.setAttribute('d',`M145 97 Q${{145+54*c+g}} ${{86-26*h}} ${{xb}} ${{yb}} L${{xe}} ${{ye}} Q${{145+58*c+g}} ${{102-24*h}} 145 119Z`);}}
 // buborék: a második O-ból pattan ki a villanásra
 if(mod=='b'){{const k=pop(t,1.99,.24);$('bub').setAttribute('transform',`translate(176 5) scale(${{k}}) rotate(${{(1-k)*-25}}) translate(-176 -5)`);}}
 const s=(t-HIT)/.24,z=$('ut3');z.style.opacity=s>0&&s<1?1-s*s:0;z.setAttribute('transform',`translate(${{77*(1-.7-s*.6)}} ${{24*(1-.7-s*.6)}}) scale(${{.7+s*.6}})`);
 $('lg').style.opacity=cl(t/.12,0,1);$('sp').style.opacity=t>VEGE-.35?cl((VEGE-t)/.35,0,1):1;
}}
let t0=0,seb=1,fut=0;function lep(n){{const t=(n-t0)/1000*seb;kep(Math.min(Math.max(t,0),VEGE));if(t<VEGE)fut=requestAnimationFrame(lep);else{{kep(2.6);$('ut').classList.add('be')}}}}
function valt(m){{mod=m;const b=m=='b';$('bk').style.display=b?'none':'';$('bub').style.display=$('fold').style.display=b?'':'none';$('va').className=b?'':'akt';$('vb').className=b?'akt':'';$('lg').style.top=b?'14px':'0'}}
function szo(n){{ny=n%SZ.length;const [,w,d]=SZ[ny],x0=182,W=w+26,y0=-43,H=37,r=15,x1=x0+W;
 $('bt').setAttribute('d',`M${{x0+r}} ${{y0}}H${{x1-r}}Q${{x1}} ${{y0}} ${{x1}} ${{y0+r}}V${{y0+H-r}}Q${{x1}} ${{y0+H}} ${{x1-r}} ${{y0+H}}H${{x0+20}}Q${{x0+8}} ${{y0+H+9}} 176 5Q${{x0}} ${{y0+H+3}} ${{x0+5}} ${{y0+H-4}}Q${{x0}} ${{y0+H-8}} ${{x0}} ${{y0+H-r}}V${{y0+r}}Q${{x0}} ${{y0}} ${{x0+r}} ${{y0}}Z`);
 $('bs').setAttribute('d',d);$('bs').setAttribute('transform',`translate(${{x0+13}} ${{y0+28}})`)}}
function indul(s){{szo(ny+1);cancelAnimationFrame(fut);seb=s;$('ut').classList.remove('be');fut=requestAnimationFrame(n=>{{t0=n;lep(n)}})}}
$('va').onclick=()=>{{valt('a');indul(1)}};$('vb').onclick=()=>{{valt('b');indul(1)}};window.valt=valt;window.szo=szo;valt('b');$('la').onclick=()=>indul(.35);window.kep=kep;
im.decode().then(()=>{{window.kesz=1;if(!location.hash)indul(1);else{{szo(0);kep(2.6)}}}});
</script></body></html>'''
open('index.html','w').write(html);print(len(html))
