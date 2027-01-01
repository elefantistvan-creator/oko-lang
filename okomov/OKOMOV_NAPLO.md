# Okomov napló

> „Nem nézni akarom, hanem eszközt adni a kezükbe.” (István, 2026-12-25)

## Alapok (István, 2026-12-21)
1. Először magának: addig csiszoljuk, amíg neki jó. 2. A folytatás és a módosítás az alap. 3. Csak az változik, amit kért.
4. Tolmács AI az ember és a videós AI-k között. 5. Legegyszerűbb utasítás, legjobb eredmény. 6. Ha van szereplő, önmaga marad (nála Oko, másnál más vagy semmi).
7. Ellenőrzés fizetés előtt: kép, bélyegkép, aztán videó. 8. Tisztességes ár. 9. Előbb kiismerni, melyik AI mire képes.

## 2026-12-24 – 0.1, próbaműhely
- Egy oldal: kép négy modellel egymás mellett, abból klip (Muse Video 2, Kling 4.0), folytatás, módosítás, visszalépés.
- Kulcs csak a szerveren (Cloudflare Worker `okomov`), belépőkóddal, napi kerettel (`NAPI_KERET_USD`, 5 $). Listaárral számol.
- Oko képei a 3D-s modellből készültek (public/oko).
- Muse: valódi folytatás végpont, előző klip + Oko képei. Kling: nincs folytatás végpont, az utolsó kockából indul + Oko képei.
- A mezőneveket a szerver a fal.ai saját leírásához igazítja; amit a modell nem fogad, azt az oldal kiírja.
- Ál-fal.ai-jal kipróbálva (test/), élesben akkor még nem.
- A titkok (`FAL_KEY`, `OKOMOV_KOD`) a GitHubon vannak; csak új feltöltéskor kerülnek a szerverre.

## 2026-12-25 – első éles képek
- A fal.ai élesben megy: a taxis jelenetet mind a négy képmodell megrajzolta, együtt 0,20 $ (listaár, áfa nélkül).
- István választása: Grok Imagine 2.0 (finom árnyékok Okón, közepes kameratávolság).
- Tanulság: amit az utasítás nem mond ki, azt mindegyik modell hasonló sablonnal tölti ki (turistapár, zöld felső, taxi jobbra). A tolmács ezekre kérdezzen rá.

### István ötlete: előfizetés előbb, API felette
- A kép először egy meglévő általános AI-előfizetés keretéből készül; ha az elfogyott vagy nem elérhető, jön az API-kulcs, kiírt árral.
- Lehetséges út: a hivatalos Codex (ChatGPT) vagy Grok Build program István gépén, egy kis segédprogrammal. A Grok Build videót is tud. Nem hivatalos kerülőutat nem használunk.
- Még nincs kipróbálva. Előtte ellenőrizni: felhasználási feltételek, valódi keret.
- A képforrás legyen cserélhető darab, hogy a többihez ne kelljen nyúlni.

### Két külön irány, közös motor
- Saját műhely: költséghatékony, lehet barkács. Most csak ez épül.
- Mások által használt app: később, abból, amit a sajátján tanult. Csak API, előre látott ár, nulla beállítás.

### István terve: egy elfogadott fotó, a többi a háttérben
- A felhasználó egy induló fotót fogad el (szereplők, háttér, hangulat). Ebből és a leírásból a rendszer a háttérben megrajzolja a jelenet képkockáit, a videó ezek közé készül.
- Kiegészítés (Claude): ellenőr AI veti össze a kockákat a fotóval; videó előtt ingyenes képregény-lejátszás, hogy a történet is stimmeljen.
- Kling 4.0: kezdő- és zárókép, közte legfeljebb 8 kulcskocka. Muse-nál ilyet nem találtunk.
- Szabály: egy klip, egy történés. A változatosságot a vágás adja. A legolcsóbb modell, amelyik még pontos.

### Próbajelenet (kb. 26 mp, „mindenkori” Okoling videó)
1. Két turista térképpel, közepes kamera, homályos háttér; az egyik nem létező nyelven beszél, a kamera közelít. 2. A másik értetlenül csóválja a fejét.
3a. Felhőből Oko, a két ember hátrahőköl. 3b. Oko jobbra-balra néz. 3c. Csettint (ujjas kézzel; a képet István máshol csináltatja).
4. Visszatekerés (vágással, ingyen). 5. Ugyanaz angolul, értik egymást. 6. Okoling felirat.
- Próbánként egy változtatás, mindet ide felírjuk. Ha most nem megy: „még nem”, és új modellnél újra ezzel mérünk.
- Első lépés, pár cent: megmarad-e a két ember, ha az induló fotóból új jeleneteket kérünk?

### Csettintős próba (0 $)
- Oko nem AI: a saját 3D-s modellje ujjas kézzel, pontosan vezérelve, utólag a képre téve (felhő, nézés, csettintés, visszatekerés, hang). Forrás: `jelenet/`. Az AI-nak csak a két ember és a háttér marad.
- István javításai: laza, lelógó kéz a pantomimes helyett; a kezek fénye a fejhez igazítva.
- Mérés a videós AI-hoz: ugyanaz a klip háromszor; ha legalább kettő használható, érdemes folytatni, különben „még nem”.

### 0.2 (2026-12-25)
- Mintakép nélkül, csak leírásból is rajzol; „Ebből tovább” (az elkészült kép lesz az egyetlen minta) és képletöltés.
- Rétegek: élő utca (szabadon használható valódi videó, elmosva), két ember AI-val zöld háttér előtt, Oko 3D-ben, kameramozgás vágáskor. Oko a felhőből jön, taxi nem kell.
- Kieséses próba: a legolcsóbb képmodellel kezdünk; ha egy fotóból több jelenetben is megtartja a két embert, a drágábbakat ki sem próbáljuk.

### Három réteg próba (0 $)
- A két ember képe ChatGPT-vel készült (István előfizetése/fiókja, API nélkül), zöld háttér előtt; a kivágás tiszta. Oko mögöttük, közöttük, az utca elmosva, mozgó foltokkal. Forrás: `jelenet/comp3.py`.

### A módszer (István összefoglalása, 2026-12-25)
Az AI ott csúszik el, ahol sok eseményt kell összehangolnia, ezért részfeladatokra bontjuk, és mindegyikkel külön dolgozik:
1. **Oko-klip**, egyszer kell eltalálni, utána minden videóban ugyanaz: aggódva balra-jobbra néz, ötlete támad, flegma vigyorral csettint, a keze fent marad, közben visszateker a film. A felhő külön, ugyanígy egyszer.
2. **Utca:** mozgalmas életkép, bal oldalt járda a szereplőknek; a perspektíva számít, a háttér cserélhető.
3. **A két szereplő klipje:** pontos leírás, ha kell, köztes képekkel. Ez videónként új.
Az összeillesztést Claude végzi. Szabály: egyforma fény és szemmagasságú, álló kamera mindhárom rétegben; előbb Oko, a két ember ideje hozzá igazodik.
- Oko képei ChatGPT-vel (István Oko-lapja a mérvadó: gömbkéz, hüvelykujj és három ujj). A Claude-féle 3D-s Oko tartalék és mozgásminta.

### 0.3
- Saját kész képből is indul videó; egyszínű hátterű képet 16:9-re egészít ki.

### Első éles videó: Oko „B” rész (csettintés), Muse Video 2, 5 mp
- Elsőre jó. `klipek/oko-B-csettint-1.mp4`, 1280×720, 24 kép/mp. Indulókép: a kivágott gondolkodó Oko zöldön, mintakép nélkül, angol leírással.
- Oko végig ugyanaz marad, a zöld egyenletes, jól kivágható; csettintés kb. 2,85 mp-nél, a keze utána fent marad.
- Terv: az „A” rész (mosoly, jobbra-balra nézés) ugyanabból a képből indul, és visszafelé játsszuk le, így a kettő a gondolkodó pózban ér össze. Eltűnés = a megjelenés visszafelé.
- Ár: a listaár 0,40 $; a valódi levonást István egyenlegén még meg kell nézni.

### Oko „A” rész (érkezés), Muse Video 2, 4 mp
- Ez is elsőre jó: `klipek/oko-A-erkezes-1.mp4`. Visszafelé lejátszva: mosoly, jobbra néz, balra néz, gondolkodó póz; a „B” résszel a közös indulóképen illeszkedik.
- Összerakva, 9 mp (`jelenet/comp5.py`). A felhő még próbafelhő, helyére a Muse-füst jön (fekete háttér előtt), megérkezéshez és eltűnéshez is.

### Valós költség és 0.4 (2026-12-25)
- fal.ai egyenleg: 10,00 → 9,41 $. Négy kép 0,23 $, két Muse-videó (9 mp) 0,36 $, tehát a féláras akció él. Nano Banana valójában 0,06 $.
- A műhely már a valós árakat írja; január 1-től a Muse-videó magától listaárra vált.
- A felhő marad a saját (nem Muse) felhő, István szerint jó. Javítva: eltűnéskor felvillant egy kicsi Oko-fej.

- István vette észre: a „B” klipben a Muse kb. egy másodpercre laposra vágta a másik kéz alját. Javítva újrakérés nélkül (`klipek/oko-B-csettint-2-javitott.mp4`, ezt használjuk). Tanulság az ellenőrnek: a kezek körvonalát is nézni kell.

- Szereplők: harmincas városi turista (mustársárga dzseki, hátizsák, fényképezőgép, térkép) és a piros kabátos nő; indulókép: `klipek/ket-szereplo-zold.png` (ChatGPT). István kérése: olyan szereplő, akiben a nyelvtanuló magára ismer.

