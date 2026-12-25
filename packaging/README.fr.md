# Temibox (dist)

[English](README.md) · Français

Fichiers construits de la bibliothèque [Temibox](https://github.com/netprogfr/temibox).
Ce dépôt est généré par la CI de Temibox à chaque version : ne le modifiez pas,
ouvrez les tickets et les demandes de fusion sur le dépôt principal.

```
core/         core.min.css, core.min.js, alpine.min.js, htmx.min.js
extensions/   extensions facultatives du cœur : icons/icons.min.css (police
              d'icônes, jeu par défaut) + icons/icons-<thème>.min.css (thèmes
              facultatifs : social, travel...), grid/grid.min.css,
              columns/columns.min.css (mise en page)
components/   <nom>/<nom>.min.css (+ <nom>.min.js)
assets/       polices : remixicon.woff2 (icônes), *.woff2 (extension fonts)
```

## Drupal

Demandée par le [thème Drupal Temibox](https://www.drupal.org/project/temibox).
Avec `composer/installers` (inclus dans `drupal/recommended-project`), le paquet
est installé dans `web/libraries/temibox` :

```
composer require netprogfr/temibox
```
