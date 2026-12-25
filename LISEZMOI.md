# V3.3.1 : correction de compatibilité des aiguilles

**Bug corrigé :** dans le Bonnet Bold, la mention « câble de 80 cm ou plus, ou bien aiguilles doubles pointes 8 mm » représente deux options. Une aiguille circulaire 8 mm avec un câble de 80 cm ou plus est maintenant acceptée, ainsi que des doubles pointes 8 mm. Une circulaire 8 mm avec un câble trop court ne suffit pas pour cette alternative.

- La ligne « câble 50 cm » seule ne génère plus une fausse aiguille manquante.
- Les autres règles de la V3.3 restent inchangées : aiguilles droites remplaçables par circulaires en aller-retour, pas l'inverse ; pointes interchangeables utilisables avec un câble.
- Aucun changement de données ni de projets. Sauvegarder avant mise à jour, remplacer tous les fichiers du ZIP sur GitHub, vérifier la version 3.3.1, puis retester « Que puis-je faire ? ».

---

# Tricot V3.3.0 · Mon rang expliqué

## Améliorations
- Compatibilité des aiguilles **non symétrique** : les circulaires de même diamètre peuvent remplacer des droites pour un tricot en aller-retour, mais pas l'inverse. Les pointes interchangeables exigent un câble disponible ; les longueurs explicitement demandées sont vérifiées.
- **Bonnet Bourbon** : tour de mise en place séparé ; ensuite 28, 36 ou 44 tours de torsades selon la taille. Chaque tour explique les gestes du groupe de 12 mailles, répété 9, 10 ou 11 fois. Deux torsades sont expliquées aux rangs 4 et 8 de chaque cycle. Grille originale agrandie.
- **Pull HONORÉE** : rang actuel sur 14, sens de lecture, explication des symboles, diagramme agrandi. Le placement exact des jetés et diminutions reste à vérifier sur la photo originale : ne pas tricoter le motif à partir de la seule transcription.
- Mode « Geste par geste » avec cases temporaires. Le compteur +1 rang et les projets existants ne changent pas.
- Images et icônes reconstituées depuis les fichiers disponibles ; l'icône de secours utilise une photo de laine et diffère du logo précédent.
- Aucun changement de schéma de données (toujours 2) ni écrasement des données personnelles.

## Installation
1. **Sauvegarde** d'abord dans l'app iPad > Réglages > Préparer la sauvegarde > Enregistrer dans Fichiers.
2. Remplace **tous les fichiers** du dépôt GitHub par ceux du dossier `tricot`, y compris les nouvelles images `bourbon-grille.jpg` et `honore-grille.jpg`.
3. Accepte la mise à jour et vérifie la version **3.3.0**.
4. Ouvre `tests.html` : tous les tests doivent être verts. Dans Bourbon S/M, teste mise en place, rangs 1 à 8, puis retour au rang 1 du cycle suivant.
5. Vérifie tes patrons, projets, compteurs, laines et matériel, puis crée une nouvelle sauvegarde.

---

## Correction V3.2.1 : stock Coopay et pointes

- Lot Coopay Kaki : quatre fiches visuelles de 3 pelotes (12 au total), avec photo recadrée de la capture fournie. Les noms de nuances sont descriptifs et non des références officielles.
- Pointes interchangeables : 2,5 / 3 / 3,5 / 5 / 5,5 / 7 / 8 mm, une paire par taille (interprétation de la dictée).
- Les câbles 50 et 80 cm restent en stock.
- L’ancienne fiche automatique de 12 pelotes est retirée uniquement si elle n’a pas été modifiée ; si elle a été personnalisée, elle est conservée et il faut vérifier les doublons.
- Ne pas restaurer une ancienne sauvegarde après la mise à jour, car la restauration remplace le stock actuel. Créer une nouvelle sauvegarde après contrôle.
- La version des données reste 2.

---

