# záró megszólalás: python3 veg.py nev kep.webp "ki" "mondat" "játék"
import json,sys
from PIL import Image
nev,kep,ki,mondat,jatek=sys.argv[1:6]
i=Image.open(kep).convert('RGB');w,h=i.size;n=round(h*9/16);x=(w-n)//2
k=f'okomov/klipek/film2/kezdo-{nev}.jpg';i.crop((x,0,x+n,h)).resize((1080,1920),Image.LANCZOS).save(k,quality=93)
p=f'''A natural, honest interview moment, filmed like a high-quality TV commercial. The person speaks directly to the viewer, looking straight into the camera the whole time.

{jatek}

The person starts speaking right at the beginning and says the sentence once, at a natural, fluent pace, with clear lip movements matching the words. Afterwards the lips are closed and the person keeps looking into the camera.

The language is Hungarian. The voice is that of a native Hungarian speaker with standard Hungarian pronunciation from Budapest, no foreign accent, word stress always on the first syllable.

The person stays on the same spot, normal, realistic size and proportions, the same distance from the camera. Nobody else enters. Static camera, no zoom, no pan, sharp background with only very slight natural movement.

Spoken dialogue in Hungarian, exactly this line and nothing else (the name only shows who speaks, do not read it aloud):
{ki}: {mondat}

Only quiet, natural background sound, no music. One continuous shot, no cuts.'''
json.dump({"mappa":"2. film – sok nyelv","tetelek":[{"nev":"video","op":"start","model":"muse","ar":"9:16","kep":k,"sec":4,"max":.16,"prompt":p}]},open(f'okomov/rendeles/f2-{nev}.json','w'),ensure_ascii=False,indent=1)
