// Okoling – román kezdő csomag (0–1. szint), ugyanarra a mintára: Ki? · IGE · többi.
// Anyanyelvek: hu, de, uk, ar, en, es, it, fr (aki románul tanul, annak nem lehet román az anyanyelve).
// A román is elhagyja az alanyt (eu, tu) – a kezdő mondatokban a szerkezet kedvéért kiírjuk, a „when” szöveg ezt el is mondja.
'use strict';
window.KZ_SETS = window.KZ_SETS || {};
(() => {
  const L8 = (hu, de, uk, ar, en, es, it, fr) => ({ hu, de, uk, ar, en, es, it, fr });
  const pron = {
    hu:{ Eu:'én', Tu:'te' }, de:{ Eu:'ich', Tu:'du' }, uk:{ Eu:'я', Tu:'ти' }, ar:{ Eu:'أنا', Tu:'أنت' },
    en:{ Eu:'I', Tu:'you' }, es:{ Eu:'yo', Tu:'tú' }, it:{ Eu:'io', Tu:'tu' }, fr:{ Eu:'je', Tu:'tu' }
  };
  const wm = {
    Eu:L8('én','ich','я','أنا','I','yo','io','je'), Tu:L8('te','du','ти','أنت','you','tú','tu','tu'),
    sunt:L8('vagyok','bin','є (я)','أكون','am','soy','sono','suis'), 'ești':L8('vagy','bist','є (ти)','تكون','are','eres','sei','es'),
    'mă numesc':L8('a nevem','ich heiße','мене звати','اسمي','my name is','me llamo','mi chiamo','je m\'appelle'), 'te numești':L8('a neved','du heißt','тебе звати','اسمك','your name is','te llamas','ti chiami','tu t\'appelles'),
    locuiesc:L8('lakom','wohne','живу','أسكن','live','vivo','abito','habite'), 'locuiești':L8('laksz','wohnst','живеш','تسكن','live','vives','abiti','habites'),
    am:L8('van nekem','habe','маю','عندي','have','tengo','ho','ai'), ai:L8('van neked','hast','маєш','عندك','have','tienes','hai','as'),
    obosit:L8('fáradt','müde','втомлений','متعب','tired','cansado','stanco','fatigué'), aici:L8('itt','hier','тут','هنا','here','aquí','qui','ici'),
    'din Ungaria':L8('Magyarországról','aus Ungarn','з Угорщини','من المجر','from Hungary','de Hungría','dall\'Ungheria','de Hongrie'),
    'în Cluj':L8('Kolozsváron','in Cluj','у Клужі','في كلوج','in Cluj','en Cluj','a Cluj','à Cluj'), 'în București':L8('Bukarestben','in Bukarest','у Бухаресті','في بوخارست','in Bucharest','en Bucarest','a Bucarest','à Bucarest'),
    'la Oradea':L8('Nagyváradon','in Oradea','в Орадії','في أوراديا','in Oradea','en Oradea','a Oradea','à Oradea'),
    timp:L8('idő','Zeit','час','وقت','time','tiempo','tempo','temps'), 'o mașină':L8('egy autó','ein Auto','машина','سيارة','a car','un coche','una macchina','une voiture'),
    'un câine':L8('egy kutya','ein Hund','собака','كلب','a dog','un perro','un cane','un chien'), 'douăzeci de ani':L8('húsz év','zwanzig Jahre','двадцять років','عشرون سنة','twenty years','veinte años','vent\'anni','vingt ans')
  };
  const words = [
    { id:'a fi', show:'eu sunt', m:L8('vagyok','ich bin','я є','أكون','I am','soy / estoy','sono','je suis'),
      when:L8('Ezzel mutatkozol be, és ezzel mondod, milyen vagy. A román az „eu”-t legtöbbször elhagyja: Sunt obosit.','Damit stellst du dich vor und sagst, wie du bist. Das „eu” lässt man meist weg: Sunt obosit.','Цим ти представляєшся і кажеш, який ти. «Eu» зазвичай пропускають: Sunt obosit.','بهذا تقدّم نفسك وتقول كيف حالك. غالبًا يُحذف «eu»: Sunt obosit.','You use this to introduce yourself and say how you are. Romanian usually drops “eu”: Sunt obosit.','Con esto te presentas y dices cómo estás. El rumano suele omitir «eu»: Sunt obosit.','Così ti presenti e dici come stai. Il rumeno di solito omette «eu»: Sunt obosit.','Avec ça tu te présentes et dis comment tu es. Le roumain omet souvent « eu » : Sunt obosit.'),
      forms:[['Eu','sunt'],['Tu','ești']],
      s:[ ['Eu','sunt','{N}', L8('{N} vagyok.','Ich bin {N}.','Я {N}.','أنا {N}.','I am {N}.','Soy {N}.','Sono {N}.','Je suis {N}.')],
          ['Eu','sunt','obosit', L8('Fáradt vagyok.','Ich bin müde.','Я втомлений.','أنا متعب.','I am tired.','Estoy cansado.','Sono stanco.','Je suis fatigué.')],
          ['Tu','ești','obosit', L8('Fáradt vagy.','Du bist müde.','Ти втомлений.','أنت متعب.','You are tired.','Estás cansado.','Sei stanco.','Tu es fatigué.')],
          ['Eu','sunt','aici', L8('Itt vagyok.','Ich bin hier.','Я тут.','أنا هنا.','I am here.','Estoy aquí.','Sono qui.','Je suis ici.')],
          ['Eu','sunt','din Ungaria', L8('Magyarországról jöttem.','Ich bin aus Ungarn.','Я з Угорщини.','أنا من المجر.','I am from Hungary.','Soy de Hungría.','Vengo dall\'Ungheria.','Je viens de Hongrie.')] ] },
    { id:'a se numi', show:'mă numesc', m:L8('a nevem …','ich heiße …','мене звати …','اسمي …','my name is …','me llamo …','mi chiamo …','je m\'appelle …'),
      when:L8('Így mondod meg a neved. Szó szerint: „nevezem magam”.','So sagst du deinen Namen. Wörtlich: „ich nenne mich”.','Так ти кажеш своє ім\'я. Дослівно: «я себе називаю».','هكذا تقول اسمك. حرفيًا: «أُسمّي نفسي».','This is how you say your name. Literally: “I call myself”.','Así dices tu nombre, igual que «me llamo».','Così dici il tuo nome, come «mi chiamo».','C\'est comme « je m\'appelle ».'),
      forms:[['Eu','mă numesc'],['Tu','te numești']],
      s:[ ['Eu','mă numesc','{N}', L8('A nevem {N}.','Ich heiße {N}.','Мене звати {N}.','اسمي {N}.','My name is {N}.','Me llamo {N}.','Mi chiamo {N}.','Je m\'appelle {N}.')],
          ['Tu','te numești','Ana', L8('A neved Ana.','Du heißt Ana.','Тебе звати Ана.','اسمك آنا.','Your name is Ana.','Te llamas Ana.','Ti chiami Ana.','Tu t\'appelles Ana.')],
          ['Tu','te numești','Mihai', L8('A neved Mihai.','Du heißt Mihai.','Тебе звати Міхай.','اسمك ميهاي.','Your name is Mihai.','Te llamas Mihai.','Ti chiami Mihai.','Tu t\'appelles Mihai.')],
          ['Eu','mă numesc','{N}', L8('A nevem {N}.','Ich heiße {N}.','Мене звати {N}.','اسمي {N}.','My name is {N}.','Me llamo {N}.','Mi chiamo {N}.','Je m\'appelle {N}.')],
          ['Tu','te numești','Ioana', L8('A neved Ioana.','Du heißt Ioana.','Тебе звати Йоана.','اسمك يوانا.','Your name is Ioana.','Te llamas Ioana.','Ti chiami Ioana.','Tu t\'appelles Ioana.')] ] },
    { id:'a locui', show:'locuiesc', m:L8('lakom','ich wohne','я живу','أسكن','I live','vivo','abito','j\'habite'),
      when:L8('Így mondod, hol laksz. Figyelj: városnál „în” (în Cluj), de egyes városoknál „la” is (la Oradea).','So sagst du, wo du wohnst. Bei Städten „în” (în Cluj), manchmal auch „la” (la Oradea).','Так ти кажеш, де живеш.','هكذا تقول أين تسكن.','This is how you say where you live.','Así dices dónde vives.','Così dici dove abiti.','C\'est comme ça que tu dis où tu habites.'),
      forms:[['Eu','locuiesc'],['Tu','locuiești']],
      s:[ ['Eu','locuiesc','aici', L8('Itt lakom.','Ich wohne hier.','Я живу тут.','أسكن هنا.','I live here.','Vivo aquí.','Abito qui.','J\'habite ici.')],
          ['Tu','locuiești','aici', L8('Itt laksz.','Du wohnst hier.','Ти живеш тут.','أنت تسكن هنا.','You live here.','Vives aquí.','Abiti qui.','Tu habites ici.')],
          ['Eu','locuiesc','în Cluj', L8('Kolozsváron lakom.','Ich wohne in Cluj.','Я живу в Клужі.','أسكن في كلوج.','I live in Cluj.','Vivo en Cluj.','Abito a Cluj.','J\'habite à Cluj.')],
          ['Tu','locuiești','în București', L8('Bukarestben laksz.','Du wohnst in Bukarest.','Ти живеш у Бухаресті.','أنت تسكن في بوخارست.','You live in Bucharest.','Vives en Bucarest.','Abiti a Bucarest.','Tu habites à Bucarest.')],
          ['Eu','locuiesc','la Oradea', L8('Nagyváradon lakom.','Ich wohne in Oradea.','Я живу в Орадії.','أسكن في أوراديا.','I live in Oradea.','Vivo en Oradea.','Abito a Oradea.','J\'habite à Oradea.')] ] },
    { id:'a avea', show:'am', m:L8('van nekem','ich habe','я маю','عندي','I have','tengo','ho','j\'ai'),
      when:L8('A románban a kor is „van neked”: am douăzeci de ani = húszéves vagyok. Az éhség viszont „nekem”: mi-e foame.','Im Rumänischen „hat” man das Alter: am douăzeci de ani = ich bin zwanzig. Hunger dagegen: mi-e foame (mir ist Hunger).','Вік румунською «мають»: am douăzeci de ani = мені двадцять. А голод: mi-e foame (мені голодно).','في الرومانية «تملك» العمر: am douăzeci de ani = عمري عشرون.','In Romanian you “have” your age: am douăzeci de ani = I\'m twenty.','En rumano la edad se «tiene», como en español: am douăzeci de ani.','In rumeno l\'età si «ha», come in italiano: am douăzeci de ani.','En roumain on « a » son âge, comme en français : am douăzeci de ani.'),
      forms:[['Eu','am'],['Tu','ai']],
      s:[ ['Eu','am','timp', L8('Van időm.','Ich habe Zeit.','Я маю час.','عندي وقت.','I have time.','Tengo tiempo.','Ho tempo.','J\'ai le temps.')],
          ['Tu','ai','o mașină', L8('Van egy autód.','Du hast ein Auto.','У тебе є машина.','عندك سيارة.','You have a car.','Tienes un coche.','Hai una macchina.','Tu as une voiture.')],
          ['Eu','am','un câine', L8('Van egy kutyám.','Ich habe einen Hund.','У мене є собака.','عندي كلب.','I have a dog.','Tengo un perro.','Ho un cane.','J\'ai un chien.')],
          ['Tu','ai','timp', L8('Van időd.','Du hast Zeit.','У тебе є час.','عندك وقت.','You have time.','Tienes tiempo.','Hai tempo.','Tu as le temps.')],
          ['Eu','am','douăzeci de ani', L8('Húszéves vagyok.','Ich bin zwanzig Jahre alt.','Мені двадцять років.','عمري عشرون سنة.','I am twenty years old.','Tengo veinte años.','Ho vent\'anni.','J\'ai vingt ans.')] ] }
  ];
  KZ_SETS.ro = { pron, wm, words, low:false, langs:['hu','de','uk','ar','en','es','it','fr'] };
})();
