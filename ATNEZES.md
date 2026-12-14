# Okoling – nyelvi ellenőrzőlista

Minden új tanulható nyelvnél és minden új anyanyelvnél ezt a listát kell végigvinni, kihagyás nélkül.
(István döntései alapján, 2026-12-09 – 2026-12-14.)

## Tanulható nyelvek és anyanyelvek

- Tanulható: angol, német, spanyol, olasz, francia (`LEARNABLE` az i18n.js-ben).
- Anyanyelv (felület): magyar, román, angol, német, ukrán, arab, spanyol, olasz, francia, lengyel.
- A román/magyar/ukrán/arab célnyelv kódja megmarad, de nem választható.

## Új tanulható nyelv – kötelező részek

1. `words.xx.js` – kb. 2300+ szó, 7 gyakorisági sáv. Főnév névelővel, ige alapalakban.
2. `kezdo.xx.js` – 4 legelső szó, nagyon egyszerű mondatok, minden anyanyelvre (`langs`).
3. `fm.xx.js` – szintfelmérő: 5 szöveg nehezedő szinten, kitalált csaliszavak, `chk` minden anyanyelvre.
   A `chk` kulcsai pontosan úgy, ahogy a szövegben állnak (kis- és nagybetű).
4. `ny.xx.js` – kb. 20 nyelvtani téma a nyelv saját buktatóira. Csalikban nincs szóköz.
   A `parts` minden eleme szerepel a mondatban. Mellette `diag` (hibafelismerés), `hint` (Oko-súgás) és `lbl`.
5. `rd.xx.js` – 3 olvasószöveg. A szótárkulcsok `keyOf` alakban (kötőjel és aposztróf nélkül), egységes igeidő.
   Mellette jegyzetek és szereplők.
6. Bekötés:
   - `SH_RULES.xx` és `SUB_C.xx` (mondatsegítő)
   - `LV10_T.xx` (szintleírás)
   - `prem.js` minták és témák
   - `okoInfoXx` (Oko-tudnivalók)
   - egy nyelvtani játék a nyelv fő buktatójára (csempe, nyelvtani link, Saját rekord)
   - script tagek
   - `sw.js` bővítése és verziólépése
   - i18n szövegek mind a 10 felületnyelven

## Pontosság (minden nyelvnél)

- Csak standard nyelv (pl. Hochdeutsch, nem osztrák).
- A célnyelvi mondat nyelvtanilag hibátlan és természetes.
- A fordítás ugyanazt jelenti: ugyanaz a mondatfajta, személy és idő, nincs hozzáadott vagy hiányzó gondolat.
- Az anyanyelvi oldal (fordítás, magyarázat) ugyanolyan pontos, mint a célnyelvi.
- Szabad szórend: minden helyes sorrend elfogadva (az AI max. 6-ot ad meg). A szabály által kötött hely számít
  (pl. német ige a 2. helyen).
- A tanult szónak minden gyakorló mondatban benne kell lennie (`sentHasWord`).
- Szóismétlés-szűrő (`sentDup`). Több szavas szónál a betűkirakóban látszik a szóköz.
- A kirakós a teljes mondatot kéri (a névmás-elhagyást nem fogadja el).

## Új anyanyelv – kötelező részek

- `i18n.xx.js` – a teljes felület (a magyar kulcsokkal).
- Az i18n.js-ben: `SUPPORTED`, `NAMES`, `LOCALES`, `LANG_NATIVE`, zászló.
- A német nyelvtan anyanyelvi szövegei (mint a `nyelvtan.uk.js`).
- Kezdő rész (`langs` + szójelentések), szintfelmérő `chk`, minden tanulható nyelvre.
- Android: `values-xx/strings.xml`.

## Teszt minden lépés végén

- Végigkattintás (Playwright) több anyanyelvvel: 0 hiányzó felületszöveg, 0 JS-hiba.
- Az arab jobbról balra: a célnyelvi szöveg balról jobbra marad.
- Képernyőképek átnézése.
- Commit az `okoling-kezdo` ágra, kiadás a tesztoldalra, rövid jelentés Istvánnak magyarul.
