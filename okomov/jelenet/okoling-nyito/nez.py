from playwright.sync_api import sync_playwright
from PIL import Image
T=[.1,.5,.62,.78,.9,1.0,1.1,1.25,1.5,1.85,1.95,2.02,2.05,2.12,2.25,2.55]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome');g=b.new_page(viewport={'width':400,'height':800},device_scale_factor=1.5);g.on('pageerror',lambda e:print('HIBA',e));g.goto('file:///home/claude/okl_intro/index.html#x');g.wait_for_function('window.kesz');I=[]
    for t in T:g.evaluate('t=>kep(t)',t);g.screenshot(path='s.png',clip=dict(x=0,y=270,width=400,height=230));I.append(Image.open('s.png').convert('RGB'))
    b.close()
w,h=I[0].size;o=Image.new('RGB',(w*4,h*4))
for k,i in enumerate(I):o.paste(i,(w*(k%4),h*(k//4)))
o.resize((w*4*3//4,h*3)).save('nez.png')
