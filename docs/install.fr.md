# Installer

[English](install.md) · Français

Temibox s'utilise avec ses fichiers construits (`dist/`) : aucune étape de
construction n'est nécessaire dans votre site.

## Obtenir les fichiers

Avec Composer (une bibliothèque Drupal, installée dans `web/libraries/temibox`) :

```shell
composer require netprogfr/temibox
```

Sinon, téléchargez le dossier `dist/` de ce dépôt et placez-le dans votre site,
par exemple dans `/libraries/temibox/`.

## Une page

```html
<!doctype html>
<html lang="fr" data-theme="light">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Mon site</title>
  <!-- Core: base styles, colors, utilities -->
  <link rel="stylesheet" href="/libraries/temibox/core/core.min.css">
  <!-- Optional: icons (tmbi-* classes) -->
  <link rel="stylesheet" href="/libraries/temibox/extensions/icons/icons.min.css">
</head>
<body>
  <div data-component="alert" class="tmb-alert" role="alert">Bonjour Temibox !</div>

  <!-- Optional: Alpine.js (tabs, accordion, nav...), before the core -->
  <script type="module" src="/libraries/temibox/core/alpine.min.js"></script>
  <!-- Core: loads the components of the page, then starts Alpine.js -->
  <script type="module" src="/libraries/temibox/core/core.min.js"></script>
</body>
</html>
```

`data-component="<nom>"` sur un élément : le cœur charge le style du composant,
et son script s'il en a un. Le contenu ajouté ensuite par htmx
(`core/htmx.min.js`, facultatif) est pris en compte aussi.

Les fichiers peuvent aussi être liés à la main, sans `data-component` :

```html
<link rel="stylesheet" href="/libraries/temibox/components/tabs/tabs.min.css">
<script type="module" src="/libraries/temibox/components/tabs/tabs.min.js"></script>
```

## Drupal

Le [thème Temibox](https://www.drupal.org/project/temibox) demande la
bibliothèque avec Composer et charge ses fichiers lui-même.
