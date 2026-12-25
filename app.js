'use strict';
/* =========================================================
   Tricot – app.js
   Écrans et interactions. Chaque écran est une fonction vXxx()
   qui renvoie du HTML ; les boutons ont un attribut data-a="action".
   ========================================================= */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = MODELE.escHtml;
const uid = (p = 'id') => p + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const clone = o => JSON.parse(JSON.stringify(o));
const auj = () => new Date().toISOString().slice(0, 10);
const maintenant = () => new Date().toISOString();
const fmtDate = d => d ? new Date(d).toLocaleDateString('fr-FR') : '';

const NIVEAUX = ['Débutant', 'Facile', 'Intermédiaire', 'Confirmé'];
const TYPES_OUVRAGE = ['Pull', 'Gilet', 'Débardeur', 'Bonnet', 'Écharpe', 'Snood', 'Châle', 'Chaussettes', 'Moufles', 'Plaid', 'Layette', 'Accessoire', 'Autre'];
const EPAISSEURS = ['Lace', 'Fingering', 'Sport', 'DK', 'Worsted', 'Aran', 'Bulky', 'Super Bulky'];

const E = {
  patrons: [], projets: [], reglages: {},
  filtres: { q: '', type: '', niveau: '', statut: '', fil: '', fav: false, tri: 'recent' },
  lectureIdx: null, toutesTailles: false,
  brouillon: null, brouillonId: null, brouillonRapport: null,
  jsonTexte: null, jsonRapport: null,
  importTexte: '', importRes: null,
  dem: null, sauvegarde: null, wakeLock: null, wakeOk: null,
  /* V2 */
  laines: [], materiel: [], tutos: [],
  filtresLaine: { q: '', ep: '' }, filtresTuto: { q: '', cat: '' },
  coursesPid: null, coursesIdx: null, photosAjoutees: [], ancienPhotos: [], videosAjoutees: [], videosRetirees: []
};
const photoCache = new Map();

/* ---------------- Démarrage ---------------- */
async function demarrer() {
  try { await DB.init(); }
  catch (e) { $('#app').innerHTML = `<div class="carte bloc-erreur"><b>Impossible d’ouvrir les données.</b><br>${esc(e.message)}</div>`; return; }
  await V3.chargerBibliotheque();
    await STOCK32.initialiser();
    await STOCK33.initialiser();
  await chargerDonnees();
  appliquerReglages();
  window.addEventListener('hashchange', () => { window.scrollTo(0, 0); rendre(); });
  document.addEventListener('click', surClic);
  document.addEventListener('input', surSaisie);
  document.addEventListener('change', surChangement);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && route()[0] === 'tricot') garderEcranAllume();
  });
  enregistrerSW();
  rendre();
}

async function chargerDonnees() {
  E.patrons = await DB.tout('patrons');
  E.projets = await DB.tout('projets');
  E.laines = await DB.tout('laines');
  E.materiel = await DB.tout('materiel');
  E.tutos = await DB.tout('tutos');
  E.reglages = {};
  (await DB.tout('reglages')).forEach(r => { E.reglages[r.id] = r.valeur; });
}
const R = (k, def) => (E.reglages[k] !== undefined ? E.reglages[k] : def);
async function regler(k, v) { E.reglages[k] = v; await DB.regler(k, v); }

function appliquerReglages() {
  document.documentElement.dataset.theme = R('theme', 'auto');
  document.body.classList.toggle('main-gauche', R('main', 'droite') === 'gauche');
  const tailles = { normal: '1.2rem', grand: '1.45rem', tresgrand: '1.75rem' };
  document.documentElement.style.setProperty('--texte-tricot', tailles[R('texteTricot', 'grand')] || tailles.grand);
}

const patron = id => E.patrons.find(p => p.id === id);
const projet = id => E.projets.find(p => p.id === id);
const patronDe = pr => pr && patron(pr.patronId);

/* ---------------- Navigation ---------------- */
function route() { return (location.hash.replace(/^#\/?/, '') || 'accueil').split('/').map(decodeURIComponent); }
function aller(h) { if (location.hash === '#/' + h) rendre(); else location.hash = '#/' + h; }

async function rendre() {
  const [ecran, a, b] = route();
  const plein = ecran === 'tricot';
  document.body.classList.toggle('plein-ecran', plein);
  if (!plein) libererEcran();
  let h;
  try {
    switch (ecran) {
      case 'accueil': h = vAccueil(); break;
      case 'patrons': h = vPatrons(); break;
      case 'patron': h = vPatron(a, b || 'resume'); break;
      case 'editer': h = vEditer(a); break;
      case 'json': h = vEditerJSON(a); break;
      case 'import': h = vImport(); break;
      case 'demarrer': h = vDemarrer(a); break;
      case 'tricot': h = vTricot(a); break;
      case 'laine': h = vStock(a, b); break;
      case 'laine-voir': h = vLaineVoir(a); break;
      case 'laine-fiche': h = vLaineFiche(a); break;
      case 'materiel-fiche': h = vMaterielFiche(a); break;
      case 'courses': h = vCourses(a); break;
      case 'tutos': h = vTutos(); break;
      case 'tuto': h = vTuto(a); break;
      case 'tuto-edit': h = vTutoEdit(a); break;
      case 'journal': h = vJournalV3(); break;
      case 'journal-fiche': h = vJournalFiche(a); break;
      case 'outils': h = vOutilsV3(); break;
      case 'reglages': h = await vReglages(); break;
      default: h = vAccueil();
    }
  } catch (err) {
    console.error(err);
    h = `<div class="carte bloc-erreur"><b>Oups, un problème d’affichage.</b><br>${esc(err.message)}<br><button class="btn" data-a="aller" data-h="accueil">Retour à l’accueil</button></div>`;
  }
  $('#app').innerHTML = h;
  majOnglets(ecran);
  hydraterPhotos();
  if (ecran === 'tuto') hydraterVideos();
  if (ecran === 'patrons') majListePatrons();
  if (plein) { garderEcranAllume(); activerBalayage(); }
}

async function rendreSansBouger() {
  const zone = $('#t-contenu');
  const y = window.scrollY, yz = zone ? zone.scrollTop : 0;
  await rendre();
  window.scrollTo(0, y);
  const z2 = $('#t-contenu'); if (z2) z2.scrollTop = yz;
}

function majOnglets(ecran) {
  const groupe = { 'journal-fiche': 'journal', patron: 'patrons', editer: 'patrons', json: 'patrons', import: 'patrons', demarrer: 'patrons', courses: 'patrons',
    'laine-voir': 'laine', 'laine-fiche': 'laine', 'materiel-fiche': 'laine', tuto: 'tutos', 'tuto-edit': 'tutos' }[ecran] || ecran;
  $$('#onglets a').forEach(a => a.classList.toggle('on', a.dataset.o === groupe));
}

/* ---------------- Petits composants ---------------- */
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('vu');
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('vu'), 2600);
}

function feuille(titre, html) {
  fermerFeuille();
  const d = document.createElement('div');
  d.className = 'feuille-fond'; d.id = 'feuille';
  d.innerHTML = `<div class="feuille" role="dialog"><div class="feuille-tete"><h2>${esc(titre)}</h2><button class="btn-icone" data-a="fermer-feuille" aria-label="Fermer">✕</button></div><div class="feuille-corps">${html}</div></div>`;
  d.addEventListener('click', e => { if (e.target === d) fermerFeuille(); });
  document.body.appendChild(d);
  hydraterPhotos(d);
}
function fermerFeuille() { const f = $('#feuille'); if (f) f.remove(); }

function vignette(photoId, cls = 'vignette') {
  return photoId ? `<img class="${cls}" data-photo="${esc(photoId)}" alt="">` : `<div class="${cls} vide">🧶</div>`;
}

async function hydraterPhotos(racine = document) {
  for (const img of $$('img[data-photo]', racine)) {
    const id = img.dataset.photo;
    if (!photoCache.has(id)) {
      const ph = await DB.get('photos', id);
      photoCache.set(id, ph ? ph.data : '');
    }
    const src = photoCache.get(id);
    if (src) img.src = src; else img.classList.add('manquante');
  }
}

function voirPhoto(id, titre = 'Photo') {
  feuille(titre, `<div class="zoom-barre"><button class="btn petit" data-a="zoom" data-z="1">100 %</button><button class="btn petit" data-a="zoom" data-z="2">200 %</button><button class="btn petit" data-a="zoom" data-z="3">300 %</button></div><div class="visionneuse"><img data-photo="${esc(id)}" alt="" style="width:100%"></div>`);
  $('#feuille .feuille').classList.add('grande');
}

function choisirFichiers({ accept = 'image/*', multiple = false, capture = false } = {}) {
  return new Promise(res => {
    const inp = document.createElement('input');
    inp.type = 'file';
    if (accept) inp.accept = accept;
    inp.multiple = multiple;
    if (capture) inp.setAttribute('capture', 'environment');
    inp.style.display = 'none';
    document.body.appendChild(inp);
    inp.addEventListener('change', () => { res(Array.from(inp.files || [])); inp.remove(); });
    inp.click();
  });
}

async function compresserImage(fichier, max) {
  const url = URL.createObjectURL(fichier);
  try {
    const img = await new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ko(new Error('Image illisible')); i.src = url; });
    const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return { data: c.toDataURL('image/jpeg', 0.82), w: c.width, h: c.height };
  } finally { URL.revokeObjectURL(url); }
}

async function enregistrerPhotos(fichiers, max) {
  const ids = [];
  for (const f of fichiers) {
    try {
      const r = await compresserImage(f, max);
      const id = uid('ph');
      await DB.mettre('photos', Object.assign({ id, date: maintenant() }, r));
      photoCache.set(id, r.data);
      ids.push(id);
    } catch (e) { toast('Une photo n’a pas pu être lue.'); }
  }
  return ids;
}
async function enregistrerImageBrute(r) {
  const id = uid('ph');
  await DB.mettre('photos', Object.assign({ id, date: maintenant() }, r));
  photoCache.set(id, r.data);
  return id;
}
async function supprimerPhotos(ids) { for (const id of ids || []) { if (id) { await DB.suppr('photos', id); photoCache.delete(id); } } }

async function sauverPatron(p) {
  p.majLe = maintenant();
  await DB.mettre('patrons', p);
  const i = E.patrons.findIndex(x => x.id === p.id);
  if (i >= 0) E.patrons[i] = p; else E.patrons.push(p);
}
async function sauverProjet(pr) { pr.majLe = maintenant(); await DB.mettre('projets', pr); if (!projet(pr.id)) E.projets.push(pr); }

function badgeStatut(s) {
  const cls = { 'pas commencé': '', 'en cours': 'encours', 'terminé': 'termine' }[s.statut] || '';
  return `<span class="badge ${cls}">${esc(s.statut)}${s.nb > 1 ? ' ×' + s.nb : ''}</span>`;
}

/* ---------------- Accueil ---------------- */
function bandeauSauvegarde() {
  if (!E.patrons.length && !E.projets.length) return '';
  const der = R('derniereSauvegarde', null);
  const jours = der ? Math.floor((Date.now() - new Date(der).getTime()) / 86400000) : null;
  if (der && jours < 7) return '';
  return `<div class="bandeau rappel"><span>💾 ${der ? `Dernière sauvegarde il y a ${jours} jours.` : 'Tu n’as encore fait aucune sauvegarde.'} Pense à sauvegarder dans Fichiers.</span><button class="btn petit" data-a="aller" data-h="reglages">Sauvegarder</button></div>`;
}

function carteProjet(pr) {
  const p = patronDe(pr);
  const barres = (p ? MODELE.piecesEffectives(p) : []).map(pc => {
    const { faites, total } = MODELE.avancement(pr, pc);
    const pct = total ? Math.round(100 * faites / total) : 0;
    return `<div class="barre-ligne"><span>${esc(pc.nom)}</span><div class="barre"><i style="width:${pct}%"></i></div><small>${faites}/${total}</small></div>`;
  }).join('');
  return `<div class="carte projet">
    <div class="projet-tete">${vignette(p && p.photoModele)}<div><h3>${esc(pr.nom)}</h3>
    <p class="doux">Taille ${esc(pr.taille)} · depuis le ${fmtDate(pr.dateDebut)}${pr.statut === 'en pause' ? ' · <span class="badge">en pause</span>' : ''}</p></div></div>
    ${p ? barres : '<p class="doux">Patron supprimé.</p>'}
    ${p ? `<button class="btn principal large" data-a="aller" data-h="tricot/${pr.id}">Reprendre</button>` : ''}
  </div>`;
}

