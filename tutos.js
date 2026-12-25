'use strict';
/* =========================================================
   Tricot – tutos.js (V2)
   Bibliothèque de tutos : explications, liens YouTube et vidéos
   personnelles, reliés automatiquement aux points et aux étapes.
   ========================================================= */

const tuto = id => E.tutos.find(t => t.id === id);
const videoCache = new Map(); // id -> URL locale de la vidéo

async function sauverTuto(t) {
  t.majLe = maintenant();
  await DB.mettre('tutos', t);
  const i = E.tutos.findIndex(x => x.id === t.id);
  if (i >= 0) E.tutos[i] = t; else E.tutos.push(t);
}

function fmtTaille(o) { return o > 1048576 ? (o / 1048576).toFixed(0) + ' Mo' : Math.max(1, Math.round(o / 1024)) + ' Ko'; }

/* Tutos liés à un point du patron : mots-clés trouvés dans son nom ou son explication */
function tutosPourPoint(pt) {
  return TUTOS.correspondants([pt.nom, pt.explication].join(' \n '), E.tutos);
}

/* Tutos d'une étape : liens manuels + points employés + texte des instructions */
function tutosPourEtape(p, et, cle, idx) {
  const manuels = ((p.liensTutos || {})[cle] || []).map(tuto).filter(Boolean);
  const textes = [];
  const refs = MODELE.refsEtape(et, idx, p.tailles);
  refs.points.forEach(id => { const pt = (p.points || []).find(x => x.id === id); if (pt) textes.push(pt.nom, pt.explication || ''); });
  MODELE.parcourir(et.instructions, idx, p.tailles, ins => { if (ins.texte) textes.push(ins.texte); });
  const auto = TUTOS.correspondants(textes.join(' \n '), E.tutos).filter(t => !manuels.includes(t));
  return { manuels, auto };
}

function puceTuto(t) { return `<button class="puce lien tuto-puce" data-a="voir-tuto" data-id="${esc(t.id)}">🎬 ${esc(t.titre)}</button>`; }

/* ---------------- Liste ---------------- */
function vTutos() {
  const f = E.filtresTuto;
  const q = LAINE.sansAccent(f.q);
  const cats = TUTOS.CATEGORIES.filter(c => E.tutos.some(t => t.categorie === c));
  const l = E.tutos.filter(t => (!f.cat || t.categorie === f.cat) && (!q || LAINE.sansAccent([t.titre, t.methode, t.explication, ...(t.motsCles || [])].join(' ')).includes(q)))
    .sort((a, b) => (TUTOS.CATEGORIES.indexOf(a.categorie) - TUTOS.CATEGORIES.indexOf(b.categorie)) || (a.titre || '').localeCompare(b.titre || '', 'fr'));
  return `<header class="entete"><h1>Tutos</h1><div class="entete-actions"><button class="btn principal" data-a="aller" data-h="tuto-edit/nouveau">+ Nouveau tuto</button></div></header>
    ${E.tutos.length ? `<div class="filtres"><input type="search" class="recherche" placeholder="Rechercher un point, une technique…" data-filtre-tuto="q" value="${esc(f.q)}">
      <div class="filtres-ligne"><button class="puce ${!f.cat ? 'on' : ''}" data-a="filtre-cat" data-v="">Tous</button>${cats.map(c => `<button class="puce ${f.cat === c ? 'on' : ''}" data-a="filtre-cat" data-v="${esc(c)}">${esc(c)}</button>`).join('')}</div></div>` : ''}
    <div class="grille">${l.map(t => {
      const yt = (t.liens || []).filter(x => TUTOS.idYoutube(x.url));
      return `<div class="carte tuto-carte" data-a="aller" data-h="tuto/${t.id}">
        ${yt.length ? `<img class="couverture" src="https://i.ytimg.com/vi/${TUTOS.idYoutube(yt[0].url)}/mqdefault.jpg" alt="" onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'couverture',textContent:'🎬'}))">` : `<div class="couverture">${(t.videos || []).length ? '🎥' : '📖'}</div>`}
        <div class="pc-corps"><div class="pc-titre">${esc(t.titre)}</div>
        <div class="pc-badges">${t.categorie ? `<span class="badge">${esc(t.categorie)}</span>` : ''}${t.methode ? `<span class="badge">${esc(t.methode)}</span>` : ''}</div>
        <div class="doux petit">${yt.length ? `▶︎ ${yt.length} YouTube ` : ''}${(t.videos || []).length ? `🎥 ${t.videos.length} perso ` : ''}${!yt.length && !(t.videos || []).length ? 'Pas encore de vidéo' : ''}</div></div></div>`;
    }).join('') || `<div class="carte vide-msg">${E.tutos.length ? 'Aucun tuto ne correspond.' : `Ta bibliothèque de tutos est vide.<br>Commence avec les tutos de base (montage, côtes, surjet, jeté…) : il ne restera qu’à ajouter tes vidéos.<br><br><button class="btn principal" data-a="tutos-base">Créer les tutos de base</button>`}</div>`}</div>`;
}

