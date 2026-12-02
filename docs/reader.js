// Olvasó – szövegek és szótár. dict: szó (kisbetű) -> [[elfogadott magyar jelentések], szótári alak]
// Az első jelentést mutatja az app, a többit is elfogadja.
const AUX = [['segédige','segédszó','múlt','múlt idő','van','volt'],''];
window.TEXTS = [
{ id:1, title:'Der Hund Bello', scene:'🐕 🏡 🌳 ⚽',
  body:'Bello ist ein kleiner Hund. Er wohnt mit Anna in einem Haus. Jeden Morgen geht Anna mit Bello in den Park. Dort spielt Bello mit einem Ball.\n\nGestern war es kalt. Anna hat eine Mütze getragen. Bello ist schnell zum Teich gelaufen und ins Wasser gesprungen. Anna hat gelacht. Dann sind sie nach Hause gegangen. Bello war nass und müde.',
  dict:{
    bello:[['Bello (név)','bello'],''], ist:[['van'],'sein'], ein:[['egy'],''], kleiner:[['kicsi','kis'],'klein'],
    hund:[['kutya'],'der Hund'], er:[['ő'],''], wohnt:[['lakik'],'wohnen'], mit:[['-val / -vel','val','vel','együtt'],''],
    anna:[['Anna (név)','anna'],''], in:[['-ban / -be','ban','ben','ba','be'],''], einem:[['egy'],''], haus:[['ház'],'das Haus'],
    jeden:[['minden'],'jeder'], morgen:[['reggel'],'der Morgen'], geht:[['megy'],'gehen'], den:[['a (névelő)','a','az'],''],
    park:[['park'],'der Park'], dort:[['ott'],''], spielt:[['játszik'],'spielen'], ball:[['labda'],'der Ball'],
    gestern:[['tegnap'],''], war:[['volt'],'sein'], es:[['az','ez'],''], kalt:[['hideg'],''],
    hat:[['(múlt idő segédszava)'].concat(AUX[0]),'haben'], eine:[['egy'],''], mütze:[['sapka'],'die Mütze'],
    getragen:[['viselt','hordott','viselte','hordta'],'tragen'], schnell:[['gyorsan','gyors'],''],
    zum:[['-hoz / -hez','hoz','hez','höz','felé'],'zu dem'], teich:[['tó'],'der Teich'],
    gelaufen:[['futott','szaladt'],'laufen'], und:[['és'],''], ins:[['-ba / -be','ba','be'],'in das'],
    wasser:[['víz'],'das Wasser'], gesprungen:[['ugrott','beugrott'],'springen'], gelacht:[['nevetett'],'lachen'],
    dann:[['aztán','utána','majd'],''], sind:[['(múlt idő segédszava)'].concat(AUX[0]),'sein'], sie:[['ők'],''],
    nach:[['felé','haza'],''], hause:[['haza','otthon'],'nach Hause'], gegangen:[['mentek','ment'],'gehen'],
    nass:[['vizes','nedves'],''], müde:[['fáradt'],'']
  }},
{ id:2, title:'Im Supermarkt', scene:'🛒 🍎 🍞 🥛',
  body:'Mama und Tom gehen in den Supermarkt. Tom nimmt einen Wagen. Sie kaufen Äpfel, Brot und Milch. Tom will auch Schokolade. Mama sagt: „Heute nicht.“\n\nAn der Kasse wartet ein alter Mann. Er hat seine Brille vergessen. Tom hat ihm geholfen und die Preise vorgelesen. Der Mann hat sich gefreut. Er hat Tom eine Schokolade geschenkt.',
  dict:{
    mama:[['anya','mama','anyu'],'die Mama'], und:[['és'],''], tom:[['Tom (név)','tom'],''], gehen:[['mennek'],'gehen'],
    in:[['-ba / -be','ba','be'],''], den:[['a (névelő)','a','az'],''], supermarkt:[['szupermarket','bolt','áruház'],'der Supermarkt'],
    nimmt:[['vesz','fog','elvesz'],'nehmen'], einen:[['egy'],''], wagen:[['kocsi','bevásárlókocsi'],'der Wagen'],
    sie:[['ők'],''], kaufen:[['vesznek','vásárolnak'],'kaufen'], äpfel:[['almák','alma'],'der Apfel'],
    brot:[['kenyér'],'das Brot'], milch:[['tej'],'die Milch'], will:[['akar'],'wollen'], auch:[['is'],''],
    schokolade:[['csoki','csokoládé'],'die Schokolade'], sagt:[['mondja','mond'],'sagen'], heute:[['ma'],''],
    nicht:[['nem'],''], an:[['-nál / -nél','nál','nél','mellett'],''], der:[['a (névelő)','a','az'],''],
    kasse:[['pénztár','kassza'],'die Kasse'], wartet:[['vár'],'warten'], ein:[['egy'],''],
    alter:[['idős','öreg'],'alt'], mann:[['férfi','ember','bácsi'],'der Mann'], er:[['ő'],''],
    hat:[['(múlt idő segédszava)'].concat(AUX[0]),'haben'], seine:[['a saját','saját','az ő','a'],'sein'],
    brille:[['szemüveg'],'die Brille'], vergessen:[['elfelejtette','elfelejtett','otthon felejtette'],'vergessen'],
    ihm:[['neki'],''], geholfen:[['segített'],'helfen'], die:[['a (névelő)','a','az'],''],
    preise:[['árak','ár','árakat'],'der Preis'], vorgelesen:[['felolvasta','felolvasott'],'vorlesen'],
    sich:[['magát','maga'],''], gefreut:[['örült'],'sich freuen'], eine:[['egy'],''],
    geschenkt:[['ajándékozott','odaadott','adott'],'schenken']
  }},
{ id:3, title:'Der erste Schnee', scene:'❄️ ⛄ 🛷 ☕',
  body:'Heute Morgen hat es geschneit. Alles ist weiß. Lisa zieht ihre Stiefel an und läuft in den Garten. Ihr Bruder Max kommt auch. Sie bauen einen großen Schneemann. Er bekommt eine Karotte als Nase.\n\nAm Nachmittag sind die Kinder mit dem Schlitten auf den Hügel gefahren. Am Abend waren sie kalt, aber glücklich. Oma hat heißen Tee gekocht.',
  dict:{
    heute:[['ma'],''], morgen:[['reggel'],'der Morgen'], hat:[['(múlt idő segédszava)'].concat(AUX[0]),'haben'],
    es:[['az','ez'],''], geschneit:[['havazott','esett a hó'],'schneien'], alles:[['minden'],''], ist:[['van'],'sein'],
    weiß:[['fehér'],''], lisa:[['Lisa (név)','lisa'],''], zieht:[['felhúzza','felveszi','húz'],'anziehen'],
    ihre:[['a saját','saját','az ő','a'],''], stiefel:[['csizma','csizmát'],'der Stiefel'],
    an:[['fel (anziehen része)','fel'],'anziehen'], und:[['és'],''], läuft:[['fut','szalad'],'laufen'],
    in:[['-ba / -be','ba','be'],''], den:[['a (névelő)','a','az'],''], garten:[['kert'],'der Garten'],
    ihr:[['a saját','az ő','a'],''], bruder:[['fiútestvér','testvér','bátyja','öccse','báty','öcs'],'der Bruder'],
    max:[['Max (név)','max'],''], kommt:[['jön'],'kommen'], auch:[['is'],''], sie:[['ők'],''],
    bauen:[['építenek','épít'],'bauen'], einen:[['egy'],''], großen:[['nagy'],'groß'],
    schneemann:[['hóember'],'der Schneemann'], er:[['ő'],''], bekommt:[['kap'],'bekommen'], eine:[['egy'],''],
    karotte:[['répa','sárgarépa'],'die Karotte'], als:[['-ként','ként','mint'],''], nase:[['orr'],'die Nase'],
    am:[['-kor / -n','kor','n','on','en','ban'],'an dem'], nachmittag:[['délután'],'der Nachmittag'],
    sind:[['(múlt idő segédszava)'].concat(AUX[0]),'sein'], die:[['a (névelő)','a','az'],''],
    kinder:[['gyerekek','gyerek'],'das Kind'], mit:[['-val / -vel','val','vel','együtt'],''], dem:[['a (névelő)','a','az'],''],
    schlitten:[['szánkó','szán'],'der Schlitten'], auf:[['-ra / -re','ra','re','fel','felre'],''],
    hügel:[['domb'],'der Hügel'], gefahren:[['mentek','szánkóztak','ment'],'fahren'], abend:[['este'],'der Abend'],
    waren:[['voltak','volt'],'sein'], kalt:[['hideg','fáztak'],''], aber:[['de'],''],
    glücklich:[['boldog','boldogok'],''], oma:[['nagymama','nagyi','mama'],'die Oma'],
    heißen:[['forró'],'heiß'], tee:[['tea','teát'],'der Tee'], gekocht:[['főzött','főzte','készített'],'kochen']
  }}
];

