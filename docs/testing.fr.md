# Pages de test

[English](testing.md) · Français

`tests/` contient une page HTML brute par composant, avec ses variantes et ses
états. Elles servent au développement de la bibliothèque ; la documentation est
sur [fr.temibox.com](https://fr.temibox.com).

```shell
bun run dev
```

La barre en haut de chaque page, ou l'URL, change :

- `?files=src` (par défaut) : les sources, rechargées à chaque modification ;
- `?files=dist` : les fichiers construits, tels qu'un site les charge. Lancez
  d'abord `bun run build` ;
- `?theme=light` ou `?theme=dark`.

## Avant une version

Regardez les pages modifiées, avec `files=dist` :

- en thème clair et en thème sombre ;
- sur petit écran (375px), sans défilement horizontal ;
- au clavier seul : focus visible, ordre, <kbd>Échap</kbd> ;
- avec la console ouverte : aucune erreur, aucun fichier manquant.

## Ajouter une page

Copiez `tests/table.html`, ajoutez-la à `tests/index.html`. `tests/test.js`
charge la bibliothèque et ajoute la barre. Les images sont dans `tests/img/`.

La construction ne lit jamais ces pages : une classe Tailwind utilisée dans
l'une d'elles ne fonctionne que si elle est dans
`src/temibox/core/style/tmb-safelist.css`.
