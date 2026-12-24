// Okoling – Nyelvtan menü: előre megírt témák (magyarázat, képlet, példák, 5 gyakorló mondat) + „Saját hibáim”.
// Nem fogy token. A gyakorlás az ask() kirakósát használja. Mondat: 'német|magyar|román|igei részek|csalik'
'use strict';
const NY = [
 { id:'rend', lv:'0–1',
   t:{ hu:'Hova kerül az ige', ro:'Unde stă verbul' },
   x:{ hu:'A német kijelentő mondatban az ige mindig a 2. helyen áll. Ha valami más kerül előre (pl. „heute”), az alany az ige mögé csúszik.', ro:'În propoziția enunțiativă germană verbul stă mereu pe locul 2. Dacă altceva vine în față (de ex. „heute”), subiectul trece după verb.' },
   f:['@Ki?/Mi?','*ige','@többi'],
   ex:['Ich arbeite heute.|Ma dolgozom.|Azi lucrez.','Heute arbeite ich.|Ma dolgozom.|Azi lucrez.','Morgen kommt mein Bruder.|Holnap jön a bátyám.|Mâine vine fratele meu.'],
   pr:['Ich trinke Kaffee.|Kávét iszom.|Beau cafea.|trinke|trinkst','Heute trinke ich Tee.|Ma teát iszom.|Azi beau ceai.|trinke|trinkst','Jetzt essen wir.|Most eszünk.|Acum mâncăm.|essen|esst','Am Montag arbeite ich.|Hétfőn dolgozom.|Luni lucrez.|arbeite|arbeitest','Hier wohnt meine Mutter.|Itt lakik az anyám.|Aici locuiește mama mea.|wohnt|wohne'] },
 { id:'ige', lv:'1–2',
   t:{ hu:'Igék alakjai', ro:'Formele verbului' },
   x:{ hu:'Az ige vége változik aszerint, ki csinálja: ich -e, du -st, er/sie -t, wir -en. A sein és a haben rendhagyó, ezeket egyben kell megjegyezni.', ro:'Terminația verbului se schimbă după persoană: ich -e, du -st, er/sie -t, wir -en. Sein și haben sunt neregulate, se învață ca atare.' },
   f:['ich mach*e','du mach*st','er mach*t','wir mach*en'],
   ex:['Ich mache das.|Én ezt csinálom.|Eu fac asta.','Du machst das gut.|Te ezt jól csinálod.|Tu faci asta bine.','Er ist müde, aber wir sind fit.|Ő fáradt, de mi fittek vagyunk.|El e obosit, dar noi suntem în formă.'],
   pr:['Du arbeitest viel.|Te sokat dolgozol.|Tu lucrezi mult.|arbeitest|arbeite,arbeitet','Sie wohnt in Wien.|Ő Bécsben lakik.|Ea locuiește la Viena.|wohnt|wohne,wohnst','Wir kaufen Brot.|Kenyeret veszünk.|Cumpărăm pâine.|kaufen|kauft,kaufe','Ich bin müde.|Fáradt vagyok.|Sunt obosit.|bin|ist,bist','Hast du Hunger?|Éhes vagy?|Ți-e foame?|hast|habe,hat'] },
 { id:'kerdes', lv:'1–3',
   t:{ hu:'Kérdezés', ro:'Întrebarea' },
   x:{ hu:'Igen/nem kérdésnél az ige megy előre. Kérdőszónál (wo, was, wann…) a kérdőszó az első, utána rögtön az ige.', ro:'La întrebarea cu da/nu verbul vine primul. Cu un cuvânt interogativ (wo, was, wann…) acesta e primul, imediat după el vine verbul.' },
   f:['@Kérdőszó','*ige','@Ki?','@többi'],
   ex:['Kommst du morgen?|Jössz holnap?|Vii mâine?','Wo wohnst du?|Hol laksz?|Unde locuiești?','Wann beginnt die Arbeit?|Mikor kezdődik a munka?|Când începe munca?'],
   pr:['Hast du Zeit?|Van időd?|Ai timp?|hast|hat','Wo ist der Schlüssel?|Hol van a kulcs?|Unde e cheia?|ist|bin','Was machst du heute?|Mit csinálsz ma?|Ce faci azi?|machst|macht','Arbeitest du am Samstag?|Dolgozol szombaton?|Lucrezi sâmbătă?|arbeitest|arbeitet','Wann kommt der Bus?|Mikor jön a busz?|Când vine autobuzul?|kommt|kommst'] },
 { id:'tkmlo', lv:'3',
   t:{ hu:'Mikor, mit, hol? (szórend)', ro:'Când, ce, unde? (ordinea cuvintelor)' },
   x:{ hu:'A német mondatban az ige a 2. helyen áll, utána a mikor, aztán a mit, végül a hol: Ich mache heute den Abwasch in der Küche. Bármelyik rész előrekerülhet, de az ige akkor is a 2. helyen marad, és az alany mögé csúszik: Heute mache ich den Abwasch in der Küche. A mikor szinte mindig a hol előtt áll.', ro:'În propoziția germană verbul stă pe locul 2, apoi vine când, apoi ce, la sfârșit unde: Ich mache heute den Abwasch in der Küche. Oricare parte poate veni în față, dar verbul rămâne pe locul 2, iar subiectul trece după el: Heute mache ich den Abwasch in der Küche. Când stă aproape mereu înainte de unde.' },
   f:['@Ki?','*ige','@Mikor?','@Mit?','@Hol?'],
   ex:['Ich mache heute den Abwasch in der Küche.|Ma én mosogatok a konyhában.|Azi spăl vasele în bucătărie.','Heute mache ich den Abwasch in der Küche.|Ma én mosogatok a konyhában.|Azi spăl vasele în bucătărie.','Wir trinken am Abend einen Kaffee im Café.|Este megiszunk egy kávét a kávézóban.|Seara bem o cafea la cafenea.'],
   pr:['Heute koche ich das Essen zu Hause.|Ma én főzöm az ételt otthon.|Azi gătesc mâncarea acasă.|koche|ich','Morgen treffe ich meinen Freund im Park.|Holnap a barátommal találkozom a parkban.|Mâine mă întâlnesc cu prietenul meu în parc.|treffe|ich','Am Wochenende kaufen wir Brot in der Stadt.|Hétvégén kenyeret veszünk a városban.|În weekend cumpărăm pâine în oraș.|kaufen|wir','Jetzt trinke ich einen Tee in der Küche.|Most teát iszom a konyhában.|Acum beau un ceai în bucătărie.|trinke|ich','Im Büro arbeite ich heute bis fünf.|Ma ötig dolgozom az irodában.|Azi lucrez la birou până la cinci.|arbeite|ich'] },
 { id:'nevelo', lv:'2–3',
   t:{ hu:'der / die / das', ro:'der / die / das' },
   x:{ hu:'Minden főnévnek van neme: der (hímnem), die (nőnem), das (semleges). Többes számban mindig die. Nem kell kitalálni, a szóval együtt tanuld. Ha rontasz, attól még megértenek.', ro:'Fiecare substantiv are gen: der (masculin), die (feminin), das (neutru). La plural mereu die. Nu se ghicește, se învață odată cu cuvântul. Dacă greșești, tot te înțeleg.' },
   f:['*der Tisch','*die Tasse','*das Glas','*die Gläser'],
   ex:['Der Kaffee ist heiß.|A kávé forró.|Cafeaua e fierbinte.','Die Tür ist offen.|Az ajtó nyitva van.|Ușa e deschisă.','Das Wasser ist kalt.|A víz hideg.|Apa e rece.'],
   pr:['Der Chef ist da.|A főnök itt van.|Șeful e aici.||die,das','Die Küche ist sauber.|A konyha tiszta.|Bucătăria e curată.||der,das','Das Auto ist neu.|Az autó új.|Mașina e nouă.||der,die','Ich brauche ein Messer.|Kell egy kés.|Am nevoie de un cuțit.|brauche|eine','Hier ist eine Tasse.|Itt egy csésze.|Aici e o ceașcă.||ein'] },
 { id:'tagad', lv:'2–3',
   t:{ hu:'Tagadás: nicht / kein', ro:'Negația: nicht / kein' },
   x:{ hu:'A „kein” a főnév elé kerül, ha amúgy „ein” vagy semmi állna ott: nincs időm = Ich habe keine Zeit. Minden mást a „nicht” tagad.', ro:'„Kein” stă înaintea substantivului când acolo ar sta „ein” sau nimic: n-am timp = Ich habe keine Zeit. Tot restul se neagă cu „nicht”.' },
   f:['Ich habe','*keine','Zeit','·','Ich komme','*nicht'],
   ex:['Ich habe kein Auto.|Nincs autóm.|N-am mașină.','Ich komme heute nicht.|Ma nem jövök.|Azi nu vin.','Das ist nicht teuer.|Ez nem drága.|Asta nu e scump.'],
   pr:['Ich habe keine Zeit.|Nincs időm.|N-am timp.|habe|nicht','Er arbeitet nicht.|Ő nem dolgozik.|El nu lucrează.|arbeitet|kein','Wir haben kein Brot.|Nincs kenyerünk.|N-avem pâine.|haben|nicht','Das ist nicht gut.|Ez nem jó.|Asta nu e bine.|ist|kein','Ich verstehe das nicht.|Ezt nem értem.|Nu înțeleg asta.|verstehe|kein'] },
 { id:'tobbes', lv:'2–3',
   t:{ hu:'Többes szám', ro:'Pluralul' },
   x:{ hu:'A többes szám végződése szavanként más (-e, -en, -er, -s, vagy semmi, néha ä/ö/ü-vel). A névelő mindig die. A szókártya mutatja, ezért ott tanuld.', ro:'Terminația pluralului diferă de la cuvânt la cuvânt (-e, -en, -er, -s, sau nimic, uneori cu ä/ö/ü). Articolul e mereu die. Cartonașul cuvântului îl arată, învață-l acolo.' },
   f:['der Teller','→','*die Teller','·','das Glas','→','*die Gläser'],
   ex:['Ich wasche die Teller.|Elmosom a tányérokat.|Spăl farfuriile.','Die Gläser sind sauber.|A poharak tiszták.|Paharele sunt curate.','Wir haben zwei Kinder.|Két gyerekünk van.|Avem doi copii.'],
   pr:['Die Tassen sind hier.|A csészék itt vannak.|Cănile sunt aici.|sind|Tasse,ist','Ich brauche drei Messer.|Három kés kell.|Am nevoie de trei cuțite.|brauche|Messers','Die Kinder spielen.|A gyerekek játszanak.|Copiii se joacă.|spielen|Kind,spielt','Wir kaufen zwei Flaschen.|Két üveget veszünk.|Cumpărăm două sticle.|kaufen|Flasche','Die Gläser sind voll.|A poharak tele vannak.|Paharele sunt pline.|sind|Glas,ist'] },
 { id:'modal', lv:'4',
   t:{ hu:'tudok / kell / akarok', ro:'pot / trebuie / vreau' },
   x:{ hu:'A können (tud), müssen (kell), wollen (akar), dürfen (szabad) a 2. helyre megy, a fő ige alapalakban a mondat legvégére.', ro:'Können (a putea), müssen (a trebui), wollen (a vrea), dürfen (a avea voie) stau pe locul 2, verbul principal la infinitiv la sfârșitul propoziției.' },
   f:['@Ki?','*muss','@többi','*arbeiten'],
   ex:['Ich muss heute arbeiten.|Ma dolgoznom kell.|Azi trebuie să lucrez.','Kannst du morgen kommen?|Holnap el tudsz jönni?|Poți veni mâine?','Ich will Deutsch lernen.|Németül akarok tanulni.|Vreau să învăț germana.'],
   pr:['Ich kann gut kochen.|Jól tudok főzni.|Știu să gătesc bine.|kann,kochen|kocht,könnt','Du musst jetzt gehen.|Most menned kell.|Trebuie să pleci acum.|musst,gehen|gehst,muss','Wir wollen ein Auto kaufen.|Autót akarunk venni.|Vrem să cumpărăm o mașină.|wollen,kaufen|kauft,will','Darf ich hier rauchen?|Szabad itt dohányoznom?|Am voie să fumez aici?|darf,rauchen|rauche,darfst','Er muss am Samstag arbeiten.|Szombaton dolgoznia kell.|Trebuie să lucreze sâmbătă.|muss,arbeiten|arbeitet,müssen'] },
 { id:'mult', lv:'5',
   t:{ hu:'Múlt idő (Perfekt)', ro:'Trecutul (Perfekt)' },
   x:{ hu:'Beszédben így mondják a múltat: haben vagy sein a 2. helyen, a ge-…-t / ge-…-en alak a mondat végén. A sein a mozgásnál jön (gehen, fahren, kommen).', ro:'În vorbire trecutul se spune așa: haben sau sein pe locul 2, forma ge-…-t / ge-…-en la sfârșit. Sein vine la mișcare (gehen, fahren, kommen).' },
   f:['@Ki?','*habe','@többi','*gemacht'],
   ex:['Ich habe gestern gearbeitet.|Tegnap dolgoztam.|Ieri am lucrat.','Wir sind nach Wien gefahren.|Bécsbe utaztunk.|Am mers la Viena.','Hast du schon gegessen?|Ettél már?|Ai mâncat deja?'],
   pr:['Ich habe Kaffee getrunken.|Kávét ittam.|Am băut cafea.|habe,getrunken|bin,trinke','Er ist nach Hause gegangen.|Hazament.|A plecat acasă.|ist,gegangen|hat,geht','Wir haben viel gelacht.|Sokat nevettünk.|Am râs mult.|haben,gelacht|sind,lachen','Hast du das gesehen?|Láttad ezt?|Ai văzut asta?|hast,gesehen|bist,siehst','Sie ist spät gekommen.|Későn jött.|A venit târziu.|ist,gekommen|hat,kommt'] },
 { id:'war', lv:'5',
   t:{ hu:'war / hatte (volt, volt neki)', ro:'war / hatte (a fost, a avut)' },
   x:{ hu:'A sein és a haben múltját beszédben is röviden mondják: war (volt) és hatte (volt neki). Ugyanígy: konnte (tudott), musste (kellett), wollte (akart).', ro:'Trecutul lui sein și haben se spune scurt și în vorbire: war (a fost) și hatte (a avut). La fel: konnte (a putut), musste (a trebuit), wollte (a vrut).' },
   f:['ich *war','du *warst','er *war','·','ich *hatte'],
   ex:['Ich war gestern krank.|Tegnap beteg voltam.|Ieri am fost bolnav.','Wir hatten keine Zeit.|Nem volt időnk.|N-am avut timp.','Ich musste lange warten.|Sokáig kellett várnom.|A trebuit să aștept mult.'],
   pr:['Das Essen war gut.|Az étel jó volt.|Mâncarea a fost bună.|war|ist,hatte','Ich hatte Hunger.|Éhes voltam.|Mi-era foame.|hatte|habe,war','Wo warst du?|Hol voltál?|Unde ai fost?|warst|bist,war','Er konnte nicht kommen.|Nem tudott jönni.|N-a putut veni.|konnte,kommen|kann,kam','Wir waren müde.|Fáradtak voltunk.|Am fost obosiți.|waren|sind,hatten'] },
 { id:'szetvalo', lv:'6',
   t:{ hu:'Elváló igekötős igék', ro:'Verbe separabile' },
   x:{ hu:'Sok igének van elöl egy kis darabja (auf-, an-, mit-, ein-…). Mondatban ez a darab leválik, és a mondat végére megy: aufstehen → Ich stehe um sechs auf.', ro:'Multe verbe au în față o particulă (auf-, an-, mit-, ein-…). În propoziție ea se desparte și merge la sfârșit: aufstehen → Ich stehe um sechs auf.' },
   f:['@Ki?','*stehe','@többi','*auf'],
   ex:['Ich stehe um sechs auf.|Hatkor kelek.|Mă trezesc la șase.','Rufst du mich an?|Felhívsz?|Mă suni?','Wir fangen jetzt an.|Most kezdünk.|Începem acum.'],
   pr:['Ich rufe dich morgen an.|Holnap felhívlak.|Te sun mâine.|rufe,an|anrufe,auf','Kommst du mit?|Jössz velünk?|Vii cu noi?|kommst,mit|mitkommst,an','Der Zug kommt um acht an.|A vonat nyolckor érkezik.|Trenul sosește la opt.|kommt,an|ankommt,auf','Mach bitte das Licht aus.|Kapcsold le, kérlek, a villanyt.|Stinge te rog lumina.|mach,aus|an,ausmachen','Ich räume die Küche auf.|Rendet rakok a konyhában.|Fac ordine în bucătărie.|räume,auf|an,aufräume'] },
 { id:'holhova', lv:'6',
   t:{ hu:'Hol? Hová? (in / im / ins)', ro:'Unde? Încotro? (in / im / ins)' },
   x:{ hu:'Hol? = im / in der / auf dem (ott vagy). Hová? = ins / in die / auf den (oda mész). Városnál, országnál: nach Wien; embernél, helynél: zum Arzt, zur Arbeit.', ro:'Unde? = im / in der / auf dem (ești acolo). Încotro? = ins / in die / auf den (mergi acolo). La oraș, țară: nach Wien; la persoană, loc: zum Arzt, zur Arbeit.' },
   f:['@Hol?','*im Büro','·','@Hová?','*ins Büro'],
   ex:['Ich bin im Büro.|Az irodában vagyok.|Sunt în birou.','Ich gehe ins Büro.|Megyek az irodába.|Merg în birou.','Ich fahre zur Arbeit.|Megyek dolgozni.|Merg la muncă.'],
   pr:['Das Messer ist in der Schublade.|A kés a fiókban van.|Cuțitul e în sertar.|ist|die','Leg das Messer in die Schublade.|Tedd a kést a fiókba.|Pune cuțitul în sertar.|leg|der','Wir fahren nach Graz.|Grazba megyünk.|Mergem la Graz.|fahren|zu','Ich gehe zum Arzt.|Orvoshoz megyek.|Merg la doctor.|gehe|zur,im','Er sitzt im Auto.|Az autóban ül.|Stă în mașină.|sitzt|ins'] },
 { id:'dendem', lv:'6',
   t:{ hu:'den / dem (a névelő változik)', ro:'den / dem (articolul se schimbă)' },
   x:{ hu:'Ha a „der” szó tárgy (kit? mit?), den lesz belőle: Ich sehe den Chef. A mit, von, bei, zu, nach után pedig dem/der jön: mit dem Bus. A die és a das tárgyként nem változik.', ro:'Când „der” e complement direct (pe cine? ce?), devine den: Ich sehe den Chef. După mit, von, bei, zu, nach vine dem/der: mit dem Bus. Die și das nu se schimbă ca complement direct.' },
   f:['der Chef','→','Ich sehe','*den','Chef','·','mit','*dem','Bus'],
   ex:['Ich sehe den Chef.|Látom a főnököt.|Îl văd pe șef.','Ich fahre mit dem Bus.|Busszal megyek.|Merg cu autobuzul.','Ich brauche einen Löffel.|Kell egy kanál.|Am nevoie de o lingură.'],
   pr:['Ich suche den Schlüssel.|Keresem a kulcsot.|Caut cheia.|suche|der,dem','Er kommt mit dem Zug.|Vonattal jön.|Vine cu trenul.|kommt|den,der','Ich habe einen Bruder.|Van egy bátyám.|Am un frate.|habe|ein,einem','Ich wohne bei meiner Mutter.|Az anyámnál lakom.|Locuiesc la mama mea.|wohne|meine','Kaufst du den Kuchen?|Megveszed a sütit?|Cumperi prăjitura?|kaufst|der,dem'] },
 { id:'kinek', lv:'6',
   t:{ hu:'Kinek? (mir / dir)', ro:'Cui? (mir / dir)' },
   x:{ hu:'Kinek? = mir (nekem), dir (neked), ihm (neki, férfi), ihr (neki, nő), uns (nekünk). Kit? = mich, dich. Sok fix kifejezésben is ott van: Mir ist kalt. Wie geht es dir?', ro:'Cui? = mir (mie), dir (ție), ihm (lui), ihr (ei), uns (nouă). Pe cine? = mich, dich. Apare și în multe expresii fixe: Mir ist kalt. Wie geht es dir?' },
   f:['@Kinek?','*mir','*dir','*ihm','*ihr','*uns'],
   ex:['Kannst du mir helfen?|Tudsz nekem segíteni?|Mă poți ajuta?','Ich gebe dir das Geld.|Odaadom neked a pénzt.|Îți dau banii.','Das gefällt mir.|Ez tetszik nekem.|Asta îmi place.'],
   pr:['Hilf mir bitte.|Segíts, kérlek.|Ajută-mă, te rog.|hilf|mich','Wie geht es dir?|Hogy vagy?|Ce mai faci?|geht|dich','Ich zeige ihm die Küche.|Megmutatom neki a konyhát.|Îi arăt bucătăria.|zeige|ihn','Mir ist kalt.|Fázom.|Mi-e frig.|ist|ich','Bringst du uns Wasser?|Hozol nekünk vizet?|Ne aduci apă?|bringst|wir'] },
 { id:'sich', lv:'6',
   t:{ hu:'Visszaható igék (sich)', ro:'Verbe reflexive (sich)' },
   x:{ hu:'Néhány igéhez kell egy „magát” szó: sich freuen (örül), sich setzen (leül), sich beeilen (siet). Ez személy szerint változik: ich freue mich, du freust dich, er freut sich.', ro:'Unele verbe cer un pronume reflexiv: sich freuen (a se bucura), sich setzen (a se așeza), sich beeilen (a se grăbi). Se schimbă după persoană: ich freue mich, du freust dich, er freut sich.' },
   f:['ich … *mich','du … *dich','er … *sich','wir … *uns'],
   ex:['Ich freue mich.|Örülök.|Mă bucur.','Setz dich bitte.|Ülj le, kérlek.|Așază-te, te rog.','Wir müssen uns beeilen.|Sietnünk kell.|Trebuie să ne grăbim.'],
   pr:['Ich wasche mich.|Megmosakszom.|Mă spăl.|wasche|dich,sich','Er freut sich sehr.|Nagyon örül.|Se bucură mult.|freut|mich,dich','Beeil dich bitte.|Siess, kérlek.|Grăbește-te, te rog.|beeil|mich,sich','Wir treffen uns morgen.|Holnap találkozunk.|Ne întâlnim mâine.|treffen|sich,euch','Ich setze mich hierhin.|Ide ülök le.|Mă așez aici.|setze|dich,sich'] },
 { id:'hasonlit', lv:'6',
   t:{ hu:'Hasonlítás (nagyobb, legnagyobb)', ro:'Comparația (mai mare, cel mai mare)' },
   x:{ hu:'-er = -bb (größer, billiger), am …-sten = a leg… (am größten). „Mint” = als: größer als ich. Rendhagyók: gut – besser – am besten, gern – lieber – am liebsten, viel – mehr – am meisten.', ro:'-er = mai (größer, billiger), am …-sten = cel mai (am größten). „Decât” = als: größer als ich. Neregulate: gut – besser – am besten, gern – lieber – am liebsten, viel – mehr – am meisten.' },
   f:['groß','→','*größer','→','*am größten'],
   ex:['Mein Bruder ist größer als ich.|A bátyám magasabb nálam.|Fratele meu e mai înalt decât mine.','Das ist billiger.|Ez olcsóbb.|Asta e mai ieftin.','Ich trinke lieber Tee.|Inkább teát iszom.|Prefer să beau ceai.'],
   pr:['Der Zug ist schneller.|A vonat gyorsabb.|Trenul e mai rapid.|ist|schnell,am','Heute ist es kälter.|Ma hidegebb van.|Azi e mai frig.|ist|kalt','Das ist am besten.|Ez a legjobb.|Asta e cel mai bine.|ist|besser,gut','Ich arbeite mehr als du.|Többet dolgozom, mint te.|Lucrez mai mult decât tine.|arbeite|viel,wie','Sie kocht besser als ich.|Ő jobban főz, mint én.|Ea gătește mai bine decât mine.|kocht|gut,wie'] },
 { id:'weil', lv:'7',
   t:{ hu:'weil / dass (mert, hogy)', ro:'weil / dass (pentru că, că)' },
   x:{ hu:'A weil (mert) és a dass (hogy) után az ige a mondatrész legvégére megy. A vessző előtte kötelező.', ro:'După weil (pentru că) și dass (că) verbul merge la sfârșitul propoziției. Virgula dinainte e obligatorie.' },
   f:['…,','*weil','@Ki?','@többi','*ige'],
   ex:['Ich komme nicht, weil ich krank bin.|Nem jövök, mert beteg vagyok.|Nu vin, pentru că sunt bolnav.','Ich weiß, dass du müde bist.|Tudom, hogy fáradt vagy.|Știu că ești obosit.','Er sagt, dass er später kommt.|Azt mondja, hogy később jön.|Spune că vine mai târziu.'],
   pr:['Ich bin müde, weil ich viel arbeite.|Fáradt vagyok, mert sokat dolgozom.|Sunt obosit pentru că lucrez mult.|bin,arbeite|ist','Ich glaube, dass er Recht hat.|Szerintem igaza van.|Cred că are dreptate.|glaube,hat|habe','Wir bleiben zu Hause, weil es regnet.|Otthon maradunk, mert esik.|Rămânem acasă pentru că plouă.|bleiben,regnet|bleibt','Sie sagt, dass sie keine Zeit hat.|Azt mondja, hogy nincs ideje.|Spune că n-are timp.|sagt,hat|haben','Ich esse jetzt, weil ich Hunger habe.|Most eszem, mert éhes vagyok.|Mănânc acum pentru că mi-e foame.|esse,habe|hat'] },
 { id:'wennob', lv:'7',
   t:{ hu:'wenn / als / ob', ro:'wenn / als / ob' },
   x:{ hu:'wenn = ha / amikor (jelen, jövő vagy ismétlődő), als = amikor (egyszeri dolog a múltban), ob = hogy -e. Utánuk is a mondatrész végére megy az ige.', ro:'wenn = dacă / când (prezent, viitor sau repetat), als = când (o dată, în trecut), ob = dacă (întrebare indirectă). Și după ele verbul merge la sfârșit.' },
   f:['*wenn','@ha','·','*als','@amikor (régen)','·','*ob','@-e'],
   ex:['Wenn du Zeit hast, komm vorbei.|Ha ráérsz, ugorj be.|Dacă ai timp, treci pe la mine.','Als ich jung war, wohnte ich in Graz.|Amikor fiatal voltam, Grazban laktam.|Când eram tânăr, locuiam la Graz.','Weißt du, ob der Laden offen ist?|Tudod, hogy nyitva van-e a bolt?|Știi dacă magazinul e deschis?'],
   pr:['Ich rufe dich an, wenn ich fertig bin.|Felhívlak, ha kész vagyok.|Te sun când sunt gata.|rufe,an,bin|als','Als ich ankam, war es dunkel.|Amikor megérkeztem, sötét volt.|Când am ajuns, era întuneric.|ankam,war|wenn','Ich weiß nicht, ob er kommt.|Nem tudom, hogy jön-e.|Nu știu dacă vine.|weiß,kommt|wenn,dass','Wenn es regnet, bleibe ich zu Hause.|Ha esik, otthon maradok.|Dacă plouă, rămân acasă.|regnet,bleibe|als','Frag den Chef, ob wir frei haben.|Kérdezd meg a főnököt, hogy szabadok vagyunk-e.|Întreabă-l pe șef dacă avem liber.|frag,haben|wenn'] },
 { id:'udvarias', lv:'8',
   t:{ hu:'Udvarias forma (Sie, hätte gern)', ro:'Forma politicoasă (Sie, hätte gern)' },
   x:{ hu:'Idegennel, hivatalban, vevővel Sie (Ön), az ige -en végű: Kommen Sie? Kérésnél udvariasabb: Ich hätte gern… (szeretnék), Könnten Sie…? (tudna…?), Würden Sie…? (lenne szíves…?).', ro:'Cu străini, la autorități, cu clienți: Sie (dumneavoastră), verbul în -en: Kommen Sie? La rugăminți e mai politicos: Ich hätte gern… (aș dori), Könnten Sie…? (ați putea…?), Würden Sie…? (ați fi amabil…?).' },
   f:['*Könnten Sie','@többi','*helfen?'],
   ex:['Ich hätte gern einen Kaffee.|Egy kávét kérnék.|Aș dori o cafea.','Könnten Sie mir helfen?|Tudna nekem segíteni?|M-ați putea ajuta?','Woher kommen Sie?|Ön honnan jön?|De unde sunteți?'],
   pr:['Haben Sie Zeit?|Önnek van ideje?|Aveți timp?|haben|hast','Ich hätte gern die Rechnung.|A számlát kérném.|Aș dori nota.|hätte|habe','Könnten Sie das wiederholen?|Megismételné?|Ați putea repeta?|könnten,wiederholen|kannst','Würden Sie bitte warten?|Lenne szíves várni?|Ați putea aștepta, vă rog?|würden,warten|wartest','Sprechen Sie Deutsch?|Beszél németül?|Vorbiți germana?|sprechen|sprichst'] },
 { id:'melleknev', lv:'9',
   t:{ hu:'Melléknév-végződések', ro:'Terminațiile adjectivului' },
   x:{ hu:'Ha a melléknév a főnév előtt áll, kap egy végződést: ein großer Tisch, das kleine Kind, mit dem neuen Auto. Ez a német legnehezebb része. Nem kell tökéletesen tudni, így is megértenek. Hallásból ragad rád.', ro:'Când adjectivul stă înaintea substantivului primește o terminație: ein großer Tisch, das kleine Kind, mit dem neuen Auto. E partea cea mai grea a germanei. Nu trebuie s-o știi perfect, tot te înțeleg. Se prinde din auz.' },
   f:['ein','*großer','Tisch','·','das','*kleine','Kind'],
   ex:['Das ist ein guter Plan.|Ez jó terv.|E un plan bun.','Ich nehme den roten Pullover.|A piros pulóvert veszem.|Iau puloverul roșu.','Wir haben eine neue Wohnung.|Új lakásunk van.|Avem o locuință nouă.'],
   pr:['Ich trinke kaltes Wasser.|Hideg vizet iszom.|Beau apă rece.|trinke|kalte,kalter','Das ist ein neues Auto.|Ez egy új autó.|E o mașină nouă.|ist|neue,neuer','Er hat einen alten Hund.|Van egy öreg kutyája.|Are un câine bătrân.|hat|alte,alter','Die kleine Küche ist sauber.|A kis konyha tiszta.|Bucătăria mică e curată.|ist|kleinen,kleiner','Ich suche eine große Tasche.|Egy nagy táskát keresek.|Caut o geantă mare.|suche|großen,großer'] }
];
// cimke-szótár a képlethez (@-os címkék)
const NY_LBL = { ro:{ 'Mikor?':'Când?', 'Mit?':'Ce?', 'Ki?/Mi?':'Cine?/Ce?', 'többi':'restul', 'Kérdőszó':'Cuvânt interogativ', 'Ki?':'Cine?', 'Hol?':'Unde?', 'Hová?':'Încotro?', 'Kinek?':'Cui?', 'ha':'dacă', 'amikor (régen)':'când (în trecut)', '-e':'dacă' } };
// a tanult nyelv témái: német itt fent (NY), a többi a ny.<nyelv>.js-ben (NY_T)
const NY_CUR = TGT === 'de' ? NY : (window.NY_T && NY_T[TGT]) || null;
const nyHas = () => !!NY_CUR;
const nyOwnL = () => TGT === 'de' ? ['hu','ro','en','uk','ar','pl'] : ['hu','ro'];      // ezeken az anyanyelveken kézzel írt; a többin fordítás (tx.js)
const nyL = () => nyOwnL().includes(LANG) ? LANG : TGT === 'de' ? 'en' : 'hu';
const nyTr = () => !nyOwnL().includes(LANG) && TGT !== 'de';            // kell-e AI-fordítás a megjelenítéshez
const nyT = (o, L) => nyTr() ? txs({ hu:o.hu }) : o[L];
// címke: a tanult nyelv saját címkéi → a német nyelvtan kézzel fordított címkéi (en, ro, uk, ar – sok közös: Ki?/Mi?, többi, Kérdőszó) → AI-fordítás
const nyLbl = s => { const t = (NY_CUR && NY_CUR.lbl) || NY_LBL, L = nyL(); return (t[L] && t[L][s]) || (NY_LBL[LANG] && NY_LBL[LANG][s]) || (nyTr() ? txs(s) : s); };
const nySplit = r => { const p = r.split('|'); return { de:p[0], hu:p[1], ro:p[2], forms:(p[3]||'').split(',').filter(Boolean), extra:(p[4]||'').split(',').filter(Boolean) }; };

