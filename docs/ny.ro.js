// Okoling – Nyelvtan, tanult nyelv: román. Ugyanaz a felépítés, mint a többi nyelvnél: cím, magyarázat, képlet-csipek, 3 példa, 5 gyakorló mondat.
// Mondat: 'román|magyar||igei részek|csalik' (a harmadik mező üres: románt tanulónak nincs román fordítás). A többi anyanyelvre a magyart az AI fordítja (tx.js).
// A témák a román tipikus buktatóira épülnek: a szó végére tapadó névelő, a semleges nem, a să + kötőmód, a névmás-kettőzés (îl văd pe Ion), a birtokos (lui, -ei).
'use strict';
window.NY_T = window.NY_T || {};
NY_T.ro = [
 { id:'rend', lv:'0–1',
   t:{ hu:'Szórend: ki – ige – többi (az alany el is maradhat)' },
   x:{ hu:'A román mondat sorrendje általában: ki – ige – többi. Mivel az ige végéből látszik, ki csinálja, az alanyt (eu, tu…) legtöbbször elhagyják – mint a magyarban: „Locuiesc în Cluj” = Kolozsváron lakom.' },
   f:['@Ki?/Mi?','*ige','@többi'],
   ex:['Beau cafea.|Kávét iszom.|','Sora mea lucrează la un magazin.|A húgom egy boltban dolgozik.|','Cinăm la opt.|Nyolckor vacsorázunk.|'],
   pr:['Îmi place ceaiul.|Szeretem a teát.||place|plac','Mihai citește ziarul.|Mihai újságot olvas.||citește|citesc','Ne uităm la televizor seara.|Este tévét nézünk.||uităm|uită','Prietenii mei joacă fotbal.|A barátaim fociznak.||joacă|joc','Deschid fereastra.|Kinyitom az ablakot.||deschid|deschide'] },
 { id:'articol', lv:'1–3',
   t:{ hu:'A névelő a szó végén: casa, câinele' },
   x:{ hu:'A román határozott névelő nem a szó elé, hanem a VÉGÉRE kerül: o casă (egy ház) → casa (a ház), un câine (egy kutya) → câinele (a kutya), un oraș → orașul. Nőnem: -ă → -a, -e → -ea. Hím- és semleges nem: mássalhangzó után -ul, -e után -le. Ezt a magyar fül könnyen elfelejti!' },
   f:['o casă','→','*casa','·','un oraș','→','*orașul','·','un câine','→','*câinele'],
   ex:['Casa este mare.|A ház nagy.|','Câinele doarme.|A kutya alszik.|','Am văzut filmul.|Láttam a filmet.|'],
   pr:['Masa este curată.|Az asztal tiszta.||este|masă','Orașul este frumos.|A város szép.||este|oraș','Cartea e pe masă.|A könyv az asztalon van.||e|carte','Băiatul mănâncă.|A fiú eszik.||mănâncă|băiat','Cheia e aici.|A kulcs itt van.||e|cheie'] },
 { id:'gen', lv:'1–2',
   t:{ hu:'un vagy o? – és a semleges nem' },
   x:{ hu:'Minden főnév hímnemű (un), nőnemű (o) vagy semleges. A semleges egyesben hímnemként viselkedik (un scaun), többesben nőnemként (două scaune). Ezért a szót mindig névelővel együtt tanuld: un scaun, o masă, un tren.' },
   f:['*un','scaun','→','*două','scaune','·','*o','masă','→','*două','mese'],
   ex:['Am un frate.|Van egy bátyám.|','Vreau o cafea.|Egy kávét kérek.|','Am două scaune.|Két székem van.|'],
   pr:['Am o soră.|Van egy húgom.||am|un','Cumpăr un tren de jucărie.|Veszek egy játékvonatot.||cumpăr|o','Avem două scaune.|Két székünk van.||avem|doi','Văd un câine.|Látok egy kutyát.||văd|o','E o problemă.|Ez egy probléma.||e|un'] },
 { id:'plural', lv:'2–3',
   t:{ hu:'Többes szám: -i, -e, -uri' },
   x:{ hu:'A többes szám végződése szónként más: un pom → doi pomi, o casă → două case, un tren → două trenuri. A névelős többes is a végére kerül: pomii (a fák), casele (a házak), trenurile (a vonatok). Gyakran a tő is változik: o fată → două fete, o masă → două mese.' },
   f:['un pom','→','*pomi','→','*pomii','·','o casă','→','*case','→','*casele'],
   ex:['Copiii se joacă.|A gyerekek játszanak.|','Magazinele sunt închise.|A boltok zárva vannak.|','Am doi frați.|Két fiútestvérem van.|'],
   pr:['Florile sunt frumoase.|A virágok szépek.||sunt|floarea','Paharele sunt curate.|A poharak tiszták.||sunt|paharul','Cumpărăm trei pâini.|Három kenyeret veszünk.||cumpărăm|pâine','Fetele cântă.|A lányok énekelnek.||cântă|fata','Trenurile întârzie.|A vonatok késnek.||întârzie|trenul'] },
 { id:'adj', lv:'1–3',
   t:{ hu:'Melléknév: a főnév UTÁN, és egyeztetve' },
   x:{ hu:'A magyarral ellentétben a melléknév általában a főnév után áll: o casă mare (egy nagy ház), casa nouă (az új ház). És igazodik a főnévhez nemben, számban: un băiat frumos, o fată frumoasă, case frumoase.' },
   f:['o','casă','*mare','·','un băiat','*frumos','·','o fată','*frumoasă'],
   ex:['Am o mașină nouă.|Új autóm van.|','E un om bun.|Jó ember.|','Îmi plac florile roșii.|Szeretem a piros virágokat.|'],
   pr:['Am un câine mic.|Van egy kis kutyám.||am|mică','E o zi frumoasă.|Szép nap van.||e|frumos','Bem apă rece.|Hideg vizet iszunk.||bem|reci','Avem o casă mare.|Nagy házunk van.||avem|mari','Ea poartă o rochie albă.|Ő fehér ruhát hord.||poartă|alb'] },
 { id:'prezent', lv:'1–2',
   t:{ hu:'Jelen idő: lucrez, vorbesc (-ez, -esc)' },
   x:{ hu:'Az ige vége mutatja, ki csinálja: a lucra → lucrez, lucrezi, lucrează, lucrăm, lucrați, lucrează. Sok ige -ez vagy -esc bővítményt kap: a lucra → lucrez, a vorbi → vorbesc, a citi → citesc. Melyik kap ilyet, azt a szóval együtt érdemes megjegyezni.' },
   f:['lucr*ez','lucr*ezi','lucr*ează','lucr*ăm','lucr*ați'],
   ex:['Vorbesc puțin românește.|Beszélek egy kicsit románul.|','Unde lucrezi?|Hol dolgozol?|','Ea citește mult.|Ő sokat olvas.|'],
   pr:['Mâncăm la două.|Kettőkor eszünk.||mâncăm|mănâncă','Ana locuiește în Iași.|Ana Iașiban lakik.||locuiește|locuiesc','Vorbești engleză?|Beszélsz angolul?||vorbești|vorbește','Ei lucrează azi.|Ők ma dolgoznak.||lucrează|lucrez','Scriu o scrisoare.|Levelet írok.||scriu|scrie'] },
 { id:'fiavea', lv:'1–2',
   t:{ hu:'a fi és a avea – és a „mi-e foame”' },
   x:{ hu:'a fi (lenni): sunt, ești, e/este, suntem, sunteți, sunt. a avea (birtokolni): am, ai, are, avem, aveți, au. Az éhség, szomjúság, hideg viszont „nekem van”: mi-e foame (éhes vagyok), mi-e sete, mi-e frig – szó szerint „nekem éhség van”.' },
   f:['*sunt','*ești','*e','·','*am','*ai','*are','·','*mi-e','foame'],
   ex:['Sunt obosit.|Fáradt vagyok.|','Avem doi copii.|Két gyerekünk van.|','Mi-e foame.|Éhes vagyok.|'],
   pr:['Ești acasă?|Otthon vagy?||ești|ai','Ei au o mașină.|Nekik van egy autójuk.||au|sunt','Suntem din Ungaria.|Magyarországról jöttünk.||suntem|avem','Îi e frig.|Fázik.||e|are','Are douăzeci de ani.|Húszéves.||are|e'] },
 { id:'intrebare', lv:'1–2',
   t:{ hu:'Kérdés: ugyanaz a sorrend, csak a hanglejtés' },
   x:{ hu:'A román igen/nem kérdés szórendje ugyanaz, mint a kijelentésé, csak a hanglejtés emelkedik: Ai timp? = Van időd? Kérdőszónál (unde, când, ce, cine, cum, cât) a kérdőszó áll elöl, utána az ige: Unde locuiești?' },
   f:['@Kérdőszó','*ige','@többi','?'],
   ex:['Ai timp?|Van időd?|','Unde e baia?|Hol van a fürdőszoba?|','Ce face fratele tău?|Mit csinál a bátyád?|'],
   pr:['Când începe cursul?|Mikor kezdődik a tanfolyam?||începe|încep','Cum te numești?|Hogy hívnak?||numești|numesc','Unde locuiește mama ta?|Hol lakik az anyád?||locuiește|locuiești','Cât costă biletul?|Mennyibe kerül a jegy?||costă|costăm','Cine vine azi?|Ki jön ma?||vine|vin'] },
 { id:'negatie', lv:'1–2',
   t:{ hu:'Tagadás: nu – és a kettős tagadás' },
   x:{ hu:'A „nu” közvetlenül az ige elé kerül: Nu lucrez azi. A nimic, nimeni, niciodată mellett is ott marad a nu – pont mint a magyarban („nem látok senkit”): Nu văd pe nimeni, Nu am nimic. Névmással a nu a névmás elé kerül: Nu-l cunosc.' },
   f:['*nu','+','@ige','·','*nu','@ige','*nimic / nimeni / niciodată'],
   ex:['Nu înțeleg.|Nem értem.|','Nu am nimic.|Nincs semmim.|','Nu beau niciodată cafea.|Soha nem iszom kávét.|'],
   pr:['Nu vorbesc germana.|Nem beszélek németül.||nu,vorbesc|nimic','Nu văd pe nimeni.|Nem látok senkit.||nu,văd|nimic','Ea nu mănâncă carne.|Ő nem eszik húst.||nu,mănâncă|niciodată','Nu vreau nimic.|Nem kérek semmit.||nu,vreau|nimeni','Nu suni niciodată.|Sosem hívsz.||nu,suni|nimic'] },
 { id:'sa', lv:'2–4',
   t:{ hu:'să + kötőmód: vreau să merg' },
   x:{ hu:'A „akarok menni”, „tudok úszni”, „kell dolgoznom” mondatokban a második ige nem főnévi igenév, hanem să + ragozott alak: Vreau să merg. Pot să înot. Trebuie să lucrez. A 3. személyben az alak megváltozik: el vrea să meargă (nem: să merge!), trebuie să fie.' },
   f:['vreau','*să','*merg','·','el vrea','*să','*meargă'],
   ex:['Vreau să învăț româna.|Románul akarok tanulni.|','Trebuie să plec.|Mennem kell.|','Poți să mă ajuți?|Tudsz segíteni?|'],
   pr:['Vreau să dorm.|Aludni akarok.||vreau,să,dorm|a','Trebuie să lucrez azi.|Ma dolgoznom kell.||trebuie,să,lucrez|lucra','El vrea să meargă acasă.|Ő haza akar menni.||vrea,să,meargă|merge','Putem să vorbim mâine.|Holnap beszélhetünk.||putem,să,vorbim|vorbi','Îmi place să citesc.|Szeretek olvasni.||place,să,citesc|citi'] },
 { id:'perfect', lv:'3–4',
   t:{ hu:'Múlt idő: am mâncat (perfect compus)' },
   x:{ hu:'A beszélt román múlt ideje két részből áll: a avea rövid alakja (am, ai, a, am, ați, au) + az ige -t/-at/-it alakja: Am mâncat. A lucrat. Au venit. A két rész együtt marad, nem válnak szét, mint a németben. Figyelj: „mi” = am, „ő” = a!' },
   f:['*am','*mâncat','·','*a','*lucrat','·','*au','*venit'],
   ex:['Ieri am lucrat mult.|Tegnap sokat dolgoztam.|','Ai văzut filmul?|Láttad a filmet?|','Au plecat deja.|Már elmentek.|'],
   pr:['Am mâncat o pizza.|Ettem egy pizzát.||am,mâncat|mâncam','Ea a sosit la zece.|Ő tízkor érkezett.||a,sosit|au','Am fost la mare.|A tengernél voltunk.||am,fost|fosta','Ai făcut tema?|Megcsináltad a házit?||ai,făcut|faci','Ei au cumpărat o casă.|Ők vettek egy házat.||au,cumpărat|a'] },
 { id:'viitor', lv:'3–4',
   t:{ hu:'Jövő: o să merg / voi merge' },
   x:{ hu:'A beszédben leggyakoribb jövő: o să + kötőmód: O să merg mâine (holnap megyek). Az „o” itt nem változik! Írásban és hivatalosan: voi, vei, va, vom, veți, vor + alapalak: Voi merge.' },
   f:['*o să','merg','·','*voi','merge'],
   ex:['O să te sun.|Fel foglak hívni.|','O să plouă.|Esni fog.|','Vom vedea.|Majd meglátjuk.|'],
   pr:['O să învăț diseară.|Ma este tanulni fogok.||o,să,învăț|voi','Ea o să gătească.|Ő fog főzni.||o,să,gătească|găti','Vom cumpăra pâine.|Kenyeret fogunk venni.||vom,cumpăra|o','O să vii mâine?|Jössz holnap?||o,să,vii|vine','Vor pleca la Roma.|Rómába fognak menni.||vor,pleca|o'] },
 { id:'clitic', lv:'4–6',
   t:{ hu:'îl, o, îi – a névmás az ige előtt (és pe)' },
   x:{ hu:'A tárgy névmása (îl = őt, hímn.; o = őt, nőn.; îi, le = őket) a ragozott ige ELÉ kerül: Îl văd = Látom őt. Ha a tárgy ember, elé „pe” kerül, és a névmás akkor is ott marad – ez a kettőzés: Îl văd pe Ion (szó szerint: „őt látom Iont”). Múltban: L-am văzut.' },
   f:['*îl','văd','*pe','Ion','·','*o','cunosc','*pe','Ana'],
   ex:['Îl cunoști pe Mihai? – Da, îl cunosc.|Ismered Mihait? – Igen, ismerem.|','O aștept pe mama.|Várom anyát.|','L-am văzut ieri.|Tegnap láttam (őt).|'],
   pr:['Îl sun mâine.|Holnap felhívom.||îl,sun|îi','O văd pe Ana.|Látom Anát.||o,văd,pe|la','Îi aștept pe prieteni.|Várom a barátokat.||îi,aștept,pe|îl','Îl iubesc pe tata.|Szeretem apát.||îl,iubesc,pe|la','O ajut pe vecina.|Segítek a szomszédasszonynak.||o,ajut,pe|îi'] },
 { id:'dativ', lv:'3–5',
   t:{ hu:'Kinek? îmi, îți, îi – îmi place' },
   x:{ hu:'Kinek? = îmi (nekem), îți (neked), îi (neki), ne (nekünk), vă, le (nekik). Ezzel jár a „tetszik” is: Îmi place cafeaua = Szeretem a kávét (szó szerint: nekem tetszik). Ha a dolog többes: Îmi plac florile. Ugyanígy: Îmi trebuie (kell nekem), Mă doare capul (fáj a fejem).' },
   f:['*îmi','*place','cafeaua','·','*îmi','*plac','florile'],
   ex:['Îmi place muzica.|Szeretem a zenét.|','Îți plac pisicile?|Szereted a macskákat?|','Îi dau o carte.|Adok neki egy könyvet.|'],
   pr:['Îmi plac filmele.|Szeretem a filmeket.||plac|place','Îi place să danseze.|Ő szeret táncolni.||place|plac','Ne place marea.|Szeretjük a tengert.||place|plăcem','Îmi trebuie o cheie.|Kell egy kulcs.||trebuie|trebuiesc','Îți place brânza?|Szereted a sajtot?||place|plac'] },
 { id:'genitiv', lv:'5–6',
   t:{ hu:'Birtokos: casa lui Ion, mașina mamei' },
   x:{ hu:'„Ion háza” = casa lui Ion (a „lui” mutatja a birtokost a nevek előtt). Névelős főnévnél a birtokos a szó végén látszik: mama → mamei (az anyáé), băiatul → băiatului. Ha a birtok nem közvetlenül a névelős szó után áll, al / a / ai / ale kell: o prietenă a mamei (az anya egyik barátnője).' },
   f:['casa','*lui','Ion','·','mașina','*mamei','·','un prieten','*al','meu'],
   ex:['Asta e mașina lui Mihai.|Ez Mihai autója.|','Numele străzii e lung.|Az utca neve hosszú.|','E un prieten al meu.|Ő egy barátom.|'],
   pr:['Casa lui Ion e mare.|Ion háza nagy.||e|al','Cartea mamei e pe masă.|Anya könyve az asztalon van.||e|mama','Ușa casei e deschisă.|A ház ajtaja nyitva van.||e|casa','Fratele Anei locuiește aici.|Ana bátyja itt lakik.||locuiește|lui','E o colegă a mea.|Ő egy kolléganőm.||e|al'] },
 { id:'reflexiv', lv:'3–4',
   t:{ hu:'Visszaható igék: mă spăl, mă numesc' },
   x:{ hu:'Sok mindennapi ige visszaható: a se spăla (mosakodni), a se trezi (felkelni), a se numi. A névmás (mă, te, se, ne, vă, se) az ige elé kerül: Mă trezesc la șapte. Múltban: M-am trezit. Kinek-esetben: îmi (Îmi spăl mâinile = kezet mosok).' },
   f:['*mă','trezesc','·','*te','numești','·','*se','spală'],
   ex:['Mă trezesc devreme.|Korán kelek.|','Cum se numește fiul tău?|Hogy hívják a fiadat?|','Ne vedem mâine.|Holnap találkozunk.|'],
   pr:['Mă spăl dimineața.|Reggel mosakszom.||mă,spăl|se','Ea se numește Ana.|Őt Anának hívják.||se,numește|mă','Te așezi aici.|Ide ülsz.||te,așezi|se','Ne culcăm târziu.|Későn fekszünk le.||ne,culcăm|se','Se îmbracă repede.|Gyorsan felöltöznek.||se,îmbracă|mă'] },
 { id:'comp', lv:'3–4',
   t:{ hu:'Hasonlítás: mai mare decât, cel mai mare' },
   x:{ hu:'-bb: mai + melléknév + decât (mint): mai mare decât tine. Kevésbé: mai puțin … decât. Egyforma: la fel de … ca. A leg…: cel mai mare / cea mai mare (nőnem). Rendhagyó alig van – ez a magyarnál egyszerűbb!' },
   f:['*mai','mare','*decât','·','*cel mai','bun'],
   ex:['Clujul e mai mare decât Zalăul.|Kolozsvár nagyobb, mint Zilah.|','Fratele meu e mai mare decât mine.|A bátyám idősebb nálam.|','E cea mai bună cafea.|Ez a legjobb kávé.|'],
   pr:['Trenul e mai rapid decât autobuzul.|A vonat gyorsabb, mint a busz.||e|ca','Ana e la fel de înaltă ca Mihai.|Ana olyan magas, mint Mihai.||e|decât','Azi e mai cald.|Ma melegebb van.||e|cel','E cel mai scump.|Ez a legdrágább.||e|decât','Casa mea e mai mică decât a ta.|Az én házam kisebb, mint a tiéd.||e|ca'] },
 { id:'conditional', lv:'5–6',
   t:{ hu:'Feltételes mód: aș vrea, dacă aș avea' },
   x:{ hu:'aș, ai, ar, am, ați, ar + alapalak: Aș vrea o cafea (kérnék egy kávét – udvarias!). Dacă aș avea timp, aș veni = Ha lenne időm, jönnék. Figyelj: a „ha” mellékmondatba is feltételes mód kerül, mint a magyarban.' },
   f:['*aș','vrea','·','dacă','*aș','avea','…','*aș','veni'],
   ex:['Aș vrea o cafea.|Kérnék egy kávét.|','Ce ai face?|Mit csinálnál?|','Dacă aș avea bani, aș călători.|Ha lenne pénzem, utaznék.|'],
   pr:['Aș vrea nota.|Kérném a számlát.||aș,vrea|vreau','Ai putea să repeți?|Megismételnéd?||ai,putea|poți','Ar fi frumos.|Szép lenne.||ar,fi|e','Dacă ar ploua, am rămâne acasă.|Ha esne, otthon maradnánk.||ar,ploua,am,rămâne|plouă','Am merge la mare.|Mennénk a tengerhez.||am,merge|mergem'] },
 { id:'imperfect', lv:'6–7',
   t:{ hu:'Imperfect: mergeam (háttér és szokás a múltban)' },
   x:{ hu:'A történetmesélésnél a háttér, ami tartott vagy szokás volt, imperfectben van: Ploua. Când eram copil, mergeam la bunici. Az egyszeri esemény perfect compusban: A sunat telefonul. Együtt: Citeam când a sunat telefonul = Olvastam (háttér), amikor megszólalt a telefon.' },
   f:['@háttér','*citeam','·','@esemény','*a sunat'],
   ex:['Când eram mic, locuiam la Oradea.|Kiskoromban Nagyváradon laktam.|','Era frig și ploua.|Hideg volt és esett.|','Dormeam când ai sosit.|Aludtam, amikor megérkeztél.|'],
   pr:['Mergeam des la mare.|Gyakran jártunk a tengerre.||mergeam|am','Mâncam când a sunat Ana.|Ettünk, amikor Ana hívott.||mâncam,sunat|mâncat','Ieri l-am văzut pe Mihai.|Tegnap láttam Mihait.||l-am,văzut|vedeam','Eram obosit și m-am culcat.|Fáradt voltam, és lefeküdtem.||eram,culcat|fusei','Când era tânăr, juca tenis.|Fiatalon teniszezett.||era,juca|jucat'] },
 { id:'prep', lv:'3–5',
   t:{ hu:'în, la, pe – hol? hova?' },
   x:{ hu:'în = -ban/-ben (zárt helyen): în casă, în Cluj. la = -nál, -hoz, -ra (intézmény, esemény, ember): la doctor, la muncă, la piață, la Ana. pe = -on/-en (felületen): pe masă, pe stradă. Ugyanaz jelent „hol”-t és „hova”-t: Sunt la muncă / Merg la muncă.' },
   f:['*în','casă','·','*la','doctor','·','*pe','masă'],
   ex:['Cartea e pe masă.|A könyv az asztalon van.|','Merg la doctor.|Orvoshoz megyek.|','Locuim în București.|Bukarestben lakunk.|'],
   pr:['Copiii sunt în parc.|A gyerekek a parkban vannak.||sunt,în|la','Mergem la piață.|A piacra megyünk.||mergem,la|în','Cheile sunt pe masă.|A kulcsok az asztalon vannak.||sunt,pe|la','El lucrează la o firmă.|Egy cégnél dolgozik.||lucrează,la|pe','Pune paharul pe masă.|Tedd a poharat az asztalra.||pune,pe|în'] }
];
// hibafelismerés a kirakósnál: melyik témához tartozik a hiba (a román szabályok szerint)
NY_T.ro.diag = function(picked, ro, forms){
  const A = picked.map(t=>lc(strip(t))), C = tokens(ro).map(t=>lc(strip(t)));
  const out = new Set(), q = /\?\s*$/.test(ro);
  const sameSet = A.length === C.length && [...A].sort().join(' ') === [...C].sort().join(' ');
  if(sameSet){ out.add(C.some(x=>['îl','o','îi','le','l-am','i-am'].includes(x)) && C.includes('pe') ? 'clitic' : C.some(x=>/^(mai|decât|cel|cea)$/.test(x)) ? 'comp' : C.some(x=>/^(mare|mic|nou|nouă|frumos|frumoasă|bun|bună)$/.test(x)) ? 'adj' : q ? 'intrebare' : 'rend'); return [...out]; }
  const left = [...A], miss = [];
  C.forEach(w=>{ const i = left.indexOf(w); if(i >= 0) left.splice(i,1); else miss.push(w); });
  const AV = ['am','ai','a','am','ați','au'];
  miss.forEach(w=>{
    if(w === 'să' || C.includes('să') && (forms||[]).includes(w)) out.add('sa');
    else if(['nu','nimic','nimeni','niciodată'].includes(w)) out.add('negatie');
    else if(['un','o','două','doi'].includes(w) && C.indexOf(w) < C.length - 1 && !['îl','pe'].some(x=>C.includes(x))) out.add('gen');
    else if(['îl','îi','le','l-am'].includes(w) || w === 'pe' && C.some(x=>['îl','o','îi'].includes(x))) out.add('clitic');
    else if(['îmi','îți','ne','vă','place','plac','trebuie'].includes(w)) out.add('dativ');
    else if(['lui','al','a','ai','ale'].includes(w) && !C.some(x=>/(at|it|ut|st)$/.test(x))) out.add('genitiv');
    else if(/(ei|ului|ii)$/.test(w) && !(forms||[]).includes(w)) out.add('genitiv');
    else if(['mă','te','se','ne','vă','m-am','s-a'].includes(w)) out.add('reflexiv');
    else if(['o','voi','vei','va','vom','veți','vor'].includes(w) && (C.includes('să') || C.some(x=>['voi','vei','va','vom','veți','vor'].includes(x)))) out.add('viitor');
    else if(AV.includes(w) && C.some(x=>/(at|it|ut|st|s)$/.test(x)) || /(at|it|ut)$/.test(w) && C.some(x=>AV.includes(x))) out.add('perfect');
    else if(['aș','ar','ați'].includes(w)) out.add('conditional');
    else if(/(am|ai|a|ați|au)$/.test(w) && /(eam|eai|ea|eau|am|ai|au)$/.test(w) && w.length > 4 && !(forms||[]).includes(w)) out.add('imperfect');
    else if(['mai','decât','cel','cea','ca','fel'].includes(w)) out.add('comp');
    else if(['în','la','pe'].includes(w)) out.add('prep');
    else if(['sunt','ești','e','este','suntem','sunteți','am','ai','are','avem','aveți','au','mi-e','îi'].includes(w)) out.add('fiavea');
    else if(/(ul|le|a|ea|ii|ile|urile|lor)$/.test(w) && !(forms||[]).includes(w) && C.indexOf(w) <= 1) out.add('articol');
    else if((forms||[]).includes(w)) out.add('prezent');
  });
  return [...out];
};
// Oko súgásai a román tipikus hibáira (a többi anyanyelvre az AI fordítja)
NY_T.ro.hint = {
  rend:{ hu:'Psszt… románul a sorrend: ki – ige – többi, és az alany el is maradhat.' },
  articol:{ hu:'Psszt… a névelő a szó VÉGÉRE kerül: casa, câinele, orașul.' },
  gen:{ hu:'Psszt… a szót névelővel tanuld: un scaun, o masă – a semleges többesben nőnem lesz.' },
  plural:{ hu:'Psszt… többes: pomi, case, trenuri – névelővel a végére: pomii, casele.' },
  adj:{ hu:'Psszt… a melléknév a főnév UTÁN jön, és igazodik hozzá: o casă mare.' },
  prezent:{ hu:'Psszt… sok ige -ez / -esc bővítményt kap: lucrez, vorbesc.' },
  fiavea:{ hu:'Psszt… sunt = vagyok, am = van nekem – az éhség: mi-e foame.' },
  intrebare:{ hu:'Psszt… a kérdés sorrendje ugyanaz, mint a kijelentésé, csak a kérdőszó jön elöl.' },
  negatie:{ hu:'Psszt… a nu az ige elé kerül, és a nimic / nimeni mellett is ott marad.' },
  sa:{ hu:'Psszt… vreau să merg – a második ige elé să kell, ragozva!' },
  perfect:{ hu:'Psszt… am / ai / a + -t alak: am mâncat, a lucrat.' },
  viitor:{ hu:'Psszt… o să + ragozott ige: o să merg – az „o” nem változik.' },
  clitic:{ hu:'Psszt… ha a tárgy ember: îl văd PE Ion – a névmás is ott marad.' },
  dativ:{ hu:'Psszt… îmi place a kávé, de îmi plac a virágok – a place ahhoz igazodik, ami tetszik.' },
  genitiv:{ hu:'Psszt… casa lui Ion, mașina mamei – a birtokost a lui vagy a szó vége mutatja.' },
  reflexiv:{ hu:'Psszt… a mă / te / se az ige elé kerül: mă trezesc.' },
  comp:{ hu:'Psszt… mai mare decât = nagyobb, mint; cel mai mare = a legnagyobb.' },
  conditional:{ hu:'Psszt… aș / ai / ar + alapalak: aș vrea, ar fi.' },
  imperfect:{ hu:'Psszt… háttér és szokás: mergeam, era; egyszeri esemény: a sunat.' },
  prep:{ hu:'Psszt… în = -ban, la = -nál / -hoz, pe = -on.' }
};
