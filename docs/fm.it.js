// Okoling – olasz szintfelmérő: 5 szöveg ugyanazokra a szintekre, mint a többi nyelvnél (0–1 · 3–4 · 6 · 7–8 · 9–10),
// általános témák, minden szövegben egy-egy kitalált szó (aki „ismeri”, túlbecsüli magát).
// chk: a gyors ellenőrző kérdések jelentései az összes lehetséges anyanyelven (olaszt tanulónak nem olasz az anyanyelve).
// A chk kulcsai pontosan úgy, ahogy a szövegben állnak (kis- és nagybetű is számít).
'use strict';
window.FM_PACKS = window.FM_PACKS || {};
(() => {
  const L8 = (hu, ro, de, uk, ar, en, es, fr) => ({ hu, ro, de, uk, ar, en, es, fr });
  FM_PACKS.it = {
    texts:[
      // 1. – 0–1. szint: bemutatkozás, otthon, napirend, csak jelen idő
      'Ciao! Mi chiamo Giulia e sono di Bologna. Abito in un piccolo appartamento. Oggi ho tempo. Bevo un caffè e mangio pane. La mia amica è molto simpatica. Andiamo al parco alle dieci. La sera cucino a casa.',
      // 2. – 3–4. szint: passato prossimo, essere/avere segédige, perché, dovere
      'Ieri è stata una giornata lunga perché mia figlia era malata. La mattina mi sono dovuta alzare presto per portarla dal medico. Poi ho pulito l\'appartamento e ho preparato la cena. Mio fratello mi ha detto che è libero nel fine settimana. Il pomeriggio abbiamo fatto una passeggiata insieme e ho comprato dei grombi per la cucina. La sera ero molto stanca, ma contenta.',
      // 3. – kb. 6. szint: feltételes mód, congiuntivo, mellékmondatok
      'Da quando vivo in Italia, cerco di comunicare meglio nella vita di tutti i giorni. Se avessi più tempo, frequenterei un corso di lingua la sera. All\'ultima riunione si è parlato dei nuovi orari, che entreranno in vigore il mese prossimo e che riguarderanno anche la trevola. Anche se non ho capito tutto, sono riuscita a esprimere la mia opinione. I miei colleghi sono rimasti sorpresi che mi fossi preparata così bene.',
      // 4. – kb. 7–8. szint: közélet, összetett mondatok
      'Sempre più persone si trasferiscono dalla campagna in città, anche se lì gli affitti sono decisamente più alti. Molti sperano di trovare migliori opportunità di lavoro e un\'offerta di tempo libero più ampia. Tuttavia gli abitanti si lamentano sempre di più del rumore, del traffico, dello sfarnello e della mancanza di aree verdi. Per questo il comune intende trasformare gli edifici vuoti in alloggi a prezzi accessibili. I critici dubitano che queste misure siano sufficienti a lungo termine.',
      // 5. – kb. 9–10. szint: hivatalos, sűrű, elvont
      'Alla luce dell\'aumento dei costi energetici, la direzione valuta la possibilità di anticipare gli investimenti previsti in impianti più efficienti. A condizione che le richieste di finanziamento vengano approvate in tempo, il passaggio potrebbe essere realizzato già nel prossimo trimestre. I critici, tuttavia, fanno notare che le ripercussioni a lungo termine sul personale non sono state valutate a sufficienza e che i piani di glandreria proposti mancano di trasparenza. Una decisione definitiva non è attesa prima che il consiglio si riunisca in primavera.'
    ],
    names:{ Giulia:1, Bologna:1, Italia:1 },
    fakes:{ grombi:1, trevola:1, sfarnello:1, glandreria:1 },
    chk:{
      Abito:L8('lakom','locuiesc','ich wohne','я живу','أسكن','I live','vivo','j\'habite'), Bevo:L8('iszom','beau','ich trinke','я п\'ю','أشرب','I drink','bebo','je bois'),
      simpatica:L8('kedves','drăguță','nett','мила','لطيفة','nice','simpática','sympathique'), sera:L8('este','seară','Abend','вечір','مساء','evening','tarde, noche','soir'),
      tempo:L8('idő','timp','Zeit','час','وقت','time','tiempo','temps'), piccolo:L8('kicsi','mic','klein','маленький','صغير','small','pequeño','petit'),
      malata:L8('beteg','bolnavă','krank','хвора','مريضة','ill','enferma','malade'), presto:L8('korán','devreme','früh','рано','مبكرًا','early','temprano','tôt'),
      pulito:L8('kitakarítottam','am făcut curat','geputzt','прибрала','نظّفتُ','cleaned','limpiado','nettoyé'), preparato:L8('elkészítettem','am pregătit','zubereitet','приготувала','حضّرتُ','prepared','preparado','préparé'),
      comprato:L8('vettem','am cumpărat','gekauft','купила','اشتريتُ','bought','comprado','acheté'), stanca:L8('fáradt','obosită','müde','втомлена','متعبة','tired','cansada','fatiguée'),
      comunicare:L8('kommunikálni, megértetni magam','a comunica','sich verständigen','спілкуватися','التواصل','to communicate','comunicarme','communiquer'), frequenterei:L8('járnék (pl. tanfolyamra)','aș frecventa','ich würde besuchen','я б відвідувала','كنتُ سأحضر','I would attend','asistiría','je suivrais'),
      riunione:L8('megbeszélés','ședință','Besprechung','нарада','اجتماع','meeting','reunión','réunion'), 'riguarderanno':L8('érinteni fogják','vor privi, vor afecta','werden betreffen','стосуватимуться','ستشمل','will concern','afectarán','concerneront'),
      esprimere:L8('kifejezni','a exprima','äußern','висловити','التعبير عن','to express','expresar','exprimer'), sorpresi:L8('meglepődtek','surprinși','überrascht','здивовані','متفاجئون','surprised','sorprendidos','surpris'),
      decisamente:L8('jóval, határozottan','considerabil','deutlich','значно','بكثير','considerably','bastante','nettement'), lamentano:L8('panaszkodnak','se plâng','klagen','скаржаться','يشتكون','complain','se quejan','se plaignent'),
      comune:L8('önkormányzat','primăria','Gemeinde','міська рада','البلدية','town council','ayuntamiento','mairie'), accessibili:L8('megfizethető','accesibile (ca preț)','bezahlbar','доступні','بأسعار معقولة','affordable','asequibles','abordables'),
      misure:L8('intézkedések','măsuri','Maßnahmen','заходи','إجراءات','measures','medidas','mesures'), valuta:L8('fontolgatja, mérlegeli','ia în considerare','erwägt','розглядає','تدرس','is considering','se plantea','envisage'),
      approvate:L8('jóváhagyva','aprobate','genehmigt','схвалені','موافق عليها','approved','aprobadas','approuvées'), ripercussioni:L8('következmények','repercusiuni','Auswirkungen','наслідки','تداعيات','repercussions','repercusiones','répercussions'),
      personale:L8('munkatársak, személyzet','personal','Belegschaft','персонал','الموظفون','staff','plantilla','personnel'), mancano:L8('hiányzik belőlük','le lipsește','fehlt es an','бракує','تفتقر','lack','carecen','manquent')
    }
  };
})();
