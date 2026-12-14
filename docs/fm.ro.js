// Okoling – román szintfelmérő: 5 szöveg ugyanazokra a szintekre (0–1 · 3–4 · 6 · 7–8 · 9–10), mindegyikben egy kitalált szóval.
// chk: a gyors ellenőrző kérdések jelentései az összes lehetséges anyanyelven (románt tanulónak nem román az anyanyelve).
// A chk kulcsai pontosan úgy írva, ahogy a szövegben állnak (kis- és nagybetű számít).
'use strict';
window.FM_PACKS = window.FM_PACKS || {};
(() => {
  const L8 = (hu, de, uk, ar, en, es, it, fr) => ({ hu, de, uk, ar, en, es, it, fr });
  FM_PACKS.ro = {
    texts:[
      // 1. – 0–1. szint: bemutatkozás, otthon, csak jelen idő
      'Bună! Mă numesc Ana și sunt din Cluj. Locuiesc într-un apartament mic. Azi am timp. Beau o cafea și mănânc pâine. Prietena mea este foarte simpatică. Mergem în parc la zece. Seara gătesc acasă.',
      // 2. – 3–4. szint: perfect compus, a trebui să, pentru că
      'Ieri a fost o zi lungă, pentru că fiica mea era bolnavă. Dimineața a trebuit să mă trezesc devreme și să o duc la doctor. După aceea am făcut curat în casă și am pregătit cina. Fratele meu mi-a spus că este liber în weekend. După-amiază ne-am plimbat împreună și am cumpărat niște gârnăre pentru bucătărie. Seara eram foarte obosită, dar mulțumită.',
      // 3. – kb. 6. szint: feltételes mód, să + kötőmód, mellékmondatok
      'De când locuiesc în România, încerc să mă descurc mai bine în viața de zi cu zi. Dacă aș avea mai mult timp, aș urma un curs de limbă seara. La ultima ședință s-a vorbit despre noul program, care va intra în vigoare luna viitoare și care va afecta și trănela. Deși nu am înțeles tot, am reușit să-mi spun părerea. Colegii mei au fost surprinși că m-am pregătit atât de bine.',
      // 4. – kb. 7–8. szint: közélet, összetett mondatok
      'Tot mai mulți oameni se mută de la sat la oraș, deși acolo chiriile sunt mult mai mari. Mulți speră să găsească oportunități mai bune de muncă și o ofertă de timp liber mai bogată. Totuși, locuitorii se plâng tot mai des de zgomot, de trafic, de bursel și de lipsa spațiilor verzi. De aceea, primăria plănuiește să transforme clădirile goale în locuințe accesibile. Criticii se îndoiesc că aceste măsuri vor fi suficiente pe termen lung.',
      // 5. – kb. 9–10. szint: hivatalos, sűrű, elvont
      'Având în vedere creșterea costurilor energetice, conducerea ia în considerare devansarea investițiilor planificate în echipamente mai eficiente. Cu condiția ca cererile de finanțare să fie aprobate la timp, schimbarea ar putea fi realizată încă din trimestrul următor. Criticii avertizează însă că efectele pe termen lung asupra personalului nu au fost evaluate suficient și că planurile de glanderie propuse nu sunt transparente. O decizie definitivă nu este așteptată înainte ca consiliul să se întrunească în primăvară.'
    ],
    names:{ Ana:1, Cluj:1, 'România':1 },
    fakes:{ 'gârnăre':1, 'trănela':1, bursel:1, glanderie:1 },
    chk:{
      Locuiesc:L8('lakom','ich wohne','живу','أسكن','I live','vivo','abito','j\'habite'), Beau:L8('iszom','ich trinke','п\'ю','أشرب','I drink','bebo','bevo','je bois'),
      'simpatică':L8('kedves','nett','мила','لطيفة','nice','simpática','simpatica','sympathique'), Seara:L8('este','am Abend','увечері','في المساء','in the evening','por la noche','la sera','le soir'),
      timp:L8('idő','Zeit','час','وقت','time','tiempo','tempo','temps'), mic:L8('kicsi','klein','маленький','صغير','small','pequeño','piccolo','petit'),
      bolnavă:L8('beteg','krank','хвора','مريضة','ill','enferma','malata','malade'), devreme:L8('korán','früh','рано','مبكرًا','early','temprano','presto','tôt'),
      'făcut':L8('csinált (am făcut = csináltam)','gemacht','зробила','فعلتُ','done (I did)','hecho','fatto','fait'), 'pregătit':L8('elkészített','vorbereitet','приготувала','حضّرتُ','prepared','preparado','preparato','préparé'),
      'cumpărat':L8('vett (am cumpărat = vettem)','gekauft','купила','اشتريتُ','bought','comprado','comprato','acheté'), 'obosită':L8('fáradt','müde','втомлена','متعبة','tired','cansada','stanca','fatiguée'),
      descurc:L8('boldogulok','zurechtkommen','даю раду','أتدبّر أمري','cope','me las arreglo','me la cavo','me débrouille'), urma:L8('járnék (tanfolyamra) – aș urma','ich würde besuchen','я б відвідувала','كنتُ سأتابع','I would attend','asistiría','frequenterei','je suivrais'),
      'ședință':L8('megbeszélés','Besprechung','нарада','اجتماع','meeting','reunión','riunione','réunion'), afecta:L8('érint','betreffen','вплинути','يؤثّر','affect','afectar','influenzare','affecter'),
      'părerea':L8('a véleményem','meine Meinung','думку','رأيي','my opinion','mi opinión','la mia opinione','mon avis'), 'surprinși':L8('meglepődtek','überrascht','здивовані','متفاجئون','surprised','sorprendidos','sorpresi','surpris'),
      chiriile:L8('a lakbérek','die Mieten','оренда','الإيجارات','the rents','los alquileres','gli affitti','les loyers'), plâng:L8('panaszkodnak','klagen','скаржаться','يشتكون','complain','se quejan','si lamentano','se plaignent'),
      'primăria':L8('a polgármesteri hivatal','die Gemeinde','мерія','البلدية','the town hall','el ayuntamiento','il comune','la mairie'), accesibile:L8('megfizethető','bezahlbar','доступні','بأسعار معقولة','affordable','asequibles','accessibili','abordables'),
      'măsuri':L8('intézkedések','Maßnahmen','заходи','إجراءات','measures','medidas','misure','mesures'), devansarea:L8('előrehozatal','das Vorziehen','перенесення на раніше','التقديم','bringing forward','adelanto','anticipo','avancement'),
      aprobate:L8('jóváhagyva','genehmigt','схвалені','موافق عليها','approved','aprobadas','approvate','approuvées'), efectele:L8('a hatások','die Auswirkungen','наслідки','التأثيرات','the effects','los efectos','gli effetti','les effets'),
      personalului:L8('a személyzetnek','des Personals','персоналу','الموظفين','of the staff','del personal','del personale','du personnel'), 'întrunească':L8('összeüljön','zusammentritt','зібралася','يجتمع','convene','se reúna','si riunisca','se réunisse')
    }
  };
})();
