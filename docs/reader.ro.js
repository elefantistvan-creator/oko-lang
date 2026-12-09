// OkO – Olvasó románul: a német szövegek ugyanazok, csak a jelentések (és a megjegyzések) románul.
// Formátum: szó -> [elfogadott román jelentések]; az első látszik, a többit is elfogadja (ékezet nélkül is).
(function(){
  if((window.TGT && window.TGT !== 'de') || window.LANG !== 'ro' || !window.TEXTS) return;
  const AUX = ['verb auxiliar','auxiliar','trecut','timpul trecut','este','a fost'];
  const RO = {
  1:{
    bello:['Bello (nume)','bello'], ist:['este','e'], ein:['un','o'], kleiner:['mic'], hund:['câine'], er:['el'], wohnt:['locuiește','stă'],
    mit:['cu','împreună'], anna:['Anna (nume)','anna'], in:['în'], einem:['un','o'], haus:['casă'], jeden:['fiecare','în fiecare'],
    morgen:['dimineață','dimineața'], geht:['merge'], den:['articol (pe)','articol'], park:['parc'], dort:['acolo'], spielt:['se joacă','joacă'],
    ball:['minge'], gestern:['ieri'], war:['era','a fost'], es:['(el, ea – impersonal)','el','ea','e'], kalt:['frig','rece'],
    hat:['(auxiliar pentru trecut)'].concat(AUX), eine:['o','un'], mütze:['căciulă'], getragen:['a purtat','purtat'],
    schnell:['repede','rapid'], zum:['la','spre'], teich:['iaz','lac mic'], gelaufen:['a alergat','a fugit','alergat'], und:['și'],
    ins:['în'], wasser:['apă'], gesprungen:['a sărit','sărit'], gelacht:['a râs','râs'], dann:['apoi','după aceea'],
    sind:['(auxiliar pentru trecut)'].concat(AUX), sie:['ei','ele'], nach:['spre','la'], hause:['acasă'], gegangen:['au mers','a mers','mers','au plecat'],
    nass:['ud'], müde:['obosit']
  },
  2:{
    mama:['mama','mamă'], und:['și'], tom:['Tom (nume)','tom'], gehen:['merg'], in:['în'], den:['articol (pe)','articol'],
    supermarkt:['supermarket','magazin'], nimmt:['ia'], einen:['un','o'], wagen:['cărucior','coș'], sie:['ei','ele'],
    kaufen:['cumpără'], äpfel:['mere','măr'], brot:['pâine'], milch:['lapte'], will:['vrea'], auch:['și','de asemenea'],
    schokolade:['ciocolată'], sagt:['spune','zice'], heute:['azi','astăzi'], nicht:['nu'], an:['la','lângă'], der:['articol (al, a)','articol'],
    kasse:['casă (de marcat)','casa','casierie'], wartet:['așteaptă'], ein:['un','o'], alter:['bătrân','în vârstă'], mann:['bărbat','om','domn'],
    er:['el'], hat:['(auxiliar pentru trecut)'].concat(AUX), seine:['lui','său','sa','ochelarii lui'], brille:['ochelari'],
    vergessen:['a uitat','uitat'], ihm:['lui','îi'], geholfen:['a ajutat','ajutat'], die:['articol (-le, -a)','articol'],
    preise:['prețuri','prețurile','preț'], vorgelesen:['a citit cu voce tare','a citit','citit'], sich:['se','pe sine'],
    gefreut:['s-a bucurat','bucurat'], eine:['o','un'], geschenkt:['a dăruit','a dat','dăruit']
  },
  3:{
    heute:['azi','astăzi'], morgen:['dimineață','dimineața'], hat:['(auxiliar pentru trecut)'].concat(AUX), es:['(el, ea – impersonal)','el','ea','e'],
    geschneit:['a nins','nins'], alles:['totul','tot'], ist:['este','e'], weiß:['alb'], lisa:['Lisa (nume)','lisa'],
    zieht:['își pune','trage','încalță'], ihre:['ei','său','sa'], stiefel:['cizme','cizmă'], an:['(parte din anziehen: a se încălța)','pune'],
    und:['și'], läuft:['aleargă','fuge'], in:['în'], den:['articol (pe)','articol'], garten:['grădină'], ihr:['ei','său'],
    bruder:['frate','fratele'], max:['Max (nume)','max'], kommt:['vine'], auch:['și','de asemenea'], sie:['ei','ele'],
    bauen:['construiesc','fac'], einen:['un','o'], großen:['mare'], schneemann:['om de zăpadă'], er:['el'], bekommt:['primește'],
    eine:['o','un'], karotte:['morcov'], als:['ca','drept'], nase:['nas'], am:['la','în','după'], nachmittag:['după-amiază','după-amiaza'],
    sind:['(auxiliar pentru trecut)'].concat(AUX), die:['articol (-le, -a)','articol'], kinder:['copii','copiii','copil'], mit:['cu'],
    dem:['articol','cu'], schlitten:['sanie','sania'], auf:['pe','sus pe'], hügel:['deal'], gefahren:['au mers','s-au dat','au fost','mers'],
    abend:['seară','seara'], waren:['erau','au fost'], kalt:['frig','înghețați','rece'], aber:['dar'], glücklich:['fericit','fericiți'],
    oma:['bunica','bunică'], heißen:['fierbinte'], tee:['ceai'], gekocht:['a făcut','a fiert','a pregătit']
  }};
  TEXTS.forEach(t=>{
    const r = RO[t.id]; if(!r) return;
    Object.keys(t.dict).forEach(k=>{ if(r[k]) t.dict[k][0] = r[k]; });
  });
  Object.assign(window.NOTES, {
    teich:'lac mic · lac mare = der See · die See = mare (marea)',
    geholfen:'helfen = a ajuta ≠ holen (a aduce → geholt)',
    morgen:'der Morgen = dimineață · morgen (cu literă mică) = mâine',
    gelaufen:'laufen = a alerga, a merge · gehen = a merge pe jos',
    getragen:'tragen = a căra, a purta (și haine)',
    gefahren:'fahren = a merge cu un vehicul · gehen = pe jos',
    vergessen:'fără ge- în față: forma e aceeași ca forma de bază',
    vorgelesen:'vor + ge + lesen: prefixul rămâne în față',
    wagen:'der Wagen = cărucior, mașină · wagen (verb) = a îndrăzni'
  });
  window.STEIR.morgen = 'in da Fruah (dimineața)';
})();