## V3.2 : Mon rang expliqué

- Nouveau panneau dans le mode tricot des étapes à motif. Bourbon : lecture simplifiée du groupe de 12 mailles, progression sur 28/36/44 rangs selon la taille, répétition sur 9/10/11 groupes. **Vérifier les croisements avec la grille originale** avant de tricoter.
- HONORÉE : repérage du rang dans le cycle de 14 et lien vers la photo, sans inventer la transcription des mailles. Les séquences de raglan colorées restent à vérifier.
- Bouton « Pas à pas » et accès aux pages et tutos, sans changer les compteurs.
- Ajout une seule fois de la laine Coopay Kaki et des câbles 50/80 cm et du kit d’aiguilles doubles pointes, sans remplacer le stock. Les pointes interchangeables dictées ne sont pas ajoutées car les tailles sont ambiguës.
- Nouvelle icône et mêmes données (schéma 2). Visuel de l’icône généré avec Microsoft Copilot.

### Installation V3.2
1. Sauvegarde tes données depuis l’app iPad dans Fichiers.
2. Remplace **tous** les fichiers sur GitHub, y compris guide.js, stock32.js, les images et icônes.
3. Accepte la mise à jour et vérifie la version 3.2.0.
4. Contrôle ton stock et le guidage Bourbon avant d’utiliser les instructions pour tricoter.

---

# 🧶 Tricot : mon application de tricot pour iPad

**Version actuelle : 3.3.1** (format des données : 2)

---

## Historique des versions

### 3.1.0 : finition visuelle « Atelier »
- Nouvelle icône : pelote caramel et aiguilles, dans un style doux et minimaliste.
- Interface raffinée : cartes, boutons, navigation, typographie, espacements et mode sombre plus harmonieux.
- Meilleure présentation des catégories et des couvertures de patrons, notamment sur petit écran.
- Aucune modification du format des données (toujours 2), des projets, des compteurs ou des patrons.
- Visuel de l'icône généré avec Microsoft Copilot.



### 3.0.0 (V3) : tes trois patrons, tes tutos, ton journal
- Trois vrais patrons préparés dans la bibliothèque : **Bonnet Bold**, **Bonnet Bourbon**, **Pull HONORÉE** (avec photos/pages originales). Si Bonnet Bold existe déjà, on lui ajoute les photos manquantes sans toucher à ton projet ni le dupliquer.
- **Important : HONORÉE est partiellement transcrit**. Les séquences de raglan et d’augmentations codées par couleur doivent être vérifiées sur les photos avant de tricoter. L’app signale les passages à vérifier ; aucun chiffre douteux n’a été inventé.
- Catégories visuelles (bonnets, pulls, etc.), en plus des filtres.
- Tutos supplémentaires reliés aux points/étapes, avec des liens de démonstration issus des patrons et de recherches vidéo. YouTube nécessite Internet.
- **Besoin d’aide ?** accessible pendant le tricot : explications, vidéos et page originale, sans perdre le compteur.
- Journal des ouvrages terminés : photo, destinataire, modifications, laine, souvenirs et note personnelle.
- Outils : convertisseur cm/rangs, aide à la répartition des augmentations, glossaire.
- Bibliothèque initiale installée une seule fois, sans écraser les données locales. Les photos sont copiées dans IndexedDB et incluses dans tes sauvegardes habituelles.
- Format de données toujours **2**, donc aucune migration destructive ; mise à jour de l’app **3.0.0**.