// ---------- hibák felismerése a kirakósnál: melyik témához tartozik a hiba ----------
const NY_ART = ['der','die','das','ein','eine'], NY_CASE = ['den','dem','des','einen','einem','einer','meinem','meinen','meiner','deinem','deinen'];
const NY_PRO = ['mir','dir','ihm','uns','euch','mich','dich'], NY_SICH = ['sich'];
const NY_NEG = ['nicht','kein','keine','keinen','keinem'], NY_LOC = ['im','ins','in','am','an','auf','zum','zur','nach','aus','von','bei'];
const NY_MOD = ['kann','kannst','können','muss','musst','müssen','will','willst','wollen','darf','darfst','dürfen','soll','sollst','sollen','möchte','möchtest'];
const NY_WAR = ['war','warst','waren','hatte','hattest','hatten','konnte','musste','wollte'];
const NY_SUB = ['weil','dass','wenn','als','ob'];
function nyDiag(picked, de, forms){
  const A = picked.map(t=>lc(strip(t))), C = tokens(de).map(t=>lc(strip(t)));
  const out = new Set(), q = de.trim().endsWith('?');
  const sameSet = A.length === C.length && [...A].sort().join(' ') === [...C].sort().join(' ');
  if(sameSet){
    // jó szavak, rossz sorrend
    if(C.some(w=>NY_SUB.includes(w))) out.add(C.some(w=>['wenn','als','ob'].includes(w)) ? 'wennob' : 'weil');
    else if(C.some(w=>/^ge[a-zäöüß]{3,}(t|en)$/.test(w)) && A.indexOf(C[C.length-1]) !== A.length-1) out.add('mult');
    else if(C.some(w=>NY_MOD.includes(w)) && A[A.length-1] !== C[C.length-1]) out.add('modal');
    else if(['auf','an','mit','aus','ein','ab','zu'].includes(C[C.length-1]) && A[A.length-1] !== C[C.length-1]) out.add('szetvalo');
    else out.add(q ? 'kerdes' : 'rend');
    return [...out];
  }
  // rossz szó: melyik helyes szó hiányzik a válaszból
  const left = [...A]; const miss = [];
  C.forEach(w=>{ const i = left.indexOf(w); if(i >= 0) left.splice(i,1); else miss.push(w); });
  miss.forEach(w=>{
    if(NY_CASE.includes(w)) out.add('dendem');
    else if(NY_ART.includes(w)) out.add('nevelo');
    else if(NY_NEG.includes(w)) out.add('tagad');
    else if(NY_SICH.includes(w) || (['mich','dich','uns'].includes(w) && C.length < 6 && /freu|setz|beeil|wasch|treff/.test(de))) out.add('sich');
    else if(NY_PRO.includes(w)) out.add('kinek');
    else if(NY_LOC.includes(w)) out.add('holhova');
    else if(NY_WAR.includes(w)) out.add('war');
    else if(NY_MOD.includes(w)) out.add('modal');
    else if(/^ge[a-zäöüß]{3,}(t|en)$/.test(w) || ['habe','hast','hat','haben','bin','bist','ist','sind'].includes(w) && C.some(x=>/^ge[a-zäöüß]{3,}(t|en)$/.test(x))) out.add('mult');
    else if(/(er|sten)$/.test(w) && (C.includes('als') || C.includes('am'))) out.add('hasonlit');
    else if(['sie','ihr'].includes(w) === false && (forms||[]).includes(w)) out.add('ige');
  });
  // a nagybetűs Sie: udvarias forma (az eredeti mondatban, nem a mondat elején)
  if(/\s(Sie|Ihnen)\b/.test(de) && out.has('ige')){ out.delete('ige'); out.add('udvarias'); }
  return [...out];
}
// rögzítés: hibatémák és a hibás mondat (a „Saját hibáim” ezt hozza vissza)
function nyRecord(picked, de, hu, l){
  if(!NY_CUR) return;
  const top = TGT === 'de' ? nyDiag(picked, de, l.forms) : NY_CUR.diag(picked, de, l.forms);
  if(!top.length) return;
  S.nyErr = (S.nyErr || []).concat([{ t:Date.now(), top, de, hu, forms:l.forms||[], extra:l.extra||[] }]).slice(-80);
}
function nyStats(days){
  const from = Date.now() - (days||30)*86400000, c = {};
  (S.nyErr||[]).filter(e=>e.t >= from).forEach(e=>e.top.forEach(k=>{ c[k] = (c[k]||0) + 1; }));
  return Object.entries(c).sort((a,b)=>b[1]-a[1]);
}