// Steirisch / osztrák beszélt alak (csak tájékoztatás, nem kell beírni)
window.STEIR = {
  ist:'is', nicht:'net', ein:'a', eine:'a', einen:'an', einem:'an', auch:'a', heute:'heit', hat:'hot',
  war:'woa', waren:'woan', kalt:'koid', müde:'miad', wasser:'Wossa', dann:'donn', schnell:'schnö',
  kleiner:'klaner', hause:"hoam (nach Hause → hoam)", gegangen:'gangen', gelaufen:'grennt',
  gelacht:'glocht', milch:'Müch', will:'wü', schokolade:'Schoko', garten:'Gortn', abend:'Obnd',
  morgen:'in da Fruah (reggel)', kinder:'Kinda', großen:'groaßn', haus:'Haus', mann:'Mau',
  geholfen:'gholfn', gekocht:'kocht', getragen:'trogn', aber:'owa', alles:'ois', glücklich:'glickli'
};

// "Ez nem az a…" megjegyzések a buborékba
window.NOTES = {
  teich:'kis tó · nagy tó = der See · die See = tenger',
  geholfen:'helfen = segíteni ≠ holen (hozni → geholt)',
  morgen:'der Morgen = reggel · morgen (kisbetű) = holnap',
  gelaufen:'laufen = futni, menni · gehen = gyalog menni',
  getragen:'tragen = cipelni, hordani (ruhát is)',
  gefahren:'fahren = járművel menni · gehen = gyalog',
  vergessen:'nincs ge- elöl: az alak ugyanaz, mint az alapalak',
  vorgelesen:'vor + ge + lesen: az elöljáró elöl marad',
  wagen:'der Wagen = kocsi · wagen (ige) = merni, kockáztatni'
};
// Szereplők hangja felolvasáskor (p = hangmagasság, r = tempó). Az idézőjeles („…“) beszédet
// annak a szereplőnek a hangja mondja, akinek a neve közvetlenül előtte áll.
window.CAST = {
  Mama:{p:1.25,r:.85}, Tom:{p:1.6,r:.95}, Anna:{p:1.35,r:.9}, Lisa:{p:1.6,r:.95}, Max:{p:1.45,r:.95},
  Oma:{p:1.05,r:.72}, Mann:{p:.7,r:.78}, Koch:{p:.8,r:.85}, Chefin:{p:1.2,r:.88}
};
// múlt idejű melléknévi igenevek: -t = szabályos, -en = rendhagyó
window.PARTS = new Set(['getragen','gelaufen','gesprungen','gelacht','gegangen','vergessen','geholfen','vorgelesen','gefreut','geschenkt','geschneit','gefahren','gekocht']);
