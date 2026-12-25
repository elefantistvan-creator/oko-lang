import base64,time,os
from playwright.sync_api import sync_playwright
out='/home/claude/okomov/csettint/f';os.makedirs(out,exist_ok=True)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'])
    g=b.new_page(viewport=dict(width=1280,height=720)); g.on('pageerror',lambda e:print('ERR',e))
    g.goto('file:///home/claude/okomov/kezek/anim.html');s=time.time()
    for i in range(112):
        t=i/24;u=g.evaluate('t=>frame(t)',t)
        if t>=.5: open(f'{out}/{i:03d}.png','wb').write(base64.b64decode(u.split(',')[1]))
    print(time.time()-s);b.close()
