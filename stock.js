'use strict';
/* =========================================================
   Tricot – stock.js (V2)
   Stock de laine, matériel, « Que puis-je faire ? », liste de courses,
   réservation des pelotes au démarrage et consommation à la fin.
   Utilise les outils communs définis dans app.js (esc, champ, E…).
   ========================================================= */

const TYPES_MATERIEL = ['Aiguilles droites', 'Aiguille circulaire', 'Aiguilles double pointe', 'Pointes interchangeables', 'Câble', 'Crochet', 'Accessoire'];

const laine = id => E.laines.find(l => l.id === id);
const nomLaine = l => l ? [l.marque, l.nom].filter(Boolean).join(' ') + (l.couleurNom ? ' · ' + l.couleurNom : '') || 'Laine' : 'Laine supprimée';
const fmtM = m => m == null ? '?' : Math.round(m).toLocaleString('fr-FR') + ' m';
const fmtPel = x => MODELE.fmtNombre(Math.round((x || 0) * 100) / 100);

function pastille(l, cls = 'pastille') {
  if (l && l.photo) return `<img class="${cls}" data-photo="${esc(l.photo)}" alt="">`;
  return `<span class="${cls}" style="background:${esc((l && l.couleurHex) || '#D9C3B0')}"></span>`;
}

async function sauverLaine(l) {
  l.majLe = maintenant();
  await DB.mettre('laines', l);
  const i = E.laines.findIndex(x => x.id === l.id);
  if (i >= 0) E.laines[i] = l; else E.laines.push(l);
}
async function sauverMateriel(m) {
  m.majLe = maintenant();
  await DB.mettre('materiel', m);
  const i = E.materiel.findIndex(x => x.id === m.id);
  if (i >= 0) E.materiel[i] = m; else E.materiel.push(m);
}

/* ---------------- Écran Laine (3 onglets) ---------------- */
function vStock(onglet, filtreLaine) {
  onglet = onglet || 'laines';
  const ong = [['laines', 'Ma laine'], ['materiel', 'Matériel'], ['idees', 'Que puis-je faire ?']];
  const corps = onglet === 'materiel' ? ongMaterielStock() : onglet === 'idees' ? ongIdees(filtreLaine) : ongLaines();
  return `<header class="entete"><h1>Laine & matériel</h1><div class="entete-actions">
      ${onglet === 'materiel' ? '<button class="btn principal" data-a="aller" data-h="materiel-fiche/nouveau">+ Matériel</button>' : '<button class="btn principal" data-a="aller" data-h="laine-fiche/nouveau">+ Laine</button>'}</div></header>
    <div class="segments">${ong.map(([k, l]) => `<button class="${k === onglet ? 'on' : ''}" data-a="aller" data-h="laine/${k}">${l}</button>`).join('')}</div>${corps}`;
}

function ongLaines() {
  const t = LAINE.metrageStock(E.laines, E.projets);
  const nbRes = E.laines.reduce((s, l) => s + LAINE.reservees(l.id, E.projets), 0);
  const f = E.filtresLaine;
  const q = LAINE.sansAccent(f.q);
  let l = E.laines.filter(x => (!f.ep || x.epaisseur === f.ep) && (!q || LAINE.sansAccent([x.marque, x.nom, x.composition, x.couleurNom, x.emplacement].join(' ')).includes(q)));
  l.sort((a, b) => (LAINE.indexEpaisseur(a.epaisseur) - LAINE.indexEpaisseur(b.epaisseur)) || nomLaine(a).localeCompare(nomLaine(b), 'fr'));
  return `<div class="carte resume-stock"><div><b class="gros-chiffre">${fmtM(t.total)}</b><span class="doux">en stock</span></div>
      <div><b class="gros-chiffre">${fmtM(t.libre)}</b><span class="doux">disponibles</span></div>
      <div><b class="gros-chiffre">${fmtPel(nbRes)}</b><span class="doux">pelote(s) réservée(s)</span></div></div>
    ${t.inconnu ? `<p class="doux">${t.inconnu} laine(s) sans métrage : non comptée(s).</p>` : ''}
    <div class="filtres"><input type="search" class="recherche" placeholder="Rechercher : marque, nom, couleur, emplacement…" data-filtre-laine="q" value="${esc(f.q)}">
      <div class="filtres-ligne"><button class="puce ${!f.ep ? 'on' : ''}" data-a="filtre-ep" data-v="">Toutes</button>${LAINE.EPAISSEURS.filter(e => E.laines.some(x => x.epaisseur === e)).map(e => `<button class="puce ${f.ep === e ? 'on' : ''}" data-a="filtre-ep" data-v="${e}">${e}</button>`).join('')}</div></div>
    <div class="grille">${l.map(carteLaine).join('') || `<div class="carte vide-msg">${E.laines.length ? 'Aucune laine ne correspond.' : 'Ton stock est vide.<br>Touche « + Laine » pour ajouter ta première laine.'}</div>`}</div>`;
}

