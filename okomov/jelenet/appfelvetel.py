# Az Okoling igazi nyitóképe és kezdőlapja képkockánként, 1080x1920 (docs/ mappából, hálózat nélkül)
import functools,threading,sys,os,shutil
from http.server import *
from playwright.sync_api import sync_playwright
NY=os.environ.get('NY','hu');D='app_'+NY;shutil.rmtree(D,ignore_errors=True);os.makedirs(D)
class Q(SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
sv=ThreadingHTTPServer(('127.0.0.1',8796),functools.partial(Q,directory='/home/claude/r_oko-lang/docs'));threading.Thread(target=sv.serve_forever,daemon=True).start()
src=open('/home/claude/r_oko-lang/docs/index.html',encoding='utf-8').read();i=src.index('<div id="splash"');sp=src[i:src.index('</svg></div>',i)+12]
with sync_playwright() as p:
    b=p.chromium.launch(**({'executable_path':sys.argv[1]} if len(sys.argv)>1 else {}));pg=b.new_page(viewport={'width':360,'height':640},device_scale_factor=3,locale=NY)
    pg.route('**/*',lambda r:r.continue_() if '127.0.0.1' in r.request.url else r.abort())
    pg.goto('http://127.0.0.1:8796/');pg.wait_for_timeout(3500)
    pg.evaluate("""()=>{for(const e of document.querySelectorAll('#app a,#app button,#app p'))if(/📱/.test(e.textContent)&&e.textContent.length<90)e.style.display='none';document.activeElement&&document.activeElement.blur();}""")
    pg.wait_for_timeout(200);pg.screenshot(path=D+'/app.png')
    for k in range(48):pg.screenshot(path=f'{D}/o{k:02}.jpg',type='jpeg',quality=94)
    pg.evaluate("h=>{document.body.insertAdjacentHTML('beforeend',h);const s=document.getElementById('splash');s.classList.add('go');s.style.transition='none';}",sp);pg.wait_for_timeout(100)
    for k in range(44):
        pg.evaluate("t=>{for(const a of document.getAnimations()){if(a.effect&&a.effect.target&&a.effect.target.closest('#splash')){a.pause();a.currentTime=t;}}}",k*1000/24);pg.screenshot(path=f'{D}/s{k:02}.png')
    b.close()
