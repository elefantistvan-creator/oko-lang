// Okoling – Nyelvtan, tanult nyelv: olasz. Ugyanaz a felépítés, mint a többi nyelvnél: cím, rövid magyarázat, képlet-csipek, 3 példa, 5 gyakorló mondat.
// Mondat: 'olasz|magyar|román|igei részek|csalik'. A többi anyanyelvre a magyar szöveget az AI fordítja le egyszer (tx.js), utána tárolva marad.
// A témák az olasz tipikus buktatóira épülnek: il/lo/la/l', névelős elöljárók (nel, al, dal), essere vagy avere a múlt időben,
// mi piace / mi piacciono, a névmás az ige előtt, congiuntivo.
'use strict';
window.NY_T = window.NY_T || {};
NY_T.it = [
 { id:'rend', lv:'0–1',
   t:{ hu:'Szórend: ki – ige – többi (az alany el is maradhat)', ro:'Ordinea: cine – verb – restul (subiectul poate lipsi)' },
   x:{ hu:'Az olasz mondat sorrendje általában: ki – ige – többi. Mivel az ige végéből látszik, ki csinálja, az alanyt (io, tu…) legtöbbször elhagyják: „Abito a Roma” = Rómában lakom.', ro:'Ordinea obișnuită: cine – verb – restul. Terminația verbului arată cine face acțiunea, așa că subiectul (io, tu…) se omite de obicei, ca în română: „Abito a Roma” = Locuiesc la Roma.' },
   f:['@Ki?/Mi?','*ige','@többi'],
   ex:['Bevo un caffè.|Iszom egy kávét.|Beau o cafea.','Mia sorella lavora in un negozio.|A húgom egy boltban dolgozik.|Sora mea lucrează într-un magazin.','Ceniamo alle otto.|Nyolckor vacsorázunk.|Cinăm la opt.'],
   pr:['Marco legge il giornale.|Marco újságot olvas.|Marco citește ziarul.|legge|leggo','Guardiamo la televisione.|Tévét nézünk.|Ne uităm la televizor.|guardiamo|guarda','I miei amici giocano a calcio.|A barátaim fociznak.|Prietenii mei joacă fotbal.|giocano|gioca','Apro la finestra.|Kinyitom az ablakot.|Deschid fereastra.|apro|apre','Anna parla tedesco.|Anna beszél németül.|Anna vorbește germana.|parla|parlo'] },
 { id:'articolo', lv:'0–2',
   t:{ hu:'il, lo, la, l\' – a névelő', ro:'il, lo, la, l\' – articolul' },
   x:{ hu:'Hímnem: il (il libro), de lo, ha a szó s+mássalhangzóval, z-vel vagy ps-sel kezdődik (lo zaino, lo studente), és l\' magánhangzó előtt (l\'amico). Nőnem: la (la casa), magánhangzó előtt l\' (l\'acqua). Határozatlan: un / uno / una / un\'. A szót mindig névelővel tanuld!', ro:'Masculin: il (il libro), dar lo înaintea lui s+consoană, z sau ps (lo zaino, lo studente) și l\' înaintea vocalei (l\'amico). Feminin: la (la casa), înaintea vocalei l\' (l\'acqua). Nehotărât: un / uno / una / un\'. Învață cuvântul mereu cu articol!' },
   f:['*il','libro','*lo','zaino','*la','casa','*l\'','amico'],
   ex:['Il treno è in ritardo.|A vonat késik.|Trenul are întârziere.','Lo zaino è pesante.|A hátizsák nehéz.|Rucsacul e greu.','L\'acqua è fredda.|A víz hideg.|Apa e rece.'],
   pr:['Lo studente è bravo.|A diák ügyes.|Studentul e bun.|è|Il','La chiave è qui.|A kulcs itt van.|Cheia e aici.|è|Il','Ho uno zio a Milano.|Van egy nagybátyám Milánóban.|Am un unchi la Milano.|ho|un','Il cane dorme.|A kutya alszik.|Câinele doarme.|dorme|Lo','Lo specchio è rotto.|A tükör eltört.|Oglinda e spartă.|è|Il'] },
 { id:'plurale', lv:'1–3',
   t:{ hu:'Többes szám: -o → -i, -a → -e, -e → -i', ro:'Pluralul: -o → -i, -a → -e, -e → -i' },
   x:{ hu:'A szó vége változik: il libro → i libri, la casa → le case, il fiore → i fiori. A névelő is: il → i, lo / l\' → gli, la → le. A melléknév igazodik: le case bianche. Néhány rendhagyó: l\'uomo → gli uomini, la mano → le mani, l\'uovo → le uova.', ro:'Se schimbă terminația: il libro → i libri, la casa → le case, il fiore → i fiori. Și articolul: il → i, lo / l\' → gli, la → le. Adjectivul se acordă: le case bianche. Câteva neregulate: l\'uomo → gli uomini, la mano → le mani, l\'uovo → le uova.' },
   f:['il libro','→','*i','*libri','·','la casa','→','*le','*case'],
   ex:['I bambini giocano.|A gyerekek játszanak.|Copiii se joacă.','Le ragazze sono stanche.|A lányok fáradtak.|Fetele sunt obosite.','Gli amici arrivano stasera.|A barátok ma este érkeznek.|Prietenii sosesc diseară.'],
   pr:['Le finestre sono aperte.|Az ablakok nyitva vannak.|Ferestrele sunt deschise.|sono|finestra','I fiori sono belli.|A virágok szépek.|Florile sunt frumoase.|sono|fiore','Gli studenti studiano.|A diákok tanulnak.|Studenții învață.|studiano|studente','Compro due mele.|Veszek két almát.|Cumpăr două mere.|compro|mela','Le mani sono fredde.|A kezek hidegek.|Mâinile sunt reci.|sono|mano'] },
 { id:'ige', lv:'1–2',
   t:{ hu:'Jelen idő: -are, -ere, -ire', ro:'Prezentul: -are, -ere, -ire' },
   x:{ hu:'Az ige vége mutatja, ki csinálja. parlare: parlo, parli, parla, parliamo, parlate, parlano. Az -ere és -ire igék hasonlóan: scrivo, scrivi, scrive… / dormo, dormi, dorme… Sok -ire ige -isc- betoldást kap: capisco, capisci, capisce.', ro:'Terminația verbului arată cine face. parlare: parlo, parli, parla, parliamo, parlate, parlano. Verbele în -ere și -ire la fel: scrivo, scrivi, scrive… / dormo, dormi, dorme… Multe verbe în -ire primesc -isc-: capisco, capisci, capisce.' },
   f:['parl*o','parl*i','parl*a','parl*iamo','parl*ate','parl*ano'],
   ex:['Lavoro in un ufficio.|Egy irodában dolgozom.|Lucrez într-un birou.','Dove abiti?|Hol laksz?|Unde locuiești?','Non capisco.|Nem értem.|Nu înțeleg.'],
   pr:['Parliamo italiano.|Olaszul beszélünk.|Vorbim italiana.|parliamo|parlano','Lei scrive una lettera.|Ő levelet ír.|Ea scrie o scrisoare.|scrive|scrivo','Dormite bene?|Jól alszotok?|Dormiți bine?|dormite|dormi','Capisci la domanda?|Érted a kérdést?|Înțelegi întrebarea?|capisci|capisce','Loro lavorano molto.|Ők sokat dolgoznak.|Ei lucrează mult.|lavorano|lavora'] },
 { id:'rendh', lv:'1–3',
   t:{ hu:'Rendhagyó igék: essere, avere, andare, fare', ro:'Verbe neregulate: essere, avere, andare, fare' },
   x:{ hu:'A leggyakoribb igék rendhagyók, ezeket egyben kell megjegyezni. essere: sono, sei, è, siamo, siete, sono. avere: ho, hai, ha, abbiamo, avete, hanno (a h néma). andare: vado, vai, va. fare: faccio, fai, fa. Az „è” (van) ékezetes, az „e” (és) nem!', ro:'Cele mai frecvente verbe sunt neregulate și se învață ca atare. essere: sono, sei, è, siamo, siete, sono. avere: ho, hai, ha, abbiamo, avete, hanno (h e mut). andare: vado, vai, va. fare: faccio, fai, fa. „è” (este) are accent, „e” (și) nu!' },
   f:['*sono','*sei','*è','·','*ho','*hai','*ha','·','*vado','*faccio'],
   ex:['Sono stanco.|Fáradt vagyok.|Sunt obosit.','Abbiamo due figli.|Két gyerekünk van.|Avem doi copii.','Vado al lavoro.|Megyek dolgozni.|Merg la muncă.'],
   pr:['Hai tempo?|Van időd?|Ai timp?|hai|ha','Loro hanno fame.|Ők éhesek.|Lor le e foame.|hanno|ha','Faccio la spesa.|Bevásárolok.|Fac cumpărături.|faccio|fa','Andiamo al cinema.|Moziba megyünk.|Mergem la cinema.|andiamo|vado','Lei è italiana.|Ő olasz.|Ea este italiancă.|è|e'] },
 { id:'kerdes', lv:'1–2',
   t:{ hu:'Kérdés: ugyanaz a sorrend, csak a hanglejtés', ro:'Întrebarea: aceeași ordine, doar intonația' },
   x:{ hu:'Az olasz igen/nem kérdés szórendje ugyanaz, mint a kijelentésé, csak a hanglejtés emelkedik: Hai fame? = Éhes vagy? Kérdőszónál (dove, quando, che cosa, chi, come, quanto) a kérdőszó áll elöl, utána az ige, az alany a végére kerülhet: Dove abita Marco?', ro:'Întrebarea da/nu are aceeași ordine ca enunțul, doar intonația urcă: Hai fame? = Ți-e foame? Cu cuvânt interogativ (dove, quando, che cosa, chi, come, quanto), acesta stă primul, apoi verbul, iar subiectul poate veni la final: Dove abita Marco?' },
   f:['@Kérdőszó','*ige','@többi','?'],
   ex:['Parli inglese?|Beszélsz angolul?|Vorbești engleza?','Dove abita Marco?|Hol lakik Marco?|Unde locuiește Marco?','Quanto costa il biglietto?|Mennyibe kerül a jegy?|Cât costă biletul?'],
   pr:['Quando comincia il corso?|Mikor kezdődik a tanfolyam?|Când începe cursul?|comincia|comincio','Come ti chiami?|Hogy hívnak?|Cum te numești?|chiami|chiama','Che cosa mangi?|Mit eszel?|Ce mănânci?|mangi|mangia','Chi viene stasera?|Ki jön ma este?|Cine vine diseară?|viene|vengo','Dove sono le chiavi?|Hol vannak a kulcsok?|Unde sunt cheile?|sono|è'] },
 { id:'tagad', lv:'1–2',
   t:{ hu:'Tagadás: non – és a kettős tagadás', ro:'Negația: non – și dubla negație' },
   x:{ hu:'A „non” az ige elé kerül: Non lavoro oggi. A niente, nessuno, mai mellett is ott marad a non – mint a magyarban („nem látok senkit”): Non vedo nessuno, Non mangio mai carne. Névmással: Non lo so.', ro:'„Non” stă înaintea verbului: Non lavoro oggi. Lângă niente, nessuno, mai rămâne tot non – ca în română („nu văd pe nimeni”): Non vedo nessuno, Non mangio mai carne. Cu pronume: Non lo so.' },
   f:['*non','+','@ige','·','*non','@ige','*niente / nessuno / mai'],
   ex:['Non capisco.|Nem értem.|Nu înțeleg.','Non ho niente.|Nincs semmim.|Nu am nimic.','Non bevo mai alcol.|Soha nem iszom alkoholt.|Nu beau niciodată alcool.'],
   pr:['Non parlo tedesco.|Nem beszélek németül.|Nu vorbesc germana.|non,parlo|niente','Non vedo nessuno.|Nem látok senkit.|Nu văd pe nimeni.|non,vedo|niente','Lei non mangia carne.|Ő nem eszik húst.|Ea nu mănâncă carne.|non,mangia|mai','Non voglio niente.|Nem kérek semmit.|Nu vreau nimic.|non,voglio|nessuno','Non chiami mai.|Sosem hívsz.|Nu suni niciodată.|non,chiami|niente'] },
 { id:'piacere', lv:'2–4',
   t:{ hu:'mi piace / mi piacciono', ro:'mi piace / mi piacciono' },
   x:{ hu:'A „szeretni valamit” olaszul fordítva működik: mi piace il caffè = nekem tetszik a kávé. Az ige ahhoz igazodik, ami tetszik: mi piace il gelato, de mi piacciono i gatti. Kinek? mi, ti, gli (neki – férfi), le (neki – nő), ci, vi, gli (nekik).', ro:'„A-i plăcea” funcționează ca în română: mi piace il caffè = îmi place cafeaua. Verbul se acordă cu ce place: mi piace il gelato, dar mi piacciono i gatti. Cui? mi, ti, gli (lui), le (ei), ci, vi, gli (lor).' },
   f:['*mi','*piace','il caffè','·','*mi','*piacciono','i gatti'],
   ex:['Mi piace la musica.|Szeretem a zenét.|Îmi place muzica.','Ti piacciono i cani?|Szereted a kutyákat?|Îți plac câinii?','Le piace ballare.|Ő (nő) szeret táncolni.|Ei îi place să danseze.'],
   pr:['Mi piacciono i film.|Szeretem a filmeket.|Îmi plac filmele.|piacciono|piace','Ci piace il mare.|Szeretjük a tengert.|Ne place marea.|piace|piacciono','Gli piace il calcio.|Ő (férfi) szereti a focit.|Lui îi place fotbalul.|piace|piacciono','Ti piace il formaggio?|Szereted a sajtot?|Îți place brânza?|piace|piacciono','Non mi piacciono le olive.|Nem szeretem az olajbogyót.|Nu-mi plac măslinele.|non,piacciono|piace'] },
 { id:'prep', lv:'2–4',
   t:{ hu:'Névelős elöljárók: nel, al, dal, sul, del', ro:'Prepoziții articulate: nel, al, dal, sul, del' },
   x:{ hu:'Az olaszban az elöljáró összeolvad a névelővel: in + il = nel (nel cassetto), a + il = al (al mare), da + il = dal (dal medico), su + il = sul (sul tavolo), di + il = del (il libro del professore). Nőnem: nella, alla, dalla, sulla, della. Városnév előtt nincs névelő: a Roma, in Italia.', ro:'În italiană prepoziția se contopește cu articolul: in + il = nel (nel cassetto), a + il = al (al mare), da + il = dal (dal medico), su + il = sul (sul tavolo), di + il = del (il libro del professore). Feminin: nella, alla, dalla, sulla, della. Înaintea orașului nu e articol: a Roma, in Italia.' },
   f:['in + il','→','*nel','·','a + il','→','*al','·','da + la','→','*dalla'],
   ex:['Le chiavi sono sul tavolo.|A kulcsok az asztalon vannak.|Cheile sunt pe masă.','Vado dal medico.|Orvoshoz megyek.|Merg la doctor.','Il latte è nel frigorifero.|A tej a hűtőben van.|Laptele e în frigider.'],
   pr:['Andiamo al mare.|A tengerhez megyünk.|Mergem la mare.|andiamo,al|nel','Il gatto è sulla sedia.|A macska a széken van.|Pisica e pe scaun.|è,sulla|nella','Torno dalla stazione.|Az állomásról jövök vissza.|Mă întorc de la gară.|torno,dalla|alla','Il quaderno è nella borsa.|A füzet a táskában van.|Caietul e în geantă.|è,nella|sulla','È la macchina del mio vicino.|Ez a szomszédom autója.|E mașina vecinului meu.|è,del|dal'] },
 { id:'ce', lv:'1–3',
   t:{ hu:'c\'è / ci sono – van valahol', ro:'c\'è / ci sono – există undeva' },
   x:{ hu:'Ha azt mondod, hogy valahol van (található) valami: c\'è (egy dolog) vagy ci sono (több). C\'è un bar qui vicino = Van itt a közelben egy bár. Ci sono due camere = Két szoba van. Az ismert dolog helyére viszont è: Dov\'è la stazione?', ro:'Când spui că undeva există ceva: c\'è (un lucru) sau ci sono (mai multe). C\'è un bar qui vicino = E un bar aici aproape. Ci sono due camere = Sunt două camere. Pentru locul unui lucru cunoscut: è – Dov\'è la stazione?' },
   f:['*c\'è','@egy dolog','·','*ci sono','@több'],
   ex:['C\'è un problema.|Van egy probléma.|Este o problemă.','Ci sono molte persone.|Sok ember van.|Sunt multe persoane.','C\'è una farmacia qui vicino?|Van itt a közelben gyógyszertár?|Există o farmacie aici aproape?'],
   pr:['C\'è un autobus oggi?|Van ma busz?|Există autobuz azi?|c\'è|ci,sono','Ci sono tre letti.|Három ágy van.|Sunt trei paturi.|ci,sono|c\'è','Non c\'è latte.|Nincs tej.|Nu e lapte.|non,c\'è|sono','Ci sono due bagni.|Két fürdőszoba van.|Sunt două băi.|ci,sono|c\'è','C\'è il sole.|Süt a nap.|E soare.|c\'è|ci,sono'] },
 { id:'passato', lv:'3–4',
   t:{ hu:'Múlt idő: ho mangiato (passato prossimo)', ro:'Trecutul: ho mangiato (passato prossimo)' },
   x:{ hu:'A beszélt olasz múlt ideje két részből áll: avere (ho, hai, ha…) + az ige befejezett alakja: -are → -ato, -ere → -uto, -ire → -ito. Ho mangiato, hai capito, abbiamo dormito. Sok gyakori ige rendhagyó: fatto, detto, visto, preso, scritto, letto.', ro:'Trecutul vorbit are două părți: avere (ho, hai, ha…) + participiul: -are → -ato, -ere → -uto, -ire → -ito. Ho mangiato, hai capito, abbiamo dormito. Multe verbe frecvente sunt neregulate: fatto, detto, visto, preso, scritto, letto.' },
   f:['*ho','mangi*ato','·','*abbiamo','dorm*ito','·','*ha','*fatto'],
   ex:['Ieri ho lavorato molto.|Tegnap sokat dolgoztam.|Ieri am lucrat mult.','Hai visto il film?|Láttad a filmet?|Ai văzut filmul?','Abbiamo comprato una casa.|Vettünk egy házat.|Am cumpărat o casă.'],
   pr:['Ho mangiato una pizza.|Ettem egy pizzát.|Am mâncat o pizza.|ho,mangiato|mangiavo','Lei ha scritto una lettera.|Ő írt egy levelet.|Ea a scris o scrisoare.|ha,scritto|scrivuto','Avete capito?|Értettétek?|Ați înțeles?|avete,capito|capite','Hanno fatto la spesa.|Bevásároltak.|Au făcut cumpărături.|hanno,fatto|facciato','Ho letto il libro.|Elolvastam a könyvet.|Am citit cartea.|ho,letto|leggiuto'] },
 { id:'essereavere', lv:'3–5',
   t:{ hu:'essere vagy avere a múlt időben?', ro:'essere sau avere la trecut?' },
   x:{ hu:'A mozgást és változást jelentő igék (andare, venire, arrivare, partire, uscire, tornare, restare, nascere) és a visszaható igék essere-vel képzik a múltat: sono andato, si è svegliata. Ilyenkor a befejezett alak igazodik: Marco è andato, Anna è andata, siamo arrivati. A többi ige avere-vel megy: ho mangiato.', ro:'Verbele de mișcare și schimbare (andare, venire, arrivare, partire, uscire, tornare, restare, nascere) și verbele reflexive fac trecutul cu essere: sono andato, si è svegliata. Atunci participiul se acordă: Marco è andato, Anna è andata, siamo arrivati. Celelalte verbe merg cu avere: ho mangiato.' },
   f:['*sono','andat*o / andat*a','·','*ho','mangiato'],
   ex:['Sono andato a Roma.|Rómába mentem (férfi).|Am mers la Roma.','Anna è arrivata tardi.|Anna későn érkezett.|Anna a sosit târziu.','Ho dormito male.|Rosszul aludtam.|Am dormit prost.'],
   pr:['Siamo partiti alle sei.|Hatkor indultunk.|Am plecat la șase.|siamo,partiti|abbiamo','Lei è uscita.|Ő (nő) elment otthonról.|Ea a ieșit.|è,uscita|uscito','Ho comprato il pane.|Vettem kenyeret.|Am cumpărat pâine.|ho,comprato|sono','Marco è tornato a casa.|Marco hazament.|Marco s-a întors acasă.|è,tornato|ha','Sono rimasta a casa.|Otthon maradtam (nő).|Am rămas acasă.|sono,rimasta|ho'] },
 { id:'pronomi', lv:'4–6',
   t:{ hu:'lo, la, gli, le – a névmás az ige előtt', ro:'lo, la, gli, le – pronumele înaintea verbului' },
   x:{ hu:'A tárgyas névmás (lo = őt/azt, hímn.; la = őt/azt, nőn.; li, le = őket) a ragozott ige ELÉ kerül: Lo vedo = Látom őt. Kinek? gli (neki – férfi), le (neki – nő): Gli scrivo. Múlt időben: L\'ho visto. Főnévi igenév végére tapad: Voglio vederlo.', ro:'Pronumele complement direct (lo = pe el/îl, la = pe ea/o, li, le = pe ei/ele) stă ÎNAINTEA verbului conjugat: Lo vedo = Îl văd. Cui? gli (lui), le (ei): Gli scrivo. La trecut: L\'ho visto. La infinitiv se lipește la final: Voglio vederlo.' },
   f:['*lo','vedo','·','*le','scrivo','·','voglio veder*lo'],
   ex:['Conosci Marco? – Sì, lo conosco.|Ismered Marcót? – Igen, ismerem.|Îl cunoști pe Marco? – Da, îl cunosc.','La chiamo domani.|Holnap felhívom (őt, nő).|O sun mâine.','Gli do un regalo.|Adok neki (férfi) egy ajándékot.|Îi dau un cadou.'],
   pr:['Lo vedo domani.|Holnap látom (őt).|Îl văd mâine.|lo,vedo|gli','La aiuto volentieri.|Szívesen segítek neki (nő).|O ajut cu plăcere.|la,aiuto|le','Gli telefono stasera.|Ma este felhívom (férfi).|Îl sun diseară.|gli,telefono|lo','Le porto i fiori.|Viszek neki (nő) virágot.|Îi duc flori.|le,porto|la','Li invito alla festa.|Meghívom őket a buliba.|Îi invit la petrecere.|li,invito|gli'] },
 { id:'riflessivi', lv:'3–4',
   t:{ hu:'Visszaható igék: mi alzo, ti chiami', ro:'Verbe reflexive: mi alzo, ti chiami' },
   x:{ hu:'Sok mindennapi ige visszaható: alzarsi (felkelni), lavarsi (mosakodni), svegliarsi, vestirsi, chiamarsi. A névmás (mi, ti, si, ci, vi, si) az ige elé kerül: Mi alzo alle sette. Múlt időben essere-vel: Mi sono alzato.', ro:'Multe verbe zilnice sunt reflexive: alzarsi (a se scula), lavarsi (a se spăla), svegliarsi, vestirsi, chiamarsi. Pronumele (mi, ti, si, ci, vi, si) stă înaintea verbului: Mi alzo alle sette. La trecut cu essere: Mi sono alzato.' },
   f:['*mi','alzo','·','*ti','chiami','·','*si','veste'],
   ex:['Mi sveglio presto.|Korán ébredek.|Mă trezesc devreme.','Come si chiama tuo figlio?|Hogy hívják a fiadat?|Cum se numește fiul tău?','Ci vediamo domani.|Holnap találkozunk.|Ne vedem mâine.'],
   pr:['Mi lavo la mattina.|Reggel mosakszom.|Mă spăl dimineața.|mi,lavo|si','Lei si chiama Anna.|Őt Annának hívják.|Ea se numește Anna.|si,chiama|mi','Ti siedi qui?|Ide ülsz?|Te așezi aici?|ti,siedi|si','Ci alziamo tardi.|Későn kelünk.|Ne sculăm târziu.|ci,alziamo|si','Si vestono in fretta.|Gyorsan felöltöznek.|Se îmbracă repede.|si,vestono|mi'] },
 { id:'imperfetto', lv:'5–6',
   t:{ hu:'Imperfetto: háttér és szokás a múltban', ro:'Imperfetto: fundal și obicei în trecut' },
   x:{ hu:'Történetmesélésnél a háttér, ami tartott, vagy szokás volt, imperfettóban van: -avo, -evo, -ivo (parlavo, leggevo, dormivo). Da bambino andavo al mare. Faceva freddo. Az egyszeri esemény passato prossimóban: Leggevo quando è arrivato Marco.', ro:'În povestire, fundalul care dura sau obiceiul stă la imperfetto: -avo, -evo, -ivo (parlavo, leggevo, dormivo). Da bambino andavo al mare. Faceva freddo. Evenimentul unic stă la passato prossimo: Leggevo quando è arrivato Marco.' },
   f:['@háttér','*leggevo','·','@esemény','*è arrivato'],
   ex:['Da piccolo abitavo a Napoli.|Kiskoromban Nápolyban laktam.|Când eram mic locuiam la Napoli.','Faceva freddo e pioveva.|Hideg volt és esett.|Era frig și ploua.','Dormivo quando hai chiamato.|Aludtam, amikor hívtál.|Dormeam când ai sunat.'],
   pr:['Andavamo spesso al mare.|Gyakran jártunk a tengerre.|Mergeam des la mare.|andavamo|siamo','Mangiavo quando è arrivata Anna.|Ettem, amikor Anna megérkezett.|Mâncam când a sosit Anna.|mangiavo,è,arrivata|ho','Ieri ho visto Marco.|Tegnap láttam Marcót.|Ieri l-am văzut pe Marco.|ho,visto|vedevo','Ero stanco e sono andato a letto.|Fáradt voltam, és lefeküdtem.|Eram obosit și m-am culcat.|ero,sono,andato|stato','Da giovane giocava a tennis.|Fiatalon teniszezett.|În tinerețe juca tenis.|giocava|ha'] },
 { id:'futuro', lv:'3–4',
   t:{ hu:'Jövő idő: -rò, -rai, -rà', ro:'Viitorul: -rò, -rai, -rà' },
   x:{ hu:'A jövő idő egy szóban van: parlerò, parlerai, parlerà, parleremo, parlerete, parleranno. Rendhagyó: sarò (essere), avrò (avere), andrò, farò, verrò. A beszédben gyakran jelen idő is elég: Domani vado a Roma = Holnap Rómába megyek.', ro:'Viitorul e un singur cuvânt: parlerò, parlerai, parlerà, parleremo, parlerete, parleranno. Neregulate: sarò (essere), avrò (avere), andrò, farò, verrò. În vorbire adesea ajunge prezentul: Domani vado a Roma.' },
   f:['parler*ò','·','*sarò','·','*andrò'],
   ex:['Ti chiamerò stasera.|Ma este felhívlak.|Te voi suna diseară.','Domani pioverà.|Holnap esni fog.|Mâine va ploua.','Vedremo.|Majd meglátjuk.|Vom vedea.'],
   pr:['Studierò stasera.|Ma este tanulni fogok.|Voi învăța diseară.|studierò|studio','Lei cucinerà la cena.|Ő fogja megfőzni a vacsorát.|Ea va găti cina.|cucinerà|cucina','Compreremo il pane.|Kenyeret fogunk venni.|Vom cumpăra pâine.|compreremo|compriamo','Sarai a casa domani?|Otthon leszel holnap?|Vei fi acasă mâine?|sarai|sei','Andranno a Roma.|Rómába fognak menni.|Vor merge la Roma.|andranno|vanno'] },
 { id:'comp', lv:'3–4',
   t:{ hu:'Hasonlítás: più … di, il più', ro:'Comparația: più … di, il più' },
   x:{ hu:'-bb: più + melléknév + di (mint): più grande di te. Kevésbé: meno … di. Egyforma: … come / quanto. A leg…: il più grande, la più bella. Rendhagyó: buono → migliore (jobb), cattivo → peggiore, és a határozószóknál bene → meglio, male → peggio.', ro:'Comparativ: più + adjectiv + di (decât): più grande di te. Mai puțin: meno … di. La fel: … come / quanto. Superlativ: il più grande, la più bella. Neregulat: buono → migliore, cattivo → peggiore, iar la adverbe bene → meglio, male → peggio.' },
   f:['*più','grande','*di','·','*il più','bello'],
   ex:['Roma è più grande di Firenze.|Róma nagyobb Firenzénél.|Roma e mai mare decât Florența.','Mio fratello è più alto di me.|A bátyám magasabb nálam.|Fratele meu e mai înalt decât mine.','È la pizza migliore.|Ez a legjobb pizza.|E cea mai bună pizza.'],
   pr:['Il treno è più veloce dell\'autobus.|A vonat gyorsabb a busznál.|Trenul e mai rapid decât autobuzul.|è|come','Anna è alta come Marco.|Anna olyan magas, mint Marco.|Anna e la fel de înaltă ca Marco.|è|di','Oggi fa più caldo.|Ma melegebb van.|Azi e mai cald.|fa|il','Questo è il più caro.|Ez a legdrágább.|Acesta e cel mai scump.|è|di','Oggi sto meglio.|Ma jobban vagyok.|Azi mă simt mai bine.|sto|migliore'] },
 { id:'condiz', lv:'5–6',
   t:{ hu:'Feltételes mód: vorrei, potrei', ro:'Condiționalul: vorrei, potrei' },
   x:{ hu:'A feltételes mód: -rei, -resti, -rebbe… (parlerei, mangeresti, potrebbe). Udvarias kérés: Vorrei un caffè = Kérnék egy kávét. Potresti aiutarmi? = Segítenél? Ha valami nem valós: Se avessi tempo, verrei = Ha lenne időm, jönnék (a „se” után congiuntivo jön!).', ro:'Condiționalul: -rei, -resti, -rebbe… (parlerei, mangeresti, potrebbe). Cerere politicoasă: Vorrei un caffè = Aș vrea o cafea. Potresti aiutarmi? = M-ai putea ajuta? Ipoteza: Se avessi tempo, verrei = Dacă aș avea timp, aș veni (după „se” vine congiuntivo!).' },
   f:['*vorrei','un caffè','·','se','*avessi','…','*verrei'],
   ex:['Vorrei un caffè.|Kérnék egy kávét.|Aș vrea o cafea.','Che cosa faresti?|Mit csinálnál?|Ce ai face?','Se avessi soldi, viaggerei.|Ha lenne pénzem, utaznék.|Dacă aș avea bani, aș călători.'],
   pr:['Vorrei il conto.|Kérném a számlát.|Aș vrea nota.|vorrei|voglio','Potresti ripetere?|Megismételnéd?|Ai putea repeta?|potresti|puoi','Sarebbe bello.|Szép lenne.|Ar fi frumos.|sarebbe|è','Se piovesse, resteremmo a casa.|Ha esne, otthon maradnánk.|Dacă ar ploua, am rămâne acasă.|piovesse,resteremmo|piove','Andrei volentieri al mare.|Szívesen mennék a tengerre.|Aș merge cu plăcere la mare.|andrei|vado'] },
 { id:'congiuntivo', lv:'6–8',
   t:{ hu:'Congiuntivo: penso che sia', ro:'Congiuntivo: penso che sia' },
   x:{ hu:'Vélemény, érzés, kívánság, kétség után (penso che, credo che, spero che, voglio che, è importante che) a mellékmondat igéje congiuntivóban van: Penso che sia vero. Spero che tu stia bene. Alakjai: -i (parli), -a (scriva, dorma); rendhagyó: sia (essere), abbia (avere), vada, faccia.', ro:'După părere, sentiment, dorință, îndoială (penso che, credo che, spero che, voglio che, è importante che), verbul din subordonată stă la congiuntivo: Penso che sia vero. Spero che tu stia bene. Forme: -i (parli), -a (scriva, dorma); neregulate: sia (essere), abbia (avere), vada, faccia.' },
   f:['penso','che','*sia','·','spero','che','*venga'],
   ex:['Penso che sia vero.|Szerintem igaz.|Cred că e adevărat.','Spero che tu stia bene.|Remélem, jól vagy.|Sper că ești bine.','È importante che tu venga.|Fontos, hogy eljöjj.|E important să vii.'],
   pr:['Credo che abbia ragione.|Azt hiszem, igaza van.|Cred că are dreptate.|abbia|ha','Voglio che tu dorma.|Azt akarom, hogy aludj.|Vreau să dormi.|dorma|dormi','Spero che arrivino presto.|Remélem, hamar megérkeznek.|Sper să sosească repede.|arrivino|arrivano','Penso che sia tardi.|Szerintem késő van.|Cred că e târziu.|sia|è','È meglio che tu vada.|Jobb, ha mész.|E mai bine să pleci.|vada|vai'] },
 { id:'stare', lv:'3–5',
   t:{ hu:'stare + -ando/-endo: éppen most', ro:'stare + -ando/-endo: chiar acum' },
   x:{ hu:'Ha valami éppen most zajlik: stare (sto, stai, sta…) + az ige -ando / -endo alakja: Sto mangiando = éppen eszem. Sta piovendo = éppen esik. A stare egyébként hogylétre is jó: Come stai? – Sto bene.', ro:'Dacă ceva se întâmplă chiar acum: stare (sto, stai, sta…) + forma în -ando / -endo: Sto mangiando = tocmai mănânc. Sta piovendo = plouă acum. Stare se folosește și pentru stare: Come stai? – Sto bene.' },
   f:['*sto','mangi*ando','·','*sta','piov*endo'],
   ex:['Sto cucinando.|Éppen főzök.|Tocmai gătesc.','Sta piovendo.|Esik az eső.|Plouă.','Che cosa stai facendo?|Mit csinálsz éppen?|Ce faci acum?'],
   pr:['Sta dormendo.|Éppen alszik.|Doarme acum.|sta,dormendo|dorme','Stiamo aspettando l\'autobus.|Várjuk a buszt.|Așteptăm autobuzul.|stiamo,aspettando|aspettiamo','Sto leggendo un libro.|Éppen egy könyvet olvasok.|Citesc o carte.|sto,leggendo|leggo','I bambini stanno giocando.|A gyerekek éppen játszanak.|Copiii se joacă.|stanno,giocando|giocano','Sto bene, grazie.|Jól vagyok, köszönöm.|Sunt bine, mulțumesc.|sto|sono'] }
];
NY_T.it.lbl = { ro:{ 'Ki?/Mi?':'Cine?/Ce?', 'többi':'restul', 'Kérdőszó':'Cuvânt interogativ', 'ige':'verb', 'egy dolog':'un lucru', 'több':'mai multe', 'háttér':'fundal', 'esemény':'eveniment' } };
// hibafelismerés a kirakósnál: melyik témához tartozik a hiba (az olasz szabályok szerint)
NY_T.it.diag = function(picked, it, forms){
  const A = picked.map(t=>lc(strip(t))), C = tokens(it).map(t=>lc(strip(t)));
  const out = new Set(), q = /\?\s*$/.test(it);
  const sameSet = A.length === C.length && [...A].sort().join(' ') === [...C].sort().join(' ');
  if(sameSet){ out.add(q ? 'kerdes' : C.some(x=>['lo','la','li','le','gli','mi','ti','ci','vi','si'].includes(x)) ? 'pronomi' : C.some(x=>/^(più|meno|di|come)$/.test(x)) ? 'comp' : 'rend'); return [...out]; }
  const left = [...A], miss = [];
  C.forEach(w=>{ const i = left.indexOf(w); if(i >= 0) left.splice(i,1); else miss.push(w); });
  const AV = ['ho','hai','ha','abbiamo','avete','hanno'], ES = ['sono','sei','è','siamo','siete'];
  const PREP = ['nel','nella','nei','nelle','al','alla','ai','alle','dal','dalla','dai','dalle','sul','sulla','sui','sulle','del','della','dei','delle','allo','dallo','sullo','dello','nello'];
  const PART = w => /(ato|ata|ati|ate|uto|uta|uti|ute|ito|ita|iti|ite)$/.test(w) || ['fatto','detto','visto','preso','scritto','letto','stato','messo','rimasto','rimasta','venuto','venuta'].includes(w);
  miss.forEach(w=>{
    if(['il','lo','la','l\'','un','uno','una','un\'','i','gli','le'].includes(w) && C.indexOf(w) === 0) out.add('articolo');
    else if(PREP.includes(w)) out.add('prep');
    else if(['non','niente','nessuno','mai','nulla'].includes(w)) out.add('tagad');
    else if(['piace','piacciono'].includes(w)) out.add('piacere');
    else if(['c\'è','ci'].includes(w) && C.some(x=>['c\'è','sono'].includes(x))) out.add('ce');
    else if(['lo','la','li','le','gli','l\'ho'].includes(w)) out.add('pronomi');
    else if(['mi','ti','si','ci','vi'].includes(w)) out.add('riflessivi');
    else if((AV.includes(w) || ES.includes(w)) && C.some(PART)) out.add(C.some(x=>/(ata|ati|ate|uta|ita|iti)$/.test(x)) || ES.includes(w) ? 'essereavere' : 'passato');
    else if(PART(w)) out.add(C.some(x=>ES.includes(x)) ? 'essereavere' : 'passato');
    else if(/(avo|evo|ivo|ava|eva|iva|avamo|evamo|ivamo|avano|evano|ivano)$/.test(w)) out.add('imperfetto');
    else if(/(rò|rai|rà|remo|rete|ranno)$/.test(w)) out.add('futuro');
    else if(/(rei|resti|rebbe|remmo|reste|rebbero)$/.test(w)) out.add('condiz');
    else if(['sia','abbia','vada','faccia','venga','stia'].includes(w) || C.includes('che') && (forms||[]).includes(w)) out.add('congiuntivo');
    else if(['sto','stai','sta','stiamo','state','stanno'].includes(w) || /(ando|endo)$/.test(w)) out.add('stare');
    else if(['più','meno','di','come','migliore','meglio','peggio','peggiore'].includes(w)) out.add('comp');
    else if(['sono','sei','è','siamo','siete','ho','hai','ha','abbiamo','avete','hanno','vado','vai','va','faccio','fai','fa'].includes(w)) out.add('rendh');
    else if(/(i|e)$/.test(w) && !(forms||[]).includes(w) && C.some(x=>['i','gli','le'].includes(x))) out.add('plurale');
    else if((forms||[]).includes(w)) out.add('ige');
  });
  return [...out];
};
// Oko súgásai az olasz tipikus hibáira (a többi anyanyelvre az AI fordítja)
NY_T.it.hint = {
  rend:{ hu:'Psszt… olaszul a sorrend: ki – ige – többi, és az alany el is maradhat.', ro:'Psst… în italiană ordinea e: cine – verb – restul, iar subiectul poate lipsi.' },
  articolo:{ hu:'Psszt… s+mássalhangzó és z előtt lo: lo zaino; magánhangzó előtt l\': l\'acqua.', ro:'Psst… înaintea lui s+consoană și z vine lo: lo zaino; înaintea vocalei l\': l\'acqua.' },
  plurale:{ hu:'Psszt… -o → -i, -a → -e, -e → -i; a névelő is: i, gli, le.', ro:'Psst… -o → -i, -a → -e, -e → -i; și articolul: i, gli, le.' },
  ige:{ hu:'Psszt… az ige vége mutatja, ki csinálja: parlo, parli, parla.', ro:'Psst… terminația arată cine face: parlo, parli, parla.' },
  rendh:{ hu:'Psszt… sono, sei, è · ho, hai, ha · vado, faccio – ezeket egyben kell tudni.', ro:'Psst… sono, sei, è · ho, hai, ha · vado, faccio – se învață ca atare.' },
  kerdes:{ hu:'Psszt… a kérdés sorrendje ugyanaz, csak a kérdőszó jön elöl.', ro:'Psst… întrebarea are aceeași ordine, doar cuvântul interogativ vine primul.' },
  tagad:{ hu:'Psszt… a non az ige elé kerül, és a niente / nessuno / mai mellett is ott marad.', ro:'Psst… non stă înaintea verbului și rămâne și lângă niente / nessuno / mai.' },
  piacere:{ hu:'Psszt… mi piace il caffè, de mi piacciono i gatti – ahhoz igazodik, ami tetszik.', ro:'Psst… mi piace il caffè, dar mi piacciono i gatti – se acordă cu ce place.' },
  prep:{ hu:'Psszt… in + il = nel, a + il = al, da + la = dalla, su + il = sul.', ro:'Psst… in + il = nel, a + il = al, da + la = dalla, su + il = sul.' },
  ce:{ hu:'Psszt… c\'è = van (egy dolog), ci sono = van (több).', ro:'Psst… c\'è = există (un lucru), ci sono = există (mai multe).' },
  passato:{ hu:'Psszt… ho / hai / ha + -ato / -uto / -ito; rendhagyó: fatto, visto, scritto.', ro:'Psst… ho / hai / ha + -ato / -uto / -ito; neregulat: fatto, visto, scritto.' },
  essereavere:{ hu:'Psszt… mozgásnál essere: sono andato, è arrivata – és a vége igazodik.', ro:'Psst… la verbele de mișcare essere: sono andato, è arrivata – și terminația se acordă.' },
  pronomi:{ hu:'Psszt… a lo / la / gli / le a ragozott ige ELÉ kerül: lo vedo.', ro:'Psst… lo / la / gli / le stau ÎNAINTEA verbului conjugat: lo vedo.' },
  riflessivi:{ hu:'Psszt… a mi / ti / si az ige elé kerül: mi alzo, si chiama.', ro:'Psst… mi / ti / si stau înaintea verbului: mi alzo, si chiama.' },
  imperfetto:{ hu:'Psszt… háttér és szokás: andavo, faceva; egyszeri esemény: è arrivato.', ro:'Psst… fundal și obicei: andavo, faceva; eveniment unic: è arrivato.' },
  futuro:{ hu:'Psszt… jövő idő egy szóban: parlerò, sarai, andranno.', ro:'Psst… viitorul e un cuvânt: parlerò, sarai, andranno.' },
  comp:{ hu:'Psszt… più … di = -bb, mint; il più = a leg…; bene → meglio.', ro:'Psst… più … di = mai … decât; il più = cel mai; bene → meglio.' },
  condiz:{ hu:'Psszt… udvariasan: vorrei, potresti; a „se” után congiuntivo: se avessi.', ro:'Psst… politicos: vorrei, potresti; după „se” vine congiuntivo: se avessi.' },
  congiuntivo:{ hu:'Psszt… penso che / spero che után congiuntivo: sia, abbia, venga.', ro:'Psst… după penso che / spero che vine congiuntivo: sia, abbia, venga.' },
  stare:{ hu:'Psszt… éppen most: sto / sta + -ando / -endo.', ro:'Psst… chiar acum: sto / sta + -ando / -endo.' }
};
