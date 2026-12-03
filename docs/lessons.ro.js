// OkO – leckék románul: a német mondatok ugyanazok, csak a tanuló nyelvű oldal, a jelentés és a tipp más.
// Ha a nyelv román, ezek kerülnek a LESSONS magyar mezőinek helyére (a mentett haladás leckeazonosítója nem változik).
(function(){
  const RO = {
  1:{ hu:'a duce (undeva)',
    tip:'bringen = a duce ceva undeva. Trecut: habe … gebracht. Direcție: rauf (sus), runter (jos), rein (înăuntru), raus (afară).',
    s:['Duc lada în depozit.','Duci farfuriile jos în pivniță?','Bucătarul duce gunoiul afară.','Ducem paharele sus.','Șefa duce tava în bucătărie.',
       'Eu am dus lada în depozit.','Ai dus gunoiul afară?','Bucătarul a dus farfuriile jos.','Mâine duc paharele jos.','Noi am dus tava în bucătărie.']},
  2:{ hu:'a aduce, a lua (de undeva)',
    tip:'holen = a merge după ceva și a-l aduce. Trecut: habe … geholt. De unde? aus dem … (din), von der … (de la).',
    s:['Aduc lapte din frigider.','Aduci cartofii sus din pivniță?','Bucătarul aduce oala.','Aducem pahare de la bar.','Șefa aduce lada jos.',
       'Eu am adus lapte din frigider.','Ai adus pâine?','Bucătarul a adus legumele înăuntru.','Mâine aduc mănuși noi.','Noi am adus lada din depozit.']},
  3:{ hu:'a merge (pe jos)',
    tip:'gehen = a merge. Trecut cu sein: bin … gegangen. Acasă = nach Hause.',
    s:['Merg în depozit.','Mergi în pivniță?','Bucătarul iese afară.','Mergem sus în birou.','Șefa merge în bucătărie.',
       'Eu am mers în depozit.','Ai mers sus în birou?','Bucătarul a ieșit afară.','Mâine merg la magazin.','Noi am mers acasă.']},
  4:{ hu:'a veni',
    tip:'kommen = a veni. Trecut cu sein: bin … gekommen. La muncă = zur Arbeit.',
    s:['Vin în bucătărie.','Când vii la muncă?','Bucătarul vine jos.','Mâine venim devreme.','Șefa vine în bucătărie.',
       'Eu am venit târziu la muncă.','Când ai venit acasă?','Bucătarul a venit sus în birou.','Noi am venit cu autobuzul.','Mâine vine și șefa.']},
  5:{ hu:'a pune – ÎN PICIOARE',
    tip:'stellen = a pune ceva în picioare (pahar, oală, ladă). Trecut: habe … gestellt. Încotro? auf den Tisch, ins Regal.',
    s:['Pun paharele pe raft.','Pui farfuriile pe masă?','Bucătarul pune oala pe aragaz.','Punem lăzile în colț.','Șefa pune paharele în mașina de spălat.',
       'Eu am pus paharele pe raft.','Unde ai pus lada?','Bucătarul a pus oala în chiuvetă.','Mâine pun lăzile în depozit.','Noi am pus farfuriile pe masă.']},
  6:{ hu:'a pune – CULCAT',
    tip:'legen = a pune ceva culcat (cuțit, cheie, cârpă, carne). Trecut: habe … gelegt. Același „pun”, dar culcat.',
    s:['Pun cuțitul în sertar.','Pui cârpa pe masă?','Bucătarul pune carnea în frigider.','Punem mănușile pe raft.','Șefa pune cheia pe masă.',
       'Eu am pus cuțitul în sertar.','Unde ai pus cheia?','Bucătarul a pus peștele în frigider.','Mâine pun sacii în depozit.','Noi am pus cârpele lângă chiuvetă.']},
  7:{ hu:'a căra',
    tip:'tragen = a căra. du trägst, er trägt (ä!). Trecut: habe … getragen.',
    s:['Car sacul sus.','Tu cari lada?','Bucătarul cară oala jos.','Cărăm gunoiul afară.','Șefa cară tava înăuntru.',
       'Eu am cărat sacul sus.','Ai cărat gunoiul afară?','Bucătarul a cărat lada în depozit.','Mâine car lăzile jos.','Noi am cărat cartofii în pivniță.']},
  8:{ hu:'a strânge, a aranja',
    tip:'wegräumen = a strânge (a pune la loc), einräumen = a încărca, ausräumen = a descărca, aufräumen = a face ordine. weg/ein/aus/auf trece la sfârșitul propoziției.',
    s:['Strâng paharele.','Încarci mașina de spălat?','Bucătarul descarcă mașina de spălat.','Facem ordine în depozit.','Șefa strânge farfuriile.',
       'Eu am strâns paharele.','Ai descărcat mașina de spălat?','Bucătarul a făcut ordine în frigider.','Mâine fac ordine în depozit.','Noi am așezat farfuriile în dulap.']},
  9:{ hu:'a merge cu un vehicul, a călători',
    tip:'fahren = a merge cu un vehicul. du fährst, er fährt (ä!). Trecut cu sein: bin … gefahren. La un oraș, o țară: nach Graz, nach Ungarn.',
    s:['Merg cu autobuzul la muncă.','Mergi acasă cu mașina?','Bucătarul merge la Graz.','Mâine mergem în Ungaria.','Șefa merge la piață.',
       'Eu am mers cu mașina la muncă.','Ai mers acasă cu mașina?','Bucătarul a călătorit la Viena.','Mâine merg la piață.','Noi am călătorit în Ungaria.']},
  10:{ hu:'unde este?',
    tip:'Încotro? → ins, in den (mișcare). Unde? → im, in der, auf dem (repaus). steht = stă în picioare, liegt = stă culcat, ist = este.',
    s:['Lada este în depozit.','Unde sunt paharele?','Paharele stau pe raft.','Cuțitul zace în sertar.','Oala stă pe aragaz.',
       'Cheia zace pe masă.','Bucătarul este în pivniță.','Șefa este în birou.','Unde sunt cartofii?','Sacii zac în pivniță.']}
  };
  if(window.LANG !== 'ro' || !window.LESSONS) return;
  LESSONS.forEach(l=>{
    const r = RO[l.id]; if(!r) return;
    l.hu = r.hu; l.tip = r.tip;
    r.s.forEach((t,i)=>{ if(l.s[i]) l.s[i][0] = t; });
  });
})();
