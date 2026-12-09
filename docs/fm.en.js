// Okoling – angol szintfelmérő: 5 szöveg ugyanazokra a szintekre, mint a német (0–1 · 3–4 · 6 · 7–8 · 9–10),
// általános témák (nem konyha), minden szövegben egy-egy kitalált szó (aki „ismeri”, túlbecsüli magát).
// FM_CHK: a gyors ellenőrző kérdések jelentései az összes lehetséges anyanyelven (angolt tanulónak nem angol az anyanyelve).
'use strict';
window.FM_PACKS = window.FM_PACKS || {};
(() => {
  const L8 = (hu, ro, de, uk, ar, es, it, fr) => ({ hu, ro, de, uk, ar, es, it, fr });
  FM_PACKS.en = {
    texts:[
      // 1. – 0–1. szint: bemutatkozás, otthon, napirend, csak jelen idő
      'Hello! I am Anna. I come from London. I live in a small flat. Today I have time. I drink coffee and eat bread. My friend is nice. We go to the park at ten o\'clock. In the evening I cook at home.',
      // 2. – 3–4. szint: múlt idő, rendhagyó igék, because/that, módbeli igék
      'Yesterday was a long day because my daughter was ill. In the morning I had to get up early and take her to the doctor. After that I tidied the flat and cooked dinner. My brother said that he is free at the weekend. In the afternoon we went for a walk together, and I bought some flimbers for the kitchen. In the evening I was very tired, but happy.',
      // 3. – kb. 6. szint: mellékmondatok, feltételes mód, szenvedő szerkezet, present perfect
      'Since I moved to England, I have been trying to communicate better in everyday life. If I had more time, I would attend a language course in the evenings. At the last meeting, new working hours were discussed, which will apply from next month and should also affect the drobble. Although I didn\'t understand everything, I managed to express my opinion. My colleagues seemed surprised that I had prepared so well.',
      // 4. – kb. 7–8. szint: általános közélet, összetett mondatok
      'More and more people are moving from the countryside to the city, even though rents there are considerably higher. Many are hoping for better job opportunities and a wider range of leisure activities. However, residents increasingly complain about noise, traffic, strevel and a lack of green spaces. The local council is therefore planning to convert empty buildings into affordable housing. Critics doubt whether these measures will be sufficient in the long run.',
      // 5. – kb. 9–10. szint: hivatalos, sűrű, elvont
      'In view of rising energy costs, the management is considering bringing forward planned investments in more efficient equipment. Provided that the funding applications are approved in time, the changeover could be implemented as early as next quarter. Critics, however, point out that the long-term implications for the workforce have been insufficiently assessed, and that the proposed glandery schemes lack transparency. A final decision is not expected before the board convenes in spring.'
    ],
    names:{ Anna:1, London:1, England:1 },
    fakes:{ flimbers:1, drobble:1, strevel:1, glandery:1 },
    chk:{
      live:L8('lakom','locuiesc','wohne','живу','أسكن','vivo','abito','habite'), drink:L8('iszom','beau','trinke','п\'ю','أشرب','bebo','bevo','bois'),
      nice:L8('kedves','drăguț','nett','милий','لطيف','simpático','gentile','gentil'), evening:L8('este','seară','Abend','вечір','مساء','tarde, noche','sera','soir'),
      time:L8('idő','timp','Zeit','час','وقت','tiempo','tempo','temps'), small:L8('kicsi','mic','klein','маленький','صغير','pequeño','piccolo','petit'),
      ill:L8('beteg','bolnav','krank','хворий','مريض','enfermo','malato','malade'), early:L8('korán','devreme','früh','рано','مبكرًا','temprano','presto','tôt'),
      tidied:L8('rendet rakott','a făcut ordine','aufgeräumt','прибрав','رتّب','ordenó','ha riordinato','a rangé'), cooked:L8('főzött','a gătit','gekocht','приготував','طبخ','cocinó','ha cucinato','a cuisiné'),
      bought:L8('vett','a cumpărat','gekauft','купив','اشترى','compró','ha comprato','a acheté'), tired:L8('fáradt','obosit','müde','втомлений','متعب','cansado','stanco','fatigué'),
      communicate:L8('kommunikálni','a comunica','sich verständigen','спілкуватися','التواصل','comunicarse','comunicare','communiquer'), attend:L8('járni (pl. tanfolyamra)','a frecventa','besuchen (Kurs)','відвідувати','حضور','asistir','frequentare','suivre (un cours)'),
      meeting:L8('megbeszélés','ședință','Besprechung','нарада','اجتماع','reunión','riunione','réunion'), apply:L8('érvényes lenni','a se aplica','gelten','діяти','يسري','aplicarse','valere','s\'appliquer'),
      express:L8('kifejezni','a exprima','äußern','висловити','التعبير','expresar','esprimere','exprimer'), surprised:L8('meglepett','surprins','überrascht','здивований','متفاجئ','sorprendido','sorpreso','surpris'),
      considerably:L8('jelentősen','semnificativ','deutlich','значно','بشكل كبير','considerablemente','notevolmente','considérablement'), increasingly:L8('egyre inkább','din ce în ce mai mult','zunehmend','дедалі більше','بشكل متزايد','cada vez más','sempre più','de plus en plus'),
      complain:L8('panaszkodnak','se plâng','klagen','скаржаться','يشتكون','se quejan','si lamentano','se plaignent'), council:L8('önkormányzat','consiliul local','Gemeinde','міська рада','المجلس المحلي','ayuntamiento','comune','conseil municipal'),
      affordable:L8('megfizethető','accesibil (ca preț)','bezahlbar','доступний (за ціною)','بأسعار معقولة','asequible','accessibile','abordable'), measures:L8('intézkedések','măsuri','Maßnahmen','заходи','إجراءات','medidas','misure','mesures'),
      considering:L8('fontolgatja','ia în considerare','erwägt','розглядає','تفكّر في','está considerando','sta valutando','envisage'), approved:L8('jóváhagyva','aprobat','genehmigt','схвалений','موافق عليه','aprobado','approvato','approuvé'),
      implemented:L8('megvalósítva','pus în practică','umgesetzt','впроваджений','منفَّذ','implementado','attuato','mis en œuvre'), implications:L8('következmények','implicații','Auswirkungen','наслідки','تداعيات','implicaciones','implicazioni','implications'),
      insufficiently:L8('elégtelenül','insuficient','unzureichend','недостатньо','بشكل غير كافٍ','insuficientemente','insufficientemente','insuffisamment'), convenes:L8('összeül','se întrunește','tritt zusammen','збирається','ينعقد','se reúne','si riunisce','se réunit')
    }
  };
})();
