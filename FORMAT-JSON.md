# Format JSON d'un patron (« tricot-patron », version 1)

Un patron est un objet JSON. Seuls `titre`, `tailles` et (pour le mode projet) `pieces` sont vraiment indispensables. L'exemple complet est dans `demo-pull-raglan.json`.

## Valeurs par taille
- Dans un texte : `{82|86|90|98|106}`, avec **autant de valeurs que de tailles**, dans l'ordre de `tailles`.
- Taille non concernée : `"-"`. Valeur illisible : `"?"` (signalée en orange).
- Valeur réutilisée : la déclarer dans `"valeurs": {"montage": [82,86,90,98,106]}`, puis écrire `{montage}`. Les `valeurs` peuvent être au niveau du patron ou d'une instruction.
- Dans les champs chiffrés (`valeur`, `fois`, `tousLes`, `pelotes`…) : un nombre seul s'applique à toutes les tailles, une liste `[…]` donne une valeur par taille.

## Champs du patron
| Champ | Contenu |
|---|---|
| `format`, `versionFormat` | `"tricot-patron"`, `1` |
| `titre`, `marque`, `reference` | Texte |
| `niveau` | `Débutant`, `Facile`, `Intermédiaire` ou `Confirmé` |
| `type` | Pull, Bonnet, Gilet… |
| `tags` | Liste de mots |
| `tailles` | Liste, ex. `["36/38","40/42"]` ou `["Taille unique"]` |
| `valeurs` | Valeurs nommées (voir plus haut) |
| `materiel.fils[]` | `qualite`, `composition`, `coloris`, `epaisseur`, `metrageParPelote`, `poidsPelote`, `pelotes` (par taille) |
| `materiel.aiguilles`, `materiel.accessoires` | Listes de textes |
| `echantillons[]` | `point`, `mailles`, `rangs`, `cm` (10 par défaut), `aiguilles`, `principal` (true pour l'échantillon qui sert à convertir les cm en rangs), `notes` |
| `mesures[]` | `nom`, `valeurs` (par taille), `unite` |
| `points[]` | `id`, `nom`, `explication` |
| `diagrammes[]` | `id`, `nom`, `mailles`, `rangs`, `legende`, `sensLecture` (la photo s'ajoute dans l'app) |
| `pieces[]` | Voir plus bas |
| `notes` | Texte libre |
| `aVerifier` | Liste des doutes de transcription, affichés sur la fiche |

## Pièces et étapes
```json
{ "id": "dos", "nom": "Dos", "etapes": [
  { "id": "dos-1", "titre": "Bordure", "pages": [1], "diagramme": "d1", "motif": { "rangs": 14 }, "instructions": [ … ] }
]}
```
- `pages` : numéros des photos de pages où se trouve l'étape (1 = première).
- `motif.rangs` : active le compteur « rang du motif », qui continue d'une étape à l'autre dans la même pièce.
- **Pièce en sens inverse** : `{ "id": "manche-g", "nom": "Manche gauche", "miroirDe": "manche-d", "noteMiroir": "…" }`. Les étapes sont reprises de `manche-d`, avec droite/gauche (droit/gauche, droites/gauches, droits/gauches) inversés. Pour d'autres mots : `"remplacements": [["avant","arrière"]]`.

## Instructions
Une instruction peut aussi être un simple texte : `"Tricoter 2 rgs."`.

| `type` | Champs | Exemple |
|---|---|---|
| `texte` | `texte`, `rangs` (facultatif) | `{"type":"texte","texte":"Rabattre 3 m. au début des 2 rgs suivants.","rangs":2}` |
| `objectif` | `valeur`, `unite` (`cm`/`rangs`), `reference` (`piece` = hauteur totale, `etape` = depuis le début de l'étape) | `{"type":"objectif","texte":"À 33 cm de hauteur totale…","valeur":[31,32,33],"unite":"cm","reference":"piece"}` |
| `repetition` | `tousLes`, `fois` | `{"type":"repetition","texte":"Tous les 12 rgs : 3 x 1 dim.","tousLes":12,"fois":3}` |
| `sequence` | `fois`, `rangsParFois` (facultatif), `instructions` | `{"type":"sequence","texte":"Répéter 4 fois :","fois":4,"rangsParFois":4,"instructions":[…]}` |
| `enMemeTemps` | `instructions` | Affiché dans une colonne à part, avec un rappel |
| `variantes` | `variantes: [{tailles:[…], instructions:[…]}]` | Chaque taille dans une seule variante |

Champs communs : `points` (liste d'`id` de points), `diagramme` (`id`), `valeurs`.

**Enchaînement :** dans une étape, les instructions qui occupent des rangs (`rangs`, répétitions, séquences avec `rangsParFois`) s'additionnent. Une répétition « puis tous les 2 rgs… » commence donc après celles qui la précèdent, et l'app peut dire « prochaine au rang 36 de l'étape ».
