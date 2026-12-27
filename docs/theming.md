# Theming

English · [Français](theming.fr.md)

Everything is chosen with attributes on `<html>`.

| Attribute | Values | Default |
| --- | --- | --- |
| `data-theme` | `light`, `dark` | light |
| `data-primary` | `black`, `blue`, `fuchsia`, `gold`, `green`, `lime`, `orange`, `pink`, `red`, `silver`, `sky`, `teal`, `violet`, `yellow` | blue |
| `data-background` | a color: light shade behind the page, in light mode | white |
| `data-motion` | `off`: no animation | on, except for visitors who prefer reduced motion |
| `data-font-text`, `data-font-headings`, `data-font-logo` | a font of the fonts extension | system font |
| `data-font-h1` | a font of the fonts extension, for the main heading only | font of the headings |
| `data-font-size` | `10` to `16`: text size in points, as in a word processor | `12`, the size of the browser |

`data-primary` and `data-motion` also work on any container, for a part of the
page only.

## Theme of the visitor

In the `<head>`, before the page is drawn. The `display` component switches the
theme and keeps the choice.

```html
<script>
  (function () {
    var t; try { t = localStorage.getItem('tmb-theme'); } catch (e) {}
    var d = t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.dataset.theme = d ? 'dark' : 'light';
  })();
</script>
```

## Fonts

Self-hosted: load `extensions/fonts/fonts.min.css`, then the stylesheet of each
font used.

```html
<html data-font-text="roboto" data-font-headings="saira" data-font-logo="text">
```

## Utility classes

`core.min.css` contains the Temibox utilities (`tmb-text--center`,
`tmb-p--md`, `tmb-mt--sm`...) and a fixed list of Tailwind classes:
[`tmb-safelist.css`](../src/temibox/core/style/tmb-safelist.css). Any other
Tailwind class needs Tailwind in your site.
