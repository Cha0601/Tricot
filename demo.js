'use strict';
/* =========================================================
   Tricot – demo.js
   Patron de démonstration FICTIF (marque et modèle inventés)
   qui reproduit la complexité d'un pull raglan intermédiaire.
   ========================================================= */

const DEMO_PATRON = {
  format: 'tricot-patron',
  versionFormat: 1,
  titre: 'Pull raglan « Noisette » (démo)',
  marque: 'Maison Fictive',
  reference: 'DEMO-01',
  niveau: 'Intermédiaire',
  type: 'Pull',
  tags: ['raglan', 'ajouré', 'démo'],
  tailles: ['36/38', '40/42', '44/46', '48/50', '52/54'],
  valeurs: { montage: [82, 90, 98, 106, 114] },
  materiel: {
    fils: [{ qualite: 'Douceur Mérinos (fil fictif)', composition: '70 % laine mérinos, 30 % acrylique', coloris: 'Noisette', epaisseur: 'DK', metrageParPelote: 125, poidsPelote: 50, pelotes: [9, 10, 11, 12, 13] }],
    aiguilles: ['Aiguilles n°3,5', 'Aiguilles n°4', 'Aiguille circulaire n°3,5 (40 cm) pour l’encolure'],
    accessoires: ['Arrêts de mailles', 'Aiguille à laine']
  },
  echantillons: [
    { point: 'Jersey envers', mailles: 21, rangs: 29, cm: 10, aiguilles: 'n°4', principal: true },
    { point: 'Panneau ajouré (34 m.)', mailles: 34, rangs: null, cm: 13, aiguilles: 'n°4', notes: '34 m. = 13 cm de large' }
  ],
  mesures: [
    { nom: 'Tour de poitrine', valeurs: [92, 100, 108, 116, 124], unite: 'cm' },
    { nom: 'Longueur totale', valeurs: [54, 57, 60, 63, 66], unite: 'cm' },
    { nom: 'Longueur de manche', valeurs: [44, 45, 45, 46, 46], unite: 'cm' }
  ],
  points: [
    { id: 'cotes', nom: 'Côtes 2/2', explication: '*2 m. end., 2 m. env.*, répéter de * à *.\nAu rang suivant, tricoter les mailles comme elles se présentent (end. sur les end., env. sur les env.).' },
    { id: 'jersey-env', nom: 'Jersey envers', explication: 'Sur l’endroit du travail : toutes les m. à l’envers.\nSur l’envers du travail : toutes les m. à l’endroit.' },
    { id: 'ajoure', nom: 'Point fantaisie ajouré (panneau de 34 m.)', explication: 'Suivre le diagramme sur 34 m.\nRangs impairs (endroit) : lire de droite à gauche. Rangs pairs (envers) : lire de gauche à droite.\nRépéter toujours les rangs 1 à 14.' },
    { id: 'dim-raglan', nom: 'Diminutions fantaisie de raglan', explication: 'À droite (début du rang) : 2 m. end., 1 surjet simple (glisser 1 m. à l’end., tricoter la m. suivante à l’end., rabattre la m. glissée sur la m. tricotée).\nÀ gauche (fin du rang) : tricoter jusqu’aux 4 dernières m., 2 m. ens. à l’end., 2 m. end.' },
    { id: 'augm-manche', nom: 'Augmentations de manche', explication: 'À 2 m. de chaque bord : relever le fil entre 2 m. et le tricoter torse (1 augm.).' }
  ],
  diagrammes: [
    { id: 'd-ajoure', nom: 'Diagramme du point ajouré', mailles: 34, rangs: 14, legende: '□ = 1 m. env. sur l’endroit, end. sur l’envers\n○ = 1 jeté\n╱ = 2 m. ens. à l’end.\n╲ = 1 surjet simple', sensLecture: 'Rangs impairs de droite à gauche, rangs pairs de gauche à droite.' }
  ],
  pieces: [
    { id: 'dos', nom: 'Dos', etapes: [
      { id: 'dos-1', titre: 'Bordure en côtes', pages: [1], instructions: [
        { type: 'texte', texte: 'Avec les aig. n°3,5, monter {montage} m.' },
        { type: 'texte', texte: 'Tricoter en côtes 2/2 en commençant et en terminant par 2 m. end.', points: ['cotes'] },
        { type: 'objectif', texte: 'Tricoter 6 cm de côtes.', valeur: 6, unite: 'cm', reference: 'etape' }
      ]},
      { id: 'dos-2', titre: 'Corps', pages: [1], diagramme: 'd-ajoure', motif: { rangs: 14 }, instructions: [
        { type: 'texte', texte: 'Continuer avec les aig. n°4 ainsi : {24|28|32|36|40} m. jersey env., 34 m. point ajouré, {24|28|32|36|40} m. jersey env.', points: ['jersey-env', 'ajoure'], diagramme: 'd-ajoure' },
        { type: 'objectif', texte: 'À {36|37|38|39|40} cm de hauteur totale, former le raglan.', valeur: [36, 37, 38, 39, 40], unite: 'cm', reference: 'piece' }
      ]},
      { id: 'dos-3', titre: 'Raglan', pages: [2], diagramme: 'd-ajoure', motif: { rangs: 14 }, instructions: [
        { type: 'texte', texte: 'Rabattre {3|3|4|4|5} m. au début des 2 rgs suivants.', rangs: 2 },
        { type: 'sequence', texte: 'Répéter {6|7|8|9|10} fois la séquence suivante :', fois: [6, 7, 8, 9, 10], rangsParFois: 4, instructions: [
          { type: 'texte', texte: '1 rg avec 1 dim. fantaisie de chaque côté.', points: ['dim-raglan'] },
          { type: 'texte', texte: '3 rgs sans diminution.' }
        ]},
        { type: 'repetition', texte: 'Puis tous les 2 rgs : {12|13|14|15|16} x 1 dim. fantaisie de chaque côté.', tousLes: 2, fois: [12, 13, 14, 15, 16], points: ['dim-raglan'] },
        { type: 'objectif', texte: 'À {53|56|59|62|65} cm de hauteur totale, il reste {40|44|46|50|52} m.', valeur: [53, 56, 59, 62, 65], unite: 'cm', reference: 'piece' }
      ]},
      { id: 'dos-4', titre: 'Fin du dos', pages: [2], instructions: [
        { type: 'texte', texte: 'Rabattre souplement les {40|44|46|50|52} m. restantes.' }
      ]}
    ]},
    { id: 'devant', nom: 'Devant', etapes: [
      { id: 'dev-1', titre: 'Bordure en côtes', pages: [2], instructions: [
        { type: 'texte', texte: 'Avec les aig. n°3,5, monter {montage} m.' },
        { type: 'texte', texte: 'Tricoter en côtes 2/2 comme pour le dos.', points: ['cotes'] },
        { type: 'objectif', texte: 'Tricoter 6 cm de côtes.', valeur: 6, unite: 'cm', reference: 'etape' }
      ]},
      { id: 'dev-2', titre: 'Corps', pages: [2], diagramme: 'd-ajoure', motif: { rangs: 14 }, instructions: [
        { type: 'texte', texte: 'Continuer comme le dos : {24|28|32|36|40} m. jersey env., 34 m. point ajouré, {24|28|32|36|40} m. jersey env.', points: ['jersey-env', 'ajoure'], diagramme: 'd-ajoure' },
        { type: 'objectif', texte: 'À {36|37|38|39|40} cm de hauteur totale, former le raglan.', valeur: [36, 37, 38, 39, 40], unite: 'cm', reference: 'piece' }
      ]},
      { id: 'dev-3', titre: 'Raglan et encolure', pages: [2, 3], diagramme: 'd-ajoure', motif: { rangs: 14 }, instructions: [
        { type: 'texte', texte: 'Former le raglan comme pour le dos : rabattre {3|3|4|4|5} m. au début des 2 rgs suivants.', rangs: 2 },
        { type: 'sequence', texte: 'Répéter {6|7|8|9|10} fois :', fois: [6, 7, 8, 9, 10], rangsParFois: 4, instructions: [
          { type: 'texte', texte: '1 rg avec 1 dim. fantaisie de chaque côté, 3 rgs sans diminution.', points: ['dim-raglan'] }
        ]},
        { type: 'repetition', texte: 'Puis tous les 2 rgs : {12|13|14|15|16} x 1 dim. fantaisie de chaque côté.', tousLes: 2, fois: [12, 13, 14, 15, 16], points: ['dim-raglan'] },
        { type: 'enMemeTemps', texte: 'EN MÊME TEMPS, former l’encolure :', instructions: [
          { type: 'objectif', texte: 'À {47|50|52|55|57} cm de hauteur totale, commencer l’encolure.', valeur: [47, 50, 52, 55, 57], unite: 'cm', reference: 'piece' },
          { type: 'texte', texte: 'Rabattre les {10|10|12|12|14} m. centrales et terminer chaque côté séparément.' },
          { type: 'texte', texte: 'Côté encolure, rabattre tous les 2 rgs : 3 m. 1 fois, 2 m. 1 fois, puis 1 m. {2|3|3|4|4} fois.' }
        ]},
        { type: 'texte', texte: 'Quand toutes les diminutions sont faites, rabattre les m. restantes.' }
      ]}
    ]},
    { id: 'manche-d', nom: 'Manche droite', etapes: [
      { id: 'md-1', titre: 'Bordure en côtes', pages: [3], instructions: [
        { type: 'texte', texte: 'Avec les aig. n°3,5, monter {42|42|46|46|50} m. et tricoter en côtes 2/2.', points: ['cotes'] },
        { type: 'objectif', texte: 'Tricoter 6 cm de côtes.', valeur: 6, unite: 'cm', reference: 'etape' }
      ]},
      { id: 'md-2', titre: 'Augmentations de manche', pages: [3], instructions: [
        { type: 'texte', texte: 'Continuer avec les aig. n°4 en jersey env.', points: ['jersey-env'] },
        { type: 'variantes', variantes: [
          { tailles: ['36/38', '40/42'], instructions: [
            { type: 'repetition', texte: 'Augmenter 1 m. de chaque côté tous les 8 rgs : 10 x 1 augm.', tousLes: 8, fois: 10, points: ['augm-manche'] }
          ]},
          { tailles: ['44/46', '48/50'], instructions: [
            { type: 'repetition', texte: 'Augmenter 1 m. de chaque côté tous les 6 rgs : 4 x 1 augm.', tousLes: 6, fois: 4, points: ['augm-manche'] },
            { type: 'repetition', texte: 'Puis tous les 8 rgs : 9 x 1 augm.', tousLes: 8, fois: 9, points: ['augm-manche'] }
          ]},
          { tailles: ['52/54'], instructions: [
            { type: 'repetition', texte: 'Augmenter 1 m. de chaque côté tous les 6 rgs : 15 x 1 augm.', tousLes: 6, fois: 15, points: ['augm-manche'] }
          ]}
        ]},
        { type: 'texte', texte: 'On obtient {62|62|72|72|80} m.' },
        { type: 'objectif', texte: 'À {44|45|45|46|46} cm de hauteur totale, former le raglan.', valeur: [44, 45, 45, 46, 46], unite: 'cm', reference: 'piece' }
      ]},
      { id: 'md-3', titre: 'Raglan de la manche droite', pages: [3], instructions: [
        { type: 'texte', texte: 'Rabattre {3|3|4|4|5} m. au début des 2 rgs suivants.', rangs: 2 },
        { type: 'repetition', texte: 'Tous les 2 rgs : {18|18|20|21|23} x 1 dim. fantaisie de chaque côté.', tousLes: 2, fois: [18, 18, 20, 21, 23], points: ['dim-raglan'] },
        { type: 'texte', texte: 'Rabattre les m. restantes. Laisser un long fil du côté droit pour la couture du raglan.' }
      ]}
    ]},
    { id: 'manche-g', nom: 'Manche gauche', miroirDe: 'manche-d', noteMiroir: 'Tricoter comme la manche droite, en sens inverse.' },
    { id: 'encolure', nom: 'Bande d’encolure', etapes: [
      { id: 'enc-1', titre: 'Relever les mailles', pages: [4], instructions: [
        { type: 'texte', texte: 'Faire les coutures des raglans.' },
        { type: 'texte', texte: 'Avec l’aig. circulaire n°3,5, relever {104|108|112|116|120} m. autour de l’encolure et tricoter en rond en côtes 2/2.', points: ['cotes'] },
        { type: 'objectif', texte: 'Tricoter 3 cm.', valeur: 3, unite: 'cm', reference: 'etape' },
        { type: 'texte', texte: 'Rabattre souplement les m. comme elles se présentent.' }
      ]}
    ]},
    { id: 'assemblage', nom: 'Assemblage', etapes: [
      { id: 'ass-1', titre: 'Coutures et finitions', pages: [4], instructions: [
        { type: 'texte', texte: 'Faire les coutures des côtés et des manches.' },
        { type: 'texte', texte: 'Rentrer tous les fils. Humidifier et laisser sécher à plat en mettant le panneau ajouré en forme.' }
      ]}
    ]}
  ],
  notes: 'Patron fictif créé pour tester l’application. Les chiffres sont plausibles mais n’ont pas été tricotés.',
  aVerifier: ['Exemple de doute signalé par l’IA : vérifier le nombre de m. relevées pour l’encolure en 52/54.']
};

