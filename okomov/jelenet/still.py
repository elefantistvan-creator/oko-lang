import sys,cv2,numpy as np
sys.path.insert(0,'/home/claude/okomov/csettint');sys.argv=['x']+sys.argv[1:]
import comp3 as c
def put(f,out):
    im=c.bg(int(f)/24).copy();o=cv2.imread(f'r{f}.png',-1).astype(np.float32);a=o[...,3:]/255;o[...,:3]*=a
    k=c.K*150*5/1080;M=np.float32([[k,0,c.CX-540*k],[0,k,c.CY-350*k]]);o=cv2.warpAffine(cv2.GaussianBlur(o,(0,0),.8),M,(1280,720),flags=cv2.INTER_LINEAR);A=o[...,3]/255;C=o[...,:3]/np.maximum(A[...,None],1e-3)
    c.over(im,np.clip(C,0,255).astype(np.uint8),A)
    if len(sys.argv)>2:c.spark(im,int(f)/24)
    c.over(im,np.clip(c.PF*(1-c.PIN)+cv2.blur(im,(41,41)).astype(np.float32)*c.PIN,0,255).astype(np.uint8),c.PA);im=c.grain(im,3);cv2.imwrite(out,im);return im
