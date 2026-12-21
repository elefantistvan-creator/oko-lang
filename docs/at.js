// Osztrák szavak (csak tájékoztató): a németországi szó mellé kicsiben az osztrák változat – az új szónál és a Szótárban.
// Csak német tanult nyelvnél, a beállításokban bekapcsolva (S.at). Számonkérés nincs. Kulcs: wKey (névelő nélkül, kisbetű).
const AT_W = {
  // konyha, étel
  'kartoffel':'Erdapfel (Erdäpfel)', 'kartoffeln':'Erdäpfel', 'kartoffelsalat':'Erdäpfelsalat', 'kartoffelpüree':'Erdäpfelpüree',
  'tomate':'Paradeiser', 'tomaten':'Paradeiser', 'sahne':'Obers', 'schlagsahne':'Schlagobers', 'saure sahne':'Sauerrahm',
  'quark':'Topfen', 'brötchen':'Semmel', 'blumenkohl':'Karfiol', 'aprikose':'Marille', 'pflaume':'Zwetschke',
  'meerrettich':'Kren', 'rosenkohl':'Kohlsprossen', 'hackfleisch':'Faschiertes', 'frikadelle':'Fleischlaibchen',
  'pfannkuchen':'Palatschinke', 'mais':'Kukuruz', 'johannisbeere':'Ribisel', 'rote bete':'Rote Rübe',
  'grüne bohnen':'Fisolen', 'pilz':'Schwammerl', 'pilze':'Schwammerl', 'pfifferling':'Eierschwammerl',
  'aubergine':'Melanzani', 'hähnchen':'Hendl', 'brathähnchen':'Brathendl', 'möhre':'Karotte', 'rührei':'Eierspeise',
  'kloß':'Knödel', 'puderzucker':'Staubzucker', 'hefe':'Germ', 'paniermehl':'Semmelbrösel', 'feldsalat':'Vogerlsalat',
  'kopfsalat':'Häuptelsalat', 'würstchen':'Würstel', 'wiener würstchen':'Frankfurter', 'schweinebraten':'Schweinsbraten',
  'weißkohl':'Weißkraut', 'rotkohl':'Blaukraut', 'kohl':'Kraut', 'bonbon':'Zuckerl', 'hörnchen':'Kipferl',
  'berliner':'Krapfen', 'plätzchen':'Kekse', 'imbiss':'Jause', 'zwischenmahlzeit':'Jause', 'pausenbrot':'Jausenbrot',
  'abendessen':'Nachtmahl (auch: Abendessen)', 'tasse':'Häferl (Becher)', 'becher':'Häferl', 'sprudel':'Mineral (Mineralwasser)',
  'schorle':'Gspritzter', 'limonade':'Kracherl', 'brühe':'Suppe', 'speisekammer':'Speis', 'kühlschrank':'Kühlschrank (umgangssprachlich: Eiskasten)',
  // haztartás, lakás
  'spüle':'Abwasch', 'spülbecken':'Abwasch', 'spülen':'abwaschen (Geschirr)', 'abspülen':'abwaschen', 'lappen':'Fetzen',
  'putzlappen':'Putzfetzen', 'eimer':'Kübel', 'mülleimer':'Mistkübel', 'abfalleimer':'Mistkübel', 'müll':'Mist',
  'kehrblech':'Mistschaufel', 'fegen':'kehren', 'schrank':'Kasten', 'kleiderschrank':'Kleiderkasten', 'stuhl':'Sessel',
  'sessel':'Fauteuil', 'kissen':'Polster', 'bettdecke':'Tuchent (Decke)', 'schublade':'Lade', 'treppe':'Stiege',
  'fahrstuhl':'Lift', 'aufzug':'Lift', 'tischdecke':'Tischtuch', 'hausschuhe':'Patschen', 'tüte':'Sackerl',
  'plastiktüte':'Plastiksackerl', 'klebeband':'Tixo', 'tesafilm':'Tixo', 'reißverschluss':'Zipp', 'mütze':'Haube',
  'schornstein':'Rauchfang', 'nebenkosten':'Betriebskosten', 'hausmeister':'Hausbesorger (auch: Hausmeister)',
  // emberek, szakmák, hivatal
  'junge':'Bub', 'kumpel':'Haberer', 'klempner':'Installateur', 'fleischer':'Fleischhauer', 'metzger':'Fleischhauer',
  'schornsteinfeger':'Rauchfangkehrer', 'schreiner':'Tischler', 'rentner':'Pensionist', 'rente':'Pension',
  'krankenhaus':'Spital (auch: Krankenhaus)', 'arztpraxis':'Ordination', 'praxis':'Ordination', 'sprechstunde':'Ordination(szeit)',
  'erkältung':'Verkühlung', 'erkälten':'verkühlen (sich)', 'arbeitsamt':'AMS', 'jobcenter':'AMS', 'meldebescheinigung':'Meldezettel',
  'steuererklärung':'Arbeitnehmerveranlagung (für Angestellte)', 'geldautomat':'Bankomat', 'bankkarte':'Bankomatkarte', 'ec-karte':'Bankomatkarte',
  'fahrkarte':'Fahrschein (auch: Fahrkarte)',
  // iskola
  'abitur':'Matura', 'grundschule':'Volksschule', 'klassenarbeit':'Schularbeit', 'federmäppchen':'Federpennal',
  // utca, helyek
  'bürgersteig':'Gehsteig', 'kneipe':'Beisl', 'gaststätte':'Gasthaus', 'kiosk':'Trafik (Tabak, Zeitungen)',
  // idő
  'januar':'Jänner', 'februar':'Feber (seltener)', 'dieses jahr':'heuer', 'sonnabend':'Samstag',
  // köszönés, mindennapi szavak
  'hallo':'Servus / Grüß dich', 'tschüss':'Servus / Baba', 'guten tag':'Grüß Gott', 'gucken':'schauen',
  'ohrfeige':'Watschen', 'weihnachtsmann':'Christkind (bringt die Geschenke)'
};
function atWord(w){ if(!(typeof IS_DE !== 'undefined' && IS_DE) || !S.at) return ''; const k = wKey(w); return AT_W[k] || ''; }
// kicsi, tájékoztató jelölés a szó mellé (zászló + osztrák szó)
function atTag(w){ const a = atWord(w); return a ? ` <span class="atw" title="${T('Ausztriában')}">🇦🇹 ${esc(a)}</span>` : ''; }
