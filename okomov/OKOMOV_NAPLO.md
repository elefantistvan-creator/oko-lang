# Okomov napló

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

## Következik
- Első éles videó a Grok taxis képéből, aztán folytatás: öt klip egymás után, Muse és Kling.
- Tolmács (Claude): magyar mondatból részletes utasítás, visszakérdezéssel. Gyorsított bélyegkép. Videók tartós tárolása.
