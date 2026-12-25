# Install

English · [Français](install.fr.md)

Temibox is used from its built files (`dist/`): no build step is needed in your
site.

## Get the files

With Composer (a Drupal library, installed in `web/libraries/temibox`):

```shell
composer require netprogfr/temibox
```

Otherwise, download the `dist/` folder of this repository and put it in your
site, for example in `/libraries/temibox/`.

## A page

```html
<!doctype html>
<html lang="en" data-theme="light">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>My site</title>
  <!-- Core: base styles, colors, utilities -->
  <link rel="stylesheet" href="/libraries/temibox/core/core.min.css">
  <!-- Optional: icons (tmbi-* classes) -->
  <link rel="stylesheet" href="/libraries/temibox/extensions/icons/icons.min.css">
</head>
<body>
  <div data-component="alert" class="tmb-alert" role="alert">Hello Temibox!</div>

  <!-- Optional: Alpine.js (tabs, accordion, nav...), before the core -->
  <script type="module" src="/libraries/temibox/core/alpine.min.js"></script>
  <!-- Core: loads the components of the page, then starts Alpine.js -->
  <script type="module" src="/libraries/temibox/core/core.min.js"></script>
</body>
</html>
```

`data-component="<name>"` on an element: the core loads the style of the
component, and its script if it has one. Content added later by htmx
(`core/htmx.min.js`, optional) is handled too.

The files can also be linked by hand, without `data-component`:

```html
<link rel="stylesheet" href="/libraries/temibox/components/tabs/tabs.min.css">
<script type="module" src="/libraries/temibox/components/tabs/tabs.min.js"></script>
```

## Drupal

The [Temibox theme](https://www.drupal.org/project/temibox) requires the
library with Composer and loads its files by itself.
