// Okoling – lessons in English: the German sentences are the same, only the learner-language side, meaning and tip differ.
(function(){
  const EN = {
  1:{ hu:'to take (somewhere)',
    tip:'bringen = to take/bring something somewhere. Past: habe … gebracht. Direction: rauf (up), runter (down), rein (in), raus (out).',
    s:['I take the crate into the storeroom.','Are you taking the plates down to the cellar?','The cook takes the rubbish out.','We take the glasses up.','The boss takes the tray into the kitchen.',
       'I took the crate into the storeroom.','Did you take the rubbish out?','The cook took the plates down.','Tomorrow I\'ll take the glasses down.','We took the tray into the kitchen.']},
  2:{ hu:'to fetch, to get',
    tip:'holen = to go and get something and bring it back. Past: habe … geholt. From where? aus dem … (out of), von der … (from).',
    s:['I\'m getting milk from the fridge.','Will you bring the potatoes up from the cellar?','The cook fetches the pot.','We get glasses from the bar.','The boss brings the crate down.',
       'I got milk from the fridge.','Did you get bread?','The cook brought the vegetables in.','Tomorrow I\'ll get new gloves.','We got the crate from the storeroom.']},
  3:{ hu:'to go (on foot)',
    tip:'gehen = to go. Past with sein: bin … gegangen. Home = nach Hause.',
    s:['I\'m going to the storeroom.','Are you going to the cellar?','The cook goes out.','We go up to the office.','The boss goes into the kitchen.',
       'I went to the storeroom.','Did you go up to the office?','The cook went out.','Tomorrow I\'m going to the shop.','We went home.']},
  4:{ hu:'to come',
    tip:'kommen = to come. Past with sein: bin … gekommen. To work = zur Arbeit.',
    s:['I\'m coming into the kitchen.','When are you coming to work?','The cook comes down.','Tomorrow we\'re coming early.','The boss comes into the kitchen.',
       'I came to work late.','When did you come home?','The cook came up to the office.','We came by bus.','Tomorrow the boss is coming too.']},
  5:{ hu:'to put – STANDING',
    tip:'stellen = to put something standing up (glass, pot, crate). Past: habe … gestellt. Where to? auf den Tisch, ins Regal.',
    s:['I put the glasses on the shelf.','Are you putting the plates on the table?','The cook puts the pot on the stove.','We put the crates in the corner.','The boss puts the glasses in the machine.',
       'I put the glasses on the shelf.','Where did you put the crate?','The cook put the pot in the sink.','Tomorrow I\'ll put the crates in the storeroom.','We put the plates on the table.']},
  6:{ hu:'to put – LYING',
    tip:'legen = to put something lying down (knife, key, cloth, meat). Past: habe … gelegt. The same "put", but lying flat.',
    s:['I put the knife in the drawer.','Are you putting the cloth on the table?','The cook puts the meat in the fridge.','We put the gloves on the shelf.','The boss puts the key on the table.',
       'I put the knife in the drawer.','Where did you put the key?','The cook put the fish in the fridge.','Tomorrow I\'ll put the sacks in the storeroom.','We put the cloths next to the sink.']},
  7:{ hu:'to carry',
    tip:'tragen = to carry. du trägst, er trägt (ä!). Past: habe … getragen.',
    s:['I carry the sack up.','Are you carrying the crate?','The cook carries the pot down.','We carry the rubbish out.','The boss carries the tray in.',
       'I carried the sack up.','Did you carry the rubbish out?','The cook carried the crate into the storeroom.','Tomorrow I\'ll carry the crates down.','We carried the potatoes into the cellar.']},
  8:{ hu:'to put away, to tidy',
    tip:'wegräumen = to put away, einräumen = to load, ausräumen = to unload, aufräumen = to tidy up. weg/ein/aus/auf goes to the end of the sentence.',
    s:['I put the glasses away.','Are you loading the machine?','The cook unloads the machine.','We tidy up the storeroom.','The boss puts the plates away.',
       'I put the glasses away.','Did you unload the machine?','The cook tidied up the fridge.','Tomorrow I\'ll tidy up the storeroom.','We put the plates in the cupboard.']},
  9:{ hu:'to go by vehicle, to travel',
    tip:'fahren = to go by vehicle. du fährst, er fährt (ä!). Past with sein: bin … gefahren. To a town or country: nach Graz, nach Ungarn.',
    s:['I go to work by bus.','Are you driving home?','The cook is going to Graz.','Tomorrow we\'re going to Hungary.','The boss is going to the market.',
       'I drove to work.','Did you drive home?','The cook travelled to Vienna.','Tomorrow I\'m going to the market.','We travelled to Hungary.']},
  10:{ hu:'where is it?',
    tip:'Where to? → ins, in den (movement). Where? → im, in der, auf dem (rest). steht = stands, liegt = lies, ist = is.',
    s:['The crate is in the storeroom.','Where are the glasses?','The glasses are (standing) on the shelf.','The knife is (lying) in the drawer.','The pot is (standing) on the stove.',
       'The key is (lying) on the table.','The cook is in the cellar.','The boss is in the office.','Where are the potatoes?','The sacks are (lying) in the cellar.']}
  };
  if(window.LANG === 'hu' || window.LANG === 'ro' || !window.LESSONS) return;   // a többi anyanyelv (uk, ar, es, it, fr) egyelőre az angolt kapja
  LESSONS.forEach(l=>{
    const r = EN[l.id]; if(!r) return;
    l.hu = r.hu; l.tip = r.tip;
    r.s.forEach((t,i)=>{ if(l.s[i]) l.s[i][0] = t; });
  });
})();