/* ---------------- Contenu d'un tuto (page et feuille) ---------------- */
function contenuTuto(t) {
  const liens = (t.liens || []).map((x, k) => {
    const id = TUTOS.idYoutube(x.url);
    if (id) {
      const start = TUTOS.debutYoutube(x.url);
      return `<div class="video-yt" data-yt="${id}" data-start="${start}"><div class="yt-titre"><b>▶︎ ${esc(x.titre || 'Vidéo YouTube')}</b></div>
        <button class="yt-apercu" data-a="yt-lire" aria-label="Lire"><img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="" onerror="this.style.display='none'"><span class="yt-play">▶︎</span></button>
        <a class="btn petit" href="${esc(x.url)}" target="_blank" rel="noopener">Ouvrir dans YouTube</a></div>`;
    }
    return `<div class="lien-tuto"><a class="btn" href="${esc(x.url)}" target="_blank" rel="noopener">🔗 ${esc(x.titre || x.url)}</a></div>`;
  }).join('');
  const videos = (t.videos || []).map(v => `<div class="video-perso"><div class="yt-titre"><b>🎥 ${esc(v.nom || 'Ma vidéo')}</b> <span class="doux petit">${v.taille ? fmtTaille(v.taille) : ''}</span></div>
    <video controls playsinline preload="metadata" data-video="${esc(v.id)}"></video>
    <div class="video-absente" hidden>Cette vidéo n’est pas sur cet iPad (elle n’est pas incluse dans la sauvegarde). Modifie le tuto pour la réimporter.</div>
    <button class="btn petit" data-a="exporter-video" data-id="${esc(v.id)}" data-nom="${esc(v.nom || 'video')}">📤 Exporter la vidéo</button></div>`).join('');
  return `${t.explication ? `<p class="pre grand-texte">${esc(t.explication)}</p>` : ''}
    ${t.methode ? `<p><b>Méthode :</b> ${esc(t.methode)}</p>` : ''}
    ${videos}${liens}
    ${!videos && !liens ? `<p class="doux">Pas encore de vidéo pour ce tuto.</p>` : ''}
    <div class="ligne-boutons"><a class="btn petit" href="${TUTOS.rechercheYoutube(t.titre)}" target="_blank" rel="noopener">🔎 Chercher « ${esc(t.titre)} » sur YouTube</a></div>`;
}