function vAccueil() {
  const enCours = E.projets.filter(p => p.statut !== 'terminé').sort((a, b) => (b.majLe || '').localeCompare(a.majLe || ''));
  let h = `<header class="entete"><h1>Mes tricots</h1></header>${bandeauSauvegarde()}`;
  h += `<h2 class="titre-section">Projets en cours</h2>`;
  h += enCours.length ? `<div class="grille-projets">${enCours.map(carteProjet).join('')}</div>`
    : `<div class="carte vide-msg">Aucun projet en cours.<br>Ouvre un patron et touche « Commencer ce projet ».</div>`;
  h += `<h2 class="titre-section">Raccourcis</h2><div class="raccourcis">
    <button class="carte raccourci" data-a="aller" data-h="patrons"><span>📚</span>Mes patrons <small>${E.patrons.length}</small></button>
    <button class="carte raccourci" data-a="aller" data-h="editer/nouveau"><span>✍️</span>Saisir un patron</button>
    <button class="carte raccourci" data-a="aller" data-h="import"><span>📥</span>Importer un JSON</button>
    <button class="carte raccourci" data-a="aller" data-h="laine"><span>🧶</span>Ma laine <small>${fmtM(LAINE.metrageStock(E.laines, E.projets).libre)} disponibles</small></button>
    <button class="carte raccourci" data-a="aller" data-h="laine/idees"><span>💡</span>Que puis-je faire ?</button>
    <button class="carte raccourci" data-a="aller" data-h="tutos"><span>🎬</span>Tutos <small>${E.tutos.length}</small></button>
    <button class="carte raccourci" data-a="aller" data-h="outils"><span>🧮</span>Mes outils</button>
  </div>`;
  if (!E.patrons.length) h += `<div class="carte accueil-demo"><h3>Bienvenue 🧶</h3><p>Pour découvrir l’app, charge le patron de démonstration (un pull raglan fictif avec 5 tailles, un panneau ajouré, un « en même temps » et une manche en sens inverse).</p><button class="btn principal" data-a="charger-demo">Charger le patron démo</button></div>`;
  return h;
}

function vBientot(titre, version, texte) {
  return `<header class="entete"><h1>${esc(titre)}</h1></header><div class="carte vide-msg"><div class="gros-emoji">🧶</div><b>Arrive dans la ${version}</b><p>${esc(texte)}</p></div>`;
}

