'use strict';
/* V3.3 : lecture des motifs depuis les diagrammes fournis par Charlotte.
   Le guidage ne modifie jamais les compteurs. */
const GUIDE = (() => {
  const BOURBON_SIMPLE = [
    ['Tricote 4 mailles à l’endroit.', 'Tricote 2 mailles à l’envers.', 'Tricote 4 mailles à l’endroit.', 'Tricote 2 mailles à l’envers.'],
    ['Tricote 4 mailles à l’endroit.', 'Tricote 2 mailles à l’envers.', 'Tricote 4 mailles à l’endroit.', 'Tricote 2 mailles à l’envers.'],
    ['Tricote 4 mailles à l’endroit.', 'Tricote 2 mailles à l’envers.', 'Tricote 4 mailles à l’endroit.', 'Tricote 2 mailles à l’envers.'],
    ['Fais une torsade sur 4 mailles : place 2 mailles sur l’aiguille auxiliaire devant le travail, tricote les 2 suivantes à l’endroit, puis les 2 en attente à l’endroit.', 'Tricote 2 mailles à l’envers.', 'Fais une deuxième torsade sur 4 mailles, de la même façon.', 'Tricote 2 mailles à l’envers.'],
    ['Tricote 4 mailles à l’endroit.', 'Tricote 2 mailles à l’envers.', 'Tricote 4 mailles à l’endroit.', 'Tricote 2 mailles à l’envers.'],
    ['Tricote 4 mailles à l’endroit.', 'Tricote 2 mailles à l’envers.', 'Tricote 4 mailles à l’endroit.', 'Tricote 2 mailles à l’envers.'],
    ['Tricote 4 mailles à l’endroit.', 'Tricote 2 mailles à l’envers.', 'Tricote 4 mailles à l’endroit.', 'Tricote 2 mailles à l’envers.'],
    ['Fais une torsade sur 4 mailles : place 2 mailles sur l’aiguille auxiliaire devant le travail, tricote les 2 suivantes à l’endroit, puis les 2 en attente à l’endroit.', 'Tricote 2 mailles à l’envers.', 'Fais une deuxième torsade sur 4 mailles, de la même façon.', 'Tricote 2 mailles à l’envers.']
  ];
  function contexte(c) {
    if (!c || !c.et || !c.et.motif || !c.pr) return null;
    const n = Number(c.et.motif.rangs);
    if (!Number.isInteger(n) || n < 1) return null;
    const b = c.p.sourceCle === 'bourbon' || /bourbon/i.test(c.p.titre || '');
    const h = c.p.sourceCle === 'honore' || /honor[eé]e/i.test(c.p.titre || '');
    const idx = c.pr.tailleIndex;
    const fait = Math.max(0, Number(c.st.rangs) || 0);
    if (b && c.et.id === 'corps') {
      const cycles = Number(MODELE.valeurPour([3,4,5],idx));
      const fois = Number(MODELE.valeurPour([9,10,11],idx));
      const total = cycles * 8 + 4;
      const miseEnPlace = fait === 0;
      const num = Math.min(Math.max(1,fait),total);
      return { b,h,n,fait,miseEnPlace,num,rg:(num-1)%8+1,cycle:Math.floor((num-1)/8)+1,cycles,fois,total,termine:fait>total };
    }
    return {b,h,n,fait,rg:MODELE.motifRang(c.pp.motif || 0,n),total:null};
  }
  const ol = items => `<ol class="guide-etapes">${items.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`;
  function actions(c,g) {
    if (g.b && c.et.id === 'corps') {
      if (g.miseEnPlace) return ['Avec les aiguilles circulaires de 4 mm, tricote 4 mailles endroit, puis 2 mailles envers.', 'Répète ce groupe sur tout le tour. Pour ta taille, il y a '+(g.fois*2)+' groupes de 6 mailles.', 'Quand ce tour est fini, appuie sur « +1 rang ». Le prochain sera le rang 1 du diagramme.'];
      if (g.termine) return ['Tu as terminé les '+g.total+' rangs du motif. Passe aux diminutions après avoir vérifié ton ouvrage.'];
      return [...BOURBON_SIMPLE[g.rg-1], 'Répète ce groupe de 12 mailles '+g.fois+' fois sur tout le tour.', 'Quand le tour est terminé, appuie sur « +1 rang ».'];
    }
    if (g.h) {
      const impair=g.rg%2===1;
      return [
        `Tu travailles le rang ${g.rg} du panneau ajouré de 34 mailles, ${impair?'sur l’endroit':'sur l’envers'} du travail.`,
        impair?'Lis le diagramme de droite à gauche.':'Lis le diagramme de gauche à droite.',
        impair?'Les cases vides sont des mailles endroit. Les cercles indiquent des jetés ; les symboles de diminution sont détaillés dans la légende.':'Sur l’envers, les cases vides correspondent à des mailles envers. Vérifie le diagramme avant de commencer.',
        'Ne fais un jeté que s’il est indiqué et compensé par une diminution, comme le précise le patron.',
        'Les positions exactes des jetés et diminutions ne sont pas entièrement transcrites : consulte la photo agrandie pour ce rang.'
      ];
    }
    return [`Lis le rang ${g.rg} du diagramme original.`, 'Suis la légende et vérifie le sens de lecture.'];
  }
  function grille(c,g) {
    const img=g.b?'bourbon-grille.jpg':g.h?'honore-grille.jpg':null;
    if (!img) return '';
    const num=g.miseEnPlace?'mise en place':g.rg;
    return `<details class="guide-grille"><summary>▦ Voir la grille originale agrandie · ${esc(num)}</summary>
      <div class="guide-zoom"><img src="${img}" alt="Diagramme original du patron" loading="lazy"></div>
      <p class="doux petit">Repère le rang ${esc(num)} dans la grille. Tu peux aussi ouvrir la page complète du patron.</p></details>`;
  }
  function panneau(c) {
    const g=contexte(c); if(!g || (!g.b && !g.h)) return '';
    const actionsDuRang=actions(c,g);
    const titre=g.b ? (g.miseEnPlace?'Tour de mise en place':g.termine?'Motif terminé':`Tour ${g.num} sur ${g.total}`) : `Rang ${g.rg} sur 14 du motif`;
    const sous=g.b?(g.miseEnPlace?'Avant les torsades':g.termine?'Prête pour les diminutions':`Cycle ${g.cycle}/${g.cycles}${g.cycle>g.cycles?' · derniers rangs 1 à 4':''} · grille ${g.rg}/8 · ${g.fois} motifs de 12 mailles`):'Panneau ajouré de 34 mailles · aller-retour';
    return `<section class="carte guide-carte"><div class="guide-head"><span class="badge">Mon rang expliqué</span><b>${esc(titre)}</b></div>
      <p class="doux">${esc(sous)}</p>${ol(actionsDuRang)}
      ${g.h?'<div class="bandeau guide-avertissement">⚠️ Pour HONORÉE, le placement exact des jetés et diminutions doit encore être vérifié sur la grille. Ce guide ne remplace pas le diagramme.</div>':''}
      ${grille(c,g)}
      <div class="ligne-boutons"><button class="btn petit" data-a="guide-pas">✨ Geste par geste</button><button class="btn petit" data-a="besoin-aide">💡 Besoin d’aide ?</button></div>
      <p class="doux petit">Le gros bouton « +1 rang » reste ton seul compteur. Reviens avec « −1 » si nécessaire.</p></section>`;
  }
  function pas(c) {
    const g=contexte(c);if(!g)return;
    feuille('Geste par geste', `<p class="doux">${g.b?'Bonnet Bourbon':'Pull HONORÉE'} · ${g.miseEnPlace?'mise en place':'rang '+g.rg}</p>
      <p>Coche les gestes à mesure que tu les fais. Ces coches sont temporaires et ne changent pas ton compteur.</p>
      <div class="guide-checks">${actions(c,g).map((x,i)=>`<label><input type="checkbox"><span><b>${i+1}.</b> ${esc(x)}</span></label>`).join('')}</div>
      ${grille(c,g)}<p class="doux">Ferme cette fenêtre, puis touche « +1 rang » lorsque tout le rang est terminé.</p>`);
  }
  return {contexte,panneau,pas,BOURBON_SIMPLE};
})();