function vTuto(id) {
  const t = tuto(id);
  if (!t) return `<div class="carte vide-msg">Tuto introuvable.<br><button class="btn" data-a="aller" data-h="tutos">Retour</button></div>`;
  const usages = [];
  E.patrons.forEach(p => (p.points || []).forEach(pt => { if (tutosPourPoint(pt).includes(t)) usages.push({ p, nom: pt.nom }); }));
  E.patrons.forEach(p => Object.entries(p.liensTutos || {}).forEach(([cle, ids]) => { if (ids.includes(t.id)) usages.push({ p, nom: 'étape ' + cle.split('/')[1] }); }));
  return `<header class="entete"><button class="retour" data-a="aller" data-h="tutos">‹ Tutos</button><h1>${esc(t.titre)}</h1>
      <button class="btn" data-a="aller" data-h="tuto-edit/${t.id}">✏️ Modifier</button></header>
    <div class="pc-badges">${t.categorie ? `<span class="badge">${esc(t.categorie)}</span>` : ''}</div>
    <div class="carte">${contenuTuto(t)}</div>
    <div class="carte"><h3>Relié automatiquement à</h3>
      <p class="doux">Mots-clés : ${esc(TUTOS.motsCles(t).join(', '))}. Le tuto apparaît dans le mode tricot dès qu’un de ces mots est dans une instruction ou un point.</p>
      ${usages.length ? usages.map(u => `<div class="ligne-projet"><span><b>${esc(u.p.titre)}</b> · ${esc(u.nom)}</span><button class="btn petit" data-a="aller" data-h="patron/${u.p.id}/points">Voir</button></div>`).join('') : '<p class="doux">Aucun point de tes patrons pour l’instant.</p>'}</div>
    <div class="actions-bas"><button class="btn danger" data-a="suppr-tuto" data-id="${t.id}">Supprimer ce tuto</button></div>`;
}

async function hydraterVideos(racine = document) {
  for (const v of $$('video[data-video]', racine)) {
    const id = v.dataset.video;
    if (!videoCache.has(id)) {
      const rec = await DB.get('videos', id);
      videoCache.set(id, rec && rec.blob ? URL.createObjectURL(rec.blob) : '');
    }
    const url = videoCache.get(id);
    if (url) v.src = url;
    else { v.hidden = true; const abs = v.parentElement.querySelector('.video-absente'); if (abs) abs.hidden = false; }
  }
}

/* ---------------- Formulaire ---------------- */
function vTutoEdit(id) {
  const cle = 'tuto:' + id;
  if (E.brouillonId !== cle) {
    const src = id === 'nouveau' ? { id: uid('tut'), titre: '', categorie: 'Point', methode: '', motsCles: [], explication: '', liens: [], videos: [] } : tuto(id);
    if (!src) return `<div class="carte vide-msg">Tuto introuvable.</div>`;
    E.brouillon = clone(src); E.brouillonId = cle; E.videosAjoutees = []; E.videosRetirees = [];
  }
  const b = E.brouillon;
  b.liens = b.liens || []; b.videos = b.videos || [];
  return `<header class="entete"><button class="retour" data-a="annuler-fiche">‹ Annuler</button><h1>${id === 'nouveau' ? 'Nouveau tuto' : 'Modifier le tuto'}</h1>
      <button class="btn principal" data-a="enregistrer-tuto">Enregistrer</button></header>
    <section class="carte"><div class="grille-champs">
      ${champ('Titre', 'titre', { ph: 'Surjet simple' })}${selectChamp('Catégorie', 'categorie', TUTOS.CATEGORIES, { vide: false })}
      ${champ('Méthode (facultatif)', 'methode', { ph: 'continentale, à l’anglaise…' })}</div>
      ${champ('Mots-clés pour relier le tuto aux patrons (séparés par des virgules)', 'motsCles', { kind: 'virgules', ph: 'surjet, surjet simple', aide: 'Le titre compte aussi comme mot-clé. Exemple : « 2 m. ens. » relie toutes les instructions qui contiennent « 2 m. ens. ».' })}
      ${champ('Explication', 'explication', { zone: true, rows: 4 })}</section>
    <section class="carte"><h2>Vidéos YouTube et liens</h2>
      ${b.liens.map((x, k) => `<div class="elem">${outilsElem('liens.' + k, 'Lien ' + (k + 1))}<div class="grille-champs">
        ${champ('Adresse (copiée depuis YouTube : Partager > Copier le lien)', `liens.${k}.url`, { ph: 'https://youtu.be/…' })}${champ('Titre', `liens.${k}.titre`, { ph: 'Ma méthode préférée' })}</div></div>`).join('')}
      <button class="btn petit ajout" data-a="tuto-lien-ajout">+ Ajouter un lien</button></section>
    <section class="carte"><h2>Mes vidéos</h2>
      <p class="doux">Filme-toi ou choisis une vidéo de ta photothèque. Elle est gardée dans l’app, sur l’iPad. ⚠️ Les vidéos ne sont pas dans la sauvegarde (trop lourdes) : garde l’original dans Photos, ou exporte-la depuis le tuto.</p>
      ${b.videos.map((v, k) => `<div class="elem"><div class="elem-tete"><b>🎥 ${esc(v.nom || 'Vidéo')}</b><span class="doux petit">${v.taille ? fmtTaille(v.taille) : ''}</span>
        <button class="btn-icone petit danger" data-a="tuto-video-suppr" data-k="${k}" aria-label="Retirer">✕</button></div>
        <label class="champ"><span>Nom</span><input data-path="videos.${k}.nom" value="${esc(v.nom || '')}"></label></div>`).join('')}
      <button class="btn" data-a="tuto-video-ajout">🎥 Ajouter une vidéo</button></section>
    <div class="actions-bas"><button class="btn principal large" data-a="enregistrer-tuto">Enregistrer le tuto</button></div>`;
}

