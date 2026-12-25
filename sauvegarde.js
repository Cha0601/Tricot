'use strict';
/* =========================================================
   Tricot – sauvegarde.js
   Sauvegarde complète (photos comprises) dans un fichier .json
   et restauration depuis ce fichier.
   ========================================================= */

const SAUVEGARDE = {
  async creerFichier() {
    const d = await DB.lireTout();
    const obj = {
      format: 'tricot-sauvegarde',
      versionApp: APP_VERSION,
      schemaDonnees: SCHEMA_DONNEES,
      date: new Date().toISOString(),
      patrons: d.patrons, projets: d.projets, photos: d.photos,
      laines: d.laines, materiel: d.materiel, tutos: d.tutos,
      reglages: d.reglages.filter(r => r.id !== 'schemaDonnees')
    };
    const texte = JSON.stringify(obj);
    const nom = 'tricot-sauvegarde-' + new Date().toISOString().slice(0, 16).replace('T', '-').replace(':', 'h') + '.json';
    return { fichier: new File([texte], nom, { type: 'application/json' }), taille: texte.length, resume: this.resume(obj) };
  },

  resume(obj) {
    return {
      date: obj.date, versionApp: obj.versionApp,
      patrons: (obj.patrons || []).length, projets: (obj.projets || []).length, photos: (obj.photos || []).length,
      laines: (obj.laines || []).length, materiel: (obj.materiel || []).length, tutos: (obj.tutos || []).length
    };
  },

  /* Lit et vérifie un fichier de sauvegarde. Renvoie l'objet prêt à restaurer. */
  analyser(texte) {
    let obj;
    try { obj = JSON.parse(texte); } catch (e) { throw new Error('Ce fichier n’est pas une sauvegarde lisible.'); }
    if (!obj || obj.format !== 'tricot-sauvegarde') throw new Error('Ce fichier n’est pas une sauvegarde de l’app Tricot.');
    const d = migrerDonnees({ patrons: obj.patrons || [], projets: obj.projets || [], photos: obj.photos || [], reglages: obj.reglages || [],
      laines: obj.laines || [], materiel: obj.materiel || [], tutos: obj.tutos || [] }, obj.schemaDonnees || 1);
    return { donnees: d, resume: this.resume(obj) };
  },

  async restaurer(donnees) {
    await DB.ecrireTout(donnees);
    await DB.regler('schemaDonnees', SCHEMA_DONNEES);
  }
};
