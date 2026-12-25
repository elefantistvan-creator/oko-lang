import cairosvg,cv2,numpy as np,re   # záró logókártya a docs/logo.svg vektoros logóból, kétszeres méretben
s=open('/home/claude/r_oko-lang/docs/logo.svg').read().replace('#FFFFFF','#14243A');s=re.sub(r'viewBox="[^"]*"','viewBox="0 -14 290 152"',s,count=1)
w,h=1164,648;lw=930;cairosvg.svg2png(bytestring=s.encode(),write_to='l.png',output_width=lw,output_height=round(lw*152/290))
l=cv2.imread('l.png',-1).astype(np.float32);c=np.zeros((h*2,w*2),np.uint8);r=136
cv2.rectangle(c,(r,0),(w*2-r-1,h*2-1),255,-1);cv2.rectangle(c,(0,r),(w*2-1,h*2-r-1),255,-1);[cv2.circle(c,p,r,255,-1) for p in((r,r),(w*2-r-1,r),(r,h*2-r-1),(w*2-r-1,h*2-r-1))]
a=cv2.resize(c,(w,h),interpolation=cv2.INTER_AREA);o=np.full((h,w,3),255,np.float32);y,x=(h-l.shape[0])//2,(w-lw)//2;al=l[...,3:]/255;o[y:y+l.shape[0],x:x+lw]=o[y:y+l.shape[0],x:x+lw]*(1-al)+l[...,:3]*al
cv2.imwrite('../muse/logo_hd.png',np.dstack([o,a]).astype(np.uint8))
