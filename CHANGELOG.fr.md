# Journal des modifications

[English](CHANGELOG.md) · Français

## Non publié

### Corrigé
- Consentement : tant que la bannière est affichée, la page lui garde de la place en bas (`--tmb-consent-height`) : l'élément qui a le focus au clavier n'est plus caché derrière elle.
- Liens d'évitement : la cible n'est plus en partie derrière un en-tête fixe ; l'adresse de la page est conservée quand la page contient un élément `<base>`.

## 0.4.1 (27 décembre 2026)

### Ajouté
- Icônes : lecture et pause (`.tmbi-play`, `.tmbi-pause`, dans `icons-media.min.css`), pleines, de même largeur, pour accompagner le texte d'un bouton. La police d'icônes change : mettre à jour aussi `assets/remixicon.woff2` et `icons.min.css`.
- Tableau : `.tmb-table--striped`, une ligne sur deux du corps du tableau sur un fond clair de la couleur principale ; les lignes masquées ne sont pas comptées.

### Corrigé
- Code : le rose des balises est lisible (6:1 au lieu de 3,9:1), et l'indicateur de focus d'un bloc de code est visible.
- Couleurs : `.tmb-text--gold` et `.tmbi--gold` plus foncés, au-dessus de 4,5:1 sur blanc. Pied de page : les liens placés dans le texte de la partie basse sont soulignés.
- Consentement : les boutons autoriser et refuser des préférences (par service et pour tous), une fois choisis, à 7:1 au moins, comme les autres boutons.
- Infobulle : près d'un bord de la fenêtre, le texte n'est plus coupé (`--tmb-tooltip-shift`) ; sous `md`, `--left` et `--right` l'affichent au-dessus de l'élément.

## 0.4.0 (25 décembre 2026)

### Modifié
- Versions renumérotées en 0.x, la bibliothèque étant en début de développement : 3.6.0 devient 0.3.6.
- Boutons : contraste d'au moins 7:1 dans tous les états (doré et jaune plus foncés), et un indicateur de focus à deux tons, visible sur tous les fonds, au lieu d'un changement de couleur.
- Bannière avec une image sur la moitié ou un tiers : fondu de l'image dans la couleur plus lent et adouci (sans bord visible).

### Ajouté
- Bannière avec une image sur la moitié ou un tiers : un diaporama de plusieurs images (5 au plus) qui se fondent l'une dans l'autre, avec un bouton pause / lecture (`data-banner-interval`, 11 secondes par défaut, `data-banner-pause`, `data-banner-play`) ; la première image seulement pour les visiteurs qui préfèrent réduire les animations.
- Polices : neuf polices de titrage pour les titres et le logo, par famille : Oswald (étroite), Pacifico et Caveat Brush (manuscrites), Special Elite (machine à écrire), Rye (western), Pirata One (gothique), Stardos Stencil (pochoir), Rubik Dirt (usée), Creepster (horreur). Elles sont listées par famille dans `fonts.css` et sur la page de test.
- Bannière avec une image sur la moitié ou un tiers (`.tmb-banner--half`, `.tmb-banner--third`) : la longueur du fondu se règle avec `--tmb-banner-melt` (largeur, 85 % par défaut) et `--tmb-banner-melt-y` (sous `md`, hauteur, 70 % par défaut).
- Taille du texte : `data-font-size` sur `<html>`, en points comme dans un traitement de texte (10 à 16 ; 12 : la taille du navigateur). Tout ce qui est en rem suit, comme un zoom.
- Polices : `data-font-h1`, une police pour le titre principal seulement (h1, `.tmb-h1` ; par défaut : la police des titres), par exemple une police trop chargée pour les titres plus petits.
- Couleurs : sky, la palette de Tailwind (`--color-sky-*`, `bg-sky-*`, `text-sky-*`), à côté de blue ; en couleur principale (`data-primary="sky"`), en fond de page (`data-background="sky"`) et en variante des composants (`.tmb-text--sky`, `.tmb-bg--sky`, `.tmb-bg--sky-dark`, `.tmb-btn--sky`, `.tmb-tag--sky`, `.tmb-tile--sky`, `.tmb-hl--sky`, `.tmb-callout--sky`, `.tmb-block--sky`, `.tmb-quote--sky`, `.tmb-link--line-sky`, `.tmb-heading--sky`).

## 0.3.7 (14 décembre 2026, anciennement 3.7.0)

### Ajouté
- Composants : tableau, avis, contrôle segmenté, liens d'évitement ; pages d'erreur (403, 404) et connexion dans une fenêtre modale.
- Bannière : plein écran, image, fondu, boîte, image sur la moitié ou un tiers du bandeau.
- En-tête : compact, zone de marque. Navigation : recherche dans la barre, menu court avec un bouton Menu (jusqu'à `md` ou `xl`).
- Carte : compacte, cliquable, image recadrée, pied des deux côtés. Tuile : compacte.
- Frise : rayée, horizontale. Carrousel : lent. Calendrier : info-bulles, limites de mois.
- Recherche : autocomplétion depuis un index JSON. Fond de page : `data-background`.
- Champs invalides : `aria-invalid="true"` sur les champs, zones de texte, listes, cases à cocher et groupes de boutons radio.

### Modifié
- La bibliothèque passe sur GitHub ; sa documentation passe sur temibox.com.
- Les classes Tailwind de `core.min.css` sont listées dans `tmb-safelist.css`.
- Barre latérale et listes de liens : la page courante en gras.

### Corrigé
- Le cœur ne demande plus de script absent (404) pour les composants qui n'ont que des styles.
- `.tmb-h5` manquait dans les styles des titres ; largeur des étiquettes dans les colonnes.

Versions précédentes : [Packagist](https://packagist.org/packages/netprogfr/temibox).
