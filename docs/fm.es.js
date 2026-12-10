// Okoling – spanyol szintfelmérő: 5 szöveg ugyanazokra a szintekre, mint a német és az angol (0–1 · 3–4 · 6 · 7–8 · 9–10),
// általános témák, minden szövegben egy-egy kitalált szó (aki „ismeri”, túlbecsüli magát).
// chk: a gyors ellenőrző kérdések jelentései az összes lehetséges anyanyelven (spanyolt tanulónak nem spanyol az anyanyelve).
'use strict';
window.FM_PACKS = window.FM_PACKS || {};
(() => {
  const L8 = (hu, ro, de, uk, ar, en, it, fr) => ({ hu, ro, de, uk, ar, en, it, fr });
  FM_PACKS.es = {
    texts:[
      // 1. – 0–1. szint: bemutatkozás, otthon, napirend, csak jelen idő
      '¡Hola! Me llamo Lucía y soy de Valencia. Vivo en un piso pequeño. Hoy tengo tiempo. Bebo café y como pan. Mi amiga es muy simpática. Vamos al parque a las diez. Por la noche cocino en casa.',
      // 2. – 3–4. szint: múlt idő (indefinido), ser/estar, porque, tener que
      'Ayer fue un día largo porque mi hija estaba enferma. Por la mañana tuve que levantarme temprano y llevarla al médico. Después limpié el piso y preparé la cena. Mi hermano me dijo que está libre el fin de semana. Por la tarde dimos un paseo juntos y compré unos grelmos para la cocina. Por la noche estaba muy cansada, pero contenta.',
      // 3. – kb. 6. szint: pretérito perfecto, feltételes mód, subjuntivo, mellékmondatok
      'Desde que vivo en España, he intentado comunicarme mejor en la vida diaria. Si tuviera más tiempo, asistiría a un curso de idiomas por las tardes. En la última reunión se habló de los nuevos horarios, que entrarán en vigor el mes que viene y que también afectarán al trondo. Aunque no lo entendí todo, conseguí expresar mi opinión. A mis compañeros les sorprendió que me hubiera preparado tan bien.',
      // 4. – kb. 7–8. szint: közélet, összetett mondatok
      'Cada vez más personas se mudan del campo a la ciudad, aunque allí los alquileres son bastante más altos. Muchos esperan encontrar mejores oportunidades laborales y una oferta de ocio más amplia. Sin embargo, los vecinos se quejan cada vez más del ruido, del tráfico, del brosel y de la falta de zonas verdes. Por eso el ayuntamiento planea convertir edificios vacíos en viviendas asequibles. Los críticos dudan de que estas medidas sean suficientes a largo plazo.',
      // 5. – kb. 9–10. szint: hivatalos, sűrű, elvont
      'Ante el aumento de los costes energéticos, la dirección se plantea adelantar las inversiones previstas en equipos más eficientes. Siempre que las solicitudes de financiación se aprueben a tiempo, el cambio podría llevarse a cabo ya en el próximo trimestre. Los críticos, no obstante, advierten de que las repercusiones a largo plazo para la plantilla no se han evaluado lo suficiente y de que los planes de glanderia propuestos carecen de transparencia. No se espera una decisión definitiva antes de que el consejo se reúna en primavera.'
    ],
    names:{ 'Lucía':1, Valencia:1, 'España':1 },
    fakes:{ grelmos:1, trondo:1, brosel:1, glanderia:1 },
    chk:{
      Vivo:L8('lakom','locuiesc','wohne','живу','أسكن','I live','abito','habite'), Bebo:L8('iszom','beau','trinke','п\'ю','أشرب','I drink','bevo','bois'),
      'simpática':L8('kedves','drăguță','nett','мила','لطيفة','nice','simpatica','sympathique'), noche:L8('éjszaka, este','noapte, seară','Nacht, Abend','ніч, вечір','ليل','night, evening','notte, sera','nuit, soir'),
      tiempo:L8('idő','timp','Zeit','час','وقت','time','tempo','temps'), 'pequeño':L8('kicsi','mic','klein','маленький','صغير','small','piccolo','petit'),
      enferma:L8('beteg','bolnavă','krank','хвора','مريضة','ill','malata','malade'), temprano:L8('korán','devreme','früh','рано','مبكرًا','early','presto','tôt'),
      'limpié':L8('kitakarítottam','am făcut curat','ich habe geputzt','я прибрала','نظّفتُ','I cleaned','ho pulito','j\'ai nettoyé'), 'preparé':L8('elkészítettem','am pregătit','ich habe zubereitet','я приготувала','حضّرتُ','I prepared','ho preparato','j\'ai préparé'),
      'compré':L8('vettem','am cumpărat','ich habe gekauft','я купила','اشتريتُ','I bought','ho comprato','j\'ai acheté'), cansada:L8('fáradt','obosită','müde','втомлена','متعبة','tired','stanca','fatiguée'),
      comunicarme:L8('megértetni magam','să comunic','mich verständigen','спілкуватися','التواصل','to communicate','comunicare','communiquer'), 'asistiría':L8('járnék (pl. tanfolyamra)','aș frecventa','ich würde besuchen','я б відвідувала','كنتُ سأحضر','I would attend','frequenterei','j\'assisterais'),
      'reunión':L8('megbeszélés','ședință','Besprechung','нарада','اجتماع','meeting','riunione','réunion'), 'afectarán':L8('érinteni fogják','vor afecta','werden betreffen','вплинуть','ستؤثّر','will affect','influenzeranno','affecteront'),
      expresar:L8('kifejezni','a exprima','äußern','висловити','التعبير','to express','esprimere','exprimer'), 'sorprendió':L8('meglepte','a surprins','überraschte','здивувало','فاجأ','surprised','sorprese','a surpris'),
      bastante:L8('elég, eléggé','destul de','ziemlich','досить','إلى حدّ كبير','quite','abbastanza','assez'), 'quejan':L8('panaszkodnak','se plâng','klagen','скаржаться','يشتكون','complain','si lamentano','se plaignent'),
      ayuntamiento:L8('önkormányzat','primăria','Gemeinde','міська рада','البلدية','town council','comune','mairie'), asequibles:L8('megfizethető','accesibile (ca preț)','bezahlbar','доступні','بأسعار معقولة','affordable','accessibili','abordables'),
      medidas:L8('intézkedések','măsuri','Maßnahmen','заходи','إجراءات','measures','misure','mesures'), 'plantea':L8('fontolgatja','ia în considerare','erwägt','розглядає','تفكّر في','is considering','valuta','envisage'),
      aprueben:L8('jóváhagyják','sunt aprobate','genehmigt werden','схвалять','يُوافَق عليها','are approved','vengano approvate','soient approuvées'), repercusiones:L8('következmények','repercusiuni','Auswirkungen','наслідки','تداعيات','repercussions','ripercussioni','répercussions'),
      plantilla:L8('munkatársak, személyzet','personal','Belegschaft','персонал','الموظفون','workforce','personale','personnel'), carecen:L8('híján vannak','le lipsește','fehlt es an','бракує','تفتقر','lack','mancano','manquent')
    }
  };
})();
