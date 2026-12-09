// Okoling – angol kezdő csomag (0–1. szint), ugyanarra a mintára, mint a német: Ki? · IGE · többi.
// Az id a szólista szava (words.en.js), így a Gyakorló nem hozza újra.
// Anyanyelvek: hu, ro, de, uk, ar, es, it, fr (aki angolul tanul, annak nem lehet angol az anyanyelve).
'use strict';
window.KZ_SETS = window.KZ_SETS || {};
(() => {
  const L8 = (hu, ro, de, uk, ar, es, it, fr) => ({ hu, ro, de, uk, ar, es, it, fr });
  const pron = {
    hu:{ I:'én', You:'te', 'My name':'a nevem', 'Your name':'a neved' }, ro:{ I:'eu', You:'tu', 'My name':'numele meu', 'Your name':'numele tău' },
    de:{ I:'ich', You:'du', 'My name':'mein Name', 'Your name':'dein Name' }, uk:{ I:'я', You:'ти', 'My name':'моє ім\'я', 'Your name':'твоє ім\'я' },
    ar:{ I:'أنا', You:'أنت', 'My name':'اسمي', 'Your name':'اسمك' }, es:{ I:'yo', You:'tú', 'My name':'mi nombre', 'Your name':'tu nombre' },
    it:{ I:'io', You:'tu', 'My name':'il mio nome', 'Your name':'il tuo nome' }, fr:{ I:'je', You:'tu', 'My name':'mon nom', 'Your name':'ton nom' }
  };
  const wm = {
    I:L8('én','eu','ich','я','أنا','yo','io','je'), You:L8('te','tu','du','ти','أنت','tú','tu','tu'),
    am:L8('vagyok','sunt','bin','є (я)','أكون','soy / estoy','sono','suis'), are:L8('vagy','ești','bist','є (ти)','تكون','eres / estás','sei','es'),
    tired:L8('fáradt','obosit','müde','втомлений','متعب','cansado','stanco','fatigué'), here:L8('itt','aici','hier','тут','هنا','aquí','qui','ici'),
    'My name':L8('a nevem','numele meu','mein Name','моє ім\'я','اسمي','mi nombre','il mio nome','mon nom'), 'Your name':L8('a neved','numele tău','dein Name','твоє ім\'я','اسمك','tu nombre','il tuo nome','ton nom'),
    is:L8('van / -','este','ist','є','يكون','es','è','est'),
    live:L8('lakom / laksz','locuiesc / locuiești','wohne / wohnst','живу / живеш','أسكن / تسكن','vivo / vives','abito / abiti','habite / habites'),
    'in London':L8('Londonban','în Londra','in London','у Лондоні','في لندن','en Londres','a Londra','à Londres'), 'in Vienna':L8('Bécsben','în Viena','in Wien','у Відні','في فيينا','en Viena','a Vienna','à Vienne'), 'in Berlin':L8('Berlinben','în Berlin','in Berlin','у Берліні','في برلين','en Berlín','a Berlino','à Berlin'),
    have:L8('van nekem / neked','am / ai','habe / hast','маю / маєш','عندي / عندك','tengo / tienes','ho / hai','ai / as'),
    time:L8('idő','timp','Zeit','час','وقت','tiempo','tempo','temps'), 'a car':L8('egy autó','o mașină','ein Auto','машина','سيارة','un coche','una macchina','une voiture'),
    'a dog':L8('egy kutya','un câine','ein Hund','собака','كلب','un perro','un cane','un chien'), 'a break':L8('egy szünet','o pauză','eine Pause','перерва','استراحة','un descanso','una pausa','une pause')
  };
  const words = [
    { id:'be', show:'I am', m:L8('vagyok','sunt','ich bin','я є','أنا','soy / estoy','sono','je suis'),
      when:L8('Ezzel mutatkozol be, és ezzel mondod, milyen vagy.','Cu asta te prezinți și spui cum ești.','Damit stellst du dich vor und sagst, wie es dir geht.','Так ти представляєшся і кажеш, який ти.','بهذا تعرّف بنفسك وتقول كيف حالك.','Con esto te presentas y dices cómo estás.','Con questo ti presenti e dici come stai.','Avec ça, tu te présentes et tu dis comment tu es.'),
      forms:[['I','am'],['You','are']],
      s:[ ['I','am','{N}', L8('{N} vagyok.','Sunt {N}.','Ich bin {N}.','Я {N}.','أنا {N}.','Soy {N}.','Sono {N}.','Je suis {N}.')],
          ['I','am','tired', L8('Fáradt vagyok.','Sunt obosit.','Ich bin müde.','Я втомлений.','أنا متعب.','Estoy cansado.','Sono stanco.','Je suis fatigué.')],
          ['You','are','tired', L8('Fáradt vagy.','Ești obosit.','Du bist müde.','Ти втомлений.','أنت متعب.','Estás cansado.','Sei stanco.','Tu es fatigué.')],
          ['I','am','here', L8('Itt vagyok.','Sunt aici.','Ich bin hier.','Я тут.','أنا هنا.','Estoy aquí.','Sono qui.','Je suis ici.')],
          ['You','are','here', L8('Itt vagy.','Ești aici.','Du bist hier.','Ти тут.','أنت هنا.','Estás aquí.','Sei qui.','Tu es ici.')] ] },
    { id:'be called', show:'My name is', m:L8('a nevem …','numele meu este …','mein Name ist …','мене звати …','اسمي …','me llamo …','mi chiamo …','je m\'appelle …'),
      when:L8('Így mondod meg a neved.','Așa îți spui numele.','So sagst du deinen Namen.','Так ти кажеш своє ім\'я.','هكذا تقول اسمك.','Así dices tu nombre.','Così dici il tuo nome.','C\'est comme ça que tu dis ton nom.'),
      forms:[['My name','is'],['Your name','is']],
      s:[ ['My name','is','{N}', L8('A nevem {N}.','Numele meu este {N}.','Mein Name ist {N}.','Мене звати {N}.','اسمي {N}.','Me llamo {N}.','Mi chiamo {N}.','Je m\'appelle {N}.')],
          ['Your name','is','Anna', L8('A neved Anna.','Numele tău este Anna.','Dein Name ist Anna.','Тебе звати Анна.','اسمك آنا.','Te llamas Anna.','Ti chiami Anna.','Tu t\'appelles Anna.')],
          ['Your name','is','Max', L8('A neved Max.','Numele tău este Max.','Dein Name ist Max.','Тебе звати Макс.','اسمك ماكس.','Te llamas Max.','Ti chiami Max.','Tu t\'appelles Max.')],
          ['My name','is','{N}', L8('A nevem {N}.','Numele meu este {N}.','Mein Name ist {N}.','Мене звати {N}.','اسمي {N}.','Me llamo {N}.','Mi chiamo {N}.','Je m\'appelle {N}.')],
          ['Your name','is','Tom', L8('A neved Tom.','Numele tău este Tom.','Dein Name ist Tom.','Тебе звати Том.','اسمك توم.','Te llamas Tom.','Ti chiami Tom.','Tu t\'appelles Tom.')] ] },
    { id:'live', show:'I live', m:L8('lakom, élek','locuiesc','ich wohne','я живу','أسكن','vivo','abito','j\'habite'),
      when:L8('Így mondod, hol laksz.','Așa spui unde locuiești.','So sagst du, wo du wohnst.','Так ти кажеш, де живеш.','هكذا تقول أين تسكن.','Así dices dónde vives.','Così dici dove abiti.','C\'est comme ça que tu dis où tu habites.'),
      forms:[['I','live'],['You','live']],
      s:[ ['I','live','here', L8('Itt lakom.','Locuiesc aici.','Ich wohne hier.','Я живу тут.','أسكن هنا.','Vivo aquí.','Abito qui.','J\'habite ici.')],
          ['You','live','here', L8('Itt laksz.','Locuiești aici.','Du wohnst hier.','Ти живеш тут.','أنت تسكن هنا.','Vives aquí.','Abiti qui.','Tu habites ici.')],
          ['I','live','in London', L8('Londonban lakom.','Locuiesc în Londra.','Ich wohne in London.','Я живу в Лондоні.','أسكن في لندن.','Vivo en Londres.','Abito a Londra.','J\'habite à Londres.')],
          ['You','live','in Vienna', L8('Bécsben laksz.','Locuiești în Viena.','Du wohnst in Wien.','Ти живеш у Відні.','أنت تسكن في فيينا.','Vives en Viena.','Abiti a Vienna.','Tu habites à Vienne.')],
          ['I','live','in Berlin', L8('Berlinben lakom.','Locuiesc în Berlin.','Ich wohne in Berlin.','Я живу в Берліні.','أسكن في برلين.','Vivo en Berlín.','Abito a Berlino.','J\'habite à Berlin.')] ] },
    { id:'have', show:'I have', m:L8('van nekem','am','ich habe','я маю','عندي','tengo','ho','j\'ai'),
      when:L8('Az angolban az „I have” = „van nekem”: I have time = van időm.','În engleză „I have” = „am”: I have time = am timp.','Im Englischen heißt „I have” = „ich habe”: I have time = ich habe Zeit.','Англійською «I have» = «я маю»: I have time = я маю час.','في الإنجليزية «I have» = «عندي»: I have time = عندي وقت.','En inglés «I have» = «tengo»: I have time = tengo tiempo.','In inglese «I have» = «ho»: I have time = ho tempo.','En anglais « I have » = « j\'ai » : I have time = j\'ai le temps.'),
      forms:[['I','have'],['You','have']],
      s:[ ['I','have','time', L8('Van időm.','Am timp.','Ich habe Zeit.','Я маю час.','عندي وقت.','Tengo tiempo.','Ho tempo.','J\'ai le temps.')],
          ['You','have','time', L8('Van időd.','Ai timp.','Du hast Zeit.','Ти маєш час.','عندك وقت.','Tienes tiempo.','Hai tempo.','Tu as le temps.')],
          ['I','have','a car', L8('Van egy autóm.','Am o mașină.','Ich habe ein Auto.','У мене є машина.','عندي سيارة.','Tengo un coche.','Ho una macchina.','J\'ai une voiture.')],
          ['You','have','a dog', L8('Van egy kutyád.','Ai un câine.','Du hast einen Hund.','У тебе є собака.','عندك كلب.','Tienes un perro.','Hai un cane.','Tu as un chien.')],
          ['I','have','a break', L8('Szünetem van.','Am pauză.','Ich habe Pause.','У мене перерва.','عندي استراحة.','Tengo un descanso.','Ho una pausa.','J\'ai une pause.')] ] }
  ];
  KZ_SETS.en = { pron, wm, words, low:false, langs:['hu','ro','de','uk','ar','es','it','fr'] };
})();
