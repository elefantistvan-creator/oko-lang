// Okoling – francia szintfelmérő: 5 szöveg ugyanazokra a szintekre, mint a többi nyelvnél (0–1 · 3–4 · 6 · 7–8 · 9–10),
// általános témák, minden szövegben egy-egy kitalált szó (aki „ismeri”, túlbecsüli magát).
// chk: a gyors ellenőrző kérdések jelentései az összes lehetséges anyanyelven (franciát tanulónak nem francia az anyanyelve).
// A chk kulcsai pontosan úgy, ahogy a szövegben állnak (kis- és nagybetű is számít); aposztrófos alakot (j'habite) nem kérdezünk.
'use strict';
window.FM_PACKS = window.FM_PACKS || {};
(() => {
  const L8 = (hu, ro, de, uk, ar, en, es, it) => ({ hu, ro, de, uk, ar, en, es, it });
  FM_PACKS.fr = {
    texts:[
      // 1. – 0–1. szint: bemutatkozás, otthon, napirend, csak jelen idő
      'Bonjour, je m\'appelle Léa et je suis de Lyon. Je vis dans un petit appartement. Aujourd\'hui, j\'ai le temps. Je bois un café et je mange du pain. Mon amie est très sympa. Nous allons au parc à dix heures. Le soir, je cuisine à la maison.',
      // 2. – 3–4. szint: passé composé (avoir/être), parce que, devoir
      'Hier, c\'était une longue journée parce que ma fille était malade. Le matin, j\'ai dû me lever tôt pour l\'emmener chez le médecin. Ensuite, j\'ai nettoyé l\'appartement et j\'ai préparé le dîner. Mon frère m\'a dit qu\'il est libre ce week-end. L\'après-midi, nous nous sommes promenés ensemble et j\'ai acheté des gromblets pour la cuisine. Le soir, j\'étais très fatiguée, mais contente.',
      // 3. – kb. 6. szint: feltételes mód, subjonctif, mellékmondatok
      'Depuis que je vis en France, j\'essaie de mieux communiquer dans la vie quotidienne. Si j\'avais plus de temps, je suivrais un cours de langue le soir. Lors de la dernière réunion, on a parlé des nouveaux horaires, qui entreront en vigueur le mois prochain et qui concerneront aussi la trévole. Même si je n\'ai pas tout compris, j\'ai réussi à exprimer mon avis. Mes collègues ont été surpris que je me sois aussi bien préparée.',
      // 4. – kb. 7–8. szint: közélet, összetett mondatok
      'De plus en plus de personnes quittent la campagne pour la ville, même si les loyers y sont nettement plus élevés. Beaucoup espèrent trouver de meilleures possibilités d\'emploi et une offre de loisirs plus variée. Cependant, les habitants se plaignent de plus en plus du bruit, de la circulation, du farnelage et du manque d\'espaces verts. C\'est pourquoi la mairie prévoit de transformer des bâtiments vides en logements abordables. Les critiques doutent que ces mesures soient suffisantes à long terme.',
      // 5. – kb. 9–10. szint: hivatalos, sűrű, elvont
      'Face à la hausse des coûts énergétiques, la direction envisage d\'avancer les investissements prévus dans des équipements plus performants. À condition que les demandes de financement soient approuvées à temps, la transition pourrait être réalisée dès le prochain trimestre. Les détracteurs soulignent toutefois que les répercussions à long terme sur le personnel n\'ont pas été suffisamment évaluées et que les dispositifs de glanderie proposés manquent de transparence. Aucune décision définitive n\'est attendue avant la réunion du conseil au printemps.'
    ],
    names:{ 'Léa':1, Lyon:1, France:1 },
    fakes:{ gromblets:1, 'trévole':1, farnelage:1, glanderie:1 },
    chk:{
      vis:L8('élek, lakom','trăiesc, locuiesc','lebe, wohne','живу','أعيش','live','vivo','vivo'), bois:L8('iszom','beau','trinke','п\'ю','أشرب','drink','bebo','bevo'),
      sympa:L8('kedves, rokonszenves','drăguță','nett','мила','لطيفة','nice','simpática','simpatica'), soir:L8('este','seară','Abend','вечір','مساء','evening','tarde, noche','sera'),
      temps:L8('idő','timp','Zeit','час','وقت','time','tiempo','tempo'), petit:L8('kicsi','mic','klein','маленький','صغير','small','pequeño','piccolo'),
      malade:L8('beteg','bolnavă','krank','хвора','مريضة','ill','enferma','malata'), 'tôt':L8('korán','devreme','früh','рано','مبكرًا','early','temprano','presto'),
      'nettoyé':L8('kitakarítottam','am făcut curat','geputzt','прибрала','نظّفتُ','cleaned','limpiado','pulito'), 'préparé':L8('elkészítettem','am pregătit','zubereitet','приготувала','حضّرتُ','prepared','preparado','preparato'),
      'acheté':L8('vettem','am cumpărat','gekauft','купила','اشتريتُ','bought','comprado','comprato'), 'fatiguée':L8('fáradt','obosită','müde','втомлена','متعبة','tired','cansada','stanca'),
      communiquer:L8('kommunikálni, megértetni magam','a comunica','sich verständigen','спілкуватися','التواصل','to communicate','comunicarme','comunicare'), suivrais:L8('járnék (pl. tanfolyamra)','aș urma','ich würde besuchen','я б відвідувала','كنتُ سأتابع','I would take (a course)','seguiría','frequenterei'),
      'réunion':L8('megbeszélés','ședință','Besprechung','нарада','اجتماع','meeting','reunión','riunione'), concerneront:L8('érinteni fogják','vor privi','werden betreffen','стосуватимуться','ستشمل','will concern','afectarán','riguarderanno'),
      exprimer:L8('kifejezni','a exprima','äußern','висловити','التعبير عن','to express','expresar','esprimere'), surpris:L8('meglepődtek','surprinși','überrascht','здивовані','متفاجئون','surprised','sorprendidos','sorpresi'),
      nettement:L8('jóval, jelentősen','considerabil','deutlich','значно','بكثير','considerably','bastante','decisamente'), plaignent:L8('panaszkodnak','se plâng','klagen','скаржаться','يشتكون','complain','se quejan','si lamentano'),
      mairie:L8('önkormányzat, polgármesteri hivatal','primăria','Gemeinde, Rathaus','мерія','البلدية','town hall','ayuntamiento','comune'), abordables:L8('megfizethető','accesibile (ca preț)','bezahlbar','доступні','بأسعار معقولة','affordable','asequibles','accessibili'),
      mesures:L8('intézkedések','măsuri','Maßnahmen','заходи','إجراءات','measures','medidas','misure'), envisage:L8('fontolgatja','ia în considerare','erwägt','розглядає','تدرس','is considering','se plantea','valuta'),
      'approuvées':L8('jóváhagyva','aprobate','genehmigt','схвалені','موافق عليها','approved','aprobadas','approvate'), 'répercussions':L8('következmények','repercusiuni','Auswirkungen','наслідки','تداعيات','repercussions','repercusiones','ripercussioni'),
      personnel:L8('munkatársak, személyzet','personal','Belegschaft','персонал','الموظفون','staff','plantilla','personale'), manquent:L8('hiányzik belőlük','le lipsește','fehlt es an','бракує','تفتقر','lack','carecen','mancano')
    }
  };
})();
