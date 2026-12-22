// Contenu pédagogique du jeu, niveau CP. Tout se modifie ici : sons, mots, phrases, histoire.
//
// Notation d'un mot : "c.r.a-b.e_"
//   .   sépare deux graphèmes      -   sépare deux syllabes
//   _   lettre muette (affichée en gris)
//   x:y lettre x qui se lit comme y (par exemple s:z dans "rose")

export const SONS = {
  // graphème : [son API, image repère, mot repère]
  a:['a','airplane','avion'], i:['i','desert-island','île'], o:['o','olive','olive'], u:['y','factory','usine'], 'é':['e','school','école'], e:['ø','horse','cheval'],
  l:['l','crescent-moon','lune'], m:['m','motorcycle','moto'], r:['ʁ','robot','robot'], s:['s','backpack','sac'], n:['n','snowflake','neige'], v:['v','bicycle','vélo'], f:['f','rocket','fusée'],
  p:['p','red-apple','pomme'], t:['t','tomato','tomate'], d:['d','sauropod','dinosaure'], c:['k','duck','canard'], k:['k','koala','koala'], b:['b','banana','banane'], g:['ɡ','birthday-cake','gâteau'], j:['ʒ','newspaper','journal'], z:['z','zebra','zèbre'],
  ou:['u','wolf','loup'], oi:['wa','star','étoile'], ch:['ʃ','cat','chat'], on:['ɔ̃','lion','lion'], an:['ɑ̃','panda','panda'], en:['ɑ̃','tooth','dent'], in:['ɛ̃','rabbit','lapin'], ain:['ɛ̃','locomotive','train'],
  au:['o','automobile','auto'], eau:['o','sailboat','bateau'], ai:['ɛ','house','maison'], 'è':['ɛ','goat','chèvre'], 'ê':['ɛ','window','fenêtre'], eu:['ø','fire','feu'], gn:['ɲ','mountain','montagne'], ill:['ij','girl','fille'],
  ph:['f','telephone','téléphone'], qu:['k','shark','requin'], gu:['ɡ','guitar','guitare'], 's:z':['z','rose','rose'], 'c:s':['s','lemon','citron'], 'g:j':['ʒ','giraffe','girafe'],
};
// Variantes lues comme un graphème connu
export const ALIAS = { 'â':'a', 'ô':'o', 'û':'u', 'î':'i', y:'i', mm:'m', tt:'t', ll:'l', ss:'s', nn:'n', rr:'r', ff:'f', pp:'p', 'ç':'s', ge:'g:j', 'œu':'eu', om:'on', am:'an', em:'an', ei:'ai' };

