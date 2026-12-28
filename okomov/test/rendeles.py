# Megrendelés próbája: valódi szerverkód és valódi futtató, hamis fal.ai. A repó gyökeréből: python3 okomov/test/rendeles.py
import json,os,re,shutil,subprocess,time
from PIL import Image
s=open('okomov/test/mappa.mjs').read()
i=s.index('globalThis.fetch = ');j=s.index('\n',i)
s=s[:i]+"""let N=0;globalThis.fetch = async (u,o) => { u=String(u); if(u.startsWith('https://queue.fal.run')){console.log('FIZET',++N,u,Object.entries(JSON.parse(o.body)).map(([k,v])=>k+'='+String(v).slice(0,40)).join(' '));return Response.json({ status_url: 'https://x/s', response_url: 'https://x/r' });} if(u==='https://x/s')return Response.json({status:'COMPLETED'}); if(u==='https://x/r')return Response.json({images:[{url:'https://v3.fal.media/a.png'}]}); if(u.includes('openapi.json')&&u.includes('video-to-video'))return Response.json({paths:{'/x':{post:{requestBody:{content:{'application/json':{schema:{$ref:'#/c/In'}}}}}}},components:{schemas:{In:{properties:{prompt:{},video_urls:{},reference_image_urls:{},duration:{type:'integer'}}}}}}); return u.includes('fal.media')?new Response('kep'):new Response('',{status:404}); };"""+s[j:]
s=s.replace('8792','8793');open('okomov/test/_r.mjs','w').write(s)
D='okomov/rendeles/';Image.new('RGB',(90,160),(9,200,9)).save('/tmp/x.jpg')
open('okomov/klipek/proba-be.mp4','wb').write(b'x')
P=subprocess.Popen(['node','okomov/test/_r.mjs'],stderr=subprocess.DEVNULL);time.sleep(2)
json.dump(dict(mappa='proba',tetelek=[dict(nev='v',op='start',kep='@a',prompt='mozog',sec=5,model='muse',max=.41),dict(nev='a',op='image',prompt='kep',refs=['/tmp/x.jpg'],model='muse',max=.01),dict(nev='draga',op='image',prompt='kep',model='grok',max=.01),dict(nev='s',op='sajat',kep='/tmp/x.jpg'),dict(nev='e',op='edit',video='okomov/klipek/proba-be.mp4',src=4,refs=['/tmp/x.jpg'],prompt='atir',model='muse',max=.65),dict(nev='edraga',op='edit',video='okomov/klipek/proba-be.mp4',src=4,prompt='atir',model='muse',max=.1)]),open(D+'proba.json','w'))
def f():subprocess.run(['node',D+'futtat.mjs'],env={**os.environ,'GYORS':'1','OKOMOV_URL':'http://127.0.0.1:8793','OKOMOV_KOD':'elefant-proba'})
try:
    f();print('--- másodszor (nem futhat)');f();os.remove(D+'kesz/proba.json');print('--- elveszett eredmény után (nem fizethet újra)');f()
finally:
    P.kill();os.remove('okomov/test/_r.mjs');os.remove(D+'proba.json');os.path.exists(D+'kesz/proba.json') and os.remove(D+'kesz/proba.json')
    for x in os.listdir('okomov/klipek'):
        if x.startswith('proba-'):os.remove('okomov/klipek/'+x)
