import sys,base64,time,subprocess;from playwright.sync_api import sync_playwright
def lap(p):
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']);g=b.new_page(viewport={'width':720,'height':1280});g.on('pageerror',lambda e:print('HIBA',e));g.on('console',lambda m:print(m.text) if m.type=='error' else None);g.goto('file:///home/claude/okomov/film11/i.html');return b,g
if __name__=='__main__':
    with sync_playwright() as p:
        b,g=lap(p)
        if sys.argv[1]=='k':
            for t in sys.argv[2].split(','):
                a=time.time();d=g.evaluate(f'kep({t})');open(f'k_{t}.jpg','wb').write(base64.b64decode(d.split(',')[1]));print(t,round(time.time()-a,2))
        else:
            t0,t1,ki=float(sys.argv[1]),float(sys.argv[2]),sys.argv[3];f=subprocess.Popen(f'ffmpeg -loglevel error -y -f image2pipe -c:v mjpeg -r 24 -i - -c:v libx264 -crf 16 -pix_fmt yuv420p {ki}'.split(),stdin=subprocess.PIPE)
            for i in range(round((t1-t0)*24)):f.stdin.write(base64.b64decode(g.evaluate(f'kep({t0+i/24})').split(',')[1]))
            f.stdin.close();f.wait()
        b.close()
