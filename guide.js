'use strict';
/* V3.2: instructions guidees. Ne jamais inventer une maille absente de la grille. */
const GUIDE = (() => {
 const bourbon = [
  ['4 mailles endroit, 2 mailles envers, 4 mailles endroit, 2 mailles envers.'],
  ['4 mailles endroit, 2 mailles envers, 4 mailles endroit, 2 mailles envers.'],
  ['4 mailles endroit, 2 mailles envers, 4 mailles endroit, 2 mailles envers.'],
  ['4 mailles endroit, 2 mailles envers, une torsade de 4 mailles vers la gauche (2 mailles en attente devant, 2 endroit, puis 2 endroit de l’aiguille auxiliaire), 2 mailles envers.'],
  ['4 mailles endroit, 2 mailles envers, 4 mailles endroit, 2 mailles envers.'],
  ['4 mailles endroit, 2 mailles envers, 4 mailles endroit, 2 mailles envers.'],
  ['4 mailles endroit, 2 mailles envers, 4 mailles endroit, 2 mailles envers.'],
  ['4 mailles endroit, 2 mailles envers, une torsade de 4 mailles vers la gauche (2 mailles en attente devant, 2 endroit, puis 2 endroit de l’aiguille auxiliaire), 2 mailles envers.']
 ];
 // Les textes de la grille Bourbon sont des aides de lecture a verifier sur la photo.
 function contexte(c) {
  if (!c || !c.et || !c.et.motif) return null;
  const n = Number(c.et.motif.rangs); if (!n) return null;
  const r = MODELE.motifRang(c.pp.motif || 0,n);
  const isB = c.p.sourceCle === 'bourbon' || /bourbon/i.test(c.p.titre);
  const isH = c.p.sourceCle === 'honore' || /honor[eé]e/i.test(c.p.titre);
  const total = isB && c.et.id === 'corps' ? (Number(MODELE.valeurPour([3,4,5],c.pr.tailleIndex))*8+4) : null;
  const nombre = isB ? Number(MODELE.valeurPour([9,10,11],c.pr.tailleIndex)) : null;
  return {n,r,isB,isH,total,nombre,fait:c.st.rangs};
 }
 function panneau(c) {
  const g=contexte(c); if(!g) return '';
  const d=(c.p.diagrammes||[]).find(x=>x.id===c.et.diagramme);
  const page=d&&d.photo ? `<button class="btn petit" data-a="voir-photo" data-id="${esc(d.photo)}">▦ Grille originale</button>` : boutonsPages(c.p,c.et);
  let contenu='';
  if(g.isB && c.et.id==='corps') {
    const i=Math.min(g.fait,Math.max(0,g.total-1));
    const rg=(i%8)+1, repetition=Math.floor(i/8)+1;
    const fini=g.fait>=g.total;
    contenu=`<p class="doux">${fini?'Motif prévu terminé':`Rang ${i+1} sur ${g.total} · passage ${repetition} · rang ${rg}/8 de la grille`}</p>
      <div class="guide-texte">${fini?'Passe à l’étape suivante après vérification.':`<b>Sur les 12 mailles du motif :</b><ol>${bourbon[rg-1].map(x=>`<li>${esc(x)}</li>`).join('')}</ol><p>Répéter la grille <b>${g.nombre} fois</b> sur tout le tour, soit ${g.nombre*12} mailles.</p>`}</div>
      <p class="doux petit">Lecture simplifiée proposée : contrôle la grille originale, notamment les croisements des rangs 4 et 8, avant de tricoter.</p>`;
  } else {
    contenu=`<p><b>Rang ${g.r} sur ${g.n} du motif.</b></p><p>Lis la ligne ${g.r} du diagramme original. ${g.isH?'Pour ce point ajouré tricoté en aller-retour : rang impair de droite à gauche, rang pair de gauche à droite.':'Respecte le sens de lecture indiqué sur le patron.'}</p>
    <p class="doux">Le détail maille par maille de cette grille n’est pas suffisamment vérifié pour être affiché comme une instruction fiable.</p>`;
  }
  return `<section class="carte guide-carte"><div class="guide-head"><span class="badge">Mon rang expliqué</span><b>${g.r}/${g.n}</b></div>${contenu}<div class="ligne-boutons">${page}<button class="btn petit" data-a="guide-pas">✨ Pas à pas</button><button class="btn petit" data-a="besoin-aide">💡 Aide</button></div></section>`;
 }
 function pas(c){const g=contexte(c);if(!g)return;
  if(g.isB&&c.et.id==='corps'){
   const rg=(Math.min(g.fait,g.total-1)%8)+1;
   feuille('Guide du rang '+rg,`<p>Lis chaque geste dans l’ordre. Le groupe de 12 mailles est répété ${g.nombre} fois sur le tour.</p><ol class="guide-texte">${bourbon[rg-1].map(x=>`<li>${esc(x)}</li>`).join('')}</ol><p class="doux">Reviens au tricot et touche « +1 rang » seulement quand tout le tour est terminé.</p>`);
  }else feuille('Lire la grille',`<p>Rang ${g.r} sur ${g.n}. Consulte le diagramme original : les symboles ne sont pas encore transcrits maille par maille avec certitude.</p>${boutonsPages(c.p,c.et)}`);
 }
 return {contexte,panneau,pas};
})();
