// Okoling – Nyelvtan, tanult nyelv: spanyol. Ugyanaz a felépítés, mint a németnél (nyelvtan.js) és az angolnál (ny.en.js):
// cím, rövid magyarázat, képlet-csipek, 3 példa, 5 gyakorló mondat.
// Mondat: 'spanyol|magyar|román|igei részek|csalik'. A többi anyanyelvre a magyar szöveget az AI fordítja le egyszer (tx.js), utána tárolva marad.
// A témák a spanyol tipikus buktatóira épülnek: ser/estar, nem (el/la), gustar, szótőváltó igék, por/para, a két múlt idő, subjuntivo.
'use strict';
window.NY_T = window.NY_T || {};
NY_T.es = [
 { id:'rend', lv:'0–1',
   t:{ hu:'Szórend: ki – ige – többi (az alany el is maradhat)', ro:'Ordinea: cine – verb – restul (subiectul poate lipsi)' },
   x:{ hu:'A spanyol mondat sorrendje általában: ki – ige – többi. Mivel az ige végéből úgyis látszik, ki csinálja, az alanyt (yo, tú…) legtöbbször elhagyják: „Vivo en Madrid” = Madridban lakom.', ro:'Ordinea obișnuită: cine – verb – restul. Pentru că terminația verbului arată cine face acțiunea, subiectul (yo, tú…) se omite de obicei, ca în română: „Vivo en Madrid” = Locuiesc în Madrid.' },
   f:['@Ki?/Mi?','*ige','@többi'],
   ex:['Bebo café.|Kávét iszom.|Beau cafea.','Mi hermana trabaja en una tienda.|A húgom egy boltban dolgozik.|Sora mea lucrează într-un magazin.','Cenamos a las ocho.|Nyolckor vacsorázunk.|Cinăm la opt.'],
   pr:['Me gusta el té.|Szeretem a teát.|Îmi place ceaiul.|gusta|gustan','Pablo lee el periódico.|Pablo újságot olvas.|Pablo citește ziarul.|lee|leo','Vemos la tele por la noche.|Este tévét nézünk.|Ne uităm la televizor seara.|vemos|ven','Mis amigos juegan al fútbol.|A barátaim fociznak.|Prietenii mei joacă fotbal.|juegan|juega','Abro la ventana.|Kinyitom az ablakot.|Deschid fereastra.|abro|abre'] },
 { id:'sereste', lv:'1–3',
   t:{ hu:'ser vagy estar? (mindkettő „lenni”)', ro:'ser sau estar? (amândouă „a fi”)' },
   x:{ hu:'A spanyolnak két „lenni” igéje van. SER = ami állandó, ami valaki/valami lényege: ki, mi, honnan, milyen (soy Ana, es alto, es de Hungría). ESTAR = állapot és hely: hogy van, hol van (estoy cansado, está en casa). Ugyanaz a szó mást jelent: es aburrido = unalmas (természete), está aburrido = unatkozik (most).', ro:'Spaniola are două verbe „a fi”. SER = ce e permanent, esența: cine, ce, de unde, cum este (soy Ana, es alto, es de Rumanía). ESTAR = stare și loc: cum e, unde e (estoy cansado, está en casa). Același cuvânt înseamnă altceva: es aburrido = e plictisitor, está aburrido = se plictisește (acum).' },
   f:['*ser','@ki? mi? milyen? honnan?','·','*estar','@hogy van? hol van?'],
   ex:['Soy profesora.|Tanár vagyok.|Sunt profesoară.','Estoy cansada.|Fáradt vagyok.|Sunt obosită.','Madrid está en España.|Madrid Spanyolországban van.|Madrid este în Spania.'],
   pr:['Mi padre es médico.|Apám orvos.|Tatăl meu este medic.|es|está','La sopa está fría.|A leves hideg.|Supa e rece.|está|es','Somos de Rumanía.|Romániából jöttünk.|Suntem din România.|somos|estamos','¿Dónde estás?|Hol vagy?|Unde ești?|estás|eres','La casa es muy grande.|A ház nagyon nagy.|Casa este foarte mare.|es|está'] },
 { id:'nem', lv:'0–2',
   t:{ hu:'el vagy la? – a főnevek neme', ro:'el sau la? – genul substantivelor' },
   x:{ hu:'Minden főnév hímnemű (el, un) vagy nőnemű (la, una). Az -o végűek többnyire hímneműek, az -a végűek nőneműek – de vannak kivételek, ezeket névelővel együtt érdemes tanulni: el día, el problema, el mapa, la mano, la foto. Az el agua nőnemű, csak a hangsúlyos a- miatt kap el-t: el agua fría.', ro:'Fiecare substantiv e masculin (el, un) sau feminin (la, una). Cele în -o sunt de obicei masculine, cele în -a feminine – dar există excepții, de învățat cu articol: el día, el problema, el mapa, la mano, la foto. El agua e feminin, primește el doar din cauza lui a- accentuat: el agua fría.' },
   f:['*el','libro','*la','casa','·','*el','problema','*la','mano'],
   ex:['El coche es nuevo.|Az autó új.|Mașina e nouă.','La mesa está limpia.|Az asztal tiszta.|Masa e curată.','Tengo un problema.|Van egy problémám.|Am o problemă.'],
   pr:['El día es largo.|A nap hosszú.|Ziua e lungă.|es|La','La mano está fría.|A kéz hideg.|Mâna e rece.|está|El','Necesito una llave.|Kell egy kulcs.|Am nevoie de o cheie.|necesito|un','El mapa está aquí.|A térkép itt van.|Harta e aici.|está|La','La foto es bonita.|A fénykép szép.|Fotografia e frumoasă.|es|El'] },
 { id:'tobbes', lv:'1–2',
   t:{ hu:'Többes szám és egyeztetés', ro:'Pluralul și acordul' },
   x:{ hu:'Magánhangzó után -s, mássalhangzó után -es kerül a szó végére: casa → casas, ciudad → ciudades. A névelő (los, las) és a melléknév is igazodik: las casas blancas. Ez a magyarban nincs, ezért könnyű elfelejteni: a melléknév is többes számba megy!', ro:'După vocală se adaugă -s, după consoană -es: casa → casas, ciudad → ciudades. Articolul (los, las) și adjectivul se acordă și ele: las casas blancas.' },
   f:['el libro','→','*los libros','·','la ciudad','→','*las ciudades'],
   ex:['Los niños juegan.|A gyerekek játszanak.|Copiii se joacă.','Las tiendas están cerradas.|A boltok zárva vannak.|Magazinele sunt închise.','Tengo dos hermanos.|Két testvérem van.|Am doi frați.'],
   pr:['Las flores son bonitas.|A virágok szépek.|Florile sunt frumoase.|son|bonita','Los vasos están limpios.|A poharak tiszták.|Paharele sunt curate.|están|limpio','Compramos tres panes.|Három kenyeret veszünk.|Cumpărăm trei pâini.|compramos|pans','Las ciudades son grandes.|A városok nagyok.|Orașele sunt mari.|son|grande','Los coches son nuevos.|Az autók újak.|Mașinile sunt noi.|son|nuevo'] },
 { id:'ige', lv:'1–2',
   t:{ hu:'Jelen idő: -ar, -er, -ir igék', ro:'Prezentul: verbe în -ar, -er, -ir' },
   x:{ hu:'Az ige vége mutatja, ki csinálja – mint a magyarban. hablar: hablo, hablas, habla, hablamos, habláis, hablan. comer: como, comes, come… vivir: vivo, vives, vive, vivimos, vivís, viven. Ezért nem kell kitenni, hogy „yo” vagy „tú”.', ro:'Terminația verbului arată cine face acțiunea – ca în română. hablar: hablo, hablas, habla, hablamos, habláis, hablan. comer: como, comes, come… vivir: vivo, vives, vive, vivimos, vivís, viven.' },
   f:['habl*o','habl*as','habl*a','habl*amos','habl*an'],
   ex:['Hablo un poco de español.|Beszélek egy kicsit spanyolul.|Vorbesc puțin spaniolă.','¿Dónde vives?|Hol laksz?|Unde locuiești?','Ella trabaja mucho.|Ő sokat dolgozik.|Ea lucrează mult.'],
   pr:['Comemos a las dos.|Kettőkor eszünk.|Mâncăm la două.|comemos|comen','Ana vive en Sevilla.|Ana Sevillában lakik.|Ana locuiește în Sevilla.|vive|vivo','¿Hablas inglés?|Beszélsz angolul?|Vorbești engleză?|hablas|habla','Ellos trabajan hoy.|Ők ma dolgoznak.|Ei lucrează azi.|trabajan|trabaja','Escribo una carta.|Levelet írok.|Scriu o scrisoare.|escribo|escribe'] },
 { id:'tovalto', lv:'2–3',
   t:{ hu:'Szótőváltó igék: quiero, puedo, pido', ro:'Verbe cu schimbare de rădăcină: quiero, puedo, pido' },
   x:{ hu:'Sok gyakori igében a hangsúlyos tőhangzó megváltozik: e → ie (querer: quiero), o → ue (poder: puedo), e → i (pedir: pido). A „mi” és „ti” alakban viszont nem változik: queremos, podemos – ott nem a tőre esik a hangsúly.', ro:'În multe verbe vocala accentuată din rădăcină se schimbă: e → ie (querer: quiero), o → ue (poder: puedo), e → i (pedir: pido). La „noi” și „voi” nu se schimbă: queremos, podemos.' },
   f:['querer','→','*quiero','·','poder','→','*puedo','·','pedir','→','*pido','·','*podemos'],
   ex:['Quiero un café.|Egy kávét kérek.|Vreau o cafea.','¿Puedes ayudarme?|Tudsz segíteni?|Poți să mă ajuți?','Duermo ocho horas.|Nyolc órát alszom.|Dorm opt ore.'],
   pr:['¿Puedo entrar?|Bejöhetek?|Pot să intru?|puedo|podo','Ella quiere agua.|Ő vizet kér.|Ea vrea apă.|quiere|quere','Pido la cuenta.|Kérem a számlát.|Cer nota.|pido|pedo','Podemos ir mañana.|Holnap mehetünk.|Putem merge mâine.|podemos|puedemos','El niño duerme.|A gyerek alszik.|Copilul doarme.|duerme|dorme'] },
 { id:'rendh', lv:'2–3',
   t:{ hu:'Rendhagyó „én” alakok: tengo, hago, voy', ro:'Forme neregulate la „eu”: tengo, hago, voy' },
   x:{ hu:'Néhány nagyon gyakori ige „én” alakja rendhagyó, ezeket külön kell megjegyezni: tener → tengo, hacer → hago, poner → pongo, salir → salgo, decir → digo, venir → vengo, conocer → conozco. Az ir (menni) teljesen rendhagyó: voy, vas, va, vamos, van.', ro:'Câteva verbe foarte frecvente au forma de „eu” neregulată: tener → tengo, hacer → hago, poner → pongo, salir → salgo, decir → digo, venir → vengo, conocer → conozco. Ir e complet neregulat: voy, vas, va, vamos, van.' },
   f:['tener','→','*tengo','·','hacer','→','*hago','·','ir','→','*voy'],
   ex:['Tengo dos hijos.|Két gyerekem van.|Am doi copii.','Hago la cena.|Megcsinálom a vacsorát.|Fac cina.','Voy al trabajo en tren.|Vonattal megyek dolgozni.|Merg la muncă cu trenul.'],
   pr:['Salgo a las siete.|Hétkor indulok.|Plec la șapte.|salgo|salo','Digo la verdad.|Az igazat mondom.|Spun adevărul.|digo|dico','Vengo mañana.|Holnap jövök.|Vin mâine.|vengo|veno','Conozco a Pablo.|Ismerem Pablót.|Îl cunosc pe Pablo.|conozco|conoco','Pongo la mesa.|Megterítek.|Pun masa.|pongo|pono'] },
 { id:'kerdes', lv:'1–2',
   t:{ hu:'Kérdés: ¿…? és a kérdőszavak', ro:'Întrebarea: ¿…? și cuvintele interogative' },
   x:{ hu:'A spanyol kérdés elé fordított kérdőjel kerül: ¿Tienes tiempo? Nincs külön segédige, mint az angolban: a kérdést a hanglejtés és a kérdőjel adja. A kérdőszavak ékezetesek: qué, dónde, cuándo, cómo, quién, cuánto – utánuk jön az ige, majd az alany: ¿Dónde vive Ana?', ro:'Întrebarea începe cu semnul întors: ¿Tienes tiempo? Nu există verb auxiliar: întrebarea o dă intonația. Cuvintele interogative au accent: qué, dónde, cuándo, cómo, quién, cuánto – după ele vine verbul, apoi subiectul: ¿Dónde vive Ana?' },
   f:['*¿','@Kérdőszó','*ige','@Ki?','@többi','*?'],
   ex:['¿Tienes hambre?|Éhes vagy?|Ți-e foame?','¿Dónde está el baño?|Hol van a fürdőszoba?|Unde e baia?','¿Qué hace tu hermano?|Mit csinál a bátyád?|Ce face fratele tău?'],
   pr:['¿Cuándo empieza el curso?|Mikor kezdődik a tanfolyam?|Când începe cursul?|empieza|empiezo','¿Cómo te llamas?|Hogy hívnak?|Cum te numești?|llamas|llamo','¿Dónde vive tu madre?|Hol lakik az anyád?|Unde locuiește mama ta?|vive|vives','¿Cuánto cuesta el billete?|Mennyibe kerül a jegy?|Cât costă biletul?|cuesta|costa','¿Quién viene hoy?|Ki jön ma?|Cine vine azi?|viene|vienen'] },
 { id:'tagad', lv:'1–2',
   t:{ hu:'Tagadás: no – és a kettős tagadás', ro:'Negația: no – și dubla negație' },
   x:{ hu:'A tagadó „no” közvetlenül az ige elé kerül: No trabajo hoy. A nada, nadie, nunca mellett is ott marad a no – mint a magyarban („nem látok senkit”): No veo a nadie, No como nunca carne. Ha a nunca/nadie elöl áll, a no elmarad: Nunca como carne.', ro:'„No” stă direct înaintea verbului: No trabajo hoy. Cu nada, nadie, nunca rămâne și no – ca în română („nu văd pe nimeni”): No veo a nadie. Dacă nunca/nadie stă înainte, no dispare: Nunca como carne.' },
   f:['*no','+','@ige','·','*no','@ige','*nada / nadie / nunca'],
   ex:['No entiendo.|Nem értem.|Nu înțeleg.','No tengo nada.|Nincs semmim.|N-am nimic.','Nunca bebo café.|Soha nem iszom kávét.|Nu beau niciodată cafea.'],
   pr:['No hablo alemán.|Nem beszélek németül.|Nu vorbesc germana.|no,hablo|nada','No veo a nadie.|Nem látok senkit.|Nu văd pe nimeni.|no,veo|nada','Ella no come carne.|Ő nem eszik húst.|Ea nu mănâncă carne.|no,come|nunca','No quiero nada.|Nem kérek semmit.|Nu vreau nimic.|no,quiero|nadie','No llamas nunca.|Sosem hívsz.|Nu suni niciodată.|no,llamas|nada'] },
 { id:'gustar', lv:'2–3',
   t:{ hu:'Me gusta – fordított szerkezet', ro:'Me gusta – construcția inversă' },
   x:{ hu:'„Szeretem a kávét” spanyolul: Me gusta el café – szó szerint „nekem tetszik a kávé”. Az ige ahhoz igazodik, ami tetszik: me gusta el café, de me gustan los perros (többes!). Ki szereti? me, te, le, nos, les. Ugyanígy: me duele la cabeza (fáj a fejem), me interesa, me encanta.', ro:'„Îmi place cafeaua” = Me gusta el café – exact ca în română. Verbul se acordă cu ce place: me gusta el café, dar me gustan los perros. Cui? me, te, le, nos, les. La fel: me duele la cabeza, me interesa, me encanta.' },
   f:['*me','*gusta','el café','·','*me','*gustan','los perros'],
   ex:['Me gusta la música.|Szeretem a zenét.|Îmi place muzica.','¿Te gustan los gatos?|Szereted a macskákat?|Îți plac pisicile?','Me duele la cabeza.|Fáj a fejem.|Mă doare capul.'],
   pr:['Me gustan las películas.|Szeretem a filmeket.|Îmi plac filmele.|gustan|gusta','Le gusta bailar.|Ő szeret táncolni.|Îi place să danseze.|gusta|gustan','Nos gusta el mar.|Szeretjük a tengert.|Ne place marea.|gusta|gustamos','Me duelen los pies.|Fáj a lábam.|Mă dor picioarele.|duelen|duele','¿Te gusta el queso?|Szereted a sajtot?|Îți place brânza?|gusta|gustas'] },
 { id:'hay', lv:'1–2',
   t:{ hu:'hay vagy está? (van valahol)', ro:'hay sau está? (există / se află)' },
   x:{ hu:'HAY = van (létezik, akad) valami, amit még nem neveztünk meg: Hay un bar aquí = Van itt egy bár. ESTÁ = a konkrét, ismert dolog hol van: El bar está aquí = A bár itt van. A hay alakja sosem változik: hay un libro, hay dos libros.', ro:'HAY = există ceva (încă nenumit): Hay un bar aquí = Aici e un bar. ESTÁ = unde se află lucrul cunoscut: El bar está aquí = Barul e aici. Hay nu se schimbă: hay un libro, hay dos libros.' },
   f:['*hay','un / una / dos…','·','el / la …','*está'],
   ex:['Hay una farmacia cerca.|Van a közelben egy gyógyszertár.|E o farmacie aproape.','La farmacia está cerca.|A gyógyszertár a közelben van.|Farmacia e aproape.','¿Hay pan?|Van kenyér?|Este pâine?'],
   pr:['Hay mucha gente.|Sok ember van.|Sunt mulți oameni.|hay|está','El baño está arriba.|A fürdőszoba fent van.|Baia e sus.|está|hay','Hay dos sillas.|Két szék van.|Sunt două scaune.|hay|hayan','Mi coche está en la calle.|Az autóm az utcán van.|Mașina mea e pe stradă.|está|hay','¿Hay un banco aquí?|Van itt egy bank?|E vreo bancă aici?|hay|está'] },
 { id:'refl', lv:'3–4',
   t:{ hu:'Visszaható igék: me levanto', ro:'Verbe reflexive: me levanto' },
   x:{ hu:'Sok mindennapi ige visszaható: levantarse (felkelni), ducharse, llamarse, sentarse. A névmás (me, te, se, nos, os, se) az ige elé kerül: me levanto a las siete. Főnévi igenévnél a végére is tapadhat: voy a ducharme.', ro:'Multe verbe zilnice sunt reflexive: levantarse, ducharse, llamarse, sentarse. Pronumele (me, te, se, nos, os, se) stă înaintea verbului: me levanto a las siete. La infinitiv se poate lipi la sfârșit: voy a ducharme.' },
   f:['*me','levanto','·','*te','llamas','·','*se','sienta'],
   ex:['Me levanto temprano.|Korán kelek.|Mă trezesc devreme.','¿Cómo se llama tu hijo?|Hogy hívják a fiadat?|Cum se numește fiul tău?','Nos vemos mañana.|Holnap találkozunk.|Ne vedem mâine.'],
   pr:['Me ducho por la mañana.|Reggel zuhanyozom.|Fac duș dimineața.|me,ducho|se','Ella se llama Lucía.|Őt Lucíának hívják.|Ea se numește Lucía.|se,llama|me','Te sientas aquí.|Ide ülsz.|Te așezi aici.|te,sientas|se','Nos acostamos tarde.|Későn fekszünk le.|Ne culcăm târziu.|nos,acostamos|se','Se visten rápido.|Gyorsan felöltöznek.|Se îmbracă repede.|se,visten|me'] },
 { id:'perfecto', lv:'3–4',
   t:{ hu:'Múlt: he comido (haber + -ado/-ido)', ro:'Trecutul: he comido (haber + -ado/-ido)' },
   x:{ hu:'Ma, ezen a héten vagy „eddig az életemben” történt dolgokra Spanyolországban ezt használják: haber (he, has, ha, hemos, han) + -ado / -ido. Hoy he trabajado mucho. A két rész nem válik el, mint a németben: he comido, nem „he la comida comido”. Rendhagyó: hecho, visto, dicho, escrito, vuelto.', ro:'Pentru azi, săptămâna aceasta sau „până acum în viață” se folosește: haber (he, has, ha, hemos, han) + -ado / -ido. Hoy he trabajado mucho. Neregulate: hecho, visto, dicho, escrito, vuelto.' },
   f:['*he','*comido','·','*ha','*trabajado','·','*hemos','*visto'],
   ex:['Hoy he trabajado mucho.|Ma sokat dolgoztam.|Azi am lucrat mult.','¿Has visto a Pablo?|Láttad Pablót?|L-ai văzut pe Pablo?','Nunca he estado en México.|Még sosem voltam Mexikóban.|N-am fost niciodată în Mexic.'],
   pr:['Hemos comido paella.|Paellát ettünk.|Am mâncat paella.|hemos,comido|comimos','¿Has hecho la tarea?|Megcsináltad a házit?|Ți-ai făcut tema?|has,hecho|hacido','Ella ha llegado ya.|Ő már megérkezett.|Ea a sosit deja.|ha,llegado|llegada','Todavía no he leído el libro.|Még nem olvastam a könyvet.|Încă n-am citit cartea.|he,leído|leí','Han vuelto a casa.|Hazajöttek.|S-au întors acasă.|han,vuelto|volvido'] },
 { id:'indef', lv:'4–5',
   t:{ hu:'Befejezett múlt: comí, fui (ayer, el año pasado)', ro:'Perfectul simplu: comí, fui (ayer, el año pasado)' },
   x:{ hu:'Lezárt múltbeli időpontnál (ayer, el lunes, en 2020) ez a múlt idő jár: hablé, hablaste, habló, hablamos, hablaron · comí, comiste, comió. Figyelj az ékezetre: hablo = beszélek, habló = beszélt! Rendhagyó: fui (voltam és mentem is!), tuve, hice, dije, estuve.', ro:'Pentru un moment încheiat din trecut (ayer, el lunes, en 2020): hablé, hablaste, habló, hablamos, hablaron · comí, comiste, comió. Atenție la accent: hablo = vorbesc, habló = a vorbit! Neregulate: fui (am fost și am mers!), tuve, hice, dije, estuve.' },
   f:['ayer','*hablé','·','el lunes','*comió','·','en 2020','*fui'],
   ex:['Ayer comí paella.|Tegnap paellát ettem.|Ieri am mâncat paella.','El verano pasado fuimos a Málaga.|Tavaly nyáron Málagába mentünk.|Vara trecută am mers la Málaga.','¿Qué hiciste el sábado?|Mit csináltál szombaton?|Ce ai făcut sâmbătă?'],
   pr:['Ayer trabajé mucho.|Tegnap sokat dolgoztam.|Ieri am lucrat mult.|trabajé|trabajo','Ella llegó a las diez.|Ő tízkor érkezett.|Ea a sosit la zece.|llegó|llego','Fuimos al cine.|Moziba mentünk.|Am mers la cinema.|fuimos|íbamos','Tuve un problema.|Volt egy problémám.|Am avut o problemă.|tuve|tení','¿Dónde estuviste ayer?|Hol voltál tegnap?|Unde ai fost ieri?|estuviste|estabas'] },
 { id:'imperf', lv:'5–6',
   t:{ hu:'Imperfecto vagy indefinido? (háttér vagy esemény)', ro:'Imperfect sau perfect simplu? (fundal sau eveniment)' },
   x:{ hu:'A spanyolnak két múlt ideje van a történetmeséléshez. IMPERFECTO (-aba, -ía) = a háttér, ami tartott vagy szokás volt: Llovía. De niño jugaba al fútbol. INDEFINIDO = ami egyszer megtörtént, az esemény: Sonó el teléfono. Együtt: Leía cuando sonó el teléfono = Olvastam (háttér), amikor megszólalt a telefon (esemény).', ro:'Spaniola are două trecuturi pentru povestire. IMPERFECTO (-aba, -ía) = fundalul, ce dura sau era obicei: Llovía. De niño jugaba al fútbol. INDEFINIDO = ce s-a întâmplat o dată: Sonó el teléfono. Împreună: Leía cuando sonó el teléfono.' },
   f:['@háttér','*leía','·','@esemény','*sonó'],
   ex:['De niña vivía en Valencia.|Gyerekként Valenciában éltem.|În copilărie locuiam în Valencia.','Hacía frío y llovía.|Hideg volt és esett.|Era frig și ploua.','Dormía cuando llegaste.|Aludtam, amikor megérkeztél.|Dormeam când ai sosit.'],
   pr:['Cuando era joven, jugaba al tenis.|Fiatalon teniszeztem.|Când eram tânăr, jucam tenis.|era,jugaba|fui','Comíamos cuando llamó Ana.|Ettünk, amikor Ana hívott.|Mâncam când a sunat Ana.|comíamos,llamó|comimos','Ayer vi a Pablo en el bar.|Tegnap láttam Pablót a bárban.|Ieri l-am văzut pe Pablo la bar.|vi|veía','Siempre íbamos a la playa.|Mindig a strandra jártunk.|Mergeam mereu la plajă.|íbamos|fuimos','Estaba cansado y me acosté.|Fáradt voltam, és lefeküdtem.|Eram obosit și m-am culcat.|estaba,acosté|estuve'] },
 { id:'jovo', lv:'3–4',
   t:{ hu:'Jövő: voy a + főnévi igenév', ro:'Viitorul: voy a + infinitiv' },
   x:{ hu:'A mindennapi beszédben a jövőt legtöbbször így mondják: ir (voy, vas, va, vamos, van) + a + az ige alapalakja. Voy a comer = enni fogok. Az „a” nem maradhat el! Van egy ragozott jövő idő is (comeré, hablarás), ez inkább írásban és ígéretnél jön elő.', ro:'În vorbirea de zi cu zi viitorul se spune de obicei: ir (voy, vas, va, vamos, van) + a + infinitiv. Voy a comer = o să mănânc. „a” nu poate lipsi! Există și un viitor conjugat (comeré, hablarás), mai mult în scris.' },
   f:['*voy','*a','comer','·','*vamos','*a','viajar'],
   ex:['Voy a llamar a mi madre.|Fel fogom hívni anyámat.|O s-o sun pe mama.','¿Vas a venir mañana?|Jössz holnap?|Vii mâine?','Vamos a ver.|Majd meglátjuk.|O să vedem.'],
   pr:['Voy a estudiar esta noche.|Ma este tanulni fogok.|Diseară o să învăț.|voy,a|van','Ella va a cocinar.|Ő fog főzni.|Ea o să gătească.|va,a|vas','Vamos a comprar pan.|Kenyeret fogunk venni.|O să cumpărăm pâine.|vamos,a|van','¿Qué vas a hacer?|Mit fogsz csinálni?|Ce o să faci?|vas,a|va','Van a viajar a Roma.|Rómába fognak utazni.|O să călătorească la Roma.|van,a|vamos'] },
 { id:'porpara', lv:'4–6',
   t:{ hu:'por vagy para?', ro:'por sau para?' },
   x:{ hu:'Mindkettő lehet „-ért”, „miatt”, „számára” – ezért ez az egyik legnagyobb buktató. PARA = cél, irány, határidő, kinek szól: para ti (neked), para aprender (hogy tanuljak), para el lunes (hétfőre). POR = ok, csere, útvonal, időtartam: por ti (miattad), gracias por todo, por la calle (az utcán át), 10 euros por hora.', ro:'Amândouă pot fi „pentru” – de aceea e o mare capcană. PARA = scop, direcție, termen, destinatar: para ti, para aprender, para el lunes. POR = cauză, schimb, traseu, durată: por ti (din cauza ta), gracias por todo, por la calle, 10 euros por hora.' },
   f:['*para','@cél, kinek, határidő','·','*por','@ok, csere, útvonal'],
   ex:['Este regalo es para ti.|Ez az ajándék neked szól.|Cadoul ăsta e pentru tine.','Gracias por la ayuda.|Köszönöm a segítséget.|Mulțumesc pentru ajutor.','Estudio para aprender.|Azért tanulok, hogy tudjak.|Învăț ca să știu.'],
   pr:['Trabajo para ganar dinero.|Azért dolgozom, hogy pénzt keressek.|Lucrez ca să câștig bani.|trabajo,para|por','Paseamos por el parque.|A parkban sétálunk.|Ne plimbăm prin parc.|paseamos,por|para','El tren sale para Madrid.|A vonat Madridba indul.|Trenul pleacă spre Madrid.|sale,para|por','Te llamo por la tarde.|Délután hívlak.|Te sun după-amiază.|llamo,por|para','Lo necesito para el lunes.|Hétfőre kell.|Îmi trebuie pentru luni.|necesito,para|por'] },
 { id:'nevmas', lv:'5–6',
   t:{ hu:'lo, la, le – a névmás az ige előtt', ro:'lo, la, le – pronumele înaintea verbului' },
   x:{ hu:'A tárgy névmása (lo = őt/azt hímn., la = nőn., los, las) és a „neki” (le, les) a ragozott ige ELÉ kerül: Lo veo = Látom őt. Le doy el libro = Odaadom neki a könyvet. Ha mindkettő kell, a le/les helyett se lesz: Se lo doy = Odaadom neki. Főnévi igenévhez hozzá is tapadhat: Quiero verlo.', ro:'Pronumele (lo, la, los, las = îl, o, îi, le; le, les = îi, le) stau ÎNAINTEA verbului conjugat: Lo veo. Le doy el libro. Dacă sunt amândouă, le/les devine se: Se lo doy. La infinitiv se pot lipi: Quiero verlo.' },
   f:['*lo','veo','·','*le','doy','el libro','·','*se lo','doy'],
   ex:['¿Conoces a Pablo? – Sí, lo conozco.|Ismered Pablót? – Igen, ismerem.|Îl cunoști pe Pablo? – Da, îl cunosc.','Le escribo una carta.|Levelet írok neki.|Îi scriu o scrisoare.','Te lo explico.|Elmagyarázom neked.|Ți-l explic.'],
   pr:['La llamo mañana.|Holnap felhívom (őt).|O sun mâine.|llamo|lo','Les doy las llaves.|Odaadom nekik a kulcsokat.|Le dau cheile.|doy|los','Lo compro hoy.|Ma veszem meg.|Îl cumpăr azi.|compro|le','Se lo digo a Ana.|Megmondom Anának.|I-o spun Anei.|digo|le','Te veo luego.|Később látlak.|Te văd mai târziu.|veo|ti'] },
 { id:'hasonlit', lv:'3–4',
   t:{ hu:'Hasonlítás: más … que, mejor', ro:'Comparația: más … que, mejor' },
   x:{ hu:'Nagyobb, drágább: más + melléknév + que (mint): más caro que. Kisebb mértékben: menos … que. Egyforma: tan … como. Rendhagyó: mejor (jobb), peor (rosszabb), mayor (idősebb), menor (fiatalabb). A legnagyobb: el/la más grande.', ro:'Mai mare, mai scump: más + adjectiv + que: más caro que. Mai puțin: menos … que. La fel: tan … como. Neregulate: mejor, peor, mayor, menor. Cel mai mare: el/la más grande.' },
   f:['*más','caro','*que','·','*tan','alto','*como','·','*mejor'],
   ex:['Madrid es más grande que Toledo.|Madrid nagyobb, mint Toledo.|Madrid e mai mare decât Toledo.','Mi hermano es mayor que yo.|A bátyám idősebb nálam.|Fratele meu e mai mare decât mine.','Este café es mejor.|Ez a kávé jobb.|Cafeaua asta e mai bună.'],
   pr:['El tren es más rápido que el autobús.|A vonat gyorsabb, mint a busz.|Trenul e mai rapid decât autobuzul.|es|como','Ana es tan alta como Pablo.|Ana olyan magas, mint Pablo.|Ana e la fel de înaltă ca Pablo.|es|que','Hoy estoy mejor.|Ma jobban vagyok.|Azi sunt mai bine.|estoy|más','Es el más caro de todos.|Ez a legdrágább mind közül.|E cel mai scump dintre toate.|es|que','Mi casa es menos grande que la tuya.|Az én házam kisebb, mint a tiéd.|Casa mea e mai puțin mare decât a ta.|es|como'] },
 { id:'subj', lv:'6–8',
   t:{ hu:'Subjuntivo: quiero que vengas', ro:'Subjonctivul: quiero que vengas' },
   x:{ hu:'Ha valaki kíván, kér, érez valamit egy MÁSIK emberrel kapcsolatban, a „que” után külön igealak jön (subjuntivo): Quiero que vengas = Azt akarom, hogy eljöjj. Ugyanígy: ojalá (bárcsak), para que (hogy), cuando + jövő (cuando llegues = amikor megérkezel). Képzése: -ar → -e (hable), -er/-ir → -a (coma, viva).', ro:'Când cineva dorește, cere, simte ceva despre ALTĂ persoană, după „que” vine o formă aparte (subjonctiv): Quiero que vengas = Vreau să vii. La fel: ojalá, para que, cuando + viitor (cuando llegues). Formare: -ar → -e (hable), -er/-ir → -a (coma, viva).' },
   f:['quiero','que','*vengas','·','ojalá','*llueva','·','cuando','*llegues'],
   ex:['Quiero que me ayudes.|Azt akarom, hogy segíts.|Vreau să mă ajuți.','Ojalá haga sol mañana.|Bárcsak holnap sütne a nap.|Măcar să fie soare mâine.','Llámame cuando llegues.|Hívj fel, amikor megérkezel.|Sună-mă când ajungi.'],
   pr:['Espero que estés bien.|Remélem, jól vagy.|Sper că ești bine.|espero,estés|estás','Es importante que lo sepas.|Fontos, hogy tudd.|E important să știi.|es,sepas|sabes','Te lo digo para que lo entiendas.|Azért mondom, hogy megértsd.|Ți-o spun ca să înțelegi.|digo,entiendas|entiendes','Cuando tenga tiempo, te llamo.|Ha lesz időm, felhívlak.|Când o să am timp, te sun.|tenga,llamo|tengo','No creo que venga.|Nem hiszem, hogy eljön.|Nu cred că vine.|creo,venga|viene'] }
];
// képlet-címkék a román felülethez (a többi anyanyelvre az AI fordít)
NY_T.es.lbl = { ro:{ 'Ki?/Mi?':'Cine?/Ce?', 'többi':'restul', 'Kérdőszó':'Cuvânt interogativ', 'Ki?':'Cine?', 'ige':'verb', 'ki? mi? milyen? honnan?':'cine? ce? cum? de unde?', 'hogy van? hol van?':'cum e? unde e?',
  'háttér':'fundal', 'esemény':'eveniment', 'cél, kinek, határidő':'scop, pentru cine, termen', 'ok, csere, útvonal':'cauză, schimb, traseu' } };
