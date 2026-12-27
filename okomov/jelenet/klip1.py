import cv2,numpy as np,subprocess,fordul as f,kez
L=[f.K(n) for n in range(62)]+kez.kezek(f.kockak()+[f.K(n) for n in range(74,110)])+[f.K(n) for n in range(110,168)]
if __name__=='__main__':
    d=(len(L)-168)/24; print(len(L),d)
    p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','720x1280','-r','24','-i','-','-i','../../r_oko-lang/okomov/klipek/csent-1-v1-video.mp4','-filter_complex',
     f'[1:a]asplit[a][b];[a]atrim=0:2.9[a1];[b]atrim=2.9,asetpts=PTS-STARTPTS[b1];anullsrc=r=48000:cl=stereo,atrim=0:{d}[s];[a1][s][b1]concat=n=3:v=0:a=1[o];[0:v]format=yuv420p[v]','-map','[v]','-map','[o]','-c:v','libx264','-crf','15','-c:a','aac','-b:a','192k','-movflags','+faststart','../kuld/Csent_gombok_1_klip.mp4'],stdin=subprocess.PIPE)
    for x in L: p.stdin.write(np.clip(x,0,255).astype(np.uint8).tobytes())
    p.stdin.close(); p.wait()
