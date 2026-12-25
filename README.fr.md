# Temibox

[English](README.md) · Français

Bibliothèque de design légère et très personnalisable, basée sur Tailwind CSS
et Alpine.js.

Documentation et exemples : [fr.temibox.com](https://fr.temibox.com) (français),
[temibox.com](https://temibox.com) (anglais).

## Utiliser

```shell
composer require netprogfr/temibox
```

ou copiez le dossier `dist/` : voir [Installer](docs/install.fr.md) et
[Personnaliser](docs/theming.fr.md).

## Développer

```shell
bun install
bun run dev     # pages de test des composants
bun run build   # dist/
```

Voir [Contribuer](CONTRIBUTING.fr.md), [Pages de test](docs/testing.fr.md) et
[Publier une version](docs/releasing.fr.md).

## Organisation

```
src/temibox/core/         styles de base, couleurs, utilitaires, chargement des composants
src/temibox/extensions/   extensions facultatives du cœur : icônes (police d'icônes),
                          grille et colonnes (mise en page)
src/temibox/components/   composants : <nom>/<nom>.css (+ <nom>.ts)
```

Construit dans `dist/` : `core/`, `extensions/<nom>/<nom>.min.css`,
`components/<nom>/<nom>.min.{css,js}`, `assets/` (police d'icônes).

Les icônes sont réparties par thème : `icons.min.css` est le jeu par défaut
(police, flèches, icônes système et utilisateurs, icônes des composants), et
chaque autre thème est un fichier facultatif chargé ensuite,
`extensions/icons/icons-<thème>.min.css` (social, communication, travel, time...).

`core.min.css` offre aussi aux sites des classes utilitaires Tailwind, listées
dans `src/temibox/core/style/tmb-safelist.css`. La construction ne lit que
`src/temibox/`, jamais les pages ni la documentation.

Les extensions peuvent être laissées de côté, pour d'autres icônes ou un autre
système de mise en page. Les composants qui en dépendent le disent dans leur
documentation : le pied de page utilise l'extension grille pour ses colonnes.

## Licence

[MIT](LICENSE). Les composants tiers ont leur propre licence, listée dans le
même fichier.
