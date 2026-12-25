'use strict';
/* =========================================================
   Tricot – import.js
   Contrôle et normalisation d'un patron (saisi ou importé en JSON)
   + prompt de transcription pour l'IA.
   ========================================================= */

const IMPORT = (() => {
  const TYPES = ['texte', 'objectif', 'repetition', 'sequence', 'variantes', 'enMemeTemps'];
  const ALIAS = { simultane: 'enMemeTemps', en_meme_temps: 'enMemeTemps', 'en même temps': 'enMemeTemps', repetitions: 'repetition', 'répétition': 'repetition', objectifs: 'objectif' };

  function slug(s) {
    return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'x';
  }

  function idsUniques(liste, prefixe, ou, E) {
    const vus = new Set();
    liste.forEach((o, i) => {
      let genere = false;
      if (!o.id) { o.id = prefixe + '-' + slug(o.nom || o.titre || String(i + 1)); genere = true; }
      o.id = String(o.id);
      if (vus.has(o.id)) {
        if (!genere) E.push(`${ou} : l’identifiant « ${o.id} » est utilisé deux fois.`);
        const base = o.id; let n = 2;
        while (vus.has(o.id)) o.id = base + '-' + (n++);
      }
      vus.add(o.id);
    });
  }

  function validerPatron(entree) {
    const E = [], A = [];
    let p;
    if (typeof entree === 'string') {
      let t = entree.trim();
      // tolère un bloc ```json ... ``` copié depuis l'IA
      const m = t.match(/```(?:json)?\s*([\s\S]*?)```/);
      if (m) t = m[1].trim();
      try { p = JSON.parse(t); } catch (e) {
        return { ok: false, erreurs: ['Le texte n’est pas un JSON valide (' + e.message + '). Vérifie que tu as bien copié tout le bloc, de la première { à la dernière }.'], avertissements: [], patron: null, resume: null };
      }
    } else p = entree;

    if (!p || typeof p !== 'object' || Array.isArray(p)) {
      return { ok: false, erreurs: ['Le contenu doit être un objet JSON { … } décrivant un patron.'], avertissements: [], patron: null, resume: null };
    }
    if (p.format && p.format !== 'tricot-patron') E.push(`Format « ${p.format} » inconnu (attendu : « tricot-patron »).`);
    p.format = 'tricot-patron';
    p.versionFormat = p.versionFormat || 1;

    if (!p.titre || !String(p.titre).trim()) E.push('Le titre est manquant.');
    if (!Array.isArray(p.tailles) || !p.tailles.length) {
      E.push('Aucune taille indiquée. Mets au moins une taille (par ex. « Taille unique »).');
      p.tailles = Array.isArray(p.tailles) ? p.tailles : [];
    }
    p.tailles = p.tailles.map(t => String(t));
    const n = p.tailles.length;
    const dbl = p.tailles.filter((t, i) => p.tailles.indexOf(t) !== i);
    if (dbl.length) E.push('Taille en double : ' + dbl.join(', '));

    const verifListe = (v, ou) => {
      if (Array.isArray(v)) {
        if (n && v.length !== n) E.push(`${ou} : ${v.length} valeur(s) pour ${n} tailles.`);
        if (v.some(x => x === '?')) A.push(`${ou} : une valeur est marquée « ? » (illisible).`);
      }
    };

    // listes par défaut
    ['tags', 'echantillons', 'mesures', 'points', 'diagrammes', 'pieces', 'aVerifier', 'pagesOriginales'].forEach(k => { if (!Array.isArray(p[k])) p[k] = p[k] ? [p[k]] : []; });
    p.materiel = p.materiel || {};
    ['fils', 'aiguilles', 'accessoires'].forEach(k => { if (!Array.isArray(p.materiel[k])) p.materiel[k] = p.materiel[k] ? [p.materiel[k]] : []; });
    p.valeurs = p.valeurs && typeof p.valeurs === 'object' ? p.valeurs : {};
    Object.keys(p.valeurs).forEach(k => verifListe(p.valeurs[k], `Valeur « ${k} »`));

    p.materiel.fils.forEach((f, i) => { if (f.pelotes != null) verifListe(f.pelotes, `Fil ${i + 1} – pelotes`); });
    p.mesures.forEach((m, i) => verifListe(m.valeurs, `Mesure « ${m.nom || i + 1} »`));
    if (!p.echantillons.length) A.push('Aucun échantillon : la conversion cm → rangs ne sera pas possible.');

    idsUniques(p.points, 'pt', 'Points', E);
    idsUniques(p.diagrammes, 'dg', 'Diagrammes', E);
    p.points.forEach(pt => { if (!pt.explication) A.push(`Point « ${pt.nom || pt.id} » : explication manquante.`); });
    const idsPoints = new Set(p.points.map(x => x.id));
    const idsDiag = new Set(p.diagrammes.map(x => x.id));

    if (!p.pieces.length) A.push('Aucune pièce pour l’instant (dos, devant…). Le mode projet aura besoin d’au moins une pièce avec des étapes.');
    idsUniques(p.pieces, 'pc', 'Pièces', E);
    const idsPieces = new Set(p.pieces.map(x => x.id));
    let nbEtapes = 0, nbInstr = 0, aCm = false;

    const verifTexte = (txt, valeurs, ou) => {
      MODELE.reperes(txt).forEach(r => {
        if (r.includes('|')) {
          const k = r.split('|').length;
          if (n && k !== n) E.push(`${ou} : « {${r}} » contient ${k} valeur(s) pour ${n} tailles.`);
          if (r.split('|').some(x => x.trim() === '?')) A.push(`${ou} : valeur « ? » dans « {${r}} ».`);
        } else if (!(valeurs && Object.prototype.hasOwnProperty.call(valeurs, r.trim()))) {
          E.push(`${ou} : le repère « {${r}} » n’a pas de valeur (ajoute-le dans "valeurs").`);
        }
      });
    };

    function normInstr(x) {
      if (typeof x === 'string') return { type: 'texte', texte: x };
      if (!x || typeof x !== 'object') return { type: 'texte', texte: String(x) };
      if (x.type && ALIAS[x.type]) x.type = ALIAS[x.type];
      if (!x.type) x.type = x.variantes ? 'variantes' : 'texte';
      return x;
    }

    function verifInstructions(liste, ou) {
      if (!Array.isArray(liste)) return [];
      return liste.map((x, i) => {
        const ins = normInstr(x);
        nbInstr++;
        const o = `${ou}, instruction ${i + 1}`;
        if (!TYPES.includes(ins.type)) E.push(`${o} : type « ${ins.type} » inconnu (types possibles : ${TYPES.join(', ')}).`);
        if (ins.valeurs) Object.keys(ins.valeurs).forEach(k => verifListe(ins.valeurs[k], `${o} – valeur « ${k} »`));
        const vals = Object.assign({}, p.valeurs, ins.valeurs || {});
        if (ins.texte) verifTexte(ins.texte, vals, o);
        (ins.points || []).forEach(id => { if (!idsPoints.has(id)) E.push(`${o} : le point « ${id} » n’existe pas dans la liste des points.`); });
        if (ins.diagramme && !idsDiag.has(ins.diagramme)) E.push(`${o} : le diagramme « ${ins.diagramme} » n’existe pas.`);
        if (ins.rangs != null) verifListe(ins.rangs, o + ' – rangs');
        switch (ins.type) {
          case 'objectif':
            if (ins.valeur == null) E.push(`${o} : objectif sans valeur.`);
            verifListe(ins.valeur, o + ' – objectif');
            if (!ins.unite) ins.unite = 'cm';
            if (!['cm', 'rangs'].includes(ins.unite)) E.push(`${o} : unité « ${ins.unite} » inconnue (cm ou rangs).`);
            if (!ins.reference) ins.reference = 'etape';
            if (!['etape', 'piece'].includes(ins.reference)) E.push(`${o} : référence « ${ins.reference} » inconnue (etape ou piece).`);
            if (ins.unite === 'cm') aCm = true;
            break;
          case 'repetition':
            if (ins.tousLes == null || ins.fois == null) A.push(`${o} : répétition sans « tousLes » ou « fois » (pas de suivi automatique).`);
            verifListe(ins.tousLes, o + ' – tousLes'); verifListe(ins.fois, o + ' – fois');
            break;
          case 'sequence':
            if (ins.fois == null) A.push(`${o} : séquence sans nombre de fois.`);
            verifListe(ins.fois, o + ' – fois');
            if (ins.rangsParFois != null) verifListe(ins.rangsParFois, o + ' – rangsParFois');
            ins.instructions = verifInstructions(ins.instructions || [], o + ' (séquence)');
            break;
          case 'enMemeTemps':
            ins.instructions = verifInstructions(ins.instructions || [], o + ' (en même temps)');
            break;
          case 'variantes': {
            if (!Array.isArray(ins.variantes) || !ins.variantes.length) { E.push(`${o} : « variantes » vide.`); ins.variantes = []; }
            const couvertes = new Set();
            ins.variantes.forEach((v, j) => {
              v.tailles = (Array.isArray(v.tailles) ? v.tailles : [v.tailles]).filter(t => t != null).map(String);
              v.tailles.forEach(t => {
                if (!p.tailles.includes(t)) E.push(`${o}, variante ${j + 1} : la taille « ${t} » n’existe pas (tailles : ${p.tailles.join(', ')}).`);
                if (couvertes.has(t)) E.push(`${o} : la taille « ${t} » apparaît dans deux variantes.`);
                couvertes.add(t);
              });
              v.instructions = verifInstructions(v.instructions || [], `${o}, variante ${v.tailles.join('/')}`);
            });
            p.tailles.forEach(t => { if (!couvertes.has(t)) A.push(`${o} : aucune variante pour la taille « ${t} ».`); });
            break;
          }
        }
        return ins;
      });
    }

    p.pieces.forEach((pc, i) => {
      const ou = `Pièce « ${pc.nom || i + 1} »`;
      if (!pc.nom) E.push(`Pièce ${i + 1} : nom manquant.`);
      if (pc.miroirDe) {
        if (pc.miroirDe === pc.id) E.push(`${ou} : une pièce ne peut pas être le miroir d’elle-même.`);
        else if (!idsPieces.has(pc.miroirDe)) E.push(`${ou} : « miroirDe » renvoie à « ${pc.miroirDe} », qui n’existe pas.`);
        else {
          const src = p.pieces.find(x => x.id === pc.miroirDe);
          if (src.miroirDe) E.push(`${ou} : la pièce source « ${src.nom} » est elle-même un miroir.`);
        }
        if (pc.etapes && pc.etapes.length) A.push(`${ou} : c’est un miroir, ses propres étapes sont ignorées.`);
        pc.etapes = [];
        if (pc.remplacements && !Array.isArray(pc.remplacements)) { E.push(`${ou} : « remplacements » doit être une liste de paires.`); pc.remplacements = []; }
        return;
      }
      if (!Array.isArray(pc.etapes)) pc.etapes = [];
      if (!pc.etapes.length) A.push(`${ou} : aucune étape.`);
      idsUniques(pc.etapes, 'et', ou + ' – étapes', E);
      pc.etapes.forEach((et, j) => {
        nbEtapes++;
        const o = `${ou}, étape ${j + 1}${et.titre ? ' « ' + et.titre + ' »' : ''}`;
        if (!Array.isArray(et.instructions) || !et.instructions.length) A.push(`${o} : aucune instruction.`);
        if (et.diagramme && !idsDiag.has(et.diagramme)) E.push(`${o} : le diagramme « ${et.diagramme} » n’existe pas.`);
        if (et.motif && et.motif.rangs != null && !(MODELE.nombre(et.motif.rangs) > 0)) E.push(`${o} : « motif.rangs » doit être un nombre.`);
        if (et.pages != null) et.pages = (Array.isArray(et.pages) ? et.pages : [et.pages]).map(Number).filter(x => x > 0);
        et.instructions = verifInstructions(et.instructions || [], o);
      });
    });

    if (aCm && !MODELE.echantillonPrincipal(p)) A.push('Des objectifs sont en cm mais aucun échantillon n’indique de rangs : pas d’estimation en rangs.');
    p.aVerifier.forEach(t => A.push('À vérifier (signalé à la transcription) : ' + t));

    const resume = {
      titre: p.titre, tailles: n, pieces: p.pieces.length, etapes: nbEtapes, instructions: nbInstr,
      points: p.points.length, diagrammes: p.diagrammes.length
    };
    return { ok: E.length === 0, erreurs: E, avertissements: A, patron: p, resume };
  }

  const PROMPT_TRANSCRIPTION = `Tu vas transcrire un patron de tricot papier que j'ai acheté, pour mon usage personnel, dans une application de suivi de tricot.
Je te joins les photos des pages, dans l'ordre (photo 1, photo 2…).

RÈGLES
1. Réponds UNIQUEMENT avec un objet JSON valide, dans un seul bloc de code, sans texte avant ni après.
2. Recopie les instructions fidèlement, avec les abréviations du patron (m., rg, end., env., dim., augm.…). Ne résume pas, n'invente rien, ne corrige pas les chiffres.
3. TAILLES : mets la liste des tailles dans "tailles", dans l'ordre du patron (ex. ["36/38","40/42","44/46"] ; pour un bonnet ["Taille unique"] ou ["Enfant","Adulte"]).
   Chaque fois qu'une valeur change selon la taille (souvent séparée par des tirets ou codée par couleur), écris-la dans le texte entre accolades, valeurs séparées par | :
   « Monter {82|86|90|98|106} m. ». Il faut EXACTEMENT autant de valeurs que de tailles. Si une taille n'est pas concernée, mets "-".
   Une valeur répétée dans plusieurs pièces peut aller dans "valeurs" (ex. "valeurs": {"montage": [82,86,90,98,106]}) et s'écrire {montage}.
4. STRUCTURE : pièces (dos, devant, manches, bandes, assemblage…) > étapes (un titre ou un paragraphe du patron) > instructions.
5. TYPES D'INSTRUCTIONS :
   - "texte" : instruction simple.
   - "objectif" : « à 33 cm de hauteur totale… » → "valeur" (nombre ou liste par taille), "unite" ("cm" ou "rangs"), "reference" ("piece" = hauteur totale depuis le montage, "etape" = depuis le début de cette étape).
   - "repetition" : « tous les 12 rgs : 3 x 1 dim. » → "tousLes": 12, "fois": 3 (nombres ou listes par taille).
   - "sequence" : « répéter encore 4 fois la séquence suivante » → "fois", et si possible "rangsParFois" (nombre de rangs d'une séquence), avec ses sous-instructions dans "instructions".
   - "enMemeTemps" : « EN MÊME TEMPS… » → sous-instructions dans "instructions".
   - "variantes" : quand les étapes diffèrent selon la taille → "variantes": [{"tailles": ["36/38","40/42"], "instructions": [...]}, …]. Chaque taille doit apparaître dans une seule variante.
   - Champ facultatif "rangs" sur n'importe quelle instruction : nombre de rangs qu'elle occupe, si le patron le dit.
6. « Tricoter la manche gauche comme la droite en sens inverse » → pièce {"id":"manche-g","nom":"Manche gauche","miroirDe":"manche-d"} sans étapes.
7. POINTS EMPLOYÉS : dans "points" avec leur explication complète. Relie chaque instruction aux points qu'elle utilise avec "points": ["id-du-point"].
8. DIAGRAMMES : dans "diagrammes" (id, nom, mailles, rangs, legende, sensLecture). L'étape qui l'utilise a "diagramme": "id" et "motif": {"rangs": N} si le motif se répète tous les N rangs.
9. Pour chaque étape, indique dans "pages" le ou les numéros de photo où elle se trouve (1 = première photo).
10. Si un chiffre ou un mot est illisible ou douteux, mets "?" et ajoute une phrase dans "aVerifier".

FORMAT ATTENDU (exemple réduit) :
{
  "format": "tricot-patron",
  "versionFormat": 1,
  "titre": "Pull raglan",
  "marque": "Phildar",
  "reference": "",
  "niveau": "Intermédiaire",
  "type": "Pull",
  "tags": ["raglan", "ajouré"],
  "tailles": ["36/38", "40/42", "44/46"],
  "valeurs": { "montage": [82, 90, 98] },
  "materiel": {
    "fils": [{ "qualite": "", "composition": "", "coloris": "", "epaisseur": "", "metrageParPelote": 125, "poidsPelote": 50, "pelotes": [9, 10, 11] }],
    "aiguilles": ["Aiguilles n°3,5", "Aiguilles n°4"],
    "accessoires": ["Aiguille à laine"]
  },
  "echantillons": [{ "point": "Jersey envers", "mailles": 21, "rangs": 29, "cm": 10, "aiguilles": "n°4", "principal": true }],
  "mesures": [{ "nom": "Tour de poitrine", "valeurs": [92, 100, 108], "unite": "cm" }],
  "points": [{ "id": "cotes", "nom": "Côtes 2/2", "explication": "…" }],
  "diagrammes": [{ "id": "d1", "nom": "Point ajouré", "mailles": 34, "rangs": 14, "legende": "…", "sensLecture": "…" }],
  "pieces": [
    { "id": "dos", "nom": "Dos", "etapes": [
      { "id": "dos-1", "titre": "Bordure", "pages": [1], "instructions": [
        { "type": "texte", "texte": "Avec les aig. n°3,5, monter {montage} m.", "points": ["cotes"] },
        { "type": "objectif", "texte": "Tricoter 6 cm de côtes 2/2.", "valeur": 6, "unite": "cm", "reference": "etape" }
      ]},
      { "id": "dos-2", "titre": "Raglan", "pages": [2], "diagramme": "d1", "motif": { "rangs": 14 }, "instructions": [
        { "type": "repetition", "texte": "Tous les 2 rgs : {12|13|14} x 1 dim.", "tousLes": 2, "fois": [12, 13, 14] }
      ]}
    ]},
    { "id": "manche-d", "nom": "Manche droite", "etapes": [] },
    { "id": "manche-g", "nom": "Manche gauche", "miroirDe": "manche-d" }
  ],
  "notes": "",
  "aVerifier": []
}`;

  return { TYPES, validerPatron, slug, PROMPT_TRANSCRIPTION };
})();

if (typeof module !== 'undefined') module.exports = { IMPORT };
