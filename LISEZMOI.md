# 🧶 Tricot : mon application de tricot pour iPad

**Version actuelle : 1.0.0** (format des données : 1)

---

## Historique des versions

### 1.0.0 (V1) : première version
- **Bibliothèque de patrons** : fiche complète (infos, tailles, matériel, échantillons, mesures, points, diagrammes, photos), favoris, recherche, filtres (type, niveau, fil, statut) et tri.
- **Saisie d'un patron** avec un formulaire, ou **modification en JSON** pour les cas avancés.
- **Import JSON** avec contrôle : erreurs en rouge (bloquantes), avertissements en orange, résumé en vert.
- **Prompt de transcription** à copier pour Claude (fichier `PROMPT-TRANSCRIPTION.md` et bouton dans l'app).
- **Valeurs par taille** : `{82|86|90|98|106}`. En projet, l'app n'affiche que ta taille (bouton « Toutes tailles » si besoin).
- **Structure complète** : pièces > étapes > instructions, avec objectifs (cm ou rangs), répétitions, séquences, « en même temps », variantes selon la taille et pièces en sens inverse.
- **Mode tricot** : grande instruction, gros bouton +1 rang, compteurs (étape, pièce, rang du motif), alertes (« c'est au rang que tu vas tricoter », « objectif atteint »), notes, photos, mesures, glisser pour changer d'étape, écran qui reste allumé si l'iPad le permet.
- **Tableau de bord** : plusieurs projets en cours, avec l'avancement par pièce.
- **Sauvegarde / Restauration** complète (photos comprises) vers l'app Fichiers, avec un rappel tous les 7 jours.
- **Thème** clair, sombre ou automatique. Gros boutons à gauche ou à droite.
- Patron de démonstration **fictif** : pull raglan, 5 tailles.

### Prochaines versions
- **V2** : stock de laine et de matériel (aiguilles…), correspondance laine/patrons, liste de courses, déduction des pelotes.
- **V3** : diagrammes interactifs, journal des ouvrages terminés, outils (glossaire, calculatrice de répartition, convertisseur).

---

## Installation sur iPad (une seule fois, environ 15 minutes)

L'app doit être mise en ligne pour que Safari puisse l'installer. On utilise **GitHub Pages**, qui est gratuit et se fait entièrement depuis l'iPad.

> 🔒 Seul le **code** de l'app est en ligne. Tes patrons, projets et photos restent **uniquement sur ton iPad**.

### Étape 1 : décompresser le zip
Dans l'app **Fichiers**, touche le fichier `tricot-v1.0.0.zip`. Un dossier `tricot` apparaît avec tous les fichiers dedans.

### Étape 2 : créer un compte GitHub
1. Dans Safari, va sur **github.com** et touche **Sign up**.
2. Choisis une adresse e-mail, un mot de passe et un pseudo (par exemple `charlotte-tricot`). Ce pseudo apparaîtra dans l'adresse de l'app.
3. Confirme ton e-mail avec le code reçu.

### Étape 3 : créer l'espace de l'app (un « dépôt »)
1. Touche le **+** en haut à droite, puis **New repository**.
2. Dans **Repository name**, écris `tricot`.
3. Laisse **Public** coché (c'est obligatoire pour la version gratuite).
4. Touche **Create repository**.

### Étape 4 : envoyer les fichiers
1. Sur la page du dépôt, touche le lien **uploading an existing file**.
2. Touche **choose your files**, puis **Parcourir**, et ouvre le dossier `tricot`.
3. Touche **Sélectionner** (en haut à droite), puis **Tout sélectionner**, puis **Ouvrir**.
4. Attends que la liste des fichiers s'affiche, puis touche le bouton vert **Commit changes**.

### Étape 5 : activer le site
1. Dans le dépôt, touche **Settings** (⚙️). Sur un écran étroit, il peut être caché dans le menu **…**.
2. Dans le menu, touche **Pages**.
3. Sous **Build and deployment** : Source = **Deploy from a branch**, Branch = **main** et **/(root)**. Touche **Save**.
4. Attends 1 à 3 minutes, puis recharge la page. L'adresse s'affiche : `https://TONPSEUDO.github.io/tricot/`.

### Étape 6 : installer l'app sur l'écran d'accueil
1. Ouvre cette adresse dans **Safari**.
2. Touche le bouton **Partager** (carré avec une flèche), puis **Sur l'écran d'accueil**, puis **Ajouter**.
3. **Utilise toujours l'icône 🧶 de l'écran d'accueil**. L'app installée et l'onglet Safari ont des données séparées.

✅ Pour vérifier que tout fonctionne : ouvre `https://TONPSEUDO.github.io/tricot/tests.html`. Tous les tests doivent être verts.

---

## Mettre à jour l'app (versions suivantes)
1. **Fais une sauvegarde** (Réglages > Préparer la sauvegarde > Enregistrer dans Fichiers).
2. Décompresse le nouveau zip.
3. Sur GitHub, dans ton dépôt `tricot` : **Add file > Upload files**, sélectionne tous les fichiers du nouveau dossier, puis **Commit changes**. Les fichiers qui portent le même nom sont remplacés.
4. Attends 1 à 2 minutes, puis ouvre l'app. Un bandeau « Nouvelle version disponible » apparaît : touche **Mettre à jour**. S'il n'apparaît pas, ferme complètement l'app (balayer vers le haut) et rouvre-la.
5. Tes données ne sont pas touchées. Si le format change, l'app les convertit automatiquement et garde une copie de secours.

---

## Sauvegarde : à faire régulièrement
Safari peut effacer les données d'un site peu utilisé ou si l'iPad manque de place.
- **Réglages > Préparer la sauvegarde > Enregistrer dans Fichiers** : choisis iCloud Drive ou OneDrive.
- Le fichier contient tout (patrons, projets, notes, photos).
- Pour récupérer tes données : **Réglages > Restaurer**, puis choisis le fichier. Attention, cela **remplace** les données actuelles.

---

## Ajouter un patron avec Claude
1. Dans l'app : **Patrons > Importer > Copier le prompt de transcription**.
2. Dans Claude : colle le prompt et joins les photos des pages, dans l'ordre.
3. Copie le bloc JSON de la réponse.
4. Dans l'app : **Coller**, puis **Vérifier**. Corrige ou fais corriger les erreurs rouges, puis **Importer ce patron**.
5. Ajoute les photos des pages dans l'onglet **Photos**, dans le même ordre que pour Claude. Les boutons « Page 1, 2… » des étapes pointeront dessus.

Le format est décrit dans `FORMAT-JSON.md`.

---

## Contenu du dossier
| Fichier | Rôle |
|---|---|
| `index.html` | Page de l'app |
| `styles.css` | Apparence |
| `app.js` | Écrans et boutons |
| `modele.js` | Logique tricot (tailles, miroir, compteurs, objectifs) |
| `import.js` | Contrôle des patrons + prompt de transcription |
| `db.js` | Stockage sur l'iPad + migrations du format |
| `sauvegarde.js` | Sauvegarde et restauration |
| `demo.js` / `demo-pull-raglan.json` | Patron de démonstration fictif |
| `sw.js`, `manifest.webmanifest`, icônes | Installation et hors ligne |
| `tests.html`, `tests.js` | Tests automatiques |
| `FORMAT-JSON.md`, `PROMPT-TRANSCRIPTION.md` | Documentation |

**Pour le développement :** à chaque version, changer `APP_VERSION` dans `db.js` et `VERSION` dans `sw.js`. Si le format des données change, augmenter `SCHEMA_DONNEES` et ajouter une fonction dans `MIGRATIONS` (`db.js`).

---

## Limites connues (V1)
- **Écran allumé** : fonctionne sur les iPadOS récents. Sinon, l'app l'indique (Réglages > Informations) : règle alors Réglages iPad > Luminosité et affichage > Verrouillage automatique sur « Jamais » pendant que tu tricotes.
- **Conversions cm → rangs** : ce sont des estimations basées sur l'échantillon principal. Vérifie toujours au mètre ruban.
- **Formulaire** : il gère les instructions simples, les objectifs, les répétitions, les séquences et les « en même temps ». Les sous-instructions et les blocs « selon la taille » se modifient avec **Modifier en JSON**.
- **Répétitions** : le suivi automatique (« prochaine au rang 36 ») suppose que les instructions de l'étape s'enchaînent dans l'ordre. Le champ facultatif `rangs` améliore ce calcul.
- **Version d'iPadOS** : il faut iPadOS 16.4 ou plus récent.

---

## À tester pour la V1
1. **Installation** : l'icône 🧶 est sur l'écran d'accueil et l'app s'ouvre en plein écran. `tests.html` affiche tout en vert.
2. **Hors ligne** : active le mode avion, puis ouvre l'app depuis l'icône. Elle doit fonctionner.
3. **Démo** : Accueil > « Charger le patron démo ». Parcours les 5 onglets de la fiche.
4. **Tailles** : onglet Pièces, touche « 44/46 ». Seuls ces chiffres s'affichent, surlignés. La manche affiche les bonnes augmentations pour cette taille.
5. **Projet** : « Commencer ce projet », taille 44/46. Tape +1 rang 17 fois sur la bordure du dos : le bandeau « Objectif atteint » apparaît.
6. **Étapes** : touche « Étape faite ». L'app passe à l'étape suivante. Glisse vers la gauche ou la droite pour changer d'étape.
7. **Motif** : sur le Corps, le compteur « Rang du motif » va de 1 à 14 puis revient à 1. Il continue à l'étape Raglan.
8. **Raglan** : la séquence (×8) puis « Puis tous les 2 rgs » se suivent. Le message « C'est au rang que tu vas tricoter ! » apparaît aux bons rangs.
9. **En même temps** : Devant > Raglan et encolure. La colonne violette s'affiche à droite, avec le bandeau de rappel.
10. **Sens inverse** : touche le nom de la pièce > Manche gauche. Le texte dit « côté gauche » là où la droite dit « côté droit ».
11. **Points et diagramme** : les boutons 📖 et ▦ ouvrent le point et la photo du diagramme (zoom 200 %).
12. **Notes, photo, mesure** : ajoute-en une de chaque sur une étape. Prends la photo avec l'appareil photo.
13. **Reprise** : ferme complètement l'app, puis rouvre-la. « Reprendre » te ramène exactement à la même étape et aux mêmes compteurs.
14. **Deux projets** : lance un 2ᵉ projet. Les deux s'affichent sur l'accueil, chacun avec ses barres par pièce.
15. **Import** : copie le prompt, transcris un vrai patron avec Claude, puis importe-le. Regarde le rapport. Essaie aussi d'enlever une valeur d'une `{…|…}` : une erreur rouge doit apparaître.
16. **Saisie manuelle** : crée un petit patron (un bonnet, taille unique) avec le formulaire.
17. **Sauvegarde** : prépare une sauvegarde et enregistre-la dans iCloud ou OneDrive. Ensuite : Réglages > Effacer toutes les données, puis Restaurer. Tout doit revenir, photos comprises.
18. **Apparence** : thème Sombre, boutons à gauche, texte très grand.
