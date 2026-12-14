// Okoling – olasz kezdő csomag (0–1. szint), ugyanarra a mintára, mint a többi nyelv: Ki? · IGE · többi.
// Az id a szólista szava (words.it.js), így a Gyakorló nem hozza újra.
// Anyanyelvek: hu, ro, de, uk, ar, en, es, fr (aki olaszul tanul, annak nem lehet olasz az anyanyelve).
// Az olasz az alanyt (io, tu) általában elhagyja – a kezdő mondatokban a szerkezet kedvéért kiírjuk, a „when” szöveg ezt el is mondja.
// Honnan? – az olasz városnévvel mondja természetesen: Sono di Roma (országgal: Vengo dall'Ungheria).
'use strict';
window.KZ_SETS = window.KZ_SETS || {};
(() => {
  const L8 = (hu, ro, de, uk, ar, en, es, fr) => ({ hu, ro, de, uk, ar, en, es, fr });
  const pron = {
    hu:{ Io:'én', Tu:'te' }, ro:{ Io:'eu', Tu:'tu' }, de:{ Io:'ich', Tu:'du' }, uk:{ Io:'я', Tu:'ти' },
    ar:{ Io:'أنا', Tu:'أنت' }, en:{ Io:'I', Tu:'you' }, es:{ Io:'yo', Tu:'tú' }, fr:{ Io:'je', Tu:'tu' }
  };
  const wm = {
    Io:L8('én','eu','ich','я','أنا','I','yo','je'), Tu:L8('te','tu','du','ти','أنت','you','tú','tu'),
    sono:L8('vagyok','sunt','bin','є (я)','أكون','am','soy','suis'), sei:L8('vagy','ești','bist','є (ти)','تكون','are','eres','es'),
    'mi chiamo':L8('a nevem','mă numesc','ich heiße','мене звати','اسمي','my name is','me llamo','je m\'appelle'), 'ti chiami':L8('a neved','te numești','du heißt','тебе звати','اسمك','your name is','te llamas','tu t\'appelles'),
    abito:L8('lakom','locuiesc','wohne','живу','أسكن','live','vivo','habite'), abiti:L8('laksz','locuiești','wohnst','живеш','تسكن','live','vives','habites'),
    ho:L8('van nekem','am','habe','маю','عندي','have','tengo','ai'), hai:L8('van neked','ai','hast','маєш','عندك','have','tienes','as'),
    'di Budapest':L8('budapesti','din Budapesta','aus Budapest','з Будапешта','من بودابست','from Budapest','de Budapest','de Budapest'),
    'di Vienna':L8('bécsi','din Viena','aus Wien','з Відня','من فيينا','from Vienna','de Viena','de Vienne'),
    'di Bucarest':L8('bukaresti','din București','aus Bukarest','з Бухареста','من بوخارست','from Bucharest','de Bucarest','de Bucarest'),
    qui:L8('itt','aici','hier','тут','هنا','here','aquí','ici'), 'a Roma':L8('Rómában','la Roma','in Rom','у Римі','في روما','in Rome','en Roma','à Rome'),
    'a Vienna':L8('Bécsben','la Viena','in Wien','у Відні','في فيينا','in Vienna','en Viena','à Vienne'), 'a Milano':L8('Milánóban','la Milano','in Mailand','у Мілані','في ميلانو','in Milan','en Milán','à Milan'),
    tempo:L8('idő','timp','Zeit','час','وقت','time','tiempo','temps'), 'una macchina':L8('egy autó','o mașină','ein Auto','машина','سيارة','a car','un coche','une voiture'),
    'un cane':L8('egy kutya','un câine','ein Hund','собака','كلب','a dog','un perro','un chien'), fame:L8('éhség','foame','Hunger','голод','جوع','hunger','hambre','faim'),
    "vent'anni":L8('húsz év','douăzeci de ani','zwanzig Jahre','двадцять років','عشرون سنة','twenty years','veinte años','vingt ans')
  };
  const words = [
    { id:'essere', show:'io sono', m:L8('vagyok (valaki, valahonnan)','sunt (cineva, de undeva)','ich bin (wer, woher)','я є (хто, звідки)','أنا (مَن، من أين)','I am (who, where from)','soy (quién, de dónde)','je suis (qui, d\'où)'),
      when:L8('Ezzel mondod meg, ki vagy és honnan jössz. Az olasz az „io”-t legtöbbször el is hagyja: Sono Ion. Honnan? Sono di Roma = római vagyok.',
        'Cu asta spui cine ești și de unde ești. Italiana omite de obicei „io”: Sono Ion. De unde? Sono di Roma = sunt din Roma.',
        'Damit sagst du, wer du bist und woher du kommst. Das „io” lässt man meist weg: Sono Ion. Woher? Sono di Roma = ich bin aus Rom.',
        'Так ти кажеш, хто ти і звідки. «Io» зазвичай пропускають: Sono Ion. Звідки? Sono di Roma = я з Риму.',
        'هكذا تقول من أنت ومن أين. عادةً تُحذف «io»: Sono Ion. من أين؟ Sono di Roma = أنا من روما.',
        'This is how you say who you are and where you are from. Italian usually drops “io”: Sono Ion. Where from? Sono di Roma = I am from Rome.',
        'Así dices quién eres y de dónde. El italiano suele omitir «io»: Sono Ion. ¿De dónde? Sono di Roma = soy de Roma.',
        'C\'est ainsi que tu dis qui tu es et d\'où tu viens. L\'italien omet souvent « io » : Sono Ion. D\'où ? Sono di Roma = je suis de Rome.'),
      forms:[['Io','sono'],['Tu','sei']],
      s:[ ['Io','sono','{N}', L8('{N} vagyok.','Sunt {N}.','Ich bin {N}.','Я {N}.','أنا {N}.','I am {N}.','Soy {N}.','Je suis {N}.')],
          ['Io','sono','di Budapest', L8('Budapesti vagyok.','Sunt din Budapesta.','Ich bin aus Budapest.','Я з Будапешта.','أنا من بودابست.','I am from Budapest.','Soy de Budapest.','Je suis de Budapest.')],
          ['Tu','sei','di Vienna', L8('Te bécsi vagy.','Tu ești din Viena.','Du bist aus Wien.','Ти з Відня.','أنت من فيينا.','You are from Vienna.','Tú eres de Viena.','Tu es de Vienne.')],
          ['Io','sono','di Bucarest', L8('Bukaresti vagyok.','Sunt din București.','Ich bin aus Bukarest.','Я з Бухареста.','أنا من بوخارست.','I am from Bucharest.','Soy de Bucarest.','Je suis de Bucarest.')],
          ['Tu','sei','{N}', L8('Te {N} vagy.','Tu ești {N}.','Du bist {N}.','Ти {N}.','أنت {N}.','You are {N}.','Tú eres {N}.','Tu es {N}.')] ] },
    { id:'chiamarsi', show:'mi chiamo', m:L8('a nevem …','mă numesc …','ich heiße …','мене звати …','اسمي …','my name is …','me llamo …','je m\'appelle …'),
      when:L8('Így mondod meg a neved. Szó szerint: „hívom magam”.','Așa îți spui numele. Literal: „mă chem”.','So sagst du deinen Namen. Wörtlich: „ich nenne mich”.','Так ти кажеш своє ім\'я. Дослівно: «я себе називаю».','هكذا تقول اسمك. حرفيًا: «أُسمّي نفسي».','This is how you say your name. Literally: “I call myself”.','Así dices tu nombre, igual que «me llamo».','C\'est ainsi que tu dis ton nom, comme « je m\'appelle ».'),
      forms:[['Io','mi chiamo'],['Tu','ti chiami']],
      s:[ ['Io','mi chiamo','{N}', L8('A nevem {N}.','Mă numesc {N}.','Ich heiße {N}.','Мене звати {N}.','اسمي {N}.','My name is {N}.','Me llamo {N}.','Je m\'appelle {N}.')],
          ['Tu','ti chiami','Anna', L8('A neved Anna.','Te numești Anna.','Du heißt Anna.','Тебе звати Анна.','اسمك آنا.','Your name is Anna.','Te llamas Anna.','Tu t\'appelles Anna.')],
          ['Tu','ti chiami','Marco', L8('A neved Marco.','Te numești Marco.','Du heißt Marco.','Тебе звати Марко.','اسمك ماركو.','Your name is Marco.','Te llamas Marco.','Tu t\'appelles Marco.')],
          ['Io','mi chiamo','{N}', L8('A nevem {N}.','Mă numesc {N}.','Ich heiße {N}.','Мене звати {N}.','اسمي {N}.','My name is {N}.','Me llamo {N}.','Je m\'appelle {N}.')],
          ['Tu','ti chiami','Giulia', L8('A neved Giulia.','Te numești Giulia.','Du heißt Giulia.','Тебе звати Джулія.','اسمك جوليا.','Your name is Giulia.','Te llamas Giulia.','Tu t\'appelles Giulia.')] ] },
    { id:'abitare', show:'abito', m:L8('lakom','locuiesc','ich wohne','я живу','أسكن','I live','vivo','j\'habite'),
      when:L8('Így mondod, hol laksz. Városnév előtt „a”: abito a Roma = Rómában lakom.','Așa spui unde locuiești. Înaintea orașului „a”: abito a Roma = locuiesc la Roma.','So sagst du, wo du wohnst. Vor einer Stadt steht „a”: abito a Roma = ich wohne in Rom.','Так ти кажеш, де живеш. Перед містом — «a»: abito a Roma = я живу в Римі.','هكذا تقول أين تسكن. قبل اسم المدينة «a»: abito a Roma = أسكن في روما.','This is how you say where you live. Before a city: “a” – abito a Roma = I live in Rome.','Así dices dónde vives. Delante de una ciudad va «a»: abito a Roma = vivo en Roma.','C\'est ainsi que tu dis où tu habites. Devant une ville : « a » – abito a Roma = j\'habite à Rome.'),
      forms:[['Io','abito'],['Tu','abiti']],
      s:[ ['Io','abito','qui', L8('Itt lakom.','Locuiesc aici.','Ich wohne hier.','Я живу тут.','أسكن هنا.','I live here.','Vivo aquí.','J\'habite ici.')],
          ['Tu','abiti','qui', L8('Itt laksz.','Locuiești aici.','Du wohnst hier.','Ти живеш тут.','أنت تسكن هنا.','You live here.','Vives aquí.','Tu habites ici.')],
          ['Io','abito','a Roma', L8('Rómában lakom.','Locuiesc la Roma.','Ich wohne in Rom.','Я живу в Римі.','أسكن في روما.','I live in Rome.','Vivo en Roma.','J\'habite à Rome.')],
          ['Tu','abiti','a Vienna', L8('Bécsben laksz.','Locuiești la Viena.','Du wohnst in Wien.','Ти живеш у Відні.','أنت تسكن في فيينا.','You live in Vienna.','Vives en Viena.','Tu habites à Vienne.')],
          ['Io','abito','a Milano', L8('Milánóban lakom.','Locuiesc la Milano.','Ich wohne in Mailand.','Я живу в Мілані.','أسكن في ميلانو.','I live in Milan.','Vivo en Milán.','J\'habite à Milan.')] ] },
    { id:'avere', show:'ho', m:L8('van nekem','am','ich habe','я маю','عندي','I have','tengo','j\'ai'),
      when:L8('Az olaszban az éhség és a kor is „van neked”: ho fame = éhes vagyok, ho vent\'anni = húszéves vagyok. A „h”-t nem ejtjük: ho = [o].',
        'În italiană foamea și vârsta le „ai”: ho fame = mi-e foame, ho vent\'anni = am douăzeci de ani. „H” nu se pronunță: ho = [o].',
        'Im Italienischen „hat” man Hunger und Alter: ho fame = ich habe Hunger, ho vent\'anni = ich bin zwanzig. Das „h” spricht man nicht: ho = [o].',
        'Італійською голод і вік «мають»: ho fame = я голодний, ho vent\'anni = мені двадцять. «H» не вимовляють: ho = [o].',
        'في الإيطالية الجوع والعمر «تملكهما»: ho fame = أنا جائع، ho vent\'anni = عمري عشرون. لا يُلفظ حرف «h»: ho = [o].',
        'In Italian you “have” hunger and age: ho fame = I am hungry, ho vent\'anni = I am twenty. The “h” is silent: ho = [o].',
        'Como en español, el hambre y la edad se «tienen»: ho fame = tengo hambre, ho vent\'anni = tengo veinte años. La «h» no se pronuncia: ho = [o].',
        'Comme en français, on « a » faim et un âge : ho fame = j\'ai faim, ho vent\'anni = j\'ai vingt ans. Le « h » est muet : ho = [o].'),
      forms:[['Io','ho'],['Tu','hai']],
      s:[ ['Io','ho','tempo', L8('Van időm.','Am timp.','Ich habe Zeit.','Я маю час.','عندي وقت.','I have time.','Tengo tiempo.','J\'ai le temps.')],
          ['Tu','hai','una macchina', L8('Van egy autód.','Ai o mașină.','Du hast ein Auto.','У тебе є машина.','عندك سيارة.','You have a car.','Tienes un coche.','Tu as une voiture.')],
          ['Io','ho','fame', L8('Éhes vagyok.','Mi-e foame.','Ich habe Hunger.','Я голодний.','أنا جائع.','I am hungry.','Tengo hambre.','J\'ai faim.')],
          ['Tu','hai','un cane', L8('Van egy kutyád.','Ai un câine.','Du hast einen Hund.','У тебе є собака.','عندك كلب.','You have a dog.','Tienes un perro.','Tu as un chien.')],
          ['Io','ho',"vent'anni", L8('Húszéves vagyok.','Am douăzeci de ani.','Ich bin zwanzig Jahre alt.','Мені двадцять років.','عمري عشرون سنة.','I am twenty years old.','Tengo veinte años.','J\'ai vingt ans.')] ] }
  ];
  KZ_SETS.it = { pron, wm, words, low:false, langs:['hu','ro','de','uk','ar','en','es','fr'] };
})();