/* ---------------- Feuille « Tutos » du mode tricot ---------------- */
function feuilleTutosEtape(c) {
  const { manuels, auto } = tutosPourEtape(c.p, c.et, c.cle, c.pr.tailleIndex);
  const bloc = (t, manuel) => `<details class="carte"><summary><b>🎬 ${esc(t.titre)}</b>${manuel ? ' <span class="badge">relié à cette étape</span>' : ''}</summary>${contenuTuto(t)}
    ${manuel ? `<button class="btn petit danger" data-a="delier-tuto" data-id="${esc(t.id)}">Retirer de cette étape</button>` : ''}</details>`;
  const autres = E.tutos.filter(t => !manuels.includes(t) && !auto.includes(t));
  feuille('Tutos pour cette étape', `${manuels.map(t => bloc(t, true)).join('')}${auto.map(t => bloc(t, false)).join('')}
    ${!manuels.length && !auto.length ? `<p class="doux">Aucun tuto ne correspond à cette étape.${E.tutos.length ? '' : ' Crée tes tutos dans l’onglet Tutos.'}</p>` : ''}
    ${autres.length ? `<label class="champ"><span>Relier un autre tuto à cette étape</span><select data-lier-tuto="1"><option value="">—</option>${autres.map(t => `<option value="${t.id}">${esc(t.titre)}</option>`).join('')}</select></label>` : ''}`);
  const fe = $('#feuille'); if (fe) hydraterVideos(fe);
}

