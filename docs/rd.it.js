// Okoling – Olvasó, tanult nyelv: olasz. 3 rövid szöveg, mint a többi nyelvnél; szótár: szó (kisbetű, írásjel és aposztróf nélkül, ahogy a keyOf adja) → [[magyar jelentések], szótári alak].
// Román jelentések külön (ro); a többi anyanyelven a magyar első jelentését az AI fordítja le egyszer (tx.js, index.html: readText).
// Igeidő: az 1. szöveg 2. bekezdése múlt (Ieri…), a 2. szöveg végig jelen, a 3. jelen (egy passato prossimóval: ha nevicato).
'use strict';
window.RD_T = window.RD_T || {};
(() => {
  const texts = [
  { id:1, title:'Il gatto Micio', scene:'🐈 🏠 🛋 🐦',
    body:'Micio è un gatto piccolo. Vive con Giulia in un appartamento. Ogni mattina Giulia gli dà un po\' di latte. Poi Micio dorme sul divano.\n\nIeri c\'era il sole. Giulia ha aperto la finestra. Micio è saltato sul tavolo e ha guardato gli uccelli. Giulia ha riso. La sera erano stanchi tutti e due.',
    dict:{
      micio:[['Micio (név)','micio'],''], 'è':[['van','-'],'essere'], un:[['egy'],''], gatto:[['macska','cica'],'il gatto'], piccolo:[['kicsi','kis'],''],
      vive:[['él','lakik'],'vivere'], con:[['-val / -vel','val','vel','együtt'],''], giulia:[['Giulia (név)','giulia'],''], in:[['-ban / -ben','ban','ben'],''],
      appartamento:[['lakás'],'l\'appartamento'], ogni:[['minden'],''], mattina:[['reggel'],'la mattina'], gli:[['neki (férfi, hím)','neki','a (többes névelő)'],''],
      'dà':[['ad'],'dare'], po:[['egy kis, kevés','kevés'],'un po\''], di:[['-ból / -ből, -nak a …-ja','ból','ből'],''], latte:[['tej'],'il latte'],
      poi:[['aztán','utána'],''], dorme:[['alszik'],'dormire'], sul:[['-on / -en (su + il)','on','en'],'su + il'], divano:[['kanapé'],'il divano'],
      ieri:[['tegnap'],''], cera:[['volt','volt (ott)'],'c\'era – esserci'], il:[['a / az (hímnemű névelő)','a','az'],''], sole:[['nap (égitest)','napsütés'],'il sole'],
      ha:[['(múlt idő segédigéje)','van neki'],'avere'], aperto:[['kinyitotta','kinyitott'],'aprire'], la:[['a / az (nőnemű névelő)','a','az'],''], finestra:[['ablak'],'la finestra'],
      saltato:[['ugrott','felugrott'],'saltare'], tavolo:[['asztal'],'il tavolo'], e:[['és'],''], guardato:[['nézte','nézett'],'guardare'],
      uccelli:[['madarak','madár'],'l\'uccello'], riso:[['nevetett'],'ridere'], sera:[['este'],'la sera'], erano:[['voltak'],'essere'], stanchi:[['fáradtak','fáradt'],'stanco'],
      tutti:[['mind','mindketten (tutti e due)'],''], due:[['kettő','két'],'']
    },
    ro:{ micio:['Micio (nume)','micio'], 'è':['este','e'], un:['un'], gatto:['pisică','motan'], piccolo:['mic'], vive:['trăiește','locuiește'], con:['cu'], giulia:['Giulia (nume)','giulia'],
      in:['în'], appartamento:['apartament'], ogni:['fiecare'], mattina:['dimineață'], gli:['îi (lui)','lui'], 'dà':['dă'], po:['puțin'], di:['de','din'], latte:['lapte'], poi:['apoi'],
      dorme:['doarme'], sul:['pe (su + il)','pe'], divano:['canapea'], ieri:['ieri'], cera:['era'], il:['articol hotărât (masculin)','articol'], sole:['soare'], ha:['(auxiliar)','are'],
      aperto:['a deschis'], la:['articol hotărât (feminin)','articol'], finestra:['fereastră'], saltato:['a sărit'], tavolo:['masă'], e:['și'], guardato:['s-a uitat','a privit'],
      uccelli:['păsări','pasăre'], riso:['a râs'], sera:['seară'], erano:['erau'], stanchi:['obosiți','obosit'], tutti:['toți','amândoi'], due:['doi'] } },
  { id:2, title:'Al mercato', scene:'🧺 🍎 🍞 🍦',
    body:'La mamma e Marco vanno al mercato. Marco porta una borsa grande. Comprano mele, pane e formaggio. Marco vuole un gelato. La mamma dice: «Oggi no.»\n\nAlla fermata dell\'autobus aspetta una signora anziana. Ha una scatola pesante. Marco la aiuta. La signora sorride e gli dà una caramella.',
    dict:{
      la:[['a / az (nőnemű névelő)','őt (nő)','a','az'],''], mamma:[['anya','anyu'],'la mamma'], e:[['és'],''], marco:[['Marco (név)','marco'],''], vanno:[['mennek'],'andare'],
      al:[['-ba / -be (a + il)','ba','be'],'a + il'], mercato:[['piac'],'il mercato'], porta:[['visz','cipel'],'portare'], una:[['egy (nőnem)','egy'],''], borsa:[['táska','szatyor'],'la borsa'],
      grande:[['nagy'],''], comprano:[['vesznek','vásárolnak'],'comprare'], mele:[['almák','alma'],'la mela'], pane:[['kenyér'],'il pane'], formaggio:[['sajt'],'il formaggio'],
      vuole:[['akar','szeretne'],'volere'], un:[['egy'],''], gelato:[['fagylalt','fagyi'],'il gelato'], dice:[['mondja','mond'],'dire'], oggi:[['ma'],''], no:[['nem'],''],
      alla:[['-nál / -nél (a + la)','nál','nél'],'a + la'], fermata:[['megálló'],'la fermata'], dellautobus:[['a busz…, a buszé','busz'],'di + l\'autobus'],
      aspetta:[['vár','várakozik'],'aspettare'], signora:[['hölgy','asszony'],'la signora'], anziana:[['idős','öreg'],'anziano'], ha:[['van neki','neki van'],'avere'],
      scatola:[['doboz'],'la scatola'], pesante:[['nehéz'],''], aiuta:[['segít'],'aiutare'], sorride:[['mosolyog'],'sorridere'], gli:[['neki (férfi)','neki'],''],
      'dà':[['ad'],'dare'], caramella:[['cukorka'],'la caramella']
    },
    ro:{ la:['articol hotărât (feminin)','o (pe ea)','articol'], mamma:['mama','mamă'], e:['și'], marco:['Marco (nume)','marco'], vanno:['merg'], al:['la (a + il)'], mercato:['piață'],
      porta:['duce','cară'], una:['o'], borsa:['geantă','sacoșă'], grande:['mare'], comprano:['cumpără'], mele:['mere','măr'], pane:['pâine'], formaggio:['brânză'], vuole:['vrea'],
      un:['un'], gelato:['înghețată'], dice:['spune'], oggi:['azi','astăzi'], no:['nu'], alla:['la (a + la)'], fermata:['stație'], dellautobus:['autobuzului','autobuz'], aspetta:['așteaptă'],
      signora:['doamnă'], anziana:['în vârstă','bătrână'], ha:['are'], scatola:['cutie'], pesante:['grea','greu'], aiuta:['ajută'], sorride:['zâmbește'], gli:['îi (lui)','lui'],
      'dà':['dă'], caramella:['bomboană'] } },
  { id:3, title:'La prima neve', scene:'❄️ ⛄ 🧤 ☕',
    body:'La mattina Anna guarda dalla finestra. È tutto bianco! Di notte ha nevicato. Anna si mette il cappotto e i guanti.\n\nFuori Marco e la sua sorellina fanno un pupazzo di neve. Anna li aiuta. Più tardi bevono una cioccolata calda a casa della nonna. La nonna legge loro una storia.',
    dict:{
      la:[['a / az (nőnemű névelő)','a','az'],''], mattina:[['reggel'],'la mattina'], anna:[['Anna (név)','anna'],''], guarda:[['néz'],'guardare'],
      dalla:[['-ból / -ből, -on át (da + la)','ból','ből'],'da + la'], finestra:[['ablak'],'la finestra'], 'è':[['van','-'],'essere'], tutto:[['minden'],''], bianco:[['fehér'],''],
      di:[['(napszak: éjjel)','-ból'],''], notte:[['éjszaka','éjjel'],'la notte'], ha:[['(múlt idő segédigéje)'],'avere'], nevicato:[['havazott','esett a hó'],'nevicare'],
      si:[['magára, magának (visszaható)'],''], mette:[['felvesz','tesz'],'mettere'], il:[['a / az (hímnemű névelő)','a','az'],''], cappotto:[['kabát'],'il cappotto'],
      e:[['és'],''], i:[['a / az (többes, hímnem)','a','az'],''], guanti:[['kesztyűk','kesztyű'],'il guanto'], fuori:[['kint','odakint'],''], marco:[['Marco (név)','marco'],''],
      sua:[['az ő …-ja','-ja','-je'],'suo'], sorellina:[['húgocska','kishúg'],'la sorellina'], fanno:[['csinálnak','építenek'],'fare'], un:[['egy'],''],
      pupazzo:[['figura, bábu','hóember (pupazzo di neve)'],'il pupazzo'], neve:[['hó'],'la neve'], li:[['őket'],''], aiuta:[['segít'],'aiutare'],
      'più':[['még','több'],''], tardi:[['később','késő'],''], bevono:[['isznak'],'bere'], una:[['egy (nőnem)','egy'],''], cioccolata:[['csokoládé','kakaó'],'la cioccolata'],
      calda:[['forró','meleg'],'caldo'], a:[['-nál / -nél, -ba','nál','nél'],''], casa:[['ház','otthon'],'la casa'], della:[['a … -é (di + la)','é'],'di + la'],
      nonna:[['nagymama','nagyi'],'la nonna'], legge:[['olvas','felolvas'],'leggere'], loro:[['nekik'],''], storia:[['mese','történet'],'la storia']
    },
    ro:{ la:['articol hotărât (feminin)','articol'], mattina:['dimineață'], anna:['Ana (nume)','anna'], guarda:['se uită','privește'], dalla:['pe (da + la)','prin'], finestra:['fereastră'],
      'è':['este','e'], tutto:['totul','tot'], bianco:['alb'], di:['(noaptea)'], notte:['noapte'], ha:['(auxiliar)'], nevicato:['a nins'], si:['(reflexiv)','își'], mette:['pune','își pune'],
      il:['articol hotărât (masculin)','articol'], cappotto:['palton','haină'], e:['și'], i:['articol (plural)'], guanti:['mănuși','mănușă'], fuori:['afară'], marco:['Marco (nume)','marco'],
      sua:['lui','ei','a sa'], sorellina:['surioară'], fanno:['fac'], un:['un'], pupazzo:['om (de zăpadă)','păpușă'], neve:['zăpadă'], li:['îi (pe ei)'], aiuta:['ajută'], 'più':['mai'],
      tardi:['târziu'], bevono:['beau'], una:['o'], cioccolata:['ciocolată'], calda:['fierbinte','caldă'], a:['la'], casa:['casă'], della:['a (di + la)'], nonna:['bunica','bunică'],
      legge:['citește'], loro:['lor','le'], storia:['poveste'] } }
  ];
  RD_T.it = { texts, notes:{
      'è':'è (ékezettel) = van · e (ékezet nélkül) = és', 'dà':'dà (ékezettel) = ad · da (ékezet nélkül) = -tól, -ból',
      sul:'sul = su + il (összevonás) · al = a + il · dalla = da + la', al:'al = a + il (összevonás) · alla = a + la', dalla:'dalla = da + la (összevonás)',
      della:'della = di + la · a casa della nonna = a nagymamánál', dellautobus:'dell\'autobus = di + l\'autobus – magánhangzó előtt a névelő l\'',
      saltato:'è saltato: a mozgást jelentő ige essere-vel képzi a múltat (nem avere-vel)', cera:'c\'era = volt (ott) – c\'è (van) múlt ideje',
      riso:'ha riso = nevetett (ridere rendhagyó befejezett alakja)', gli:'gli = neki (férfi) · le = neki (nő) · gli = a (többes névelő, pl. gli uccelli)',
      li:'li = őket (hímnem vagy vegyes) · le = őket (nőnem)', mette:'si mette = felveszi (ruhát) – visszaható: mettersi', po:'un po\' di = egy kevés, egy kis (un poco di rövidítve)' },
    cast:{ mamma:{p:1.25,r:.85}, Marco:{p:1.6,r:.95}, Anna:{p:1.35,r:.9}, Giulia:{p:1.4,r:.9}, nonna:{p:1.05,r:.72}, signora:{p:1.0,r:.78} } };
})();