// ---------- képernyők ----------
function nyChips(f){
  return `<div class="nyf">${f.map(c=> c==='·' ? '<span class="nysep"></span>' : c==='→' ? '<span class="mut">→</span>'
    : c[0]==='@' ? `<span class="nyc lbl">${esc(nyLbl(c.slice(1)))}</span>`
    : c.includes('*') ? `<span class="nyc">${esc(c.split('*')[0])}<b>${esc(c.split('*')[1] === 'ige' ? T('ige') : c.split('*')[1])}</b></span>` : `<span class="nyc">${esc(c)}</span>`).join('')}</div>`;   // a „*ige” címke is fordul (a többi kiemelt rész célnyelvi szó)
}
// témák három szintcsoportban; a tanuló saját szintjének csoportja nyitva, „itt tartasz” jellel, a többi összecsukva
const NY_GR = [['Alapok', 0, 3], ['Középhaladó', 4, 6], ['Haladó', 7, 10]];
function nyGroups(L){
  const me = Math.min(10, Math.floor((G().sub || 0) / 10));
  return NY_GR.map(([nm, a, b]) => {
    const list = NY_CUR.filter(tp => { const x = parseInt(tp.lv) || 0; return x >= a && x <= b; });
    if(!list.length) return '';
    const here = me >= a && me <= b;
    return `<details class="nygr"${here ? ' open' : ''}><summary><b>${T(nm)}</b> <span class="mut">(${T('{a}–{b}. szint', {a, b:Math.min(b, 9)})})</span>${here ? ` <span class="nyhere">📍 ${T('itt tartasz')}</span>` : ''}</summary>
      ${list.map(tp=>`<div class="nyrow" data-id="${tp.id}"><span>${esc(nyT(tp.t, L))}</span><span class="mut">${T('{n}. szint', {n:tp.lv})}</span></div>`).join('')}</details>`;
  }).join('');
}
function homeN(){
  app.classList.remove('clean');
  const L = nyL(), st = nyStats(30), wk = nyStats(7);
  if(nyTr()) txEnsure(NY_CUR.map(tp=>tp.t.hu), ()=>{ if(S.tab === 'n' && document.querySelector('.nyrow')) homeN(); });
  const mine = st.slice(0,3).map(([k,n])=>{ const tp = NY_CUR.find(x=>x.id===k); const w = (wk.find(x=>x[0]===k)||[0,0])[1];
    return tp ? `<div class="nyrow" data-id="${k}"><span>${esc(nyT(tp.t, L))}</span><span class="mut">${w ? T('{n}× a héten', {n:w}) : T('{n}× a hónapban', {n})}</span></div>` : ''; }).join('');
  const own = (S.nyErr||[]).length;
  app.innerHTML = `<div class="masc"><span class="mslot" data-size="44" data-mood="wave"></span><span>${T('A nyelvtan útközben ragad. Itt bármikor visszanézheted.')}</span></div>
    <div class="sec"><h3>⭐ ${T('Saját hibáim')}</h3>${ mine
      ? mine + `<button class="ghost nyown" id="nyOwn">${T('Gyakorold a hibás mondataidat')} (${Math.min(5, own)})</button>`
      : `<p class="mut">${T('Itt jelennek meg a gyakorlásban sűrűn előforduló hibáid. Még nincs ilyen.')}</p>`}</div>
    ${(() => { const gl = typeof gramList === 'function' ? gramList() : []; return gl.length ? `<div class="sec"><h3>🎓 ${T('Eddigi nyelvtani bemutatók')}</h3>${gl.map(([k, c]) => `<div class="nyrow grow" data-k="${esc(k)}"><span>${esc(c.title)}</span><span class="mut">${T('{n}. szint', {n:k.split(':')[1]})}</span></div>`).join('')}</div>` : ''; })()}
    <div class="sec"><h3>${T('Témák')}</h3>${nyGroups(L)}</div>`;
  app.querySelectorAll('.nyrow:not(.grow)').forEach(e=>e.onclick=()=>nyTopic(e.dataset.id));
  app.querySelectorAll('.grow').forEach(e=>e.onclick=()=>{ const [, l, j] = e.dataset.k.split(':'); gramIntro({ L:+l, j:+j, step:gramSteps(+l)[+j] || '', key:e.dataset.k }, homeN); });
  if($('nyOwn')) $('nyOwn').onclick = nyOwnPractice;
}
function nyTopic(id){
  const tp = NY_CUR.find(x=>x.id===id), L = nyL(); if(!tp) return homeN();
  const ex = tp.ex.map((r,i)=>Object.assign(nySplit(r), { en:(tp.exEn||[])[i] || nySplit(r).hu }, tp.exT && tp.exT[L] ? { [L]:tp.exT[L][i] } : {}));   // ukrán, arab: nyelvtan.uk.js / .ar.js
  if(nyTr()){ ex.forEach(e=>{ e[L] = txs(e.hu); }); txEnsure([tp.t.hu, tp.x.hu].concat(ex.map(e=>e.hu)).concat(tp.f.filter(c=>c[0]==='@').map(c=>c.slice(1))), ()=>{ if($('nyGo')) nyTopic(id); }); }
  const n = (nyStats(30).find(x=>x[0]===id)||[0,0])[1];
  app.innerHTML = `<div class="kz"><div class="kzbar"><button class="ghost" id="bk">←</button><span class="mut">${T('{n}. szint', {n:tp.lv})}</span><span></span></div>
    <h2>${esc(nyT(tp.t, L))}</h2>
    <p class="nyx">${esc(nyT(tp.x, L))}</p>
    ${nyChips(tp.f)}
    <div class="nyex">${ex.map((s,i)=>`<div class="nyexr"><span><b>${esc(s.de)}</b><br><span class="mut">${esc(s[L])}</span></span><button class="ghost" data-say="${i}" aria-label="${T('Felolvasás')}">🔊</button></div>`).join('')}</div>
    ${n ? `<p class="mut center" style="font-size:14px">${T('Ebben a témában {n}× hibáztál az elmúlt 30 napban.', {n})}</p>` : ''}
    <button class="pri kzgo" id="nyGo">${T('Próbáld ki – 5 mondat')}</button>
    ${IS_DE && ['rend', 'kerdes', 'weil'].includes(id) || TGT === 'en' && ['kerdes', 'tagad', 'be', 'mult'].includes(id) || TGT === 'es' && ['sereste'].includes(id) || TGT === 'ro' && ['articol', 'gen', 'plural'].includes(id) || TGT === 'it' && ['passato', 'essereavere'].includes(id) || TGT === 'fr' && ['passe', 'etre'].includes(id) ? `<button class="kzgo" id="nyJ">${IS_DE ? '🔀' : TGT === 'es' ? '⚖️' : TGT === 'ro' ? '📌' : TGT === 'it' ? '🧭' : TGT === 'fr' ? '🗝️' : '🦘'} ${T('Gyakorold játékkal')}</button>` : ''}</div>`;
  $('bk').onclick = homeN;
  if($('nyJ')) $('nyJ').onclick = () => { if(jLeft() <= 0) return jOut(); (IS_DE ? jIge : TGT === 'es' ? jSer : TGT === 'ro' ? jRo : TGT === 'it' ? jIt : TGT === 'fr' ? jFr : jAux)(() => nyTopic(id)); };
  app.querySelectorAll('[data-say]').forEach(b=>b.onclick=()=>say(ex[+b.dataset.say].de));
  $('nyGo').onclick = async ()=>{
    const pr = tp.pr.map((r,i)=>Object.assign(nySplit(r), { en:(tp.prEn||[])[i] || nySplit(r).hu }, tp.prT && tp.prT[L] ? { [L]:tp.prT[L][i] } : {}));
    if(nyTr()){ $('nyGo').disabled = true; await txBatch(pr.map(s=>s.hu)); pr.forEach(s=>{ s[L] = txs(s.hu); }); }
    nyRun(pr.map(s=>({ de:s.de, hu:s[L], forms:s.forms, extra:s.extra })), nyT(tp.t, L), ()=>nyTopic(id));
  };
}
function nyOwnPractice(){
  const seen = new Set(), list = [];
  (S.nyErr||[]).slice().reverse().forEach(e=>{ if(!seen.has(e.de) && list.length < 5){ seen.add(e.de); list.push(e); } });
  nyRun(list, T('Saját hibáim'), homeN);
}
// gyakorlás: az ask() kirakós, tiszta módban
function nyRun(items, head, back){
  let i = 0, ok = 0; const again = new Set(); let queue = items.slice();
  const next = ()=>{
    if(!queue.length){
      app.innerHTML = `<div class="big"><span class="mslot" data-size="90" data-mood="${ok===items.length?'happy':'wave'}"></span></div>
        <h2 class="center">${ok} / ${items.length} ${T('elsőre jó')}</h2>
        <div class="row"><button class="pri" id="nyB">${T('Vissza')}</button></div>`;
      $('nyB').onclick = back; return;
    }
    const s = queue[0];
    const l = { id:'NY'+lc(s.de).replace(/\W/g,'').slice(0,24), verb:head, icon:'📐', forms:(s.forms||[]).map(lc), extra:s.extra||[], gloss:null, s:[[s.hu, s.de]] };
    ask({ l, idx:0, ty:'sent', head:esc(head), progTxt:`${Math.min(i,items.length)} / ${items.length}`, prog:Math.min(i,items.length)/items.length, onQuit: back, clean:true, maxExtra:(s.extra||[]).length ? 2 : 1,
      onDone: res=>{ queue.shift(); if(!again.has(s.de)){ i++; if(res.ok) ok++; }
        if(!res.ok && !again.has(s.de)){ again.add(s.de); queue.push(s); } next(); } });
  };
  next();
}
