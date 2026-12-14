// Okoling – Olvasó, tanult nyelv: francia. 3 rövid szöveg, mint a többi nyelvnél; szótár: szó (kisbetű, írásjel, aposztróf és kötőjel nélkül, ahogy a keyOf adja) → [[magyar jelentések], szótári alak].
// Román jelentések külön (ro); a többi anyanyelven a magyar első jelentését az AI fordítja le egyszer (tx.js, index.html: readText).
// Igeidő: az 1. szöveg 2. bekezdése múlt (Hier…), a 2. szöveg végig jelen, a 3. jelen (egy passé composé-val: il a neigé).
// Írásjel: a ? ! » előtt nincs szóköz, hogy ne legyen üres szó (a francia nyomdai szokás itt eltér).
'use strict';
window.RD_T = window.RD_T || {};
(() => {
  const texts = [
  { id:1, title:'Le chat Minou', scene:'🐈 🏠 🛋 🐦',
    body:'Minou est un petit chat. Il habite avec Léa dans un appartement. Chaque matin, Léa lui donne un peu de lait. Ensuite, Minou dort sur le canapé.\n\nHier, il faisait beau. Léa a ouvert la fenêtre. Minou a sauté sur la table et il a regardé les oiseaux. Léa a ri. Le soir, ils étaient fatigués tous les deux.',
    dict:{
      minou:[['Minou (név)','minou'],''], est:[['van','-'],'être'], un:[['egy'],''], petit:[['kicsi','kis'],''], chat:[['macska','cica'],'le chat'],
      il:[['ő (hímnem)','ő','az (személytelen: il faisait)'],''], habite:[['lakik'],'habiter'], avec:[['-val / -vel','val','vel','együtt'],''], 'léa':[['Léa (név)','léa'],''],
      dans:[['-ban / -ben','ban','ben'],''], appartement:[['lakás'],'l\'appartement'], chaque:[['minden'],''], matin:[['reggel'],'le matin'], lui:[['neki'],''],
      donne:[['ad'],'donner'], peu:[['kevés','egy kis (un peu de)'],''], de:[['-ból / -ből, (mennyiség után)','ból','ből'],''], lait:[['tej'],'le lait'],
      ensuite:[['aztán','utána'],''], dort:[['alszik'],'dormir'], sur:[['-on / -en / -ra','on','en'],''], le:[['a / az (hímnemű névelő)','a','az'],''], 'canapé':[['kanapé'],'le canapé'],
      hier:[['tegnap'],''], faisait:[['volt (időjárás)','csinált'],'faire – il fait beau'], beau:[['szép (idő)','szép'],''], a:[['(múlt idő segédigéje)','van neki'],'avoir'],
      ouvert:[['kinyitotta','kinyitott'],'ouvrir'], la:[['a / az (nőnemű névelő)','a','az'],''], 'fenêtre':[['ablak'],'la fenêtre'], 'sauté':[['ugrott','felugrott'],'sauter'],
      table:[['asztal'],'la table'], et:[['és'],''], 'regardé':[['nézte','nézett'],'regarder'], les:[['a / az (többes névelő)','a','az'],''], oiseaux:[['madarak','madár'],'l\'oiseau'],
      ri:[['nevetett'],'rire'], soir:[['este'],'le soir'], ils:[['ők'],''], 'étaient':[['voltak'],'être'], 'fatigués':[['fáradtak','fáradt'],'fatigué'],
      tous:[['mind','mindketten (tous les deux)'],''], deux:[['kettő','két'],'']
    },
    ro:{ minou:['Minou (nume)','minou'], est:['este','e'], un:['un'], petit:['mic'], chat:['pisică','motan'], il:['el'], habite:['locuiește'], avec:['cu'], 'léa':['Léa (nume)','léa'],
      dans:['în'], appartement:['apartament'], chaque:['fiecare'], matin:['dimineață'], lui:['îi (lui/ei)'], donne:['dă'], peu:['puțin'], de:['de','din'], lait:['lapte'], ensuite:['apoi'],
      dort:['doarme'], sur:['pe'], le:['articol hotărât (masculin)','articol'], 'canapé':['canapea'], hier:['ieri'], faisait:['era (vremea)','făcea'], beau:['frumos'], a:['(auxiliar)','are'],
      ouvert:['a deschis'], la:['articol hotărât (feminin)','articol'], 'fenêtre':['fereastră'], 'sauté':['a sărit'], table:['masă'], et:['și'], 'regardé':['s-a uitat','a privit'],
      les:['articol (plural)'], oiseaux:['păsări','pasăre'], ri:['a râs'], soir:['seară'], ils:['ei'], 'étaient':['erau'], 'fatigués':['obosiți','obosit'], tous:['toți','amândoi'], deux:['doi'] } },
  { id:2, title:'Au marché', scene:'🧺 🍎 🍞 🍦',
    body:'Maman et Hugo vont au marché. Hugo porte un grand sac. Ils achètent des pommes, du pain et du fromage. Hugo veut une glace. Maman dit: «Pas aujourd\'hui.»\n\nÀ l\'arrêt de bus, une vieille dame attend. Elle a une boîte lourde. Hugo l\'aide. La dame sourit et lui donne un bonbon.',
    dict:{
      maman:[['anya','anyu'],'maman'], et:[['és'],''], hugo:[['Hugo (név)','hugo'],''], vont:[['mennek'],'aller'], au:[['-ba / -be (à + le)','ba','be'],'à + le'],
      'marché':[['piac'],'le marché'], porte:[['visz','cipel'],'porter'], un:[['egy'],''], grand:[['nagy'],''], sac:[['táska','szatyor'],'le sac'], ils:[['ők'],''],
      'achètent':[['vesznek','vásárolnak'],'acheter'], des:[['(néhány – többes határozatlan névelő)','néhány'],''], pommes:[['almák','alma'],'la pomme'],
      du:[['(egy kis – anyagnév előtt)','egy kis'],'de + le'], pain:[['kenyér'],'le pain'], fromage:[['sajt'],'le fromage'], veut:[['akar','szeretne'],'vouloir'],
      une:[['egy (nőnem)','egy'],''], glace:[['fagylalt','fagyi','jég'],'la glace'], dit:[['mondja','mond'],'dire'], pas:[['nem (ne … pas)','nem'],''], aujourdhui:[['ma'],'aujourd\'hui'],
      'à':[['-nál / -nél','nál','nél'],''], larrêt:[['a megálló'],'l\'arrêt'], de:[['(-hoz tartozó: arrêt de bus = buszmegálló)','-i'],''], bus:[['busz'],'le bus'],
      vieille:[['idős','öreg'],'vieux'], dame:[['hölgy','asszony'],'la dame'], attend:[['vár','várakozik'],'attendre'], elle:[['ő (nőnem)','ő'],''], a:[['van neki','neki van'],'avoir'],
      'boîte':[['doboz'],'la boîte'], lourde:[['nehéz'],'lourd'], laide:[['segít neki (l\'aide)','segít'],'aider'], la:[['a / az (nőnemű névelő)','a','az'],''],
      sourit:[['mosolyog'],'sourire'], lui:[['neki'],''], donne:[['ad'],'donner'], bonbon:[['cukorka'],'le bonbon']
    },
    ro:{ maman:['mama','mamă'], et:['și'], hugo:['Hugo (nume)','hugo'], vont:['merg'], au:['la (à + le)'], 'marché':['piață'], porte:['duce','cară'], un:['un'], grand:['mare'], sac:['geantă','sacoșă'],
      ils:['ei'], 'achètent':['cumpără'], des:['(niște)','niște'], pommes:['mere','măr'], du:['(niște)'], pain:['pâine'], fromage:['brânză'], veut:['vrea'], une:['o'], glace:['înghețată'],
      dit:['spune'], pas:['nu'], aujourdhui:['azi','astăzi'], 'à':['la'], larrêt:['stația'], de:['de'], bus:['autobuz'], vieille:['în vârstă','bătrână'], dame:['doamnă'], attend:['așteaptă'],
      elle:['ea'], a:['are'], 'boîte':['cutie'], lourde:['grea'], laide:['o ajută'], la:['articol hotărât (feminin)','articol'], sourit:['zâmbește'], lui:['îi (lui/ei)'], donne:['dă'], bonbon:['bomboană'] } },
  { id:3, title:'La première neige', scene:'❄️ ⛄ 🧤 ☕',
    body:'Le matin, Chloé regarde par la fenêtre. Tout est blanc! Il a neigé pendant la nuit. Chloé met son manteau et ses gants.\n\nDehors, Hugo et sa petite sœur font un bonhomme de neige. Chloé les aide. Plus tard, ils boivent un chocolat chaud chez la grand-mère. La grand-mère leur lit une histoire.',
    dict:{
      le:[['a / az (hímnemű névelő)','a','az'],''], matin:[['reggel'],'le matin'], 'chloé':[['Chloé (név)','chloé'],''], regarde:[['néz'],'regarder'], par:[['-on át, -on keresztül','át'],''],
      la:[['a / az (nőnemű névelő)','a','az'],''], 'fenêtre':[['ablak'],'la fenêtre'], tout:[['minden'],''], est:[['van','-'],'être'], blanc:[['fehér'],''], il:[['(személytelen: il a neigé)','ő'],''],
      a:[['(múlt idő segédigéje)'],'avoir'], 'neigé':[['havazott','esett a hó'],'neiger'], pendant:[['alatt, közben','alatt'],''], nuit:[['éjszaka','éjjel'],'la nuit'],
      met:[['felvesz','tesz'],'mettre'], son:[['az ő …-ja','-ja','-je'],''], manteau:[['kabát'],'le manteau'], et:[['és'],''], ses:[['az ő …-i','-i'],''], gants:[['kesztyűk','kesztyű'],'le gant'],
      dehors:[['kint','odakint'],''], hugo:[['Hugo (név)','hugo'],''], sa:[['az ő …-ja','-ja','-je'],''], petite:[['kicsi','kis'],'petit'], 'sœur':[['lánytestvér','húg (petite sœur)','nővér'],'la sœur'],
      font:[['csinálnak','építenek'],'faire'], un:[['egy'],''], bonhomme:[['emberke','hóember (bonhomme de neige)'],'le bonhomme'], de:[['-ból / -ből','ból','ből'],''], neige:[['hó'],'la neige'],
      les:[['őket'],''], aide:[['segít'],'aider'], plus:[['még','több'],''], tard:[['később','késő'],''], ils:[['ők'],''], boivent:[['isznak'],'boire'], chocolat:[['csokoládé','kakaó'],'le chocolat'],
      chaud:[['forró','meleg'],''], chez:[['-nál / -nél (valakinél)','nál','nél'],''], 'grandmère':[['nagymama','nagyi'],'la grand-mère'], leur:[['nekik'],''], lit:[['olvas','felolvas'],'lire'],
      une:[['egy (nőnem)','egy'],''], histoire:[['mese','történet'],'l\'histoire']
    },
    ro:{ le:['articol hotărât (masculin)','articol'], matin:['dimineață'], 'chloé':['Chloé (nume)','chloé'], regarde:['se uită','privește'], par:['prin','pe'], la:['articol hotărât (feminin)','articol'],
      'fenêtre':['fereastră'], tout:['totul','tot'], est:['este','e'], blanc:['alb'], il:['(impersonal)','el'], a:['(auxiliar)'], 'neigé':['a nins'], pendant:['în timpul'], nuit:['noapte'],
      met:['pune','își pune'], son:['lui','ei','său'], manteau:['palton','haină'], et:['și'], ses:['lui','ei','săi'], gants:['mănuși','mănușă'], dehors:['afară'], hugo:['Hugo (nume)','hugo'],
      sa:['lui','ei','sa'], petite:['mică'], 'sœur':['soră','surioară (petite sœur)'], font:['fac'], un:['un'], bonhomme:['omuleț','om de zăpadă'], de:['de','din'], neige:['zăpadă'], les:['îi (pe ei)'],
      aide:['ajută'], plus:['mai'], tard:['târziu'], ils:['ei'], boivent:['beau'], chocolat:['ciocolată'], chaud:['fierbinte','cald'], chez:['la (cineva)'], 'grandmère':['bunica','bunică'],
      leur:['le','lor'], lit:['citește'], une:['o'], histoire:['poveste'] } }
  ];
  RD_T.fr = { texts, notes:{
      au:'au = à + le (összevonás) · aux = à + les · du = de + le', du:'du pain = (egy kis) kenyér – anyagnév előtt du / de la / des kell',
      des:'des pommes = (néhány) alma – a többes határozatlan névelő', pas:'pas aujourd\'hui = ma nem · a teljes tagadás: ne … pas',
      laide:'l\'aide = segít neki (l\' = le/la magánhangzó előtt)', lui:'lui = neki (férfinak és nőnek is) · leur = nekik', les:'les aide = segít nekik (les = őket)',
      faisait:'il faisait beau = szép idő volt – az időjárás a „faire” igével jár (il fait froid)', 'sauté':'a sauté = ugrott (passé composé: avoir + -é)',
      'neigé':'il a neigé = havazott – személytelen „il”', ri:'a ri = nevetett (rire rendhagyó befejezett alakja)', met:'met son manteau = felveszi a kabátját (mettre = tenni, felvenni)',
      'grandmère':'chez la grand-mère = a nagymamánál (chez = valakinél, valakihez)', tous:'tous les deux = mindketten' },
    cast:{ Maman:{p:1.25,r:.85}, Hugo:{p:1.6,r:.95}, 'Chloé':{p:1.35,r:.9}, 'Léa':{p:1.4,r:.9}, 'grand-mère':{p:1.05,r:.72}, dame:{p:1.0,r:.78} } };
})();