function carteLaine(l) {
  const d = LAINE.dispo(l, E.projets);
  return `<div class="carte laine-carte" data-a="aller" data-h="laine-voir/${l.id}">
    <div class="laine-tete">${pastille(l, 'pastille grande')}<div><div class="pc-titre">${esc(nomLaine(l))}</div>
    <div class="doux">${esc([l.epaisseur, l.composition].filter(Boolean).join(' · '))}</div></div></div>
    <div class="laine-chiffres"><span><b>${fmtPel(d.libres)}</b>/${fmtPel(d.total)} pel. libres</span><span>${fmtM(d.metrageLibre)}</span></div>
    ${d.reservees ? `<div class="doux petit">${fmtPel(d.reservees)} réservée(s) pour un projet</div>` : ''}
    <div class="laine-plusmoins"><button class="btn-icone" data-a="laine-pm" data-id="${l.id}" data-d="-1" aria-label="Une pelote de moins">−</button>
      <span class="doux">pelotes</span><button class="btn-icone" data-a="laine-pm" data-id="${l.id}" data-d="1" aria-label="Une pelote de plus">+</button></div>
  </div>`;
}

function vLaineVoir(id) {
  const l = laine(id);
  if (!l) return `<div class="carte vide-msg">Laine introuvable.<br><button class="btn" data-a="aller" data-h="laine">Retour</button></div>`;
  const d = LAINE.dispo(l, E.projets);
  const projs = E.projets.filter(p => p.statut !== 'terminé' && (p.laines || []).some(r => r.laineId === id));
  const li = LAINE.liensIdees(l);
  const ligne = (lab, v) => v != null && v !== '' ? `<div class="info"><span>${lab}</span><b>${esc(v)}</b></div>` : '';
  const compat = patronsPourLaine(l);
  return `<header class="entete"><button class="retour" data-a="aller" data-h="laine">‹ Laine</button><h1>${esc(nomLaine(l))}</h1>
      <button class="btn" data-a="aller" data-h="laine-fiche/${l.id}">✏️ Modifier</button></header>
    <div class="resume-grille"><div>${l.photo ? `<img class="photo-modele" data-photo="${esc(l.photo)}" data-a="voir-photo" data-id="${esc(l.photo)}" alt="">` : `<div class="photo-modele pastille-geante" style="background:${esc(l.couleurHex || '#D9C3B0')}"></div>`}</div>
    <div class="carte">
      ${ligne('Marque', l.marque)}${ligne('Nom', l.nom)}${ligne('Composition', l.composition)}
      ${ligne('Épaisseur', l.epaisseur ? l.epaisseur + (LAINE.EPAISSEURS_FR[l.epaisseur] ? ' (' + LAINE.EPAISSEURS_FR[l.epaisseur] + ')' : '') : '')}
      ${ligne('Aiguilles', l.aiguilles)}${ligne('Pelote', [l.metrage ? l.metrage + ' m' : '', l.poids ? l.poids + ' g' : ''].filter(Boolean).join(' · '))}
      ${ligne('Couleur', l.couleurNom)}${ligne('Bain', l.bain)}${ligne('Emplacement', l.emplacement)}
      ${ligne('Achat', [fmtDate(l.dateAchat), l.lieuAchat, l.prixPelote != null ? MODELE.fmtNombre(l.prixPelote) + ' €/pelote' : ''].filter(Boolean).join(' · '))}
      <div class="info"><span>Stock</span><b>${fmtPel(d.total)} pelote(s) · ${fmtM(d.metrageTotal)}</b></div>
      <div class="info"><span>Disponible</span><b>${fmtPel(d.libres)} pelote(s) · ${fmtM(d.metrageLibre)}</b></div>
      ${projs.length ? `<div class="info"><span>Réservée pour</span><b>${projs.map(p => `${esc(p.nom)} (${fmtPel((p.laines || []).filter(r => r.laineId === id).reduce((s, r) => s + (r.pelotes || 0), 0))})`).join('<br>')}</b></div>` : ''}
      <div class="laine-plusmoins"><button class="btn-icone" data-a="laine-pm" data-id="${l.id}" data-d="-1">−</button><span>Ajuster le nombre de pelotes</span><button class="btn-icone" data-a="laine-pm" data-id="${l.id}" data-d="1">+</button></div>
    </div></div>
    ${l.notes ? `<div class="carte"><h3>Notes</h3><p class="pre">${esc(l.notes)}</p></div>` : ''}
    <div class="carte"><h3>Mes patrons possibles avec cette laine</h3>${compat.length ? compat.map(c => `<div class="ligne-projet"><span><b>${esc(c.p.titre)}</b><br><small class="doux">${c.tailles.length ? 'Assez pour : ' + c.tailles.map(esc).join(', ') : 'Pas assez de métrage pour aucune taille'}${c.compat === 'proche' ? ' · épaisseur proche (fais un échantillon)' : ''}</small></span>
      <button class="btn petit" data-a="aller" data-h="courses/${c.p.id}">🛒</button></div>`).join('') : '<p class="doux">Aucun patron de même épaisseur pour l’instant.</p>'}</div>
    <div class="carte"><h3>Idées ailleurs</h3><p class="doux">Recherches préremplies avec l’épaisseur et le métrage de cette laine.</p>
      <div class="ligne-boutons"><a class="btn" href="${li.ravelry}" target="_blank" rel="noopener">Ravelry</a><a class="btn" href="${li.pinterest}" target="_blank" rel="noopener">Pinterest</a><a class="btn" href="${li.google}" target="_blank" rel="noopener">Google</a></div></div>
    <div class="actions-bas"><button class="btn danger" data-a="suppr-laine" data-id="${l.id}">Supprimer cette laine</button></div>`;
}

