# Personnaliser

[English](theming.md) · Français

Tout se choisit avec des attributs sur `<html>`.

| Attribut | Valeurs | Par défaut |
| --- | --- | --- |
| `data-theme` | `light`, `dark` | light |
| `data-primary` | `black`, `blue`, `fuchsia`, `gold`, `green`, `lime`, `orange`, `pink`, `red`, `silver`, `sky`, `teal`, `violet`, `yellow` | blue |
| `data-background` | une couleur : nuance claire derrière la page, en mode clair | blanc |
| `data-motion` | `off` : aucune animation | actives, sauf pour les visiteurs qui préfèrent réduire les animations |
| `data-font-text`, `data-font-headings`, `data-font-logo` | une police de l'extension fonts | police du système |
| `data-font-h1` | une police de l'extension fonts, pour le titre principal seulement | police des titres |
| `data-font-size` | `10` à `16` : taille du texte en points, comme dans un traitement de texte | `12`, la taille du navigateur |

`data-primary` et `data-motion` fonctionnent aussi sur n'importe quel conteneur,
pour une partie de la page seulement.

## Thème du visiteur

Dans le `<head>`, avant l'affichage de la page. Le composant `display` change le
thème et garde le choix.

```html
<script>
  (function () {
    var t; try { t = localStorage.getItem('tmb-theme'); } catch (e) {}
    var d = t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.dataset.theme = d ? 'dark' : 'light';
  })();
</script>
```

## Polices

Hébergées sur le site : chargez `extensions/fonts/fonts.min.css`, puis la feuille
de style de chaque police utilisée.

```html
<html data-font-text="roboto" data-font-headings="saira" data-font-logo="text">
```

## Classes utilitaires

`core.min.css` contient les utilitaires Temibox (`tmb-text--center`,
`tmb-p--md`, `tmb-mt--sm`...) et une liste fixe de classes Tailwind :
[`tmb-safelist.css`](../src/temibox/core/style/tmb-safelist.css). Toute autre
classe Tailwind demande Tailwind dans votre site.
