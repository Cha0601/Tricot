'use strict';
/* =========================================================
   Tricot – modele.js
   Logique "tricot" pure (sans affichage) : valeurs par taille,
   pièces en sens inverse, compteurs, objectifs, répétitions.
   ========================================================= */

const MODELE = (() => {

  function escHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function nombre(x) {
    if (typeof x === 'number') return x;
    if (typeof x === 'string' && x.trim() !== '') { const n = Number(x.replace(',', '.')); return isNaN(n) ? null : n; }
    return null;
  }

  /* Valeur pour ma taille : une liste [82,86,90] -> l'élément idx ; un nombre seul -> lui-même */
  function valeurPour(v, idx) {
    if (Array.isArray(v)) return (idx == null || idx < 0) ? undefined : v[idx];
    return v;
  }

  function fmtNombre(x) {
    if (x == null) return '';
    if (x === '-') return '–';
    return typeof x === 'number' ? String(x).replace('.', ',') : String(x);
  }

  /* Affiche une valeur. Ma taille seulement, ou toutes avec la mienne en évidence. */
  function fmtValeur(v, idx, toutes, html) {
    const f = x => html ? escHtml(fmtNombre(x)) : fmtNombre(x);
    if (!Array.isArray(v)) return html ? `<b class="ma">${f(v)}</b>` : f(v);
    const aIdx = idx != null && idx >= 0;
    if (aIdx && !toutes) return html ? `<b class="ma">${f(v[idx])}</b>` : f(v[idx]);
    return v.map((x, i) => {
      if (aIdx && i === idx) return html ? `<b class="ma">${f(x)}</b>` : '[' + f(x) + ']';
      return f(x);
    }).join('-');
  }

  function convertir(x) {
    x = String(x).trim();
    const n = Number(x.replace(',', '.'));
    return x !== '' && !isNaN(n) ? n : x;
  }

  /* {82|86|90} -> liste ; {montage} -> valeurs.montage */
  function listeRepere(contenu, valeurs) {
    if (contenu.includes('|')) return contenu.split('|').map(convertir);
    const k = contenu.trim();
    if (valeurs && Object.prototype.hasOwnProperty.call(valeurs, k)) return valeurs[k];
    return null;
  }

  function reperes(texte) {
    const res = [];
    const re = /\{([^{}]+)\}/g; let m;
    while ((m = re.exec(String(texte || '')))) res.push(m[1]);
    return res;
  }

  function remplirTexte(texte, valeurs, idx, toutes, html) {
    texte = String(texte == null ? '' : texte);
    const re = /\{([^{}]+)\}/g;
    let out = '', dernier = 0, m;
    const brut = s => html ? escHtml(s) : s;
    while ((m = re.exec(texte))) {
      out += brut(texte.slice(dernier, m.index));
      const liste = listeRepere(m[1], valeurs);
      out += liste == null ? brut(m[0]) : fmtValeur(liste, idx, toutes, html);
      dernier = re.lastIndex;
    }
    out += brut(texte.slice(dernier));
    return out;
  }

  /* ---------- Pièce en sens inverse ---------- */
  const PAIRES_DEFAUT = [['droite', 'gauche'], ['droites', 'gauches'], ['droit', 'gauche'], ['droits', 'gauches']];

  function echapRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

  function permuterMots(texte, paires) {
    if (typeof texte !== 'string') return texte;
    let t = texte;
    (paires || PAIRES_DEFAUT).forEach(([a, b], i) => {
      [[a, 'a'], [b, 'b']].forEach(([mot, c]) => {
        const re = new RegExp('(^|[^\\p{L}])(' + echapRe(mot) + ')(?![\\p{L}])', 'giu');
        t = t.replace(re, (m0, avant, w) => avant + '\u0001' + i + c + (w[0] === w[0].toUpperCase() ? 'U' : 'L') + '\u0002');
      });
    });
    return t.replace(/\u0001(\d+)([ab])([UL])\u0002/g, (m0, i, c, k) => {
      const [a, b] = (paires || PAIRES_DEFAUT)[+i];
      const w = c === 'a' ? b : a;
      return k === 'U' ? w[0].toUpperCase() + w.slice(1) : w;
    });
  }

  function permuterProfond(o, paires) {
    if (Array.isArray(o)) return o.map(x => permuterProfond(x, paires));
    if (o && typeof o === 'object') {
      const r = {};
      for (const k of Object.keys(o)) {
        r[k] = (k === 'texte' || k === 'titre') && typeof o[k] === 'string' ? permuterMots(o[k], paires) : permuterProfond(o[k], paires);
      }
      return r;
    }
    return o;
  }

  function pieceEffective(patron, piece) {
    if (!piece.miroirDe) return piece;
    const src = (patron.pieces || []).find(p => p.id === piece.miroirDe);
    if (!src) return Object.assign({}, piece, { etapes: [], estMiroir: true, source: '?' });
    const paires = piece.remplacements && piece.remplacements.length ? piece.remplacements : PAIRES_DEFAUT;
    return Object.assign({}, piece, { etapes: permuterProfond(src.etapes || [], paires), estMiroir: true, source: src.nom });
  }

  function piecesEffectives(patron) {
    return ((patron && patron.pieces) || []).map(p => pieceEffective(patron, p));
  }

  /* ---------- Variantes selon la taille ---------- */
  function resoudreVariantes(liste, idx, tailles) {
    const res = [];
    (liste || []).forEach(ins => {
      if (ins && ins.type === 'variantes') {
        if (idx == null) { res.push(ins); return; }
        const lab = tailles[idx];
        const v = (ins.variantes || []).find(v => (v.tailles || []).includes(lab));
        if (v) resoudreVariantes(v.instructions, idx, tailles).forEach(x => res.push(x));
      } else res.push(ins);
    });
    return res;
  }

  /* Parcourt toutes les instructions (y compris imbriquées) pour ma taille */
  function parcourir(liste, idx, tailles, fn) {
    resoudreVariantes(liste, idx, tailles).forEach(ins => {
      fn(ins);
      if (ins.instructions) parcourir(ins.instructions, idx, tailles, fn);
      if (ins.type === 'variantes' && idx == null) (ins.variantes || []).forEach(v => parcourir(v.instructions, idx, tailles, fn));
    });
  }

  /* ---------- Échantillon, objectifs, répétitions ---------- */
  function echantillonPrincipal(patron) {
    const l = (patron && patron.echantillons) || [];
    return l.find(e => e.principal && nombre(e.rangs)) || l.find(e => nombre(e.rangs)) || null;
  }

  function rangsDepuisCm(cm, patron) {
    const e = echantillonPrincipal(patron);
    if (!e) return null;
    return Math.round(cm * nombre(e.rangs) / (nombre(e.cm) || 10));
  }
  function maillesDepuisCm(cm, patron) {
    const e = ((patron && patron.echantillons) || []).find(e => nombre(e.mailles));
    if (!e) return null;
    return Math.round(cm * nombre(e.mailles) / (nombre(e.cm) || 10));
  }

  function objectifCible(ins, patron, idx) {
    const n = nombre(valeurPour(ins.valeur, idx));
    if (n == null) return null;
    if (ins.unite === 'rangs') return { rangs: n, approx: false };
    return { cm: n, rangs: rangsDepuisCm(n, patron), approx: true };
  }

  function repetitionInfo(ins, idx, rangs) {
    const T = nombre(valeurPour(ins.tousLes, idx));
    const F = nombre(valeurPour(ins.fois, idx));
    if (!T || !F) return null;
    const faites = Math.max(0, Math.min(F, Math.floor(rangs / T)));
    const prochain = faites < F ? (faites + 1) * T : null;
    return { T, F, faites, prochain, auProchainRang: prochain === rangs + 1, termine: faites >= F };
  }

  /* Nombre de rangs occupés par une instruction (pour enchaîner « puis… ») */
  function dureeRangs(ins, idx) {
    if (!ins) return 0;
    if (ins.type === 'repetition') {
      const T = nombre(valeurPour(ins.tousLes, idx)), F = nombre(valeurPour(ins.fois, idx));
      if (T && F) return T * F;
    }
    if (ins.type === 'sequence') {
      const r = nombre(valeurPour(ins.rangsParFois, idx)), F = nombre(valeurPour(ins.fois, idx));
      if (r && F) return r * F;
    }
    const r = nombre(valeurPour(ins.rangs, idx));
    return r || 0;
  }

  function motifRang(rangs, n) { n = nombre(n); return n > 0 ? (rangs % n) + 1 : null; }

  /* ---------- Projets ---------- */
  function cleEtape(pieceId, etapeId) { return pieceId + '/' + etapeId; }

  function avancement(projet, piece) {
    const total = (piece.etapes || []).length;
    const faites = (piece.etapes || []).filter(e => projet.etapes && projet.etapes[cleEtape(piece.id, e.id)] && projet.etapes[cleEtape(piece.id, e.id)].faite).length;
    return { faites, total };
  }

  function statutPatron(patronId, projets) {
    const ps = (projets || []).filter(p => p.patronId === patronId);
    const nb = ps.filter(p => p.statut === 'terminé').length;
    if (ps.some(p => p.statut !== 'terminé')) return { statut: 'en cours', nb };
    if (nb) return { statut: 'terminé', nb };
    return { statut: 'pas commencé', nb: 0 };
  }

  function refsEtape(etape, idx, tailles) {
    const points = new Set(), diagrammes = new Set();
    if (etape.diagramme) diagrammes.add(etape.diagramme);
    parcourir(etape.instructions, idx, tailles, ins => {
      (ins.points || []).forEach(p => points.add(p));
      if (ins.diagramme) diagrammes.add(ins.diagramme);
    });
    return { points: [...points], diagrammes: [...diagrammes] };
  }

  return {
    escHtml, nombre, valeurPour, fmtNombre, fmtValeur, listeRepere, reperes, remplirTexte,
    PAIRES_DEFAUT, permuterMots, pieceEffective, piecesEffectives,
    resoudreVariantes, parcourir, echantillonPrincipal, rangsDepuisCm, maillesDepuisCm,
    objectifCible, repetitionInfo, dureeRangs, motifRang,
    cleEtape, avancement, statutPatron, refsEtape
  };
})();

