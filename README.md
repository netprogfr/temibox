# Temibox

English · [Français](README.fr.md)

Highly customizable and lightweight design library based on Tailwind CSS and Alpine.js.

Documentation and examples: [temibox.com](https://temibox.com) (English),
[fr.temibox.com](https://fr.temibox.com) (French).

## Use

```shell
composer require netprogfr/temibox
```

or copy the `dist/` folder: see [Install](docs/install.md) and
[Theming](docs/theming.md).

## Develop

```shell
bun install
bun run dev     # test pages of the components
bun run build   # dist/
```

See [Contributing](CONTRIBUTING.md), [Test pages](docs/testing.md) and
[Releasing](docs/releasing.md).

## Structure

```
src/temibox/core/         base styles, colors, utilities, loading of the components
src/temibox/extensions/   optional extensions of the core: icons (icon font),
                          grid and columns (layout)
src/temibox/components/   components: <name>/<name>.css (+ <name>.ts)
```

Built in `dist/`: `core/`, `extensions/<name>/<name>.min.css`,
`components/<name>/<name>.min.{css,js}`, `assets/` (icon font).

The icons are split by theme: `icons.min.css` is the default set (font,
arrows, system and users icons, icons of the components), and each other theme
is an optional file loaded after it, `extensions/icons/icons-<theme>.min.css`
(social, communication, travel, time...).

`core.min.css` also offers Tailwind utility classes to the sites: they are listed
in `src/temibox/core/style/tmb-safelist.css`. The build reads only `src/temibox/`,
never the pages or the docs.

The extensions can be left out, to use other icons or another layout system.
The components that rely on one say so in their documentation: the footer
relies on the grid extension for its columns.

## License

[MIT](LICENSE). Third-party components under their own licenses, listed in the same file.
