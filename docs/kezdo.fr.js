// Okoling – francia kezdő csomag (0–1. szint), ugyanarra a mintára, mint a többi nyelv: Ki? · IGE · többi.
// Az id a szólista szava (words.fr.js), így a Gyakorló nem hozza újra.
// Anyanyelvek: hu, ro, de, uk, ar, en, es, it (aki franciául tanul, annak nem lehet francia az anyanyelve).
// A franciában az alany (je, tu) SOSEM maradhat el – ellentétben a spanyollal, olasszal, románnal, magyarral. A „when” szöveg ezt el is mondja.
// Honnan? – városnévvel: Je suis de Lyon; országgal: Je viens de Hongrie.
'use strict';
window.KZ_SETS = window.KZ_SETS || {};
(() => {
  const L8 = (hu, ro, de, uk, ar, en, es, it) => ({ hu, ro, de, uk, ar, en, es, it });
  const pron = {
    hu:{ Je:'én', "J'":'én', Tu:'te' }, ro:{ Je:'eu', "J'":'eu', Tu:'tu' }, de:{ Je:'ich', "J'":'ich', Tu:'du' }, uk:{ Je:'я', "J'":'я', Tu:'ти' },
    ar:{ Je:'أنا', "J'":'أنا', Tu:'أنت' }, en:{ Je:'I', "J'":'I', Tu:'you' }, es:{ Je:'yo', "J'":'yo', Tu:'tú' }, it:{ Je:'io', "J'":'io', Tu:'tu' }
  };
  const wm = {
    Je:L8('én','eu','ich','я','أنا','I','yo','io'), "J'":L8('én','eu','ich','я','أنا','I','yo','io'), Tu:L8('te','tu','du','ти','أنت','you','tú','tu'),
    suis:L8('vagyok','sunt','bin','є (я)','أكون','am','soy','sono'), es:L8('vagy','ești','bist','є (ти)','تكون','are','eres','sei'),
    "m'appelle":L8('a nevem','mă numesc','heiße','мене звати','اسمي','my name is','me llamo','mi chiamo'), "t'appelles":L8('a neved','te numești','heißt','тебе звати','اسمك','your name is','te llamas','ti chiami'),
    habite:L8('lakom','locuiesc','wohne','живу','أسكن','live','vivo','abito'), habites:L8('laksz','locuiești','wohnst','живеш','تسكن','live','vives','abiti'),
    ai:L8('van nekem','am','habe','маю','عندي','have','tengo','ho'), as:L8('van neked','ai','hast','маєш','عندك','have','tienes','hai'),
    'de Budapest':L8('budapesti','din Budapesta','aus Budapest','з Будапешта','من بودابست','from Budapest','de Budapest','di Budapest'),
    'de Vienne':L8('bécsi','din Viena','aus Wien','з Відня','من فيينا','from Vienna','de Viena','di Vienna'),
    'de Bucarest':L8('bukaresti','din București','aus Bukarest','з Бухареста','من بوخارست','from Bucharest','de Bucarest','di Bucarest'),
    ici:L8('itt','aici','hier','тут','هنا','here','aquí','qui'), 'à Paris':L8('Párizsban','la Paris','in Paris','у Парижі','في باريس','in Paris','en París','a Parigi'),
    'à Vienne':L8('Bécsben','la Viena','in Wien','у Відні','في فيينا','in Vienna','en Viena','a Vienna'), 'à Lyon':L8('Lyonban','la Lyon','in Lyon','у Ліоні','في ليون','in Lyon','en Lyon','a Lione'),
    'le temps':L8('idő','timp','Zeit','час','وقت','time','tiempo','tempo'), 'une voiture':L8('egy autó','o mașină','ein Auto','машина','سيارة','a car','un coche','una macchina'),
    'un chien':L8('egy kutya','un câine','ein Hund','собака','كلب','a dog','un perro','un cane'), faim:L8('éhség','foame','Hunger','голод','جوع','hunger','hambre','fame'),
    'vingt ans':L8('húsz év','douăzeci de ani','zwanzig Jahre','двадцять років','عشرون سنة','twenty years','veinte años',"vent'anni")
  };
  const words = [
    { id:'être', show:'je suis', m:L8('vagyok (valaki, valahonnan)','sunt (cineva, de undeva)','ich bin (wer, woher)','я є (хто, звідки)','أنا (مَن، من أين)','I am (who, where from)','soy (quién, de dónde)','sono (chi, di dove)'),
      when:L8('Ezzel mondod meg, ki vagy és honnan jössz. A franciában a „je” SOSEM marad el: Je suis Ion. Honnan? Je suis de Lyon = lyoni vagyok.',
        'Cu asta spui cine ești și de unde ești. În franceză „je” nu lipsește NICIODATĂ: Je suis Ion. De unde? Je suis de Lyon = sunt din Lyon.',
        'Damit sagst du, wer du bist und woher du kommst. Im Französischen fällt „je” NIE weg: Je suis Ion. Woher? Je suis de Lyon = ich bin aus Lyon.',
        'Так ти кажеш, хто ти і звідки. У французькій «je» НІКОЛИ не пропускають: Je suis Ion. Звідки? Je suis de Lyon = я з Ліона.',
        'هكذا تقول من أنت ومن أين. في الفرنسية لا تُحذف «je» أبداً: Je suis Ion. من أين؟ Je suis de Lyon = أنا من ليون.',
        'This is how you say who you are and where you are from. In French “je” is NEVER dropped: Je suis Ion. Where from? Je suis de Lyon = I am from Lyon.',
        'Así dices quién eres y de dónde. En francés «je» NUNCA se omite: Je suis Ion. ¿De dónde? Je suis de Lyon = soy de Lyon.',
        'Così dici chi sei e di dove sei. In francese «je» non si omette MAI: Je suis Ion. Di dove? Je suis de Lyon = sono di Lione.'),
      forms:[['Je','suis'],['Tu','es']],
      s:[ ['Je','suis','{N}', L8('{N} vagyok.','Sunt {N}.','Ich bin {N}.','Я {N}.','أنا {N}.','I am {N}.','Soy {N}.','Sono {N}.')],
          ['Je','suis','de Budapest', L8('Budapesti vagyok.','Sunt din Budapesta.','Ich bin aus Budapest.','Я з Будапешта.','أنا من بودابست.','I am from Budapest.','Soy de Budapest.','Sono di Budapest.')],
          ['Tu','es','de Vienne', L8('Te bécsi vagy.','Tu ești din Viena.','Du bist aus Wien.','Ти з Відня.','أنت من فيينا.','You are from Vienna.','Tú eres de Viena.','Tu sei di Vienna.')],
          ['Je','suis','de Bucarest', L8('Bukaresti vagyok.','Sunt din București.','Ich bin aus Bukarest.','Я з Бухареста.','أنا من بوخارست.','I am from Bucharest.','Soy de Bucarest.','Sono di Bucarest.')],
          ['Tu','es','{N}', L8('Te {N} vagy.','Tu ești {N}.','Du bist {N}.','Ти {N}.','أنت {N}.','You are {N}.','Tú eres {N}.','Tu sei {N}.')] ] },
    { id:"s'appeler", show:"je m'appelle", m:L8('a nevem …','mă numesc …','ich heiße …','мене звати …','اسمي …','my name is …','me llamo …','mi chiamo …'),
      when:L8('Így mondod meg a neved. Szó szerint: „hívom magam”. A je + me összeolvad: je m\'appelle.','Așa îți spui numele. Literal: „mă chem”. Je + me se contopesc: je m\'appelle.','So sagst du deinen Namen. Wörtlich: „ich nenne mich”. Aus me wird vor Vokal m\': je m\'appelle.','Так ти кажеш своє ім\'я. Дослівно: «я себе називаю». Me перед голосною стає m\': je m\'appelle.','هكذا تقول اسمك. حرفيًا: «أُسمّي نفسي». تصبح me قبل الحرف الصوتي m\': je m\'appelle.','This is how you say your name. Literally: “I call myself”. Before a vowel me becomes m\': je m\'appelle.','Así dices tu nombre, como «me llamo». Delante de vocal me se convierte en m\': je m\'appelle.','Così dici il tuo nome, come «mi chiamo». Davanti a vocale me diventa m\': je m\'appelle.'),
      forms:[['Je',"m'appelle"],['Tu',"t'appelles"]],
      s:[ ['Je',"m'appelle",'{N}', L8('A nevem {N}.','Mă numesc {N}.','Ich heiße {N}.','Мене звати {N}.','اسمي {N}.','My name is {N}.','Me llamo {N}.','Mi chiamo {N}.')],
          ['Tu',"t'appelles",'Léa', L8('A neved Léa.','Te numești Léa.','Du heißt Léa.','Тебе звати Леа.','اسمك ليا.','Your name is Léa.','Te llamas Léa.','Ti chiami Léa.')],
          ['Tu',"t'appelles",'Hugo', L8('A neved Hugo.','Te numești Hugo.','Du heißt Hugo.','Тебе звати Юго.','اسمك هوغو.','Your name is Hugo.','Te llamas Hugo.','Ti chiami Hugo.')],
          ['Je',"m'appelle",'{N}', L8('A nevem {N}.','Mă numesc {N}.','Ich heiße {N}.','Мене звати {N}.','اسمي {N}.','My name is {N}.','Me llamo {N}.','Mi chiamo {N}.')],
          ['Tu',"t'appelles",'Chloé', L8('A neved Chloé.','Te numești Chloé.','Du heißt Chloé.','Тебе звати Хлоє.','اسمك كلوي.','Your name is Chloé.','Te llamas Chloé.','Ti chiami Chloé.')] ] },
    { id:'habiter', show:"j'habite", m:L8('lakom','locuiesc','ich wohne','я живу','أسكن','I live','vivo','abito'),
      when:L8('Így mondod, hol laksz. A je magánhangzó előtt j\' lesz: j\'habite. Városnév előtt „à”: j\'habite à Paris.','Așa spui unde locuiești. Je înaintea vocalei devine j\': j\'habite. Înaintea orașului „à”: j\'habite à Paris.','So sagst du, wo du wohnst. Vor Vokal wird je zu j\': j\'habite. Vor einer Stadt steht „à”: j\'habite à Paris.','Так ти кажеш, де живеш. Je перед голосною стає j\': j\'habite. Перед містом — «à»: j\'habite à Paris.','هكذا تقول أين تسكن. تصبح je قبل الحرف الصوتي j\': j\'habite. قبل اسم المدينة «à»: j\'habite à Paris.','This is how you say where you live. Before a vowel je becomes j\': j\'habite. Before a city: “à” – j\'habite à Paris.','Así dices dónde vives. Delante de vocal je se convierte en j\': j\'habite. Delante de una ciudad va «à»: j\'habite à Paris.','Così dici dove abiti. Davanti a vocale je diventa j\': j\'habite. Davanti a una città va «à»: j\'habite à Paris.'),
      forms:[["J'",'habite'],['Tu','habites']],
      s:[ ["J'",'habite','ici', L8('Itt lakom.','Locuiesc aici.','Ich wohne hier.','Я живу тут.','أسكن هنا.','I live here.','Vivo aquí.','Abito qui.')],
          ['Tu','habites','ici', L8('Itt laksz.','Locuiești aici.','Du wohnst hier.','Ти живеш тут.','أنت تسكن هنا.','You live here.','Vives aquí.','Abiti qui.')],
          ["J'",'habite','à Paris', L8('Párizsban lakom.','Locuiesc la Paris.','Ich wohne in Paris.','Я живу в Парижі.','أسكن في باريس.','I live in Paris.','Vivo en París.','Abito a Parigi.')],
          ['Tu','habites','à Vienne', L8('Bécsben laksz.','Locuiești la Viena.','Du wohnst in Wien.','Ти живеш у Відні.','أنت تسكن في فيينا.','You live in Vienna.','Vives en Viena.','Abiti a Vienna.')],
          ["J'",'habite','à Lyon', L8('Lyonban lakom.','Locuiesc la Lyon.','Ich wohne in Lyon.','Я живу в Ліоні.','أسكن في ليون.','I live in Lyon.','Vivo en Lyon.','Abito a Lione.')] ] },
    { id:'avoir', show:"j'ai", m:L8('van nekem','am','ich habe','я маю','عندي','I have','tengo','ho'),
      when:L8('A franciában az éhség és a kor is „van neked”: j\'ai faim = éhes vagyok, j\'ai vingt ans = húszéves vagyok.',
        'În franceză foamea și vârsta le „ai”: j\'ai faim = mi-e foame, j\'ai vingt ans = am douăzeci de ani.',
        'Im Französischen „hat” man Hunger und Alter: j\'ai faim = ich habe Hunger, j\'ai vingt ans = ich bin zwanzig.',
        'Французькою голод і вік «мають»: j\'ai faim = я голодний, j\'ai vingt ans = мені двадцять.',
        'في الفرنسية الجوع والعمر «تملكهما»: j\'ai faim = أنا جائع، j\'ai vingt ans = عمري عشرون.',
        'In French you “have” hunger and age: j\'ai faim = I am hungry, j\'ai vingt ans = I am twenty.',
        'Como en español, el hambre y la edad se «tienen»: j\'ai faim = tengo hambre, j\'ai vingt ans = tengo veinte años.',
        'Come in italiano, la fame e l\'età si «hanno»: j\'ai faim = ho fame, j\'ai vingt ans = ho vent\'anni.'),
      forms:[["J'",'ai'],['Tu','as']],
      s:[ ["J'",'ai','le temps', L8('Van időm.','Am timp.','Ich habe Zeit.','Я маю час.','عندي وقت.','I have time.','Tengo tiempo.','Ho tempo.')],
          ['Tu','as','une voiture', L8('Van egy autód.','Ai o mașină.','Du hast ein Auto.','У тебе є машина.','عندك سيارة.','You have a car.','Tienes un coche.','Hai una macchina.')],
          ["J'",'ai','faim', L8('Éhes vagyok.','Mi-e foame.','Ich habe Hunger.','Я голодний.','أنا جائع.','I am hungry.','Tengo hambre.','Ho fame.')],
          ['Tu','as','un chien', L8('Van egy kutyád.','Ai un câine.','Du hast einen Hund.','У тебе є собака.','عندك كلب.','You have a dog.','Tienes un perro.','Hai un cane.')],
          ["J'",'ai','vingt ans', L8('Húszéves vagyok.','Am douăzeci de ani.','Ich bin zwanzig Jahre alt.','Мені двадцять років.','عمري عشرون سنة.','I am twenty years old.','Tengo veinte años.',"Ho vent'anni.")] ] }
  ];
  KZ_SETS.fr = { pron, wm, words, low:false, langs:['hu','ro','de','uk','ar','en','es','it'] };
})();