/* ---------------- Liste des patrons ---------------- */
function selectFiltre(cle, tous, options) {
  const v = E.filtres[cle];
  return `<select data-filtre="${cle}"><option value="">${esc(tous)}</option>${options.map(o => `<option ${o === v ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>`;
}

function vPatrons() {
  const f = E.filtres;
  const types = [...new Set(E.patrons.map(p => p.type).filter(Boolean))].sort();
  const fils = [...new Set(E.patrons.flatMap(p => ((p.materiel && p.materiel.fils) || []).flatMap(x => [x.qualite, x.epaisseur])).filter(Boolean))].sort();
  return `<header class="entete"><h1>Patrons</h1><div class="entete-actions">
      <button class="btn" data-a="aller" data-h="import">Importer</button>
      <button class="btn principal" data-a="aller" data-h="editer/nouveau">+ Nouveau</button></div></header>
    ${cartesCategories()}
    <div class="filtres">
      <input type="search" class="recherche" placeholder="Rechercher : titre, marque, tag, fil…" data-filtre="q" value="${esc(f.q)}">
      <div class="filtres-ligne">
        ${selectFiltre('type', 'Tous les types', types)}
        ${selectFiltre('niveau', 'Tous niveaux', NIVEAUX)}
        ${selectFiltre('statut', 'Tous statuts', ['pas commencé', 'en cours', 'terminé'])}
        ${selectFiltre('fil', 'Tous les fils', fils)}
        <button class="puce ${f.fav ? 'on' : ''}" data-a="filtre-fav">★ Favoris</button>
        <select data-filtre="tri">
          <option value="recent" ${f.tri === 'recent' ? 'selected' : ''}>Plus récents</option>
          <option value="titre" ${f.tri === 'titre' ? 'selected' : ''}>Titre A→Z</option>
          <option value="niveau" ${f.tri === 'niveau' ? 'selected' : ''}>Niveau</option>
        </select>
      </div>
    </div>
    <div id="liste-patrons" class="grille"></div>`;
}

function majListePatrons() {
  const zone = $('#liste-patrons'); if (!zone) return;
  const f = E.filtres, q = f.q.trim().toLowerCase();
  let l = E.patrons.map(p => ({ p, st: MODELE.statutPatron(p.id, E.projets) })).filter(({ p, st }) => {
    if (f.type && p.type !== f.type) return false;
    if (f.niveau && p.niveau !== f.niveau) return false;
    if (f.statut && st.statut !== f.statut) return false;
    if (f.fav && !p.favori) return false;
    const fils = ((p.materiel && p.materiel.fils) || []).flatMap(x => [x.qualite, x.epaisseur, x.composition, x.coloris]);
    if (f.fil && !fils.includes(f.fil)) return false;
    if (q) {
      const t = [p.titre, p.marque, p.reference, p.type, ...(p.tags || []), ...fils].join(' ').toLowerCase();
      if (!t.includes(q)) return false;
    }
    return true;
  });
  if (f.tri === 'titre') l.sort((a, b) => (a.p.titre || '').localeCompare(b.p.titre || '', 'fr'));
  else if (f.tri === 'niveau') l.sort((a, b) => NIVEAUX.indexOf(a.p.niveau) - NIVEAUX.indexOf(b.p.niveau));
  else l.sort((a, b) => (b.p.ajouteLe || '').localeCompare(a.p.ajouteLe || ''));
  zone.innerHTML = l.length ? l.map(({ p, st }) => `
    <div class="carte patron-carte" data-a="aller" data-h="patron/${p.id}">
      ${vignette(p.photoModele, 'couverture')}
      <div class="pc-corps"><div class="pc-titre">${esc(p.titre)}</div>
      <div class="doux">${esc([p.marque, p.reference].filter(Boolean).join(' · '))}</div>
      <div class="pc-badges">${p.niveau ? `<span class="badge">${esc(p.niveau)}</span>` : ''}${p.type ? `<span class="badge">${esc(p.type)}</span>` : ''}${badgeStatut(st)}</div></div>
      ${p.favori ? '<span class="etoile">★</span>' : ''}
    </div>`).join('')
    : `<div class="carte vide-msg">${E.patrons.length ? 'Aucun patron ne correspond aux filtres.' : 'Aucun patron pour l’instant.<br><button class="btn principal" data-a="charger-demo">Charger le patron démo</button>'}</div>`;
  hydraterPhotos(zone);
}

/* ---------------- Fiche patron ---------------- */
function vPatron(id, onglet) {
  const p = patron(id);
  if (!p) return `<div class="carte vide-msg">Patron introuvable.<br><button class="btn" data-a="aller" data-h="patrons">Retour</button></div>`;
  const onglets = [['resume', 'Résumé'], ['materiel', 'Matériel'], ['points', 'Points'], ['pieces', 'Pièces'], ['photos', 'Photos']];
  const contenu = { resume: ongResume, materiel: ongMateriel, points: ongPoints, pieces: ongPieces, photos: ongPhotos }[onglet] || ongResume;
  return `<header class="entete"><button class="retour" data-a="aller" data-h="patrons">‹ Patrons</button>
      <h1>${esc(p.titre)}</h1>
      <button class="btn-icone etoile-btn ${p.favori ? 'on' : ''}" data-a="favori" data-id="${p.id}" aria-label="Favori">${p.favori ? '★' : '☆'}</button></header>
    <div class="segments">${onglets.map(([k, l]) => `<button class="${k === onglet ? 'on' : ''}" data-a="aller" data-h="patron/${p.id}/${k}">${l}</button>`).join('')}</div>
    ${contenu(p)}`;
}

function ongResume(p) {
  const st = MODELE.statutPatron(p.id, E.projets);
  const projs = E.projets.filter(x => x.patronId === p.id);
  const enCours = projs.find(x => x.statut !== 'terminé');
  const bouton = enCours
    ? `<button class="btn principal large" data-a="aller" data-h="tricot/${enCours.id}">Reprendre le projet</button>`
    : `<button class="btn principal large" data-a="aller" data-h="demarrer/${p.id}">${st.nb ? 'Refaire ce patron' : 'Commencer ce projet'}</button>`;
  const ligne = (l, v) => v ? `<div class="info"><span>${l}</span><b>${esc(v)}</b></div>` : '';
  return `<div class="resume-grille">
    <div>${p.photoModele ? `<img class="photo-modele" data-photo="${esc(p.photoModele)}" data-a="voir-photo" data-id="${esc(p.photoModele)}" alt="">` : `<button class="photo-modele vide" data-a="aller" data-h="patron/${p.id}/photos">📷<br>Ajouter la photo du modèle</button>`}</div>
    <div class="carte">
      ${ligne('Marque', p.marque)}${ligne('Référence', p.reference)}${ligne('Niveau', p.niveau)}${ligne('Type', p.type)}
      ${(p.tags || []).length ? `<div class="info"><span>Tags</span><b>${p.tags.map(t => `<span class="puce mini">${esc(t)}</span>`).join(' ')}</b></div>` : ''}
      <div class="info"><span>Tailles</span><b>${(p.tailles || []).map(t => `<span class="puce mini">${esc(t)}</span>`).join(' ')}</b></div>
      <div class="info"><span>Statut</span><b>${badgeStatut(st)}</b></div>
      <div class="bouton-zone">${bouton}${enCours ? `<button class="btn" data-a="aller" data-h="demarrer/${p.id}">Commencer un autre projet</button>` : ''}</div>
    </div></div>
    ${(p.aVerifier || []).length ? `<div class="carte bloc-alerte"><b>À vérifier</b><ul>${p.aVerifier.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>` : ''}
    ${p.notes ? `<div class="carte"><h3>Notes</h3><p class="pre">${esc(p.notes)}</p></div>` : ''}
    ${projs.length ? `<div class="carte"><h3>Projets avec ce patron</h3>${projs.map(x => `<div class="ligne-projet"><span>${esc(x.nom)} · taille ${esc(x.taille)} · ${esc(x.statut)}<br><small class="doux">${fmtDate(x.dateDebut)}${x.dateFin ? ' → ' + fmtDate(x.dateFin) : ''}</small></span><button class="btn petit" data-a="aller" data-h="tricot/${x.id}">Ouvrir</button></div>`).join('')}</div>` : ''}
    <div class="actions-bas">
      <button class="btn" data-a="aller" data-h="editer/${p.id}">✏️ Modifier</button>
      <button class="btn" data-a="aller" data-h="json/${p.id}">{ } Modifier en JSON</button>
      <button class="btn" data-a="aller" data-h="courses/${p.id}">🛒 Liste de courses</button>
      <button class="btn" data-a="exporter-patron" data-id="${p.id}">📤 Exporter le JSON</button>
      <button class="btn danger" data-a="suppr-patron" data-id="${p.id}">Supprimer</button>
    </div>`;
}

function selecteurTaille(p) {
  const i = E.lectureIdx;
  return `<div class="choix-taille"><span class="doux">Afficher :</span>
    <button class="puce ${i == null ? 'on' : ''}" data-a="lecture-taille" data-i="">Toutes les tailles</button>
    ${(p.tailles || []).map((t, k) => `<button class="puce ${i === k ? 'on' : ''}" data-a="lecture-taille" data-i="${k}">${esc(t)}</button>`).join('')}</div>`;
}

function ongMateriel(p) {
  const idx = E.lectureIdx, toutes = idx == null;
  const m = p.materiel || {};
  const fv = (v, u = '') => v == null ? '' : MODELE.fmtValeur(v, idx, toutes, true) + u;
  let h = selecteurTaille(p);
  h += `<div class="carte"><h3>Fil</h3>${(m.fils || []).map(f => {
    const pel = MODELE.valeurPour(f.pelotes, idx);
    const total = idx != null && MODELE.nombre(pel) && MODELE.nombre(f.metrageParPelote) ? ` · ${MODELE.nombre(pel) * MODELE.nombre(f.metrageParPelote)} m au total` : '';
    return `<div class="fil"><b>${esc(f.qualite || 'Fil')}</b>${f.coloris ? ' · coloris ' + esc(f.coloris) : ''}<br>
      <span class="doux">${esc([f.composition, f.epaisseur, f.metrageParPelote ? f.metrageParPelote + ' m' : '', f.poidsPelote ? f.poidsPelote + ' g' : ''].filter(Boolean).join(' · '))}</span>
      ${f.pelotes != null ? `<div>Pelotes : ${fv(f.pelotes)}${total}</div>` : ''}</div>`;
  }).join('') || '<p class="doux">Non renseigné.</p>'}</div>`;
  h += `<div class="deux-col"><div class="carte"><h3>Aiguilles</h3>${liste(m.aiguilles)}</div><div class="carte"><h3>Accessoires</h3>${liste(m.accessoires)}</div></div>`;
  h += `<div class="carte"><h3>Échantillons</h3>${(p.echantillons || []).map(e =>
    `<p>${e.mailles != null || e.rangs != null ? `<b>${e.cm || 10} cm = ${[e.mailles != null ? e.mailles + ' m.' : '', e.rangs != null ? e.rangs + ' rgs' : ''].filter(Boolean).join(' et ')}</b> · ` : ''}${esc(e.point || '')}${e.aiguilles ? ' · aig. ' + esc(e.aiguilles) : ''}${e.notes ? ' · ' + esc(e.notes) : ''}</p>`).join('') || '<p class="doux">Aucun.</p>'}</div>`;
  if ((p.mesures || []).length) {
    h += `<div class="carte defile"><h3>Mesures (schéma)</h3><table class="tableau"><tr><th></th>${p.tailles.map((t, k) => `<th class="${k === idx ? 'ma-col' : ''}">${esc(t)}</th>`).join('')}</tr>
      ${p.mesures.map(me => `<tr><td>${esc(me.nom)}${me.unite ? ' (' + esc(me.unite) + ')' : ''}</td>${p.tailles.map((t, k) => `<td class="${k === idx ? 'ma-col' : ''}">${esc(MODELE.fmtNombre(MODELE.valeurPour(me.valeurs, k)))}</td>`).join('')}</tr>`).join('')}</table></div>`;
  }
  return h;
}
function liste(l) { return (l || []).length ? `<ul>${l.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '<p class="doux">—</p>'; }

function ongPoints(p) {
  return (p.points || []).map(pt => { const ts = tutosPourPoint(pt); return `<div class="carte" id="point-${esc(pt.id)}"><h3>${esc(pt.nom)}</h3><p class="pre">${esc(pt.explication || '')}</p>${ts.length ? `<div class="liens">${ts.map(puceTuto).join('')}</div>` : ''}</div>`; }).join('')
    + ((p.diagrammes || []).length ? `<h2 class="titre-section">Diagrammes</h2>` + p.diagrammes.map(d => carteDiagramme(p, d)).join('') : '')
    || '<div class="carte vide-msg">Aucun point renseigné.</div>';
}

function carteDiagramme(p, d) {
  return `<div class="carte"><h3>${esc(d.nom || 'Diagramme')}</h3>
    ${d.mailles || d.rangs ? `<p class="doux">${[d.mailles ? d.mailles + ' mailles' : '', d.rangs ? d.rangs + ' rangs' : ''].filter(Boolean).join(' × ')}</p>` : ''}
    ${d.photo ? `<img class="photo-diag" data-photo="${esc(d.photo)}" data-a="voir-photo" data-id="${esc(d.photo)}" alt="">` : '<p class="doux">Pas encore de photo (onglet Photos).</p>'}
    ${d.legende ? `<p class="pre"><b>Légende</b>\n${esc(d.legende)}</p>` : ''}
    ${d.sensLecture ? `<p><b>Sens de lecture :</b> ${esc(d.sensLecture)}</p>` : ''}</div>`;
}

function ongPieces(p) {
  const idx = E.lectureIdx;
  const ctx = { p, idx, toutes: idx == null, lecture: true };
  return selecteurTaille(p) + MODELE.piecesEffectives(p).map(pc => `
    <section class="carte piece"><h2>${esc(pc.nom)}</h2>
    ${pc.estMiroir ? `<div class="bandeau miroir">↔︎ Pièce en sens inverse de « ${esc(pc.source)} ». ${esc(pc.noteMiroir || '')}</div>` : ''}
    ${(pc.etapes || []).map((et, j) => `<div class="etape-lecture"><h3>${j + 1}. ${esc(et.titre || 'Étape')}</h3>
      ${boutonsPages(p, et)}${et.motif && et.motif.rangs ? `<p class="doux">Motif répété tous les ${esc(et.motif.rangs)} rangs</p>` : ''}
      ${renduListe(et.instructions, ctx, j + '', 0).html}</div>`).join('') || '<p class="doux">Aucune étape.</p>'}
    </section>`).join('') || '<div class="carte vide-msg">Aucune pièce.</div>';
}

function boutonsPages(p, et) {
  return (et.pages || []).map(n => {
    const ph = (p.pagesOriginales || [])[n - 1];
    return ph ? `<button class="puce lien" data-a="voir-photo" data-id="${esc(ph)}" data-t="Page ${n}">📄 Page ${n}</button>` : `<span class="puce mini doux">📄 p. ${n} (photo à ajouter)</span>`;
  }).join(' ');
}

function ongPhotos(p) {
  return `<div class="carte"><h3>Photo du modèle</h3>
      ${p.photoModele ? `<img class="photo-modele petite" data-photo="${esc(p.photoModele)}" data-a="voir-photo" data-id="${esc(p.photoModele)}" alt="">` : '<p class="doux">Aucune.</p>'}
      <button class="btn" data-a="photo-modele" data-id="${p.id}">📷 ${p.photoModele ? 'Remplacer' : 'Ajouter'}</button></div>
    <div class="carte"><h3>Pages originales du patron</h3>
      <p class="doux">Dans l’ordre : page 1, page 2… Les étapes renvoient à ces numéros pour que tu puisses vérifier.</p>
      <div class="grille-pages">${(p.pagesOriginales || []).map((ph, k) => `<div class="page-vignette"><img data-photo="${esc(ph)}" data-a="voir-photo" data-id="${esc(ph)}" data-t="Page ${k + 1}" alt=""><div class="page-barre"><b>Page ${k + 1}</b>
        <button class="btn-icone petit" data-a="page-gauche" data-id="${p.id}" data-k="${k}" aria-label="Avancer">‹</button>
        <button class="btn-icone petit" data-a="page-droite" data-id="${p.id}" data-k="${k}" aria-label="Reculer">›</button>
        <button class="btn-icone petit" data-a="page-suppr" data-id="${p.id}" data-k="${k}" aria-label="Supprimer">✕</button></div></div>`).join('')}</div>
      <button class="btn" data-a="pages-ajout" data-id="${p.id}">📷 Ajouter des pages</button></div>
    <div class="carte"><h3>Diagrammes</h3>
      ${(p.diagrammes || []).map((d, k) => `<div class="ligne-diag">${d.photo ? `<img class="vignette" data-photo="${esc(d.photo)}" data-a="voir-photo" data-id="${esc(d.photo)}" alt="">` : '<div class="vignette vide">▦</div>'}
        <span>${esc(d.nom || 'Diagramme')}</span><button class="btn petit" data-a="photo-diag" data-id="${p.id}" data-k="${k}">📷 ${d.photo ? 'Remplacer' : 'Ajouter la photo'}</button></div>`).join('') || '<p class="doux">Aucun diagramme déclaré.</p>'}
      <button class="btn" data-a="diag-ajout" data-id="${p.id}">+ Ajouter un diagramme</button></div>`;
}

/* ---------------- Rendu des instructions ---------------- */
function txt(ins, ctx) {
  return MODELE.remplirTexte(ins.texte, Object.assign({}, ctx.p.valeurs, ins.valeurs || {}), ctx.idx, ctx.toutes, true);
}
function liens(ins, ctx) {
  const pts = (ins.points || []).map(id => {
    const pt = (ctx.p.points || []).find(x => x.id === id);
    return `<button class="puce lien" data-a="voir-point" data-pid="${ctx.p.id}" data-id="${esc(id)}">📖 ${esc(pt ? pt.nom : id)}</button>`;
  });
  if (ins.diagramme) {
    const d = (ctx.p.diagrammes || []).find(x => x.id === ins.diagramme);
    pts.push(`<button class="puce lien" data-a="voir-diag" data-pid="${ctx.p.id}" data-id="${esc(ins.diagramme)}">▦ ${esc(d ? d.nom : 'Diagramme')}</button>`);
  }
  return pts.length ? `<div class="liens">${pts.join('')}</div>` : '';
}

/* Rend une liste d'instructions. decal = rangs déjà « consommés » par les
   instructions précédentes de l'étape (pour les « puis… »). */
function renduListe(liste, ctx, chemin, decal) {
  let html = '';
  (liste || []).forEach((ins, i) => {
    const ch = chemin + '.' + i;
    const suivi = !ctx.lecture && !ctx.sansSuivi && ctx.idx != null;
    switch (ins.type) {
      case 'variantes': {
        const vs = ins.variantes || [];
        if (ctx.idx != null && !ctx.toutes) {
          const lab = ctx.p.tailles[ctx.idx];
          const k = vs.findIndex(v => (v.tailles || []).includes(lab));
          if (k >= 0) { const r = renduListe(vs[k].instructions, ctx, ch + '.' + k, decal); html += r.html; decal = r.decal; }
          else html += `<p class="doux">(Rien pour ta taille à cet endroit.)</p>`;
        } else {
          html += `<div class="bloc variantes"><div class="bloc-titre">Selon la taille</div>${vs.map((v, k) => {
            const mienne = ctx.idx != null && (v.tailles || []).includes(ctx.p.tailles[ctx.idx]);
            const r = renduListe(v.instructions, mienne ? ctx : Object.assign({}, ctx, { sansSuivi: true }), ch + '.' + k, decal);
            if (mienne) decal = r.decal;
            return `<div class="variante ${mienne ? 'mienne' : ''}"><div class="variante-tailles">${esc((v.tailles || []).join(' · '))}</div>${r.html}</div>`;
          }).join('')}</div>`;
        }
        return;
      }
      case 'objectif': {
        const c = MODELE.objectifCible(ins, ctx.p, ctx.idx);
        const unite = ins.unite === 'rangs' ? ' rgs' : ' cm';
        let detail = '', atteint = false;
        if (suivi && c && c.rangs) {
          const cpt = ins.reference === 'piece' ? ctx.rangsPiece : ctx.rangsEtape;
          const reste = c.rangs - cpt;
          atteint = reste <= 0;
          detail = atteint ? `🎉 Objectif atteint${c.approx ? ' (estimation : vérifie au mètre ruban)' : ''}` : `Encore ${c.approx ? '≈ ' : ''}${reste} rang${reste > 1 ? 's' : ''}`;
        }
        html += `<div class="bloc objectif ${atteint ? 'atteint' : ''}">
          <div class="bloc-titre">🎯 Objectif : ${MODELE.fmtValeur(ins.valeur, ctx.idx, ctx.toutes, true)}${unite}${c && c.approx && c.rangs ? ` <span class="doux">(≈ ${c.rangs} rgs)</span>` : ''}</div>
          ${ins.texte ? `<p class="instr">${txt(ins, ctx)}</p>` : ''}
          <div class="doux petit">${ins.reference === 'piece' ? 'Hauteur totale (depuis le début de la pièce)' : 'Depuis le début de cette étape'}</div>
          ${detail ? `<div class="progression">${detail}</div>` : ''}${liens(ins, ctx)}</div>`;
        break;
      }
      case 'repetition': {
        const info = suivi ? MODELE.repetitionInfo(ins, ctx.idx, Math.max(0, ctx.rangsEtape - decal)) : null;
        let detail = '';
        if (info) {
          if (ctx.rangsEtape < decal) detail = `Commence après le rang ${decal} de l’étape`;
          else if (info.termine) detail = `✓ Fait : ${info.faites}/${info.F}`;
          else detail = `Fait : ${info.faites}/${info.F} · prochaine au rang ${info.prochain + decal} de l’étape`;
        }
        const maintenantFlag = info && info.auProchainRang && ctx.rangsEtape >= decal;
        html += `<div class="bloc repetition ${maintenantFlag ? 'maintenant' : ''}">
          <div class="bloc-titre">🔁 Tous les ${MODELE.fmtValeur(ins.tousLes, ctx.idx, ctx.toutes, true)} rgs · ${MODELE.fmtValeur(ins.fois, ctx.idx, ctx.toutes, true)} fois</div>
          ${ins.texte ? `<p class="instr">${txt(ins, ctx)}</p>` : ''}
          ${maintenantFlag ? `<div class="alerte-rang">👉 C’est au rang que tu vas tricoter !</div>` : ''}
          ${detail ? `<div class="progression">${detail}</div>` : ''}${liens(ins, ctx)}</div>`;
        break;
      }
      case 'sequence': {
        const F = MODELE.nombre(MODELE.valeurPour(ins.fois, ctx.idx));
        const rpf = MODELE.nombre(MODELE.valeurPour(ins.rangsParFois, ctx.idx));
        let compteur = '';
        if (suivi) {
          if (rpf && F) {
            const fait = Math.max(0, Math.min(F, Math.floor((ctx.rangsEtape - decal) / rpf)));
            const rangDansSeq = ctx.rangsEtape >= decal && fait < F ? ((ctx.rangsEtape - decal) % rpf) + 1 : null;
            compteur = `<div class="progression">${ctx.rangsEtape < decal ? `Commence après le rang ${decal} de l’étape` : `Séquences faites : ${fait}/${F}${rangDansSeq ? ` · rang ${rangDansSeq}/${rpf} de la séquence` : ' ✓'}`}</div>`;
          } else {
            const n = (ctx.st && ctx.st.seq && ctx.st.seq[ch]) || 0;
            compteur = `<div class="mini-compteur"><button class="btn-icone" data-a="seq" data-ch="${ch}" data-d="-1">−</button><span>${n} / ${F || '?'} faites</span><button class="btn-icone" data-a="seq" data-ch="${ch}" data-d="1">+</button></div>`;
          }
        }
        const r = renduListe(ins.instructions, Object.assign({}, ctx, { sansSuivi: true }), ch, 0);
        html += `<div class="bloc sequence"><div class="bloc-titre">🔂 Séquence × ${MODELE.fmtValeur(ins.fois, ctx.idx, ctx.toutes, true)}${ins.rangsParFois ? ` <span class="doux">(${MODELE.fmtValeur(ins.rangsParFois, ctx.idx, ctx.toutes, false)} rgs chacune)</span>` : ''}</div>
          ${ins.texte ? `<p class="instr">${txt(ins, ctx)}</p>` : ''}<div class="sous">${r.html}</div>${compteur}${liens(ins, ctx)}</div>`;
        break;
      }
      case 'enMemeTemps': {
        const r = renduListe(ins.instructions, ctx, ch, 0);
        html += `<div class="bloc emt"><div class="bloc-titre">⚡ En même temps</div>${ins.texte ? `<p class="instr">${txt(ins, ctx)}</p>` : ''}${r.html}${liens(ins, ctx)}</div>`;
        break;
      }
      default:
        html += `<div class="instr-texte"><p class="instr">${txt(ins, ctx)}</p>${liens(ins, ctx)}</div>`;
    }
    decal += MODELE.dureeRangs(ins, ctx.idx);
  });
  return { html, decal };
}

/* ---------------- Points / diagrammes / pages (feuilles) ---------------- */
function feuillePoint(p, id) {
  const pt = (p.points || []).find(x => x.id === id);
  if (!pt) return toast('Point introuvable');
  const ts = tutosPourPoint(pt);
  feuille(pt.nom, `<p class="pre grand-texte">${esc(pt.explication || '')}</p>${ts.length ? `<div class="liens">${ts.map(puceTuto).join('')}</div>` : ''}`);
}
function feuilleDiagramme(p, id) {
  const d = (p.diagrammes || []).find(x => x.id === id);
  if (!d) return toast('Diagramme introuvable');
  feuille(d.nom || 'Diagramme', carteDiagramme(p, d).replace('class="carte"', 'class=""'));
}

/* ---------------- Édition : formulaire ---------------- */
function patronVide() {
  return { id: uid('pat'), format: 'tricot-patron', versionFormat: 1, titre: '', marque: '', reference: '', niveau: '', type: '', tags: [], tailles: [], favori: false,
    valeurs: {}, materiel: { fils: [], aiguilles: [], accessoires: [] }, echantillons: [], mesures: [], points: [], diagrammes: [], pieces: [], notes: '',
    pagesOriginales: [], photoModele: null, aVerifier: [] };
}

function getChemin(o, ch) { return ch.split('.').reduce((a, k) => (a == null ? a : a[k]), o); }
function setChemin(o, ch, v) {
  const ks = ch.split('.');
  let a = o;
  ks.slice(0, -1).forEach((k, i) => {
    if (a[k] == null || typeof a[k] !== 'object') a[k] = /^\d+$/.test(ks[i + 1]) ? [] : {};
    a = a[k];
  });
  const der = ks[ks.length - 1];
  if (v === null || v === undefined) delete a[der]; else a[der] = v;
}
function valeurChamp(v, kind) {
  if (v == null) return '';
  switch (kind) {
    case 'lignes': return (v || []).join('\n');
    case 'virgules': return (v || []).join(', ');
    case 'pages': return (v || []).join(', ');
    case 'parTaille': return Array.isArray(v) ? v.join('|') : String(v);
    default: return String(v);
  }
}
function lireParTaille(s) {
  s = s.trim(); if (!s) return null;
  const conv = x => { x = x.trim(); const n = Number(x.replace(',', '.')); return x !== '' && !isNaN(n) ? n : x; };
  return s.includes('|') ? s.split('|').map(conv) : conv(s);
}
function lireChamp(s, kind) {
  switch (kind) {
    case 'lignes': return s.split('\n').map(x => x.trim()).filter(Boolean);
    case 'virgules': return s.split(',').map(x => x.trim()).filter(Boolean);
    case 'pages': return s.split(/[\s,;]+/).map(Number).filter(n => n > 0);
    case 'nombre': return s.trim() === '' ? null : (isNaN(Number(s.replace(',', '.'))) ? s : Number(s.replace(',', '.')));
    case 'parTaille': return lireParTaille(s);
    default: return s;
  }
}

function champ(label, chemin, opt = {}) {
  const v = valeurChamp(getChemin(E.brouillon, chemin), opt.kind);
  const attrs = `data-path="${chemin}" data-kind="${opt.kind || ''}" placeholder="${esc(opt.ph || '')}"`;
  const input = opt.zone
    ? `<textarea ${attrs} rows="${opt.rows || 3}">${esc(v)}</textarea>`
    : `<input ${opt.type ? `type="${opt.type}"` : ''} ${attrs} value="${esc(v)}" ${opt.liste ? `list="${opt.liste}"` : ''} ${opt.kind === 'nombre' ? 'inputmode="decimal"' : ''}>`;
  return `<label class="champ ${opt.cls || ''}"><span>${esc(label)}</span>${input}${opt.aide ? `<small class="doux">${esc(opt.aide)}</small>` : ''}</label>`;
}
function selectChamp(label, chemin, options, opt = {}) {
  const v = getChemin(E.brouillon, chemin) || '';
  return `<label class="champ ${opt.cls || ''}"><span>${esc(label)}</span><select data-path="${chemin}" ${opt.rerendre ? 'data-rerendre="1"' : ''}>
    ${opt.vide !== false ? '<option value="">—</option>' : ''}${options.map(o => { const [val, lab] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(val)}" ${val === v ? 'selected' : ''}>${esc(lab)}</option>`; }).join('')}</select></label>`;
}
function outilsElem(chemin, titre) {
  return `<div class="elem-tete"><b>${esc(titre)}</b><span>
    <button class="btn-icone petit" data-a="monter" data-path="${chemin}" aria-label="Monter">↑</button>
    <button class="btn-icone petit" data-a="descendre" data-path="${chemin}" aria-label="Descendre">↓</button>
    <button class="btn-icone petit danger" data-a="suppr-elem" data-path="${chemin}" aria-label="Supprimer">✕</button></span></div>`;
}
function btnAjout(chemin, modele, label) { return `<button class="btn petit ajout" data-a="ajouter" data-path="${chemin}" data-modele="${modele}">+ ${esc(label)}</button>`; }

const LIBELLES_TYPES = { texte: 'Texte', objectif: 'Objectif (cm ou rangs)', repetition: 'Répétition (tous les N rgs)', sequence: 'Séquence répétée', enMemeTemps: 'En même temps' };

function editeurInstruction(ins, ch, b) {
  let h = `<div class="elem instr-edit">${outilsElem(ch, '')}`;
  if (ins.type === 'variantes') {
    return h + `<div class="aide">Bloc « selon la taille » (${(ins.variantes || []).length} variantes) : modifiable avec « Modifier en JSON ».</div></div>`;
  }
  h += selectChamp('Type', ch + '.type', Object.entries(LIBELLES_TYPES), { vide: false, rerendre: true });
  h += champ('Texte de l’instruction', ch + '.texte', { zone: true, rows: 2, ph: 'ex. Monter {82|86|90|98|106} m.' });
  if (ins.type === 'objectif') {
    h += `<div class="ligne-champs">${champ('Valeur', ch + '.valeur', { kind: 'parTaille', ph: '33 ou 36|37|38' })}
      ${selectChamp('Unité', ch + '.unite', [['cm', 'cm'], ['rangs', 'rangs']], { vide: false })}
      ${selectChamp('Mesurée', ch + '.reference', [['etape', 'depuis le début de l’étape'], ['piece', 'hauteur totale de la pièce']], { vide: false })}</div>`;
  }
  if (ins.type === 'repetition') {
    h += `<div class="ligne-champs">${champ('Tous les … rangs', ch + '.tousLes', { kind: 'parTaille', ph: '12' })}${champ('Nombre de fois', ch + '.fois', { kind: 'parTaille', ph: '3 ou 3|3|4|4|5' })}</div>`;
  }
  if (ins.type === 'sequence') {
    h += `<div class="ligne-champs">${champ('Nombre de fois', ch + '.fois', { kind: 'parTaille', ph: '4' })}${champ('Rangs par séquence (facultatif)', ch + '.rangsParFois', { kind: 'parTaille', ph: '4' })}</div>`;
  }
  if (ins.type === 'texte') h += champ('Rangs occupés (facultatif)', ch + '.rangs', { kind: 'parTaille', ph: 'ex. 2', cls: 'etroit' });
  if ((ins.instructions || []).length) h += `<div class="aide">Contient ${ins.instructions.length} sous-instruction(s), modifiables avec « Modifier en JSON ».</div>`;
  if ((b.points || []).length) {
    h += `<div class="puces-choix"><span class="doux">Points :</span>${b.points.map(pt => `<button class="puce ${(ins.points || []).includes(pt.id) ? 'on' : ''}" data-a="basculer-ref" data-path="${ch}.points" data-val="${esc(pt.id)}">${esc(pt.nom || pt.id)}</button>`).join('')}</div>`;
  }
  if ((b.diagrammes || []).length) h += selectChamp('Diagramme lié', ch + '.diagramme', b.diagrammes.map(d => [d.id, d.nom || d.id]));
  return h + '</div>';
}

function vEditer(id) {
  if (E.brouillonId !== id) {
    const src = id === 'nouveau' ? patronVide() : patron(id);
    if (!src) return `<div class="carte vide-msg">Patron introuvable.</div>`;
    E.brouillon = clone(src); E.brouillonId = id; E.brouillonRapport = null;
  }
  const b = E.brouillon;
  b.materiel = b.materiel || { fils: [], aiguilles: [], accessoires: [] };
  ['fils', 'aiguilles', 'accessoires'].forEach(k => { b.materiel[k] = b.materiel[k] || []; });
  ['echantillons', 'mesures', 'points', 'diagrammes', 'pieces', 'tailles', 'tags'].forEach(k => { b[k] = b[k] || []; });

  let h = `<header class="entete"><button class="retour" data-a="annuler-edition">‹ Annuler</button><h1>${id === 'nouveau' ? 'Nouveau patron' : 'Modifier le patron'}</h1>
    <button class="btn principal" data-a="enregistrer-edition">Enregistrer</button></header>`;
  if (E.brouillonRapport) h += rapportHTML(E.brouillonRapport);
  h += `<div class="carte aide-carte">Pour une valeur qui change selon la taille, écris les valeurs entre accolades, séparées par une barre | : <b>{82|86|90|98|106}</b>. Il faut autant de valeurs que de tailles. Pour un patron long, l’import JSON est souvent plus rapide.</div>`;

  h += `<section class="carte"><h2>Informations</h2><div class="grille-champs">
    ${champ('Titre', 'titre')}${champ('Marque', 'marque')}${champ('Référence', 'reference')}
    ${selectChamp('Niveau', 'niveau', NIVEAUX)}${champ('Type d’ouvrage', 'type', { liste: 'types-ouvrage' })}
    ${champ('Tags (séparés par des virgules)', 'tags', { kind: 'virgules' })}</div>
    ${champ('Tailles : une par ligne, dans l’ordre du patron', 'tailles', { kind: 'lignes', zone: true, rows: 3, ph: '36/38\n40/42\n44/46' })}
    ${champ('Notes', 'notes', { zone: true })}
    <datalist id="types-ouvrage">${TYPES_OUVRAGE.map(t => `<option value="${t}">`).join('')}</datalist></section>`;

  h += `<section class="carte"><h2>Matériel</h2>${b.materiel.fils.map((f, i) => `<div class="elem">${outilsElem('materiel.fils.' + i, 'Fil ' + (i + 1))}<div class="grille-champs">
      ${champ('Qualité', `materiel.fils.${i}.qualite`)}${champ('Composition', `materiel.fils.${i}.composition`)}${champ('Coloris', `materiel.fils.${i}.coloris`)}
      ${selectChamp('Épaisseur', `materiel.fils.${i}.epaisseur`, EPAISSEURS)}${champ('Métrage par pelote (m)', `materiel.fils.${i}.metrageParPelote`, { kind: 'nombre' })}
      ${champ('Poids par pelote (g)', `materiel.fils.${i}.poidsPelote`, { kind: 'nombre' })}${champ('Pelotes par taille', `materiel.fils.${i}.pelotes`, { kind: 'parTaille', ph: '9|10|11|12|13' })}</div></div>`).join('')}
    ${btnAjout('materiel.fils', 'fil', 'Ajouter un fil')}
    <div class="deux-col">${champ('Aiguilles (une par ligne)', 'materiel.aiguilles', { kind: 'lignes', zone: true })}${champ('Accessoires (un par ligne)', 'materiel.accessoires', { kind: 'lignes', zone: true })}</div></section>`;

  h += `<section class="carte"><h2>Échantillons</h2>${b.echantillons.map((e, i) => `<div class="elem">${outilsElem('echantillons.' + i, 'Échantillon ' + (i + 1))}<div class="grille-champs">
      ${champ('Point', `echantillons.${i}.point`)}${champ('Mailles', `echantillons.${i}.mailles`, { kind: 'nombre' })}${champ('Rangs', `echantillons.${i}.rangs`, { kind: 'nombre' })}
      ${champ('Pour … cm', `echantillons.${i}.cm`, { kind: 'nombre', ph: '10' })}${champ('Aiguilles', `echantillons.${i}.aiguilles`)}</div></div>`).join('')}
    ${btnAjout('echantillons', 'echantillon', 'Ajouter un échantillon')}</section>`;

  h += `<section class="carte"><h2>Mesures du schéma</h2>${b.mesures.map((m, i) => `<div class="elem">${outilsElem('mesures.' + i, m.nom || 'Mesure')}<div class="grille-champs">
      ${champ('Nom', `mesures.${i}.nom`, { ph: 'Tour de poitrine' })}${champ('Valeurs par taille', `mesures.${i}.valeurs`, { kind: 'parTaille', ph: '92|100|108' })}${champ('Unité', `mesures.${i}.unite`, { ph: 'cm' })}</div></div>`).join('')}
    ${btnAjout('mesures', 'mesure', 'Ajouter une mesure')}</section>`;

  h += `<section class="carte"><h2>Points employés</h2>${b.points.map((pt, i) => `<div class="elem">${outilsElem('points.' + i, pt.nom || 'Point')}
      ${champ('Nom', `points.${i}.nom`, { ph: 'Côtes 2/2' })}${champ('Explication complète', `points.${i}.explication`, { zone: true, rows: 3 })}</div>`).join('')}
    ${btnAjout('points', 'point', 'Ajouter un point')}</section>`;

  h += `<section class="carte"><h2>Diagrammes</h2><p class="doux">La photo s’ajoute ensuite dans la fiche, onglet Photos.</p>${b.diagrammes.map((d, i) => `<div class="elem">${outilsElem('diagrammes.' + i, d.nom || 'Diagramme')}<div class="grille-champs">
      ${champ('Nom', `diagrammes.${i}.nom`)}${champ('Mailles', `diagrammes.${i}.mailles`, { kind: 'nombre' })}${champ('Rangs', `diagrammes.${i}.rangs`, { kind: 'nombre' })}</div>
      ${champ('Légende', `diagrammes.${i}.legende`, { zone: true, rows: 2 })}${champ('Sens de lecture', `diagrammes.${i}.sensLecture`)}</div>`).join('')}
    ${btnAjout('diagrammes', 'diagramme', 'Ajouter un diagramme')}</section>`;

  h += `<section class="carte"><h2>Pièces, étapes et instructions</h2>${b.pieces.map((pc, i) => {
    const autres = b.pieces.filter(x => x.id !== pc.id && !x.miroirDe).map(x => [x.id, x.nom || x.id]);
    let s = `<div class="elem piece-edit">${outilsElem('pieces.' + i, pc.nom || 'Pièce ' + (i + 1))}<div class="grille-champs">
      ${champ('Nom de la pièce', `pieces.${i}.nom`, { ph: 'Dos' })}${selectChamp('En sens inverse de…', `pieces.${i}.miroirDe`, autres, { rerendre: true })}</div>`;
    if (pc.miroirDe) return s + champ('Note', `pieces.${i}.noteMiroir`, { ph: 'Tricoter comme la manche droite en sens inverse' }) + `<p class="doux">Les étapes sont reprises de la pièce choisie, avec « droite » et « gauche » inversés.</p></div>`;
    pc.etapes = pc.etapes || [];
    s += pc.etapes.map((et, j) => {
      const c = `pieces.${i}.etapes.${j}`;
      et.instructions = et.instructions || [];
      return `<div class="elem etape-edit">${outilsElem(c, 'Étape ' + (j + 1))}<div class="grille-champs">
        ${champ('Titre de l’étape', c + '.titre', { ph: 'Bordure en côtes' })}${champ('Pages du patron', c + '.pages', { kind: 'pages', ph: '1, 2' })}
        ${champ('Motif répété tous les … rangs', c + '.motif.rangs', { kind: 'nombre', ph: '14' })}
        ${b.diagrammes.length ? selectChamp('Diagramme', c + '.diagramme', b.diagrammes.map(d => [d.id, d.nom || d.id])) : ''}</div>
        ${et.instructions.map((ins, k) => editeurInstruction(ins, `${c}.instructions.${k}`, b)).join('')}
        <div class="ajouts">${btnAjout(c + '.instructions', 'i-texte', 'Texte')}${btnAjout(c + '.instructions', 'i-objectif', 'Objectif')}${btnAjout(c + '.instructions', 'i-repetition', 'Répétition')}${btnAjout(c + '.instructions', 'i-sequence', 'Séquence')}${btnAjout(c + '.instructions', 'i-emt', 'En même temps')}</div></div>`;
    }).join('');
    return s + btnAjout(`pieces.${i}.etapes`, 'etape', 'Ajouter une étape') + '</div>';
  }).join('')}${btnAjout('pieces', 'piece', 'Ajouter une pièce')}</section>
  <div class="actions-bas"><button class="btn principal large" data-a="enregistrer-edition">Enregistrer le patron</button></div>`;
  return h;
}

function nouveauModele(nom) {
  switch (nom) {
    case 'fil': return { qualite: '', composition: '', coloris: '', epaisseur: '', metrageParPelote: null, poidsPelote: null, pelotes: null };
    case 'echantillon': return { point: '', mailles: null, rangs: null, cm: 10, aiguilles: '' };
    case 'mesure': return { nom: '', valeurs: null, unite: 'cm' };
    case 'point': return { id: uid('pt'), nom: '', explication: '' };
    case 'diagramme': return { id: uid('dg'), nom: 'Diagramme', mailles: null, rangs: null, legende: '', sensLecture: '' };
    case 'piece': return { id: uid('pc'), nom: '', etapes: [] };
    case 'etape': return { id: uid('et'), titre: '', pages: [], instructions: [] };
    case 'i-texte': return { type: 'texte', texte: '' };
    case 'i-objectif': return { type: 'objectif', texte: '', valeur: null, unite: 'cm', reference: 'etape' };
    case 'i-repetition': return { type: 'repetition', texte: '', tousLes: null, fois: null };
    case 'i-sequence': return { type: 'sequence', texte: '', fois: null, instructions: [] };
    case 'i-emt': return { type: 'enMemeTemps', texte: 'EN MÊME TEMPS, ', instructions: [] };
  }
  return {};
}

function rapportHTML(r) {
  let h = '';
  if (r.erreurs.length) h += `<div class="carte bloc-erreur"><b>🔴 ${r.erreurs.length} erreur(s) à corriger</b><ul>${r.erreurs.map(e => `<li>${esc(e)}</li>`).join('')}</ul></div>`;
  if (r.avertissements.length) h += `<div class="carte bloc-alerte"><b>🟠 ${r.avertissements.length} avertissement(s)</b><ul>${r.avertissements.map(e => `<li>${esc(e)}</li>`).join('')}</ul></div>`;
  if (r.resume) h += `<div class="carte bloc-ok"><b>🟢 Résumé</b> : « ${esc(r.resume.titre || 'sans titre')} » · ${r.resume.tailles} taille(s) · ${r.resume.pieces} pièce(s) · ${r.resume.etapes} étape(s) · ${r.resume.instructions} instruction(s) · ${r.resume.points} point(s) · ${r.resume.diagrammes} diagramme(s)</div>`;
  return h;
}

/* Champs internes (photos, dates) : gardés hors du JSON partagé */
const CHAMPS_INTERNES = ['id', 'photoModele', 'pagesOriginales', 'ajouteLe', 'majLe', 'liensTutos'];
function versJSONPartage(p) {
  const c = clone(p);
  CHAMPS_INTERNES.forEach(k => delete c[k]);
  (c.diagrammes || []).forEach(d => delete d.photo);
  return c;
}
function fusionnerInternes(nouveau, ancien) {
  CHAMPS_INTERNES.forEach(k => { if (ancien[k] !== undefined) nouveau[k] = ancien[k]; });
  (nouveau.diagrammes || []).forEach(d => { const a = (ancien.diagrammes || []).find(x => x.id === d.id); if (a && a.photo) d.photo = a.photo; });
  return nouveau;
}

function vEditerJSON(id) {
  const p = patron(id);
  if (!p) return `<div class="carte vide-msg">Patron introuvable.</div>`;
  if (E.jsonId !== id) { E.jsonId = id; E.jsonTexte = JSON.stringify(versJSONPartage(p), null, 2); E.jsonRapport = null; }
  return `<header class="entete"><button class="retour" data-a="annuler-json">‹ Annuler</button><h1>Modifier en JSON</h1>
      <button class="btn principal" data-a="enregistrer-json">Enregistrer</button></header>
    ${E.jsonRapport ? rapportHTML(E.jsonRapport) : ''}
    <div class="carte aide-carte">Les photos du patron sont conservées : elles ne font pas partie de ce texte.</div>
    <textarea class="zone-json" data-zone="json" spellcheck="false" autocapitalize="off" autocorrect="off">${esc(E.jsonTexte)}</textarea>
    <div class="actions-bas"><button class="btn" data-a="verifier-json">Vérifier</button><button class="btn principal" data-a="enregistrer-json">Enregistrer</button></div>`;
}

/* ---------------- Import ---------------- */
function vImport() {
  return `<header class="entete"><button class="retour" data-a="aller" data-h="patrons">‹ Patrons</button><h1>Importer un patron</h1></header>
    <div class="carte"><h3>1. Faire transcrire le patron par l’IA</h3>
      <p>Copie le prompt, colle-le dans Claude avec les photos des pages de ton patron (dans l’ordre), puis copie le JSON qu’il te renvoie.</p>
      <button class="btn" data-a="copier-prompt">📋 Copier le prompt de transcription</button></div>
    <div class="carte"><h3>2. Coller ou choisir le JSON</h3>
      <div class="ligne-boutons"><button class="btn" data-a="coller-import">📋 Coller</button><button class="btn" data-a="fichier-import">📁 Choisir un fichier</button></div>
      <textarea class="zone-json" data-zone="import" placeholder="Colle ici le JSON…" spellcheck="false" autocapitalize="off" autocorrect="off">${esc(E.importTexte)}</textarea>
      <div class="ligne-boutons"><button class="btn" data-a="verifier-import">Vérifier</button>
      ${E.importRes && E.importRes.ok ? '<button class="btn principal" data-a="importer">Importer ce patron</button>' : ''}</div></div>
    ${E.importRes ? rapportHTML(E.importRes) : ''}
    <div class="carte"><h3>Patron de démonstration</h3><p class="doux">Un pull raglan fictif pour tester toutes les fonctions.</p><button class="btn" data-a="charger-demo">Charger le patron démo</button></div>`;
}

/* ---------------- Démarrer un projet ---------------- */
function vDemarrer(pid) {
  const p = patron(pid);
  if (!p) return `<div class="carte vide-msg">Patron introuvable.</div>`;
  if (!E.dem || E.dem.pid !== pid) {
    E.dem = { pid, i: null, nom: p.titre, aiguilles: ((p.materiel && p.materiel.aiguilles) || []).join(', '), laine: '', date: auj(), reserv: {} };
  }
  const d = E.dem;
  const pel = d.i != null ? ((p.materiel && p.materiel.fils) || []).map(f => MODELE.valeurPour(f.pelotes, d.i)).filter(x => x != null) : [];
  return `<header class="entete"><button class="retour" data-a="aller" data-h="patron/${p.id}">‹ ${esc(p.titre)}</button><h1>Commencer ce projet</h1></header>
    ${p.sourceStatut === 'a-verifier' ? `<div class="carte bloc-alerte"><b>⚠️ Transcription à vérifier</b><p>Les séquences colorées du raglan et des manches ne sont pas entièrement vérifiées. Garde les pages originales sous les yeux.</p></div>` : ''}
    <div class="carte"><h3>Ma taille</h3><div class="choix-gros">${p.tailles.map((t, k) => `<button class="puce gros ${d.i === k ? 'on' : ''}" data-a="dem-taille" data-i="${k}">${esc(t)}</button>`).join('')}</div>
      ${pel.length ? `<p class="doux">Pour cette taille : ${pel.join(' + ')} pelote(s).</p>` : ''}</div>
    <div class="carte grille-champs">
      <label class="champ"><span>Nom du projet</span><input data-dem="nom" value="${esc(d.nom)}"></label>
      <label class="champ"><span>Date de début</span><input type="date" data-dem="date" value="${esc(d.date)}"></label>
      <label class="champ"><span>Aiguilles utilisées</span><input data-dem="aiguilles" value="${esc(d.aiguilles)}"></label>
    </div>
    <div class="carte"><h3>🧶 Laine de mon stock</h3>${blocLaineDemarrage(p, d)}
      <label class="champ"><span>Notes sur la laine (autre laine, bain…)</span><textarea data-dem="laine" rows="2" placeholder="Marque, coloris, bain, nombre de pelotes">${esc(d.laine)}</textarea></label></div>
    <div class="actions-bas"><button class="btn principal large" data-a="creer-projet">🧶 Commencer</button></div>`;
}

/* ---------------- Mode tricot ---------------- */
function etatEtape(pr, cle) {
  pr.etapes = pr.etapes || {};
  if (!pr.etapes[cle]) pr.etapes[cle] = { faite: false, rangs: 0, seq: {}, notes: [], photos: [], mesures: [] };
  return pr.etapes[cle];
}

function contexteTricot() {
  const pr = projet(route()[1]);
  if (!pr) return null;
  const p = patronDe(pr);
  if (!p) return { pr, p: null };
  const pieces = MODELE.piecesEffectives(p);
  const piece = pieces.find(x => x.id === pr.pieceActive) || pieces[0];
  if (!piece) return { pr, p, pieces, piece: null };
  pr.positions = pr.positions || {};
  const etapes = piece.etapes || [];
  let ei = etapes.findIndex(e => e.id === pr.positions[piece.id]);
  if (ei < 0) ei = 0;
  const et = etapes[ei];
  const cle = et ? MODELE.cleEtape(piece.id, et.id) : null;
  const st = cle ? etatEtape(pr, cle) : null;
  pr.pieces = pr.pieces || {};
  if (!pr.pieces[piece.id]) pr.pieces[piece.id] = { rangs: 0 };
  return { pr, p, pieces, piece, etapes, ei, et, cle, st, pp: pr.pieces[piece.id] };
}

function vTricot() {
  const c = contexteTricot();
  if (!c) return `<div class="carte vide-msg">Projet introuvable.<br><button class="btn" data-a="aller" data-h="accueil">Accueil</button></div>`;
  if (!c.p) return `<div class="carte vide-msg">Le patron de ce projet a été supprimé.<br><button class="btn" data-a="aller" data-h="accueil">Accueil</button></div>`;
  if (!c.piece || !c.et) return `<div class="carte vide-msg">Ce patron n’a pas encore d’étapes à suivre.<br><button class="btn" data-a="aller" data-h="editer/${c.p.id}">Compléter le patron</button> <button class="btn" data-a="aller" data-h="accueil">Accueil</button></div>`;
  const { pr, p, piece, etapes, ei, et, st, pp } = c;
  const idx = pr.tailleIndex;
  const ctx = { p, idx, toutes: E.toutesTailles, lecture: false, rangsEtape: st.rangs, rangsPiece: pp.rangs, st };
  const tout = MODELE.resoudreVariantes(et.instructions, E.toutesTailles ? null : idx, p.tailles);
  const principales = tout.filter(x => x.type !== 'enMemeTemps');
  const emts = tout.filter(x => x.type === 'enMemeTemps');
  const rp = renduListe(principales, ctx, 'p', 0).html;
  const re = emts.map((x, k) => `${x.texte ? `<p class="instr">${txt(x, ctx)}</p>` : ''}${renduListe(x.instructions, ctx, 'e' + k, 0).html}`).join('');

  // objectif de l'étape atteint ? (hors « en même temps », qui a son propre affichage)
  const atteint = objectifsAtteints(c)[0] || null;

  const nMotif = (et.motif && et.motif.rangs) || null;
  const motif = nMotif ? MODELE.motifRang(pp.motif || 0, nMotif) : null; // le motif continue d'une étape à l'autre
  const refs = MODELE.refsEtape(et, idx, p.tailles);
  const avPiece = MODELE.avancement(pr, piece);
  const tutosEt = tutosPourEtape(p, et, c.cle, idx);
  const nbTutos = tutosEt.manuels.length + tutosEt.auto.length;

  const journal = `${st.notes.length || st.photos.length || st.mesures.length ? `<div class="journal-etape"><h3>Mes notes sur cette étape</h3>
      ${st.notes.map((n, k) => `<div class="note"><small class="doux">${fmtDate(n.date)}</small> ${esc(n.texte)} <button class="btn-icone petit" data-a="suppr-journal" data-t="notes" data-k="${k}">✕</button></div>`).join('')}
      ${st.mesures.map((m, k) => `<div class="note">📏 <b>${esc(MODELE.fmtNombre(m.cm))} cm</b> au rang ${m.rang} ${m.texte ? '· ' + esc(m.texte) : ''} <small class="doux">${fmtDate(m.date)}</small> <button class="btn-icone petit" data-a="suppr-journal" data-t="mesures" data-k="${k}">✕</button></div>`).join('')}
      <div class="grille-pages">${st.photos.map((ph, k) => `<div class="page-vignette"><img data-photo="${esc(ph)}" data-a="voir-photo" data-id="${esc(ph)}" alt=""><div class="page-barre"><button class="btn-icone petit" data-a="suppr-journal" data-t="photos" data-k="${k}">✕</button></div></div>`).join('')}</div></div>` : ''}`;

  return `<div class="tricot">
    <div class="t-haut">
      <button class="btn-icone" data-a="aller" data-h="accueil" aria-label="Quitter">✕</button>
      <button class="t-piece" data-a="choisir-piece">${esc(piece.nom)} ▾<small>Étape ${ei + 1}/${etapes.length} · ${avPiece.faites}/${avPiece.total} faites</small></button>
      <button class="puce ${E.toutesTailles ? 'on' : ''}" data-a="toutes-tailles">${E.toutesTailles ? 'Toutes tailles' : 'Taille ' + esc(pr.taille)}</button>
      <button class="btn-icone" data-a="menu-projet" aria-label="Menu">⋯</button>
    </div>
    <div class="t-outils">
      <button data-a="t-points" ${refs.points.length || (p.points || []).length ? '' : 'disabled'}>📖<span>Points</span></button>
      <button data-a="t-diag" ${refs.diagrammes.length || (p.diagrammes || []).length ? '' : 'disabled'}>▦<span>Diagramme</span></button>
      <button data-a="t-page">📄<span>Page</span></button>
      <button data-a="t-note">📝<span>Note</span></button>
      <button data-a="t-photo">📷<span>Photo</span></button>
      <button data-a="t-mesure">📏<span>Mesure</span></button>
      <button data-a="besoin-aide">💡<span>Besoin d’aide ?</span></button>
      <button data-a="t-tutos" class="${nbTutos ? 'avec-tutos' : ''}">🎬<span>Tutos${nbTutos ? ' (' + nbTutos + ')' : ''}</span></button>
    </div>
    ${piece.estMiroir ? `<div class="bandeau miroir">↔︎ Sens inverse de « ${esc(piece.source)} » : droite et gauche sont inversées.</div>` : ''}
    ${emts.length ? `<div class="bandeau emt-rappel">⚡ EN MÊME TEMPS : ne pas oublier la colonne de droite</div>` : ''}
    <div class="t-contenu" id="t-contenu">
      ${atteint ? `<div class="bandeau objectif-ok">🎯 Objectif atteint (${atteint.approx ? '≈ ' : ''}${atteint.rangs} rangs)${atteint.approx ? ' : vérifie au mètre ruban' : ''}. <button class="btn petit" data-a="etape-faite">Étape faite ✓</button></div>` : ''}
      <h2 class="t-titre">${st.faite ? '✅ ' : ''}${esc(et.titre || 'Étape ' + (ei + 1))}</h2>
      ${GUIDE.panneau(c)}
      <div class="t-colonnes ${emts.length ? 'deux' : ''}"><div class="t-col">${rp}</div>${emts.length ? `<div class="t-col emt-col"><div class="bloc-titre">⚡ En même temps</div>${re}</div>` : ''}</div>
      ${journal}
    </div>
    <div class="t-bas">
      <div class="compteurs">
        <button class="cpt" data-a="editer-compteur" data-c="etape"><span>Rangs faits · étape</span><b>${st.rangs}</b></button>
        <button class="cpt" data-a="editer-compteur" data-c="piece"><span>Rangs faits · pièce</span><b>${pp.rangs}</b></button>
        ${motif ? `<button class="cpt motif" data-a="editer-compteur" data-c="motif"><span>Rang du motif à tricoter</span><b>${motif}<small>/${nMotif}</small></b></button>` : ''}
      </div>
      <div class="t-boutons">
        <button class="moins" data-a="rang" data-d="-1" aria-label="Retirer un rang">−1</button>
        <button class="plus" data-a="rang" data-d="1">+1 rang</button>
      </div>
      <div class="t-nav">
        <button data-a="etape-prec" ${ei === 0 ? 'disabled' : ''}>‹ Précédente</button>
        <button class="${st.faite ? 'faite' : ''}" data-a="etape-faite">${st.faite ? '✓ Faite' : 'Étape faite'}</button>
        <button data-a="etape-suiv">${ei === etapes.length - 1 ? 'Pièce suivante ›' : 'Suivante ›'}</button>
      </div>
    </div>
  </div>`;
}

function activerBalayage() {
  const z = $('#t-contenu'); if (!z) return;
  let x0 = null, y0 = null;
  z.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  z.addEventListener('touchend', e => {
    if (x0 == null) return;
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    x0 = null;
    if (Math.abs(dx) > 90 && Math.abs(dy) < 50) changerEtape(dx < 0 ? 1 : -1);
  }, { passive: true });
}

async function garderEcranAllume() {
  if (!('wakeLock' in navigator)) { E.wakeOk = false; return; }
  try {
    if (E.wakeLock && !E.wakeLock.released) return;
    E.wakeLock = await navigator.wakeLock.request('screen');
    E.wakeOk = true;
  } catch (e) { E.wakeOk = false; }
}
function libererEcran() { try { if (E.wakeLock) E.wakeLock.release(); } catch (e) { /* rien */ } E.wakeLock = null; }

async function changerEtape(sens) {
  const c = contexteTricot(); if (!c || !c.et) return;
  const n = c.ei + sens;
  if (n < 0) return;
  if (n >= c.etapes.length) { feuillePieces(c, '🎉 Dernière étape de la pièce. Quelle pièce veux-tu tricoter ?'); return; }
  c.pr.positions[c.piece.id] = c.etapes[n].id;
  await sauverProjet(c.pr);
  await rendre();
  const z = $('#t-contenu'); if (z) z.scrollTop = 0;
}

function feuillePieces(c, message) {
  feuille('Choisir une pièce', `${message ? `<p>${esc(message)}</p>` : ''}<div class="liste-pieces">${c.pieces.map(pc => {
    const a = MODELE.avancement(c.pr, pc);
    return `<button class="carte piece-choix ${pc.id === c.piece.id ? 'on' : ''}" data-a="aller-piece" data-pc="${esc(pc.id)}"><b>${esc(pc.nom)}</b>${pc.estMiroir ? ' <span class="badge">sens inverse</span>' : ''}
      <div class="barre"><i style="width:${a.total ? Math.round(100 * a.faites / a.total) : 0}%"></i></div><small>${a.faites}/${a.total} étapes faites</small></button>`;
  }).join('')}</div>`);
}

/* ---------------- Réglages / sauvegarde ---------------- */
async function vReglages() {
  let estim = '', persiste = '';
  try {
    if (navigator.storage && navigator.storage.estimate) { const e = await navigator.storage.estimate(); estim = (e.usage / 1048576).toFixed(1) + ' Mo utilisés'; }
    if (navigator.storage && navigator.storage.persisted) persiste = (await navigator.storage.persisted()) ? 'oui' : 'non (pense à sauvegarder souvent)';
  } catch (e) { /* facultatif */ }
  const der = R('derniereSauvegarde', null);
  const s = E.sauvegarde;
  const seg = (cle, options, def) => `<div class="segments petit">${options.map(([v, l]) => `<button class="${R(cle, def) === v ? 'on' : ''}" data-a="regler" data-k="${cle}" data-v="${v}">${l}</button>`).join('')}</div>`;
  return `<header class="entete"><h1>Réglages</h1></header>
    <section class="carte"><h2>💾 Sauvegarder</h2>
      <p>Crée un fichier qui contient tout : patrons, projets, notes et photos. Enregistre-le dans l’app Fichiers (iCloud Drive ou OneDrive).</p>
      <p class="doux">Dernière sauvegarde : ${der ? new Date(der).toLocaleString('fr-FR') : 'jamais'}</p>
      <p class="doux">Les vidéos personnelles des tutos ne sont pas incluses (trop lourdes) : garde-les dans Photos ou exporte-les depuis chaque tuto.</p>
      ${s ? `<div class="bloc-ok carte">Fichier prêt : ${esc(s.fichier.name)} (${(s.taille / 1048576).toFixed(1)} Mo · ${s.resume.patrons} patrons · ${s.resume.projets} projets · ${s.resume.laines} laines · ${s.resume.materiel} matériel · ${s.resume.tutos} tutos · ${s.resume.photos} photos)</div>
        <button class="btn principal large" data-a="partager-sauvegarde">📤 Enregistrer dans Fichiers</button>`
      : `<button class="btn principal large" data-a="preparer-sauvegarde">Préparer la sauvegarde</button>`}
    </section>
    <section class="carte"><h2>♻️ Restaurer</h2>
      <p>Remplace toutes les données de l’app par celles d’un fichier de sauvegarde.</p>
      <button class="btn" data-a="restaurer">📁 Choisir un fichier de sauvegarde</button></section>
    <section class="carte"><h2>Apparence</h2>
      <div class="reglage"><span>Thème</span>${seg('theme', [['auto', 'Auto'], ['clair', 'Clair'], ['sombre', 'Sombre']], 'auto')}</div>
      <div class="reglage"><span>Gros boutons du mode tricot</span>${seg('main', [['gauche', 'À gauche'], ['droite', 'À droite']], 'droite')}</div>
      <div class="reglage"><span>Texte en mode tricot</span>${seg('texteTricot', [['normal', 'Normal'], ['grand', 'Grand'], ['tresgrand', 'Très grand']], 'grand')}</div>
    </section>
    <section class="carte"><h2>Transcription par IA</h2><button class="btn" data-a="copier-prompt">📋 Copier le prompt de transcription</button></section>
    <section class="carte"><h2>Informations</h2>
      <p>Version de l’app : <b>${APP_VERSION}</b> · format des données : <b>${SCHEMA_DONNEES}</b></p>
      ${estim ? `<p>Espace : ${estim}</p>` : ''}${persiste ? `<p>Stockage protégé par Safari : ${persiste}</p>` : ''}
      <p>Écran allumé en mode tricot : ${'wakeLock' in navigator ? 'pris en charge' : 'non pris en charge sur cet iPad : règle Réglages > Luminosité > Verrouillage auto. sur « Jamais » pendant que tu tricotes'}</p>
      <button class="btn danger" data-a="tout-effacer">Effacer toutes les données</button></section>`;
}

/* ---------------- Mise à jour de l'app (service worker) ---------------- */
function enregistrerSW() {
  if (!('serviceWorker' in navigator)) return;
  navigator.serviceWorker.register('sw.js').then(reg => {
    const proposer = w => {
      const b = $('#maj'); b.hidden = false;
      b.innerHTML = `Nouvelle version disponible. <button class="btn petit" id="maj-btn">Mettre à jour</button>`;
      $('#maj-btn').onclick = () => w.postMessage('activer');
    };
    if (reg.waiting && navigator.serviceWorker.controller) proposer(reg.waiting);
    reg.addEventListener('updatefound', () => {
      const w = reg.installing;
      w && w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) proposer(w); });
    });
    reg.update().catch(() => {});
  }).catch(() => {});
  let recharge = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (!recharge) { recharge = true; location.reload(); } });
}

/* ---------------- Saisie ---------------- */
function surSaisie(e) {
  const el = e.target;
  if (el.dataset.path && E.brouillon && ['editer', 'laine-fiche', 'materiel-fiche', 'tuto-edit'].includes(route()[0])) {
    setChemin(E.brouillon, el.dataset.path, lireChamp(el.value, el.dataset.kind));
  } else if (el.dataset.filtre) {
    E.filtres[el.dataset.filtre] = el.value; majListePatrons();
  } else if (el.dataset.filtreLaine !== undefined) {
    E.filtresLaine[el.dataset.filtreLaine] = el.value; rendreGarderFocus(el);
  } else if (el.dataset.filtreTuto !== undefined) {
    E.filtresTuto[el.dataset.filtreTuto] = el.value; rendreGarderFocus(el);
  } else if (el.dataset.reserv && E.dem) {
    E.dem.reserv = E.dem.reserv || {};
    const v = MODELE.nombre(el.value);
    if (v > 0) E.dem.reserv[el.dataset.reserv] = v; else delete E.dem.reserv[el.dataset.reserv];
    el.closest('.ligne-reserv').classList.toggle('on', v > 0);
  } else if (el.dataset.dem && E.dem) {
    E.dem[el.dataset.dem] = el.value;
  } else if (el.dataset.zone === 'import') {
    E.importTexte = el.value; E.importRes = null;
  } else if (el.dataset.zone === 'json') {
    E.jsonTexte = el.value;
  }
}
/* Rerendre une liste filtrée sans perdre le clavier dans la zone de recherche */
async function rendreGarderFocus(el) {
  const sel = el.dataset.filtreLaine !== undefined ? '[data-filtre-laine="q"]' : '[data-filtre-tuto="q"]';
  const pos = el.selectionStart;
  await rendreSansBouger();
  const n = $(sel); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) { /* rien */ } }
}

function surChangement(e) {
  const el = e.target;
  if (el.dataset.lierTuto && el.value) {
    const c = contexteTricot();
    c.p.liensTutos = c.p.liensTutos || {};
    c.p.liensTutos[c.cle] = (c.p.liensTutos[c.cle] || []).concat(el.value);
    sauverPatron(c.p).then(() => { feuilleTutosEtape(contexteTricot()); rendreFond(); toast('Tuto relié à cette étape'); });
    return;
  }
  if (el.dataset.path && E.brouillon) {
    setChemin(E.brouillon, el.dataset.path, lireChamp(el.value, el.dataset.kind));
    if (el.dataset.rerendre) rendreSansBouger();
  } else if (el.dataset.filtre) { E.filtres[el.dataset.filtre] = el.value; majListePatrons(); }
}

/* ---------------- Actions (boutons) ---------------- */
async function surClic(e) {
  const el = e.target.closest('[data-a]');
  if (!el || el.disabled) return;
  const f = ACTIONS[el.dataset.a];
  if (!f) return;
  e.preventDefault();
  try { await f(el); } catch (err) { console.error(err); toast('Erreur : ' + err.message); }
}

async function chargerDemo() {
  const r = IMPORT.validerPatron(clone(DEMO_PATRON));
  if (!r.ok) { toast('Le patron démo contient des erreurs'); console.warn(r.erreurs); return; }
  const p = r.patron;
  p.id = uid('pat'); p.ajouteLe = maintenant();
  p.photoModele = await enregistrerImageBrute(DEMO_IMAGES.modele());
  const d = p.diagrammes.find(x => x.id === 'd-ajoure');
  if (d) d.photo = await enregistrerImageBrute(DEMO_IMAGES.diagramme());
  p.pagesOriginales = [];
  await sauverPatron(p);
  toast('Patron démo ajouté');
  aller('patron/' + p.id);
}

async function partagerFichier(fichier) {
  if (navigator.canShare && navigator.canShare({ files: [fichier] })) {
    try { await navigator.share({ files: [fichier], title: fichier.name }); return true; }
    catch (err) { if (err.name === 'AbortError') return false; }
  }
  const url = URL.createObjectURL(fichier);
  const a = document.createElement('a'); a.href = url; a.download = fichier.name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
  return true;
}

const ACTIONS = {
  'aller': el => aller(el.dataset.h),
  'fermer-feuille': () => fermerFeuille(),
  'voir-photo': el => voirPhoto(el.dataset.id, el.dataset.t || 'Photo'),
  'zoom': el => { const img = $('#feuille .visionneuse img'); if (img) img.style.width = (100 * Number(el.dataset.z)) + '%'; },
  'charger-demo': () => chargerDemo(),
  'filtre-fav': el => { E.filtres.fav = !E.filtres.fav; el.classList.toggle('on', E.filtres.fav); majListePatrons(); },
  'lecture-taille': el => { E.lectureIdx = el.dataset.i === '' ? null : Number(el.dataset.i); rendreSansBouger(); },

  'favori': async el => { const p = patron(el.dataset.id); p.favori = !p.favori; await sauverPatron(p); rendreSansBouger(); },
  'voir-point': el => feuillePoint(patron(el.dataset.pid), el.dataset.id),
  'voir-diag': el => feuilleDiagramme(patron(el.dataset.pid), el.dataset.id),

  'exporter-patron': async el => {
    const p = patron(el.dataset.id);
    const f = new File([JSON.stringify(versJSONPartage(p), null, 2)], 'patron-' + IMPORT.slug(p.titre) + '.json', { type: 'application/json' });
    await partagerFichier(f);
  },
  'suppr-patron': async el => {
    const p = patron(el.dataset.id);
    const n = E.projets.filter(x => x.patronId === p.id).length;
    if (!confirm(`Supprimer « ${p.titre} » et ses photos ?${n ? `\n\n${n} projet(s) utilisent ce patron : ils resteront dans l’app mais sans les instructions.` : ''}`)) return;
    await supprimerPhotos([p.photoModele, ...(p.pagesOriginales || []), ...(p.diagrammes || []).map(d => d.photo)]);
    await DB.suppr('patrons', p.id);
    E.patrons = E.patrons.filter(x => x.id !== p.id);
    toast('Patron supprimé'); aller('patrons');
  },

  /* Photos du patron */
  'photo-modele': async el => {
    const p = patron(el.dataset.id);
    const fs = await choisirFichiers(); if (!fs.length) return;
    const [id] = await enregistrerPhotos(fs, 1200); if (!id) return;
    await supprimerPhotos([p.photoModele]); p.photoModele = id;
    await sauverPatron(p); rendreSansBouger();
  },
  'pages-ajout': async el => {
    const p = patron(el.dataset.id);
    const fs = await choisirFichiers({ multiple: true }); if (!fs.length) return;
    toast('Enregistrement des pages…');
    const ids = await enregistrerPhotos(fs, 2000);
    p.pagesOriginales = (p.pagesOriginales || []).concat(ids);
    await sauverPatron(p); rendreSansBouger();
  },
  'page-suppr': async el => {
    const p = patron(el.dataset.id), k = Number(el.dataset.k);
    if (!confirm(`Supprimer la page ${k + 1} ? Les pages suivantes seront renumérotées.`)) return;
    const [id] = p.pagesOriginales.splice(k, 1); await supprimerPhotos([id]);
    await sauverPatron(p); rendreSansBouger();
  },
  'page-gauche': async el => { const p = patron(el.dataset.id), k = Number(el.dataset.k); if (k === 0) return; const l = p.pagesOriginales;[l[k - 1], l[k]] = [l[k], l[k - 1]]; await sauverPatron(p); rendreSansBouger(); },
  'page-droite': async el => { const p = patron(el.dataset.id), k = Number(el.dataset.k); const l = p.pagesOriginales; if (k >= l.length - 1) return;[l[k + 1], l[k]] = [l[k], l[k + 1]]; await sauverPatron(p); rendreSansBouger(); },
  'photo-diag': async el => {
    const p = patron(el.dataset.id), d = p.diagrammes[Number(el.dataset.k)];
    const fs = await choisirFichiers(); if (!fs.length) return;
    const [id] = await enregistrerPhotos(fs, 2000); if (!id) return;
    await supprimerPhotos([d.photo]); d.photo = id;
    await sauverPatron(p); rendreSansBouger();
  },
  'diag-ajout': async el => {
    const p = patron(el.dataset.id);
    const nom = prompt('Nom du diagramme', 'Diagramme'); if (!nom) return;
    p.diagrammes = p.diagrammes || [];
    p.diagrammes.push({ id: uid('dg'), nom });
    await sauverPatron(p); rendreSansBouger();
  },

  /* Édition (formulaire) */
  'ajouter': el => { const l = getChemin(E.brouillon, el.dataset.path) || []; l.push(nouveauModele(el.dataset.modele)); setChemin(E.brouillon, el.dataset.path, l); rendreSansBouger(); },
  'suppr-elem': el => {
    if (!confirm('Supprimer cet élément ?')) return;
    const ks = el.dataset.path.split('.'); const i = Number(ks.pop()); const l = getChemin(E.brouillon, ks.join('.'));
    l.splice(i, 1); rendreSansBouger();
  },
  'monter': el => { const ks = el.dataset.path.split('.'); const i = Number(ks.pop()); const l = getChemin(E.brouillon, ks.join('.')); if (i > 0) { [l[i - 1], l[i]] = [l[i], l[i - 1]]; rendreSansBouger(); } },
  'descendre': el => { const ks = el.dataset.path.split('.'); const i = Number(ks.pop()); const l = getChemin(E.brouillon, ks.join('.')); if (i < l.length - 1) { [l[i + 1], l[i]] = [l[i], l[i + 1]]; rendreSansBouger(); } },
  'basculer-ref': el => {
    const l = getChemin(E.brouillon, el.dataset.path) || [];
    const v = el.dataset.val; const k = l.indexOf(v);
    if (k >= 0) l.splice(k, 1); else l.push(v);
    setChemin(E.brouillon, el.dataset.path, l); el.classList.toggle('on', k < 0);
  },
  'annuler-edition': () => {
    if (!confirm('Abandonner les modifications ?')) return;
    const id = E.brouillonId; E.brouillon = null; E.brouillonId = null;
    aller(id && id !== 'nouveau' ? 'patron/' + id : 'patrons');
  },
  'enregistrer-edition': async () => {
    const r = IMPORT.validerPatron(clone(E.brouillon));
    if (!r.ok) { E.brouillonRapport = r; await rendre(); window.scrollTo(0, 0); toast('Corrige les erreurs en rouge'); return; }
    const p = r.patron;
    const ancien = patron(p.id);
    if (!ancien) p.ajouteLe = maintenant();
    await sauverPatron(p);
    E.brouillon = null; E.brouillonId = null;
    toast('Patron enregistré' + (r.avertissements.length ? ` (${r.avertissements.length} avertissement(s))` : ''));
    aller('patron/' + p.id);
  },

  /* Édition JSON */
  'verifier-json': async () => { E.jsonRapport = IMPORT.validerPatron(E.jsonTexte); await rendre(); window.scrollTo(0, 0); },
  'enregistrer-json': async () => {
    const r = IMPORT.validerPatron(E.jsonTexte);
    if (!r.ok) { E.jsonRapport = r; await rendre(); window.scrollTo(0, 0); toast('Corrige les erreurs en rouge'); return; }
    const ancien = patron(E.jsonId);
    const p = fusionnerInternes(r.patron, ancien);
    await sauverPatron(p);
    const id = E.jsonId; E.jsonId = null;
    toast('Patron enregistré'); aller('patron/' + id);
  },
  'annuler-json': () => { const id = E.jsonId; E.jsonId = null; aller('patron/' + id); },

  /* Import */
  'copier-prompt': async () => {
    try { await navigator.clipboard.writeText(IMPORT.PROMPT_TRANSCRIPTION); toast('Prompt copié : colle-le dans Claude avec tes photos'); }
    catch (e) { feuille('Prompt de transcription', `<p class="doux">Sélectionne tout le texte puis copie-le.</p><textarea class="zone-json" readonly>${esc(IMPORT.PROMPT_TRANSCRIPTION)}</textarea>`); }
  },
  'coller-import': async () => {
    try { E.importTexte = await navigator.clipboard.readText(); E.importRes = IMPORT.validerPatron(E.importTexte); rendreSansBouger(); }
    catch (e) { toast('Touche longuement la zone de texte puis « Coller »'); }
  },
  'fichier-import': async () => {
    const fs = await choisirFichiers({ accept: '' }); if (!fs.length) return;
    E.importTexte = await fs[0].text(); E.importRes = IMPORT.validerPatron(E.importTexte); rendreSansBouger();
  },
  'verifier-import': () => { E.importRes = IMPORT.validerPatron(E.importTexte); rendreSansBouger(); },
  'importer': async () => {
    const r = IMPORT.validerPatron(E.importTexte);
    if (!r.ok) { E.importRes = r; return rendreSansBouger(); }
    const p = r.patron;
    p.id = uid('pat'); p.ajouteLe = maintenant(); p.photoModele = null; p.pagesOriginales = [];
    (p.diagrammes || []).forEach(d => delete d.photo);
    await sauverPatron(p);
    E.importTexte = ''; E.importRes = null;
    toast('Patron importé : ajoute maintenant les photos des pages');
    aller('patron/' + p.id + '/photos');
  },

  /* Démarrage d'un projet */
  'dem-taille': el => { E.dem.i = Number(el.dataset.i); rendreSansBouger(); },
  'creer-projet': async () => {
    const p = patron(E.dem.pid);
    if (E.dem.i == null) { toast('Choisis d’abord ta taille'); return; }
    const reserv = Object.entries(E.dem.reserv || {}).filter(([id, n]) => laine(id) && n > 0).map(([laineId, pelotes]) => ({ laineId, pelotes }));
    const trop = reserv.filter(r => r.pelotes > LAINE.dispo(laine(r.laineId), E.projets).libres + 1e-9);
    if (trop.length && !confirm(`Tu réserves plus de pelotes que tu n’en as de libres pour : ${trop.map(r => nomLaine(laine(r.laineId))).join(', ')}.\nContinuer quand même ?`)) return;
    const pieces = MODELE.piecesEffectives(p);
    const pr = {
      id: uid('prj'), patronId: p.id, nom: E.dem.nom || p.titre, taille: p.tailles[E.dem.i], tailleIndex: E.dem.i,
      aiguilles: E.dem.aiguilles, laine: E.dem.laine, laines: reserv, dateDebut: E.dem.date || auj(), dateFin: null, statut: 'en cours',
      pieceActive: pieces[0] ? pieces[0].id : null, positions: {}, pieces: {}, etapes: {}, creeLe: maintenant()
    };
    await sauverProjet(pr);
    E.dem = null; E.toutesTailles = false;
    aller('tricot/' + pr.id);
  },

  /* Mode tricot */
  'rang': async el => {
    const c = contexteTricot(); const d = Number(el.dataset.d);
    if (d < 0 && c.st.rangs === 0) return;
    const avant = objectifsAtteints(c).length;
    c.st.rangs = Math.max(0, c.st.rangs + d);
    c.pp.rangs = Math.max(0, c.pp.rangs + d);
    if (c.et.motif && c.et.motif.rangs) c.pp.motif = Math.max(0, (c.pp.motif || 0) + d);
    await sauverProjet(c.pr);
    await rendreSansBouger();
    if (d > 0 && objectifsAtteints(contexteTricot()).length > avant) toast('🎯 Objectif atteint !');
  },
  'editer-compteur': async el => {
    const c = contexteTricot();
    if (el.dataset.c === 'motif') {
      const n = MODELE.nombre(c.et.motif.rangs);
      const v = prompt(`Quel rang du motif (1 à ${n}) vas-tu tricoter ?`, MODELE.motifRang(c.pp.motif || 0, n));
      if (v == null) return;
      const k = parseInt(v, 10); if (isNaN(k) || k < 1 || k > n) return toast('Nombre invalide');
      c.pp.motif = k - 1; await sauverProjet(c.pr); return rendreSansBouger();
    }
    const cible = el.dataset.c === 'piece' ? c.pp : c.st;
    const v = prompt(el.dataset.c === 'piece' ? 'Rangs faits depuis le début de la pièce' : 'Rangs faits dans cette étape', cible.rangs);
    if (v == null) return;
    const n = parseInt(v, 10); if (isNaN(n) || n < 0) return toast('Nombre invalide');
    cible.rangs = n; await sauverProjet(c.pr); rendreSansBouger();
  },
  'seq': async el => {
    const c = contexteTricot();
    c.st.seq = c.st.seq || {};
    c.st.seq[el.dataset.ch] = Math.max(0, (c.st.seq[el.dataset.ch] || 0) + Number(el.dataset.d));
    await sauverProjet(c.pr); rendreSansBouger();
  },
  'etape-prec': () => changerEtape(-1),
  'etape-suiv': () => changerEtape(1),
  'etape-faite': async () => {
    fermerFeuille();
    const c = contexteTricot();
    c.st.faite = !c.st.faite;
    await sauverProjet(c.pr);
    if (c.st.faite) { toast('Étape cochée ✓'); await changerEtape(1); } else rendreSansBouger();
  },
  'choisir-piece': () => feuillePieces(contexteTricot()),
  'aller-piece': async el => {
    const c = contexteTricot();
    c.pr.pieceActive = el.dataset.pc;
    const pc = c.pieces.find(x => x.id === el.dataset.pc);
    if (pc && !c.pr.positions[pc.id]) {
      const premiere = (pc.etapes || []).find(e => !(c.pr.etapes[MODELE.cleEtape(pc.id, e.id)] || {}).faite) || (pc.etapes || [])[0];
      if (premiere) c.pr.positions[pc.id] = premiere.id;
    }
    await sauverProjet(c.pr); fermerFeuille(); await rendre();
  },
  'toutes-tailles': () => { E.toutesTailles = !E.toutesTailles; rendreSansBouger(); },
  't-points': () => {
    const c = contexteTricot();
    const refs = MODELE.refsEtape(c.et, c.pr.tailleIndex, c.p.tailles).points;
    const autres = (c.p.points || []).filter(x => !refs.includes(x.id));
    const bloc = pt => { const ts = tutosPourPoint(pt); return `<details class="carte" ${refs.length === 1 ? 'open' : ''}><summary><b>${esc(pt.nom)}</b>${ts.length ? ' 🎬' : ''}</summary><p class="pre grand-texte">${esc(pt.explication || '')}</p>${ts.length ? `<div class="liens">${ts.map(puceTuto).join('')}</div>` : ''}</details>`; };
    feuille('Points employés', `${refs.length ? '<h3>Dans cette étape</h3>' + refs.map(id => (c.p.points || []).find(x => x.id === id)).filter(Boolean).map(bloc).join('') : ''}${autres.length ? '<h3>Autres points du patron</h3>' + autres.map(bloc).join('') : ''}`);
  },
  't-diag': () => {
    const c = contexteTricot();
    const refs = MODELE.refsEtape(c.et, c.pr.tailleIndex, c.p.tailles).diagrammes;
    const ds = refs.length ? refs : (c.p.diagrammes || []).map(d => d.id);
    if (ds.length === 1) return feuilleDiagramme(c.p, ds[0]);
    feuille('Diagrammes', ds.map(id => (c.p.diagrammes || []).find(x => x.id === id)).filter(Boolean).map(d => carteDiagramme(c.p, d)).join(''));
  },
  't-page': () => {
    const c = contexteTricot();
    const pages = c.p.pagesOriginales || [];
    if (!pages.length) return toast('Aucune page photographiée : ajoute-les dans la fiche du patron (onglet Photos).');
    const nums = (c.et.pages || []).filter(n => pages[n - 1]);
    if (nums.length === 1) return voirPhoto(pages[nums[0] - 1], 'Page ' + nums[0]);
    const liste = nums.length ? nums : pages.map((x, k) => k + 1);
    feuille('Pages du patron', `<div class="grille-pages">${liste.map(n => `<div class="page-vignette"><img data-photo="${esc(pages[n - 1])}" data-a="voir-photo" data-id="${esc(pages[n - 1])}" data-t="Page ${n}" alt=""><div class="page-barre"><b>Page ${n}</b></div></div>`).join('')}</div>`);
  },
  't-note': async () => {
    const c = contexteTricot();
    const t = prompt('Ma note sur cette étape'); if (!t) return;
    c.st.notes.push({ date: maintenant(), texte: t, rang: c.st.rangs });
    await sauverProjet(c.pr); rendreSansBouger();
  },
  't-photo': async () => {
    const c = contexteTricot();
    const fs = await choisirFichiers({ capture: true }); if (!fs.length) return;
    const ids = await enregistrerPhotos(fs, 1200);
    c.st.photos.push(...ids);
    await sauverProjet(c.pr); rendreSansBouger(); toast('Photo ajoutée');
  },
  't-mesure': async () => {
    const c = contexteTricot();
    const v = prompt('Mesure relevée (en cm)'); if (v == null || v.trim() === '') return;
    const n = Number(v.replace(',', '.')); if (isNaN(n)) return toast('Nombre invalide');
    const t = prompt('Commentaire (facultatif)', '') || '';
    c.st.mesures.push({ date: maintenant(), cm: n, rang: c.st.rangs, texte: t });
    await sauverProjet(c.pr); rendreSansBouger();
  },
  'suppr-journal': async el => {
    if (!confirm('Supprimer cet élément ?')) return;
    const c = contexteTricot();
    const [x] = c.st[el.dataset.t].splice(Number(el.dataset.k), 1);
    if (el.dataset.t === 'photos') await supprimerPhotos([x]);
    await sauverProjet(c.pr); rendreSansBouger();
  },
  'menu-projet': () => {
    const c = contexteTricot();
    feuille(c.pr.nom, `<p class="doux">Taille ${esc(c.pr.taille)} · commencé le ${fmtDate(c.pr.dateDebut)}${c.pr.aiguilles ? ' · ' + esc(c.pr.aiguilles) : ''}${c.pr.laine ? '<br>Laine : ' + esc(c.pr.laine) : ''}</p>
      <div class="liste-actions">
        <button class="btn large" data-a="aller" data-h="patron/${c.p.id}">📚 Voir la fiche du patron</button>
        <button class="btn large" data-a="laine-projet">🧶 Laine du projet${(c.pr.laines || []).length ? ' (' + c.pr.laines.length + ')' : ''}</button>
        <button class="btn large" data-a="pause-projet">${c.pr.statut === 'en pause' ? '▶️ Reprendre le projet' : '⏸ Mettre en pause'}</button>
        <button class="btn large" data-a="terminer-projet">🏁 Projet terminé</button>
        <button class="btn large danger" data-a="suppr-projet">Supprimer le projet</button>
      </div>
      <p class="doux">Écran allumé : ${E.wakeOk ? 'oui' : 'non disponible sur cet iPad (règle le verrouillage automatique sur « Jamais » si besoin)'}.</p>`);
  },
  'pause-projet': async () => { const c = contexteTricot(); c.pr.statut = c.pr.statut === 'en pause' ? 'en cours' : 'en pause'; await sauverProjet(c.pr); fermerFeuille(); toast(c.pr.statut === 'en pause' ? 'Projet en pause' : 'Projet repris'); },
  'terminer-projet': async () => {
    feuilleTerminer(contexteTricot().pr);
  },
  'suppr-projet': async () => {
    const c = contexteTricot();
    if (!confirm('Supprimer ce projet, ses compteurs, notes et photos ?')) return;
    const photos = Object.values(c.pr.etapes || {}).flatMap(s => s.photos || []);
    await supprimerPhotos(photos);
    await DB.suppr('projets', c.pr.id);
    E.projets = E.projets.filter(x => x.id !== c.pr.id);
    fermerFeuille(); aller('accueil');
  },

  /* Réglages */
  'regler': async el => { await regler(el.dataset.k, el.dataset.v); appliquerReglages(); rendreSansBouger(); },
  'preparer-sauvegarde': async () => { toast('Préparation…'); E.sauvegarde = await SAUVEGARDE.creerFichier(); rendreSansBouger(); },
  'partager-sauvegarde': async () => {
    const ok = await partagerFichier(E.sauvegarde.fichier);
    if (ok) { await regler('derniereSauvegarde', maintenant()); E.sauvegarde = null; toast('Sauvegarde enregistrée ✓'); rendreSansBouger(); }
  },
  'restaurer': async () => {
    const fs = await choisirFichiers({ accept: '' }); if (!fs.length) return;
    let a;
    try { a = SAUVEGARDE.analyser(await fs[0].text()); } catch (err) { alert(err.message); return; }
    const r = a.resume;
    if (!confirm(`Sauvegarde du ${new Date(r.date).toLocaleString('fr-FR')} (app ${r.versionApp}) :\n${r.patrons} patrons · ${r.projets} projets · ${r.laines} laines · ${r.materiel} matériel · ${r.tutos} tutos · ${r.photos} photos.\n\nToutes les données actuelles de l’app seront REMPLACÉES. Continuer ?`)) return;
    await SAUVEGARDE.restaurer(a.donnees);
    photoCache.clear(); await chargerDonnees(); appliquerReglages();
    toast('Restauration terminée ✓'); aller('accueil');
  },
  'tout-effacer': async () => {
    videoCache.clear();
    if (!confirm('Effacer TOUTES les données (patrons, projets, photos) ?')) return;
    if (!confirm('Vraiment ? Cette action est définitive. As-tu une sauvegarde ?')) return;
    for (const s of MAGASINS) await DB.vider(s);
    await DB.regler('schemaDonnees', SCHEMA_DONNEES);
    photoCache.clear(); await chargerDonnees(); appliquerReglages(); aller('accueil');
  }
};

Object.assign(ACTIONS, ACTIONS_STOCK, ACTIONS_TUTOS, ACTIONS_V3, {'guide-pas': () => GUIDE.pas(contexteTricot())});

/* Objectifs atteints dans l'étape en cours (hors « en même temps ») */
function objectifsAtteints(c) {
  const res = [];
  if (!c || !c.et) return res;
  const idx = c.pr.tailleIndex;
  const principales = MODELE.resoudreVariantes(c.et.instructions, idx, c.p.tailles).filter(x => x.type !== 'enMemeTemps');
  MODELE.parcourir(principales, idx, c.p.tailles, ins => {
    if (ins.type !== 'objectif') return;
    const cb = MODELE.objectifCible(ins, c.p, idx);
    if (cb && cb.rangs && (ins.reference === 'piece' ? c.pp.rangs : c.st.rangs) >= cb.rangs) res.push(cb);
  });
  return res;
}

demarrer();