### 2.0.0 (V2) : laine, matériel et tutos
- **Stock de laine** : fiche complète (marque, nom, composition, épaisseur, aiguilles conseillées, métrage et poids, couleur avec pastille ou photo, bain, pelotes, emplacement, achat, prix). Le métrage total et le métrage disponible sont calculés. Boutons − / + pour ajuster vite le nombre de pelotes.
- **Stock de matériel** : aiguilles droites, circulaires (avec longueur de câble), double pointe, pointes interchangeables, câbles, crochets et accessoires.
- **Réservation de la laine** au démarrage d'un projet : les pelotes restent dans le stock mais ne sont plus « disponibles ». Elles se modifient en cours de route (menu ⋯ > Laine du projet).
- **Fin de projet** : tu indiques les pelotes vraiment utilisées. Elles sont retirées du stock, le reste redevient disponible. Les infos de laine sont gardées pour le futur journal (V3).
- **« Que puis-je faire ? »** : pour chaque patron et chaque taille, ✓ faisable / ≈ à vérifier / ✗ il manque. Le calcul se fait en mètres, avec une laine par fil du patron, la même épaisseur (ou une épaisseur proche, à vérifier) et les aiguilles nécessaires.
- **Liste de courses** par patron et par taille, à copier ou à partager.
- **Idées ailleurs** : recherches préremplies Ravelry, Pinterest et Google depuis la fiche d'une laine.
- **Tutos (nouvel onglet)** : explication, méthode, liens YouTube (lecture dans l'app avec Internet) et tes propres vidéos filmées avec l'iPad. 10 tutos de base à compléter (montage, côtes 2/2, jeté, surjet…).
- **Tutos reliés automatiquement** : grâce aux mots-clés, un tuto apparaît sur les points du patron et dans le mode tricot (bouton 🎬 Tutos). Tu peux aussi relier un tuto à une étape précise.
- **Mise à jour sans perte** : passage automatique au format de données 2, avec une copie de secours. Les anciennes sauvegardes (V1) se restaurent toujours.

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
- **V3** : diagrammes interactifs, journal des ouvrages terminés, outils (glossaire, calculatrice de répartition, convertisseur).

---

## Installation sur iPad (une seule fois, environ 15 minutes)

L'app doit être mise en ligne pour que Safari puisse l'installer. On utilise **GitHub Pages**, qui est gratuit et se fait entièrement depuis l'iPad.

> 🔒 Seul le **code** de l'app est en ligne. Tes patrons, projets et photos restent **uniquement sur ton iPad**.

### Étape 1 : décompresser le zip
Dans l'app **Fichiers**, touche le fichier `tricot-v3.1.0.zip`. Un dossier `tricot` apparaît avec tous les fichiers dedans.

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
- ⚠️ **Les vidéos personnelles des tutos ne sont pas dans la sauvegarde** (une seule vidéo peut peser des centaines de Mo). Garde l'original dans Photos, ou utilise « Exporter la vidéo » dans le tuto. Après une restauration sur un autre iPad, le tuto indique les vidéos absentes : il suffit de les réimporter.
- Astuce : tu peux aussi mettre tes vidéos sur YouTube en « non répertoriée » et coller le lien dans le tuto. Elles seront alors sauvegardées.

---

## Ajouter un patron avec Claude
1. Dans l'app : **Patrons > Importer > Copier le prompt de transcription**.
2. Dans Claude : colle le prompt et joins les photos des pages, dans l'ordre.
3. Copie le bloc JSON de la réponse.
4. Dans l'app : **Coller**, puis **Vérifier**. Corrige ou fais corriger les erreurs rouges, puis **Importer ce patron**.
5. Ajoute les photos des pages dans l'onglet **Photos**, dans le même ordre que pour Claude. Les boutons « Page 1, 2… » des étapes pointeront dessus.

Le format est décrit dans `FORMAT-JSON.md`.

---

## Tutos : comment ça marche
1. Onglet **Tutos** > **Créer les tutos de base** (une seule fois), ou **+ Nouveau tuto**.
2. Dans un tuto : **Modifier**, puis
   - **Lien YouTube** : dans l'app YouTube, Partager > Copier le lien, puis colle-le. Si le lien contient un moment précis (`?t=45`), la vidéo démarre là.
   - **Ma vidéo** : « Ajouter une vidéo » permet de filmer ou de choisir dans ta photothèque.
3. **Mots-clés** : le tuto se relie tout seul aux patrons dont un point ou une instruction contient un de ces mots (sans tenir compte des accents ni des majuscules). Exemple : « surjet » relie « 1 surjet simple ».
4. En mode tricot, le bouton **🎬 Tutos** (rose quand il y en a) affiche les tutos de l'étape. En bas de la fenêtre, tu peux relier un autre tuto à cette étape.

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
| `v3.js`, `patrons-inclus.json`, images JPG | Bibliothèque intégrée, photos, journal, outils |
| `stock.js` | Laine, matériel, « Que puis-je faire ? », liste de courses |
| `tutos.js` | Tutos, vidéos et liens avec les patrons |
| `demo.js` / `demo-pull-raglan.json` | Patron de démonstration fictif |
| `sw.js`, `manifest.webmanifest`, icônes | Installation et hors ligne |
| `tests.html`, `tests.js` | Tests automatiques |
| `FORMAT-JSON.md`, `PROMPT-TRANSCRIPTION.md` | Documentation |

**Pour le développement :** à chaque version, changer `APP_VERSION` dans `db.js` et `VERSION` dans `sw.js`. Si le format des données change, augmenter `SCHEMA_DONNEES` et ajouter une fonction dans `MIGRATIONS` (`db.js`).

---

## Limites connues (V2)
- **Correspondance laine/patron** : une seule laine par fil du patron (pas de mélange de deux laines pour un même fil). Une épaisseur « proche » est signalée à vérifier : fais toujours un échantillon.
- **Aiguilles** : l'app lit les tailles dans le texte « Aiguilles » du patron (par exemple « n°3,5 »). Si le patron dit « circulaire », il faut une circulaire ou des pointes interchangeables.
- **Liens Ravelry** : ils ouvrent une recherche filtrée par épaisseur. Si Ravelry change ses adresses, le filtre peut ne plus s'appliquer.
- **YouTube** : la lecture dans l'app demande Internet. Hors ligne, seules tes vidéos personnelles fonctionnent.

- **Écran allumé** : fonctionne sur les iPadOS récents. Sinon, l'app l'indique (Réglages > Informations) : règle alors Réglages iPad > Luminosité et affichage > Verrouillage automatique sur « Jamais » pendant que tu tricotes.
- **Conversions cm → rangs** : ce sont des estimations basées sur l'échantillon principal. Vérifie toujours au mètre ruban.
- **Formulaire** : il gère les instructions simples, les objectifs, les répétitions, les séquences et les « en même temps ». Les sous-instructions et les blocs « selon la taille » se modifient avec **Modifier en JSON**.
- **Répétitions** : le suivi automatique (« prochaine au rang 36 ») suppose que les instructions de l'étape s'enchaînent dans l'ordre. Le champ facultatif `rangs` améliore ce calcul.
- **Version d'iPadOS** : il faut iPadOS 16.4 ou plus récent.

---

## À tester pour la V2
1. **Mise à jour** : fais d'abord une sauvegarde, puis installe la V2 (« Mettre à jour l'app »). Tes patrons et ton projet en cours sont toujours là. Réglages affiche la version 2.0.0, et `tests.html` affiche tout en vert.
2. **Laine** : ajoute 2 ou 3 laines (dont une DK avec au moins 1 400 m, par exemple 12 pelotes de 125 m), avec pastille et photo. Vérifie le total en haut de l'écran Laine et les boutons − / +.
3. **Matériel** : ajoute des aiguilles droites 3,5 et 4. Ouvre la liste de courses du patron démo : seule la circulaire 3,5 manque. Ajoute-la, puis vérifie qu'elle n'apparaît plus.
4. **Que puis-je faire ?** : le patron démo affiche ✓ pour les tailles que ta laine couvre, ✗ pour les autres.
5. **Liste de courses** : change de taille, puis teste Copier et Partager (vers Notes ou Messages).
6. **Démarrer** : commence un projet, choisis la taille, puis réserve des pelotes. Dans l'écran Laine, elles sont comptées comme réservées. Le menu ⋯ > Laine du projet permet de les modifier.
7. **Fin de projet** : menu ⋯ > Projet terminé. Saisis par exemple 9,5 pelotes utilisées : le stock baisse d'autant, et la réservation disparaît.
8. **Idées** : depuis la fiche d'une laine, ouvre Ravelry, Pinterest et Google.
9. **Tutos de base** : crée-les. Ouvre le patron démo > Points : les pastilles 🎬 apparaissent (par exemple « Surjet simple » sur les diminutions de raglan).
10. **YouTube** : ajoute un lien YouTube à un tuto, lis-le dans l'app, puis teste « Ouvrir dans YouTube ».
11. **Ma vidéo** : filme une courte vidéo dans un tuto, relis-la, ferme l'app, rouvre-la : elle est toujours là. Teste « Exporter la vidéo ».
12. **Mode tricot** : sur Dos > Raglan, le bouton 🎬 Tutos est rose avec un nombre. Relie un autre tuto à l'étape, puis retire-le.
13. **Sauvegarde / restauration** : le résumé compte les laines, le matériel et les tutos. Restaure ensuite une ancienne sauvegarde V1 : elle s'ouvre sans erreur (le stock est alors vide, c'est normal).