/* Patrons dont un fil a une épaisseur compatible avec cette laine */
function patronsPourLaine(l) {
  const d = LAINE.dispo(l, E.projets);
  const res = [];
  E.patrons.forEach(p => {
    ((p.materiel && p.materiel.fils) || []).forEach(f => {
      const c = LAINE.compatEpaisseur(f.epaisseur, l.epaisseur);
      if (c !== 'meme' && c !== 'proche') return;
      const tailles = (p.tailles || []).filter((t, i) => { const b = LAINE.besoinFil(f, i); return b.metres != null && d.metrageLibre != null && d.metrageLibre >= b.metres; });
      if (!res.some(r => r.p.id === p.id)) res.push({ p, compat: c, tailles });
    });
  });
  return res.sort((a, b) => b.tailles.length - a.tailles.length);
}

/* ---------------- Fiche laine (formulaire) ---------------- */
function laineVide() {
  return { id: uid('lai'), marque: '', nom: '', composition: '', epaisseur: '', aiguilles: '', metrage: null, poids: null, couleurNom: '', couleurHex: '#C8A28A',
    photo: null, bain: '', pelotes: null, emplacement: '', dateAchat: '', lieuAchat: '', prixPelote: null, notes: '' };
}

function vLaineFiche(id) {
  const cle = 'laine:' + id;
  if (E.brouillonId !== cle) {
    const src = id === 'nouveau' ? laineVide() : laine(id);
    if (!src) return `<div class="carte vide-msg">Laine introuvable.</div>`;
    E.brouillon = clone(src); E.brouillonId = cle; E.photosAjoutees = [];
  }
  const b = E.brouillon;
  return `<header class="entete"><button class="retour" data-a="annuler-fiche">‹ Annuler</button><h1>${id === 'nouveau' ? 'Nouvelle laine' : 'Modifier la laine'}</h1>
      <button class="btn principal" data-a="enregistrer-laine">Enregistrer</button></header>
    <section class="carte"><h2>La laine</h2><div class="grille-champs">
      ${champ('Marque', 'marque', { ph: 'Phildar' })}${champ('Nom', 'nom', { ph: 'Partner 3,5' })}${champ('Composition', 'composition', { ph: '50 % laine, 50 % acrylique' })}
      ${selectChamp('Épaisseur', 'epaisseur', LAINE.EPAISSEURS.map(e => [e, e + ' – ' + LAINE.EPAISSEURS_FR[e]]))}
      ${champ('Aiguilles conseillées', 'aiguilles', { ph: '3,5 – 4' })}
      ${champ('Métrage par pelote (m)', 'metrage', { kind: 'nombre', ph: '125' })}${champ('Poids par pelote (g)', 'poids', { kind: 'nombre', ph: '50' })}</div></section>
    <section class="carte"><h2>Couleur</h2><div class="grille-champs">
      ${champ('Nom de la couleur', 'couleurNom', { ph: 'Noisette' })}
      <label class="champ"><span>Pastille</span><input type="color" data-path="couleurHex" value="${esc(b.couleurHex || '#C8A28A')}" class="couleur"></label>
      ${champ('Bain', 'bain', { ph: 'n° de bain sur l’étiquette' })}</div>
      <div class="ligne-photo">${b.photo ? `<img class="vignette" data-photo="${esc(b.photo)}" alt="">` : ''}<button class="btn" data-a="photo-brouillon">📷 ${b.photo ? 'Remplacer la photo' : 'Photo de la pelote'}</button>
      ${b.photo ? '<button class="btn petit danger" data-a="photo-brouillon-suppr">Retirer</button>' : ''}</div></section>
    <section class="carte"><h2>Stock et achat</h2><div class="grille-champs">
      ${champ('Nombre de pelotes', 'pelotes', { kind: 'nombre', ph: '8' })}${champ('Emplacement', 'emplacement', { ph: 'Boîte 2, placard' })}
      ${champ('Date d’achat', 'dateAchat', { type: 'date' })}${champ('Lieu d’achat', 'lieuAchat')}${champ('Prix par pelote (€)', 'prixPelote', { kind: 'nombre' })}</div>
      ${champ('Notes', 'notes', { zone: true })}</section>
    <div class="actions-bas"><button class="btn principal large" data-a="enregistrer-laine">Enregistrer la laine</button></div>`;
}

