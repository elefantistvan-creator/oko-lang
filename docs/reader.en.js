// Okoling – Reader in English: the German texts are the same, only the meanings (and notes) are in English.
// Format: word -> [accepted English meanings]; the first is shown, the others are accepted too.
(function(){
  if((window.TGT && window.TGT !== 'de') || window.LANG === 'hu' || window.LANG === 'ro' || !window.TEXTS) return;   // a többi anyanyelv egyelőre az angolt kapja
  const AUX = ['auxiliary verb','auxiliary','past','past tense','has','have','is','was'];
  const EN = {
  1:{
    bello:['Bello (name)','bello'], ist:['is'], ein:['a','an'], kleiner:['small','little'], hund:['dog'], er:['he'], wohnt:['lives'],
    mit:['with'], anna:['Anna (name)','anna'], in:['in'], einem:['a','an'], haus:['house'], jeden:['every','each'],
    morgen:['morning','in the morning'], geht:['goes'], den:['the (object)','the'], park:['park'], dort:['there'], spielt:['plays'],
    ball:['ball'], gestern:['yesterday'], war:['was'], es:['it'], kalt:['cold'],
    hat:['(auxiliary for the past)'].concat(AUX), eine:['a','an'], mütze:['hat','cap'], getragen:['wore','worn'],
    schnell:['fast','quickly'], zum:['to the','to'], teich:['pond'], gelaufen:['ran','run'], und:['and'],
    ins:['into the','into'], wasser:['water'], gesprungen:['jumped'], gelacht:['laughed'], dann:['then'],
    sind:['(auxiliary for the past)'].concat(AUX), sie:['they'], nach:['to'], hause:['home'], gegangen:['went','gone'],
    nass:['wet'], müde:['tired']
  },
  2:{
    mama:['mum','mom','mother'], und:['and'], tom:['Tom (name)','tom'], gehen:['go'], in:['in','into'], den:['the (object)','the'],
    supermarkt:['supermarket','shop'], nimmt:['takes'], einen:['a','an'], wagen:['trolley','cart'], sie:['they'],
    kaufen:['buy'], äpfel:['apples','apple'], brot:['bread'], milch:['milk'], will:['wants'], auch:['also','too'],
    schokolade:['chocolate'], sagt:['says'], heute:['today'], nicht:['not'], an:['at'], der:['the'],
    kasse:['checkout','till'], wartet:['waits','is waiting'], ein:['a','an'], alter:['old'], mann:['man'],
    er:['he'], hat:['(auxiliary for the past)'].concat(AUX), seine:['his'], brille:['glasses'],
    vergessen:['forgot','forgotten'], ihm:['him','to him'], geholfen:['helped'], die:['the'],
    preise:['prices','price'], vorgelesen:['read out','read aloud','read'], sich:['himself','oneself'],
    gefreut:['was glad','was happy'], eine:['a','an'], geschenkt:['gave','given (as a gift)']
  },
  3:{
    heute:['today'], morgen:['morning','in the morning'], hat:['(auxiliary for the past)'].concat(AUX), es:['it'],
    geschneit:['snowed'], alles:['everything'], ist:['is'], weiß:['white'], lisa:['Lisa (name)','lisa'],
    zieht:['puts on','pulls'], ihre:['her'], stiefel:['boots','boot'], an:['(part of anziehen: to put on)','on'],
    und:['and'], läuft:['runs'], in:['in','into'], den:['the (object)','the'], garten:['garden'], ihr:['her'],
    bruder:['brother'], max:['Max (name)','max'], kommt:['comes'], auch:['also','too'], sie:['they'],
    bauen:['build','make'], einen:['a','an'], großen:['big','large'], schneemann:['snowman'], er:['he','it'], bekommt:['gets'],
    eine:['a','an'], karotte:['carrot'], als:['as'], nase:['nose'], am:['in the','on the','at'], nachmittag:['afternoon'],
    sind:['(auxiliary for the past)'].concat(AUX), die:['the'], kinder:['children','kids','child'], mit:['with'],
    dem:['the'], schlitten:['sledge','sled'], auf:['on','onto'], hügel:['hill'], gefahren:['went','rode','sledged'],
    abend:['evening'], waren:['were'], kalt:['cold'], aber:['but'], glücklich:['happy'],
    oma:['grandma','granny'], heißen:['hot'], tee:['tea'], gekocht:['made','brewed','cooked']
  }};
  TEXTS.forEach(t=>{
    const r = EN[t.id]; if(!r) return;
    Object.keys(t.dict).forEach(k=>{ if(r[k]) t.dict[k][0] = r[k]; });
  });
  Object.assign(window.NOTES, {
    teich:'small lake, pond · big lake = der See · die See = the sea',
    geholfen:'helfen = to help ≠ holen (to fetch → geholt)',
    morgen:'der Morgen = morning · morgen (small m) = tomorrow',
    gelaufen:'laufen = to run, to walk · gehen = to go on foot',
    getragen:'tragen = to carry, to wear (clothes too)',
    gefahren:'fahren = to go by vehicle · gehen = on foot',
    vergessen:'no ge- in front: the form is the same as the basic form',
    vorgelesen:'vor + ge + lesen: the prefix stays in front',
    wagen:'der Wagen = trolley, car · wagen (verb) = to dare'
  });
  window.STEIR.morgen = 'in da Fruah (in the morning)';
})();