/* Images de démonstration dessinées en SVG (aucun fichier externe) */
const DEMO_IMAGES = {
  diagramme() {
    const C = 34, R = 14, t = 22, mg = 30;
    const W = C * t + mg * 2, H = R * t + mg * 2;
    let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="100%" height="100%" fill="#fffaf5"/>`;
    for (let r = 0; r < R; r++) {
      const rang = R - r; // rang 1 en bas
      for (let c = 0; c < C; c++) {
        const x = mg + c * t, y = mg + r * t;
        s += `<rect x="${x}" y="${y}" width="${t}" height="${t}" fill="${rang % 2 ? '#fff' : '#f6ece4'}" stroke="#c9b3a3" stroke-width="1"/>`;
        if (rang % 2) {
          const k = (c + Math.floor(rang / 2) * 3) % 8;
          const cx = x + t / 2, cy = y + t / 2;
          if (k === 2) s += `<circle cx="${cx}" cy="${cy}" r="6" fill="none" stroke="#8a5a3c" stroke-width="2"/>`;
          if (k === 3) s += `<line x1="${x + 5}" y1="${y + t - 5}" x2="${x + t - 5}" y2="${y + 5}" stroke="#8a5a3c" stroke-width="2.5"/>`;
          if (k === 6) s += `<line x1="${x + 5}" y1="${y + 5}" x2="${x + t - 5}" y2="${y + t - 5}" stroke="#8a5a3c" stroke-width="2.5"/>`;
          if (k === 7) s += `<circle cx="${cx}" cy="${cy}" r="6" fill="none" stroke="#8a5a3c" stroke-width="2"/>`;
        }
      }
      const xNum = rang % 2 ? mg + C * t + 6 : 4;
      s += `<text x="${xNum}" y="${mg + r * t + 15}" font-family="Helvetica,Arial" font-size="11" fill="#6b5446">${rang}</text>`;
    }
    for (let c = 0; c < C; c += 2) s += `<text x="${mg + (C - 1 - c) * t + 6}" y="${H - 10}" font-family="Helvetica,Arial" font-size="10" fill="#6b5446">${c + 1}</text>`;
    s += `</svg>`;
    return { data: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s), w: W, h: H };
  },
  modele() {
    const s = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">
<defs><linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7efe7"/><stop offset="1" stop-color="#ead9cb"/></linearGradient></defs>
<rect width="600" height="600" fill="url(#f)"/>
<path d="M210 120 Q300 160 390 120 L500 200 L540 420 L480 430 L450 260 L440 500 L160 500 L150 260 L120 430 L60 420 L100 200 Z" fill="#a9714b"/>
<path d="M210 120 Q300 175 390 120 Q300 150 210 120 Z" fill="#8d5b3b"/>
<rect x="160" y="470" width="280" height="30" fill="#8d5b3b"/>
<rect x="262" y="170" width="76" height="300" fill="#b9825c"/>
${Array.from({ length: 10 }, (_, i) => `<circle cx="282" cy="${190 + i * 28}" r="4" fill="#f1dcd0"/><circle cx="318" cy="${204 + i * 28}" r="4" fill="#f1dcd0"/>`).join('')}
<line x1="210" y1="120" x2="160" y2="260" stroke="#8d5b3b" stroke-width="4"/><line x1="390" y1="120" x2="440" y2="260" stroke="#8d5b3b" stroke-width="4"/>
</svg>`;
    return { data: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s), w: 600, h: 600 };
  }
};

if (typeof module !== 'undefined') module.exports = { DEMO_PATRON, DEMO_IMAGES };
