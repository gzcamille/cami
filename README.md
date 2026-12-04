# Portfolio cämi : version autonome (GitHub Pages)

Site 100 % statique : HTML + CSS + JavaScript standard, sans dépendance à Claude Design.
Seule ressource externe : les polices Google Fonts (Bricolage Grotesque, Inter, JetBrains Mono, Source Sans 3), chargées en ligne.

## Structure

```
index.html        page + gabarit HTML (le contenu de chaque page projet est ici)
css/style.css     tout le style (animations, 3D, thèmes clair/sombre…)
js/engine.js      mini moteur de gabarits (~150 lignes)
js/app.js         logique du site : projets, sons, 3D, interactions
assets/           247 images et vidéos (nommées par leur identifiant d'origine)
.nojekyll         dit à GitHub Pages de servir les fichiers tels quels
```

## Mettre en ligne sur GitHub Pages

1. Crée un dépôt GitHub et dépose le contenu de ce dossier à la racine (index.html à la racine).
2. Settings → Pages → Source : « Deploy from a branch », branche `main`, dossier `/ (root)`.
3. Le site est publié à `https://<ton-pseudo>.github.io/<nom-du-depot>/`.

Limites GitHub : 100 Mo max par fichier (le plus gros ici : 7,7 Mo), environ 1 Go par dépôt (ici : 83 Mo).

## Tester en local

Ouvre un terminal dans ce dossier, puis `python3 -m http.server 8000` et va sur http://localhost:8000
(ne pas ouvrir index.html par double-clic : les navigateurs bloquent certaines fonctions en `file://`).

## Modifier le site

- **Textes, pages projet** : dans `index.html`, dans le bloc `<template id="app-template">`.
  Une page projet = un bloc `<template data-if="detail.isXxx">`.
- **Liste des projets** (nom, catégorie, couleur, vignette, texte) : tableau `projects` dans `renderVals()` de `js/app.js`.
- **Style** : `css/style.css`.
- **Remplacer une image** : garde le même nom de fichier dans `assets/`, ou change le chemin dans `index.html` / `app.js`.

### Conventions du gabarit (index.html)

| Écriture | Effet |
|---|---|
| `{{ p.name }}` | injecte une valeur (texte ou attribut) |
| `<template data-if="detail.on"> … </template>` | affiche le contenu si la condition est vraie |
| `<template data-for="visible" data-as="p"> … </template>` | répète le contenu pour chaque élément de la liste |
| `data-on-click="p.open"` | appelle la fonction au clic |

Le gabarit est recalculé à chaque changement d'état (filtre, projet ouvert, thème, son) et le DOM est mis à jour sur place.
