'use strict';
/* V3 : bibliothèque intégrée, catégories, journal, outils et aide au tricot.
   Aucune donnée existante n'est remplacée. */
const V3 = {
  async chargerBibliotheque() {
    if (await DB.reglage('bibliothequeV3', false)) return;
    let inclus;
    try { const r = await fetch('patrons-inclus.json'); if (!r.ok) throw Error('Catalogue indisponible'); inclus = await r.json(); }
    catch (e) { console.warn('Bibliothèque en attente de connexion :', e); return; }
    const existants = await DB.tout('patrons');
    for (const src of inclus) {
      let p = existants.find(x => x.sourceCle === src.sourceCle || (x.titre || '').toLowerCase() === src.titre.toLowerCase());
      const nouveau = !p;
      if (nouveau) {
        const r = IMPORT.validerPatron(JSON.parse(JSON.stringify(src)));
        if (!r.ok) { console.warn('Patron non intégré', src.titre, r.erreurs); continue; }
        p = r.patron; p.ajouteLe = new Date().toISOString();
      }
      let modifie = nouveau;
      const importerPhoto = async (f, id) => {
        const ancien = await DB.get('photos', id);
        if (ancien) return id;
        const resp = await fetch(f); if (!resp.ok) return null;
        const blob = await resp.blob();
        const data = await new Promise((ok, ko) => { const rd = new FileReader(); rd.onload = () => ok(rd.result); rd.onerror = ko; rd.readAsDataURL(blob); });
        await DB.mettre('photos', { id, data, date: new Date().toISOString() });
        return id;
      };
      const pages = src.pagesFichiers || [];
      if (!p.pagesOriginales || !p.pagesOriginales.length) {
        const ids = [];
        for (let i = 0; i < pages.length; i++) {
          const id = await importerPhoto(pages[i], 'incluse-' + src.sourceCle + '-p' + (i + 1));
          if (id) ids.push(id);
        }
        if (ids.length) { p.pagesOriginales = ids; modifie = true; }
      }
      if (!p.photoModele && src.couvertureFichier) {
        p.photoModele = await importerPhoto(src.couvertureFichier, 'incluse-' + src.sourceCle + '-cover');
        modifie = true;
      }
      if (src.sourceCle === 'bourbon' && (p.diagrammes || []).length && !p.diagrammes[0].photo) {
        p.diagrammes[0].photo = await importerPhoto('bourbon-2.jpg', 'incluse-bourbon-grille'); modifie = true;
      }
      if (src.sourceCle === 'honore' && (p.diagrammes || []).length && !p.diagrammes[0].photo) {
        p.diagrammes[0].photo = await importerPhoto('honore-3.jpg', 'incluse-honore-grille'); modifie = true;
      }
      if (modifie) await DB.mettre('patrons', p);
    }
    const t = await DB.tout('tutos');
    const bases = [
      ['Montage long tail','Montage',['long tail','montage continental'], 'Monter les mailles avec une longueur de fil libre suffisante.', 'https://youtu.be/pH1Q65m3ELU'],
      ['Côtes 1/1','Point',['côtes 1/1','côtes 1x1'], 'Alterner une maille endroit et une maille envers.', 'https://www.youtube.com/watch?v=CfptxQaJLy8'],
      ['Magic loop','Technique',['magic loop'], 'Tricoter une petite circonférence avec une aiguille circulaire à long câble.', 'https://www.youtube.com/watch?v=1Vim0O5KZjU'],
      ['Torsade avec aiguille auxiliaire','Point',['torsade','torsades'], 'Glisser les mailles sur une aiguille auxiliaire devant ou derrière selon le diagramme, puis les tricoter.', 'https://www.youtube.com/watch?v=1ZdC4nq4C8A'],
      ['Raglan et diminutions','Diminution',['raglan','diminution fantaisie'], 'Suivre la fréquence des diminutions selon la taille du patron.', 'https://www.youtube.com/watch?v=RllBI4YyHWM'],
      ['Surjet double','Diminution',['surjet double','dim. double'], 'Une diminution de deux mailles. Vérifier la variante exacte demandée par le patron.', 'https://www.youtube.com/watch?v=-MhFuLFksmc'],
      ['GGT','Diminution',['ggt','glisser glisser tricoter'], 'Glisser deux mailles séparément, puis les tricoter ensemble selon la méthode du patron.', 'https://www.youtube.com/watch?v=VTfL_AfC9YI'],
      ['Deux mailles ensemble','Diminution',['2ensend','2 m ens','2 mailles ensemble'], 'Tricoter deux mailles comme une seule.', 'https://www.youtube.com/watch?v=Spf3gKqpQi8']
    ];
    for (const [titre,categorie,motsCles,explication,url] of bases) {
      if (t.some(x => x.titre.toLowerCase() === titre.toLowerCase())) continue;
      await DB.mettre('tutos', { id:'inclus-'+IMPORT.slug(titre), titre,categorie,motsCles,explication,liens:[{titre:'Tutoriel de technique (à adapter au patron)',url}],videos:[],source:'Bibliothèque V3' });
    }
    await DB.regler('bibliothequeV3', true);
  }
};

