import cv2,numpy as np
T47=np.tan(np.radians(47))
def nezet_hengerbe(im,yaw,PF,w,h,cy,a0):
    """perspektivikus kép (94 fok, horizont 0.43h) -> henger; a0=bal szél szöge"""
    H,W=im.shape[:2];F=W/2/T47
    x=(np.arange(w)+.5)/PF+np.radians(a0-yaw);y=(np.arange(h)+.5-cy)/PF
    X,Y=np.meshgrid(x,y);ok=np.abs(X)<1.2;X=np.clip(X,-1.2,1.2)
    mx=(np.tan(X)*F+W/2-.5).astype('f4');my=(Y/np.cos(X)*F+H*.43-.5).astype('f4')
    mx[~ok]=-9
    return cv2.remap(im,mx,my,cv2.INTER_CUBIC,borderValue=0),((mx>1)&(mx<W-2)&(my>1)&(my<H-2)).astype('u1')*255
def henger_nezetbe(p,yaw,PF,cy,a0,W,H,F,hy):
    x=(np.arange(W)+.5-W/2)/F;y=(np.arange(H)+.5-hy)/F
    X,Y=np.meshgrid(x,y);a=np.arctan(X)
    return cv2.remap(p,((a+np.radians(yaw-a0))*PF-.5).astype('f4'),((Y*np.cos(a))*PF+cy-.5).astype('f4'),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