/* ---------------- Matériel ---------------- */
function ongMaterielStock() {
  if (!E.materiel.length) return `<div class="carte vide-msg">Aucun matériel pour l’instant.<br>Ajoute tes aiguilles (droites, circulaires…) pour savoir ce qui te manque pour un patron.</div>`;
  const groupes = TYPES_MATERIEL.map(t => [t, E.materiel.filter(m => m.type === t).sort((a, b) => (MODELE.nombre(a.taille) || 0) - (MODELE.nombre(b.taille) || 0))])
    .concat([['Autre', E.materiel.filter(m => !TYPES_MATERIEL.includes(m.type))]]).filter(g => g[1].length);
  return groupes.map(([t, l]) => `<div class="carte"><h3>${esc(t)}</h3>${l.map(m => `<div class="ligne-projet" data-a="aller" data-h="materiel-fiche/${m.id}">
      <span><b>${m.taille != null && m.taille !== '' ? MODELE.fmtNombre(m.taille) + ' mm' : esc(m.nom || '—')}</b>${m.longueur ? ' · ' + esc(m.longueur) + ' cm' : ''}${m.nom && m.taille ? ' · ' + esc(m.nom) : ''}
      <br><small class="doux">${esc([m.matiere, m.marque, m.emplacement].filter(Boolean).join(' · '))}</small></span>
      <span class="badge">×${esc(m.quantite == null ? 1 : m.quantite)}</span></div>`).join('')}</div>`).join('');
}

function vMaterielFiche(id) {
  const cle = 'mat:' + id;
  if (E.brouillonId !== cle) {
    const src = id === 'nouveau' ? { id: uid('mat'), type: 'Aiguille circulaire', taille: null, longueur: null, nom: '', matiere: '', marque: '', quantite: 1, emplacement: '', notes: '' } : E.materiel.find(m => m.id === id);
    if (!src) return `<div class="carte vide-msg">Matériel introuvable.</div>`;
    E.brouillon = clone(src); E.brouillonId = cle;
  }
  const b = E.brouillon;
  const avecLongueur = ['Aiguille circulaire', 'Câble', 'Aiguilles droites', 'Aiguilles double pointe'].includes(b.type);
  return `<header class="entete"><button class="retour" data-a="annuler-fiche">‹ Annuler</button><h1>${id === 'nouveau' ? 'Nouveau matériel' : 'Modifier le matériel'}</h1>
      <button class="btn principal" data-a="enregistrer-materiel">Enregistrer</button></header>
    <section class="carte"><div class="grille-champs">
      ${selectChamp('Type', 'type', TYPES_MATERIEL, { vide: false, rerendre: true })}
      ${b.type !== 'Accessoire' ? champ('Taille (mm)', 'taille', { kind: 'nombre', ph: '3,5' }) : ''}
      ${avecLongueur ? champ(b.type === 'Aiguille circulaire' || b.type === 'Câble' ? 'Longueur du câble (cm)' : 'Longueur (cm)', 'longueur', { kind: 'nombre', ph: '80' }) : ''}
      ${champ(b.type === 'Accessoire' ? 'Nom' : 'Nom / précision (facultatif)', 'nom', { ph: b.type === 'Accessoire' ? 'Arrêts de mailles' : '' })}
      ${champ('Matière', 'matiere', { ph: 'bambou, métal…' })}${champ('Marque', 'marque')}
      ${champ('Quantité', 'quantite', { kind: 'nombre', ph: '1' })}${champ('Emplacement', 'emplacement')}</div>
      ${champ('Notes', 'notes', { zone: true, rows: 2 })}</section>
    <div class="actions-bas"><button class="btn principal large" data-a="enregistrer-materiel">Enregistrer</button>
      ${id !== 'nouveau' ? `<button class="btn danger" data-a="suppr-materiel" data-id="${esc(id)}">Supprimer</button>` : ''}</div>`;
}