const TYPES_CATEGORIES = [['Tous','🧶'],['Bonnet','🧢'],['Pull','🧥'],['Gilet','🪡'],['Écharpe','🧣'],['Châle','🌷'],['Chaussettes','🧦'],['Autre','✨']];
function cartesCategories() {
  const f = E.filtres.type;
  return `<div class="categories">${TYPES_CATEGORIES.map(([t,ico]) => {
    const n = t === 'Tous' ? E.patrons.length : E.patrons.filter(p => t === 'Autre' ? !TYPES_CATEGORIES.some(([x]) => x === p.type) : p.type === t).length;
    return `<button class="categorie ${(!f && t==='Tous') || f===t ? 'on' : ''}" data-a="categorie" data-type="${t==='Tous'?'':t}"><span>${ico}</span><b>${t}</b><small>${n}</small></button>`;
  }).join('')}</div>`;
}
function vJournalV3() {
  const finis = E.projets.filter(p => p.statut === 'terminé').sort((a,b) => (b.dateFin||'').localeCompare(a.dateFin||''));
  return `<header class="entete"><h1>Mes ouvrages terminés</h1></header><p class="doux">Un souvenir de chaque tricot, même si tu refais le même patron plusieurs fois.</p>
    ${finis.length ? `<div class="grille">${finis.map(pr => {
      const p=patron(pr.patronId);
      return `<div class="carte journal-carte">${vignette((pr.journal && pr.journal.photo) || (p && p.photoModele),'couverture')}
      <h3>${esc(pr.nom)}</h3><p class="doux">${esc(pr.taille)} · ${fmtDate(pr.dateDebut)} au ${fmtDate(pr.dateFin)}</p>
      <button class="btn principal large" data-a="aller" data-h="journal-fiche/${pr.id}">Voir mon ouvrage</button></div>`;
    }).join('')}</div>` : `<div class="carte vide-msg">Ton journal se remplira lorsque tu termineras tes projets.</div>`}`;
}
function vJournalFiche(id) {
  const pr=projet(id); if(!pr) return '<div class="carte">Ouvrage introuvable.</div>';
  pr.journal=pr.journal||{}; const j=pr.journal;
  const f=(label,k,zone=false)=>`<label class="champ"><span>${label}</span>${zone?`<textarea data-journal="${k}" rows="3">${esc(j[k]||'')}</textarea>`:`<input data-journal="${k}" value="${esc(j[k]||'')}">`}</label>`;
  return `<header class="entete"><button class="retour" data-a="aller" data-h="journal">‹ Journal</button><h1>${esc(pr.nom)}</h1></header>
    <div class="carte"><p><b>Patron :</b> ${esc((patronDe(pr)||{}).titre||'—')} · taille ${esc(pr.taille)}</p>
    <p>${fmtDate(pr.dateDebut)} → ${fmtDate(pr.dateFin)}</p>
    ${j.photo?`<img class="photo-modele petite" data-photo="${esc(j.photo)}" data-a="voir-photo" data-id="${esc(j.photo)}">`:''}
    <button class="btn" data-a="journal-photo">📷 Photo finale</button>
    ${f('Pour qui ?','destinataire')}${f('Cadeau ou non ?','cadeau')}${f('Note personnelle /5','note')}${f('Laine achetée, magasin, prix','achats',true)}${f('Modifications apportées','modifications',true)}${f('Commentaires et souvenirs','commentaires',true)}
    <button class="btn principal large" data-a="journal-sauver">Enregistrer mon journal</button></div>`;
}
function vOutilsV3() {
  return `<header class="entete"><h1>Mes outils</h1></header>
  <div class="carte"><h3>Convertir cm et rangs</h3><p class="doux">Avec ton échantillon, estime le nombre de rangs nécessaires. Vérifie toujours avec un mètre ruban.</p>
    <div class="grille-champs"><label class="champ"><span>Rangs pour 10 cm</span><input id="outil-ech" type="number" inputmode="decimal" value="20"></label>
    <label class="champ"><span>Hauteur en cm</span><input id="outil-cm" type="number" inputmode="decimal" value="10"></label></div>
    <button class="btn principal" data-a="outil-calc">Calculer</button><p id="outil-resultat" aria-live="polite"></p></div>
  <div class="carte"><h3>Répartir des augmentations</h3><div class="grille-champs"><label class="champ"><span>Mailles du rang</span><input id="outil-mailles" type="number" value="80"></label>
    <label class="champ"><span>Nombre d'augmentations</span><input id="outil-aug" type="number" value="4"></label></div>
    <button class="btn principal" data-a="outil-repartir">Répartir</button><p id="outil-repartition" aria-live="polite"></p></div>
  <div class="carte"><h3>Mini-glossaire</h3>${[['m.','maille'],['rg / r','rang'],['t','tour en tricot circulaire'],['end.','endroit'],['env.','envers'],['ggt','glisser, glisser, tricoter'],['jeté','passer le fil autour de l’aiguille pour créer une maille'],['dim.','diminution'],['augm.','augmentation'],['2ensend','deux mailles ensemble à l’endroit']].map(([k,v])=>`<div class="info"><span>${k}</span><b>${v}</b></div>`).join('')}</div>`;
}
function aideRapideV3() {
  const c=contexteTricot(); if(!c || !c.et) return;
  const ts=tutosPourEtape(c.p,c.et,c.cle,c.pr.tailleIndex);
  const refs=MODELE.refsEtape(c.et,c.pr.tailleIndex,c.p.tailles);
  const points=refs.points.map(id=>(c.p.points||[]).find(x=>x.id===id)).filter(Boolean);
  feuille('Besoin d’aide ?', `<p class="doux">${esc(c.piece.nom)} · ${esc(c.et.titre)}</p>
  <p>Tu peux consulter ces explications sans perdre ta place ni ton compteur.</p>
  ${points.map(pt=>`<details class="carte"><summary>${esc(pt.nom)}</summary><p class="pre">${esc(pt.explication)}</p></details>`).join('')}
  ${[...ts.manuels,...ts.auto].map(t=>puceTuto(t)).join('')}
  ${boutonsPages(c.p,c.et)}
  ${!points.length&&!ts.manuels.length&&!ts.auto.length?'<p class="doux">Pas encore de tuto spécifique. Ouvre la page originale ou cherche une technique dans l’onglet Tutos.</p>':''}`);
}
const ACTIONS_V3={
 'categorie':el=>{E.filtres.type=el.dataset.type; rendreSansBouger();},
 'journal-photo':async()=>{const pr=projet(route()[1]); const fs=await choisirFichiers(); if(!fs.length)return; const [id]=await enregistrerPhotos(fs,1200);pr.journal=pr.journal||{};pr.journal.photo=id;await sauverProjet(pr);rendreSansBouger();},
 'journal-sauver':async()=>{const pr=projet(route()[1]);pr.journal=pr.journal||{};$$('[data-journal]').forEach(x=>pr.journal[x.dataset.journal]=x.value);await sauverProjet(pr);toast('Journal enregistré');rendreSansBouger();},
 'outil-calc':()=>{const e=Number($('#outil-ech').value),cm=Number($('#outil-cm').value);$('#outil-resultat').textContent=e>0&&cm>=0&&isFinite(e*cm)?`≈ ${Math.round(e*cm/10)} rangs pour ${cm} cm`:'Indique des nombres positifs.';},
 'outil-repartir':()=>{const m=Number($('#outil-mailles').value),a=Number($('#outil-aug').value);$('#outil-repartition').textContent=Number.isInteger(m)&&Number.isInteger(a)&&m>0&&a>0&&a<m?`Répartis ${a} augmentations sur ${m} mailles : environ une augmentation toutes les ${Math.round(m/a)} mailles. Ajuste les intervalles pour équilibrer les bords.`:'Indique un nombre de mailles supérieur au nombre d’augmentations.';},
 'besoin-aide':()=>aideRapideV3()
};
