// Okoling – Olvasó, tanult nyelv: spanyol. 3 rövid szöveg, mint a németnél és az angolnál; szótár: szó (kisbetű, írásjel nélkül) → [[magyar jelentések], szótári alak].
// Román jelentések külön (ro); a többi anyanyelven a magyar első jelentését az AI fordítja le egyszer (tx.js, index.html: readText).
'use strict';
window.RD_T = window.RD_T || {};
(() => {
  const texts = [
  { id:1, title:'El gato Coco', scene:'🐈 🏠 🛋 🐦',
    body:'Coco es un gato pequeño. Vive con Lucía en un piso. Cada mañana Lucía le da un poco de leche. Después Coco duerme en el sofá.\n\nAyer hizo sol. Lucía abrió la ventana. Coco saltó a la mesa y miró los pájaros. Lucía se rio. Por la noche los dos estaban cansados.',
    dict:{
      coco:[['Coco (név)','coco'],''], es:[['van','-'],'ser'], un:[['egy'],''], gato:[['macska','cica'],'el gato'], 'pequeño':[['kicsi','kis'],''],
      vive:[['lakik','él'],'vivir'], con:[['-val / -vel','val','vel','együtt'],''], 'lucía':[['Lucía (név)','lucía'],''], en:[['-ban / -ben / -on','ban','ben','on'],''],
      piso:[['lakás'],'el piso'], cada:[['minden'],''], 'mañana':[['reggel','délelőtt'],'la mañana'], le:[['neki'],''], da:[['ad'],'dar'],
      poco:[['kevés','egy kis'],''], de:[['-ból / -ből, -nak a …-ja','ból','ből'],''], leche:[['tej'],'la leche'], 'después':[['aztán','utána'],''],
      duerme:[['alszik'],'dormir'], el:[['a / az (hímnemű névelő)','a','az'],''], 'sofá':[['kanapé'],'el sofá'], ayer:[['tegnap'],''],
      hizo:[['volt (időjárás)','csinált'],'hacer'], sol:[['nap (égitest)','napsütés'],'el sol'], 'abrió':[['kinyitotta','kinyitott'],'abrir'], la:[['a / az (nőnemű névelő)','a','az'],''],
      ventana:[['ablak'],'la ventana'], 'saltó':[['ugrott','felugrott'],'saltar'], a:[['-ra / -re','ra','re'],''], mesa:[['asztal'],'la mesa'], y:[['és'],''],
      'miró':[['nézett','nézte'],'mirar'], los:[['a / az (többes, hímnem)','a','az'],''], 'pájaros':[['madarak','madár'],'el pájaro'],
      se:[['(visszaható: magát)'],''], rio:[['nevetett'],'reírse'], por:[['-ban (napszak)','által'],''], noche:[['este','éjszaka'],'la noche'],
      dos:[['kettő','mindketten'],''], estaban:[['voltak (állapot)','voltak'],'estar'], cansados:[['fáradtak','fáradt'],'cansado']
    },
    ro:{ coco:['Coco (nume)','coco'], es:['este','e'], un:['un'], gato:['pisică','motan'], 'pequeño':['mic'], vive:['locuiește','trăiește'], con:['cu'], 'lucía':['Lucía (nume)','lucía'],
      en:['în','pe'], piso:['apartament'], cada:['fiecare'], 'mañana':['dimineață'], le:['îi'], da:['dă'], poco:['puțin'], de:['de','din'], leche:['lapte'], 'después':['apoi','după aceea'],
      duerme:['doarme'], el:['articol hotărât (masculin)','articol'], 'sofá':['canapea'], ayer:['ieri'], hizo:['a fost (vremea)','a făcut'], sol:['soare'], 'abrió':['a deschis'], la:['articol hotărât (feminin)','articol'],
      ventana:['fereastră'], 'saltó':['a sărit'], a:['pe','la'], mesa:['masă'], y:['și'], 'miró':['s-a uitat','a privit'], los:['articol (plural)'], 'pájaros':['păsări','pasăre'],
      se:['(reflexiv)'], rio:['a râs'], por:['(seara/noaptea)','prin'], noche:['seară','noapte'], dos:['doi','amândoi'], estaban:['erau'], cansados:['obosiți','obosit'] } },
  { id:2, title:'En el mercado', scene:'🧺 🍎 🍞 🍦',
    body:'Mamá y Pablo van al mercado. Pablo lleva una bolsa grande. Compran manzanas, pan y queso. Pablo quiere un helado. Mamá dice: «Hoy no».\n\nEn la parada del autobús espera una señora mayor. Tiene una caja pesada. Pablo la ayudó. La señora sonrió y le dio un caramelo.',
    dict:{
      'mamá':[['anya','anyu'],'la mamá'], y:[['és'],''], pablo:[['Pablo (név)','pablo'],''], van:[['mennek','megy'],'ir'], al:[['-ba / -be (a + el)','ba','be'],''],
      mercado:[['piac'],'el mercado'], lleva:[['visz','cipel'],'llevar'], una:[['egy (nőnem)','egy'],''], bolsa:[['táska','szatyor'],'la bolsa'], grande:[['nagy'],''],
      compran:[['vesznek','vásárolnak'],'comprar'], manzanas:[['almák','alma'],'la manzana'], pan:[['kenyér'],'el pan'], queso:[['sajt'],'el queso'],
      quiere:[['akar','szeretne'],'querer'], un:[['egy'],''], helado:[['fagyi','fagylalt'],'el helado'], dice:[['mondja','mond'],'decir'], hoy:[['ma'],''], no:[['nem'],''],
      en:[['-on / -en / -ban','on','en','ban'],''], la:[['a / az (nőnemű névelő)','a','az'],''], parada:[['megálló'],'la parada'], del:[['-nak a …-ja (de + el)','a'],''],
      'autobús':[['busz'],'el autobús'], espera:[['vár'],'esperar'], 'señora':[['hölgy','asszony'],'la señora'], mayor:[['idős','idősebb'],''],
      tiene:[['van neki','neki van'],'tener'], caja:[['doboz'],'la caja'], pesada:[['nehéz'],'pesado'], 'ayudó':[['segített'],'ayudar'],
      'sonrió':[['mosolygott'],'sonreír'], le:[['neki'],''], dio:[['adott'],'dar'], caramelo:[['cukorka'],'el caramelo']
    },
    ro:{ 'mamá':['mama','mamă'], y:['și'], pablo:['Pablo (nume)','pablo'], van:['merg'], al:['la (a + el)'], mercado:['piață'], lleva:['duce','cară'], una:['o'], bolsa:['geantă','sacoșă'], grande:['mare'],
      compran:['cumpără'], manzanas:['mere','măr'], pan:['pâine'], queso:['brânză'], quiere:['vrea'], un:['un'], helado:['înghețată'], dice:['spune'], hoy:['azi','astăzi'], no:['nu'],
      en:['în','la'], la:['articol hotărât (feminin)','articol'], parada:['stație'], del:['a (de + el)'], 'autobús':['autobuz'], espera:['așteaptă'], 'señora':['doamnă'], mayor:['în vârstă','bătrână'],
      tiene:['are'], caja:['cutie'], pesada:['grea'], 'ayudó':['a ajutat'], 'sonrió':['a zâmbit'], le:['îi'], dio:['a dat'], caramelo:['bomboană'] } },
  { id:3, title:'La primera nieve', scene:'❄️ ⛄ 🧤 ☕',
    body:'Por la mañana Ana mira por la ventana. ¡Todo está blanco! Ha nevado por la noche. Ana se pone el abrigo y los guantes.\n\nFuera, Pablo y su hermana pequeña hacen un muñeco de nieve. Ana los ayuda. Más tarde toman chocolate caliente en casa de la abuela. La abuela les lee un cuento.',
    dict:{
      por:[['-ban (napszak)','-on át, -n keresztül','ban','át'],''], la:[['a / az (nőnemű névelő)','a','az'],''], 'mañana':[['reggel','délelőtt'],'la mañana'], ana:[['Ana (név)','ana'],''],
      mira:[['néz','kinéz'],'mirar'], ventana:[['ablak'],'la ventana'], todo:[['minden'],''], 'está':[['van (állapot)','van'],'estar'], blanco:[['fehér'],''],
      ha:[['(múlt idő segédigéje)','-'],'haber'], nevado:[['havazott'],'nevar'], noche:[['éjszaka','este'],'la noche'], se:[['magára','(visszaható)'],''],
      pone:[['felvesz','tesz'],'ponerse'], el:[['a / az (hímnemű névelő)','a','az'],''], abrigo:[['kabát'],'el abrigo'], y:[['és'],''], los:[['a / az (többes, hímnem)','őket'],''],
      guantes:[['kesztyű','kesztyűk'],'el guante'], fuera:[['kint','odakint'],''], pablo:[['Pablo (név)','pablo'],''], su:[['az ő …-ja','-ja','-je'],''],
      hermana:[['húg','nővér','lánytestvér'],'la hermana'], 'pequeña':[['kicsi','kis'],''], hacen:[['csinálnak','építenek'],'hacer'], un:[['egy'],''],
      'muñeco':[['bábu','figura'],'el muñeco'], de:[['-ból / -ből','ból','ből'],''], nieve:[['hó'],'la nieve'], ayuda:[['segít'],'ayudar'],
      'más':[['több','még'],''], tarde:[['később','késő'],''], toman:[['isznak','vesznek'],'tomar'], chocolate:[['csokoládé','kakaó'],'el chocolate'],
      caliente:[['forró','meleg'],''], en:[['-nál / -nél, -ban','nál','nél'],''], casa:[['ház','otthon'],'la casa'], abuela:[['nagymama','nagyi'],'la abuela'],
      les:[['nekik'],''], lee:[['olvas','felolvas'],'leer'], cuento:[['mese'],'el cuento']
    },
    ro:{ por:['(dimineața/noaptea)','pe','prin'], la:['articol hotărât (feminin)','articol'], 'mañana':['dimineață'], ana:['Ana (nume)','ana'], mira:['se uită','privește'], ventana:['fereastră'],
      todo:['totul','tot'], 'está':['este (stare)','e'], blanco:['alb'], ha:['(auxiliar)'], nevado:['a nins'], noche:['noapte'], se:['(reflexiv)','își'], pone:['pune','își pune'], el:['articol hotărât (masculin)','articol'],
      abrigo:['haină','palton'], y:['și'], los:['articol (plural)','pe ei'], guantes:['mănuși','mănușă'], fuera:['afară'], pablo:['Pablo (nume)','pablo'], su:['lui','ei','al său'], hermana:['soră'],
      'pequeña':['mică'], hacen:['fac'], un:['un'], 'muñeco':['om (de zăpadă)','păpușă'], de:['de','din'], nieve:['zăpadă'], ayuda:['ajută'], 'más':['mai'], tarde:['târziu'], toman:['beau','iau'],
      chocolate:['ciocolată'], caliente:['fierbinte','cald'], en:['la','în'], casa:['casă'], abuela:['bunica','bunică'], les:['le','lor'], lee:['citește'], cuento:['poveste'] } }
  ];
  RD_T.es = { texts, notes:{
      'está':'está blanco: estar = állapot (most fehér) · ser = tulajdonság (la nieve es blanca)', estaban:'estaban cansados: a fáradtság állapot, ezért estar (nem ser)',
      hizo:'hace sol / hizo sol = süt / sütött a nap – az időjárás a „hacer” igével jár', al:'al = a + el (összevonás) · del = de + el',
      del:'del = de + el (összevonás) · al = a + el', rio:'se rio = nevetett (reírse – visszaható ige)', pone:'ponerse = felvenni (ruhát) – visszaható: se pone el abrigo',
      le:'le = neki (közvetett tárgy) · la/lo = őt (közvetlen tárgy)', ha:'ha nevado = havazott (pretérito perfecto: haber + -ado/-ido)' },
    cast:{ 'Mamá':{p:1.25,r:.85}, Pablo:{p:1.6,r:.95}, Ana:{p:1.35,r:.9}, 'Lucía':{p:1.4,r:.9}, abuela:{p:1.05,r:.72}, 'señora':{p:1.0,r:.78} } };
})();
