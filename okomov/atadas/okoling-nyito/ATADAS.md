# Átadás az Okoling-szobának: új nyitókép (2027-01-01, Okomov-szoba)

István kérte, hogy a beépítés itt történjen. A terv és a kinézet vele egyeztetve, próba: https://claude.ai/artifact/TPRtJvSbk1fPyERbNCpq6Z

## Mit döntött István
- FIX nyitókép: minden témán ugyanaz, sötét háttér, legfeljebb 3 mp. (A témához igazodó nyitókép helyett.)
- Oko begurul, nekimegy a betűknek, kacsint, villan a narancs, a második O-ból „Hello!” buborék. Könyv nincs.
- A buborékban mindig „Hello!” („A Hellot mindenki érti”), nem fordítandó.
- Hang nincs.

## Fájlok
- `nyito.js` (29 KB): `okolingNyito(host, vege)`; `nyito-oko.webp` (260 KB): Oko képkockái; `proba.html`: kipróbáláshoz.
- Kipróbálva: lefut, magától eltűnik, `vege()` egyszer hívódik; ha a kép nem tölt be, kb. 0,4 mp után továbbenged; 4,5 mp-nél mindenképp zár.

## Teendő az `okoling-kezdo` ágon (még egyik sincs kész)
1. `nyito.js` és `nyito-oko.webp` a `docs/`-ba; mindkettő az `sw.js` ASSETS listájába, CACHE szám +1.
2. `docs/index.html`: a `#splash` belseje (régi SVG) és a hozzá tartozó `#splash…`, `sp_*` stílusok ki. Helyette üres `<div id="splash" aria-hidden="true" style="position:fixed;inset:0;z-index:100;background:#0d141d"></div>`, rögtön utána `<script src="nyito.js"></script>` és az indítás. Előbb nézd meg, hogy az `sp_*` animációkat más nem használja-e.
3. A fájl végén a régi nyitókép-időzítő (`sp0`, `.go`, `.out`) ki. A mascot3d.js / three.js betöltése alatt az animáció akadozhat: gyengébb telefonon ellenőrizni, szükség esetén a three.js a `vege()` után töltődjön.
4. Android: `styles.xml` `windowBackground` és a MainActivity `web.setBackgroundColor` legyen `#0D141D`, hogy indításkor ne villanjon más szín.
5. István még NEM döntött róla, kérdezd meg: a fejléc kis logója és a `logo.svg` alól is kikerüljön-e a könyv.

Másolás: `git fetch && git show origin/main:okomov/atadas/okoling-nyito/nyito.js > docs/nyito.js` (a webp-t ugyanígy).
Forrás, ha módosítani kell: `okomov/jelenet/okoling-nyito/` (`ren.py` Oko kockái, `build.py` próbaoldal, `csomag.py` ebből készíti a `nyito.js`-t).
