// Okoling – Olvasó, tanult nyelv: angol. 3 rövid szöveg, mint a németnél; szótár: szó (kisbetű, aposztróf nélkül) → [[magyar jelentések], szótári alak].
// Román jelentések külön (RO); a többi anyanyelven a magyar első jelentését az AI fordítja le egyszer (tx.js, index.html: readText).
'use strict';
window.RD_T = window.RD_T || {};
(() => {
  const AUX = ['segédige','segédszó','múlt','van','volt'];
  const texts = [
  { id:1, title:'Max the Cat', scene:'🐈 🏠 🛋 🐦',
    body:'Max is a small cat. He lives with Lisa in a flat. Every morning Lisa gives Max some milk. Then Max sleeps on the sofa.\n\nYesterday it was sunny. Lisa opened the window. Max jumped onto the table and looked at the birds. Lisa laughed. In the evening they were both tired.',
    dict:{
      max:[['Max (név)','max'],''], is:[['van','-'],'be'], a:[['egy'],''], small:[['kicsi','kis'],''], cat:[['macska','cica'],'cat'],
      he:[['ő'],''], lives:[['lakik','él'],'live'], with:[['-val / -vel','val','vel','együtt'],''], lisa:[['Lisa (név)','lisa'],''],
      in:[['-ban / -ben','ban','ben','benne'],''], flat:[['lakás'],'flat'], every:[['minden'],''], morning:[['reggel'],'morning'],
      gives:[['ad'],'give'], some:[['egy kis','némi','valamennyi'],''], milk:[['tej'],'milk'], then:[['aztán','utána'],''],
      sleeps:[['alszik'],'sleep'], on:[['-on / -en / -ön','on','en','rajta'],''], the:[['a / az (névelő)','a','az'],''], sofa:[['kanapé','dívány'],'sofa'],
      yesterday:[['tegnap'],''], it:[['az','ez','(időjárásnál nem fordítjuk)'],''], was:[['volt'],'be'], sunny:[['napos'],''],
      opened:[['kinyitotta','kinyitott'],'open'], window:[['ablak'],'window'], jumped:[['ugrott','felugrott'],'jump'], onto:[['-ra / -re','ra','re','rá'],''],
      table:[['asztal'],'table'], and:[['és'],''], looked:[['nézett'],'look'], at:[['-ra / -re (nézni valamire)','ra','re'],''], birds:[['madarak','madár'],'bird'],
      laughed:[['nevetett'],'laugh'], evening:[['este'],'evening'], they:[['ők'],''], were:[['voltak'],'be'], both:[['mindketten','mindkettő'],''], tired:[['fáradt','fáradtak'],'']
    },
    ro:{ max:['Max (nume)','max'], is:['este','e'], a:['un','o'], small:['mic'], cat:['pisică'], he:['el'], lives:['locuiește','trăiește'], with:['cu'], lisa:['Lisa (nume)','lisa'],
      in:['în'], flat:['apartament'], every:['fiecare','în fiecare'], morning:['dimineață'], gives:['dă'], some:['puțin','niște'], milk:['lapte'], then:['apoi'], sleeps:['doarme'],
      on:['pe'], the:['articol hotărât','articol'], sofa:['canapea'], yesterday:['ieri'], it:['el','(impersonal)'], was:['era','a fost'], sunny:['însorit'], opened:['a deschis'], window:['fereastră'],
      jumped:['a sărit'], onto:['pe'], table:['masă'], and:['și'], looked:['s-a uitat','a privit'], at:['la'], birds:['păsări','pasăre'], laughed:['a râs'], evening:['seară'], they:['ei','ele'],
      were:['erau','au fost'], both:['amândoi','amândouă'], tired:['obosit','obosiți'] } },
  { id:2, title:'At the Market', scene:'🧺 🍎 🍞 🍦',
    body:'Mum and Tom go to the market. Tom carries a big bag. They buy apples, bread and cheese. Tom wants an ice cream. Mum says: "Not today."\n\nAt the bus stop an old woman is waiting. She has a heavy box. Tom helps her. The woman smiles and gives him a sweet.',
    dict:{
      mum:[['anya','anyu','mama'],'mum'], and:[['és'],''], tom:[['Tom (név)','tom'],''], go:[['mennek','megy'],'go'], to:[['-ba / -be / -ra / -re','ba','be','felé'],''],
      the:[['a / az (névelő)','a','az'],''], market:[['piac'],'market'], carries:[['visz','cipel'],'carry'], a:[['egy'],''], big:[['nagy'],''], bag:[['táska','szatyor'],'bag'],
      they:[['ők'],''], buy:[['vesznek','vásárolnak'],'buy'], apples:[['almák','alma'],'apple'], bread:[['kenyér'],'bread'], cheese:[['sajt'],'cheese'],
      wants:[['akar','szeretne'],'want'], an:[['egy'],''], ice:[['fagylalt (ice cream)','jég','fagyi'],'ice cream'], cream:[['fagylalt (ice cream)','krém','fagyi'],'ice cream'], says:[['mondja','mond'],'say'], not:[['nem'],''], today:[['ma'],''],
      at:[['-nál / -nél','nál','nél'],''], bus:[['busz'],'bus'], stop:[['megálló'],'stop'], old:[['öreg','idős'],''], woman:[['nő','asszony'],'woman'],
      is:[['(folyamatos alak segédigéje)'].concat(AUX),'be'], waiting:[['vár','várakozik'],'wait'], she:[['ő'],''], has:[['van neki','neki van'],'have'], heavy:[['nehéz'],''],
      box:[['doboz'],'box'], helps:[['segít'],'help'], her:[['neki','őt'],''], smiles:[['mosolyog'],'smile'], gives:[['ad'],'give'], him:[['neki','őt'],''], sweet:[['cukorka','édesség'],'sweet']
    },
    ro:{ mum:['mama','mamă'], and:['și'], tom:['Tom (nume)','tom'], go:['merg','merge'], to:['la','spre'], the:['articol hotărât','articol'], market:['piață'], carries:['duce','cară'], a:['un','o'],
      big:['mare'], bag:['geantă','sacoșă'], they:['ei','ele'], buy:['cumpără'], apples:['mere','măr'], bread:['pâine'], cheese:['brânză'], wants:['vrea'], an:['un','o'], ice:['înghețată (ice cream)','gheață'], cream:['înghețată (ice cream)','cremă'],
      says:['spune'], not:['nu'], today:['azi','astăzi'], at:['la'], bus:['autobuz'], stop:['stație'], old:['bătrân','bătrână'], woman:['femeie'], is:['(auxiliar)','este'], waiting:['așteaptă'],
      she:['ea'], has:['are'], heavy:['greu','grea'], box:['cutie'], helps:['ajută'], her:['pe ea','ei'], smiles:['zâmbește'], gives:['dă'], him:['lui','pe el'], sweet:['bomboană','dulce'] } },
  { id:3, title:'The First Snow', scene:'❄️ ⛄ 🧤 ☕',
    body:'In the morning Anna looks out of the window. Everything is white! It snowed in the night. Anna puts on her warm coat and her gloves.\n\nOutside, Max and his little sister are building a snowman. Anna helps them. Later they drink hot chocolate at Grandma\'s house. Grandma reads them a story.',
    dict:{
      in:[['-ban / -ben','ban','ben'],''], the:[['a / az (névelő)','a','az'],''], morning:[['reggel'],'morning'], anna:[['Anna (név)','anna'],''], looks:[['néz'],'look'],
      out:[['ki','kifelé'],''], of:[['-ból / -ből','ból','ből'],''], window:[['ablak'],'window'], everything:[['minden'],''], is:[['van','-'],'be'], white:[['fehér'],''],
      it:[['(időjárásnál nem fordítjuk)','az'],''], snowed:[['havazott','esett a hó'],'snow'], night:[['éjszaka','éjjel'],'night'], puts:[['tesz','vesz'],'put'], on:[['fel (felvesz)','rá','fel'],''],
      her:[['az ő … -ja / -je','övé','az ő'],''], warm:[['meleg'],''], coat:[['kabát'],'coat'], and:[['és'],''], gloves:[['kesztyű','kesztyűk'],'glove'],
      outside:[['kint','kinn'],''], max:[['Max (név)','max'],''], his:[['az ő … -ja / -je','övé','az ő'],''], little:[['kicsi','kis'],''], sister:[['lánytestvér','húg','nővér'],'sister'],
      are:[['(folyamatos alak segédigéje)'].concat(AUX),'be'], building:[['épít','építenek'],'build'], a:[['egy'],''], snowman:[['hóember'],'snowman'], helps:[['segít'],'help'],
      them:[['nekik','őket'],''], later:[['később'],''], they:[['ők'],''], drink:[['isznak','iszik'],'drink'], hot:[['forró'],''], chocolate:[['csokoládé','csoki'],'chocolate'],
      at:[['-nál / -nél','nál','nél'],''], grandmas:[['nagymama … -já','nagyiéknál','nagymamánál'],'grandma'], house:[['ház'],'house'], grandma:[['nagymama','nagyi'],'grandma'],
      reads:[['olvas','felolvas'],'read'], story:[['mese','történet'],'story']
    },
    ro:{ in:['în'], the:['articol hotărât','articol'], morning:['dimineață'], anna:['Anna (nume)','anna'], looks:['se uită','privește'], out:['afară'], of:['din'], window:['fereastră'], everything:['totul','tot'],
      is:['este','e'], white:['alb'], it:['(impersonal)'], snowed:['a nins'], night:['noapte'], puts:['pune','își pune'], on:['pe'], her:['ei','al ei'], warm:['cald','călduroasă'], coat:['haină','palton'], and:['și'],
      gloves:['mănuși','mănușă'], outside:['afară'], max:['Max (nume)','max'], his:['lui','al lui'], little:['mic','mică'], sister:['soră'], are:['(auxiliar)','sunt'], building:['construiesc','fac'], a:['un','o'],
      snowman:['om de zăpadă'], helps:['ajută'], them:['pe ei','lor'], later:['mai târziu'], they:['ei','ele'], drink:['beau'], hot:['fierbinte'], chocolate:['ciocolată'], at:['la'], grandmas:['bunicii','la bunica'],
      house:['casă'], grandma:['bunica','bunică'], reads:['citește'], story:['poveste'] } }
  ];
  RD_T.en = { texts, notes:{
      flat:'flat = lakás (brit) · apartment (amerikai) · flat = lapos is', some:'some = egy kis, néhány (állításban) · any (kérdésben, tagadásban)',
      sweet:'sweet = cukorka (brit) · candy (amerikai) · sweet = édes is', grandmas:'Grandma\'s house = a nagymama háza (\'s = birtok)',
      puts:'put on = felvesz (ruhát) · take off = levesz' },
    cast:{ Mum:{p:1.25,r:.85}, Tom:{p:1.6,r:.95}, Anna:{p:1.35,r:.9}, Lisa:{p:1.4,r:.9}, Grandma:{p:1.05,r:.72}, woman:{p:1.0,r:.78} } };
})();