const W = (code, img) => ({ code, img });
export const MOTS = {
  // l'ordre des lettres
  arbre:W('a.r-b.r.e_','deciduous-tree'), crabe:W('c.r.a-b.e_','crab'), carte:W('c.a.r-t.e_','world-map'), porte:W('p.o.r-t.e_','door'), livre:W('l.i-v.r.e_','green-book'), tigre:W('t.i-g.r.e_','tiger'), bras:W('b.r.a.s_','flexed-biceps'), tortue:W('t.o.r-t.u.e_','turtle'),
  cloche:W('c.l.o-ch.e_','bell'), 'clé':W('c.l.é','key'), plume:W('p.l.u-m.e_','feather'), 'flûte':W('f.l.û-t.e_','flute'), balle:W('b.a-ll.e_','tennis'), fil:W('f.i.l','thread'), mur:W('m.u.r','brick'), castor:W('c.a.s-t.o.r','beaver'), tarte:W('t.a.r-t.e_','pie'), cadre:W('c.a-d.r.e_','framed-picture'), grue:W('g.r.u.e_','building-construction'),
  pirate:W('p.i-r.a-t.e_','pirate-flag'), canard:W('c.a-n.a.r.d_','duck'), carotte:W('c.a-r.o-tt.e_','carrot'), cactus:W('c.a.c-t.u.s','cactus'), bol:W('b.o.l','bowl-with-spoon'), os:W('o.s','bone'), lac:W('l.a.c','national-park'), sac:W('s.a.c','backpack'), robot:W('r.o-b.o.t_','robot'),
  // les lettres en équipe
  loup:W('l.ou.p_','wolf'), poule:W('p.ou-l.e_','chicken'), roue:W('r.ou.e_','wheel'), souris:W('s.ou-r.i.s_','mouse-face'), ours:W('ou.r.s','bear'), fourmi:W('f.ou.r-m.i','ant'), roi:W('r.oi','person-with-crown'), voiture:W('v.oi-t.u-r.e_','automobile'), 'étoile':W('é-t.oi-l.e_','star'), poire:W('p.oi-r.e_','pear'),
  chat:W('ch.a.t_','cat'), vache:W('v.a-ch.e_','cow'), cheval:W('ch.e-v.a.l','horse'), mouche:W('m.ou-ch.e_','fly'), douche:W('d.ou-ch.e_','shower'),
  mouton:W('m.ou-t.on','ewe'), lion:W('l.i-on','lion'), avion:W('a-v.i-on','airplane'), bonbon:W('b.on-b.on','candy'), ballon:W('b.a-ll.on','soccer-ball'), poisson:W('p.oi-ss.on','fish'), savon:W('s.a-v.on','soap'), cochon:W('c.o-ch.on','pig'), dragon:W('d.r.a-g.on','dragon'),
  dent:W('d.en.t_','tooth'), volcan:W('v.o.l-c.an','volcano'), gant:W('g.an.t_','gloves'), panda:W('p.an-d.a','panda'), pantalon:W('p.an-t.a-l.on','jeans'), 'fantôme':W('f.an-t.ô-m.e_','ghost'), serpent:W('s.e:è.r-p.en.t_','snake'),
  lapin:W('l.a-p.in','rabbit'), sapin:W('s.a-p.in','evergreen-tree'), poussin:W('p.ou-ss.in','baby-chick'), requin:W('r.e-qu.in','shark'), train:W('t.r.ain','locomotive'), pain:W('p.ain','bread'), main:W('m.ain','raised-hand'),
  // les sons qui se ressemblent
  dino:W('d.i-n.o','sauropod'), 'bébé':W('b.é-b.é','baby'), robe:W('r.o-b.e_','dress'), salade:W('s.a-l.a-d.e_','green-salad'), bus:W('b.u.s','bus'), 'dé':W('d.é','game-die'), banane:W('b.a-n.a-n.e_','banana'), pomme:W('p.o-mm.e_','red-apple'), soupe:W('s.ou-p.e_','pot-of-food'), patate:W('p.a-t.a-t.e_','potato'), tomate:W('t.o-m.a-t.e_','tomato'), koala:W('k.o-a-l.a','koala'), vague:W('v.a-gu.e_','water-wave'), guitare:W('gu.i-t.a-r.e_','guitar'), 'vélo':W('v.é-l.o','bicycle'), navire:W('n.a-v.i-r.e_','ship'), olive:W('o-l.i-v.e_','olive'), sofa:W('s.o-f.a','couch-and-lamp'), feu:W('f.eu','fire'), 'fée':W('f.é.e_','woman-fairy'),
  journal:W('j.ou.r-n.a.l','newspaper'), judo:W('j.u-d.o','martial-arts-uniform'), bijou:W('b.i-j.ou','gem-stone'), 'zèbre':W('z.è-b.r.e_','zebra'),
  // un son, plusieurs écritures
  bateau:W('b.a-t.eau','sailboat'), 'gâteau':W('g.â-t.eau','birthday-cake'), 'château':W('ch.â-t.eau','castle'), chapeau:W('ch.a-p.eau','top-hat'), drapeau:W('d.r.a-p.eau','triangular-flag'), cadeau:W('c.a-d.eau','wrapped-gift'), manteau:W('m.an-t.eau','coat'), taureau:W('t.au-r.eau','ox'), dauphin:W('d.au-ph.in','dolphin'),
  'chèvre':W('ch.è-v.r.e_','goat'), balai:W('b.a-l.ai','broom'), lait:W('l.ai.t_','glass-of-milk'), 'fenêtre':W('f.e-n.ê-t.r.e_','window'), 'flèche':W('f.l.è-ch.e_','bow-and-arrow'), baleine:W('b.a-l.ei-n.e_','whale'), neige:W('n.ei-g:j.e_','snowflake'),
  fleur:W('f.l.eu.r','blossom'), jeu:W('j.eu','video-game'), bleu:W('b.l.eu','blue-circle'), neuf:W('n.eu.f','keycap-9'), 'cœur':W('c.œu.r','red-heart'), tracteur:W('t.r.a.c-t.eu.r','tractor'),
  montagne:W('m.on-t.a-gn.e_','mountain'), champignon:W('ch.am-p.i-gn.on','mushroom'), peigne:W('p.ei-gn.e_','hair-pick'), 'araignée':W('a-r.ai-gn.é.e_','spider'), ligne:W('l.i-gn.e_','straight-ruler'),
  fille:W('f.ill.e_','girl'), chenille:W('ch.e-n.ill.e_','bug'), papillon:W('p.a-p.ill-on','butterfly'), 'téléphone':W('t.é-l.é-ph.o-n.e_','telephone'), 'éléphant':W('é-l.é-ph.an.t_','elephant'), phoque:W('ph.o-qu.e_','seal'), casque:W('c.a.s-qu.e_','rescue-workers-helmet'), coq:W('c.o.q:c','rooster'),
  // lettres qui changent de son, lettres muettes, grands mots
  rose:W('r.o-s:z.e_','rose'), maison:W('m.ai-s:z.on','house'), 'fusée':W('f.u-s:z.é.e_','rocket'), oiseau:W('oi-s:z.eau','bird'), fraise:W('f.r.ai-s:z.e_','strawberry'), valise:W('v.a-l.i-s:z.e_','luggage'), citron:W('c:s.i-t.r.on','lemon'), cerise:W('c:s.e-r.i-s:z.e_','cherries'), 'citrouille':W('c:s.i-t.r.ou-ill.e_','jack-o-lantern'), 'glaçon':W('g.l.a-ç.on','ice'), souricette:W('s.ou-r.i-c:s.e:è-tt.e_','mouse-face'), 'princesse':W('p.r.in-c:s.e:è-ss.e_','princess'), 
  girafe:W('g:j.i-r.a-f.e_','giraffe'), fromage:W('f.r.o-m.a-g:j.e_','cheese-wedge'), pigeon:W('p.i-ge.on','dove'), bougie:W('b.ou-g:j.i.e_','candle'), nuage:W('n.u-a-g:j.e_','cloud'), singe:W('s.in-g:j.e_','monkey'), orange:W('o-r.an-g:j.e_','tangerine'),
  renard:W('r.e-n.a.r.d_','fox'), lit:W('l.i.t_','bed'), 'éclair':W('é-c.l.ai.r','high-voltage'), crocodile:W('c.r.o-c.o-d.i-l.e_','crocodile'), 'dinosaure':W('d.i-n.o-s:z.au-r.e_','t-rex'), 'pyjama':W('p.y-j.a-m.a','sleeping-face'), 'hélicoptère':W('h_.é-l.i-c.o.p-t.è-r.e_','helicopter'), parapluie:W('p.a-r.a-p.l.ui.e_','umbrella'), escargot:W('e:è.s-c.a.r-g.o.t_','snail'), trompette:W('t.r.om-p.e:è-tt.e_','trumpet'), 'épée':W('é-p.é.e_','crossed-swords'), 'coffre':W('c.o-ff.r.e_','toolbox'),
};
SONS.ui = ['ɥi','umbrella','parapluie'];
// Mots sans image, pour les phrases
export const OUTILS = { le:'l.e', la:'l.a', les:'l.es', des:'d.es', un:'un', une:'u.n.e_', a:'a', et:'et', est:'est', il:'i.l', elle:'e:è-ll.e_', dans:'d.an.s_', sur:'s.u.r', sous:'s.ou.s_', avec:'a-v.e:è.c', son:'s.on', sa:'s.a', mon:'m.on', du:'d.u', de:'d.e', au:'au', petit:'p.e-t.i.t_', petite:'p.e-t.i-t.e_', grand:'g.r.an.d_', rouge:'r.ou-g:j.e_', noir:'n.oi.r', mange:'m.an-g:j.e_', roule:'r.ou-l.e_', saute:'s.au-t.e_', voit:'v.oi.t_', tire:'t.i-r.e_', dort:'d.o.r.t_', cache:'c.a-ch.e_', cherche:'ch.e:è.r-ch.e_', trouve:'t.r.ou-v.e_', ouvre:'ou-v.r.e_', joue:'j.ou.e_', regarde:'r.e-g.a.r-d.e_', tombe:'t.om-b.e_', vole:'v.o-l.e_', nage:'n.a-g:j.e_', vite:'v.i-t.e_', pas:'p.a.s_', ne:'n.e', veut:'v.eu.t_', lire:'l.i-r.e_', mots:'m.o.t_.s_', zigzag:'z.i.g-z.a.g', nino:'n.i-n.o', 'très':'t.r.è.s_', content:'c.on-t.en.t_', triste:'t.r.i.s-t.e_', nuit:'n.ui.t_', plage:'p.l.a-g:j.e_', grotte:'g.r.o-tt.e_', 'trésor':'t.r.é-s:z.o.r', monte:'m.on-t.e_', perdu:'p.e:è.r-d.u', ami:'a-m.i', noire:'n.oi-r.e_', donne:'d.o-nn.e_', chante:'ch.an-t.e_', derrière:'d.e:è-rr.i-è-r.e_' };