/* ---------------- Que puis-je faire ? ---------------- */
function ongIdees(filtreLaine) {
  if (!E.patrons.length) return `<div class="carte vide-msg">Ajoute d’abord des patrons.</div>`;
  if (!E.laines.length) return `<div class="carte vide-msg">Ajoute ta laine dans « Ma laine » pour voir ce que tu peux tricoter.</div>`;
  const lignes = E.patrons.map(p => {
    const parTaille = (p.tailles || []).map((t, i) => ({ t, i, a: LAINE.analyser(p, i, E.laines, E.materiel, E.projets) }));
    const score = parTaille.some(x => x.a.faisable) ? 0 : parTaille.some(x => x.a.lainesPossibles) ? 1 : 2;
    return { p, parTaille, score };
  }).sort((a, b) => a.score - b.score || (a.p.titre || '').localeCompare(b.p.titre || '', 'fr'));
  const legende = `<p class="doux">Pour chaque taille : <span class="puce mini ok-t">✓ faisable</span> <span class="puce mini verif-t">≈ à vérifier</span> <span class="puce mini">✗ il manque</span>. Une seule laine par fil du patron, même épaisseur (ou proche = à vérifier avec un échantillon).</p>`;
  return legende + lignes.map(({ p, parTaille, score }) => {
    const a0 = (parTaille.find(x => x.a.faisable) || parTaille.find(x => x.a.lainesPossibles) || parTaille[0] || {}).a;
    const manque = a0 && !a0.faisable ? [
      ...a0.fils.filter(f => f.etat === 'manque').map(f => (f.fil.epaisseur ? 'laine ' + f.fil.epaisseur : 'laine (épaisseur non indiquée)')),
      ...a0.aiguilles.filter(x => x.manque).map(x => 'aig. ' + MODELE.fmtNombre(x.taille))
    ] : [];
    return `<div class="carte idee ${score === 0 ? 'faisable' : ''}"><div class="idee-tete">${vignette(p.photoModele)}<div><b>${esc(p.titre)}</b>
      <div class="doux petit">${esc(((p.materiel && p.materiel.fils) || []).map(f => [f.epaisseur, f.qualite].filter(Boolean).join(' ')).join(' + ') || 'fil non renseigné')}</div></div></div>
      <div>${parTaille.map(x => `<span class="puce mini ${x.a.faisable ? 'ok-t' : x.a.lainesPossibles ? 'verif-t' : ''}">${x.a.faisable ? '✓' : x.a.lainesPossibles ? '≈' : '✗'} ${esc(x.t)}</span>`).join('')}</div>
      ${manque.length ? `<p class="doux petit">Il manque : ${esc([...new Set(manque)].join(', '))}</p>` : ''}
      <div class="ligne-boutons"><button class="btn petit" data-a="aller" data-h="courses/${p.id}">🛒 Liste de courses</button><button class="btn petit" data-a="aller" data-h="patron/${p.id}">Voir le patron</button></div></div>`;
  }).join('');
}

/* ---------------- Liste de courses ---------------- */
function vCourses(pid) {
  const p = patron(pid);
  if (!p) return `<div class="carte vide-msg">Patron introuvable.</div>`;
  if (E.coursesIdx == null || E.coursesPid !== pid) { E.coursesPid = pid; E.coursesIdx = 0; }
  const idx = E.coursesIdx;
  const lc = LAINE.listeCourses(p, idx, E.laines, E.materiel, E.projets);
  const a = lc.analyse;
  const etatFil = { ok: '✓ dans ton stock', 'a-verifier': '≈ à vérifier', manque: '✗ à acheter' };
  return `<header class="entete"><button class="retour" data-a="aller" data-h="patron/${p.id}">‹ ${esc(p.titre)}</button><h1>Liste de courses</h1></header>
    <div class="carte"><h3>Taille</h3><div class="choix-gros">${p.tailles.map((t, k) => `<button class="puce ${k === idx ? 'on' : ''}" data-a="courses-taille" data-i="${k}">${esc(t)}</button>`).join('')}</div></div>
    <div class="carte"><h3>Laine</h3>${a.fils.map(f => `<div class="fil"><b>${esc([f.fil.qualite, f.fil.coloris].filter(Boolean).join(', ') || 'Fil')}</b> ${f.fil.epaisseur ? `<span class="badge">${esc(f.fil.epaisseur)}</span>` : ''}
        <span class="badge ${f.etat === 'ok' ? 'termine' : f.etat === 'a-verifier' ? 'encours' : ''}">${etatFil[f.etat]}</span><br>
        <span class="doux">Besoin : ${f.besoin.pelotes != null ? MODELE.fmtNombre(f.besoin.pelotes) + ' pelote(s)' : '?'}${f.besoin.metres != null ? ' = ' + fmtM(f.besoin.metres) : ' (métrage par pelote non indiqué dans le patron)'}</span>
        ${f.choix ? `<div class="petit">Meilleure option du stock : ${pastille(f.choix.laine)} ${esc(nomLaine(f.choix.laine))} – ${fmtM(f.choix.dispo.metrageLibre)} libres${f.choix.compat === 'proche' ? ' · épaisseur proche' : ''}${f.choix.compat === 'inconnu' ? ' · épaisseur à vérifier' : ''}</div>` : '<div class="petit doux">Rien de compatible dans ton stock.</div>'}
      </div>`).join('') || '<p class="doux">Le patron n’indique pas de fil.</p>'}</div>
    <div class="carte"><h3>Aiguilles</h3>${a.aiguilles.map(x => `<div>${x.manque ? '✗' : '✓'} ${MODELE.fmtNombre(x.taille)} mm <span class="doux">· ${esc(x.texte)}</span></div>`).join('') || '<p class="doux">Aucune taille d’aiguille lue dans le patron.</p>'}</div>
    <div class="carte bloc-ok"><h3>🛒 À acheter</h3><p class="pre">${esc(LAINE.listeCoursesTexte(p, idx, lc))}</p>
      <div class="ligne-boutons"><button class="btn" data-a="courses-copier">📋 Copier la liste</button><button class="btn" data-a="courses-partager">📤 Partager</button></div></div>`;
}

