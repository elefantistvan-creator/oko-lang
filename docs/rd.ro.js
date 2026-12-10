// Okoling – Olvasó, tanult nyelv: román. 3 rövid szöveg; szótár: szó (kisbetű, írásjel nélkül) → [[magyar jelentések], szótári alak].
// A többi anyanyelven a magyar első jelentését az AI fordítja le egyszer (tx.js, index.html: readText).
'use strict';
window.RD_T = window.RD_T || {};
(() => {
  const texts = [
  { id:1, title:'Pisica Mița', scene:'🐈 🏠 🛋 🐦',
    body:'Mița este o pisică mică. Locuiește cu Ana într-un apartament. În fiecare dimineață, Ana îi dă puțin lapte. Apoi Mița doarme pe canapea.\n\nIeri a fost soare. Ana a deschis fereastra. Mița a sărit pe masă și s-a uitat la păsări. Ana a râs. Seara, amândouă erau obosite.',
    dict:{
      'mița':[['Mica (név)','mița'],''], este:[['van','-'],'a fi'], o:[['egy (nőnem)','egy'],''], 'pisică':[['macska','cica'],'o pisică'], 'mică':[['kicsi','kis'],'mic'],
      'locuiește':[['lakik'],'a locui'], cu:[['-val / -vel','val','vel'],''], ana:[['Ana (név)','ana'],''], 'întrun':[['egy …-ban (în + un)','ban','ben'],''],
      apartament:[['lakás'],'un apartament'], 'în':[['-ban / -ben','ban','ben'],''], fiecare:[['minden'],''], 'dimineață':[['reggel'],'o dimineață'],
      'îi':[['neki'],''], 'dă':[['ad'],'a da'], 'puțin':[['kevés','egy kis'],''], lapte:[['tej'],'un lapte'], apoi:[['aztán','utána'],''],
      doarme:[['alszik'],'a dormi'], pe:[['-on / -en / -ön','on','en'],''], canapea:[['kanapé'],'o canapea'], ieri:[['tegnap'],''],
      a:[['(múlt idő segédigéje)','-'],'a avea'], fost:[['volt'],'a fi'], soare:[['nap (égitest)','napsütés'],'un soare'], deschis:[['kinyitotta','kinyitott'],'a deschide'],
      fereastra:[['az ablak','ablak'],'o fereastră'], 'sărit':[['ugrott','felugrott'],'a sări'], 'masă':[['asztal'],'o masă'], 'și':[['és'],''],
      'sa':[['(visszaható múlt: magát)'],''], 'uitat':[['nézett','nézte'],'a se uita'], la:[['-ra / -re, -hoz','ra','re'],''], 'păsări':[['madarak','madár'],'o pasăre'],
      'râs':[['nevetett'],'a râde'], seara:[['este','este (napszak)'],'o seară'], 'amândouă':[['mindketten','mindkettő'],''], erau:[['voltak'],'a fi'], obosite:[['fáradtak','fáradt'],'obosit']
    } },
  { id:2, title:'La piață', scene:'🧺 🍎 🍞 🍦',
    body:'Mama și Mihai merg la piață. Mihai duce o sacoșă mare. Cumpără mere, pâine și brânză. Mihai vrea o înghețată. Mama spune: „Azi nu.”\n\nÎn stația de autobuz așteaptă o doamnă în vârstă. Are o cutie grea. Mihai o ajută. Doamna zâmbește și îi dă o bomboană.',
    dict:{
      mama:[['az anya','anya','anyu'],'o mamă'], 'și':[['és'],''], mihai:[['Mihai (név)','mihai'],''], merg:[['mennek','megy'],'a merge'], la:[['-ra / -re, -ba','ra','re'],''],
      'piață':[['piac'],'o piață'], duce:[['visz','cipel'],'a duce'], o:[['egy (nőnem)','őt (nőnem)','egy'],''], 'sacoșă':[['szatyor','táska'],'o sacoșă'], mare:[['nagy'],''],
      'cumpără':[['vesznek','vásárolnak'],'a cumpăra'], mere:[['almák','alma'],'un măr'], 'pâine':[['kenyér'],'o pâine'], 'brânză':[['sajt'],'o brânză'],
      vrea:[['akar','szeretne'],'a vrea'], 'înghețată':[['fagyi','fagylalt'],'o înghețată'], spune:[['mondja','mond'],'a spune'], azi:[['ma'],''], nu:[['nem'],''],
      'în':[['-ban / -ben','ban','ben'],''], 'stația':[['a megálló','megálló'],'o stație'], de:[['-i, -ból','i'],''], autobuz:[['busz'],'un autobuz'],
      'așteaptă':[['vár'],'a aștepta'], 'doamnă':[['hölgy','asszony'],'o doamnă'], 'vârstă':[['kor','életkor'],'o vârstă'], are:[['van neki'],'a avea'],
      cutie:[['doboz'],'o cutie'], grea:[['nehéz'],'greu'], 'ajută':[['segít'],'a ajuta'], doamna:[['a hölgy','hölgy'],'o doamnă'],
      'zâmbește':[['mosolyog'],'a zâmbi'], 'îi':[['neki'],''], 'dă':[['ad'],'a da'], 'bomboană':[['cukorka'],'o bomboană']
    } },
  { id:3, title:'Prima zăpadă', scene:'❄️ ⛄ 🧤 ☕',
    body:'Dimineața, Ioana se uită pe fereastră. Totul este alb! A nins în timpul nopții. Ioana își pune haina și mănușile.\n\nAfară, Mihai și sora lui mai mică fac un om de zăpadă. Ioana îi ajută. Mai târziu beau ciocolată caldă la bunica. Bunica le citește o poveste.',
    dict:{
      'dimineața':[['reggel','a reggel'],'o dimineață'], ioana:[['Ioana (név)','ioana'],''], se:[['(visszaható: magát)'],''], 'uită':[['néz','kinéz'],'a se uita'],
      pe:[['-on át, -n','on','át'],''], 'fereastră':[['ablak'],'o fereastră'], totul:[['minden'],''], este:[['van'],'a fi'], alb:[['fehér'],''],
      a:[['(múlt idő segédigéje)','-'],'a avea'], nins:[['havazott'],'a ninge'], 'în':[['-ban / -ben','ban','ben'],''], timpul:[['az idő','idő','során'],'un timp'],
      'nopții':[['az éjszaka (-nak a)','éjszaka'],'o noapte'], 'își':[['magának','(visszaható)'],''], pune:[['felvesz','tesz'],'a pune'], haina:[['a kabát','kabát'],'o haină'],
      'și':[['és'],''], 'mănușile':[['a kesztyűk','kesztyű'],'o mănușă'], 'afară':[['kint','odakint'],''], mihai:[['Mihai (név)','mihai'],''], sora:[['a húga','lánytestvér'],'o soră'],
      lui:[['az ő …-ja','-ja','-je'],''], mai:[['még','-bb'],''], 'mică':[['kicsi','kisebb'],'mic'], fac:[['csinálnak','építenek'],'a face'], un:[['egy'],''], om:[['ember','bábu'],'un om'],
      de:[['-ból / -ből','ból','ből'],''], 'zăpadă':[['hó'],'o zăpadă'], 'îi':[['nekik','őket'],''], 'ajută':[['segít'],'a ajuta'], 'târziu':[['később','késő'],''],
      beau:[['isznak'],'a bea'], 'ciocolată':[['csokoládé','kakaó'],'o ciocolată'], 'caldă':[['forró','meleg'],'cald'], la:[['-nál / -nél','nál','nél'],''],
      bunica:[['a nagymama','nagymama','nagyi'],'o bunică'], le:[['nekik'],''], 'citește':[['olvas','felolvas'],'a citi'], o:[['egy'],''], poveste:[['mese'],'o poveste']
    } }
  ];
  RD_T.ro = { texts, notes:{
      fereastra:'fereastră → fereastra: a román névelő a szó VÉGÉRE kerül (o fereastră = egy ablak, fereastra = az ablak)', mama:'o mamă → mama: a végére tapadt -a a névelő',
      haina:'haină → haina, mănușă → mănușile (többes): a névelő mindig a szó végén', 'îi':'îi dă = ad neki · o ajută = segít neki (a román a segíteni-t tárggyal mondja: pe cineva)',
      a:'a fost, a deschis, a nins = múlt idő (perfect compus): a avea + -t/-at/-it', 'sa':'s-a uitat = nézett (se uita – visszaható ige múltban)',
      'nopții':'noaptea → nopții: birtokos eset (a nopții = az éjszakáé), ezt is a szó vége mutatja', lui:'sora lui = az ő húga – a lui a birtokos mutatója',
      'își':'își pune = felveszi (magára) – a román a „magának” névmást is kiteszi', 'întrun':'într-un = în + un (egy …-ban), kötőjellel írják' },
    cast:{ Mama:{p:1.25,r:.85}, Mihai:{p:1.6,r:.95}, Ioana:{p:1.35,r:.9}, Ana:{p:1.4,r:.9}, Bunica:{p:1.05,r:.72}, Doamna:{p:1.0,r:.78} } };
})();
