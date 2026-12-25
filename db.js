'use strict';
/* =========================================================
   Tricot – db.js
   Stockage local sur l'iPad (IndexedDB) + migrations du format.
   ========================================================= */

const APP_VERSION = '3.1.0';      // version de l'application
const SCHEMA_DONNEES = 2;         // version du format des données
const DB_NOM = 'tricot';
const DB_VERSION_IDB = 2;         // structure technique de la base (magasins)
const MAGASINS = ['patrons', 'projets', 'photos', 'reglages', 'secours', 'laines', 'materiel', 'tutos', 'videos'];
/* Les vidéos personnelles ne sont PAS dans la sauvegarde principale (trop lourdes) :
   elles s'exportent une par une depuis leur tuto. */
const MAGASINS_SAUVEGARDE = ['patrons', 'projets', 'photos', 'reglages', 'laines', 'materiel', 'tutos'];

/* Migrations du format des données.
   Quand le format change (SCHEMA_DONNEES passe de 1 à 2), on ajoute ici :
     2: (d) => { ...transformer d.patrons, d.projets... ; return d; }
   La même fonction sert pour la base de l'iPad ET pour les anciennes sauvegardes. */
const MIGRATIONS = {
  /* V1 -> V2 : stock de laine, matériel et tutos (nouveaux), réservations de laine dans les projets */
  2: (d) => {
    d.laines = d.laines || [];
    d.materiel = d.materiel || [];
    d.tutos = d.tutos || [];
    (d.projets || []).forEach(p => { if (!Array.isArray(p.laines)) p.laines = []; });
    return d;
  }
};

function migrerDonnees(d, depuis) {
  let v = depuis || 1;
  if (v > SCHEMA_DONNEES) {
    throw new Error('Ces données viennent d’une version plus récente de l’app (format ' + v + '). Mets d’abord l’app à jour.');
  }
  while (v < SCHEMA_DONNEES) {
    const f = MIGRATIONS[v + 1];
    if (!f) throw new Error('Migration manquante vers le format ' + (v + 1));
    d = f(d);
    v++;
  }
  d.schemaDonnees = v;
  return d;
}

const DB = {
  db: null,

  ouvrir() {
    return new Promise((ok, ko) => {
      const r = indexedDB.open(DB_NOM, DB_VERSION_IDB);
      r.onupgradeneeded = () => {
        const db = r.result;
        MAGASINS.forEach(s => {
          if (!db.objectStoreNames.contains(s)) db.createObjectStore(s, { keyPath: 'id' });
        });
      };
      r.onsuccess = () => { this.db = r.result; ok(r.result); };
      r.onerror = () => ko(r.error);
      r.onblocked = () => ko(new Error('Base bloquée : ferme les autres fenêtres de l’app.'));
    });
  },

  _req(magasin, mode, fn) {
    return new Promise((ok, ko) => {
      const tx = this.db.transaction(magasin, mode);
      const req = fn(tx.objectStore(magasin));
      tx.oncomplete = () => ok(req ? req.result : undefined);
      tx.onerror = () => ko(tx.error);
      tx.onabort = () => ko(tx.error || new Error('Écriture annulée (espace plein ?)'));
    });
  },
  get(s, id) { return this._req(s, 'readonly', st => st.get(id)); },
  tout(s) { return this._req(s, 'readonly', st => st.getAll()); },
  mettre(s, o) { return this._req(s, 'readwrite', st => st.put(o)); },
  suppr(s, id) { return this._req(s, 'readwrite', st => st.delete(id)); },
  vider(s) { return this._req(s, 'readwrite', st => st.clear()); },
  mettreTous(s, liste) {
    return new Promise((ok, ko) => {
      const tx = this.db.transaction(s, 'readwrite');
      const st = tx.objectStore(s);
      (liste || []).forEach(o => st.put(o));
      tx.oncomplete = () => ok();
      tx.onerror = () => ko(tx.error);
      tx.onabort = () => ko(tx.error || new Error('Écriture annulée'));
    });
  },

  async reglage(k, def) { const r = await this.get('reglages', k); return r ? r.valeur : def; },
  regler(k, v) { return this.mettre('reglages', { id: k, valeur: v }); },

  async lireTout() {
    const d = {};
    for (const s of MAGASINS_SAUVEGARDE) d[s] = await this.tout(s);
    return d;
  },
  async ecrireTout(d) {
    for (const s of MAGASINS_SAUVEGARDE) {
      await this.vider(s);
      await this.mettreTous(s, d[s] || []);
    }
  },

  async init() {
    await this.ouvrir();
    await this.migrer();
    try { if (navigator.storage && navigator.storage.persist) await navigator.storage.persist(); } catch (e) { /* facultatif */ }
  },

  /* Au démarrage : si les données sont dans un ancien format, on garde
     une copie de secours puis on les convertit. */
  async migrer() {
    const v = await this.reglage('schemaDonnees', null);
    if (v === null) { await this.regler('schemaDonnees', SCHEMA_DONNEES); return; }
    if (v >= SCHEMA_DONNEES) return;
    const d = await this.lireTout();
    await this.mettre('secours', { id: 'avant-migration-v' + v + '-' + Date.now(), date: new Date().toISOString(), schemaDonnees: v, donnees: d });
    const d2 = migrerDonnees(d, v);
    await this.ecrireTout(d2);
    await this.regler('schemaDonnees', SCHEMA_DONNEES);
  }
};

if (typeof module !== 'undefined') module.exports = { APP_VERSION, SCHEMA_DONNEES, migrerDonnees, MIGRATIONS };
