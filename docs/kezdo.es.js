// Okoling – spanyol kezdő csomag (0–1. szint), ugyanarra a mintára, mint a német és az angol: Ki? · IGE · többi.
// Az id a szólista szava (words.es.js), így a Gyakorló nem hozza újra.
// Anyanyelvek: hu, ro, de, uk, ar, en, it, fr (aki spanyolul tanul, annak nem lehet spanyol az anyanyelve).
// A spanyol az alanyt (yo, tú) általában elhagyja – a kezdő mondatokban a szerkezet kedvéért kiírjuk, a „when” szöveg ezt el is mondja.
'use strict';
window.KZ_SETS = window.KZ_SETS || {};
(() => {
  const L8 = (hu, ro, de, uk, ar, en, it, fr) => ({ hu, ro, de, uk, ar, en, it, fr });
  const pron = {
    hu:{ Yo:'én', 'Tú':'te' }, ro:{ Yo:'eu', 'Tú':'tu' }, de:{ Yo:'ich', 'Tú':'du' }, uk:{ Yo:'я', 'Tú':'ти' },
    ar:{ Yo:'أنا', 'Tú':'أنت' }, en:{ Yo:'I', 'Tú':'you' }, it:{ Yo:'io', 'Tú':'tu' }, fr:{ Yo:'je', 'Tú':'tu' }
  };
  const wm = {
    Yo:L8('én','eu','ich','я','أنا','I','io','je'), 'Tú':L8('te','tu','du','ти','أنت','you','tu','tu'),
    soy:L8('vagyok','sunt','bin','є (я)','أكون','am','sono','suis'), eres:L8('vagy','ești','bist','є (ти)','تكون','are','sei','es'),
    'me llamo':L8('a nevem','mă numesc','ich heiße','мене звати','اسمي','my name is','mi chiamo','je m\'appelle'), 'te llamas':L8('a neved','te numești','du heißt','тебе звати','اسمك','your name is','ti chiami','tu t\'appelles'),
    vivo:L8('lakom','locuiesc','wohne','живу','أسكن','live','abito','habite'), vives:L8('laksz','locuiești','wohnst','живеш','تسكن','live','abiti','habites'),
    tengo:L8('van nekem','am','habe','маю','عندي','have','ho','ai'), tienes:L8('van neked','ai','hast','маєш','عندك','have','hai','as'),
    'de Hungría':L8('Magyarországról','din Ungaria','aus Ungarn','з Угорщини','من المجر','from Hungary','dall\'Ungheria','de Hongrie'),
    'de Austria':L8('Ausztriából','din Austria','aus Österreich','з Австрії','من النمسا','from Austria','dall\'Austria','d\'Autriche'),
    'de Rumanía':L8('Romániából','din România','aus Rumänien','з Румунії','من رومانيا','from Romania','dalla Romania','de Roumanie'),
    aquí:L8('itt','aici','hier','тут','هنا','here','qui','ici'), 'en Madrid':L8('Madridban','în Madrid','in Madrid','у Мадриді','في مدريد','in Madrid','a Madrid','à Madrid'),
    'en Viena':L8('Bécsben','în Viena','in Wien','у Відні','في فيينا','in Vienna','a Vienna','à Vienne'), 'en Sevilla':L8('Sevillában','în Sevilla','in Sevilla','у Севільї','في إشبيلية','in Seville','a Siviglia','à Séville'),
    tiempo:L8('idő','timp','Zeit','час','وقت','time','tempo','temps'), 'un coche':L8('egy autó','o mașină','ein Auto','машина','سيارة','a car','una macchina','une voiture'),
    'un perro':L8('egy kutya','un câine','ein Hund','собака','كلب','a dog','un cane','un chien'), hambre:L8('éhség','foame','Hunger','голод','جوع','hunger','fame','faim'),
    'veinte años':L8('húsz év','douăzeci de ani','zwanzig Jahre','двадцять років','عشرون سنة','twenty years','vent\'anni','vingt ans')
  };
  const words = [
    { id:'ser', show:'yo soy', m:L8('vagyok (valaki, valahonnan)','sunt (cineva, de undeva)','ich bin (wer, woher)','я є (хто, звідки)','أنا (مَن، من أين)','I am (who, where from)','sono (chi, da dove)','je suis (qui, d\'où)'),
      when:L8('Ezzel mondod meg, ki vagy és honnan jössz. A spanyol a „yo”-t legtöbbször el is hagyja: Soy Ion.','Cu asta spui cine ești și de unde vii. Spaniola omite de obicei „yo”: Soy Ion.','Damit sagst du, wer du bist und woher du kommst. Das „yo” lässt man meist weg: Soy Ion.','Так ти кажеш, хто ти і звідки. «Yo» зазвичай пропускають: Soy Ion.','بهذا تقول من أنت ومن أين أتيت. غالبًا يُحذف «yo»: Soy Ion.','This is how you say who you are and where you\'re from. Spanish usually drops “yo”: Soy Ion.','Così dici chi sei e da dove vieni. Lo spagnolo di solito omette «yo»: Soy Ion.','Avec ça tu dis qui tu es et d\'où tu viens. L\'espagnol omet souvent « yo » : Soy Ion.'),
      forms:[['Yo','soy'],['Tú','eres']],
      s:[ ['Yo','soy','{N}', L8('{N} vagyok.','Sunt {N}.','Ich bin {N}.','Я {N}.','أنا {N}.','I am {N}.','Sono {N}.','Je suis {N}.')],
          ['Yo','soy','de Hungría', L8('Magyarországról jöttem.','Sunt din Ungaria.','Ich bin aus Ungarn.','Я з Угорщини.','أنا من المجر.','I am from Hungary.','Vengo dall\'Ungheria.','Je viens de Hongrie.')],
          ['Tú','eres','de Austria', L8('Te Ausztriából jöttél.','Tu ești din Austria.','Du bist aus Österreich.','Ти з Австрії.','أنت من النمسا.','You are from Austria.','Tu vieni dall\'Austria.','Tu viens d\'Autriche.')],
          ['Yo','soy','de Rumanía', L8('Romániából jöttem.','Sunt din România.','Ich bin aus Rumänien.','Я з Румунії.','أنا من رومانيا.','I am from Romania.','Vengo dalla Romania.','Je viens de Roumanie.')],
          ['Tú','eres','{N}', L8('Te {N} vagy.','Tu ești {N}.','Du bist {N}.','Ти {N}.','أنت {N}.','You are {N}.','Tu sei {N}.','Tu es {N}.')] ] },
    { id:'llamarse', show:'me llamo', m:L8('a nevem …','mă numesc …','ich heiße …','мене звати …','اسمي …','my name is …','mi chiamo …','je m\'appelle …'),
      when:L8('Így mondod meg a neved. Szó szerint: „hívom magam”.','Așa îți spui numele. Literal: „mă chem”.','So sagst du deinen Namen. Wörtlich: „ich nenne mich”.','Так ти кажеш своє ім\'я. Дослівно: «я себе називаю».','هكذا تقول اسمك. حرفيًا: «أُسمّي نفسي».','This is how you say your name. Literally: “I call myself”.','Così dici il tuo nome, proprio come in italiano.','C\'est comme ça que tu dis ton nom, comme en français.'),
      forms:[['Yo','me llamo'],['Tú','te llamas']],
      s:[ ['Yo','me llamo','{N}', L8('A nevem {N}.','Mă numesc {N}.','Ich heiße {N}.','Мене звати {N}.','اسمي {N}.','My name is {N}.','Mi chiamo {N}.','Je m\'appelle {N}.')],
          ['Tú','te llamas','Ana', L8('A neved Ana.','Te numești Ana.','Du heißt Ana.','Тебе звати Ана.','اسمك آنا.','Your name is Ana.','Ti chiami Ana.','Tu t\'appelles Ana.')],
          ['Tú','te llamas','Pablo', L8('A neved Pablo.','Te numești Pablo.','Du heißt Pablo.','Тебе звати Пабло.','اسمك بابلو.','Your name is Pablo.','Ti chiami Pablo.','Tu t\'appelles Pablo.')],
          ['Yo','me llamo','{N}', L8('A nevem {N}.','Mă numesc {N}.','Ich heiße {N}.','Мене звати {N}.','اسمي {N}.','My name is {N}.','Mi chiamo {N}.','Je m\'appelle {N}.')],
          ['Tú','te llamas','Lucía', L8('A neved Lucía.','Te numești Lucía.','Du heißt Lucía.','Тебе звати Лусія.','اسمك لوسيا.','Your name is Lucía.','Ti chiami Lucía.','Tu t\'appelles Lucía.')] ] },
    { id:'vivir', show:'vivo', m:L8('lakom, élek','locuiesc, trăiesc','ich wohne, ich lebe','я живу','أسكن، أعيش','I live','abito, vivo','j\'habite, je vis'),
      when:L8('Így mondod, hol laksz. A „vivir” lakást és életet is jelent.','Așa spui unde locuiești. „Vivir” înseamnă și a locui, și a trăi.','So sagst du, wo du wohnst. „Vivir” heißt wohnen und leben.','Так ти кажеш, де живеш.','هكذا تقول أين تسكن.','This is how you say where you live.','Così dici dove abiti.','C\'est comme ça que tu dis où tu habites.'),
      forms:[['Yo','vivo'],['Tú','vives']],
      s:[ ['Yo','vivo','aquí', L8('Itt lakom.','Locuiesc aici.','Ich wohne hier.','Я живу тут.','أسكن هنا.','I live here.','Abito qui.','J\'habite ici.')],
          ['Tú','vives','aquí', L8('Itt laksz.','Locuiești aici.','Du wohnst hier.','Ти живеш тут.','أنت تسكن هنا.','You live here.','Abiti qui.','Tu habites ici.')],
          ['Yo','vivo','en Madrid', L8('Madridban lakom.','Locuiesc în Madrid.','Ich wohne in Madrid.','Я живу в Мадриді.','أسكن في مدريد.','I live in Madrid.','Abito a Madrid.','J\'habite à Madrid.')],
          ['Tú','vives','en Viena', L8('Bécsben laksz.','Locuiești în Viena.','Du wohnst in Wien.','Ти живеш у Відні.','أنت تسكن في فيينا.','You live in Vienna.','Abiti a Vienna.','Tu habites à Vienne.')],
          ['Yo','vivo','en Sevilla', L8('Sevillában lakom.','Locuiesc în Sevilla.','Ich wohne in Sevilla.','Я живу в Севільї.','أسكن في إشبيلية.','I live in Seville.','Abito a Siviglia.','J\'habite à Séville.')] ] },
    { id:'tener', show:'tengo', m:L8('van nekem','am','ich habe','я маю','عندي','I have','ho','j\'ai'),
      when:L8('A spanyolban az éhség és a kor is „van neked”: tengo hambre = éhes vagyok, tengo veinte años = húszéves vagyok.','În spaniolă foamea și vârsta le „ai”: tengo hambre = mi-e foame, tengo veinte años = am douăzeci de ani.','Im Spanischen „hat” man Hunger und Alter: tengo hambre = ich habe Hunger, tengo veinte años = ich bin zwanzig.','Іспанською голод і вік «мають»: tengo hambre = я голодний, tengo veinte años = мені двадцять.','في الإسبانية «تملك» الجوع والعمر: tengo hambre = أنا جائع، tengo veinte años = عمري عشرون.','In Spanish you “have” hunger and age: tengo hambre = I\'m hungry, tengo veinte años = I\'m twenty.','In spagnolo fame ed età si «hanno»: tengo hambre = ho fame, tengo veinte años = ho vent\'anni.','En espagnol on « a » faim et un âge : tengo hambre = j\'ai faim, tengo veinte años = j\'ai vingt ans.'),
      forms:[['Yo','tengo'],['Tú','tienes']],
      s:[ ['Yo','tengo','tiempo', L8('Van időm.','Am timp.','Ich habe Zeit.','Я маю час.','عندي وقت.','I have time.','Ho tempo.','J\'ai le temps.')],
          ['Tú','tienes','un coche', L8('Van egy autód.','Ai o mașină.','Du hast ein Auto.','У тебе є машина.','عندك سيارة.','You have a car.','Hai una macchina.','Tu as une voiture.')],
          ['Yo','tengo','hambre', L8('Éhes vagyok.','Mi-e foame.','Ich habe Hunger.','Я голодний.','أنا جائع.','I am hungry.','Ho fame.','J\'ai faim.')],
          ['Tú','tienes','un perro', L8('Van egy kutyád.','Ai un câine.','Du hast einen Hund.','У тебе є собака.','عندك كلب.','You have a dog.','Hai un cane.','Tu as un chien.')],
          ['Yo','tengo','veinte años', L8('Húszéves vagyok.','Am douăzeci de ani.','Ich bin zwanzig Jahre alt.','Мені двадцять років.','عمري عشرون سنة.','I am twenty years old.','Ho vent\'anni.','J\'ai vingt ans.')] ] }
  ];
  KZ_SETS.es = { pron, wm, words, low:false, langs:['hu','ro','de','uk','ar','en','it','fr'] };
})();