// hibafelismerés a kirakósnál: melyik témához tartozik a hiba (a spanyol szabályok szerint)
NY_T.es.diag = function(picked, es, forms){
  const A = picked.map(t=>lc(strip(t))), C = tokens(es).map(t=>lc(strip(t)));
  const out = new Set(), q = /\?\s*$/.test(es);
  const sameSet = A.length === C.length && [...A].sort().join(' ') === [...C].sort().join(' ');
  if(sameSet){ out.add(q ? 'kerdes' : C.some(x=>['lo','la','le','les','los','las','se','me','te'].includes(x)) ? 'nevmas' : 'rend'); return [...out]; }
  const left = [...A], miss = [];
  C.forEach(w=>{ const i = left.indexOf(w); if(i >= 0) left.splice(i,1); else miss.push(w); });
  const SER = ['soy','eres','es','somos','sois','son','fui','fue','era'], ESTAR = ['estoy','estás','está','estamos','estáis','están','estaba','estuve'];
  const STEM = ['quiero','quieres','quiere','quieren','puedo','puedes','puede','pueden','pido','pides','pide','piden','duermo','duerme','duermen','empiezo','empieza','vuelvo','vuelve','juego','juega','juegan','prefiero','prefiere','pienso','piensa','cuesta','cuestan','entiendo','entiende'];
  const YO = ['tengo','hago','pongo','salgo','digo','vengo','conozco','voy','sé','doy','traigo','oigo'];
  const HABER = ['he','has','ha','hemos','habéis','han'];
  miss.forEach(w=>{
    if(['el','la','los','las','un','una','unos','unas'].includes(w) && !(forms||[]).includes(w)) out.add(C.indexOf(w) < C.length - 1 && /^(lo|la|le)$/.test(w) ? 'nevmas' : 'nem');
    else if(SER.includes(w) && C.some(x=>ESTAR.includes(x)) || ESTAR.includes(w) || SER.includes(w)) out.add('sereste');
    else if(w === 'hay') out.add('hay');
    else if(['no','nada','nadie','nunca','tampoco','ningún','ninguna'].includes(w)) out.add('tagad');
    else if(/^gust(a|an)$|^duel(e|en)$|^encant(a|an)$/.test(w)) out.add('gustar');
    else if(['por','para'].includes(w)) out.add('porpara');
    else if(HABER.includes(w) || /(ado|ido)$/.test(w) && C.some(x=>HABER.includes(x))) out.add('perfecto');
    else if(['lo','le','les','se'].includes(w) && C.some(x=>/^(lo|la|los|las)$/.test(x))) out.add('nevmas');
    else if(['me','te','se','nos','os'].includes(w)) out.add(C.some(x=>/^gust/.test(x)) ? 'gustar' : 'refl');
    else if(['más','menos','que','tan','como','mejor','peor','mayor','menor'].includes(w) && C.some(x=>['más','menos','tan','mejor','peor'].includes(x))) out.add('hasonlit');
    else if(['voy','vas','va','vamos','van','a'].includes(w) && C.includes('a') && C.some(x=>['voy','vas','va','vamos','van'].includes(x))) out.add('jovo');
    else if(/(aba|abas|ábamos|aban|ía|ías|íamos|ían)$/.test(w)) out.add('imperf');
    else if(/(é|ó|aste|iste|aron|ieron)$/.test(w) || ['fui','fue','fuimos','fueron','tuve','hice','dije','estuve','vi'].includes(w)) out.add('indef');
    else if(STEM.includes(w)) out.add('tovalto');
    else if(YO.includes(w)) out.add('rendh');
    else if(/s$/.test(w) && !(forms||[]).includes(w)) out.add('tobbes');
    else if((forms||[]).includes(w)) out.add(C.includes('que') && /(e|es|a|as|en|an)$/.test(w) && !q ? 'subj' : 'ige');
  });
  return [...out];
};
// Oko súgásai a spanyol tipikus hibáira (hibatéma → szöveg az anyanyelveken; ami hiányzik, azt az AI fordítja)
NY_T.es.hint = {
  rend:{ hu:'Psszt… spanyolul a sorrend: ki – ige – többi, és az alany el is maradhat.', ro:'Psst… în spaniolă ordinea e: cine – verb – restul, iar subiectul poate lipsi.' },
  sereste:{ hu:'Psszt… ser = ki, mi, honnan, milyen; estar = hogy van, hol van.', ro:'Psst… ser = cine, ce, de unde, cum este; estar = cum se simte, unde e.' },
  nem:{ hu:'Psszt… a főnév nemét névelővel tanuld: el día, la mano, el problema.', ro:'Psst… învață genul cu articol: el día, la mano, el problema.' },
  tobbes:{ hu:'Psszt… többes számban a melléknév is kap -s-t: las casas blancas.', ro:'Psst… la plural și adjectivul primește -s: las casas blancas.' },
  ige:{ hu:'Psszt… az ige vége mutatja, ki csinálja: hablo, hablas, habla.', ro:'Psst… terminația arată cine face: hablo, hablas, habla.' },
  tovalto:{ hu:'Psszt… quiero, puedo, pido – a tő megváltozik, de queremos, podemos nem.', ro:'Psst… quiero, puedo, pido – rădăcina se schimbă, dar queremos, podemos nu.' },
  rendh:{ hu:'Psszt… az „én” alak rendhagyó: tengo, hago, pongo, salgo, voy.', ro:'Psst… forma de „eu” e neregulată: tengo, hago, pongo, salgo, voy.' },
  kerdes:{ hu:'Psszt… kérdőszó után jön az ige: ¿Dónde vive Ana?', ro:'Psst… după cuvântul interogativ vine verbul: ¿Dónde vive Ana?' },
  tagad:{ hu:'Psszt… a no az ige elé kerül, és nada/nadie mellett is ott marad.', ro:'Psst… no stă înaintea verbului și rămâne și lângă nada/nadie.' },
  gustar:{ hu:'Psszt… me gusta el café, de me gustan los perros – a gustar ahhoz igazodik, ami tetszik.', ro:'Psst… me gusta el café, dar me gustan los perros – gustar se acordă cu ce place.' },
  hay:{ hu:'Psszt… hay = van valami (új), está = az ismert dolog hol van.', ro:'Psst… hay = există ceva (nou), está = unde e lucrul cunoscut.' },
  perfecto:{ hu:'Psszt… he / has / ha + -ado / -ido, a kettő együtt marad.', ro:'Psst… he / has / ha + -ado / -ido, cele două stau împreună.' },
  indef:{ hu:'Psszt… lezárt múlt: hablé, comió – és figyelj az ékezetre!', ro:'Psst… trecut încheiat: hablé, comió – atenție la accent!' },
  imperf:{ hu:'Psszt… háttér és szokás: -aba / -ía; egyszeri esemény: -é / -ó.', ro:'Psst… fundal și obicei: -aba / -ía; eveniment: -é / -ó.' },
  porpara:{ hu:'Psszt… para = cél, kinek; por = ok, csere, útvonal.', ro:'Psst… para = scop, pentru cine; por = cauză, schimb, traseu.' },
  nevmas:{ hu:'Psszt… lo, la, le az ige ELÉ kerül: lo veo, le doy.', ro:'Psst… lo, la, le stau ÎNAINTEA verbului: lo veo, le doy.' },
  refl:{ hu:'Psszt… a me / te / se az ige elé kerül: me levanto.', ro:'Psst… me / te / se stau înaintea verbului: me levanto.' },
  jovo:{ hu:'Psszt… voy a + alapalak – az „a” nem maradhat el!', ro:'Psst… voy a + infinitiv – „a” nu poate lipsi!' },
  hasonlit:{ hu:'Psszt… más … que = -bb, mint; tan … como = olyan, mint.', ro:'Psst… más … que = mai … decât; tan … como = la fel de … ca.' },
  subj:{ hu:'Psszt… quiero que + másik ember → subjuntivo: vengas, hable, coma.', ro:'Psst… quiero que + altă persoană → subjonctiv: vengas, hable, coma.' }
};
