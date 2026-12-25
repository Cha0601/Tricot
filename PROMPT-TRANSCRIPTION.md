# Prompt de transcription (à copier dans Claude avec les photos du patron)

Le même texte est disponible dans l’app : Patrons > Importer > « Copier le prompt de transcription ».

```text
Tu vas transcrire un patron de tricot papier que j'ai acheté, pour mon usage personnel, dans une application de suivi de tricot.
Je te joins les photos des pages, dans l'ordre (photo 1, photo 2…).

RÈGLES
1. Réponds UNIQUEMENT avec un objet JSON valide, dans un seul bloc de code, sans texte avant ni après.
2. Recopie les instructions fidèlement, avec les abréviations du patron (m., rg, end., env., dim., augm.…). Ne résume pas, n'invente rien, ne corrige pas les chiffres.
3. TAILLES : mets la liste des tailles dans "tailles", dans l'ordre du patron (ex. ["36/38","40/42","44/46"] ; pour un bonnet ["Taille unique"] ou ["Enfant","Adulte"]).
   Chaque fois qu'une valeur change selon la taille (souvent séparée par des tirets ou codée par couleur), écris-la dans le texte entre accolades, valeurs séparées par | :
   « Monter {82|86|90|98|106} m. ». Il faut EXACTEMENT autant de valeurs que de tailles. Si une taille n'est pas concernée, mets "-".
   Une valeur répétée dans plusieurs pièces peut aller dans "valeurs" (ex. "valeurs": {"montage": [82,86,90,98,106]}) et s'écrire {montage}.
4. STRUCTURE : pièces (dos, devant, manches, bandes, assemblage…) > étapes (un titre ou un paragraphe du patron) > instructions.
5. TYPES D'INSTRUCTIONS :
   - "texte" : instruction simple.
   - "objectif" : « à 33 cm de hauteur totale… » → "valeur" (nombre ou liste par taille), "unite" ("cm" ou "rangs"), "reference" ("piece" = hauteur totale depuis le montage, "etape" = depuis le début de cette étape).
   - "repetition" : « tous les 12 rgs : 3 x 1 dim. » → "tousLes": 12, "fois": 3 (nombres ou listes par taille).
   - "sequence" : « répéter encore 4 fois la séquence suivante » → "fois", et si possible "rangsParFois" (nombre de rangs d'une séquence), avec ses sous-instructions dans "instructions".
   - "enMemeTemps" : « EN MÊME TEMPS… » → sous-instructions dans "instructions".
   - "variantes" : quand les étapes diffèrent selon la taille → "variantes": [{"tailles": ["36/38","40/42"], "instructions": [...]}, …]. Chaque taille doit apparaître dans une seule variante.
   - Champ facultatif "rangs" sur n'importe quelle instruction : nombre de rangs qu'elle occupe, si le patron le dit.
6. « Tricoter la manche gauche comme la droite en sens inverse » → pièce {"id":"manche-g","nom":"Manche gauche","miroirDe":"manche-d"} sans étapes.
7. POINTS EMPLOYÉS : dans "points" avec leur explication complète. Relie chaque instruction aux points qu'elle utilise avec "points": ["id-du-point"].
8. DIAGRAMMES : dans "diagrammes" (id, nom, mailles, rangs, legende, sensLecture). L'étape qui l'utilise a "diagramme": "id" et "motif": {"rangs": N} si le motif se répète tous les N rangs.
9. Pour chaque étape, indique dans "pages" le ou les numéros de photo où elle se trouve (1 = première photo).
10. Si un chiffre ou un mot est illisible ou douteux, mets "?" et ajoute une phrase dans "aVerifier".

FORMAT ATTENDU (exemple réduit) :
{
  "format": "tricot-patron",
  "versionFormat": 1,
  "titre": "Pull raglan",
  "marque": "Phildar",
  "reference": "",
  "niveau": "Intermédiaire",
  "type": "Pull",
  "tags": ["raglan", "ajouré"],
  "tailles": ["36/38", "40/42", "44/46"],
  "valeurs": { "montage": [82, 90, 98] },
  "materiel": {
    "fils": [{ "qualite": "", "composition": "", "coloris": "", "epaisseur": "", "metrageParPelote": 125, "poidsPelote": 50, "pelotes": [9, 10, 11] }],
    "aiguilles": ["Aiguilles n°3,5", "Aiguilles n°4"],
    "accessoires": ["Aiguille à laine"]
  },
  "echantillons": [{ "point": "Jersey envers", "mailles": 21, "rangs": 29, "cm": 10, "aiguilles": "n°4", "principal": true }],
  "mesures": [{ "nom": "Tour de poitrine", "valeurs": [92, 100, 108], "unite": "cm" }],
  "points": [{ "id": "cotes", "nom": "Côtes 2/2", "explication": "…" }],
  "diagrammes": [{ "id": "d1", "nom": "Point ajouré", "mailles": 34, "rangs": 14, "legende": "…", "sensLecture": "…" }],
  "pieces": [
    { "id": "dos", "nom": "Dos", "etapes": [
      { "id": "dos-1", "titre": "Bordure", "pages": [1], "instructions": [
        { "type": "texte", "texte": "Avec les aig. n°3,5, monter {montage} m.", "points": ["cotes"] },
        { "type": "objectif", "texte": "Tricoter 6 cm de côtes 2/2.", "valeur": 6, "unite": "cm", "reference": "etape" }
      ]},
      { "id": "dos-2", "titre": "Raglan", "pages": [2], "diagramme": "d1", "motif": { "rangs": 14 }, "instructions": [
        { "type": "repetition", "texte": "Tous les 2 rgs : {12|13|14} x 1 dim.", "tousLes": 2, "fois": [12, 13, 14] }
      ]}
    ]},
    { "id": "manche-d", "nom": "Manche droite", "etapes": [] },
    { "id": "manche-g", "nom": "Manche gauche", "miroirDe": "manche-d" }
  ],
  "notes": "",
  "aVerifier": []
}
```


## Contrôles supplémentaires pour Claude (V3)
- Ne jamais mettre un antislash devant `_` dans une adresse YouTube : `VTfL_AfC9YI`, pas `VTfL\_AfC9YI`.
- Pour une séquence répétée, mettre la répétition sur le bloc `sequence` ; chaque tour interne est de type `texte` avec `rangs: 1`.
- Ne jamais inventer une valeur illisible ou une séquence de diminutions colorée : mettre un avertissement dans `aVerifier` et indiquer la page.
- Les valeurs par taille doivent être des listes de la même longueur que `tailles`, même pour une seule taille.
- Ne pas oublier les identifiants de points cités dans les instructions. Vérifier chaque lien YouTube.
- Renvoyer un JSON valide sans commentaires ni caractères d’échappement interdits.
