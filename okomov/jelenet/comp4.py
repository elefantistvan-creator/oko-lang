import sys,cv2,numpy as np,subprocess
A0=sys.argv;sys.argv=['x'];import comp3 as c;sys.argv=A0
W,H=1280,720
def read(f):
    p=subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-f','rawvideo','-pix_fmt','bgr24','-'],capture_output=True).stdout;return np.frombuffer(p,np.uint8).reshape(-1,H,W,3)
def key(im):
    f=im.astype(np.float32);G=np.median(f[4:40].reshape(-1,3),0);d=f[...,1]-np.maximum(f[...,0],f[...,2]);D=G[1]-max(G[0],G[2])
    a=np.clip(1-(d-14)/(D*.86-14),0,1);a[a<.04]=0;fg=np.clip((f-(1-a[...,None])*G)/np.maximum(a[...,None],.05),0,255)
    fg[...,1]=np.minimum(fg[...,1],np.maximum(fg[...,0],fg[...,2])*.98)
    e=cv2.dilate((a<.97).astype(np.uint8),np.ones((7,7)))>0;lim=fg[...,2]+.6*np.maximum(fg[...,0]-fg[...,2],0)+6;fg[...,1]=np.where(e,np.minimum(fg[...,1],lim),fg[...,1]);return fg,a
def oko(im,frame,K=.66,x=655,y=218,cx=625,cy=372,al=1.):
    fg,a=key(frame);a=a*al;M=np.float32([[K,0,x-cx*K],[0,K,y-cy*K]]);p=cv2.warpAffine(fg*a[...,None],M,(W,H),flags=cv2.INTER_AREA);A=cv2.warpAffine(a,M,(W,H),flags=cv2.INTER_AREA);C=p/np.maximum(A[...,None],1e-3)
    env=cv2.blur(im,(61,61)).astype(np.float32);w=np.clip((1-cv2.GaussianBlur(A,(0,0),4))*A*.7,0,.25)[...,None];C=C*np.float32([.93,.95,.97])*(1-w)+env*w
    c.over(im,np.clip(C,0,255).astype(np.uint8),A)
def people(im):c.over(im,np.clip(c.PF*(1-c.PIN)+cv2.blur(im,(41,41)).astype(np.float32)*c.PIN,0,255).astype(np.uint8),c.PA)
def make(i,V):
    im=c.bg(i/24).copy();oko(im,V[i]);people(im);return c.grain(im,i)
if __name__=='__main__':
    V=read('../muse/B1.mp4');print(V.shape)
    if len(sys.argv)>1:
        cv2.imwrite('ell.png',np.vstack([np.hstack([cv2.resize(make(int(float(x)*24),V),(960,540)) for x in sys.argv[k:k+2]]) for k in range(1,len(sys.argv),2)]))
    else:
        p=subprocess.Popen(f'ffmpeg -y -loglevel error -f rawvideo -pix_fmt rgb24 -s {W}x{H} -r 24 -i - -i ../muse/B1.mp4 -map 0:v -map 1:a -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a copy -movflags +faststart ../kuld/Muse_Oko_a_jelenetben.mp4'.split(),stdin=subprocess.PIPE)
        for i in range(len(V)):p.stdin.write(cv2.cvtColor(make(i,V),cv2.COLOR_BGR2RGB).tobytes())
        p.stdin.close();p.wait()