/* ---------------- Actions ---------------- */
const ACTIONS_TUTOS = {
  'filtre-cat': el => { E.filtresTuto.cat = el.dataset.v; rendreSansBouger(); },
  'voir-tuto': el => {
    const t = tuto(el.dataset.id); if (!t) return;
    feuille(t.titre, contenuTuto(t));
    hydraterVideos($('#feuille'));
  },
  'yt-lire': el => {
    const box = el.closest('[data-yt]');
    if (!navigator.onLine) return toast('Pas de connexion : la vidéo YouTube ne peut pas se lire hors ligne');
    el.outerHTML = `<div class="yt-cadre"><iframe src="https://www.youtube-nocookie.com/embed/${box.dataset.yt}?autoplay=1&playsinline=1&rel=0${Number(box.dataset.start) ? '&start=' + box.dataset.start : ''}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen title="Vidéo"></iframe></div>`;
  },
  'tutos-base': async () => {
    for (const b of TUTOS.BASE) await sauverTuto(Object.assign({ id: uid('tut'), methode: '', liens: [], videos: [], ajouteLe: maintenant() }, clone(b)));
    toast(TUTOS.BASE.length + ' tutos créés : ajoute tes vidéos !'); rendreSansBouger();
  },
  'tuto-lien-ajout': () => { E.brouillon.liens.push({ url: '', titre: '' }); rendreSansBouger(); },
  'tuto-video-ajout': async () => {
    const fs = await choisirFichiers({ accept: 'video/*' }); if (!fs.length) return;
    const f = fs[0];
    toast('Enregistrement de la vidéo…');
    const id = uid('vid');
    try {
      await DB.mettre('videos', { id, blob: f, nom: f.name, type: f.type, taille: f.size, date: maintenant() });
    } catch (e) { return toast('Impossible d’enregistrer la vidéo (espace insuffisant ?)'); }
    E.videosAjoutees = (E.videosAjoutees || []).concat(id);
    E.brouillon.videos.push({ id, nom: (f.name || 'Ma vidéo').replace(/\.[a-z0-9]+$/i, ''), taille: f.size, type: f.type });
    rendreSansBouger();
  },
  'tuto-video-suppr': el => {
    if (!confirm('Retirer cette vidéo du tuto ?')) return;
    const [v] = E.brouillon.videos.splice(Number(el.dataset.k), 1);
    E.videosRetirees = (E.videosRetirees || []).concat(v.id);
    rendreSansBouger();
  },
  'enregistrer-tuto': async () => {
    const b = E.brouillon;
    if (!String(b.titre || '').trim()) return toast('Donne un titre au tuto');
    b.liens = b.liens.filter(x => String(x.url || '').trim());
    const mauvais = b.liens.find(x => !/^https?:\/\//i.test(x.url.trim()));
    if (mauvais) return toast('Un lien doit commencer par https://');
    if (!tuto(b.id)) b.ajouteLe = maintenant();
    await sauverTuto(clone(b));
    for (const v of E.videosRetirees || []) { await DB.suppr('videos', v); if (videoCache.get(v)) URL.revokeObjectURL(videoCache.get(v)); videoCache.delete(v); }
    E.brouillon = null; E.brouillonId = null; E.videosAjoutees = []; E.videosRetirees = [];
    toast('Tuto enregistré'); aller('tuto/' + b.id);
  },
  'suppr-tuto': async el => {
    const t = tuto(el.dataset.id);
    if (!confirm(`Supprimer le tuto « ${t.titre} » et ses vidéos personnelles ?`)) return;
    for (const v of t.videos || []) { await DB.suppr('videos', v.id); videoCache.delete(v.id); }
    for (const p of E.patrons) {
      let modif = false;
      Object.keys(p.liensTutos || {}).forEach(k => { const l = p.liensTutos[k].filter(x => x !== t.id); if (l.length !== p.liensTutos[k].length) { p.liensTutos[k] = l; modif = true; } });
      if (modif) await sauverPatron(p);
    }
    await DB.suppr('tutos', t.id); E.tutos = E.tutos.filter(x => x.id !== t.id);
    toast('Tuto supprimé'); aller('tutos');
  },
  'exporter-video': async el => {
    const rec = await DB.get('videos', el.dataset.id);
    if (!rec) return toast('Vidéo absente de cet iPad');
    const ext = (rec.type || '').includes('quicktime') ? '.mov' : (rec.type || '').includes('mp4') ? '.mp4' : '';
    await partagerFichier(new File([rec.blob], (el.dataset.nom || 'video').replace(/[\\/:*?"<>|]/g, '-') + ext, { type: rec.type || 'video/mp4' }));
  },
  't-tutos': () => feuilleTutosEtape(contexteTricot()),
  'delier-tuto': async el => {
    const c = contexteTricot();
    c.p.liensTutos = c.p.liensTutos || {};
    c.p.liensTutos[c.cle] = (c.p.liensTutos[c.cle] || []).filter(x => x !== el.dataset.id);
    await sauverPatron(c.p); feuilleTutosEtape(contexteTricot()); rendreFond();
  }
};

/* Met à jour l'écran derrière une feuille ouverte (compteur de tutos) sans la fermer */
async function rendreFond() {
  const f = $('#feuille');
  if (f) f.remove();
  await rendreSansBouger();
  if (f) document.body.appendChild(f);
}
