// Okoling – Nyelvtan, tanult nyelv: francia. Ugyanaz a felépítés, mint a többi nyelvnél: cím, rövid magyarázat, képlet-csipek, 3 példa, 5 gyakorló mondat.
// Mondat: 'francia|magyar|román|igei részek|csalik'. A többi anyanyelvre a magyar szöveget az AI fordítja le egyszer (tx.js), utána tárolva marad.
// A témák a francia tipikus buktatóira épülnek: az alany sosem marad el, ne … pas, du / de la (és pas de), avoir vagy être a múltban,
// a névmás az ige előtt (le, lui, y, en), a melléknév helye és egyeztetése, subjonctif.
'use strict';
window.NY_T = window.NY_T || {};
NY_T.fr = [
 { id:'rend', lv:'0–1',
   t:{ hu:'Szórend: ki – ige – többi (az alany mindig kell)', ro:'Ordinea: cine – verb – restul (subiectul e obligatoriu)' },
   x:{ hu:'A francia mondat sorrendje: ki – ige – többi. A magyartól, spanyoltól, olasztól eltérően az alany (je, tu, il…) SOSEM maradhat el, mert sok igealak ugyanúgy hangzik: je parle, tu parles, il parle. Magánhangzó előtt je → j\': j\'aime.', ro:'Ordinea: cine – verb – restul. Spre deosebire de română, subiectul (je, tu, il…) nu lipsește NICIODATĂ, pentru că multe forme se pronunță la fel: je parle, tu parles, il parle. Înaintea vocalei je → j\': j\'aime.' },
   f:['@Ki?/Mi?','*ige','@többi'],
   ex:['Je bois un café.|Iszom egy kávét.|Beau o cafea.','Ma sœur travaille dans un magasin.|A húgom egy boltban dolgozik.|Sora mea lucrează într-un magazin.','Nous dînons à huit heures.|Nyolckor vacsorázunk.|Cinăm la ora opt.'],
   pr:['Paul lit le journal.|Paul újságot olvas.|Paul citește ziarul.|lit|lis','Nous regardons la télé.|Tévét nézünk.|Ne uităm la televizor.|regardons|regarde','Mes amis jouent au foot.|A barátaim fociznak.|Prietenii mei joacă fotbal.|jouent|joue','J\'ouvre la fenêtre.|Kinyitom az ablakot.|Deschid fereastra.|j\'ouvre|ouvre','Anne parle allemand.|Anne beszél németül.|Anne vorbește germana.|parle|parlons'] },
 { id:'article', lv:'0–2',
   t:{ hu:'le, la, l\', les – a névelő', ro:'le, la, l\', les – articolul' },
   x:{ hu:'Hímnem: le (le livre), nőnem: la (la maison), magánhangzó vagy néma h előtt mindkettő l\' (l\'ami, l\'heure). Többes: les. Határozatlan: un, une, des. A nem gyakran nem látszik a szón, ezért mindig névelővel tanuld: le problème, la plage, le lycée.', ro:'Masculin: le (le livre), feminin: la (la maison), înaintea vocalei sau a h-ului mut ambele devin l\' (l\'ami, l\'heure). Plural: les. Nehotărât: un, une, des. Genul nu se vede mereu din cuvânt, de aceea învață-l cu articol: le problème, la plage, le lycée.' },
   f:['*le','livre','*la','maison','*l\'','ami','*les','amis'],
   ex:['Le train est en retard.|A vonat késik.|Trenul are întârziere.','La plage est belle.|A strand szép.|Plaja e frumoasă.','J\'ai un problème.|Van egy problémám.|Am o problemă.'],
   pr:['Le problème est simple.|A probléma egyszerű.|Problema e simplă.|est|La','La clé est ici.|A kulcs itt van.|Cheia e aici.|est|Le','J\'ai une voiture.|Van egy autóm.|Am o mașină.|j\'ai|un','Les enfants dorment.|A gyerekek alszanak.|Copiii dorm.|dorment|Le','Il a un chien.|Neki van egy kutyája.|El are un câine.|a|une'] },
 { id:'partitif', lv:'1–3',
   t:{ hu:'du, de la, des – és a „pas de”', ro:'du, de la, des – și „pas de”' },
   x:{ hu:'Ha meg nem számolható mennyiségről beszélsz (kenyér, víz, idő), a franciában névelő kell: du pain, de la viande, de l\'eau, des pommes. A magyarban ilyenkor nincs semmi: Kenyeret eszem = Je mange du pain. Tagadásban mind de lesz: Je ne mange pas de pain.', ro:'Pentru o cantitate nedeterminată (pâine, apă, timp) franceza cere articol: du pain, de la viande, de l\'eau, des pommes. În română nu se pune nimic: Mănânc pâine = Je mange du pain. La negație toate devin de: Je ne mange pas de pain.' },
   f:['*du','pain','*de la','viande','·','ne … pas','*de','pain'],
   ex:['Je bois de l\'eau.|Vizet iszom.|Beau apă.','Tu veux du café?|Kérsz kávét?|Vrei cafea?','Il ne mange pas de viande.|Ő nem eszik húst.|El nu mănâncă carne.'],
   pr:['Je mange du pain.|Kenyeret eszem.|Mănânc pâine.|mange,du|de','Elle achète de la viande.|Ő húst vesz.|Ea cumpără carne.|achète|du','Nous n\'avons pas de lait.|Nincs tejünk.|Nu avem lapte.|n\'avons,pas,de|du','Il boit du thé.|Ő teát iszik.|El bea ceai.|boit,du|de','Je n\'ai pas de temps.|Nincs időm.|Nu am timp.|n\'ai,pas,de|du'] },
 { id:'pluriel', lv:'1–2',
   t:{ hu:'Többes szám: -s (amit nem ejtünk)', ro:'Pluralul: -s (care nu se pronunță)' },
   x:{ hu:'A többes szám legtöbbször -s, de ezt nem ejtjük: le livre → les livres – csak a névelő (les) hallatszik. -al → -aux (le journal → les journaux), -eau → -eaux (le gâteau → les gâteaux). A melléknév is igazodik: les maisons blanches.', ro:'Pluralul e de obicei -s, dar nu se pronunță: le livre → les livres – se aude doar articolul (les). -al → -aux (le journal → les journaux), -eau → -eaux (le gâteau → les gâteaux). Și adjectivul se acordă: les maisons blanches.' },
   f:['le livre','→','*les','livre*s','·','le journal','→','*les','journ*aux'],
   ex:['Les enfants jouent.|A gyerekek játszanak.|Copiii se joacă.','Les filles sont fatiguées.|A lányok fáradtak.|Fetele sunt obosite.','J\'achète deux gâteaux.|Veszek két süteményt.|Cumpăr două prăjituri.'],
   pr:['Les fenêtres sont ouvertes.|Az ablakok nyitva vannak.|Ferestrele sunt deschise.|sont|fenêtre','Les journaux sont sur la table.|Az újságok az asztalon vannak.|Ziarele sunt pe masă.|sont|journals','Les animaux dorment.|Az állatok alszanak.|Animalele dorm.|dorment|animals','J\'ai trois chats.|Három macskám van.|Am trei pisici.|j\'ai|chat','Les gâteaux sont bons.|A sütemények finomak.|Prăjiturile sunt bune.|sont|gâteaus'] },
 { id:'ige', lv:'1–2',
   t:{ hu:'Jelen idő: -er igék', ro:'Prezentul: verbele în -er' },
   x:{ hu:'A legtöbb ige -er végű, és szabályos: parler → je parle, tu parles, il parle, nous parlons, vous parlez, ils parlent. Figyelj: a parle, parles, parlent UGYANÚGY hangzik – ezért kell mindig az alany. Csak a nous (-ons) és a vous (-ez) hallatszik másnak.', ro:'Majoritatea verbelor se termină în -er și sunt regulate: parler → je parle, tu parles, il parle, nous parlons, vous parlez, ils parlent. Atenție: parle, parles, parlent se pronunță LA FEL – de aceea subiectul e obligatoriu. Doar nous (-ons) și vous (-ez) sună diferit.' },
   f:['je parl*e','tu parl*es','il parl*e','nous parl*ons','vous parl*ez','ils parl*ent'],
   ex:['Je travaille dans un bureau.|Egy irodában dolgozom.|Lucrez într-un birou.','Où habites-tu?|Hol laksz?|Unde locuiești?','Ils aiment la musique.|Ők szeretik a zenét.|Lor le place muzica.'],
   pr:['Nous parlons français.|Franciául beszélünk.|Vorbim franceza.|parlons|parlez','Vous mangez ici?|Itt esztek?|Mâncați aici?|mangez|mangent','Ils travaillent beaucoup.|Ők sokat dolgoznak.|Ei lucrează mult.|travaillent|travaille','Tu écoutes la radio.|Rádiót hallgatsz.|Asculți radioul.|écoutes|écoute','Elle chante bien.|Ő jól énekel.|Ea cântă bine.|chante|chantes'] },
 { id:'rendh', lv:'1–3',
   t:{ hu:'Rendhagyó igék: être, avoir, aller, faire', ro:'Verbe neregulate: être, avoir, aller, faire' },
   x:{ hu:'A leggyakoribb igék rendhagyók, egyben kell megjegyezni. être: je suis, tu es, il est, nous sommes, vous êtes, ils sont. avoir: j\'ai, tu as, il a, nous avons, vous avez, ils ont. aller: je vais, tu vas, il va… faire: je fais, tu fais, il fait…', ro:'Cele mai frecvente verbe sunt neregulate și se învață ca atare. être: je suis, tu es, il est, nous sommes, vous êtes, ils sont. avoir: j\'ai, tu as, il a, nous avons, vous avez, ils ont. aller: je vais, tu vas, il va… faire: je fais, tu fais, il fait…' },
   f:['je *suis','tu *es','·','j\'*ai','il *a','·','je *vais','je *fais'],
   ex:['Je suis fatigué.|Fáradt vagyok.|Sunt obosit.','Nous avons deux enfants.|Két gyerekünk van.|Avem doi copii.','Je vais au travail.|Megyek dolgozni.|Merg la muncă.'],
   pr:['Tu as le temps?|Van időd?|Ai timp?|as|a','Ils ont faim.|Ők éhesek.|Lor le e foame.|ont|sont','Je fais les courses.|Bevásárolok.|Fac cumpărături.|fais|fait','Nous allons au cinéma.|Moziba megyünk.|Mergem la cinema.|allons|vont','Vous êtes français?|Önök franciák?|Sunteți francezi?|êtes|sont'] },
 { id:'tagad', lv:'1–2',
   t:{ hu:'Tagadás: ne … pas (két részből)', ro:'Negația: ne … pas (din două părți)' },
   x:{ hu:'A francia tagadás két részből áll, és közrefogja az igét: je NE parle PAS. Magánhangzó előtt ne → n\': je n\'aime pas. Más tagadók: ne … jamais (soha), ne … rien (semmi), ne … personne (senki), ne … plus (már nem). A beszédben a ne gyakran elmarad, de írásban kell.', ro:'Negația franceză are două părți care încadrează verbul: je NE parle PAS. Înaintea vocalei ne → n\': je n\'aime pas. Alte negații: ne … jamais (niciodată), ne … rien (nimic), ne … personne (nimeni), ne … plus (nu mai). În vorbire ne dispare des, dar în scris trebuie.' },
   f:['*ne','@ige','*pas','·','*ne','@ige','*jamais / rien / personne'],
   ex:['Je ne comprends pas.|Nem értem.|Nu înțeleg.','Je n\'ai rien.|Nincs semmim.|Nu am nimic.','Il ne boit jamais d\'alcool.|Soha nem iszik alkoholt.|El nu bea niciodată alcool.'],
   pr:['Je ne parle pas allemand.|Nem beszélek németül.|Nu vorbesc germana.|ne,parle,pas|rien','Je ne vois personne.|Nem látok senkit.|Nu văd pe nimeni.|ne,vois,personne|pas','Elle ne mange pas de viande.|Ő nem eszik húst.|Ea nu mănâncă carne.|ne,mange,pas|jamais','Je ne veux rien.|Nem kérek semmit.|Nu vreau nimic.|ne,veux,rien|personne','Tu n\'appelles jamais.|Sosem hívsz.|Nu suni niciodată.|n\'appelles,jamais|pas'] },
 { id:'kerdes', lv:'1–3',
   t:{ hu:'Kérdés: hanglejtés, est-ce que, fordított sorrend', ro:'Întrebarea: intonație, est-ce que, inversiune' },
   x:{ hu:'Háromféleképpen lehet kérdezni. Beszédben: ugyanaz a sorrend, csak a hanglejtés emelkedik (Tu as faim ?). Általános: Est-ce que + kijelentés (Est-ce que tu as faim ?). Választékos: fordított sorrend kötőjellel (As-tu faim ?). Kérdőszóval: Où est-ce que tu habites ? / Où habites-tu ?', ro:'Se poate întreba în trei feluri. În vorbire: aceeași ordine, doar intonația urcă (Tu as faim ?). General: Est-ce que + enunț (Est-ce que tu as faim ?). Elevat: inversiune cu cratimă (As-tu faim ?). Cu cuvânt interogativ: Où est-ce que tu habites ? / Où habites-tu ?' },
   f:['*est-ce que','@ki','@ige','?','·','@ige','-*tu','?'],
   ex:['Tu parles anglais?|Beszélsz angolul?|Vorbești engleza?','Est-ce que tu as faim?|Éhes vagy?|Ți-e foame?','Où habite Paul?|Hol lakik Paul?|Unde locuiește Paul?'],
   pr:['Est-ce que tu viens?|Jössz?|Vii?|est-ce,que,viens|vient','Quand commence le cours?|Mikor kezdődik a tanfolyam?|Când începe cursul?|commence|commencent','Comment tu t\'appelles?|Hogy hívnak?|Cum te numești?|t\'appelles|appelle','Qu\'est-ce que tu manges?|Mit eszel?|Ce mănânci?|manges|mange','Où sont les clés?|Hol vannak a kulcsok?|Unde sunt cheile?|sont|est'] },
 { id:'adj', lv:'1–3',
   t:{ hu:'Melléknév: utána jön, és egyeztetni kell', ro:'Adjectivul: vine după și se acordă' },
   x:{ hu:'A melléknév általában a főnév UTÁN jön, és igazodik hozzá: un livre intéressant, une maison blanche, des voitures rouges. Nőnem: + e (petit → petite). Néhány rövid, gyakori melléknév a főnév ELÉ kerül: beau, bon, grand, petit, jeune, vieux, nouveau (une petite maison).', ro:'Adjectivul vine de obicei DUPĂ substantiv și se acordă: un livre intéressant, une maison blanche, des voitures rouges. Feminin: + e (petit → petite). Câteva adjective scurte și frecvente stau ÎNAINTE: beau, bon, grand, petit, jeune, vieux, nouveau (une petite maison).' },
   f:['une maison','*blanche','·','une','*petite','maison'],
   ex:['J\'ai une voiture rouge.|Van egy piros autóm.|Am o mașină roșie.','C\'est un bon restaurant.|Ez egy jó étterem.|E un restaurant bun.','Elle est très contente.|Ő nagyon elégedett.|Ea e foarte mulțumită.'],
   pr:['C\'est une question difficile.|Ez egy nehéz kérdés.|E o întrebare grea.|c\'est|difficiles','Il a une petite maison.|Neki kis háza van.|El are o casă mică.|a|petit','Les fleurs sont belles.|A virágok szépek.|Florile sunt frumoase.|sont|beaux','Nous buvons de l\'eau froide.|Hideg vizet iszunk.|Bem apă rece.|buvons|froid','C\'est une femme intelligente.|Ő egy okos nő.|E o femeie inteligentă.|c\'est|intelligent'] },
 { id:'prep', lv:'2–4',
   t:{ hu:'au, aux, du – és à / en országokkal', ro:'au, aux, du – și à / en cu țări' },
   x:{ hu:'Az à és a de összeolvad a hímnemű és többes névelővel: à + le = au (au marché), à + les = aux, de + le = du (le livre du professeur), de + les = des. La és l\' nem olvad: à la gare, à l\'école. Városnév előtt à (à Paris), nőnemű ország előtt en (en France), hímnemű előtt au (au Portugal).', ro:'à și de se contopesc cu articolul masculin și plural: à + le = au (au marché), à + les = aux, de + le = du (le livre du professeur), de + les = des. La și l\' nu se contopesc: à la gare, à l\'école. Înaintea orașului à (à Paris), înaintea țării feminine en (en France), a celei masculine au (au Portugal).' },
   f:['à + le','→','*au','·','à + les','→','*aux','·','de + le','→','*du'],
   ex:['Je vais au marché.|A piacra megyek.|Merg la piață.','Elle habite en France.|Ő Franciaországban lakik.|Ea locuiește în Franța.','C\'est la voiture du voisin.|Ez a szomszéd autója.|E mașina vecinului.'],
   pr:['Nous allons au cinéma.|Moziba megyünk.|Mergem la cinema.|allons,au|à','Il parle aux enfants.|A gyerekekhez beszél.|Vorbește copiilor.|parle,aux|au','Je rentre du travail.|Hazajövök a munkából.|Mă întorc de la muncă.|rentre,du|au','Elle va à la gare.|Az állomásra megy.|Merge la gară.|va,à|au','Ils habitent au Portugal.|Portugáliában laknak.|Locuiesc în Portugalia.|habitent,au|en'] },
 { id:'passe', lv:'3–4',
   t:{ hu:'Múlt idő: j\'ai mangé (passé composé)', ro:'Trecutul: j\'ai mangé (passé composé)' },
   x:{ hu:'A beszélt francia múlt ideje két részből áll: avoir (j\'ai, tu as, il a…) + az ige befejezett alakja: -er → -é (mangé, parlé), -ir → -i (fini), és sok rendhagyó: fait, dit, vu, pris, bu, lu, eu, été. Tagadásban a ne … pas a segédigét fogja közre: je n\'ai pas mangé.', ro:'Trecutul vorbit are două părți: avoir (j\'ai, tu as, il a…) + participiul: -er → -é (mangé, parlé), -ir → -i (fini) și multe neregulate: fait, dit, vu, pris, bu, lu, eu, été. La negație ne … pas încadrează auxiliarul: je n\'ai pas mangé.' },
   f:['j\'*ai','mang*é','·','nous *avons','*fini','·','il *a','*fait'],
   ex:['Hier, j\'ai travaillé.|Tegnap dolgoztam.|Ieri am lucrat.','Tu as vu le film?|Láttad a filmet?|Ai văzut filmul?','Nous avons acheté une maison.|Vettünk egy házat.|Am cumpărat o casă.'],
   pr:['J\'ai mangé une pizza.|Ettem egy pizzát.|Am mâncat o pizza.|j\'ai,mangé|manger','Elle a écrit une lettre.|Ő írt egy levelet.|Ea a scris o scrisoare.|a,écrit|écrite','Vous avez compris?|Értettétek?|Ați înțeles?|avez,compris|comprenez','Ils ont fait les courses.|Bevásároltak.|Au făcut cumpărături.|ont,fait|sont','Je n\'ai pas lu le livre.|Nem olvastam el a könyvet.|Nu am citit cartea.|n\'ai,pas,lu|lire'] },
 { id:'etre', lv:'3–5',
   t:{ hu:'avoir vagy être a múlt időben?', ro:'avoir sau être la trecut?' },
   x:{ hu:'Néhány mozgást és változást jelentő ige être-vel képzi a múltat: aller, venir, arriver, partir, entrer, sortir, monter, descendre, rester, tomber, naître, mourir, retourner – és minden visszaható ige (je me suis levé). Ilyenkor a befejezett alak igazodik: il est allé, elle est allée, nous sommes arrivés.', ro:'Câteva verbe de mișcare și schimbare fac trecutul cu être: aller, venir, arriver, partir, entrer, sortir, monter, descendre, rester, tomber, naître, mourir, retourner – și toate verbele reflexive (je me suis levé). Atunci participiul se acordă: il est allé, elle est allée, nous sommes arrivés.' },
   f:['je *suis','allé / allé*e','·','j\'*ai','mangé'],
   ex:['Je suis allé à Paris.|Párizsba mentem (férfi).|Am mers la Paris.','Marie est arrivée tard.|Marie későn érkezett.|Marie a sosit târziu.','J\'ai bien dormi.|Jól aludtam.|Am dormit bine.'],
   pr:['Nous sommes partis à six heures.|Hatkor indultunk.|Am plecat la ora șase.|sommes,partis|avons','Elle est sortie.|Ő (nő) elment otthonról.|Ea a ieșit.|est,sortie|sorti','J\'ai acheté du pain.|Vettem kenyeret.|Am cumpărat pâine.|j\'ai,acheté|suis','Paul est rentré à la maison.|Paul hazament.|Paul s-a întors acasă.|est,rentré|a','Je suis restée à la maison.|Otthon maradtam (nő).|Am rămas acasă.|suis,restée|ai'] },
 { id:'pronoms', lv:'4–6',
   t:{ hu:'le, la, lui, leur – a névmás az ige előtt', ro:'le, la, lui, leur – pronumele înaintea verbului' },
   x:{ hu:'A tárgyas névmás (le = őt/azt, hímn.; la = őt/azt, nőn.; les = őket) az ige ELÉ kerül: Je le vois = Látom őt. Kinek? lui (neki – férfinak és nőnek is), leur (nekik): Je lui parle. Magánhangzó előtt l\': Je l\'aime. Múltban a segédige elé: Je l\'ai vu.', ro:'Pronumele complement direct (le = îl, la = o, les = îi) stă ÎNAINTEA verbului: Je le vois = Îl văd. Cui? lui (lui sau ei), leur (lor): Je lui parle. Înaintea vocalei l\': Je l\'aime. La trecut înaintea auxiliarului: Je l\'ai vu.' },
   f:['je','*le','vois','·','je','*lui','parle','·','je','*l\'ai','vu'],
   ex:['Tu connais Paul ? – Oui, je le connais.|Ismered Pault? – Igen, ismerem.|Îl cunoști pe Paul? – Da, îl cunosc.','Je l\'appelle demain.|Holnap felhívom.|Îl sun mâine.','Je lui donne un cadeau.|Adok neki egy ajándékot.|Îi dau un cadou.'],
   pr:['Je le vois demain.|Holnap látom (őt).|Îl văd mâine.|le,vois|lui','Je la connais bien.|Jól ismerem (őt, nő).|O cunosc bine.|la,connais|lui','Je lui téléphone ce soir.|Ma este felhívom.|Îl sun diseară.|lui,téléphone|le','Je leur écris une lettre.|Levelet írok nekik.|Le scriu o scrisoare.|leur,écris|les','Je les invite à la fête.|Meghívom őket a buliba.|Îi invit la petrecere.|les,invite|leur'] },
 { id:'yen', lv:'5–7',
   t:{ hu:'y és en – „oda”, „abból”', ro:'y și en – „acolo”, „din asta”' },
   x:{ hu:'Az y helyet helyettesít (à + hely): Tu vas à Paris ? – Oui, j\'y vais (oda megyek). Az en mennyiséget, „abból”-t helyettesít (de + valami): Tu veux du café ? – Oui, j\'en veux (kérek belőle). Számmal: J\'en ai deux (kettő van belőle). Mindkettő az ige elé kerül.', ro:'y înlocuiește un loc (à + loc): Tu vas à Paris ? – Oui, j\'y vais (merg acolo). en înlocuiește o cantitate (de + ceva): Tu veux du café ? – Oui, j\'en veux (vreau din asta). Cu număr: J\'en ai deux (am două). Amândouă stau înaintea verbului.' },
   f:['j\'*y','vais','·','j\'*en','veux'],
   ex:['On y va?|Megyünk?|Mergem?','J\'en ai deux.|Kettő van belőle.|Am două.','Il y a du pain ? – Oui, il y en a.|Van kenyér? – Igen, van.|E pâine? – Da, este.'],
   pr:['J\'y vais demain.|Holnap megyek oda.|Merg acolo mâine.|j\'y,vais|en','J\'en veux un peu.|Kérek belőle egy kicsit.|Vreau puțin.|j\'en,veux|y','Nous y habitons.|Ott lakunk.|Locuim acolo.|y,habitons|en','Elle en achète trois.|Hármat vesz belőle.|Ea cumpără trei.|en,achète|y','Tu en as besoin?|Szükséged van rá?|Ai nevoie de asta?|en,as|y'] },
 { id:'reflechi', lv:'3–4',
   t:{ hu:'Visszaható igék: je me lève, tu t\'appelles', ro:'Verbe reflexive: je me lève, tu t\'appelles' },
   x:{ hu:'Sok mindennapi ige visszaható: se lever (felkelni), se laver (mosakodni), se réveiller, s\'habiller, s\'appeler. A névmás (me, te, se, nous, vous, se) az ige elé kerül: Je me lève à sept heures. Magánhangzó előtt m\', t\', s\'. Múltban être: Je me suis levé.', ro:'Multe verbe zilnice sunt reflexive: se lever (a se scula), se laver (a se spăla), se réveiller, s\'habiller, s\'appeler. Pronumele (me, te, se, nous, vous, se) stă înaintea verbului: Je me lève à sept heures. Înaintea vocalei m\', t\', s\'. La trecut cu être: Je me suis levé.' },
   f:['je','*me','lève','·','tu','*t\'','appelles','·','il','*se','lave'],
   ex:['Je me réveille tôt.|Korán ébredek.|Mă trezesc devreme.','Comment s\'appelle ton fils?|Hogy hívják a fiadat?|Cum se numește fiul tău?','On se voit demain.|Holnap találkozunk.|Ne vedem mâine.'],
   pr:['Je me lave le matin.|Reggel mosakszom.|Mă spăl dimineața.|me,lave|se','Elle s\'appelle Marie.|Őt Marie-nak hívják.|Ea se numește Marie.|s\'appelle|appelle','Tu te couches tard.|Későn fekszel le.|Te culci târziu.|te,couches|se','Nous nous levons tôt.|Korán kelünk.|Ne sculăm devreme.|nous,levons|se','Ils s\'habillent vite.|Gyorsan felöltöznek.|Se îmbracă repede.|s\'habillent|habillent'] },
 { id:'imparfait', lv:'5–6',
   t:{ hu:'Imparfait: háttér és szokás a múltban', ro:'Imparfait: fundal și obicei în trecut' },
   x:{ hu:'Történetmesélésnél a háttér, ami tartott vagy szokás volt, imparfait-ban van: -ais, -ais, -ait, -ions, -iez, -aient (je parlais, il faisait). Quand j\'étais petit, j\'allais à la mer. Il faisait froid. Az egyszeri esemény passé composé-ban: Je lisais quand Paul est arrivé.', ro:'În povestire, fundalul care dura sau obiceiul stă la imparfait: -ais, -ais, -ait, -ions, -iez, -aient (je parlais, il faisait). Quand j\'étais petit, j\'allais à la mer. Il faisait froid. Evenimentul unic stă la passé composé: Je lisais quand Paul est arrivé.' },
   f:['@háttér','*je lisais','·','@esemény','*il est arrivé'],
   ex:['Quand j\'étais petit, j\'habitais à Lyon.|Kiskoromban Lyonban laktam.|Când eram mic, locuiam la Lyon.','Il faisait froid et il pleuvait.|Hideg volt és esett.|Era frig și ploua.','Je dormais quand tu as appelé.|Aludtam, amikor hívtál.|Dormeam când ai sunat.'],
   pr:['Nous allions souvent à la mer.|Gyakran jártunk a tengerre.|Mergeam des la mare.|allions|sommes','Je mangeais quand Anne est arrivée.|Ettem, amikor Anne megérkezett.|Mâncam când a sosit Anne.|mangeais,est,arrivée|ai','Hier, j\'ai vu Paul.|Tegnap láttam Pault.|Ieri l-am văzut pe Paul.|j\'ai,vu|voyais','J\'étais fatigué et je suis allé au lit.|Fáradt voltam, és lefeküdtem.|Eram obosit și m-am culcat.|j\'étais,suis,allé|été','Il jouait au tennis le samedi.|Szombatonként teniszezett.|Juca tenis sâmbăta.|jouait|a'] },
 { id:'futur', lv:'3–4',
   t:{ hu:'Jövő: je vais partir / je partirai', ro:'Viitorul: je vais partir / je partirai' },
   x:{ hu:'A beszédben leggyakoribb jövő: aller + alapalak (futur proche): Je vais manger = enni fogok. A futur simple egy szó, az alapalakhoz tapad: -ai, -as, -a, -ons, -ez, -ont (je parlerai, tu mangeras). Rendhagyó: je serai, j\'aurai, j\'irai, je ferai, je viendrai.', ro:'În vorbire viitorul cel mai frecvent: aller + infinitiv (futur proche): Je vais manger = o să mănânc. Futur simple e un cuvânt, se lipește de infinitiv: -ai, -as, -a, -ons, -ez, -ont (je parlerai, tu mangeras). Neregulate: je serai, j\'aurai, j\'irai, je ferai, je viendrai.' },
   f:['je *vais','manger','·','je parler*ai','·','je *serai'],
   ex:['Je vais t\'appeler ce soir.|Ma este felhívlak.|Te sun diseară.','Il va pleuvoir.|Esni fog.|O să plouă.','Nous verrons.|Majd meglátjuk.|Vom vedea.'],
   pr:['Je vais étudier ce soir.|Ma este tanulni fogok.|O să învăț diseară.|vais,étudier|étudie','Elle va préparer le dîner.|Ő fogja elkészíteni a vacsorát.|Ea va pregăti cina.|va,préparer|prépare','Nous achèterons du pain.|Kenyeret fogunk venni.|Vom cumpăra pâine.|achèterons|achetons','Tu seras à la maison demain?|Otthon leszel holnap?|Vei fi acasă mâine?|seras|es','Ils iront à Paris.|Párizsba fognak menni.|Vor merge la Paris.|iront|vont'] },
 { id:'comp', lv:'3–4',
   t:{ hu:'Hasonlítás: plus … que, le plus', ro:'Comparația: plus … que, le plus' },
   x:{ hu:'-bb: plus + melléknév + que (mint): plus grand que toi. Kevésbé: moins … que. Egyforma: aussi … que. A leg…: le plus grand, la plus belle. Rendhagyó: bon → meilleur (jobb), és a határozószónál bien → mieux.', ro:'Comparativ: plus + adjectiv + que (decât): plus grand que toi. Mai puțin: moins … que. La fel: aussi … que. Superlativ: le plus grand, la plus belle. Neregulat: bon → meilleur, iar la adverb bien → mieux.' },
   f:['*plus','grand','*que','·','*le plus','beau'],
   ex:['Paris est plus grand que Lyon.|Párizs nagyobb, mint Lyon.|Parisul e mai mare decât Lyon.','Mon frère est plus âgé que moi.|A bátyám idősebb nálam.|Fratele meu e mai mare decât mine.','C\'est la meilleure pizza.|Ez a legjobb pizza.|E cea mai bună pizza.'],
   pr:['Le train est plus rapide que le bus.|A vonat gyorsabb, mint a busz.|Trenul e mai rapid decât autobuzul.|est|de','Anne est aussi grande que Paul.|Anne olyan magas, mint Paul.|Anne e la fel de înaltă ca Paul.|est|plus','Aujourd\'hui, il fait plus chaud.|Ma melegebb van.|Azi e mai cald.|fait|le','C\'est le plus cher.|Ez a legdrágább.|E cel mai scump.|c\'est|que','Je vais mieux aujourd\'hui.|Ma jobban vagyok.|Mă simt mai bine azi.|vais|meilleur'] },
 { id:'condit', lv:'5–6',
   t:{ hu:'Feltételes mód: je voudrais, je pourrais', ro:'Condiționalul: je voudrais, je pourrais' },
   x:{ hu:'A feltételes mód: a jövő idő töve + -ais, -ais, -ait, -ions, -iez, -aient (je parlerais, tu pourrais). Udvarias kérés: Je voudrais un café = Kérnék egy kávét. Pourriez-vous m\'aider ? = Tudna segíteni? Nem valós feltétel: Si j\'avais le temps, je viendrais (a si után imparfait jön, nem feltételes!).', ro:'Condiționalul: rădăcina viitorului + -ais, -ais, -ait, -ions, -iez, -aient (je parlerais, tu pourrais). Cerere politicoasă: Je voudrais un café = Aș vrea o cafea. Pourriez-vous m\'aider ? = M-ați putea ajuta? Ipoteza: Si j\'avais le temps, je viendrais (după si vine imparfait, nu condițional!).' },
   f:['je *voudrais','un café','·','si','j\'*avais','…','je *viendrais'],
   ex:['Je voudrais un café.|Kérnék egy kávét.|Aș vrea o cafea.','Qu\'est-ce que tu ferais?|Mit csinálnál?|Ce ai face?','Si j\'avais de l\'argent, je voyagerais.|Ha lenne pénzem, utaznék.|Dacă aș avea bani, aș călători.'],
   pr:['Je voudrais l\'addition.|Kérném a számlát.|Aș vrea nota.|voudrais|veux','Tu pourrais répéter?|Megismételnéd?|Ai putea repeta?|pourrais|peux','Ce serait bien.|Jó lenne.|Ar fi bine.|serait|est','S\'il pleuvait, nous resterions à la maison.|Ha esne, otthon maradnánk.|Dacă ar ploua, am rămâne acasă.|pleuvait,resterions|pleut','J\'irais volontiers à la mer.|Szívesen mennék a tengerre.|Aș merge cu plăcere la mare.|j\'irais|vais'] },
 { id:'subj', lv:'6–8',
   t:{ hu:'Subjonctif: il faut que tu viennes', ro:'Subjonctif: il faut que tu viennes' },
   x:{ hu:'Kell, akarás, érzés, kétség után (il faut que, je veux que, je suis content que, bien que) a que utáni ige subjonctif-ban van: Il faut que tu viennes. Je veux qu\'il parte. Alakja a legtöbbször hasonlít a jelen időre (que je parle), de sok a rendhagyó: que je sois, que j\'aie, que je fasse, que j\'aille, que je puisse.', ro:'După necesitate, voință, sentiment, îndoială (il faut que, je veux que, je suis content que, bien que), verbul de după que stă la subjonctif: Il faut que tu viennes. Je veux qu\'il parte. Forma seamănă des cu prezentul (que je parle), dar multe sunt neregulate: que je sois, que j\'aie, que je fasse, que j\'aille, que je puisse.' },
   f:['il faut','que','tu','*viennes','·','je veux','que','tu','*sois'],
   ex:['Il faut que je parte.|Mennem kell.|Trebuie să plec.','Je veux que tu sois heureux.|Azt akarom, hogy boldog légy.|Vreau să fii fericit.','Bien qu\'il soit tard, je travaille.|Bár késő van, dolgozom.|Deși e târziu, lucrez.'],
   pr:['Il faut que tu dormes.|Aludnod kell.|Trebuie să dormi.|faut,dormes|dors','Je veux qu\'il vienne.|Azt akarom, hogy eljöjjön.|Vreau să vină.|veux,vienne|vient','Il faut que nous fassions les courses.|Be kell vásárolnunk.|Trebuie să facem cumpărături.|faut,fassions|faisons','Je suis content que tu sois là.|Örülök, hogy itt vagy.|Mă bucur că ești aici.|suis,sois|es','Bien qu\'elle ait raison, il refuse.|Bár igaza van, ő nemet mond.|Deși ea are dreptate, el refuză.|ait,refuse|a'] }
];
NY_T.fr.lbl = { ro:{ 'Ki?/Mi?':'Cine?/Ce?', 'többi':'restul', 'ki':'cine', 'ige':'verb', 'háttér':'fundal', 'esemény':'eveniment' } };
// hibafelismerés a kirakósnál: melyik témához tartozik a hiba (a francia szabályok szerint)
NY_T.fr.diag = function(picked, fr, forms){
  const A = picked.map(t=>lc(strip(t))), C = tokens(fr).map(t=>lc(strip(t)));
  const out = new Set(), q = /\?\s*$/.test(fr);
  const sameSet = A.length === C.length && [...A].sort().join(' ') === [...C].sort().join(' ');
  if(sameSet){ out.add(q ? 'kerdes' : C.some(x=>['le','la','les','lui','leur','y','en','l\'ai'].includes(x) && C.indexOf(x) > 0) ? 'pronoms' : C.some(x=>/^(plus|moins|aussi|que)$/.test(x)) ? 'comp' : C.some(x=>['ne','n\'','pas'].includes(x)) ? 'tagad' : 'adj'); return [...out]; }
  const left = [...A], miss = [];
  C.forEach(w=>{ const i = left.indexOf(w); if(i >= 0) left.splice(i,1); else miss.push(w); });
  const AV = ['ai','as','a','avons','avez','ont','j\'ai','n\'ai'], ET = ['suis','es','est','sommes','êtes','sont'];
  const PART = w => /(é|ée|és|ées|i|ie|is|ies|u|ue|us)$/.test(w) && w.length > 2 || ['fait','dit','vu','pris','bu','lu','eu','été','écrit','mis','né','mort','allé','allée','allés','venu','venue','venus'].includes(w);
  miss.forEach(w=>{
    if(['ne','pas','jamais','rien','personne','plus'].includes(w) || /^n'/.test(w) && C.includes('pas')) out.add('tagad');
    else if(['du','de','des','d\''].includes(w) && C.some(x=>['pas','du','de'].includes(x)) && !C.some(x=>['plus','moins'].includes(x))) out.add(C.includes('pas') ? 'partitif' : ['du','des'].includes(w) && C.indexOf(w) > 0 && /^(rentre|viens|reviens|sors)$/.test(C[C.indexOf(w) - 1] || '') ? 'prep' : 'partitif');
    else if(['au','aux','à','en'].includes(w) && !C.includes('j\'en')) out.add('prep');
    else if(['le','la','l\'','les','un','une'].includes(w) && C.indexOf(w) === 0) out.add('article');
    else if(['lui','leur'].includes(w) || ['le','la','les'].includes(w) && C.indexOf(w) > 0 && !/^(à|de)$/.test(C[C.indexOf(w) - 1] || '')) out.add('pronoms');
    else if(['y','en','j\'y','j\'en'].includes(w)) out.add('yen');
    else if(['me','te','se','m\'','t\'','s\'','nous','vous'].includes(w) || /^[mts]'/.test(w)) out.add('reflechi');
    else if(ET.includes(w) && C.some(PART)) out.add('etre');
    else if(AV.includes(w) && C.some(PART)) out.add(C.some(x=>ET.includes(x)) ? 'etre' : 'passe');
    else if(PART(w) && C.some(x=>AV.concat(ET).includes(x))) out.add(C.some(x=>ET.includes(x)) ? 'etre' : 'passe');
    else if(/(ais|ait|ions|iez|aient)$/.test(w) && !/(rais|rait|rions|riez|raient)$/.test(w)) out.add('imparfait');
    else if(/(rais|rait|rions|riez|raient)$/.test(w) || ['voudrais','pourrais','serait'].includes(w)) out.add('condit');
    else if(/(rai|ras|ra|rons|rez|ront)$/.test(w) || ['vais','vas','va','allons','allez','vont'].includes(w) && C.length > 2) out.add('futur');
    else if(['plus','moins','aussi','que','meilleur','mieux'].includes(w)) out.add('comp');
    else if(['sois','soit','aie','ait','fasse','fassions','aille','puisse','vienne','viennes','parte'].includes(w)) out.add('subj');
    else if(['est-ce','que'].includes(w) || q) out.add('kerdes');
    else if(['suis','es','est','sommes','êtes','sont','ai','as','a','avons','avez','ont','vais','vas','va','fais','fait'].includes(w)) out.add('rendh');
    else if(/(e|es|s|x)$/.test(w) && !(forms||[]).includes(w)) out.add(C.some(x=>['les','des'].includes(x)) ? 'pluriel' : 'adj');
    else if((forms||[]).includes(w)) out.add('ige');
  });
  return [...out];
};
// Oko súgásai a francia tipikus hibáira (a többi anyanyelvre az AI fordítja)
NY_T.fr.hint = {
  rend:{ hu:'Psszt… franciául az alany mindig kell: je, tu, il – és utána az ige.', ro:'Psst… în franceză subiectul e obligatoriu: je, tu, il – apoi verbul.' },
  article:{ hu:'Psszt… a nemet névelővel tanuld: le problème, la plage; magánhangzó előtt l\'.', ro:'Psst… învață genul cu articol: le problème, la plage; înaintea vocalei l\'.' },
  partitif:{ hu:'Psszt… kenyeret eszem = je mange DU pain; tagadásban: pas DE pain.', ro:'Psst… mănânc pâine = je mange DU pain; la negație: pas DE pain.' },
  pluriel:{ hu:'Psszt… többes: -s (nem ejtjük), -al → -aux, -eau → -eaux.', ro:'Psst… plural: -s (nu se pronunță), -al → -aux, -eau → -eaux.' },
  ige:{ hu:'Psszt… parle, parles, parlent ugyanúgy hangzik – nous -ons, vous -ez.', ro:'Psst… parle, parles, parlent sună la fel – nous -ons, vous -ez.' },
  rendh:{ hu:'Psszt… je suis, j\'ai, je vais, je fais – ezeket egyben kell tudni.', ro:'Psst… je suis, j\'ai, je vais, je fais – se învață ca atare.' },
  tagad:{ hu:'Psszt… a tagadás két rész, és közrefogja az igét: ne … pas.', ro:'Psst… negația are două părți care încadrează verbul: ne … pas.' },
  kerdes:{ hu:'Psszt… kérdés: est-ce que + mondat, vagy fordított sorrend kötőjellel: as-tu ?', ro:'Psst… întrebare: est-ce que + propoziție, sau inversiune cu cratimă: as-tu ?' },
  adj:{ hu:'Psszt… a melléknév általában a főnév UTÁN jön, és igazodik hozzá: une maison blanche.', ro:'Psst… adjectivul vine de obicei DUPĂ substantiv și se acordă: une maison blanche.' },
  prep:{ hu:'Psszt… à + le = au, à + les = aux, de + le = du; ország: en France, au Portugal.', ro:'Psst… à + le = au, à + les = aux, de + le = du; țară: en France, au Portugal.' },
  passe:{ hu:'Psszt… avoir + -é / -i / -u: j\'ai mangé, j\'ai fini, j\'ai lu.', ro:'Psst… avoir + -é / -i / -u: j\'ai mangé, j\'ai fini, j\'ai lu.' },
  etre:{ hu:'Psszt… mozgásnál être: je suis allé, elle est arrivée – és a vége igazodik.', ro:'Psst… la verbele de mișcare être: je suis allé, elle est arrivée – și terminația se acordă.' },
  pronoms:{ hu:'Psszt… a le / la / lui / leur az ige ELÉ kerül: je le vois.', ro:'Psst… le / la / lui / leur stau ÎNAINTEA verbului: je le vois.' },
  yen:{ hu:'Psszt… y = oda (hely), en = belőle (mennyiség) – mindkettő az ige elé.', ro:'Psst… y = acolo (loc), en = din asta (cantitate) – amândouă înaintea verbului.' },
  reflechi:{ hu:'Psszt… a me / te / se az ige elé kerül: je me lève, il s\'appelle.', ro:'Psst… me / te / se stau înaintea verbului: je me lève, il s\'appelle.' },
  imparfait:{ hu:'Psszt… háttér és szokás: j\'étais, il faisait; egyszeri esemény: il est arrivé.', ro:'Psst… fundal și obicei: j\'étais, il faisait; eveniment unic: il est arrivé.' },
  futur:{ hu:'Psszt… je vais + alapalak, vagy egy szóban: je parlerai, je serai.', ro:'Psst… je vais + infinitiv, sau într-un cuvânt: je parlerai, je serai.' },
  comp:{ hu:'Psszt… plus … que = -bb, mint; le plus = a leg…; bien → mieux.', ro:'Psst… plus … que = mai … decât; le plus = cel mai; bien → mieux.' },
  condit:{ hu:'Psszt… udvariasan: je voudrais; a si után imparfait jön: si j\'avais.', ro:'Psst… politicos: je voudrais; după si vine imparfait: si j\'avais.' },
  subj:{ hu:'Psszt… il faut que / je veux que után subjonctif: sois, aie, fasse, viennes.', ro:'Psst… după il faut que / je veux que vine subjonctif: sois, aie, fasse, viennes.' }
};
