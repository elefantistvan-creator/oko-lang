// Okoling – lengyel anyanyelv a kezdő részhez: minden tanulható nyelv (német, angol, spanyol, olasz, francia) kezdő csomagja lengyelül is.
// A kezdo.js UTÁN töltődik be: a meglévő csomagokhoz adja hozzá a „pl” mezőket (szójelentés, magyarázat, mondatfordítás, névmások).
// A forrás a csomag angol szövege (az angol tanulónál a magyar), ehhez tartozik itt a lengyel fordítás.
'use strict';
(() => {
  // ---------- német csomag (KZ_DE a kezdo.js-ben) ----------
  KZ_FROM.pl = ['aus Polen', 'from Poland'];
  KZ_PRON_DE.pl = { Ich:'ja', Du:'ty' };
  const WM = { Ich:'ja', Du:'ty', bin:'jestem', bist:'jesteś', 'müde':'zmęczony', hier:'tutaj', 'heiße':'nazywam się', 'heißt':'nazywasz się', komme:'przychodzę, przyjeżdżam', kommst:'przychodzisz',
    'aus Ungarn':'z Węgier', 'aus Rumänien':'z Rumunii', 'aus England':'z Anglii', 'aus der Ukraine':'z Ukrainy', 'aus Syrien':'z Syrii', 'aus Polen':'z Polski',
    heute:'dziś', morgen:'jutro', habe:'mam', hast:'masz', Hunger:'głód', Zeit:'czas', Pause:'przerwa' };
  KZ_WM_DE['aus Polen'] = KZ_WM_DE['aus Polen'] || { hu:'Lengyelországból', ro:'din Polonia', en:'from Poland', uk:'з Польщі', ar:'من بولندا' };
  Object.entries(WM).forEach(([k, v]) => { if(!KZ_WM_DE[k]) KZ_WM_DE[k] = {}; KZ_WM_DE[k].pl = v; });
  const W = {
    sein:{ m:'jestem', when:'Tym się przedstawiasz i mówisz, jaki jesteś. Uwaga: po polsku zaimek „ja” zwykle pomijamy („jestem zmęczony”), po niemiecku nigdy: Ich bin müde.',
      s:['Jestem {N}.','Jestem zmęczony.','Jesteś zmęczony.','Jestem tutaj.','Jesteś tutaj.'] },
    'heißen':{ m:'nazywam się …', when:'Tak mówisz, jak się nazywasz.', s:['Nazywam się {N}.','Nazywasz się Anna.','Nazywasz się Max.','Nazywam się {N}.','Nazywasz się Tom.'] },
    kommen:{ m:'przychodzę / przyjeżdżam', when:'Tak mówisz, skąd jesteś albo kiedy przychodzisz.', s:['Jestem {HOMEN}.','Przyjdę dziś.','Przyjdziesz dziś.','Przyjdę jutro.','Przyjdziesz jutro.'] },
    haben:{ m:'mam', when:'Po niemiecku głód i czas się „ma”: Ich habe Hunger = jestem głodny (dosłownie „mam głód”).', s:['Jestem głodny.','Jesteś głodny.','Mam czas.','Masz czas.','Mam przerwę.'] }
  };
  KZ_DE.forEach(w => { const x = W[w.id]; if(!x) return; w.m.pl = x.m; w.when.pl = x.when; w.s.forEach((s, i) => { if(x.s[i]) s[3].pl = x.s[i]; }); });
  if(KZ_SETS.de && !KZ_SETS.de.langs.includes('pl')) KZ_SETS.de.langs.push('pl');

  // ---------- angol, spanyol, olasz, francia csomag ----------
  const PL = {
    'I':'ja', 'you':'ty', 'am':'jestem', 'are':'jesteś', 'here':'tutaj', 'my name is':'nazywam się', 'your name is':'nazywasz się', 'from Hungary':'z Węgier', 'from Romania':'z Rumunii',
    'have':'mam', 'hunger':'głód', 'time':'czas', 'I am {N}.':'Jestem {N}.', 'my name is …':'nazywam się …', 'My name is {N}.':'Nazywam się {N}.', 'Your name is Anna.':'Nazywasz się Anna.',
    'I have':'mam', 'I am hungry.':'Jestem głodny.', 'I have time.':'Mam czas.', 'live':'mieszkam', 'from Austria':'z Austrii', 'in Madrid':'w Madrycie', 'in Vienna':'w Wiedniu', 'in Seville':'w Sewilli',
    'a car':'samochód', 'a dog':'pies', 'twenty years':'dwadzieścia lat', 'I am (who, where from)':'jestem (kim, skąd)',
    'This is how you say who you are and where you\'re from. Spanish usually drops “yo”: Soy Ion.':'Tak mówisz, kim jesteś i skąd pochodzisz. Hiszpański zwykle pomija „yo”, tak jak polski „ja”: Soy Ion.',
    'I am from Hungary.':'Jestem z Węgier.', 'You are from Austria.':'Jesteś z Austrii.', 'I am from Romania.':'Jestem z Rumunii.', 'You are {N}.':'Jesteś {N}.',
    'This is how you say your name. Literally: “I call myself”.':'Tak mówisz, jak się nazywasz. Dosłownie: „nazywam siebie”.',
    'Your name is Ana.':'Nazywasz się Ana.', 'Your name is Pablo.':'Nazywasz się Pablo.', 'Your name is Lucía.':'Nazywasz się Lucía.', 'I live':'mieszkam',
    'This is how you say where you live.':'Tak mówisz, gdzie mieszkasz.', 'I live here.':'Mieszkam tutaj.', 'You live here.':'Mieszkasz tutaj.', 'I live in Madrid.':'Mieszkam w Madrycie.',
    'You live in Vienna.':'Mieszkasz w Wiedniu.', 'I live in Seville.':'Mieszkam w Sewilli.',
    'In Spanish you “have” hunger and age: tengo hambre = I\'m hungry, tengo veinte años = I\'m twenty.':'Po hiszpańsku głód i wiek się „ma”: tengo hambre = jestem głodny, tengo veinte años = mam dwadzieścia lat (tak jak po polsku „mam lat”).',
    'You have a car.':'Masz samochód.', 'You have a dog.':'Masz psa.', 'I am twenty years old.':'Mam dwadzieścia lat.',
    'from Budapest':'z Budapesztu', 'from Vienna':'z Wiednia', 'from Bucharest':'z Bukaresztu', 'in Rome':'w Rzymie', 'in Milan':'w Mediolanie',
    'This is how you say who you are and where you are from. Italian usually drops “io”: Sono Ion. Where from? Sono di Roma = I am from Rome.':'Tak mówisz, kim jesteś i skąd. Włoski zwykle pomija „io”, tak jak polski „ja”: Sono Ion. Skąd? Sono di Roma = jestem z Rzymu.',
    'I am from Budapest.':'Jestem z Budapesztu.', 'You are from Vienna.':'Jesteś z Wiednia.', 'I am from Bucharest.':'Jestem z Bukaresztu.', 'Your name is Marco.':'Nazywasz się Marco.', 'Your name is Giulia.':'Nazywasz się Giulia.',
    'This is how you say where you live. Before a city: “a” – abito a Roma = I live in Rome.':'Tak mówisz, gdzie mieszkasz. Przed miastem: „a” – abito a Roma = mieszkam w Rzymie.',
    'I live in Rome.':'Mieszkam w Rzymie.', 'I live in Milan.':'Mieszkam w Mediolanie.',
    'In Italian you “have” hunger and age: ho fame = I am hungry, ho vent\'anni = I am twenty. The “h” is silent: ho = [o].':'Po włosku głód i wiek się „ma”: ho fame = jestem głodny, ho vent\'anni = mam dwadzieścia lat. „H” się nie wymawia: ho = [o].',
    'in Paris':'w Paryżu', 'in Lyon':'w Lyonie',
    'This is how you say who you are and where you are from. In French “je” is NEVER dropped: Je suis Ion. Where from? Je suis de Lyon = I am from Lyon.':'Tak mówisz, kim jesteś i skąd. Po francusku „je” NIGDY nie znika – inaczej niż po polsku: Je suis Ion. Skąd? Je suis de Lyon = jestem z Lyonu.',
    'This is how you say your name. Literally: “I call myself”. Before a vowel me becomes m\': je m\'appelle.':'Tak mówisz, jak się nazywasz. Dosłownie: „nazywam siebie”. Przed samogłoską me zmienia się w m\': je m\'appelle.',
    'Your name is Léa.':'Nazywasz się Léa.', 'Your name is Hugo.':'Nazywasz się Hugo.', 'Your name is Chloé.':'Nazywasz się Chloé.',
    'This is how you say where you live. Before a vowel je becomes j\': j\'habite. Before a city: “à” – j\'habite à Paris.':'Tak mówisz, gdzie mieszkasz. Przed samogłoską je zmienia się w j\': j\'habite. Przed miastem: „à” – j\'habite à Paris.',
    'I live in Paris.':'Mieszkam w Paryżu.', 'I live in Lyon.':'Mieszkam w Lyonie.',
    'In French you “have” hunger and age: j\'ai faim = I am hungry, j\'ai vingt ans = I am twenty.':'Po francusku głód i wiek się „ma”: j\'ai faim = jestem głodny, j\'ai vingt ans = mam dwadzieścia lat.',
    // angol tanulónak a forrás a magyar szöveg
    'én':'ja', 'te':'ty', 'vagyok':'jestem', 'vagy':'jesteś', 'fáradt':'zmęczony', 'itt':'tutaj', 'a nevem':'nazywam się', 'a neved':'nazywasz się', 'van / -':'jest / –', 'lakom / laksz':'mieszkam / mieszkasz',
    'Londonban':'w Londynie', 'Bécsben':'w Wiedniu', 'Berlinben':'w Berlinie', 'van nekem / neked':'mam / masz', 'idő':'czas', 'egy autó':'samochód', 'egy kutya':'pies', 'egy szünet':'przerwa',
    'Ezzel mutatkozol be, és ezzel mondod, milyen vagy.':'Tym się przedstawiasz i mówisz, jaki jesteś.', '{N} vagyok.':'Jestem {N}.', 'Fáradt vagyok.':'Jestem zmęczony.', 'Fáradt vagy.':'Jesteś zmęczony.',
    'Itt vagyok.':'Jestem tutaj.', 'Itt vagy.':'Jesteś tutaj.', 'a nevem …':'nazywam się …', 'Így mondod meg a neved.':'Tak mówisz, jak się nazywasz.', 'A nevem {N}.':'Nazywam się {N}.',
    'A neved Anna.':'Nazywasz się Anna.', 'A neved Max.':'Nazywasz się Max.', 'A neved Tom.':'Nazywasz się Tom.', 'lakom, élek':'mieszkam, żyję', 'Így mondod, hol laksz.':'Tak mówisz, gdzie mieszkasz.',
    'Itt lakom.':'Mieszkam tutaj.', 'Itt laksz.':'Mieszkasz tutaj.', 'Londonban lakom.':'Mieszkam w Londynie.', 'Bécsben laksz.':'Mieszkasz w Wiedniu.', 'Berlinben lakom.':'Mieszkam w Berlinie.',
    'van nekem':'mam', 'Az angolban az „I have” = „van nekem”: I have time = van időm.':'Po angielsku „I have” = „mam”: I have time = mam czas.', 'Van időm.':'Mam czas.', 'Van időd.':'Masz czas.',
    'Van egy autóm.':'Mam samochód.', 'Van egy kutyád.':'Masz psa.', 'Szünetem van.':'Mam przerwę.'
  };
  const PRON = { en:{ I:'ja', You:'ty', 'My name':'nazywam się', 'Your name':'nazywasz się' }, es:{ Yo:'ja', 'Tú':'ty' }, it:{ Io:'ja', Tu:'ty' }, fr:{ Je:'ja', "J'":'ja', Tu:'ty' } };
  const add = o => { if(!o || typeof o !== 'object' || o.pl) return; const k = o.en || o.hu; if(PL[k]) o.pl = PL[k]; };
  ['en','es','it','fr'].forEach(t => {
    const S = KZ_SETS[t]; if(!S) return;
    S.pron.pl = PRON[t];
    Object.values(S.wm).forEach(add);
    S.words.forEach(w => { add(w.m); add(w.when); w.s.forEach(s => add(s[3])); });
    if(!S.langs.includes('pl')) S.langs.push('pl');
  });
})();