const S = s => s.split(' ');
// or : séries à ne pas confondre (l'ordre des lettres). foc : graphèmes travaillés. ph : [phrase, images de la bonne réponse]
export const LIRE = [
 { nom:'La plage à l\'envers', decor:'plage', niveaux:[
  { titre:'or ro', foc:['r','l'], or:['a.r r.a','o.r r.o','i.l l.i','u.r r.u','a.l l.a','o.s s.o'], mots:S('mur os bol fil lac sac robot'), ph:[['Le robot a un sac.','robot sac'],['Le robot est sur le mur.','robot mur']] },
  { titre:'par pra', foc:['r'], or:['p.a.r p.r.a r.a.p','t.a.r t.r.a r.a.t','c.o.r c.r.o r.o.c','b.a.r b.r.a r.a.b','f.o.r f.r.o','t.i.r t.r.i r.i.t'], mots:S('crabe carte porte bras tarte tortue tigre'), ph:[['Le crabe a une carte.','crabe carte'],['La tortue tire une porte.','tortue porte'],['Le tigre mange une tarte.','tigre tarte']] },
  { titre:'bal bla', foc:['l'], or:['b.a.l b.l.a l.a.b','f.i.l f.l.i','c.a.l c.l.a l.a.c','p.o.l p.l.o l.o.p','p.u.l p.l.u','s.o.l l.o.s'], mots:S('clé plume flûte balle bol fil cloche'), ph:[['Le crabe cache une clé.','crabe clé'],['Le canard joue de la flûte.','canard flûte'],['Le tigre a une balle.','tigre balle']] },
  { titre:'arbre livre', foc:['r'], or:['v.i.r v.r.i','d.o.r d.r.o r.o.d','g.a.r g.r.a','b.o.r b.r.o r.o.b','c.a.r c.r.a','t.o.r t.r.o'], mots:S('arbre livre cadre castor canard grue pirate carotte'), ph:[['Le castor est sur un arbre.','castor arbre'],['Le pirate cache un livre.','pirate livre'],['Le canard tire une carotte.','canard carotte']] },
  { titre:'', boss:true, foc:['r','l'], or:['p.a.r p.r.a','b.a.l b.l.a','c.o.r c.r.o r.o.c','f.i.l f.l.i','t.i.r t.r.i','g.o.l g.l.o'], mots:S('crabe arbre carte tortue cloche plume pirate castor'), ph:[['Le crabe a perdu son livre.','crabe livre'],['La tortue porte une cloche.','tortue cloche'],['Le pirate regarde la carte.','pirate carte']] } ]},
 { nom:'La jungle des équipes', decor:'jungle', niveaux:[
  { titre:'ou oi', foc:['ou','oi'], or:['l.ou l.oi','r.ou r.oi','t.ou.r t.r.ou','t.oi.r t.r.oi','f.ou.r f.r.ou','v.oi.r v.r.oi'], mots:S('loup poule roue souris ours roi voiture étoile poire'), ph:[['Le loup roule dans une voiture.','loup voiture'],['La souris mange une poire.','souris poire'],['Le roi voit une étoile.','roi étoile']] },
  { titre:'ch', foc:['ch'], or:['ch.a s.a','ch.ou s.ou','ch.i s.i','ch.o.c s.o.c','ch.a.r s.a.r','a.ch ch.a'], mots:S('chat vache cheval mouche douche cloche'), ph:[['Le chat est sous la douche.','chat douche'],['La vache cherche une mouche.','vache mouche'],['Le cheval a une roue.','cheval roue']] },
  { titre:'on ou', foc:['on','ou'], or:['t.on t.ou','b.on b.ou','m.on m.ou','r.on r.ou n.ou','f.on f.ou','s.on s.ou'], mots:S('mouton lion avion bonbon ballon poisson savon cochon dragon'), ph:[['Le mouton est dans un avion.','mouton avion'],['Le lion mange un bonbon.','lion bonbon'],['Le cochon joue avec un ballon.','cochon ballon']] },
  { titre:'an en', foc:['an','en'], or:['t.an t.on','p.an p.on','l.an l.on','d.an d.on','v.en v.on','g.r.an g.r.on'], mots:S('dent volcan gant panda pantalon fantôme serpent'), ph:[['Le panda cherche son pantalon.','panda pantalon'],['Le fantôme a perdu une dent.','fantôme dent'],['Le serpent dort sur un gant.','serpent gant']] },
  { titre:'in ain', boss:true, foc:['in','ain'], or:['l.in l.an l.on','p.in p.an p.on','s.in s.an s.on','m.ain m.an m.on','t.r.ain t.r.an','f.in f.an f.on'], mots:S('lapin sapin poussin requin train pain main'), ph:[['Le lapin conduit un train.','lapin train'],['Le poussin mange du pain.','poussin pain'],['Le requin est sous le sapin.','requin sapin']] } ]},
 { nom:'Le canyon des échos', decor:'canyon', niveaux:[
  { titre:'b d', foc:['b','d'], duel:['b','d'], or:['b.a d.a','b.i d.i','b.ou d.ou','b.on d.on','b.r.a d.r.a','b.o.r d.o.r'], mots:S('dino bébé robe salade bus dé robot dragon'), ph:[['Le bébé est sur le dino.','bébé dino'],['Le robot mange de la salade.','robot salade'],['Le dragon tire le bus.','dragon bus']] },
  { titre:'p b', foc:['p','b'], or:['p.a b.a','p.ou b.ou','p.on b.on','p.r.i b.r.i','p.l.a b.l.a','p.ain b.ain'], mots:S('banane pomme soupe poule bol patate balle'), ph:[['La poule mange de la soupe.','poule soupe'],['Le bébé a une pomme.','bébé pomme'],['Le panda cache une banane.','panda banane']] },
  { titre:'t d c g', foc:['t','d','c','g'], or:['t.a d.a','t.oi d.oi','t.r.ou d.r.ou','c.a g.a','c.ou g.ou','c.r.i g.r.i'], mots:S('tomate salade gant canard koala guitare tigre cadre vague'), ph:[['Le koala joue de la guitare.','koala guitare'],['Le tigre voit une vague.','tigre vague'],['Le canard mange une tomate.','canard tomate']] },
  { titre:'f v', foc:['f','v'], or:['f.a v.a','f.i v.i','f.ou v.ou','f.oi v.oi','f.r.a v.r.a','f.in v.in'], mots:S('vélo navire olive sofa feu fée vache fourmi'), ph:[['La fée roule sur un vélo.','fée vélo'],['La fourmi est sur le sofa.','fourmi sofa'],['La vache est dans un navire.','vache navire']] },
  { titre:'ch j s z', boss:true, foc:['ch','j','s','z'], or:['ch.a j.a','ch.ou j.ou','s.a z.a','s.ou z.ou','j.e ch.e','z.o s.o'], mots:S('journal judo bijou cheval zèbre savon cochon'), ph:[['Le zèbre regarde un journal.','zèbre journal'],['Le cheval cherche un bijou.','cheval bijou'],['Le chat vole le savon.','chat savon']] } ]},
 { nom:'La banquise aux déguisements', decor:'banquise', niveaux:[
  { titre:'au eau', foc:['au','eau'], or:['b.eau b.ou','p.eau p.ou','ch.au ch.ou','t.eau t.ou','s.au s.ou','d.eau d.ou'], mots:S('bateau gâteau château chapeau drapeau cadeau manteau taureau'), ph:[['Le taureau a un grand chapeau.','taureau chapeau'],['Il y a un drapeau sur le château.','drapeau château'],['Le lapin ouvre son cadeau.','lapin cadeau']] },
  { titre:'ai è ê ei', foc:['ai','è','ê'], or:['l.ai l.oi','m.ai m.oi','f.ai f.oi','r.ai r.oi','p.ai p.oi','v.ai v.oi'], mots:S('chèvre balai lait fenêtre flèche baleine'), ph:[['La chèvre vole sur un balai.','chèvre balai'],['La baleine voit un bateau.','baleine bateau'],['Le chat est derrière la fenêtre.','chat fenêtre']] },
  { titre:'eu œu', foc:['eu'], or:['f.eu f.ou','j.eu j.ou','p.eu p.ou','d.eu d.ou','b.l.eu b.l.ou','n.eu n.ou'], mots:S('feu fleur jeu bleu neuf cœur tracteur'), ph:[['Le cochon roule sur un tracteur.','cochon tracteur'],['Le dragon mange une fleur.','dragon fleur'],['Le robot a un cœur.','robot cœur']] },
  { titre:'gn', foc:['gn'], or:['t.an t.on','m.ai m.oi','r.on r.ou n.ou'], mots:S('montagne champignon peigne araignée'), ph:[['L\'araignée est sur un champignon.','araignée champignon'],['Le lion cherche son peigne.','lion peigne'],['Le train monte la montagne.','train montagne']] },
  { titre:'ph qu ill', boss:true, foc:['ph','qu','ill'], or:['ph.o v.o','qu.i gu.i','ph.a v.a','qu.é gu.é'], mots:S('téléphone éléphant phoque casque coq fille papillon dauphin'), ph:[['L\'éléphant a un casque rouge.','éléphant casque'],['Le phoque regarde un papillon.','phoque papillon'],['Le coq vole le téléphone.','coq téléphone']] } ]},
 { nom:'La forêt des lettres fantômes', decor:'foret', niveaux:[
  { titre:'s ss', foc:['s:z','s'], or:['z.on s.on','z.é s.é','z.eau s.eau','z.i s.i'], mots:S('rose maison fusée oiseau fraise valise poisson'), ph:[['L\'oiseau vole dans une fusée.','oiseau fusée'],['Le poisson a une valise.','poisson valise'],['La souris mange une fraise.','souris fraise']] },
  { titre:'ce ci ç', foc:['c:s'], or:['s.i c.i','s.on c.on','s.e c.e','s.é c.é'], mots:S('citron cerise glaçon princesse citrouille'), ph:[['La princesse mange un citron.','princesse citron'],['Le fantôme est dans la citrouille.','fantôme citrouille'],['Le koala mange une cerise.','koala cerise']] },
  { titre:'ge gi', foc:['g:j'], or:['j.i g.i','j.on g.on','j.a g.a','j.ou g.ou'], mots:S('girafe fromage pigeon bougie nuage singe orange'), ph:[['La girafe voit un nuage.','girafe nuage'],['Le singe mange une orange.','singe orange'],['La souris vole le fromage.','souris fromage']] },
  { titre:'chat loup', foc:['t','d','s'], mots:S('renard lit loup chat lait dent robot escargot gant serpent'), or:['r.a.t t.a.r','l.i i.l','ch.a a.ch','l.ou ou.l'], ph:[['Le renard dort dans un lit.','renard lit'],['Le loup a perdu ses gants.','loup gant'],['L\'escargot est sur le lit.','escargot lit']] },
  { titre:'', boss:true, foc:['r','l','oi','ou','on'], or:['p.l.a p.a.l','c.r.o c.o.r','g.r.i g.i.r'], mots:S('crocodile dinosaure hélicoptère parapluie escargot trompette champignon citrouille'), ph:[['Le crocodile est dans un hélicoptère.','crocodile hélicoptère'],['Le dinosaure joue de la trompette.','dinosaure trompette'],['L\'escargot a un petit parapluie.','escargot parapluie']] } ]},
 { nom:'Le grand volcan', decor:'volcan', niveaux:[
  { titre:'la trace', foc:['on','ou'], or:['t.r.ou t.ou.r','g.r.o g.o.r'], mots:S('dragon grue citron chèvre tracteur'), ph:[['Le dragon porte un parapluie.','dragon parapluie']], textes:[
    { t:'Zigzag roule très vite. Il a un grand sac noir. Dans le sac, il cache les mots.', q:'q1', r:['les mots','un gâteau','un chat'] }, { t:'La nuit tombe. Nino regarde la carte. Il trouve la grotte.', q:'q2', r:['la grotte','la plage','un avion'] } ] },
  { titre:'la grotte', foc:['r','l'], or:['c.r.i c.i.r','p.l.a p.a.l'], mots:S('crocodile fromage coffre bougie clé'), ph:[['Le crocodile cherche la clé.','crocodile clé']], textes:[
    { t:'La grotte est noire. Nino a une bougie. Il voit un crocodile. Le crocodile dort.', q:'q3', r:['il dort','il nage','il mange'] }, { t:'Il y a une porte rouge. La clé est sous le chapeau. Nino ouvre la porte.', q:'q4', r:['sous le chapeau','dans un sac','sur le mur'] } ] },
  { titre:'le piège', foc:['an','in'], or:['p.in p.an p.on','b.r.an b.an.r'], mots:S('serpent requin lapin montagne pantalon'), ph:[['Le serpent est dans le pantalon.','serpent pantalon']], textes:[
    { t:'Un lapin saute sur la route. Il est triste. Il a perdu son ballon.', q:'q5', r:['son ballon','son pantalon','sa maison'] }, { t:'Le pont tombe. Nino ne tombe pas. Il saute avec la voiture.', q:'q6', r:['le pont','Nino','la voiture'] } ] },
  { titre:'le trésor', foc:['eau','oi'], or:['t.r.é t.é.r','c.l.é c.é.l'], mots:S('château coffre étoile épée princesse'), ph:[['La princesse a une épée.','princesse épée']], textes:[
    { t:'Le trésor est dans un coffre. Le coffre est sous le château. Zigzag est sur le coffre.', q:'q7', r:['sous le château','dans la grotte','sur un arbre'] }, { t:'Nino donne un gâteau au dragon. Le dragon est content. Il ouvre la porte.', q:'q8', r:['un gâteau','un citron','une fleur'] } ] },
  { titre:'', boss:true, foc:['r','l'], or:['t.r.i t.i.r','p.r.a p.a.r r.a.p'], mots:S('volcan dinosaure hélicoptère citrouille'), ph:[['Le dinosaure est sur le volcan.','dinosaure volcan']], textes:[
    { t:'Zigzag est triste. Il ne sait pas lire. Il veut un ami.', q:'q9', r:['un ami','un vélo','un bonbon'] }, { t:'Nino donne un livre. Zigzag lit un mot. Il est très content.', q:'q10', r:['un livre','une clé','un drapeau'] } ] } ]},
];
Object.assign(OUTILS, { conduit:'c.on-d.ui.t_', y:'y', l:'l', ses:'s.es', gants:'g.an.t_.s_', 'perdu':'p.e:è.r-d.u', route:'r.ou-t.e_', sait:'s.ai.t_', mot:'m.o.t_', porte:'p.o.r-t.e_', pont:'p.on.t_', 'lit':'l.i.t_' });