### Végleges forgatókönyv (István)
1. Nem értik egymást: a férfi halandzsázik és a térképre mutat, a nő is halandzsával, gesztusokkal jelzi, hogy nem érti. **Kész, elsőre:** `klipek/par-1-nem-ertik.mp4` (7 mp, 0,28 $).
2. Oko megjelenik, ők csodálkozva nézik (az 1. klip utolsó kockájából indul).
3. Oko gondolkodik, csettint; minden visszateker körülötte, ő a helyén marad, aztán eltűnik.
4. Ugyanaz elölről, angolul (az eredeti indulóképből): hol az Okopark? A nő a térképen mutatja: itt, ennek az utcának a végén.
5. Mindketten mosolyogva a kamerába néznek, Okoling felirat.
- Műhelyhez, következő frissítés: a 2. résznél látszódjon a kiválasztott indulókép is.

- 2. klip kész, elsőre: `klipek/par-2-csodalkoznak.mp4` (7 mp, 0,28 $). A film eleje a visszatekerésig összerakva: `jelenet/film.py`. Javítandó a végén: apró zöld pötty a kép jobb szélén, amikor a nő hátralép.

### A tolmács kérdései (István kérdéseiből gyűjtve)
- Mit csinálnak közben végig? („8 mp-ig csinálnak valamit?”) Hova néznek? Mi van a kezükkel?
- Mi az, ami közben nem változhat, és minek kell üresen maradnia?
- Magára ismer a szereplőben, akinek szól? (bácsi helyett turista) Hihető az öltözete azon a helyen?
- Hány dolog történik egyszerre? Ha több, külön klip.

### ELSŐ KÉSZ FILM: Okoling, 26 mp (2026-12-25)
- 3. klip kész, elsőre: `klipek/par-3-ertik.mp4` (8 mp, 0,32 $). A film: `jelenet/film.py`, záró logóval (`klipek/zaro-logo.png`).
- Öt Muse-videó, mind az öt elsőre használható, összesen 31 mp, 1,24 $ (féláras akcióval, áfa nélkül). A képek ChatGPT-vel, ingyen.
- István javításai útközben: turista a bácsi helyett, kéz alja, felvillanó kis fej, késő ijedség, Oko végig a szereplők mögött.
- Hátravan: igazi utca az elmosott próbaháttér helyére; a nő gyors kézmozdulatainál halvány zöldes szél.

- Új utca (Muse-kép, 1 cent): a próbaháttér azért hatott vászonnak, mert a látóhatár nem a szereplők szemvonalában volt. Kivágva: `klipek/utca-kezdokep.png`. **Szabály: a háttér látóhatára = a szereplők szemmagassága.** **A háttér nem homályos (István döntése): a homálytól körbevágottnak látszottak a szereplők.** A kivágás fűrészfogas éle kisimítva; a szereplők színe a háttér fényéhez igazítva.

- A film végén a pár plusz oda-vissza mozgást csinált (István vette észre), mert a hiányzó időt oda-vissza játszás pótolta. Most a mosoly lelassul, a felirat 2,5 mp-cel tovább látszik. **Szabály: hiányzó időt lassítással töltünk ki, nem oda-vissza játszással.**

- Feltűnőek voltak a rétegek (István): **közös kamera, közös fény, közös szín.** Kézi kamera finom lengése minden rétegen (a közelebbiek kicsit jobban mozdulnak), lágy árnyék a járdán, a szereplőkön fentről jövő fény, a kész képen egyetlen közös színezés.

- Élő utca (Muse, 10 mp, 0,40 $): elsőre 3 hiba (szellembusz, semmiből jövő ezüst autó, szétfoszló taxi). **Nem kellett újra fizetni:** az üres út és a járművek a klip saját jó kockáiból visszatéve (`jelenet/plate.py`, `utcajav.py`, `utcakesz.py`), 14 mp-re lassítva, az álló részek élessége az állóképről. **Szabály: hibás klipet előbb megnézünk, mi menthető, csak utána fizetünk újra. A „végig jöjjenek új autók” típusú kérés szellemeket szül.**
- A film videói összesen: 1,64 $ (áfa nélkül).

- István észrevételei az élő utcás változatra, javítva: (1) szürke sáv = a kivett szellembusz **árnyéka**; (2) a végén csak a pár mozgott, az utca nem; (3) pixeles logó; plusz a nő ujjainak zöldes széle. **Szabályok: ha tárgyat veszünk ki, az árnyéka is menjen vele. Kameramozgás mindig az egész képre. A logó vektorból (SVG), a kész képre, szemcse nélkül. Kimenet: Full HD.**

- Második utca (0,40 $), István ötlete: **csak az mozogjon, ami már a kezdőképen van, és minden maradjon végig a képen** (araszoló forgalom). Bevált: egyetlen hiba az első mp-ben (autó hajt ki a taxiból), István javaslatára levágva, a maradék 14 mp-re nyújtva. Ez van a filmben: `klipek/utca-2-araszolo.mp4`, `jelenet/utcakesz2.py`. Kezdőkép: `klipek/utca_kezdokep_szeles.png`.
- **Szabály: a hiba sokszor a klip elején van. Kérjünk 1-2 mp-cel többet, mint ami kell, hogy legyen mit levágni.**
- A film videói összesen: 2,04 $ (áfa nélkül).

- István: „Igen jó lett Barátom." Egy zavarta: elmosódott szélek az arcokon. A kivágás újraírva: minden peremponton a mellette lévő valódi szín (bőr, haj, kabát) adja a zöld arányát, így megmaradnak a hajszálak és éles az arcvonal.
- Következő darab: záró duma a pártól, a 3. klip utolsó kockájáról folytatva (`klipek/zaro_duma_kezdokep.png`).