/* ---------------- Démarrage : choix de la laine du stock ---------------- */
function blocLaineDemarrage(p, d) {
  if (!E.laines.length) return `<p class="doux">Ton stock de laine est vide : tu peux décrire la laine ci-dessous, ou l’ajouter d’abord dans l’onglet Laine.</p>`;
  if (d.i == null) return `<p class="doux">Choisis d’abord ta taille pour voir les laines adaptées.</p>`;
  d.reserv = d.reserv || {};
  const fils = (p.materiel && p.materiel.fils) || [];
  const suggestions = new Map();
  fils.forEach(f => {
    const r = LAINE.meilleureLaine(f, d.i, E.laines, E.projets);
    r.candidats.forEach(c => {
      if (!suggestions.has(c.laine.id)) {
        const m = MODELE.nombre(c.laine.metrage);
        const besoinPel = r.besoin.metres != null && m ? Math.ceil(r.besoin.metres / m) : null;
        suggestions.set(c.laine.id, { c, besoinPel, compat: c.compat });
      }
    });
  });
  const autres = E.laines.filter(l => !suggestions.has(l.id));
  const ligne = (l, info) => {
    const dsp = LAINE.dispo(l, E.projets);
    const v = d.reserv[l.id];
    return `<div class="ligne-reserv ${v ? 'on' : ''}">${pastille(l)}<span><b>${esc(nomLaine(l))}</b><br><small class="doux">${esc(l.epaisseur || '')} · ${fmtPel(dsp.libres)} pel. libres (${fmtM(dsp.metrageLibre)})${info && info.besoinPel ? ` · il en faut ≈ ${info.besoinPel}` : ''}${info && info.compat === 'proche' ? ' · épaisseur proche' : ''}</small></span>
      <input type="number" inputmode="decimal" min="0" step="0.5" placeholder="0" data-reserv="${l.id}" value="${v || ''}" aria-label="Pelotes à réserver"></div>`;
  };
  return `<p class="doux">Indique le nombre de pelotes à <b>réserver</b> pour ce projet. Elles restent dans ton stock, mais ne sont plus comptées comme disponibles. À la fin du projet, tu diras combien tu en as vraiment utilisé.</p>
    ${[...suggestions.values()].map(s => ligne(s.c.laine, s)).join('')}
    ${autres.length ? `<details><summary class="doux">Autres laines du stock (${autres.length})</summary>${autres.map(l => ligne(l)).join('')}</details>` : ''}`;
}

/* ---------------- Projet : laine réservée / fin de projet ---------------- */
function feuilleLaineProjet(pr) {
  pr.laines = pr.laines || [];
  const lignes = pr.laines.map((r, k) => {
    const l = laine(r.laineId);
    return `<div class="ligne-reserv on">${pastille(l)}<span><b>${esc(nomLaine(l))}</b></span>
      <input type="number" inputmode="decimal" min="0" step="0.5" value="${esc(r.pelotes)}" data-reserv-projet="${k}" aria-label="Pelotes réservées"></div>`;
  }).join('');
  const dispo = E.laines.filter(l => !pr.laines.some(r => r.laineId === l.id));
  feuille('Laine du projet', `${lignes || '<p class="doux">Aucune laine réservée.</p>'}
    ${dispo.length ? `<label class="champ"><span>Ajouter une laine du stock</span><select data-ajout-reserv="1"><option value="">—</option>${dispo.map(l => `<option value="${l.id}">${esc(nomLaine(l))} (${fmtPel(LAINE.dispo(l, E.projets).libres)} libres)</option>`).join('')}</select></label>` : ''}
    ${pr.laine ? `<p class="doux">Note : ${esc(pr.laine)}</p>` : ''}
    <button class="btn principal large" data-a="enregistrer-reserv">Enregistrer</button>`);
}

