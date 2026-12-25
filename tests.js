'use strict';
/* Tricot – tests automatiques de la logique (sans toucher à tes données).
   Ouvre tests.html dans Safari : tout doit être vert. */
function lancerTests() {
  const res = [];
  const test = (nom, fn) => { try { fn(); res.push({ nom, ok: true }); } catch (e) { res.push({ nom, ok: false, msg: e.message }); } };
  const egal = (a, b) => { const A = JSON.stringify(a), B = JSON.stringify(b); if (A !== B) throw new Error(`attendu ${B}, obtenu ${A}`); };
  const vrai = (c, m) => { if (!c) throw new Error(m || 'condition fausse'); };
  const demo = () => JSON.parse(JSON.stringify(DEMO_PATRON));
  const base = () => ({ titre: 'T', tailles: ['S', 'M', 'L'], pieces: [{ id: 'a', nom: 'A', etapes: [{ id: 'e', titre: 'E', instructions: ['Monter {10|20|30} m.'] }] }] });

  // Valeurs par taille
  test('Ma taille seulement : monter 90 m.', () => egal(MODELE.remplirTexte('Monter {82|86|90|98|106} m.', {}, 2, false, false), 'Monter 90 m.'));
  test('Toutes les tailles avec la mienne repérée', () => egal(MODELE.remplirTexte('Monter {82|86|90|98|106} m.', {}, 2, true, false), 'Monter 82-86-[90]-98-106 m.'));
  test('Toutes les tailles sans taille choisie', () => egal(MODELE.remplirTexte('{1|2|3}', {}, null, true, false), '1-2-3'));
  test('Repère nommé {montage}', () => egal(MODELE.remplirTexte('Monter {montage} m.', { montage: [82, 90] }, 1, false, false), 'Monter 90 m.'));
  test('Valeur décimale affichée avec virgule', () => egal(MODELE.remplirTexte('aig. {3.5|4}', {}, 0, false, false), 'aig. 3,5'));
  test('HTML : ma valeur en évidence et texte protégé', () => egal(MODELE.remplirTexte('<b>{1|2}', {}, 1, false, true), '&lt;b&gt;<b class="ma">2</b>'));

  // Sens inverse
  test('Miroir : droite ↔ gauche', () => egal(MODELE.permuterMots('Rabattre à droite puis à gauche', MODELE.PAIRES_DEFAUT), 'Rabattre à gauche puis à droite'));
  test('Miroir : majuscule conservée', () => egal(MODELE.permuterMots('Droite et gauche', MODELE.PAIRES_DEFAUT), 'Gauche et droite'));
  test('Miroir : ne touche pas « adroitement »', () => egal(MODELE.permuterMots('adroitement', MODELE.PAIRES_DEFAUT), 'adroitement'));
  test('Manche gauche reconstruite depuis la droite', () => {
    const p = demo(); const g = MODELE.pieceEffective(p, p.pieces.find(x => x.id === 'manche-g'));
    vrai(g.estMiroir); egal(g.etapes.length, 3);
    vrai(g.etapes[2].titre.includes('gauche'), 'titre non inversé');
    vrai(g.etapes[2].instructions[2].texte.includes('côté gauche'), 'texte non inversé');
  });

  // Variantes
  test('Variantes : seulement ma taille (44/46 → 2 répétitions)', () => {
    const p = demo(); const et = p.pieces.find(x => x.id === 'manche-d').etapes[1];
    const l = MODELE.resoudreVariantes(et.instructions, 2, p.tailles);
    egal(l.filter(x => x.type === 'repetition').length, 2);
  });
  test('Variantes : 52/54 → 1 répétition de 15', () => {
    const p = demo(); const et = p.pieces.find(x => x.id === 'manche-d').etapes[1];
    const r = MODELE.resoudreVariantes(et.instructions, 4, p.tailles).filter(x => x.type === 'repetition');
    egal(r.length, 1); egal(r[0].fois, 15);
  });

  // Compteurs
  test('Conversion cm → rangs (29 rgs = 10 cm)', () => egal(MODELE.rangsDepuisCm(10, demo()), 29));
  test('Objectif en cm pour ma taille', () => { const c = MODELE.objectifCible({ valeur: [36, 37, 38], unite: 'cm' }, demo(), 2); egal(c.cm, 38); vrai(c.approx); egal(c.rangs, 110); });
  test('Objectif en rangs', () => egal(MODELE.objectifCible({ valeur: 14, unite: 'rangs' }, demo(), 0), { rangs: 14, approx: false }));
  test('Répétition : tous les 12 rgs, 3 fois, après 25 rangs', () => { const r = MODELE.repetitionInfo({ tousLes: 12, fois: 3 }, 0, 25); egal([r.faites, r.prochain, r.termine], [2, 36, false]); });
  test('Répétition : alerte au rang à tricoter', () => vrai(MODELE.repetitionInfo({ tousLes: 12, fois: 3 }, 0, 11).auProchainRang));
  test('Répétition terminée', () => vrai(MODELE.repetitionInfo({ tousLes: 2, fois: 3 }, 0, 10).termine));
  test('Durée : séquence 6 × 4 rangs = 24', () => egal(MODELE.dureeRangs({ type: 'sequence', fois: [6, 7], rangsParFois: 4 }, 0), 24));
  test('Rang du motif (14 rangs)', () => { egal(MODELE.motifRang(0, 14), 1); egal(MODELE.motifRang(13, 14), 14); egal(MODELE.motifRang(14, 14), 1); });

  // Statuts
  test('Statut du patron', () => {
    egal(MODELE.statutPatron('x', []).statut, 'pas commencé');
    egal(MODELE.statutPatron('x', [{ patronId: 'x', statut: 'en cours' }]).statut, 'en cours');
    egal(MODELE.statutPatron('x', [{ patronId: 'x', statut: 'terminé' }, { patronId: 'x', statut: 'terminé' }]), { statut: 'terminé', nb: 2 });
  });

  // Contrôle à l'import
  test('Le patron démo passe le contrôle sans erreur', () => { const r = IMPORT.validerPatron(demo()); egal(r.erreurs, []); egal(r.resume.pieces, 6); });
  test('Patron minimal valide', () => vrai(IMPORT.validerPatron(base()).ok));
  test('Erreur : 3 tailles mais 2 valeurs', () => { const p = base(); p.pieces[0].etapes[0].instructions = ['Monter {10|20} m.']; vrai(IMPORT.validerPatron(p).erreurs.some(e => e.includes('2 valeur'))); });
  test('Erreur : liste de pelotes incomplète', () => { const p = base(); p.materiel = { fils: [{ pelotes: [1, 2] }] }; vrai(!IMPORT.validerPatron(p).ok); });
  test('Erreur : repère sans valeur', () => { const p = base(); p.pieces[0].etapes[0].instructions = ['Monter {montage} m.']; vrai(IMPORT.validerPatron(p).erreurs.some(e => e.includes('montage'))); });
  test('Erreur : miroir vers une pièce inconnue', () => { const p = base(); p.pieces.push({ nom: 'B', miroirDe: 'zzz' }); vrai(!IMPORT.validerPatron(p).ok); });
  test('Erreur : variante avec une taille inconnue', () => { const p = base(); p.pieces[0].etapes[0].instructions = [{ type: 'variantes', variantes: [{ tailles: ['XXL'], instructions: [] }] }]; vrai(!IMPORT.validerPatron(p).ok); });
  test('Erreur : point inexistant', () => { const p = base(); p.pieces[0].etapes[0].instructions = [{ type: 'texte', texte: 'x', points: ['nope'] }]; vrai(!IMPORT.validerPatron(p).ok); });
  test('Erreur : JSON illisible', () => vrai(!IMPORT.validerPatron('{ pas du json').ok));
  test('Accepte un bloc ```json copié depuis l’IA', () => vrai(IMPORT.validerPatron('```json\n' + JSON.stringify(base()) + '\n```').ok));
  test('Avertissement : taille sans variante', () => { const p = base(); p.pieces[0].etapes[0].instructions = [{ type: 'variantes', variantes: [{ tailles: ['S'], instructions: ['a'] }] }]; vrai(IMPORT.validerPatron(p).avertissements.some(a => a.includes('« M »'))); });
  test('Avertissement : valeur « ? » signalée', () => { const p = base(); p.pieces[0].etapes[0].instructions = ['Monter {10|?|30} m.']; vrai(IMPORT.validerPatron(p).avertissements.length > 0); });
  test('Identifiants créés automatiquement', () => { const p = base(); delete p.pieces[0].id; const r = IMPORT.validerPatron(p); vrai(r.ok); egal(r.patron.pieces[0].id, 'pc-a'); });

  // Migrations
  test('Migration : données au format actuel inchangées', () => { const d = migrerDonnees({ patrons: [{ id: 1 }], projets: [], photos: [], reglages: [] }, SCHEMA_DONNEES); egal(d.patrons, [{ id: 1 }]); egal(d.schemaDonnees, SCHEMA_DONNEES); });
  test('Migration : refuse une sauvegarde plus récente', () => { let ok = false; try { migrerDonnees({}, SCHEMA_DONNEES + 1); } catch (e) { ok = true; } vrai(ok); });

  // ---------- V2 : laine, matériel, tutos ----------
  const L = (o) => Object.assign({ id: 'l1', marque: 'M', nom: 'N', epaisseur: 'DK', metrage: 125, pelotes: 12 }, o);
  test('V2 Épaisseur identique / proche / non', () => { egal(LAINE.compatEpaisseur('DK', 'dk'), 'meme'); egal(LAINE.compatEpaisseur('DK', 'Worsted'), 'proche'); egal(LAINE.compatEpaisseur('Lace', 'Bulky'), 'non'); egal(LAINE.compatEpaisseur('', 'DK'), 'inconnu'); });
  test('V2 Métrage total du stock', () => egal(LAINE.metrageStock([L(), L({ id: 'l2', pelotes: 2, metrage: 100 })], []), { total: 1700, libre: 1700, inconnu: 0 }));
  test('V2 Pelotes réservées par un projet en cours', () => { const pr = [{ statut: 'en cours', laines: [{ laineId: 'l1', pelotes: 10 }] }]; const d = LAINE.dispo(L(), pr); egal([d.reservees, d.libres, d.metrageLibre], [10, 2, 250]); });
  test('V2 Projet terminé : plus de réservation', () => egal(LAINE.dispo(L(), [{ statut: 'terminé', laines: [{ laineId: 'l1', pelotes: 10 }] }]).libres, 12));
  test('V2 Besoin en mètres pour ma taille (11 × 125 = 1375 m)', () => egal(LAINE.besoinFil(demo().materiel.fils[0], 2).metres, 1375));
  test('V2 Tailles d’aiguilles lues dans le texte', () => { egal(LAINE.taillesAiguilles('Aiguilles n°3,5'), [3.5]); egal(LAINE.taillesAiguilles('Aiguille circulaire n°3,5 (40 cm) pour l’encolure'), [3.5]); egal(LAINE.taillesAiguilles('4 et 4,5 mm'), [4, 4.5]); });
  test('V2 Patron démo faisable avec assez de laine et les aiguilles', () => {
    const mat = [{ type: 'Aiguilles droites', taille: 3.5, quantite: 1 }, { type: 'Aiguilles droites', taille: 4, quantite: 1 }, { type: 'Aiguille circulaire', taille: 3.5, quantite: 1 }];
    vrai(LAINE.analyser(demo(), 2, [L()], mat, []).faisable);
  });
  test('V2 Aiguille circulaire demandée : des aiguilles droites ne suffisent pas', () => {
    const a = LAINE.analyser(demo(), 2, [L()], [{ type: 'Aiguilles droites', taille: 3.5 }, { type: 'Aiguilles droites', taille: 4 }], []);
    egal(a.aiguilles.filter(x => x.manque).map(x => x.circulaire), [true]);
  });
  test('V2 Pas faisable s’il manque une aiguille', () => vrai(!LAINE.analyser(demo(), 2, [L()], [{ type: 'Aiguilles droites', taille: 4 }], []).faisable));
  test('V2 Laine insuffisante -> à acheter', () => egal(LAINE.analyser(demo(), 2, [L({ pelotes: 5 })], [], []).fils[0].etat, 'manque'));
  test('V2 Liste de courses : pelotes manquantes', () => {
    const lc = LAINE.listeCourses(demo(), 2, [L({ pelotes: 5 })], [], []); // besoin 1375 m, dispo 625 m -> 750 m = 6 pelotes
    const l = lc.lignes.find(x => x.type === 'laine'); egal([l.metres, l.pelotes], [750, 6]);
  });
  test('V2 Épaisseur proche = à vérifier', () => egal(LAINE.analyser(demo(), 0, [L({ epaisseur: 'Worsted' })], [], []).fils[0].etat, 'a-verifier'));
  test('V2 Consommation en fin de projet', () => { egal(LAINE.appliquerConsommation({ pelotes: 12 }, 9.5), 2.5); egal(LAINE.appliquerConsommation({ pelotes: 2 }, 5), 0); });
  test('V2 Liens d’idées préremplis', () => { const li = LAINE.liensIdees(L()); vrai(li.ravelry.includes('weight=dk')); vrai(li.pinterest.includes('DK')); vrai(li.google.startsWith('https://www.google.com/search?q=')); });
  test('V2 Identifiant YouTube (watch, youtu.be, shorts)', () => {
    egal(TUTOS.idYoutube('https://www.youtube.com/watch?v=abcdefghijk&t=30'), 'abcdefghijk');
    egal(TUTOS.idYoutube('https://youtu.be/abcdefghijk?si=xyz'), 'abcdefghijk');
    egal(TUTOS.idYoutube('https://youtube.com/shorts/abcdefghijk'), 'abcdefghijk');
    egal(TUTOS.idYoutube('https://exemple.fr'), null);
  });
  test('V2 Début de vidéo (t=1m30s)', () => egal(TUTOS.debutYoutube('https://youtu.be/abcdefghijk?t=1m30s'), 90));
  test('V2 Tuto relié par mot-clé, sans accent ni majuscule', () => {
    const ts = [{ id: 'a', titre: 'Surjet simple', motsCles: ['surjet'] }, { id: 'b', titre: 'Jeté', motsCles: [] }, { id: 'c', titre: '2 m. ens.', motsCles: [] }];
    egal(TUTOS.correspondants('1 SURJET simple, 2 m. ens. à l’end.', ts).map(t => t.id), ['a', 'c']);
    egal(TUTOS.correspondants('1 jete', ts).map(t => t.id), ['b']);
    egal(TUTOS.correspondants('surjeter', ts).length, 0);
  });
  test('V2 Migration 1 → 2 : stock vide et projets conservés', () => {
    const d = migrerDonnees({ patrons: [{ id: 'p' }], projets: [{ id: 'x', statut: 'en cours' }], photos: [], reglages: [] }, 1);
    egal([d.laines, d.materiel, d.tutos, d.projets[0].laines, d.patrons.length, d.schemaDonnees], [[], [], [], [], 1, 2]);
  });

  // V3.3 : aiguilles et guide
  test('V3.3 Une circulaire remplace des droites', () => vrai(!LAINE.aiguilleManquante({taille:8,circulaire:false,dp:false}, [{type:'Aiguille circulaire',taille:8}])));
  test('V3.3 Des droites ne remplacent pas une circulaire', () => vrai(LAINE.aiguilleManquante({taille:8,circulaire:true,dp:false}, [{type:'Aiguilles droites',taille:8}])));
  test('V3.3 Les pointes seules ne suffisent pas', () => vrai(LAINE.aiguilleManquante({taille:8,circulaire:true,dp:false}, [{type:'Pointes interchangeables',taille:8}])));
  test('V3.3 Pointes avec câble utilisables à plat', () => vrai(!LAINE.aiguilleManquante({taille:8,circulaire:false,dp:false}, [{type:'Pointes interchangeables',taille:8},{type:'Câble',longueur:80}])));
  test('V3.3 Longueur de câble explicitement demandée', () => vrai(LAINE.aiguilleManquante({taille:3.5,circulaire:true,dp:false,longueur:40}, [{type:'Pointes interchangeables',taille:3.5},{type:'Câble',longueur:80}])));
  test('V3.3 Bourbon : tour de mise en place séparé', () => {const c={p:{sourceCle:'bourbon'},pr:{tailleIndex:1},et:{id:'corps',motif:{rangs:8}},st:{rangs:0},pp:{motif:0}};vrai(GUIDE.contexte(c).miseEnPlace);c.st.rangs=1;egal(GUIDE.contexte(c).rg,1);});
  test('V3.3 Bourbon adulte S/M : 36 rangs et 10 motifs', () => {const c={p:{sourceCle:'bourbon'},pr:{tailleIndex:1},et:{id:'corps',motif:{rangs:8}},st:{rangs:33},pp:{motif:33}};const g=GUIDE.contexte(c);egal([g.total,g.fois,g.rg,g.cycle],[36,10,1,5]);});

  test('V3.3.1 Bonnet Bold : câble 80 cm OU doubles pointes 8 mm', () => {
    const p = {materiel:{aiguilles:[
      'aiguilles circulaires 8 mm pour le jersey',
      'aiguilles circulaires 7 mm pour les côtes',
      'câble 50 cm',
      'câble de 80 cm ou plus, ou bien aiguilles doubles pointes 8 mm pour la pointe du bonnet'
    ]}};
    const b=LAINE.aiguillesPatron(p);
    egal(b.length,3);
    const mat=[{type:'Pointes interchangeables',taille:8,quantite:1},{type:'Pointes interchangeables',taille:7,quantite:1},{type:'Câble',longueur:80,quantite:1},{type:'Câble',longueur:50,quantite:1}];
    vrai(b.every(x=>!LAINE.aiguilleManquante(x,mat)));
    vrai(LAINE.aiguilleManquante(b[2],[{type:'Pointes interchangeables',taille:8,quantite:1},{type:'Câble',longueur:50,quantite:1}]));
    vrai(!LAINE.aiguilleManquante(b[2],[{type:'Aiguilles double pointe',taille:8,quantite:5}]));
  });
  return res;
}
if (typeof module !== 'undefined') module.exports = { lancerTests };
