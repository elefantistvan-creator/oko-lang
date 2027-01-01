from playwright.sync_api import sync_playwright
from PIL import Image
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome');g=b.new_page(viewport={'width':360,'height':760},device_scale_factor=2);g.on('pageerror',lambda e:print('HIBA',e));g.goto('file:///home/claude/okl_intro/index.html#x');g.wait_for_function('window.kesz');I=[]
    for t,n in((1.0,0),(2.03,0),(2.08,0),(2.3,0),(2.5,1),(2.5,2),(2.5,3),(2.5,4)):g.evaluate('([t,n])=>{szo(n);kep(t)}',[t,n]);g.screenshot(path='s.png',clip=dict(x=0,y=260,width=360,height=220));I.append(Image.open('s.png').convert('RGB'))
    g.goto('about:blank');g.goto('file:///home/claude/okl_intro/index.html');g.wait_for_timeout(4200);g.screenshot(path='v.png');g.click('#va');g.wait_for_timeout(4000);g.screenshot(path='v2.png');print(g.evaluate('document.documentElement.scrollWidth'));b.close()
o=Image.new('RGB',(720*3,440*4//1))
for k,i in enumerate(I):o.paste(i,(720*(k%2),440*(k//2)))
for k,f in enumerate(('v.png','v2.png')):v=Image.open(f).convert('RGB');v=v.resize((360,760));o.paste(v,(1440+360*k,0))
o.resize((1620,1320)).save('zb.png')
