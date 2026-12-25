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

if (typeof module !== 'undefined') module.exports = { MODELE };