function feuilleTerminer(pr) {
  const res = (pr.laines || []).filter(r => laine(r.laineId));
  feuille('🏁 Projet terminé', `<p>Bravo ! ${res.length ? 'Combien de pelotes as-tu vraiment utilisées ? Elles seront retirées de ton stock ; le reste redevient disponible.' : ''}</p>
    ${res.map(r => { const l = laine(r.laineId); return `<div class="ligne-reserv on">${pastille(l)}<span><b>${esc(nomLaine(l))}</b><br><small class="doux">réservées : ${fmtPel(r.pelotes)} · en stock : ${fmtPel(l.pelotes)}</small></span>
      <input type="number" inputmode="decimal" min="0" step="0.25" value="${esc(r.pelotes)}" data-utilise="${esc(r.laineId)}" aria-label="Pelotes utilisées"></div>`; }).join('')}
    <label class="champ"><span>Date de fin</span><input type="date" id="date-fin" value="${auj()}"></label>
    <button class="btn principal large" data-a="confirmer-terminer">Terminer le projet</button>`);
}

/* ---------------- Actions ---------------- */
const ACTIONS_STOCK = {
  'filtre-ep': el => { E.filtresLaine.ep = el.dataset.v; rendreSansBouger(); },
  'laine-pm': async el => {
    const l = laine(el.dataset.id);
    const v = Math.max(0, (MODELE.nombre(l.pelotes) || 0) + Number(el.dataset.d));
    if (v < LAINE.reservees(l.id, E.projets) && !confirm('Des pelotes de cette laine sont réservées pour un projet. Descendre quand même sous ce nombre ?')) return;
    l.pelotes = v; await sauverLaine(l); rendreSansBouger();
  },
  'photo-brouillon': async () => {
    const fs = await choisirFichiers(); if (!fs.length) return;
    const [id] = await enregistrerPhotos(fs, 1200); if (!id) return;
    E.photosAjoutees = (E.photosAjoutees || []).concat(id);
    E.ancienPhotos = (E.ancienPhotos || []).concat(E.brouillon.photo ? [E.brouillon.photo] : []);
    E.brouillon.photo = id; rendreSansBouger();
  },
  'photo-brouillon-suppr': () => { E.ancienPhotos = (E.ancienPhotos || []).concat([E.brouillon.photo]); E.brouillon.photo = null; rendreSansBouger(); },
  'annuler-fiche': async () => {
    const cle = E.brouillonId || '';
    await supprimerPhotos(E.photosAjoutees || []);
    if (E.videosAjoutees && E.videosAjoutees.length) for (const v of E.videosAjoutees) await DB.suppr('videos', v);
    E.brouillon = null; E.brouillonId = null; E.photosAjoutees = []; E.ancienPhotos = []; E.videosAjoutees = []; E.videosRetirees = [];
    if (cle.startsWith('laine:')) aller(cle === 'laine:nouveau' || !laine(cle.slice(6)) ? 'laine' : 'laine-voir/' + cle.slice(6));
    else if (cle.startsWith('mat:')) aller('laine/materiel');
    else if (cle.startsWith('tuto:')) aller(cle === 'tuto:nouveau' || !tuto(cle.slice(5)) ? 'tutos' : 'tuto/' + cle.slice(5));
    else aller('accueil');
  },
  'enregistrer-laine': async () => {
    const b = E.brouillon;
    if (!String(b.marque || '').trim() && !String(b.nom || '').trim() && !String(b.couleurNom || '').trim()) return toast('Indique au moins une marque, un nom ou une couleur');
    if (b.metrage != null && typeof b.metrage !== 'number') return toast('Le métrage doit être un nombre');
    if (b.pelotes != null && typeof b.pelotes !== 'number') return toast('Le nombre de pelotes doit être un nombre');
    const nouveau = !laine(b.id);
    if (nouveau) b.ajouteLe = maintenant();
    await sauverLaine(clone(b));
    await supprimerPhotos((E.ancienPhotos || []).filter(x => x && x !== b.photo));
    E.brouillon = null; E.brouillonId = null; E.photosAjoutees = []; E.ancienPhotos = [];
    toast('Laine enregistrée'); aller('laine-voir/' + b.id);
  },
  'suppr-laine': async el => {
    const l = laine(el.dataset.id);
    const res = LAINE.reservees(l.id, E.projets);
    if (!confirm(`Supprimer « ${nomLaine(l)} » de ton stock ?${res ? '\n\nElle est réservée pour un projet en cours : la réservation sera retirée.' : ''}`)) return;
    for (const p of E.projets) if ((p.laines || []).some(r => r.laineId === l.id) && p.statut !== 'terminé') { p.laines = p.laines.filter(r => r.laineId !== l.id); await sauverProjet(p); }
    await supprimerPhotos([l.photo]);
    await DB.suppr('laines', l.id); E.laines = E.laines.filter(x => x.id !== l.id);
    toast('Laine supprimée'); aller('laine');
  },
  'enregistrer-materiel': async () => {
    const b = E.brouillon;
    if (b.type !== 'Accessoire' && b.type !== 'Câble' && (b.taille == null || typeof b.taille !== 'number')) return toast('Indique la taille en mm (ex. 3,5)');
    if (b.type === 'Accessoire' && !String(b.nom || '').trim()) return toast('Indique le nom de l’accessoire');
    await sauverMateriel(clone(b));
    E.brouillon = null; E.brouillonId = null;
    toast('Matériel enregistré'); aller('laine/materiel');
  },
  'suppr-materiel': async el => {
    if (!confirm('Supprimer ce matériel ?')) return;
    await DB.suppr('materiel', el.dataset.id); E.materiel = E.materiel.filter(x => x.id !== el.dataset.id);
    E.brouillon = null; E.brouillonId = null; aller('laine/materiel');
  },
  'courses-taille': el => { E.coursesIdx = Number(el.dataset.i); rendreSansBouger(); },
  'courses-copier': async () => {
    const p = patron(E.coursesPid);
    const t = LAINE.listeCoursesTexte(p, E.coursesIdx, LAINE.listeCourses(p, E.coursesIdx, E.laines, E.materiel, E.projets));
    try { await navigator.clipboard.writeText(t); toast('Liste copiée'); } catch (e) { toast('Copie impossible : utilise « Partager »'); }
  },
  'courses-partager': async () => {
    const p = patron(E.coursesPid);
    const t = LAINE.listeCoursesTexte(p, E.coursesIdx, LAINE.listeCourses(p, E.coursesIdx, E.laines, E.materiel, E.projets));
    if (navigator.share) { try { await navigator.share({ title: 'Liste de courses', text: t }); } catch (e) { /* annulé */ } }
    else { try { await navigator.clipboard.writeText(t); toast('Liste copiée'); } catch (e) { /* rien */ } }
  },
  'laine-projet': () => { fermerFeuille(); feuilleLaineProjet(contexteTricot().pr); },
  'enregistrer-reserv': async () => {
    const c = contexteTricot();
    const pr = c.pr;
    $$('#feuille [data-reserv-projet]').forEach(inp => {
      const k = Number(inp.dataset.reservProjet); const v = MODELE.nombre(inp.value);
      if (pr.laines[k]) pr.laines[k].pelotes = v || 0;
    });
    const aj = $('#feuille [data-ajout-reserv]');
    if (aj && aj.value) pr.laines.push({ laineId: aj.value, pelotes: 1 });
    pr.laines = pr.laines.filter(r => r.pelotes > 0 || (aj && r.laineId === aj.value));
    await sauverProjet(pr);
    if (aj && aj.value) { feuilleLaineProjet(pr); toast('Laine ajoutée : indique le nombre de pelotes'); }
    else { fermerFeuille(); toast('Laine du projet enregistrée'); }
  },
  'confirmer-terminer': async () => {
    const c = contexteTricot();
    const pr = c.pr;
    const utilisations = [];
    for (const inp of $$('#feuille [data-utilise]')) {
      const l = laine(inp.dataset.utilise); if (!l) continue;
      const u = MODELE.nombre(inp.value) || 0;
      utilisations.push({ laineId: l.id, utilisees: u, marque: l.marque, nom: l.nom, couleurNom: l.couleurNom, bain: l.bain, metrage: l.metrage, prixPelote: l.prixPelote, lieuAchat: l.lieuAchat });
      l.pelotes = LAINE.appliquerConsommation(l, u);
      await sauverLaine(l);
    }
    const df = $('#date-fin');
    pr.lainesUtilisees = utilisations;
    pr.statut = 'terminé'; pr.dateFin = (df && df.value) || auj();
    await sauverProjet(pr);
    fermerFeuille(); toast('🎉 Bravo ! Stock mis à jour'); aller('accueil');
  }
};