- Záró duma kész, elsőre (Muse, 6 mp, 0,24 $): „Now we understand each other!" / „Thanks to Okoling!" (`klipek/par-4-zaro-duma.mp4`). Az előző klip utolsó kockájáról indult, a varrat nem látszik: **a folytatás így működik.** A kamera a két mondat között fordul, a logó a kimondott név végén ugrik be.
- **Szabály: kitalált szereplő ne mondjon ügyfélvéleményt („mi is ezzel tanultunk"), a mondat a történetből jöjjön.**
- A teljes film: 33 mp, Full HD. Videók összesen: 2,28 $ (áfa nélkül), benne a hibás utca is.

## 2. film: általános, többnyelvű reklám (Ildi ötlete, 2026-12-26)
- Öt rövid (kb. 4 mp) helyzet, ahol valaki nem érti, amit mondanak neki: építkezés (angol), konyha, szakács és mosogató (német), hivatal (olasz), Párizs, turista (francia), buszsofőr (spanyol). A gondolatbuborék a mi rétegünk: **egy film, nyelvenként csak a buborék és a felirat cserélődik** (magyar, román, lengyel…).
- Javasolt folytatás: Oko csettint (megvan), ugyanazok az emberek most azon a nyelven válaszolnak, amit eddig nem értettek, csoportkép, logó.
- **Méret: álló, 9:16** (István döntése). Buborék és felirat a kép közepe felé, mert alul és jobb szélen a platformok gombjai takarnak.
- Sorrend: először a csoportkép, abból jönnek a szereplők a jelenetekhez, hogy az arcok ugyanazok maradjanak.
- Műhely: mappák („Munkák"): a most folyó munka egy gombbal eltehető egy elnevezett mappába, semmi nem törlődik (`test/mappa.py`).
- Műhely: Álló/Fekvő választó a képnél, a videó a kezdőkép arányát veszi át; a 2. pontban látszik a kiválasztott kezdőkép (`test/allo.py`).

- **Végleges helyzetek (István, a tanulható nyelvek szerint):** 1. építőmunkás + főnök, angol; 2. konyhai dolgozó (nő) + főnök, német; 3. raktári dolgozó + főnök, olasz; 4. taxi utasa (fiatal férfi) + sofőr, francia; 5. szobalány + főnök, spanyol.
- Szereplőlap kész (ChatGPT, ingyen): `klipek/film2/szereplolap.png`, egyenként kivágva `1-epito … 5-szobalany.jpg`. Minden jelenet csak a saját szereplőjét kapja mintának.
- Mondatok (terv): Bring me the ladder, please! / Die großen Töpfe zuerst, bitte! / Queste scatole vanno in alto! / Il y a des bouchons, monsieur. / Toallas limpias, por favor. Válaszok: Got it, boss! / Alles klar, Chef! / Subito! / Pas de problème! / ¡Ahora mismo!

- 1. jelenet videó: az 1. felvételen felforduláskor megnőtt a munkás feje („funny", „completely lost" a leírásban); a 2. jó (`klipek/f2-1-epitkezes-v2-video.mp4`, 8–114. kocka, buborék a 60.-nál). **Minta a többihez: visszafogott, hétköznapi játék; külön kérni, hogy a méretek végig változatlanok; a főnök (István kérése) nem mosolyog, nem néz a kamerába, a végén kérdőn a dolgozó arcát nézi; csak a dolgozó néz ránk.** Összerakás: `jelenet/jelenet.py`.

- 2. jelenet kész, elsőre: `klipek/f2-2-konyha-v1-video.mp4`, „Bring mir bitte den großen Topf!", buborék „Topf… Az a mai menü?". István rendezése: a séf végig csak a nőt nézi kérdőn; a nő értetlen, néha a kamerába néz, mintha tőlünk kérne segítséget, és kifújja a levegőt. **Ez a minta a 3–5. jelenethez.**
- 3. jelenet kész: `klipek/f2-3-raktar-v2-video.mp4`, targoncás olasz kolléga (István ötlete), „Metti la scatola lassù, per favore!", buborék „Fel? Le? Vagy vigyem haza?". Az 1. felvétel mozdulatlan volt: **a „visszafogott játék" és a sok tiltás megbénítja a szereplőt. Ha mozgás kell, másodpercre lebontva kell leírni, mit csinál.**
- 4. jelenet kész: `klipek/f2-4-taxi-v1-video.mp4`. A srác a sárga taxi mellett áll Párizsban (István ötlete), „Je vous emmène quelque part, monsieur ?", buborék „Ismerem én ezt az embert?". A kép hatodjára lett jó: vezető a hátsó ülésen, hiányzó ajtóoszlop, szélvédőn kihajoló sofőr, jobbkormányos autó. **Szabály: autónál a leírás kevés, mintakép kell (István ChatGPT-képe: `film2/taxi-minta-istvan.jpg`). Balkormányos autónál a vezető oldala akkor néz felénk, ha a kocsi eleje balra áll.**
- 5. jelenet kész, elsőre: `klipek/f2-5-szobalany-v1-video.mp4`. Porszívózó szobalány, kosztümös menedzser, a háttérben kolléganő ágyaz (István rendezése), „Pon la ropa sucia en esta cesta, por favor.", buborék „Ropa Sucia? Ő melyik vendég?".
- **Sorrend (István): építkezés, konyha, taxi, raktár, szobalány.** A leggyengébb (taxi) középre.
- Befejezés: még nyitott, István gondolkodik. Eddigi döntései: nincs felhőből kipukkanó, csettintő Oko (az az 1. film ötlete), legfeljebb egy sarokban kacsint és lájkol; nincsenek megértett tárgyak (a néző nem érti az idegen kérést); lehet, hogy a szereplők telefont mutatnak fel az Okolinggal. A szobalány a végén elindul a porszívóval: hiba volt, de marad, mert vicces.
- **Befejezés (István ötlete), magyar változat kész:** a szereplők a saját helyükön, egyedül, a néző anyanyelvén mesélnek: „Nem értettem, mit kér tőlem a főnököm." / „Én csak bólogattam, aztán lesz, ami lesz." / „Rajtam egy egyszerű mondat is kifogott." / „Minden nap attól féltem, hogy hozzám szólnak, és nem értem. De…" / „…aztán jött az Okoling!" (a srác telefont mutat, ráközelítés, elindul az app). **Minden nyelvre csak ezt az öt klipet kell újra felvenni** (kb. 0,80 $ féláron, a kezdőképek megvannak: `film2/kezdo-veg-*.jpg`, `kezdo-v1-epito-hu1.jpg`), az öt jelenet közös.
- A Muse magyarul jól beszél (István szerint teljesen jó az akcentusa). A mondat utáni részt levágjuk.
- A telefon képernyője zöld volt, az app igazi nyitóképe került rá: `jelenet/appfelvetel.py` (a docs/ mappából veszi fel), követés és ráközelítés: `jelenet/veg.py`.
- István javításai: a taxis jelenet vége nem lassul; a szobalány mondata kiegészítve (`f2-veg-hu2-szobalany.mp4`). A buborékokon még változtatni akar. Kérdése: végignézik-e, és értik-e a lényeget (49 mp).
- **Végleges magyar buborékok (István jóváhagyta):** komolyabb, egyértelmű szöveg poén helyett: „Mit mondott? Nem értem…" / „Kért valamit, de mit?" / „Egy szót sem értek franciául." / „Hová tegyem? Nem értem, mit mond." / „Megint nem értem. Most mit csináljak?". A befejezésben nincs felirat (`FELIRAT` kapcsoló a `veg.py`-ban).
- Szöveget előbb a beszélgetésben mutatunk meg, csak jóváhagyás után kerül a filmbe.
- Kitétel után a megtartási görbét nézzük: hol görgetnek tovább, és aszerint cserélünk jelenetet.
- ÉRVÉNYTELEN (2026-12-30, István nem hagyta jóvá): ~~1 centes képjavítás külön kérdés nélkül mehet~~. Lásd: Munkarend.
- Összerakó: `jelenet/film2.py` (a buborékszövegek nyelvenként az `SZ` táblában). Átvezető: a buborék kitölti a képet, felhő alakú nyíláson jön a következő; a jelenet vége lelassul.

## A műhelyt Claude is kezeli (István kérése, 2026-12-26)
- Menete: magyarul megbeszéljük, Claude leírja, mi lesz a képen, melyik AI és mennyi; **fizetős tétel csak István „mehet"-ére indul**, a jóváhagyott ár a megrendelésben `max`.
- Technika: `okomov/rendeles/<név>.json` a main ágon → `okomov-rendeles.yml` → műhely → eredmény: `okomov/rendeles/kesz/<név>.json` és `okomov/klipek/<név>-<tétel>.png/.mp4`. A mezők leírása: `rendeles/futtat.mjs` eleje.
- Védelem: `max` fölött a szerver nem indítja el; ugyanaz a tétel kétszer nem fizet; a napi keret érvényes; a kulcs és a kód GitHub-titok, Claude nem látja. Próba: `test/rendeles.py`.
- A repó nyilvános: megrendelésbe és klipek közé magánjellegű kép ne kerüljön.

## Kedvcsináló sorozat: „A lepel" (2026-12-26)
- Miért: az app kb. 1 hónap múlva jön, a 2. film addig nem mehet ki. István kérése: Oko mint kabala, animációs mese, vicces, sejtelmes, gyors.
- Terv, hetente egy rész, ugyanaz a padlásszoba: 1. bekukucskál a lepel alá és lebukik (kész); 2. őrzi, de elalszik, a lepel magától megmozdul; 3. csapkodja, mert egyre hangosabban beszél alatta valami; 4. kacsint és lerántja, ott az Okoling.
- 1. rész: `klipek/lepel-1-v1-video.mp4` (elsőre, 0,28 $), kezdőkép `klipek/oko/kezdo-lepel-1.jpg`, Oko-minta a videókhoz `klipek/oko/film-mosoly.jpg`, `film-gondol.jpg`. Összerakás: `jelenet/lepel.py` (körzárás a szemére, „Hamarosan…", nyelvenként a `SZO` tábla).

## Miben más az Okomov (István jóváhagyta, 2026-12-26)
**„Máshol klipet veszel, és reméled, hogy jó lesz. Az Okomovval filmet rendezel."** Nem a géphez kell érteni, hanem ahhoz, amit látni szeretnél: visszakérdez és szól, mielőtt pénzbe kerülne; előbb a kép, aztán a videó; darabokból áll, egy mondat is cserélhető; a szereplő ugyanaz marad.

**Alapelv (István): „Mi figyelmeztetünk, de nem mi döntünk. A célunk, hogy sikerrel járjanak és visszatérjenek."** A tolmács szól a várható hibáról, még fizetés előtt, ad egy jobb javaslatot, és a felhasználó választ. Ha mégis az eredetit kéri, azt kapja.

## Hol csúsznak el az AI-k (a tolmács és az ellenőr tudása)
- **Ami a kezdőképen rajta van, az megmarad; ami menet közben úszna be (autó, busz, ember), abból szellem lehet, vagy eltűnik.** (István)
- Túlzó szavak („funny", „completely lost") eltorzítják a szereplőt; a sok tiltás megbénítja. Mozgást másodpercre bontva kérünk.
- Autónál mintakép kell, leírásból rossz helyre ül a sofőr, rossz a szerkezet.
- A hiba gyakran a klip elején vagy a mondat után van: ott vágni lehet, nem újrafizetni.
- Betűt, logót, buborékot, telefonképernyőt nem az AI rajzol, hanem mi tesszük rá.

## Jegyzet: „A csent gömbök" (István ötlete, 2026-12-27) – MÉG NEM KÉSZÜL, csak a „mehet" után

Álló 9:16, Reels/Shorts, 10 mp-nél hosszabb is lehet.

1. Oko háttal a kamerának matat a lepel alatt. Magához öleli a nyelvgömböket, és sunyin távozik jobbra.
2. Közben elejt kettőt: egy angolt és egy németet. Keményen, üvegesen pattannak a padlón, picit továbbgurulnak, kicsit eltávolodnak egymástól.
3. A nála lévő gömbök ugyanazzal az energiával világítanak, mint ami a lepel alatt van. Oko velük kilép jobbra.
4. A két földön heverő gömb fénye kihuny.
5. 1 mp múlva a lepel alatti energia teszlagömb-szerű, villámló, csapkodó, tapogató szálakkal megkeresi és feltölti a két gömböt. Megfelelő hang kell hozzá.
6. A gömbök feltöltődnek, és nem azonos sebességgel Oko után gurulnak, jobbra ki.

A gömbök: a borítóképnél vékonyabb üvegfal; a földön a zászló nem vízszintes, ahogy esik, úgy áll.

Megvalósítási terv (Claude): rögzített kamera, két klip; a 2. klip kezdőképe az 1. utolsó kockája. A gömbök már a kezdőképen látszódjanak (ami később jön be, szellem lesz). A villámokat és a hangot mi is rátehetjük kódból.

Pontosítás (2026-12-27 este): a 2. jelenet visszafogott. A lepel letakarja az erőt, csak a jobb alsó széle libben fel egy tenyérnyit; kis rés, túl erős fény, mély morajlás. Vékony szálak a padlón tapogatóznak, halkan. AMIKOR MEGTALÁLJÁK a gömböket, akkor erősödik meg az energia és a morajlás (a szálak megvastagodnak, a fény nő), feltöltés, majd vissza csendbe. A gömbök a földön maradnak.
Munkamegosztás: modell = 1. klip Oko lopása (elejtés nélkül), 2. klip a lepel széle, fény, por; mi = a két elejtett gömb 3D-ben, villámok, hangok. Kb. 0,55 $ + kezdőkép 1–2 cent.

1. klip kész (`csent-1-v1`, 0,28 $). Hiba, amit István vett észre: a hátulról induló Oko arca nem befordult, hanem előbukkant a kék felületen. Ingyen javítva (`jelenet/fordul.py`): a kimenő, valódi fordulás kockái visszafelé, csak a gömb felületén. TANULSÁG: ellenőrzéskor a fordulásokat MINDEN kockán nézni, nem minden tizediken. Hátulról induló alaknál a promptban a fordulás legyen külön mozdulat: „az arc oldalról gördül be, előbb a szemöldök, aztán az egyik szem".

KÉSZ az első teljes változat (2026-12-27 este, 17,4 mp, 30 kocka/mp): `python3 csent.py` (1. rész + hang1.f32), aztán `python3 csent2.py` (teljes film). Klipek: `csent-2-v1` (Oko, 0,36 $), `csent-3-v1` (lepel, 0,28 $); az első, elvetett Oko-klip `csent-1-v1` (0,28 $).
Tanulságok: (1) az első klip Okója „rossz" lett (lehúzott szemhéj, kis pupilla), mert a kezdőképen nem látszott az arca, és „sunyi" szerepelt a kérésben. István megoldása: az arc legyen rajta a kezdőképen. Oko SOHA nem sunyi: nagy, kerek szem, gyerekes huncutság. (2) A zászlók Okó kezében az anyanyelvek (magyar, román, ukrán, lengyel) + angol, német; arab nincs, mert nincs egy közös zászló. (3) Tárgyak fizikája, villám, fény, hang: saját számítás a klipre, a modell csak a szereplőt és a leplet adja. (4) 24 kockás klip 30-cal lejátszva = 1,25x gyorsítás kockavesztés nélkül.

Por (István vette észre): a kezdőképen lévő porszemeket a modell háttérnek veszi, végig állnak. `por.py` leszedi az álló szemcséket és lebegőket tesz be. TANULSÁG: a kezdőképre NE kérjünk port, szikrát, füstöt; azt utólag, mozgóként mi tesszük rá.

Légnyomás (István ötlete): `legnyomas.py`, a csattanáskor két lökéshullám a két gömbből, előtte beszippantás, felvert por, halvány levegő-torzulás, tompa ütés a hangban.

Facebook borító kész: `klipek/lepel-borito2-a.webp` (820×360 arányra vágva, 1640×720).

## Nem emberi szereplő (kabala, mesefigura) – szabályok (István felismerése, 2026-12-27)

Megfigyelés: az embert a modell szinte hibátlanul fordítja, mert a test részei összetartoznak (nyak, váll, kar, kéz). Egy test nélküli figuránál (Oko: gömb + két különálló kéz) ez hiányzik: a kéz ottmarad a levegőben, a hátulról sima gömbre pedig rárajzolja az arcot, ahelyett hogy befordítaná. Ahol az arc már látszott, ott ugyanez a figura szépen fordult. (Következtetés a saját klipjeinkből, nem mérés.)

1. Az arc a kezdőképen mindig látszódjon, legalább félig. Hátulról ne induljon.
2. Minden különálló testrésznek (kéz, farok, fül) legyen dolga, ne lógjon üresen.
3. Fordulásnál a kérésben külön szerepeljen, hogy a különálló részek a testtel együtt mennek.
4. A figura jellemző vonásait (Okónál: nagy, kerek, nyitott szem, nagy pupilla) minden kérés írja le, és tiltsa, ami elrontja.
5. Ellenőrzéskor a fordulást minden kockán meg kell nézni.

TEENDŐ az Okomovba: ha a felhasználó nem emberi szereplőt hoz, az Okomov magától ellenőrizze a kezdőképet ezekre (látszik-e az arc, van-e dolga a kezeknek), figyelmeztessen, és tegye bele a kérésbe a 3–4. pontot. Figyelmeztet, de nem ő dönt.

## Ötlet: szélesebb kezdőkép, „a függöny mögött vár" (István, 2026-12-27) – MÉG NINCS KIPRÓBÁLVA

Baj: ami nincs a kezdőképen, de később bejön (busz, ember), abból könnyen szellem lesz. Kivétel, ha látható dolog hozza be (Oko keze a gömböt).
Megoldás: a kezdőkép szélesebb, mint a kész film. A később belépő dolog már ott áll rajta, a kivágáson kívül; a modell csak elindítja, mi pedig kivágjuk a jelenetet. Haszna még: tiszta kilépés a képből, utólagos kameramozgás. Ára: kisebb felbontás (fekvőből vágott álló kép kb. 405 képpont széles), ezért csak annyival szélesítsünk, amennyi kell, vagy élesítsünk.
Próba (kb. 0,17 $, csak István „mehet" szavára): utca, a busz a képen kívül vár, a 2. másodpercben elindul és áthajt.
Az Okomovban: ha a leírásban „bejön / megérkezik / előkerül" van, és a képen nincs ott, szóljon, és ajánlja fel a széles kezdőképet.

### Munkaterület és forgatási terület (István döntése, 2026-12-27)

Két keret: belső = munkaterület (amit a néző lát), külső = forgatási terület (itt várnak a később belépő szereplők, kellékek). A forgatási terület nagyságát és a szükséges eszközöket NEM a felhasználó adja meg, hanem az Okomov segítője (az AI) számolja ki a leírásból:
1. ki/mi van jelen végig, mi lép be, mi lép ki, melyik oldalon, mikor;
2. mekkora hely kell a kereten kívül ezeknek (csak annyi, mert a felbontás fogy vele);
3. egy klip vagy több, mi kerüljön rá utólag (felirat, logó, por, fény, fizika);
4. a teljes helyszín képe a belső kerettel, ezen ellenőrzés és javítás (1 cent), csak utána videó.
Elv: „A hiba kerül a legtöbbe." A tervezés és a kép olcsó, az elrontott klip drága. Egy kész helyszínen több jelenet is forgatható.

### Modell: marad a Muse (István döntése, 2026-12-27)

Képben és hangban is teljesen elégedett vele, más videómodellt nem tesztelünk. „A sztori a lényeg."

### Ki Oko? (István, 2026-12-27)

Kb. 6–10 éves gyerek, de nagyon okos abban, amiben kell lennie. Gyerekes huncutság, semmi rosszaság; nem sunyi. Nagy, kerek, nyitott szem. Minden kérésben ez legyen az alap.

### Oko jelleme és nyelve (István, 2026-12-27) – ötlet, még nem készül

- Oko soha nem dönt, ezért nem is ronthat el semmit; megfigyelő, a döntés a másiké.
- Elsősorban nyelveket tud, és az Okolinget reklámozza. Emellett saját, teljesen ismeretlen „Oko nyelve" van, ami felirattal (fordítóval) érthető.
- Kapcsolható saját felirat: YouTube Shorts (több nyelv), Facebook Reels (fájlnév végén nyelvkód). Instagram és TikTok: nincs saját feliratfájl; ott égetett felirat vagy fordítás a hozzászólásban. A gépi feliratot kikapcsolni. (2026-12-27-én keresve)
- Javaslat (Claude): 30–50 szavas állandó szótár, minden szó mindig ugyanazt jelenti. Kipróbálandó: azonos hang minden klipben.
- Oko élete a közösségi oldalakon: külön szál az Okoling mellett, népszerűsítés, tanulás; nem életcél.

## Oko szabálya: nem beszél más appról (2026-12-27)

- István szabálya: Oko soha nem beszél más appról, se jót, se rosszat. Nem hasonlítgatunk („ez ezért jó, az ezért rossz"). Megmutatunk egy helyzetet, a néző eldönti, kell-e neki.

## Oko nyelve: sumér – JEGELVE (2026-12-27)

- István még aznap este jegelte: érdekes volt, de most nem megy tovább. Csak akkor vesszük elő, ha ő kéri.

- István döntése: Oko saját nyelve a sumér, felirattal érthető. Szótár: `okomov/OKO_SZOTAR.md`. Két hangvázlat: `okomov/hang/oko_hang.py` (1 puhább, 2 kisfiúsabb), a választás nyitott.
- Hogy hová illesztjük, még nyitott, István gondolkodik rajta. Claude javaslata (nem döntés): a nézőhöz a néző nyelvén beszél, magában, a padláson sumérul. Az Okoling tananyagába nem kerül.

## Alapelv: az előrelátás az Okomovban van (2026-12-27)

István célja: az is tudjon realisztikus videót készíteni, aki nem előrelátó. Ettől lesz más az Okomov. Máshol a felhasználó tanul meg jól kérni, itt az Okomov tanul meg jól kérdezni.

- **Előre szól:** ami később jön be, de nincs a kezdőképen, arra figyelmeztet, és megoldást ajánl.
- **Visszakérdez, de csak arra, ami számít:** üveg vagy gumi, törik vagy pattan.
- **Kiszámolja, amit a modell csak elképzel:** esés, gurulás, koppanás, fény, hang.
- **Átnézi a kész klipet,** és megmutatja a gyanús helyeket.
- Nem dönt a felhasználó helyett. Azt, hogy „ez nem az én figurám", csak a felhasználó látja.
- **Mozgáskészlet** (terv): újra használható, számolt darabok: esik, gurul, pattan, törik, fröccsen, világít. Minden film hagyjon egyet. Ma még nincs gombnyomásos készlet: az üveggömb (`okomov/jelenet/gomb.py`, `csent.py`) egyedi munka, abból lehet az első darab.
- Mire figyel a néző szeme (István megfigyelése az üveggömbnél): méret a távlat szerint, gurulási távolság, koppanás hangja, a gömb széle és a benne lévő zászló mérete.

## Lakásfilm: körbefordulás (2026-12-28)

- Nem okolinges, nem okós film. Egy pontból kb. 180 fokos körülnézés István látványtervei és HomeByMe-alaprajza alapján.
- Tanulság: a képkészítő szép, de a téralaprajzot nem tartja (elforgatta a konyhát 90 fokkal). Megoldás: **alaprajz → dobozmodell → a modell képe a vázkép → a képkészítő ráöltözteti a bútorokat.** Így elsőre pontos lett. Helyiségnél MINDIG az alaprajzot kérjük először.
- Menete (`jelenet/lakas/`): `ter2.py` (doboz, az alaprajz képpontjaiból, 1,37 képpont/cm), `sugar2.c` (vázkép), megrendelés `lakas-ket` (bal −49°, jobb +49°, 94° látószög), `lakas-varrat` (a fal vége középen), `korbe.py` (hengerre vetítés, összeillesztés, 14 mp-es fordulás, 60 kép/mp: 30-cal szaggatott, István vette észre). A varrat sima falra essen. Az átfedés hibája 0,04 képpont.
- Élő változat: `elet.py` (`Lakas_elo.mp4`): lombárnyék a napfoltokon, lengő növények, számolt hang (madarak hátulról, hűtőzúgás, ahogy elé fordulunk), folytonos forgási elmosás. Az árnyék színe a megvilágítatlan felület színe felé menjen, ne szürke legyen; sima falra ne tegyünk árnyékfoltot, piszoknak látszik.
- A fordulás számolt, modellvideó nélkül. A képek összesen 0,10 $.

## Kertfilm: dobozos sétából igazi videó (2026-12-28)

- István HomeByMe-felülnézete és 4 látványterve. Útvonal: kocsibeálló (a 3. kép nézőpontja, 1 mp állás) → út → fehér ajtó előtt balra → terasz mellett → garázs, grill → vissza a 2. pont felé, az autós kép látványánál megáll. Kőszegély, hinta és lépőkő nélkül. `jelenet/kert/kert.py` + `kert.c`, 29 mp.
- **Videóból videó (Muse `edit`) MŰKÖDIK:** a dobozos séta + egy fotószerű minta kezdőkép → a modell követi a kameramozgást, felöltözteti a kertet. Próba: `kert-proba-1` (4 mp), minta: `kert-indul-a`. A film kicsit gyorsabban halad a váznál, a gyorsan mozgó előtér lágy.
- Tudnivalók: a mintaképek neve `reference_image_urls` (javítva, a szerver átnevezi), egy klip 4–30 mp, a bemenő és a kijövő másodperc is fizet (listaár 8+8 cent, az akcióval várhatóan 4+4, az egyenlegen még nem igazolt).
- Az ár igazolva István egyenlegén: 4 mp = 32 cent, tehát az akció itt is él (4+4 cent/mp december 31-ig).
- **KÉSZ a teljes film elsőre:** `kert-film-1` (26 mp, 2,08 $), előtte 4 részkép (`kert-resz`, 4 cent) a 10., 15., 21. és 26. másodpercről. A minták időponttal szerepelnek a leírásban („Second 13 to 18: @Image3"). A hang nagyon halk (−37 LUFS), +12 dB kell.
- István véleménye: tetszik, minimális hibák. 1-2 dolog eltűnik menet közben; **gyors irányváltásnál elmosódik a kép** (a sétában 47 fok/mp volt a leggyorsabb fordulás, 24 kép/mp mellett). Szabály a következő dobozos sétához: fordulás legfeljebb kb. 25 fok/mp, forduláskor lassabb lépés, az időt az egyenes szakaszokon hozzuk be.
- Az eltűnő kaspó oka (István vette észre): az induló mintaképen a jobb oldali oszlop BAL oldalán áll, a dobozmodellben és az ajtós részképen a JOBB oldalán. A modell a kettő között átugrasztotta. Szabály: fizetés előtt minden mintaképet össze kell vetni a dobozmodellel, tárgyról tárgyra (kaspó, lámpa, szék, növény), és egymással is. Az induló mintakép is a vázhoz igazodjon, ne az eredeti fotóhoz.
- István megfigyelése: kétféle film van. Vagy a tartalom mozog (Oko, gömbök), vagy a kamera a tartalom körül (lakás, kert). A másodiknál a térkép a kezdőkép.
- **Bevált út: felülnézet → dobozos séta → jóváhagyás → részképek → egyetlen videó.** Amit a modell mégis átírt: a garázs oszlopa téglaoszlop lett, a garázs vége árnyékosabb, a háttérfák mások.

## Oko-film: „A tábla" (2026-12-28, István ötlete)

- Ugyanaz a padlás. Balra a lepel, alatta az energia; jobbra iskolai tábla, a jobb oldala felénk. Oko krétával ír: **Jaj! – Ouch! – Aua! – Ahi!** (a szó Claude ötlete, István elfogadta).
- Menet (István): magyar szó, ránk néz tanárosan, kérdőn: felhúzott szemöldök, fejbiccentés kicsit felfelé (nem mosoly). Angol gömb gurul, közben felírja, kérdő nézés. Német gömb ugyanígy. Az olasz szó már leírva, amikor a gömb gurulás közben **megáll, megcsípi Okót egy nyalábbal, és gyorsan elgurul**; Oko ijedten megfordul és felkiált: „Ahi!".
- Kéz: karja nincs, csak négyujjas kéz. **Oko balkezes** (István): a BAL kéz ír (hátulról látszik, a hüvelykujj a kréta alatt, jobbra lent), a jobb kézben pálca (hüvelykujj felül). Kéz-ellenőrzés: egy képen egy bal és egy jobb legyen.
- A gömbök a lepel alól a **jobb alsó sarokba** gurulnak, közeledve egyre nagyobbak (nem a tábla alatt).
- Kezdőkép: `klipek/oko/kezdo-tabla-1.jpg`. Modell: Oko mozgása. Mi számoljuk: gömbök, fénycsík, nyaláb, krétabetűk, hang. KÉSZ (12 mp, 0,48 $ + képek 8 cent): klip `tabla-film-1`, összerakás `jelenet/tabla.py` és `tabla_hang.py`, kész fájl `Oko_a_tabla.mp4`.
- 2. változat István kérésére (ingyen): a lepel széle felemelkedik, alóla kék fény, a gömb mögüle bújik ki, a szél visszaesik; kékebb, több szálú csík felszálló kék szikrákkal; a jobb alsó sarokban a csípésnél benőtt „póklábat” az első kockák padlójával takartuk. Szabály: ami valahonnan kijön, az mozdítsa meg, ami eltakarta.
- Ismert hiba a klipben: az ijedtségnél a kréta átkerül a jobb kezébe, a pálca rövid időre eltűnik.
- Tanulság: ha a leírás azt kéri, hogy a kréta ne hagyjon nyomot, a tábla üres marad, és a kéz mégis valódi írómozdulatot végez, soronként lejjebb. A betűket a krétahegy kockánként kimért útjára illesztettük. Időpontos leírást a modell tizedekre betartotta.

### „A tábla", 3. változat (dec. 28. este)
- István kérése: padlás, tehát szálló por, holdsugár, amiben a szemcsék fényesebbek, és egy gerendáról leereszkedő pók, ami az ijedtségre gyorsan felmászik. „Realisztikus szerű legyen, amennyire lehet."
- Megjegyzése munka közben: **„Ne vidd túlzásba, csak egy apró részlet."** A hangulati elemek kicsik maradnak, Oko a főszereplő.
- Számolva készült, ingyen: `jelenet/tabla_hangulat.py`. A pók (keresztespók) szőrszálanként rajzolódik, kockánként 9 mp, a film 20 perc: ezt előre meg kell mondani, vagy gyorsabbra írni.

## Oko világa: nevek és a szilveszteri film (2026-12-29)
- **Ene** = a takaró alatti kék energia. **Poko** = a pók (pók + Oko), állandó szereplő lesz. Később talán egér is.
- Vicces filmbe mindig kerüljön egy kis tanítás; az „egyszeri ember" is értse, nyelvtudás nélkül.
- Kipróbálandó (István ötlete): két szál egy filmben. Amíg Oko lassít, Poko csinál valamit. Szabály csak a teszt után.
- TikTok, „Pssz" (10 mp): átlag 4,77 mp, végignézte 9%. A „Csent gömbök" 17 óra alatt 543 néző.
- „A tábla" átcsúszik januárra. **Következik: szilveszteri film, kb. 15 mp** (István nyers sztorija): Oko Ene-n ül, ujjain gyorsan visszaszámol 3-tól; 0-nál kis visítós rakéta megy a jobb felső sarokba (elviszi a szemet); Oko megpördül, fején csúcsos sapka, szájában síp, belefúj; takaró emelkedik, sok golyó gurul ki, Ene kéken izzik, óriási tűzijáték a padláson; a golyók a padlón kirakják: 2027, kék izzás, felszálló szemcsék; végén konfettieső a tetőről; Oko tátott szájjal, ragyogó szemmel nézi. A golyókról még ír.

- **Próbák ingyen, számolva** (`jelenet/unnep/`): tűzijáték + konfetti, majd 41 zászlós golyó, 10 nagy robbanás a golyókból kilőve, a padlón lángoló 2027. Munkamegosztás (István): a takaró emelkedését és Ene fényét a Muse csinálja, a golyókat, tűzijátékot, számot, konfettit mi. A TikTok felirata miatt a szám nem kerülhet túl alacsonyra.

- **2. próba (István kérései):** a 2027 a padló perspektívájában fekszik, jobbra lejt és nő (a deszkák szögében teljesen elfektetve olvashatatlan volt, ezért kompromisszum); összetett rakéták (kétszínű, gyűrűs, kétszer robbanó, pálma, színváltó); Poko zsinórral tartja a konfettis zsákot, rángatja, a végén elengedi (`poko.py`); arany görögtűz az ablak fölötti gerendáról.

### Oko szilvesztere – kész (dec. 29.)
- 15,8 mp, 1080×1920. Költség: képek 0,04 $, videó 0,60 $ (4 + 11 mp, elsőre jó). Kezdőképek: `klipek/oko/kezdo-szilv-1/2.jpg`; számolás: `jelenet/szilveszter/`.
- A Muse a visszaszámlálásból kihagyta a „2"-t: a mutatóujj másolatával kockánként pótoltuk (ingyen).
- A vágás a pördülés elmosódásában tűnik el. A vége optikai áramlással 1,6-szor lassabb, hogy a konfettire maradjon idő.
- A robbanások színe és ideje a Muse fényeihez igazítva. Oko arca elé semmi nem kerülhet: a gömbjét kockánként követjük (`kovet.py`), a szikra és a konfetti mögötte megy, a rá eső fény korlátozott.
- „Wow!" és „Húúú!" a Muse-tól; alattuk a robbanások halkulnak.

- **Újrakezdve (István): „Olyan, mintha egy szoknyás néni lenne."** Oko Ene tetején, párnával, együtt pörögve: a takaró a testének látszott. **Szabály: Oko soha nem ér Enéhez, nem ül rajta, és nem lebeg pontosan fölötte; csak Oko pördül.** Új hely: Enétől jobbra, a láda előtt, réssel (`kezdo-szilv-3/4.jpg`, 4 cent).

### Oko szilvesztere, 2. változat (dec. 29. este)
- Oko Enétől jobbra, a láda előtt lebeg; Ene nem mozdul, csak az alja emelkedik. Videó 0,60 $ + képek 0,04 $. 15,3 mp.
- Ingyen javítva: 3-2-2 számolás (egy ujj elvéve), mérges pillantás a pördülés előtt (kivágva), a szájából jövő fénykúp (háttérrel pótolva; a kérésben a „kék fény alulról" okozta), a takaró árnyékolása követi az emelkedést.
- Tanulság: a „bright blue light from the floor shines on his face" helyett: „no light beam in the air". A mérges arcot külön tiltani kell („never angry, eyebrows never frown").

### Muse vagy mi? Próba (dec. 29., 0,20 $, `klipek/szilv-muse-1-1.mp4`)
- Ugyanaz a jelenet teljesen Muse-ból: üveggolyó, tűzijáték, görögtűz szebb, mint a számolt. Hibái: a zászlók gurulás közben átváltanak, a rakéták nem a golyókból indulnak, 4 mp-nél kiürül.
- István: a Muse grafikailag jobb, erre tervezték; a realisztikusság önmagában nem hoz nézési időt; ilyen összetett filmet a Muse egyedül csak sok hibával tudott volna. **Irány: a kettő tudását kombináljuk.**
- Munkamegosztás: Muse = látvány (tűz, füst, üveg, szövet, Oko játéka); mi = pontosság (betű, szám, zászló, időzítés, Poko, javítások).

## Következő film: Poko, a lendülő pók (terv, dec. 29.)
- István sztorija: Oko jobbra alszik (horkol, csorog a nyála, álombuborék). Poko balról, Ene mögül besurran a takaró alá; Ene kidobja, kék energiával feltöltve; hálót vet a gerendára, háromszor átlendül, a negyediknél lendülés közben kialszik az energia, hálóstul lezuhan, kis pukkanás; Oko álmosan, értetlenül felébred.
- Javaslat (még nem döntött): az álomban birkák számozva, egy / two / drei / quat…, Poko lendüléseivel egy ütemre; a végén Oko: „…cinque?" A legnehezebb a lendülő Poko, előbb ingyenes próba.
- **Nagyobb padlás:** hátrébb lépett kamera, négy keresztgerenda (`klipek/oko/padlas-hold-a.jpg`, `-b.jpg`; 4 cent). István rajzolja be Poko útját.
- **Szabály innentől (István): a hold kékes fénye rávetül a lepelre** (jobb oldala kékes, bal oldala a lámpástól meleg, árnyéka balra).

- **Poko útja István rajzából (1080x1920 képpont, `padlas-hold-b.jpg`):** somfordál (205,1390)→(145,1470)→be a lepel alá (215,1450); fél mp; Ene kidobja (292,1455)→(247,1612); megrázza magát, sétál (100,1460)-ig, megáll; háló a 2. gerenda aljára (170,635), felhúzza magát (157,755)-ig; új háló, lendül (320,820)-on át (420,745)-ig; új háló, lendül (545,828)-on át a leghátsó gerenda tetejére (620,765); végigsétál (762,735)-ig; visszalendül balra (705,887)-en át, energia fogy; (635,838): kialszik, pörög, háló rátekeredik; Ene mögé esik (380,1118), halk zörej a kacatok közt. „Fülelős" film: zene nincs, csak halk hangok.
- **Alvó Oko** (`alvo-4.jpg`, képek 8 cent; a nyál a száj alsó sarkából folyik, a két tenyér egymáson, imádkozó formában, a kezet nagyított kivágaton javítva és visszaillesztve): oldalára dőlve, arca két egymásra tett kezén, csíkos kis matracon, jobb elöl. Az első képen karokat kapott, külön tiltani kell.

## Poko-film: ingyenes 3D mozgáspróba (2026-12-29)

- István döntése: 20–25 mp-es, kerek történetek, magunknak; nem a nézett másodpercekre dolgozunk.
- Új eleje: Poko előbb Okóhoz somfordál, megpiszkálja, Oko moccan, Poko megdermed, majd iszkol Ene lepele alá.
- A lendülés pókember-filmes (mély, gyors ív, szaltó a holtponton, új háló), István rajzpontjai csak az útvonalat adják.
- Kód: `okomov/jelenet/poko/` (poko3d: 3D keresztespók; mozgas: út, járás, lendülés; film: háló, izzás, árnyék, lepel; hang). Futtatás előtt: `gcc -O3 -march=native -ffast-math -shared -fPIC gomb3d.c -o gomb3d.so -lm`, ugyanígy `raj.c`. Alapkép: `okomov/klipek/oko/alvo-4.jpg`. Hossz 21,4 mp.
- Idők: bökés 5,2 és 5,5; dermedés 5,7–7,0; bebújik 9,0; kilövés 9,5; első háló 12,3; gerenda 16,1; utolsó lendülés 17,5; kialvás 18,65; zörej 19,5.
- Helykitöltő még: Oko moccanása, horkolása, a lepel emelkedése (ezt a Muse játssza majd). Videórendelés NEM ment, Oko része (álom, ébredés) nincs meg.

## Szabály: előbb Oko, utána Poko (István, 2026-12-29)

- Sorrend minden filmnél: 1. Oko mozgása és reakciói megírva, 2. a Muse megcsinálja (Oko, lepel, látvány), 3. a számolt részek (Poko, háló, feliratok, hangok) ehhez igazodnak. Fordítva utómunka lesz belőle.

## A vázlatunkat a Muse kidolgozza: bevált (2026-12-29)

- István ötlete: a mi mozgó vázlatunk (3D Poko, lepel, Oko) megy be, a Muse `edit` egységes képpé dolgozza ki. Próba: `poko-proba-1` (7 mp, 0,56 $), vázlat: `klipek/poko-vazlat-1.mp4`. Útvonal, időzítés, kamera nagyjából maradt.
- Tetszett: Oko cuppogása (`film.py` szaj()), Poko dermedése, kék szikrázása. Az elmosódás repülés közben nem zavaró.
- JAVÍTANDÓ: a lepel nem szállhat el, Ene csak kiköpi Pokót: a teteje a helyén marad, csak a bal alsó széle lebben. Oko a cuppogás után nyál nélkül alszik, az arca maradhat a Muse-féle, de a feje lélegezzen láthatóan.
- Méret: Poko hátrafelé kisebbedjen (nem nagyítjuk).
- Terv: a próba jó eleje (kb. 5 mp) marad, onnan külön rendelés, a vázlat háttere a Muse utolsó jó kockája, hogy illeszkedjen. A háló és a lendülés még nincs kipróbálva.

## Poko-film 1. változat kész (2026-12-29, 24,9 mp)

- Összerakás: `jelenet/poko/ossze.py`. 0-4,9 saját vázlat; 4,9-8,9 Muse (`poko-proba-1`); 8,9-24,9 Muse (`poko-film-1-vege`), benne 17,7-21,3 között a saját kép.
- Muse-hibák: az elején Poko majdnem kétszer akkora, szőrös tarantula lett (nem használtuk, 0,40 $); a zuhanás előtt kitalált fonalak és korai törmelék; porfüst a mennyezetig. Mind ingyen cserélve a saját képre.
- Tanulság: ha a vázlat háttere már kész Muse-kép, a Muse szinte változatlanul visszaadja (Poko, háló, lendülés ugyanaz). A „same timing” miatt Oko állóképeinek áttűnését is lemásolta; pislogást mi tettünk rá (szemhéj-takarás, `ebred()`).
- István kérései: a háló alig látszó, nem világító szál; zuhanáskor apró törött darabok hullnak szét.

- **Ellenőrzési szabály:** a Muse-eredményt mindig a TELJES képen, különbségtérképpel vessük össze a vázlattal. (A felső gerendán egy második pókot talált ki, István vette észre, mert az ellenőrző képeken a tető le volt vágva.) Fent mostantól végig a saját kép van.
- István: Oko ébredése nem folyik össze, külön reakciók egymás után. Javaslat: az ébredést a Muse csinálja meg az alvó képről, nyitott szemű állóképek nélkül.

## Poko-film 2. változat: folyamatos ébredés, lebegő por (2026-12-29, 25,7 mp)

- Oko ébredése: Muse `start` az alvó képről (`poko-ebred-3`, 5 mp, 0,20 $), nyitott szemű állóképek NÉLKÜL. Az arcjáték folyamatos lett, de Oko közben 2,4-szeresére nőtt. `kivag.py` kivágja (kör/ellipszis + kezek), visszakicsinyíti a helyére; üres matrac: `poko-matrac-1` (0,01 $). KÖVETKEZŐRE a leírásba: „the ball keeps exactly the same size, no close-up”.
- Por: `ossze.py` poros(): az alapképbe fagyott szemcsék le, `por.py` lebegő pora rá. ELLENŐRZÉS MINDEN FILMNÉL: áll-e a por.

## Poko-film 3. változat: az energia látszik és hallatszik (2026-12-29, 26,5 mp)

- István: nem érződött, hogy Poko feltöltődik és hogy elveszti az energiát. Ötletei: feltöltő hang a lepel alatt, utánanyúló energianyalábok kidobáskor, robbanásszerű fellángolás a kialvás előtt.
- `energia.py`: a kész kockára rakott fény (ero(t) = pillanatnyi erő): kisülések, lökéshullám a padlón, fénycsóva lendüléskor, gyülemlés 17,55-től, robbanás TR, három gyengülő fellobbanás, füst. A lepel alatti rész 20 kockával hosszabb. Hang ugyanebből az ero(t)-ból, `tolt.wav` a feltöltődés.
- A robbanás hangja ne legyen erősebb a zörejnél, mert Oko a zörejre ébred.

- 4. változat = KÉSZ: az első másodpercben Poko árnyéka a lepel elejére esett, úgy hatott, mintha átlátszana; javítva. A kész film: `okomov/klipek/poko-film-kesz.mp4`. Muse-költség összesen kb. 2,5 $.

## Kiteszés (István, 2026-12-29 este)

- Szilveszteri: december 31. délelőtt (nem 30-án éjjel). „A tábla”: január 3-4. Poko-film: elfogadva („szuper lett”), napja még nincs.

## Oko világa: irányok (István, 2026-12-29 este)

- Az Oko-videók külön kis sorozat, saját örömre, heti 1 rész, akkora, amekkora a történetnek kell. Az Okoling-reklám ettől külön megy.
- A videóban és a leírásban a póknak NINCS neve, a „Poko” csak belső név. A leírás ne magyar legyen.
- Szakaszok: 1. Oko és a pók vicces riválisok, benne egy kis dráma a póknak; 2. hűvös barátság; 3. ekkor jön az egér, feszültségnek. Mindenki a saját dolgát teszi.
- Ene titok marad: energia, erő, jó és bölcs. A lepel talán soha nem kerül le róla. (A lepel tehát egyik filmben se szálljon el.)
- Később: Oko bemutatkozó videója, talán Ene is sorra kerül; a padlás új helyszínekkel bővülhet.

## ALAPELV: a felhasználó rajzolhat is a képre (István, 2026-12-29)

- Nem csak írhat, hanem rárajzolhat a kezdőképre: útvonal, színekkel jelölt szakaszok, körök a fontos pontokon, mellé elmeséli, mi történik ott. A tolmács a rajzot és a mesélést együtt érti, és visszakérdez, ahol nem egyértelmű („a gerenda aljára tapad, vagy a tetejére lép?”).
- Honnan jött: Poko útja. István színes rajzából pontosan ki lehetett számolni a háló tapadási pontjait; szavakból nem ment volna.
- Mi van már: Kling és Runway „Motion Brush” (elem kijelölése + útvonal húzása). Ott csak „innen oda” van, történet és visszakérdezés nincs.

## Oko-film: „Banán" (István ötlete, 2026-12-29 éjjel)

- Tábla két oszlopban, 8 nyelv: IT banana, DE Banane, FR banane, PL banan / RO banană, UA банан, HU banán, GB **?**. Arab, török, spanyol szándékosan nincs (más a szó).
- Oko jobb kézzel banánt majszol, bal kezében az angol zászlós gömb; néz, gondolkodik. Megeszi, a héjat lazán átdobja a feje fölött. A héj Ene közelébe esik, Ene beszippantja (a lepel széle emelkedik), energiarobbanás (a lepel emelkedik, de RAJTA MARAD), banánsárga kockák: szétszórva, de sorban olvashatóan BANANA. Oko odanéz, a homlokára csap.
- Kép kész: `klipek/oko/banan-tabla.jpg` (alap: `banan-kep-1-b`, 3 cent; szöveg, zászlók, gömb, holdfény: `jelenet/banan/tabla.py`; betű: Caveat 700, @fontsource/caveat).
- Munkamegosztás: Muse = majszolás, gondolkodás, dobás, homlokcsapás (közelről, külön); mi = tábla, zászló, kockák, energia, por. Muse-ár jan. 1-től duplája.

- Kép elfogadva. Pontosítás (István): Oko tényleg megeszi a banánt, falatonként fogy; az utolsó falat után a héjat a SAJÁT jobbjára, maga mögé dobja (a képen balra, Ene felé), ott szippantja be Ene. A homlokára a felszabadult jobb kezével csap, a gömb a balban marad.

- 1. klip kész, elsőre: `klipek/banan-film-1-eszik.mp4` (8 mp, 0,32 $), kezdőkép `oko/banan-ures.jpg` (üres tábla, fehér gömb). Szöveg és zászlós gömb rá: `jelenet/banan/klip1.py` (a gömböt kockánként követi). Az „exactly the same size” mondat bevált, Oko nem nőtt meg. Terv: 2. dobás 4 mp, 3. nyalábok, csend, robbanás 6 mp, 4. homlokcsapás 4 mp; mindegyik az előző utolsó kockájáról indul.

- 2. klip kész: `klipek/banan-film-2-dob.mp4` (4 mp, 0,16 $). A Muse szempillát és pirosítót tett Okóra; levéve: `jelenet/banan/pilla.py`. MINDEN Oko-leírásba: „no eyelashes, no blush, no makeup, plain smooth eyelids”. A 3. klip kezdőképe: `oko/banan-3-indul.jpg`.

## Banán – 3. klip (Ene) kész
- Muse 6 mp, 0,24 $: csápok, beszippantás, csend, robbanás elsőre jó; a lepel fent marad. Eddig a film 0,75 $.
- Mi (ingyen): sárga BANANA kockák (`kocka.py`), tábla + zászlós labda + kopogás (`klip3.py`), szempilla-tisztítás.
- Tanulság: villanáskor a tábla is megvilágosodik, a fix fényküszöb eltünteti a feliratot; a megvilágítást előbb le kell vonni. Kockának kell érintkezési árnyék, de a kék fényben nem.
- Hátravan: 4. klip (Oko odanéz, homlokára csap; 4 mp, 0,16 $, „mehet" után), por az egész filmre, hang összehangolása.

## Banán – kész film (2026-12-30)
- 21,9 mp, 525 kocka: `okomov/klipek/banan-film-kesz.mp4`. Muse összesen 0,91 $ (kép 0,03 + 0,32 + 0,16 + 0,24 + 0,16). Mind a négy klip elsőre sikerült.
- 4. klip: a kockák benne voltak az induló képben, ezért Oko valóban végigolvassa őket; utána a saját éles kockáinkat visszatettük fölé.
- Tanulság: finom mimika is megy a Muse-nak, ha egy klipben egy cselekvés van és testmozgással írjuk le (szem lecsúszik, végigfut, megfagy, kéz a homlokra).
- Összerakás: `ossze.py` (kép, por), `hang.sh` (hangszint, padláscsend, kopogás).

## Banán – 5. rész, csattanós vége (István ötlete)
- Ene visszadobja a héjat Oko fejére, az lecsúszik a padlóra; Oko fintorog, aztán szégyenkezve nézi. Zárókép: héj a földön. Muse 5 mp, 0,20 $, elsőre jó.
- A film 26,8 mp, 644 kocka, összesen 1,11 $. Saját csattanás és puffanás: `csatt.py`; a kitörés hangját levettük, hogy a csattanás legyen a leghangosabb.
- A héj bevezetve (eldobja) és kifizetve (visszakapja): ez adja a poént.

## Megjelenés (István, 2026-12-30)
- Szilveszteri: dec. 31. délelőtt. A tábla: jan. 3-4. A mai munka (Banán): január, pontos nap még nincs. A Pokós film napja is nyitott.

## Oko-filmek: szabályok és ötletek (István, 2026-12-30)
- Minden film önálló, előzmény nélkül is kerek. Nem sorozat, nincs visszautalás, amit ismerni kellene.
- A lepel alól csak fény jöhet (és amit Ene kidob); alak, árnyék, körvonal soha. A kék csík mindig ott van, nappal is.
- Ablak-ötletek: holló vagy más madár odaszáll és eltakarja a holdfényt, mindig kint marad; napsütés, hóesés, eső.

## Szereplők játéka (István, 2026-12-30)
- Egyetlen arc van: Oko. Ő sem szólal meg, csak gesztus és mimika.
- A póknak és Enének soha nincs arca, csak reakciója (mozgás, illetve fény és lepel).
- Oko és Ene még nem ismerik egymást, csak piszkálódnak; Ene a domináns, ezt Oko tudja.
- Gesztussablon nem kell: az érzést István mondja meg jelenetenként, mi fordítjuk mozdulatra.

## Munkarend (István, 2026-12-30)
- Semmi fizetős nem indul István jóváhagyása nélkül, összegtől függetlenül: 1 centes kép sem. Előtte: mi készül, hány darab, mennyi. **Végleges szabály (István): az 1-2 centes képekre projektenként EGYSZER, az elején rákérdezünk; ha jóváhagyja, annál a filmnél mehetnek, darabszámot és összeget utána megírjuk. Új filmnél újra kérdezünk. Videó mindig külön „mehet"-re.**
- Érzésteszt: előbb István írja le, mi mozdul az arcon, csak utána jön kép.

## Érzés → arc az Okomovban (István és mi, 2026-12-30)
- A felhasználó csak annyit mond: mi történik és mit érez a szereplő. Az arcmozdulatot az Okomov írja meg (az alapérzések mozdulatait ismerjük).
- Ha hiányzik, visszakérdez, legfeljebb ennyit: mi történt? ki látja (egyedül van-e)? ki ő neki? milyen természetű a szereplő?
- István: a néző a szájat látja meg először, és a száj kontrollált, attól függ, ki van jelen. Egyedül leolvad a mosoly, tanú előtt megtartja.
- Istvántól az érzés kell, nem az arc leírása; amit nem szükséges kérdezni, azt nem kérdezzük.
- 4 tesztkép (0,04 $): `klipek/erzes-1-*.webp`, István még nem látta.

## Terepasztal vonat (2026-12-30, István gyerekkori ötlete, nem Oko)
- Kilátás a kis gőzmozdonyról egy terepasztalon: sok vágány, váltók, álló és szembejövő vonatok, makett figurák. 24 mp, álló kép.
- 3D-váz three.js-ben (`jelenet/vonat/vonat.js`, futtatás `ren.py`): pályaudvar, gyorsvonat, alagút, falu, sorompó, híd, alatta tehervonat, alagút. Ingyen.
- Terv: a vázat Muse öltözteti fel (`edit`), az alagút sötétjében vágva kétszer 12 mp; kb. 1,92 $ dec. 31-ig. Az 1 centes képekre István még nem mondott igent ennél a filmnél.

- Vonat, István javításai: a sorompó az utat zárja (nem a sínt); víz nincs, terepasztalon nincs folyó. Új második fél: mező, fűrésztelep, viadukt fölöttünk átmenő vonattal, óriáskerék, álló szerelvények, alagút.

- Vonat, 1. rész kész (0,93 $, `klipek/vonat-film-1b-resz.mp4`), elsőre jó: minden sín, váltó, vonat a váz szerint. Képek eddig 3 × 0,01 $. A módszer: részletes 3D-váz + 1 stíluskép ugyanarról a kockáról + `edit`.
- Tanulság: a Muse hűen másolja a váz formáit (hengerbábu -> bábu), ezért a figurákat a vázban kell emberré tenni. Forrásvideó csak a `klipek/` gyökerében lehet. A rendelést külön commitba, `[skip ci]` nélkül.

- Vonat, István kérései a 2. részhez: valós alagút (sötét téglafal, közeledő fény), 2027 az utolsó alagút fölött, síncsattogás nem kell („mintha csontokon járnánk"). A váz kész: 15,83 mp, a két rész a sötétben úszik össze (1. rész 268. kocka). Ár 1,27 $, „mehet"-re vár. 1. részből ki kell szedni a fehér csíkot (~228. kocka).

- **Vonat, kész film (2026-12-31):** 27 mp, `klipek/vonat-film-kesz.mp4`. Összesen 2,25 $ (videó 0,93 + 1,27; 5 kép 0,05).
- Utómunka: a Muse három figurát és egy sorompóoszlopot tett a sínek közé; az ismert kameraútból felülnézeti talajtérképet építettünk, és abból pótoltuk (`tisztit2.py`). Fehér csík az 1. részből kivéve.
- Tanulság: ha a váz 3D-ből jön, a kamera minden kockán ismert, így a hibák pontosan javíthatók. A Muse a háttérben kétszer küldte át a kék vonatot a hídon; két vonatnak látszik, maradt.

## Poko közeli képek (2027-01-01)
- István ChatGPT-vel és Grokkal próbálta: Oko lett más színben. Nálunk: a saját 3D Poko közeli vázlata (`jelenet/poko/kozeli_kep.py`, `klipek/poko/kozeli-vaz.jpg`) ment be a Muse-nak, kimondott tiltással: nincs rajzfilmarc, száj, szemöldök. Kérése: igazi pókos, de ne túl félelmetes.
- 3 kép, 0,03 $ (jóváhagyta): `klipek/poko-kozeli-1-all / -nez / -fonal.webp`. A kép ára januárban is 1 cent.
- TikTok: mindhárom kint lévő videó kb. 9% végignézés, átlag 5 mp (fejből mondta); Upsz 589 nézés. Javaslat: az első másodperc már mozogjon; fizetett hirdetés csak utána.

- Tömörebb, bolyhosabb, nagyobb szemű változat István kérésére (3 kép, 0,03 $): `klipek/poko-kozeli-2-mancs-a / -mancs-b / -all-b.webp`. A felemelt láb mindkettőn lekerült, a mancs-b bal oldalán öt láb látszik. Döntésre vár.

- **DÖNTÉS (István, 2027-01-01): Poko hivatalos kinézete a 6-os kép**, `okomov/klipek/poko/POKO_ALAP.webp`. Zömök, bolyhos, nagy fekete gombszemek, kereszt a hátán, nincs arca. Ezentúl minden Poko-kép és -videó ezt kapja mintának. A kész Poko-filmben még a régi, vékony lábú van.

- Poko nézetek (3 kép, 0,03 $; Poko-képek összesen 0,09 $): `klipek/poko/POKO_oldal / _hatul / _fonal.webp`. Mintának az alapkép + a jelenethez illő nézet menjen be. Az oldalsó képen a kereszt kissé elcsúszott, a mintát a POKO_hatul mutatja pontosan.

## Okoling nyitókép próba (2027-01-01)
- István döntése: a nyitókép FIX, minden témán ugyanaz, sötét háttérrel, legfeljebb 3 mp, hogy megjegyezhető legyen. (Eddig a témához igazodott.)
- Oko balról begurul, nekimegy a k-nak, a betűk végigdőlnek, az i pontja felugrik, a g majdnem leesik; Oko odanéz, mosolyog, kacsint, integet. Ő az első O. Ingyen készült.
- Forrás: `jelenet/okoling-nyito/` (ren.py = Oko képkockái a mascot3d.js-ből, `oko.webp` 260 KB; build.py = oldal). Nem kell hozzá élő 3D, ezért rögtön indul. ren.py-hez kell mellé a docs/mascot3d.js (m3.js: `_ENG` kivezetve) és a three.min.js az okoling-kezdo ágról.
- Az appba még NINCS beépítve, István jóváhagyására vár. A docs/ mappát az Okoling-szoba kezeli.

- 2. változat (István kérése): igazi nyitott könyv (lapok, kék borító, egy lap a betűk hullámával átfordul), a narancs sugarak 1,9 mp-nél pattannak ki és Oko kacsintására, 2,05-nél egyszer felvillannak (csillag, fény az O-n és a lapokon). Próba: claude.ai artifact d5af4dc6-0228-4224-9d43-6232672710aa.

- 3. változat: István szerint a könyv kérdéses a témánkhoz. Mellé készült a **buborékos**: nincs könyv, a villanáskor a második O-ból szövegbuborék pattan ki, indításonként más köszönéssel (Hallo! Hola! Hello! Ciao! Salut!; betűk Fredoka 600 körvonalként, `szavak.json`). Ugyanazon az oldalon váltható. Döntésre vár.

- 4. változat: István: „A Hellot mindenki érti”, ezért a buborékban mindig **Hello!** van, nyelvváltás nélkül. A próbaoldalon csak a buborékos maradt; a könyves + ötnyelvű változat: `build_ketto.py`. Beépítés az appba még nincs.

- Átadva az Okoling-szobának (István kérése): `okomov/atadas/okoling-nyito/` (nyito.js, nyito-oko.webp, ATADAS.md). A beépítést ott végezzük, itt nincs több teendő vele.

## Mit néznek meg az idegenek (István számai, 2027-01-01)
- **JAVÍTÁS: a tábla 9 mp-es átlaga INSTAGRAM, nem TikTok** (István helyesbítette). A kettő nem vethető össze: filmet filmmel csak ugyanazon a felületen szabad mérni. Az alábbi feltevés ezért gyengébb.
- „A tábla" (Jaj – Ouch – Aua – Ahi, 12 mp), Instagram: átlag 9 mp nézés, a film kb. háromnegyede. A többi, TikTok: átlag kb. 5 mp, 9% végignézés (fejből). Nézésszám a táblásnál még nincs meg, kevésből az átlag csalóka.
- Feltevés, még nem szabály: rövid (12–18 mp), sorozatra várni lehet, a végén Oko ráfizet, szöveg nélkül is érthető. A „lassú eleje" magyarázat (dec. 31.) nem áll meg, a tábla is nyugodtan indul.
- Ötlet: a Banán (27 mp) januári megjelenés előtt rövidebbre vágva, ingyen. István még nem döntött.

## Következik
- Első éles videó a Grok taxis képéből, aztán folytatás: öt klip egymás után, Muse és Kling.
- Tolmács (Claude): magyar mondatból részletes utasítás, visszakérdezéssel. Gyorsított bélyegkép. Videók tartós tárolása.