/* =========================================================
   V2 – Logique du stock de laine, du matériel et des tutos
   ========================================================= */
const LAINE = (() => {
  const EPAISSEURS = ['Lace', 'Fingering', 'Sport', 'DK', 'Worsted', 'Aran', 'Bulky', 'Super Bulky'];
  /* Équivalents français indicatifs, pour l'affichage */
  const EPAISSEURS_FR = { 'Lace': 'dentelle', 'Fingering': 'très fine', 'Sport': 'fine', 'DK': 'moyenne-fine', 'Worsted': 'moyenne', 'Aran': 'moyenne-épaisse', 'Bulky': 'épaisse', 'Super Bulky': 'très épaisse' };
  const n = MODELE.nombre;

  function sansAccent(s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }

  function indexEpaisseur(e) {
    const t = sansAccent(e).replace(/[\s_-]/g, '');
    return EPAISSEURS.findIndex(x => sansAccent(x).replace(/[\s_-]/g, '') === t);
  }

  /* 'meme' | 'proche' (une catégorie d'écart) | 'non' | 'inconnu' */
  function compatEpaisseur(a, b) {
    const i = indexEpaisseur(a), j = indexEpaisseur(b);
    if (i < 0 || j < 0) return 'inconnu';
    if (i === j) return 'meme';
    return Math.abs(i - j) === 1 ? 'proche' : 'non';
  }

  /* Pelotes réservées par les projets en cours ou en pause */
  function reservees(laineId, projets) {
    return (projets || []).filter(p => p.statut !== 'terminé')
      .reduce((s, p) => s + (p.laines || []).filter(r => r.laineId === laineId).reduce((a, r) => a + (n(r.pelotes) || 0), 0), 0);
  }

  function dispo(laine, projets) {
    const total = n(laine.pelotes) || 0;
    const res = reservees(laine.id, projets);
    const libres = Math.max(0, total - res);
    const m = n(laine.metrage);
    return { total, reservees: res, libres, metrageTotal: m ? total * m : null, metrageLibre: m ? libres * m : null };
  }

  function metrageStock(laines, projets) {
    let total = 0, libre = 0, inconnu = 0;
    (laines || []).forEach(l => {
      const d = dispo(l, projets);
      if (d.metrageTotal == null) { if (d.total) inconnu++; return; }
      total += d.metrageTotal; libre += d.metrageLibre;
    });
    return { total, libre, inconnu };
  }

  /* Mètres nécessaires pour un fil du patron, pour une taille */
  function besoinFil(fil, idx) {
    const pel = n(MODELE.valeurPour(fil.pelotes, idx));
    const m = n(fil.metrageParPelote);
    return { pelotes: pel, metres: pel != null && m ? pel * m : null };
  }

  /* Tailles d'aiguilles lues dans un texte : « Aiguilles n°3,5 et 4 » -> [3.5, 4] */
  function taillesAiguilles(txt) {
    const res = [];
    const re = /(\d+(?:[.,]\d+)?)\s*(?:mm)?/g; let m;
    const t = String(txt || '').replace(/\(\s*\d+\s*cm\s*\)|\d+\s*cm/gi, ' ');
    while ((m = re.exec(t))) {
      const v = Number(m[1].replace(',', '.'));
      if (v >= 1.5 && v <= 25 && !res.includes(v)) res.push(v);
    }
    return res;
  }

  function aiguillesPatron(p) {
    const res = [];
    ((p.materiel && p.materiel.aiguilles) || []).forEach(a => {
      // Un câble seul n'est pas une aiguille à acheter : il ne définit pas de diamètre.
      const alternative = /ou bien|ou alors|ou des aiguilles doubles pointes/i.test(a) && /double|doubles pointes/i.test(a) && /câble/i.test(a);
      const longueur = /(?:circulaire[^\n]*?\(|câble[^\n]*?)(\d+)\s*cm/i.exec(a);
      const tailles = taillesAiguilles(a);
      if (alternative) {
        tailles.forEach(t => res.push({taille:t,texte:a,circulaire:true,dp:false,alternativeDP:true,longueurMin:longueur?Number(longueur[1]):null}));
      } else if (!/câble/i.test(a) || /aiguilles/i.test(a)) {
        tailles.forEach(t => res.push({ taille: t, texte: a, circulaire: /circulaire/i.test(a), dp: /double|doubles pointes|dp\b/i.test(a), longueur: longueur ? Number(longueur[1]) : null }));
      }
    });
    return res;
  }
  const TYPES_OUTILS_TRICOT = ['Aiguilles droites', 'Aiguille circulaire', 'Aiguilles double pointe', 'Pointes interchangeables'];

  function aiguilleManquante(besoin, materiel) {
    const ms = (materiel || []).filter(m => (n(m.quantite) == null || n(m.quantite) > 0));
    const tailleOK = m => Math.abs((n(m.taille) || 0) - besoin.taille) < 0.01;
    const droites = ms.some(m => m.type === 'Aiguilles droites' && tailleOK(m));
    const dp = ms.some(m => m.type === 'Aiguilles double pointe' && tailleOK(m));
    const cables = ms.filter(m => m.type === 'Câble' && n(m.longueur) > 0);
    const circs = ms.some(m => m.type === 'Aiguille circulaire' && tailleOK(m) && (!besoin.longueur || !n(m.longueur) || n(m.longueur) === besoin.longueur));
    const pointes = ms.some(m => m.type === 'Pointes interchangeables' && tailleOK(m));
    // Les pointes seules ne constituent pas une aiguille circulaire utilisable.
    const avecCable = pointes && cables.some(m => !besoin.longueur || n(m.longueur) === besoin.longueur);
    if (besoin.alternativeDP) {
      // Câble long pour magic loop OU aiguilles doubles pointes.
      const min = besoin.longueurMin || 0;
      const circLongue = ms.some(m => m.type === 'Aiguille circulaire' && tailleOK(m) && n(m.longueur) >= min);
      const interchangeablesLongues = pointes && cables.some(m => n(m.longueur) >= min);
      return !(dp || circLongue || interchangeablesLongues);
    }
    if (besoin.circulaire) return !(circs || avecCable);
    if (besoin.dp) return !dp; // ne pas supposer le magic loop si non demandé
    // Aller-retour : droites OU circulaires (y compris pointes + câble).
    return !(droites || circs || avecCable || dp);
  }
  /* Pour un fil du patron : la meilleure laine du stock */
  function meilleureLaine(fil, idx, laines, projets, exclure) {
    const b = besoinFil(fil, idx);
    const cands = (laines || []).filter(l => !(exclure || []).includes(l.id)).map(l => {
      const d = dispo(l, projets);
      const c = compatEpaisseur(fil.epaisseur, l.epaisseur);
      const suffit = b.metres != null && d.metrageLibre != null ? d.metrageLibre >= b.metres : null;
      return { laine: l, dispo: d, compat: c, suffit };
    }).filter(x => x.compat === 'meme' || x.compat === 'proche' || x.compat === 'inconnu');
    const score = x => (x.compat === 'meme' ? 0 : x.compat === 'proche' ? 2 : 4) + (x.suffit ? 0 : 1);
    cands.sort((a, b2) => score(a) - score(b2) || (b2.dispo.metrageLibre || 0) - (a.dispo.metrageLibre || 0));
    return { besoin: b, candidats: cands, choix: cands[0] || null };
  }

  /* Analyse complète d'un patron pour une taille : laine + aiguilles */
  function analyser(p, idx, laines, materiel, projets) {
    const fils = ((p.materiel && p.materiel.fils) || []).map(f => {
      const r = meilleureLaine(f, idx, laines, projets);
      let etat = 'manque';
      if (r.besoin.metres == null) etat = r.choix ? 'a-verifier' : 'manque';
      else if (r.choix && r.choix.suffit && r.choix.compat === 'meme') etat = 'ok';
      else if (r.choix && r.choix.suffit) etat = 'a-verifier';
      return Object.assign({ fil: f, etat }, r);
    });
    const aig = aiguillesPatron(p).map(a => Object.assign({}, a, { manque: aiguilleManquante(a, materiel) }));
    const lainesOk = fils.length > 0 && fils.every(f => f.etat === 'ok');
    const lainesPossibles = fils.length > 0 && fils.every(f => f.etat !== 'manque');
    const aigOk = aig.every(a => !a.manque);
    return { fils, aiguilles: aig, lainesOk, lainesPossibles, aiguillesOk: aigOk, faisable: lainesOk && aigOk };
  }

  /* Liste de courses pour un patron et une taille */
  function listeCourses(p, idx, laines, materiel, projets) {
    const a = analyser(p, idx, laines, materiel, projets);
    const lignes = [];
    a.fils.forEach(f => {
      const b = f.besoin;
      const nomFil = [f.fil.qualite, f.fil.coloris].filter(Boolean).join(', ') || 'Fil';
      const mPel = n(f.fil.metrageParPelote);
      if (b.metres == null) {
        lignes.push({ type: 'laine', texte: `${nomFil} : ${b.pelotes != null ? b.pelotes + ' pelote(s)' : 'quantité non renseignée dans le patron'}`, aVerifier: true });
        return;
      }
      const dispoM = f.choix && f.choix.compat !== 'non' ? (f.choix.dispo.metrageLibre || 0) : 0;
      const manque = Math.max(0, b.metres - dispoM);
      if (manque <= 0) return;
      const pel = mPel ? Math.ceil(manque / mPel) : null;
      const depuis = dispoM > 0 ? ` (tu as déjà ${Math.round(dispoM)} m de « ${f.choix.laine.nom || f.choix.laine.marque || 'laine'} »)` : '';
      lignes.push({ type: 'laine', texte: `${nomFil}${f.fil.epaisseur ? ' · ' + f.fil.epaisseur : ''} : ${pel != null ? pel + ' pelote(s) de ' + mPel + ' m' : Math.ceil(manque) + ' m'}, soit ${Math.ceil(manque)} m${depuis}`, metres: Math.ceil(manque), pelotes: pel });
    });
    a.aiguilles.filter(x => x.manque).forEach(x => lignes.push({ type: 'aiguilles', texte: `Aiguilles ${String(x.taille).replace('.', ',')} mm${x.circulaire ? ' (circulaire)' : x.dp ? ' (double pointe)' : ''} · « ${x.texte} »` }));
    ((p.materiel && p.materiel.accessoires) || []).forEach(t => lignes.push({ type: 'accessoire', texte: t, aVerifier: true }));
    return { analyse: a, lignes };
  }

  function listeCoursesTexte(p, idx, lc) {
    const t = [`Liste de courses – ${p.titre}${idx != null ? ' (taille ' + p.tailles[idx] + ')' : ''}`];
    const achat = lc.lignes.filter(l => !l.aVerifier || l.type === 'laine');
    const verif = lc.lignes.filter(l => l.aVerifier && l.type !== 'laine');
    if (!achat.length) t.push('Rien à acheter : tu as tout ce qu’il faut 🎉');
    achat.forEach(l => t.push('☐ ' + l.texte));
    if (verif.length) { t.push('', 'À vérifier :'); verif.forEach(l => t.push('☐ ' + l.texte)); }
    return t.join('\n');
  }

  /* Liens de recherche préremplis (pas d'API) */
  function liensIdees(laine) {
    const ep = laine.epaisseur || '';
    const m = n(laine.metrage) && n(laine.pelotes) ? Math.round(n(laine.metrage) * n(laine.pelotes)) : null;
    const q = ['tricot', ep, m ? m + ' m' : '', laine.composition || ''].filter(Boolean).join(' ');
    const rav = ep ? ep.toLowerCase().replace(/\s+/g, '-') : '';
    return {
      ravelry: 'https://www.ravelry.com/patterns/search#craft=knitting' + (rav ? '&weight=' + encodeURIComponent(rav) : ''),
      pinterest: 'https://www.pinterest.fr/search/pins/?q=' + encodeURIComponent(['patron tricot', ep, m ? m + ' m' : ''].filter(Boolean).join(' ')),
      google: 'https://www.google.com/search?q=' + encodeURIComponent('patron ' + q)
    };
  }

  /* Consommation à la fin d'un projet */
  function appliquerConsommation(laine, utilisees) {
    const u = n(utilisees) || 0;
    return Math.max(0, Math.round(((n(laine.pelotes) || 0) - u) * 100) / 100);
  }

  return { EPAISSEURS, EPAISSEURS_FR, sansAccent, indexEpaisseur, compatEpaisseur, reservees, dispo, metrageStock, besoinFil,
    taillesAiguilles, aiguillesPatron, TYPES_OUTILS_TRICOT, aiguilleManquante, meilleureLaine, analyser, listeCourses, listeCoursesTexte,
    liensIdees, appliquerConsommation };
})();

const TUTOS = (() => {
  const CATEGORIES = ['Montage', 'Point', 'Augmentation', 'Diminution', 'Rabattre', 'Relever des mailles', 'Finition', 'Assemblage', 'Technique', 'Autre'];

  function idYoutube(url) {
    const u = String(url || '').trim();
    const m = u.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
    return m ? m[1] : null;
  }
  function debutYoutube(url) {
    const m = String(url || '').match(/[?&#]t=(\d+h)?(\d+m)?(\d+)s?/);
    if (!m) return 0;
    return (parseInt(m[1] || 0, 10) * 3600) + (parseInt(m[2] || 0, 10) * 60) + parseInt(m[3] || 0, 10);
  }
  function rechercheYoutube(q) { return 'https://www.youtube.com/results?search_query=' + encodeURIComponent('tricot ' + q); }

  /* Un mot-clé « trouve » un texte s'il y apparaît comme mot entier (sans accents ni majuscules) */
  function contient(texte, mot) {
    const t = ' ' + LAINE.sansAccent(texte).replace(/[^a-z0-9/]+/g, ' ') + ' ';
    const k = LAINE.sansAccent(mot).replace(/[^a-z0-9/]+/g, ' ').trim();
    return k.length >= 2 && t.includes(' ' + k + ' ');
  }

  function motsCles(tuto) {
    const vus = new Set();
    return [tuto.titre, ...(tuto.motsCles || [])].filter(k => {
      const c = LAINE.sansAccent(k).trim();
      if (!c || vus.has(c)) return false;
      vus.add(c); return true;
    });
  }

  /* Tutos qui correspondent à un texte (nom de point, instruction…) */
  function correspondants(texte, tutos) {
    return (tutos || []).filter(t => motsCles(t).some(k => contient(texte, k)));
  }

  /* Modèles de tutos de base (sans vidéo) pour démarrer */
  const BASE = [
    { titre: 'Monter les mailles', categorie: 'Montage', motsCles: ['monter', 'montage'], explication: 'Montage à l’aiguille (montage « à l’italienne » ou « à l’anglaise » selon la méthode choisie).' },
    { titre: 'Côtes 2/2', categorie: 'Point', motsCles: ['côtes 2/2', 'cotes'], explication: '*2 m. end., 2 m. env.*. Au rang suivant, tricoter les mailles comme elles se présentent.' },
    { titre: 'Jersey envers', categorie: 'Point', motsCles: ['jersey env', 'jersey envers'], explication: 'Envers sur l’endroit du travail, endroit sur l’envers.' },
    { titre: 'Jeté', categorie: 'Augmentation', motsCles: ['jeté', 'jetés'], explication: 'Passer le fil sur l’aiguille droite pour créer une maille et un petit trou décoratif.' },
    { titre: 'Surjet simple', categorie: 'Diminution', motsCles: ['surjet simple', 'surjet'], explication: 'Glisser 1 m. à l’endroit, tricoter la suivante à l’endroit, rabattre la maille glissée sur la maille tricotée. Penche vers la gauche.' },
    { titre: '2 mailles ensemble à l’endroit', categorie: 'Diminution', motsCles: ['2 m. ens.', '2 m ens', 'ensemble à l’end'], explication: 'Piquer dans 2 mailles à la fois et les tricoter à l’endroit. Penche vers la droite.' },
    { titre: 'Augmentation intercalaire', categorie: 'Augmentation', motsCles: ['augm.', 'augmenter', 'relever le fil'], explication: 'Relever le fil entre 2 mailles et le tricoter torse.' },
    { titre: 'Rabattre les mailles', categorie: 'Rabattre', motsCles: ['rabattre'], explication: 'Tricoter 2 mailles, passer la 1ʳᵉ sur la 2ᵉ ; recommencer.' },
    { titre: 'Relever des mailles', categorie: 'Relever des mailles', motsCles: ['relever'], explication: 'Piquer l’aiguille dans le bord du tricot et tirer une boucle de fil pour chaque maille.' },
    { titre: 'Couture des raglans', categorie: 'Assemblage', motsCles: ['coutures des raglans', 'couture'], explication: 'Assembler bord à bord au point de matelas.' }
  ];

  return { CATEGORIES, idYoutube, debutYoutube, rechercheYoutube, contient, motsCles, correspondants, BASE };
})();

if (typeof module !== 'undefined') module.exports = { MODELE, LAINE, TUTOS };
