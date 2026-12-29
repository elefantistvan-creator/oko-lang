Q=/home/claude/r_oko-lang/okomov/klipek
ffmpeg -y -loglevel error -i film.mp4 -i Banan_1_eszik.mp4 -i Banan_2_dob.mp4 -i Banan_3_ene.mp4 -i $Q/banan-film-4-homlok.mp4 -i k3.wav -f lavfi -t 26.84 -i "anoisesrc=color=brown:amplitude=0.05:seed=3:sample_rate=48000" -i $Q/banan-film-5-csatt.mp4 -i k5.wav -filter_complex "
[1:a]aresample=48000,atrim=end=8,asetpts=PTS-STARTPTS,acompressor=threshold=0.1:ratio=3:attack=2:release=80,volume=1.15,afade=t=out:st=7.94:d=0.06[a];
[2:a]aresample=48000,atrim=start=0.041667:end=4,asetpts=PTS-STARTPTS,volume=1.6,afade=t=in:d=0.04,afade=t=out:st=3.9:d=0.058,adelay=8000:all=1[b];
[3:a]aresample=48000,atrim=start=0.041667:end=6,asetpts=PTS-STARTPTS,volume=0.95,afade=t=in:d=0.04,afade=t=out:st=5.8:d=0.158,adelay=11958:all=1[c];
[4:a]aresample=48000,atrim=start=0.041667:end=4,asetpts=PTS-STARTPTS,volume=1.45,afade=t=in:d=0.04,afade=t=out:st=3.9:d=0.058,adelay=17917:all=1[d];
[7:a]aresample=48000,atrim=start=0.041667:end=5,asetpts=PTS-STARTPTS,volume='if(between(t,0.45,1.34),0.5,if(lt(t,1.9),0.8,1.3))':eval=frame,afade=t=in:d=0.04,adelay=21875:all=1[g];
[8:a]adelay=21875:all=1[h];
[5:a]volume=0.55,adelay=11917:all=1[e];
[6:a]lowpass=f=700,highpass=f=60,volume=0.10,aformat=channel_layouts=stereo[f];
[a][b][c][d][e][f][g][h]amix=inputs=8:normalize=0:duration=longest,atrim=end=26.833,afade=t=out:st=26.5:d=0.333,acompressor=threshold=0.08:ratio=3.2:attack=4:release=120:makeup=1,volume=2.5,alimiter=limit=0.85:level=0[o]" -map 0:v -map "[o]" -c:v copy -c:a aac -b:a 224k -movflags +faststart ../kuld/Banan_film.mp4
