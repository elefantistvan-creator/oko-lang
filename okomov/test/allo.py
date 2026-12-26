# Álló/fekvő méret: a felület és a modelleknek küldött mezők ellenőrzése, hálózat és költség nélkül
import json,subprocess,sys,threading,functools,io
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
from PIL import Image
js="import {IMG,VID} from './src/models.js';for(const a of ['9:16','16:9'])for(const [k,m] of Object.entries(IMG)){const i=m.input('p',[],a);console.log(a,k,i.aspect_ratio||i.image_size)};console.log('kling',VID.kling.next.input({ar:'9:16'}).aspect_ratio)"
print(subprocess.run(['node','--input-type=module','-e',js],capture_output=True,text=True).stdout)
class Q(SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
sv=ThreadingHTTPServer(('127.0.0.1',8791),functools.partial(Q,directory='public'));threading.Thread(target=sv.serve_forever,daemon=True).start()
sent=[];feltolt=[]
M={k:{'name':k,'min':4,'max':15} for k in('nano','gpt','grok','muse')};V={k:{'name':k,'min':4,'max':15,'frame':False} for k in('muse','kling')}
def api(r):
    u=r.request.url
    if '/state' in u:o={'ok':True,'jobs':[],'spent':0,'cap':5,'ready':True,'img':M,'vid':V}
    elif '/price' in u:o={'ok':True,'price':{k:.01 for k in [*M,*V]}}
    elif '/upload' in u:feltolt.append(Image.open(io.BytesIO(r.request.post_data_buffer)).size);o={'ok':True,'url':'/oko/elol.png'}
    elif '/own' in u:o={'ok':True,'job':{'id':'s1','t':1,'op':'image','model':'sajat','cost':0,'status':'ok','url':'/oko/elol.png','dropped':[]}}
    elif '/submit' in u:sent.append(json.loads(r.request.post_data));o={'ok':True,'id':'j%d'%len(sent),'cost':.01,'dropped':[]}
    else:o={'ok':True,'job':{'id':u.split('/')[-1],'t':1,'op':'image','model':'muse','cost':.01,'status':'ok','url':'/oko/boldog.png','dropped':[]}}
    r.fulfill(json=o)
zold=lambda w,h:(lambda b:(Image.new('RGB',(w,h),(0,255,0)).save(b,'PNG'),b.getvalue())[1])(io.BytesIO())
with sync_playwright() as p:
    b=p.chromium.launch(**({'executable_path':sys.argv[1]} if len(sys.argv)>1 else {}));pg=b.new_page(viewport={'width':1100,'height':900});pg.on('pageerror',lambda e:print('HIBA',e));pg.route('**/api/**',api)
    pg.goto('http://127.0.0.1:8791/');pg.fill('#kod','x');pg.click('#bef button');pg.wait_for_selector('#s1:not([hidden])');pg.wait_for_timeout(500)
    print('alap:',pg.evaluate("document.querySelector('[name=ar]:checked').value"))
    pg.click('#kgo');pg.wait_for_timeout(600);print('küldött ar:',{x['ar'] for x in sent})
    pg.set_input_files('#fajl2',files=[{'name':'z.png','mimeType':'image/png','buffer':zold(1000,1000)}]);pg.wait_for_timeout(900);print('négyzet állóra:',feltolt[-1],'kezdőkép látszik:',pg.is_visible('#indulo'))
    pg.click('#vgo button');pg.wait_for_timeout(600);print('videó:',sent[-1]['op'],sent[-1]['ar'])
    pg.screenshot(path='/tmp/allo.png',full_page=True)
    pg.check('[name=ar][value="16:9"]');pg.set_input_files('#fajl2',files=[{'name':'z.png','mimeType':'image/png','buffer':zold(1000,1000)}]);pg.wait_for_timeout(3000);print('négyzet fekvőre:',feltolt[-1],len(feltolt),'feltöltés')
    pg.reload();pg.wait_for_timeout(900);print('megjegyezte:',pg.evaluate("document.querySelector('[name=ar]:checked').value"));b.close()