## Tests V3 à faire sur iPad
1. **Sauvegarde d’abord** : Réglages > Sauvegarder vers Fichiers. Puis remplace tous les fichiers du dépôt GitHub (y compris les huit fichiers JPG des patrons, indispensables aux photos) et attends le bandeau de mise à jour.
2. Réglages : version **3.1.0**. `tests.html` doit rester vert.
3. Dans Patrons : catégories **Bonnet** (Bold et Bourbon) et **Pull** (HONORÉE). Si Bold était déjà présent, il ne doit pas y avoir de doublon.
4. Ouvre chaque patron : photo de couverture, pages originales (onglet Photos), tailles, étapes et matériel.
5. Bourbon : choisir **Adulte S/M**, voir les chiffres correspondants et la grille originale depuis le mode tricot.
6. HONORÉE : le bandeau d’avertissement est visible. Ne pas tricoter les séquences de raglan sur la seule base de la transcription ; consulter les pages colorées.
7. Commencer un bonnet, cliquer **+1 rang**, changer d’étape, fermer l’app, rouvrir et vérifier la reprise.
8. En mode tricot, toucher **Besoin d’aide ?** : les points et les tutos associés s’affichent. Les vidéos YouTube demandent Internet.
9. Dans Laine > Que puis-je faire ? : vérifier les suggestions et la liste de courses par taille.
10. Terminer un projet test, puis ouvrir Journal et ajouter une photo et des commentaires.
11. Outils : 20 rangs pour 10 cm et 15 cm donnent environ 30 rangs.
12. Sauvegarder et restaurer : vérifier les patrons, les photos, le stock et les projets.


## Tester la V3.1
1. Sauvegarde tes données avant de remplacer les fichiers sur GitHub.
2. Vérifie **Réglages > Informations : 3.1.0** et les tests automatiques.
3. Parcours les cartes Patrons, Laine, Tutos et les catégories en mode clair puis sombre.
4. Reprends un projet, fais +1 rang, consulte Besoin d'aide et ferme/réouvre l'app : le suivi doit rester identique.
5. Pour voir la **nouvelle icône sur l'écran d'accueil**, iPadOS peut garder l'ancienne en cache. Si nécessaire, après sauvegarde, retire seulement l'icône d'accueil puis ajoute-la de nouveau depuis Safari. Attention : une réinstallation peut isoler ou supprimer les données locales ; restaure ta sauvegarde si besoin.
