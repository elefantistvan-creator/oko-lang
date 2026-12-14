// Okoling – lengyel anyanyelv a szintfelmérőhöz: a gyors ellenőrző kérdések („ismered ezt a szót?”) jelentése lengyelül, minden tanulható nyelvre.
// A gyakorlo.js (német FM_CHK) és az fm.xx.js csomagok UTÁN töltődik be, és hozzáadja a „pl” mezőt.
'use strict';
(() => {
  const PL = {
    de:{ wohne:'mieszkam', trinke:'piję', nett:'miła, sympatyczna', Abend:'wieczór', Zeit:'czas', krank:'chory', aufstehen:'wstawać', 'aufgeräumt':'posprzątałem', gekocht:'ugotowałem',
      spazieren:'spacerować', 'verständigen':'porozumiewać się', besuchen:'chodzić (na kurs), odwiedzać', Besprechung:'narada, spotkanie', gelten:'obowiązywać', 'äußern':'wyrazić',
      zunehmend:'coraz bardziej', Gemeinde:'gmina, władze lokalne', 'Maßnahmen':'środki, działania', klagen:'narzekają', deutlich:'wyraźnie, znacznie', Wohnraum:'mieszkania',
      'erwägt':'rozważa', 'Geschäftsführung':'zarząd firmy', genehmigt:'zatwierdzony', umsetzen:'wdrożyć', 'bemängeln':'krytykują', Auswirkungen:'skutki', unzureichend:'niewystarczająco' },
    en:{ live:'mieszkam', drink:'piję', nice:'miła', evening:'wieczór', time:'czas', small:'mały', ill:'chora', early:'wcześnie', tidied:'posprzątałam', cooked:'ugotowałam', bought:'kupiłam',
      tired:'zmęczona', communicate:'porozumiewać się', attend:'chodzić (na kurs)', meeting:'spotkanie, narada', apply:'obowiązywać', express:'wyrazić', surprised:'zaskoczeni',
      considerably:'znacznie', increasingly:'coraz bardziej', complain:'narzekają', council:'władze lokalne, rada miasta', affordable:'przystępny cenowo', measures:'środki, działania',
      considering:'rozważa', approved:'zatwierdzone', implemented:'wdrożony', implications:'konsekwencje', insufficiently:'niewystarczająco', convenes:'zbiera się' },
    es:{ Vivo:'mieszkam', Bebo:'piję', 'simpática':'miła', noche:'noc, wieczór', tiempo:'czas', 'pequeño':'mały', enferma:'chora', temprano:'wcześnie', 'limpié':'posprzątałam',
      'preparé':'przygotowałam', 'compré':'kupiłam', cansada:'zmęczona', comunicarme:'porozumiewać się', 'asistiría':'chodziłabym (na kurs)', 'reunión':'spotkanie, narada',
      'afectarán':'dotkną, będą dotyczyć', expresar:'wyrazić', 'sorprendió':'zaskoczyło', bastante:'dość, znacznie', quejan:'narzekają', ayuntamiento:'urząd miasta',
      asequibles:'przystępne cenowo', medidas:'środki, działania', plantea:'rozważa', aprueben:'zostaną zatwierdzone', repercusiones:'konsekwencje', plantilla:'personel', carecen:'brakuje im' },
    it:{ Abito:'mieszkam', Bevo:'piję', simpatica:'miła', sera:'wieczór', tempo:'czas', piccolo:'mały', malata:'chora', presto:'wcześnie', pulito:'posprzątałam', preparato:'przygotowałam',
      comprato:'kupiłam', stanca:'zmęczona', comunicare:'porozumiewać się', frequenterei:'chodziłabym (na kurs)', riunione:'spotkanie, narada', riguarderanno:'będą dotyczyć',
      esprimere:'wyrazić', sorpresi:'zaskoczeni', decisamente:'zdecydowanie, znacznie', lamentano:'narzekają', comune:'urząd miasta, gmina', accessibili:'przystępne cenowo',
      misure:'środki, działania', valuta:'rozważa', approvate:'zatwierdzone', ripercussioni:'konsekwencje', personale:'personel', mancano:'brakuje im' },
    fr:{ vis:'żyję, mieszkam', bois:'piję', sympa:'miła, sympatyczna', soir:'wieczór', temps:'czas', petit:'mały', malade:'chora', 'tôt':'wcześnie', 'nettoyé':'posprzątałam',
      'préparé':'przygotowałam', 'acheté':'kupiłam', 'fatiguée':'zmęczona', communiquer:'porozumiewać się', suivrais:'chodziłabym (na kurs)', 'réunion':'spotkanie, narada',
      concerneront:'będą dotyczyć', exprimer:'wyrazić', surpris:'zaskoczeni', nettement:'znacznie', plaignent:'narzekają', mairie:'urząd miasta', abordables:'przystępne cenowo',
      mesures:'środki, działania', envisage:'rozważa', 'approuvées':'zatwierdzone', 'répercussions':'konsekwencje', personnel:'personel', manquent:'brakuje im' }
  };
  const put = (chk, m) => { if(!chk) return; Object.entries(m).forEach(([k, v]) => { if(chk[k]) chk[k].pl = v; }); };
  if(typeof FM_CHK !== 'undefined') put(FM_CHK, PL.de);
  ['en','es','it','fr'].forEach(t => { if(window.FM_PACKS && FM_PACKS[t]) put(FM_PACKS[t].chk, PL[t]); });
})();
