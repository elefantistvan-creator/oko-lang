# Gondolatbuborék: a mi rétegünk, nyelvenként csak a szöveg cserélődik
import cairosvg,cv2,numpy as np
from xml.sax.saxutils import escape
def buborek(W,H,sorok,cx,cy,bw,bh,fej,fs):
    # felhő: körök egy ellipszis mentén; a kis körök a fejhez vezetnek
    n=11;K=[(cx+np.cos(a)*(bw/2-bh*.2),cy+np.sin(a)*(bh/2-bh*.17),bh*(.29+.045*((i*7)%3))) for i,a in enumerate(np.linspace(0,2*np.pi,n,endpoint=False))]
    fx,fy=fej;sx,sy=cx-(cx-fx)*.45,cy+bh*.62;P=[(sx+(fx-sx)*t,sy+(fy-sy)*t,bh*r) for t,r in((.05,.115),(.48,.078),(.86,.05))]
    c=''.join(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{r:.0f}"/>' for x,y,r in K+P)+f'<ellipse cx="{cx}" cy="{cy}" rx="{bw/2-bh*.1}" ry="{bh/2-bh*.06}"/>'
    t=''.join(f'<text x="{cx}" y="{cy+fs*(.36+1.2*(i-(len(sorok)-1)/2)):.0f}" font-size="{fs}" text-anchor="middle" font-family="Nunito,Poppins,DejaVu Sans" font-weight="800" fill="#14243A">{escape(s)}</text>' for i,s in enumerate(sorok))
    svg=lambda b:f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}">{b}</svg>'
    ker=lambda b:cv2.imdecode(np.frombuffer(cairosvg.svg2png(bytestring=svg(b).encode()),np.uint8),-1)
    arny=ker(f'<g fill="#0a1a33">{c}</g>')[...,3];arny=cv2.GaussianBlur(np.roll(arny,int(H*.006),0),(0,0),H*.007)
    return ker(f'<g fill="#fff" stroke="#fff" stroke-width="2">{c}</g>{t}'),arny
def ra(im,b,arny,al=1.):
    o=im.astype(np.float32)*(1-.28*al*arny[...,None]/255);a=b[...,3:]/255*al;return np.clip(o*(1-a)+b[...,:3]*a,0,255).astype(np.uint8)
if __name__=='__main__':
    a=cv2.imread('../kuld/1_epitkezes.png');H,W=a.shape[:2]
    b,s=buborek(W,H,['Most kirúgott,','vagy megdicsért?'],560,430,860,330,(385,770),76);cv2.imwrite('../kuld/1_epitkezes_buborekkal.png',ra(a,b,s))
