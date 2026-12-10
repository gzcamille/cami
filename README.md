# cämi · portfolio de Camille Gomez

Site statique, prêt pour GitHub Pages. Aucune dépendance externe : polices, images, vidéos, sons et scripts sont tous dans ce dossier.

## Mettre le site en ligne avec GitHub Pages

Le site compte environ 300 fichiers. Le site web de GitHub n'en accepte que 100 par envoi, donc le plus simple est l'application gratuite **GitHub Desktop**.

1. Crée un compte sur github.com, puis installe GitHub Desktop (desktop.github.com) et connecte-toi.
2. Dans GitHub Desktop : **File › New repository**. Nom : `portfolio` (ou `ton-pseudo.github.io` pour l'adresse la plus courte). Choisis où le créer sur ton ordinateur, puis **Create repository**.
3. Ouvre ce nouveau dossier (bouton **Show in Finder / Show in Explorer**) et copies-y **tout le contenu** de ce dossier-ci : `index.html`, `README.md`, `.nojekyll` et les dossiers `assets`, `css`, `fonts`, `js`. `index.html` doit être directement dans le dossier, pas dans un sous-dossier.
   - `.nojekyll` est un fichier caché. Sur Mac : `Cmd + Maj + .` pour l'afficher. Sur Windows : Affichage › Éléments masqués.
4. Retourne dans GitHub Desktop : écris un résumé (par exemple « Mise en ligne »), clique **Commit to main**, puis **Publish repository** et décoche **Keep this code private**.
5. Sur github.com, ouvre le dépôt, va dans **Settings › Pages**. Sous « Build and deployment », choisis **Deploy from a branch**, branche **main**, dossier **/ (root)**, puis **Save**.
6. Attends 1 à 2 minutes : l'adresse du site s'affiche en haut de cette page (par exemple `https://ton-pseudo.github.io/portfolio/`).

Pour une mise à jour plus tard : remplace les fichiers dans le dossier, puis **Commit** et **Push origin** dans GitHub Desktop.

Pour un nom de domaine à toi (par exemple `camigomez.fr`) : Settings › Pages › Custom domain, puis suis les instructions de GitHub chez ton registrar.

## Contenu du dossier

| Dossier / fichier | Rôle |
|---|---|
| `index.html` | La page du portfolio (structure, contenus et logique des interactions) |
| `css/site.css` | Toute la mise en forme et les animations |
| `css/fonts.css` | Déclaration des polices auto-hébergées |
| `fonts/` | Polices (woff2) et leurs licences (`LICENCES.md`) |
| `js/dc-runtime.js`, `js/vendor/` | Moteur d'affichage de la page (React, licence MIT) |
| `assets/img/` | Images, détourages, gifs animés, favicon, image de partage |
| `assets/video/` | Vidéos (H.264, lecture progressive) |
| `.nojekyll` | Indique à GitHub Pages de servir les fichiers tels quels |

## Polices

Toutes sous licence libre SIL Open Font License 1.1 (usage commercial et intégration web autorisés) : Bricolage Grotesque, Inter, JetBrains Mono, Source Sans 3. Détails dans `fonts/LICENCES.md`.

## Tester sur ton ordinateur

Ouvre un terminal dans ce dossier et lance `python3 -m http.server`, puis va sur http://localhost:8000. (Double-cliquer sur `index.html` peut bloquer certaines fonctions du navigateur : passe plutôt par cette commande ou directement par GitHub Pages.)