export const ECRIRE = [
 { nom:'Pointes et boucles', decor:'plage', niveaux:[
  { lettres:['i','u','t'], mots:[], syl:['t.u','t.i'] }, { lettres:['l','e'], mots:['lit'], syl:['l.e','l.i','i.l'] }, { lettres:['b','f'], mots:[], syl:['f.i.l','b.l.e'] }, { lettres:['h','k'], mots:['lit'], syl:['f.l.i','b.u.t'] } ]},
 { nom:'Les ronds', decor:'jungle', niveaux:[
  { lettres:['c','o'], mots:['bol'], syl:['c.o.l','f.o.l'] }, { lettres:['a','d'], mots:['chat','koala'], syl:['b.a.l','b.l.a'] }, { lettres:['g','q'], mots:['coq'], syl:['g.a.l','g.l.a'] }, { lettres:[], boss:true, mots:['koala','chat','bol','coq'], syl:['c.l.a','c.a.l'] } ]},
 { nom:'Les ponts', decor:'canyon', niveaux:[
  { lettres:['n','m'], mots:['banane','moto'], syl:[] }, { lettres:['r','v'], mots:['navire','robe','olive'], syl:['b.r.a','b.a.r'] }, { lettres:['p','j'], mots:['loup','pile'], syl:['p.r.o','p.o.r'] }, { lettres:['s'], mots:['bus','sac','sofa'], syl:['s.o.l'] }, { lettres:[], boss:true, mots:['tomate','navire','mur','vache'], syl:['t.r.i','t.i.r'] } ]},
 { nom:'Les lettres en équipe', decor:'banquise', niveaux:[
  { lettres:['ou','on'], mots:['mouton','loup'], syl:['t.r.ou','t.ou.r'] }, { lettres:['ch','oi'], mots:['étoile','cochon'], syl:['r.oi'] }, { lettres:['an','in'], mots:['lapin','panda'], syl:['g.r.an'] }, { lettres:['é','è'], mots:['vélo','clé'], syl:[] } ]},
 { nom:'Les grands mots', decor:'volcan', niveaux:[
  { lettres:[], mots:['voiture','avion','bateau'], syl:[] }, { lettres:['x','y','z'], mots:['poisson','étoile'], syl:[] }, { lettres:[], boss:true, mots:['mouton','cochon','voiture','poisson','bateau'], syl:[] } ]},
];
Object.assign(MOTS, { moto:W('m.o-t.o','motorcycle'), pile:W('p.i-l.e_','battery') });
// Sous-titres des répliques enregistrées
export const TEXTES = {
 "h1": "Salut, copilote ! Moi, c'est Nino... le dino le plus RAPIDE de toute la vallée !",
 "h2": "Mais ce matin... catastrophe ! Regarde ! Toutes les lettres ont sauté en l'air !",
 "h3": "Ah non ! Pas question ! Toi, tu sais lire. Moi, je sais conduire. À nous deux, on va le rattraper. En route !",
 "m1": "La plage à l'envers... Zigzag a retourné les lettres ! Attention à l'ordre. Or... ou ro... ce n'est PAS pareil.",
 "m2": "Waouh... la jungle ! Ici, les lettres se mettent en équipe. O et U, ensemble, ça fait... OU !",
 "m3": "Le canyon des échos ! Ici, les sons se ressemblent tous. Ouvre grand tes oreilles !",
 "m4": "Brrr ! La banquise ! Attention, ça glisse. Ici, un même son se déguise de plusieurs façons.",
 "m5": "Chut... la forêt de nuit. Il y a des lettres fantômes. On les voit... mais on ne les entend pas.",
 "m6": "Le grand volcan ! C'est ici que Zigzag cache son trésor. Il faut lire des histoires entières. Tu es prêt ?",
 "o1": "T'as vu ça ? C'est TOI qui as tout remis dans l'ordre ! Allez, il file vers la jungle. On le suit !",
 "o2": "Ha ha ! Toutes les équipes sont réparées ! Vite, il s'enfuit dans le canyon !",
 "o3": "Même les échos ne t'ont pas trompé. Tu as des oreilles de champion !",
 "o4": "On a retiré tous les déguisements ! Mais... c'est quoi, cette forêt toute noire ?",
 "o5": "Ouf ! Plus de fantômes. Regarde, là-bas... le volcan ! Zigzag est tout près.",
 "f1": "Oh, Zigzag... mais il fallait le dire !",
 "f2": "Tu sais quoi ? Mon copilote va t'apprendre. Lui, il sait lire. Hein, champion ?",
 "f3": "Mission accomplie ! Toutes les lettres sont revenues. Et ça, c'est grâce à toi !",
 "salut1": "Te revoilà, copilote ! Le moteur est chaud. On y va ?",
 "salut2": "Ah, te voilà ! Zigzag a encore fait des bêtises. Vite !",
 "choix": "Aujourd'hui, tu veux lire... ou tu veux écrire ?",
 "miroir1": "Écoute bien l'ordre des sons. Lequel j'ai dit ?",
 "miroir2": "Zigzag a tout mélangé. Trouve celui que je dis !",
 "range1": "Vite, les lettres sont en désordre ! Remets-les dans l'ordre.",
 "range2": "À toi de réparer le mot !",
 "trou1": "Oh ! Il manque un morceau. Lequel ?",
 "trou2": "Hmm... quel son il manque ?",
 "vrai1": "Hmm... c'est bien écrit ? Ou c'est un coup de Zigzag ?",
 "vrai2": "Regarde chaque lettre. Vrai mot... ou piège ?",
 "mot1": "Lis vite ! C'est quelle image ?",
 "voix1": "À toi ! Lis le mot tout haut.",
 "voix2": "Dis-le bien fort, que le moteur t'entende !",
 "voix3": "Vas-y, copilote. Lis-le !",
 "sourd": "Je n'ai pas bien entendu. Encore une fois, bien fort !",
 "presque": "Presque ! Regarde chaque morceau, et recommence.",
 "aide": "On le lit ensemble. Écoute les morceaux.",
 "phrase1": "Lis la phrase. C'est quelle image ?",
 "phrase2": "Maintenant, toute la phrase, tout haut !",
 "texte": "Lis l'histoire... Après, je te pose une question.",
 "duel": "Attention au piège ! Le B a son ventre devant. Le D a son ventre derrière.",
 "bien1": "OUI !",
 "bien2": "Waouh, bien lu !",
 "bien3": "Trouvé !",
 "bien4": "Dans le bon ordre, bravo !",
 "bien5": "Vroum ! Ça roule !",
 "bien6": "Tu as pris ton temps, et ça marche.",
 "bien7": "Mais... quel pilote !",
 "bien8": "En plein dans le mille !",
 "bien9": "Zigzag n'a rien vu venir !",
 "bien10": "Très, très bien.",
 "serie1": "Trois d'affilée ! Le moteur chauffe !",
 "serie2": "TURBO ! Tu es en feu !",
 "non1": "Pas tout à fait. Écoute encore.",
 "non2": "Aïe, un piège ! Regarde bien chaque lettre.",
 "non3": "Oups. C'est pas grave, on recommence.",
 "voici": "Regarde, c'est celui-là.",
 "double": "On l'a doublé ! Fonce !",
 "gagne": "ON A GAGNÉ ! Zigzag est loin derrière !",
 "presquegagne": "Oh... il a gagné d'un cheveu. On prend notre revanche ?",
 "et1": "Une étoile !",
 "et2": "Deux étoiles ! Bien joué !",
 "et3": "TROIS étoiles ! Tu es un champion !",
 "auto": "Oh ! Une nouvelle voiture t'attend dans le garage !",
 "garage": "Choisis ton bolide !",
 "pause1": "Pause dino ! Lève-toi... et saute cinq fois, comme un dinosaure !",
 "pause2": "Pause dino ! Étire tes bras très haut... encore plus haut !",
 "pause3": "Pause dino ! Fais le tour de la pièce en marchant comme un tyrannosaure !",
 "repart": "C'est bon ? On repart !",
 "stop": "Tu as super bien roulé aujourd'hui. Le moteur se repose. À demain, copilote !",
 "trace0": "Regarde bien le chemin de la voiture.",
 "trace1": "À toi ! Pars du point vert, et suis la piste.",
 "trace3": "Maintenant, sans la piste. Écris-la de mémoire !",
 "ecris": "Écoute... et écris-le avec les lettres.",
 "tracemot": "Trace le mot en entier, sans t'arrêter !",
 "papier": "Prends une feuille et un crayon. Écris-le trois fois.",
 "piste": "Reviens sur la piste. Doucement.",
 "belle1": "Oh, la belle trajectoire !",
 "belle2": "Tu as suivi toute la piste !",
 "belle3": "Ta main est de plus en plus sûre.",
 "modele": "Regarde le modèle... et on réessaie.",
 "comme": "Comme dans...",
 "q1": "Qu'est-ce que Zigzag cache dans son sac ?",
 "q2": "Qu'est-ce que Nino a trouvé ?",
 "q3": "Que fait le crocodile ?",
 "q4": "Où est la clé ?",
 "q5": "Qu'est-ce que le lapin a perdu ?",
 "q6": "Qu'est-ce qui tombe ?",
 "q7": "Où est le trésor ?",
 "q8": "Qu'est-ce que Nino donne au dragon ?",
 "q9": "Qu'est-ce que Zigzag voudrait ?",
 "q10": "Qu'est-ce que Nino donne à Zigzag ?",
 "z0": "Hé hé hé ! C'est moi, Zigzag ! J'ai mélangé toutes les lettres ! Plus personne ne sait lire !",
 "zm1": "Carbe, crabe, crabe, carbe... Moi, je m'y perds !",
 "zm2": "Moi, je sépare toutes les équipes ! Na na na !",
 "zm3": "B, D, P, Q... ils se ressemblent tous ! Hi hi hi !",
 "zm4": "Atchoum ! J'ai froid aux pattes !",
 "zm5": "Ouuuuh ! Je suis le fantôme de la lettre T !",
 "zm6": "Oh non... ils sont déjà là !",
 "zo1": "Pfff ! Vous avez tout remis dans l'ordre. Mais je reviendrai !",
 "zo2": "Grrr ! Mes belles bêtises, toutes réparées !",
 "zo3": "Mais comment il fait, ce petit ?",
 "zo4": "Brrr... j'ai perdu, et en plus j'ai froid !",
 "zo5": "Au secours ! Même les fantômes ont peur de vous !",
 "zf1": "Bon... d'accord. J'ai mélangé les lettres, parce que... moi, je ne sais pas lire.",
 "zf2": "C'est vrai ? Tu veux bien m'apprendre ?",
 "nargue1": "Trop facile ? Attends un peu !",
 "nargue2": "Tu ne m'attraperas jamais !",
 "nargue3": "Celui-là, il est piégé...",
 "nargue4": "Alors, ça roule, les escargots ?",
 "rate1": "Rhaaa ! Encore juste !",
 "rate2": "Quoi ? Mais... comment tu as fait ?",
 "rate3": "Hé ! Attendez-moi !",
 "zgagne": "Ha ha ! Premier ! C'est moi le plus rapide !"
};
