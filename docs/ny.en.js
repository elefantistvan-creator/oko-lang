// Okoling – Nyelvtan, tanult nyelv: angol. Ugyanaz a felépítés, mint a németnél (nyelvtan.js):
// cím, rövid magyarázat, képlet-csipek, 3 példa, 5 gyakorló mondat.
// Mondat: 'angol|magyar|román|igei részek|csalik'. A többi anyanyelvre a magyar szöveget az AI fordítja le egyszer (tx.js), utána tárolva marad.
'use strict';
window.NY_T = window.NY_T || {};
NY_T.en = [
 { id:'rend', lv:'0–1',
   t:{ hu:'Szórend: ki – mit csinál – mit', ro:'Ordinea cuvintelor: cine – ce face – ce' },
   x:{ hu:'Az angol mondat sorrendje szinte mindig ugyanaz: először aki csinálja, utána az ige, aztán a többi. A magyarral ellentétben itt nem lehet keverni: „I drink coffee”, sosem „Coffee drink I”.', ro:'Ordinea în propoziția engleză e aproape mereu aceeași: întâi cine face, apoi verbul, apoi restul. Nu se poate amesteca: „I drink coffee”, niciodată „Coffee drink I”.' },
   f:['@Ki?/Mi?','*ige','@többi'],
   ex:['I drink coffee.|Kávét iszom.|Beau cafea.','My sister works in a shop.|A húgom egy boltban dolgozik.|Sora mea lucrează într-un magazin.','We eat dinner at seven.|Hétkor vacsorázunk.|Luăm cina la șapte.'],
   pr:['I like tea.|Szeretem a teát.|Îmi place ceaiul.|like|likes','Tom reads the newspaper.|Tom újságot olvas.|Tom citește ziarul.|reads|read','We watch TV in the evening.|Este tévét nézünk.|Ne uităm la televizor seara.|watch|watches','My friends play football.|A barátaim fociznak.|Prietenii mei joacă fotbal.|play|plays','I open the window.|Kinyitom az ablakot.|Deschid fereastra.|open|opens'] },
 { id:'be', lv:'0–1',
   t:{ hu:'am / is / are (lenni)', ro:'am / is / are (a fi)' },
   x:{ hu:'A „lenni” igét az angol mindig kiteszi, a magyar sokszor elhagyja: „Fáradt vagyok” = I am tired, de „Ő fáradt” = He is tired (ott is kell!). I → am, he/she/it → is, you/we/they → are.', ro:'Verbul „a fi” are trei forme la prezent: I → am, he/she/it → is, you/we/they → are. În engleză nu se poate omite: „He is tired”.' },
   f:['I *am','he/she/it *is','you/we/they *are'],
   ex:['I am tired.|Fáradt vagyok.|Sunt obosit.','She is a nurse.|Ő ápolónő.|Ea este asistentă.','We are at home.|Otthon vagyunk.|Suntem acasă.'],
   pr:['He is my brother.|Ő a bátyám.|El este fratele meu.|is|am,are','They are hungry.|Ők éhesek.|Ei sunt flămânzi.|are|is','I am ready.|Kész vagyok.|Sunt gata.|am|is,are','The room is clean.|A szoba tiszta.|Camera este curată.|is|are','You are late.|Késel.|Ai întârziat.|are|is'] },
 { id:'ige', lv:'1–2',
   t:{ hu:'Jelen idő: he/she/it után -s', ro:'Prezentul simplu: după he/she/it -s' },
   x:{ hu:'Az angol ige alig változik. Egyetlen szabály: ha ő csinálja (he, she, it, vagy egy név), az ige végére -s kerül: I work, de she works. A have rendhagyó: he has.', ro:'Verbul englezesc se schimbă foarte puțin. O singură regulă: la persoana a III-a (he, she, it sau un nume) verbul primește -s: I work, dar she works. Have e neregulat: he has.' },
   f:['I work','you work','he/she *works','we/they work'],
   ex:['I live in Vienna.|Bécsben lakom.|Locuiesc la Viena.','She lives in Graz.|Ő Grazban lakik.|Ea locuiește la Graz.','My father has a car.|Apámnak van egy autója.|Tatăl meu are o mașină.'],
   pr:['He works at night.|Ő éjszaka dolgozik.|El lucrează noaptea.|works|work','Anna speaks German.|Anna beszél németül.|Anna vorbește germana.|speaks|speak','My son goes to school.|A fiam iskolába jár.|Fiul meu merge la școală.|goes|go','The shop opens at eight.|A bolt nyolckor nyit.|Magazinul se deschide la opt.|opens|open','She has two children.|Neki két gyereke van.|Ea are doi copii.|has|have'] },
 { id:'kerdes', lv:'1–3',
   t:{ hu:'Kérdezés: do / does', ro:'Întrebarea: do / does' },
   x:{ hu:'Kérdésnél a mondat elejére segédige kell: Do you…? Does she…? A does után az ige már -s nélkül jön: Does she work? Ha van am/is/are vagy can, azt kell előre tenni: Are you tired? Can you help?', ro:'La întrebare se pune un verb auxiliar la început: Do you…? Does she…? După does verbul vine fără -s: Does she work? Dacă există am/is/are sau can, acela trece în față: Are you tired? Can you help?' },
   f:['@Kérdőszó','*do/does','@Ki?','@ige','@többi'],
   ex:['Do you like coffee?|Szereted a kávét?|Îți place cafeaua?','Where does she live?|Hol lakik ő?|Unde locuiește ea?','Are you ready?|Kész vagy?|Ești gata?'],
   pr:['Do you work today?|Dolgozol ma?|Lucrezi azi?|Do|Does','Does he speak English?|Beszél ő angolul?|Vorbește el engleza?|Does,speak|Do,speaks','What do you want?|Mit szeretnél?|Ce vrei?|do,want|does','Is the shop open?|Nyitva van a bolt?|E deschis magazinul?|Is|Are','When does the bus come?|Mikor jön a busz?|Când vine autobuzul?|does,come|do,comes'] },
 { id:'tagad', lv:'1–3',
   t:{ hu:'Tagadás: don\'t / doesn\'t / not', ro:'Negația: don\'t / doesn\'t / not' },
   x:{ hu:'A tagadáshoz az ige elé don\'t kerül (ő esetén doesn\'t, és akkor az ige -s nélkül marad). Az am/is/are és a can után egyszerűen not jön: I am not, she can\'t.', ro:'Pentru negație înaintea verbului se pune don\'t (la persoana a III-a doesn\'t, iar verbul rămâne fără -s). După am/is/are și can se pune simplu not: I am not, she can\'t.' },
   f:['I','*don\'t','work','·','she','*doesn\'t','work','·','I am','*not'],
   ex:['I don\'t eat meat.|Nem eszem húst.|Nu mănânc carne.','He doesn\'t drive.|Ő nem vezet.|El nu conduce.','We are not at home.|Nem vagyunk otthon.|Nu suntem acasă.'],
   pr:['I don\'t understand.|Nem értem.|Nu înțeleg.|don\'t|doesn\'t','She doesn\'t smoke.|Ő nem dohányzik.|Ea nu fumează.|doesn\'t,smoke|don\'t,smokes','They don\'t have time.|Nekik nincs idejük.|Ei nu au timp.|don\'t,have|doesn\'t,has','It is not expensive.|Ez nem drága.|Nu este scump.|is|don\'t','He can\'t swim.|Ő nem tud úszni.|El nu știe să înoate.|can\'t|doesn\'t'] },
 { id:'cont', lv:'2–3',
   t:{ hu:'Éppen most: am/is/are + -ing', ro:'Chiar acum: am/is/are + -ing' },
   x:{ hu:'Ha valami éppen most zajlik, az angol ezt külön alakkal mondja: am/is/are + az ige -ing-es alakja. I work = (általában) dolgozom; I am working = most éppen dolgozom.', ro:'Dacă ceva se întâmplă chiar acum, engleza folosește o formă aparte: am/is/are + forma în -ing. I work = lucrez (în general); I am working = lucrez chiar acum.' },
   f:['I *am working','she *is working','they *are working'],
   ex:['I am cooking now.|Most éppen főzök.|Acum gătesc.','She is talking on the phone.|Ő éppen telefonál.|Ea vorbește la telefon.','It is raining.|Esik az eső.|Plouă.'],
   pr:['He is sleeping.|Ő éppen alszik.|El doarme.|is,sleeping|sleeps','We are waiting for the bus.|Várjuk a buszt.|Așteptăm autobuzul.|are,waiting|wait','I am reading a book.|Éppen egy könyvet olvasok.|Citesc o carte.|am,reading|read','The children are playing outside.|A gyerekek kint játszanak.|Copiii se joacă afară.|are,playing|play','She is wearing a red coat.|Piros kabát van rajta.|Ea poartă o haină roșie.|is,wearing|wears'] },
 { id:'nevelo', lv:'2–3',
   t:{ hu:'a / an / the', ro:'a / an / the' },
   x:{ hu:'A „a” (magánhangzó előtt „an”) = egy, valami, amiről most hallunk először: a car, an apple. A „the” = a/az, amiről már tudjuk, melyik: the car (az az autó). Ha rontod, attól még megértenek.', ro:'„A” (înaintea unei vocale „an”) = un/o, ceva despre care auzim prima dată: a car, an apple. „The” = articolul hotărât, când știm despre care e vorba: the car. Dacă greșești, tot te înțeleg.' },
   f:['*a car','*an apple','*the car'],
   ex:['I have a dog.|Van egy kutyám.|Am un câine.','The dog is old.|A kutya öreg.|Câinele este bătrân.','She eats an apple.|Ő eszik egy almát.|Ea mănâncă un măr.'],
   pr:['I need a pen.|Kell egy toll.|Am nevoie de un pix.|need|an','This is an egg.|Ez egy tojás.|Acesta este un ou.|is|a','The door is open.|Az ajtó nyitva van.|Ușa este deschisă.|is|A','He buys a newspaper.|Ő vesz egy újságot.|El cumpără un ziar.|buys|an','Where is the key?|Hol van a kulcs?|Unde este cheia?|is|a'] },
 { id:'tobbes', lv:'2–3',
   t:{ hu:'Többes szám', ro:'Pluralul' },
   x:{ hu:'A többes szám legtöbbször -s: one car, two cars. Néhány gyakori szó rendhagyó: man → men, woman → women, child → children, person → people, foot → feet. Számnév után is kell az -s: three apples (a magyarban: három alma).', ro:'Pluralul se formează de obicei cu -s: one car, two cars. Câteva cuvinte frecvente sunt neregulate: man → men, woman → women, child → children, person → people, foot → feet.' },
   f:['car','→','*cars','·','child','→','*children'],
   ex:['I have two brothers.|Két fiútestvérem van.|Am doi frați.','The children are at school.|A gyerekek iskolában vannak.|Copiii sunt la școală.','Many people work here.|Sok ember dolgozik itt.|Mulți oameni lucrează aici.'],
   pr:['We need three chairs.|Három szék kell.|Avem nevoie de trei scaune.|need|chair','The men are tired.|A férfiak fáradtak.|Bărbații sunt obosiți.|are|man,is','She has two cats.|Neki két macskája van.|Ea are două pisici.|has|cat','The women work together.|A nők együtt dolgoznak.|Femeile lucrează împreună.|work|woman,works','My feet hurt.|Fáj a lábam.|Mă dor picioarele.|hurt|foot,hurts'] },
 { id:'there', lv:'2–3',
   t:{ hu:'Van valahol: there is / there are', ro:'Există: there is / there are' },
   x:{ hu:'Ha azt mondod, hogy valahol van valami, az angol a „there is” (egy dolog) vagy „there are” (több) szerkezetet használja: There is a shop here = Itt van egy bolt. Kérdés: Is there…? Tagadás: There isn\'t…', ro:'Când spui că undeva există ceva, engleza folosește „there is” (un lucru) sau „there are” (mai multe): There is a shop here = Aici este un magazin. Întrebare: Is there…? Negație: There isn\'t…' },
   f:['*There is','a shop','·','*There are','two shops'],
   ex:['There is a bank near here.|Van itt a közelben egy bank.|Este o bancă aici aproape.','There are five rooms.|Öt szoba van.|Sunt cinci camere.','Is there a toilet?|Van mosdó?|Există o toaletă?'],
   pr:['There is a problem.|Van egy probléma.|Este o problemă.|is|are','There are many cars.|Sok autó van.|Sunt multe mașini.|are|is','Is there a bus today?|Van ma busz?|Există autobuz azi?|Is|Are','There isn\'t any milk.|Nincs tej.|Nu este lapte.|isn\'t|aren\'t','There are two beds in the room.|A szobában két ágy van.|În cameră sunt două paturi.|are|is'] },
 { id:'mult', lv:'3–4',
   t:{ hu:'Múlt idő: -ed', ro:'Trecutul: -ed' },
   x:{ hu:'A múlt idő a legtöbb igénél -ed végződés, és minden személyben ugyanaz: I worked, she worked. Kérdés és tagadás did-del, utána az ige alapalakja: Did you work? I didn\'t work.', ro:'Trecutul se formează la majoritatea verbelor cu -ed și e la fel la toate persoanele: I worked, she worked. Întrebarea și negația se fac cu did, urmat de forma de bază: Did you work? I didn\'t work.' },
   f:['work','→','*worked','·','*did','you work?','·','I','*didn\'t','work'],
   ex:['I worked yesterday.|Tegnap dolgoztam.|Am lucrat ieri.','She cleaned the kitchen.|Ő kitakarította a konyhát.|Ea a curățat bucătăria.','Did you call him?|Felhívtad őt?|L-ai sunat?'],
   pr:['We played cards.|Kártyáztunk.|Am jucat cărți.|played|play','He opened the door.|Ő kinyitotta az ajtót.|El a deschis ușa.|opened|opens','I didn\'t watch TV.|Nem néztem tévét.|Nu m-am uitat la televizor.|didn\'t,watch|watched','Did she wait?|Várt ő?|A așteptat ea?|Did,wait|waited','They stayed at home.|Otthon maradtak.|Au rămas acasă.|stayed|stay'] },
 { id:'rendh', lv:'3–4',
   t:{ hu:'Rendhagyó múlt idők', ro:'Trecutul neregulat' },
   x:{ hu:'A leggyakoribb igék múlt ideje rendhagyó, ezeket egyben kell megjegyezni: go → went, have → had, be → was/were, do → did, see → saw, come → came, buy → bought, eat → ate. A did után viszont mindig az alapalak jön: Did you go?', ro:'Trecutul celor mai frecvente verbe e neregulat și trebuie învățat ca atare: go → went, have → had, be → was/were, do → did, see → saw, come → came, buy → bought, eat → ate. După did vine mereu forma de bază: Did you go?' },
   f:['go','→','*went','·','be','→','*was/were','·','buy','→','*bought'],
   ex:['I went to the doctor.|Elmentem az orvoshoz.|Am fost la doctor.','We were tired.|Fáradtak voltunk.|Am fost obosiți.','She bought a new phone.|Ő vett egy új telefont.|Ea a cumpărat un telefon nou.'],
   pr:['He came late.|Ő későn jött.|El a venit târziu.|came|comed','I saw a film.|Láttam egy filmet.|Am văzut un film.|saw|seed','We had a good time.|Jól éreztük magunkat.|Ne-am simțit bine.|had|haved','She was at work.|Ő a munkahelyén volt.|Ea a fost la muncă.|was|were','Did you eat?|Ettél?|Ai mâncat?|Did,eat|ate'] },
 { id:'jovo', lv:'3–4',
   t:{ hu:'Jövő: will és going to', ro:'Viitorul: will și going to' },
   x:{ hu:'A „will” + alapalak: döntés most, ígéret vagy jóslás (I will help you). A „going to” + alapalak: amit már elterveztél (I am going to visit my mother). A magyarban sokszor jelen időt mondunk: holnap megyek = I am going tomorrow.', ro:'„Will” + forma de bază: decizie pe loc, promisiune sau predicție (I will help you). „Going to” + forma de bază: ceva deja plănuit (I am going to visit my mother).' },
   f:['I','*will','help','·','I am','*going to','visit'],
   ex:['I will call you later.|Később felhívlak.|Te sun mai târziu.','We are going to move next year.|Jövőre költözünk.|Ne vom muta anul viitor.','It will rain tomorrow.|Holnap esni fog.|Mâine va ploua.'],
   pr:['I will help you.|Segítek neked.|Te voi ajuta.|will,help|helps','She is going to buy a car.|Ő autót fog venni.|Ea urmează să cumpere o mașină.|is,going,to,buy|buys','They will be late.|Késni fognak.|Vor întârzia.|will,be|are','We are going to cook pasta.|Tésztát fogunk főzni.|Vom găti paste.|are,going,to,cook|cooks','Will you come?|Eljössz?|Vii?|Will,come|comes'] },
 { id:'modal', lv:'3–5',
   t:{ hu:'can, must, have to, should', ro:'can, must, have to, should' },
   x:{ hu:'Ezek után mindig az ige alapalakja jön, „to” nélkül (kivéve have to): I can swim, you should rest. can = tud, -hat/-het · must / have to = kell · should = kellene (tanács). Az -s itt elmarad: she can (nem cans).', ro:'După acestea vine mereu forma de bază, fără „to” (excepție have to): I can swim, you should rest. can = a putea · must / have to = a trebui · should = ar trebui (sfat). Fără -s: she can.' },
   f:['I','*can','swim','·','you','*should','rest','·','I','*have to','go'],
   ex:['I can speak a little English.|Tudok egy kicsit angolul.|Știu puțină engleză.','You should see a doctor.|Orvoshoz kellene menned.|Ar trebui să mergi la doctor.','I have to work on Sunday.|Vasárnap dolgoznom kell.|Trebuie să lucrez duminică.'],
   pr:['She can drive.|Ő tud vezetni.|Ea știe să conducă.|can,drive|cans,drives','You must wear a helmet.|Sisakot kell viselned.|Trebuie să porți cască.|must,wear|wears','We have to leave now.|Most indulnunk kell.|Trebuie să plecăm acum.|have,to,leave|has','He should sleep more.|Többet kellene aludnia.|Ar trebui să doarmă mai mult.|should,sleep|sleeps','Can I sit here?|Leülhetek ide?|Pot să stau aici?|Can,sit|sits'] },
 { id:'prep', lv:'3–5',
   t:{ hu:'in / on / at (hol? mikor?)', ro:'in / on / at (unde? când?)' },
   x:{ hu:'Idő: at + óra (at seven), on + nap (on Monday), in + hónap, év, napszak (in May, in the morning). Hely: in = benne (in the room), on = rajta (on the table), at = egy ponton (at the station, at work).', ro:'Timp: at + oră (at seven), on + zi (on Monday), in + lună, an, parte a zilei (in May, in the morning). Loc: in = înăuntru (in the room), on = pe (on the table), at = într-un punct (at the station, at work).' },
   f:['*at','seven','·','*on','Monday','·','*in','May'],
   ex:['The meeting is at nine.|A megbeszélés kilenckor van.|Ședința este la nouă.','I work on Saturday.|Szombaton dolgozom.|Lucrez sâmbăta.','The keys are on the table.|A kulcsok az asztalon vannak.|Cheile sunt pe masă.'],
   pr:['I get up at six.|Hatkor kelek.|Mă trezesc la șase.|get|on,in','My birthday is in June.|A születésnapom júniusban van.|Ziua mea este în iunie.|is|at,on','She is at work.|Ő a munkahelyén van.|Ea este la muncă.|is|in,on','The milk is in the fridge.|A tej a hűtőben van.|Laptele este în frigider.|is|at,on','We meet on Friday.|Pénteken találkozunk.|Ne întâlnim vineri.|meet|at,in'] },
 { id:'perfect', lv:'4–6',
   t:{ hu:'have + 3. alak (present perfect)', ro:'have + participiu (present perfect)' },
   x:{ hu:'Ha a múltbeli dolog most is számít, vagy nem mondod meg, mikor történt: have/has + az ige 3. alakja (-ed vagy rendhagyó). I have lost my key = Elvesztettem a kulcsom (és most sincs meg). Pontos múltbeli időponttal (yesterday) a sima múlt idő jár.', ro:'Când lucrul din trecut contează acum sau nu spui când s-a întâmplat: have/has + participiul (-ed sau neregulat). I have lost my key = Mi-am pierdut cheia (și nici acum nu o am). Cu un moment exact din trecut (yesterday) se folosește trecutul simplu.' },
   f:['I *have worked','she *has seen','·','*Have','you eaten?'],
   ex:['I have finished.|Végeztem.|Am terminat.','She has never been to London.|Ő még sosem járt Londonban.|Ea nu a fost niciodată la Londra.','Have you seen my phone?|Láttad a telefonomat?|Mi-ai văzut telefonul?'],
   pr:['We have eaten.|Már ettünk.|Am mâncat deja.|have,eaten|ate','He has lost his wallet.|Elvesztette a pénztárcáját.|Și-a pierdut portofelul.|has,lost|have','I have never seen snow.|Még sosem láttam havat.|Nu am văzut niciodată zăpadă.|have,seen|saw','Have you finished?|Végeztél?|Ai terminat?|Have,finished|Has','She has worked here for two years.|Ő két éve dolgozik itt.|Ea lucrează aici de doi ani.|has,worked|have'] },
 { id:'hasonlit', lv:'4–5',
   t:{ hu:'Hasonlítás: -er / more / than', ro:'Comparația: -er / more / than' },
   x:{ hu:'Rövid melléknév: -er és -est (cheap → cheaper → the cheapest). Hosszú melléknév elé more és the most (more expensive). A „mint” = than. Rendhagyó: good → better → the best, bad → worse → the worst.', ro:'Adjectiv scurt: -er și -est (cheap → cheaper → the cheapest). Adjectiv lung: more și the most (more expensive). „Decât” = than. Neregulat: good → better → the best, bad → worse → the worst.' },
   f:['cheap','→','*cheaper','*than','·','*more','expensive'],
   ex:['This shop is cheaper.|Ez a bolt olcsóbb.|Acest magazin e mai ieftin.','My brother is taller than me.|A bátyám magasabb nálam.|Fratele meu e mai înalt decât mine.','This is the best pizza.|Ez a legjobb pizza.|Aceasta este cea mai bună pizza.'],
   pr:['The train is faster than the bus.|A vonat gyorsabb a busznál.|Trenul e mai rapid decât autobuzul.|is|more','London is bigger than Vienna.|London nagyobb Bécsnél.|Londra e mai mare decât Viena.|is|more,then','This car is more expensive.|Ez az autó drágább.|Această mașină e mai scumpă.|is|expensiver','Today is better than yesterday.|Ma jobb, mint tegnap.|Azi e mai bine decât ieri.|is|gooder','He is the oldest.|Ő a legidősebb.|El e cel mai în vârstă.|is|most'] },
 { id:'ha', lv:'5–7',
   t:{ hu:'Ha …: if', ro:'Dacă …: if' },
   x:{ hu:'Valós feltétel: if + jelen idő, a másik részben will: If it rains, I will stay at home. Elképzelt helyzet: if + múlt idő, a másik részben would: If I had more money, I would travel (ha több pénzem lenne, utaznék).', ro:'Condiție reală: if + prezent, în cealaltă parte will: If it rains, I will stay at home. Situație imaginară: if + trecut, în cealaltă parte would: If I had more money, I would travel.' },
   f:['*If','it rains,','I','*will','stay','·','*If','I had…,','I','*would','travel'],
   ex:['If you are tired, go to bed.|Ha fáradt vagy, feküdj le.|Dacă ești obosit, du-te la culcare.','If it rains, we will stay inside.|Ha esik, bent maradunk.|Dacă plouă, rămânem înăuntru.','If I had time, I would help you.|Ha lenne időm, segítenék neked.|Dacă aș avea timp, te-aș ajuta.'],
   pr:['If you call me, I will come.|Ha felhívsz, jövök.|Dacă mă suni, vin.|call,will,come|would','If I win, I will buy a house.|Ha nyerek, veszek egy házat.|Dacă câștig, voi cumpăra o casă.|win,will,buy|would','If I were rich, I would travel.|Ha gazdag lennék, utaznék.|Dacă aș fi bogat, aș călători.|were,would,travel|will','If she studies, she will pass.|Ha tanul, át fog menni.|Dacă învață, va trece.|studies,will,pass|would','If we had a car, we would drive.|Ha lenne autónk, autóval mennénk.|Dacă am avea mașină, am merge cu ea.|had,would,drive|will'] },
 { id:'passziv', lv:'6–7',
   t:{ hu:'Szenvedő: is made / was built', ro:'Pasivul: is made / was built' },
   x:{ hu:'Ha nem az a fontos, ki csinálja, hanem hogy mi történik valamivel: be + az ige 3. alakja. The room is cleaned every day = A szobát minden nap kitakarítják. Múltban was/were: The house was built in 1990.', ro:'Când nu contează cine face, ci ce se întâmplă cu ceva: be + participiul. The room is cleaned every day = Camera este curățată în fiecare zi. La trecut was/were: The house was built in 1990.' },
   f:['The room','*is cleaned','·','The house','*was built'],
   ex:['English is spoken here.|Itt beszélnek angolul.|Aici se vorbește engleza.','The letter was sent yesterday.|A levelet tegnap elküldték.|Scrisoarea a fost trimisă ieri.','The shop is closed on Sunday.|A bolt vasárnap zárva van.|Magazinul este închis duminica.'],
   pr:['The car was repaired.|Az autót megjavították.|Mașina a fost reparată.|was,repaired|repair','Dinner is served at seven.|A vacsorát hétkor szolgálják fel.|Cina se servește la șapte.|is,served|serves','The windows were cleaned.|Az ablakokat megtisztították.|Ferestrele au fost curățate.|were,cleaned|was','The bridge was built in 1900.|A hidat 1900-ban építették.|Podul a fost construit în 1900.|was,built|builded','My bike was stolen.|Ellopták a biciklimet.|Mi-a fost furată bicicleta.|was,stolen|stealed'] },
 { id:'mpt', lv:'3',
   t:{ hu:'Mit, hol, mikor? (szórend)', ro:'Ce, unde, când? (ordinea cuvintelor)' },
   x:{ hu:'Az angolban kötött a sorrend: ki – ige – mit – hol – mikor: I do the dishes in the kitchen today. A mikor a mondat elejére is kerülhet, de az alany és az ige sorrendje akkor sem változik: Today I do the dishes in the kitchen. Ez más, mint a németben, ott a mikor a hol előtt áll, és előre téve az ige megelőzi az alanyt.', ro:'În engleză ordinea e fixă: cine – verb – ce – unde – când: I do the dishes in the kitchen today. Când poate veni și la început, dar ordinea subiect–verb nu se schimbă: Today I do the dishes in the kitchen. E altfel decât în germană, unde când stă înainte de unde, iar verbul trece înaintea subiectului.' },
   f:['@Ki?','*ige','@Mit?','@Hol?','@Mikor?'],
   ex:['I do the dishes in the kitchen today.|Ma én mosogatok a konyhában.|Azi spăl vasele în bucătărie.','Today I do the dishes in the kitchen.|Ma én mosogatok a konyhában.|Azi spăl vasele în bucătărie.','We drink coffee at the café in the evening.|Este kávézunk a kávézóban.|Seara bem cafea la cafenea.'],
   pr:['Today I cook dinner at home.|Ma én főzöm a vacsorát otthon.|Azi gătesc cina acasă.|I|cook','Tomorrow we meet our friends in the park.|Holnap a barátainkkal találkozunk a parkban.|Mâine ne întâlnim cu prietenii în parc.|we|meet','On Monday I work in the office.|Hétfőn az irodában dolgozom.|Luni lucrez la birou.|I|work','In the evening we watch a film at home.|Este filmet nézünk otthon.|Seara ne uităm la un film acasă.|we|watch','Now I drink tea in the kitchen.|Most teát iszom a konyhában.|Acum beau ceai în bucătărie.|I|drink'] }
];
// képlet-címkék: a német témák címkéi mellé az angolhoz kellők (nyelvtan.js: NY_LBL)
NY_T.en.lbl = { ro:{ 'Mikor?':'Când?', 'Mit?':'Ce?', 'Hol?':'Unde?', 'Ki?/Mi?':'Cine?/Ce?', 'többi':'restul', 'Kérdőszó':'Cuvânt interogativ', 'Ki?':'Cine?', 'ige':'verb' } };
// hibafelismerés a kirakósnál: melyik témához tartozik a hiba (az angol szabályok szerint)
NY_T.en.diag = function(picked, en, forms){
  const A = picked.map(t=>lc(strip(t))), C = tokens(en).map(t=>lc(strip(t)));
  const out = new Set(), q = en.trim().endsWith('?');
  const sameSet = A.length === C.length && [...A].sort().join(' ') === [...C].sort().join(' ');
  if(sameSet){ out.add(q ? 'kerdes' : C.includes('if') ? 'ha' : 'rend'); return [...out]; }
  const left = [...A], miss = [];
  C.forEach(w=>{ const i = left.indexOf(w); if(i >= 0) left.splice(i,1); else miss.push(w); });
  const IRR = ['went','had','was','were','did','saw','came','bought','ate','took','gave','made','said','got','knew','thought','told','found','left','felt','brought','began','drank','wrote','sat','stood','ran','spoke','met','paid','sold','lost'];
  const PP = ['been','gone','seen','eaten','done','taken','given','made','lost','found','written','spoken','known','stolen','built','sent','finished','worked'];
  miss.forEach(w=>{
    if(['a','an','the'].includes(w)) out.add('nevelo');
    else if(["don't","doesn't","not","isn't","aren't","can't","didn't","won't"].includes(w)) out.add(w === "didn't" ? 'mult' : 'tagad');
    else if(['do','does'].includes(w)) out.add(q ? 'kerdes' : 'tagad');
    else if(w === 'did') out.add('mult');
    else if(['am','is','are'].includes(w) && C.some(x=>/ing$/.test(x))) out.add('cont');
    else if(['am','is','are','was','were'].includes(w) && C.some(x=>PP.includes(x) || /ed$/.test(x)) && !C.includes('there')) out.add('passziv');
    else if(['is','are'].includes(w) && C.includes('there')) out.add('there');
    else if(['am','is','are'].includes(w)) out.add('be');
    else if(['will','going','would'].includes(w)) out.add(C.includes('if') ? 'ha' : 'jovo');
    else if(['can','must','should','could','have','has'].includes(w) && C.includes('to') || ['can','must','should','could'].includes(w)) out.add('modal');
    else if(['have','has'].includes(w) && C.some(x=>PP.includes(x))) out.add('perfect');
    else if(['in','on','at'].includes(w)) out.add('prep');
    else if(['than','more','most'].includes(w) || /er$/.test(w) && C.includes('than')) out.add('hasonlit');
    else if(IRR.includes(w)) out.add('rendh');
    else if(/ed$/.test(w)) out.add('mult');
    else if(/ing$/.test(w)) out.add('cont');
    else if(['men','women','children','people','feet','teeth'].includes(w) || /s$/.test(w) && !(forms||[]).includes(w)) out.add('tobbes');
    else if((forms||[]).includes(w)) out.add('ige');
  });
  return [...out];
};
// Oko súgásai az angol tipikus hibáira (hibatéma → szöveg az anyanyelveken; ami hiányzik, azt az AI fordítja)
NY_T.en.hint = {
  rend:{ hu:'Psszt… angolul a sorrend: ki – ige – többi.', ro:'Psst… în engleză ordinea e: cine – verb – restul.' },
  be:{ hu:'Psszt… az angolban a „van” (am/is/are) mindig kell.', ro:'Psst… în engleză „a fi” (am/is/are) nu lipsește niciodată.' },
  ige:{ hu:'Psszt… he/she/it után az ige végére -s kerül.', ro:'Psst… după he/she/it verbul primește -s.' },
  kerdes:{ hu:'Psszt… a kérdés elejére do vagy does kell.', ro:'Psst… la începutul întrebării vine do sau does.' },
  tagad:{ hu:'Psszt… tagadásnál az ige elé don\'t vagy doesn\'t jön.', ro:'Psst… la negație înaintea verbului vine don\'t sau doesn\'t.' },
  cont:{ hu:'Psszt… ami éppen most történik: am/is/are + -ing.', ro:'Psst… ce se întâmplă acum: am/is/are + -ing.' },
  nevelo:{ hu:'Psszt… a = egy (valami új), the = az (amit már ismerünk).', ro:'Psst… a = un (ceva nou), the = cel cunoscut.' },
  mult:{ hu:'Psszt… a múlt idő legtöbbször -ed, a did után alapalak jön.', ro:'Psst… trecutul e de obicei -ed, după did vine forma de bază.' },
  rendh:{ hu:'Psszt… ez rendhagyó ige: a múlt ideje külön alak.', ro:'Psst… e un verb neregulat: trecutul are formă proprie.' },
  modal:{ hu:'Psszt… can, must, should után az ige alapalakja jön.', ro:'Psst… după can, must, should vine forma de bază.' },
  prep:{ hu:'Psszt… at + óra, on + nap, in + hónap.', ro:'Psst… at + oră, on + zi, in + lună.' }
};
