# Changelog

English · [Français](CHANGELOG.fr.md)

## Unreleased

### Fixed
- Consent: while the banner is shown, the page keeps room for it at the bottom (`--tmb-consent-height`): the element focused with the keyboard is no longer behind the banner.
- Skip links: the target is no longer partly behind a fixed header; the address of the page is kept when the page has a `<base>` element.

## 0.4.1 (2026-12-27)

### Added
- Icons: play and pause (`.tmbi-play`, `.tmbi-pause`, in `icons-media.min.css`), filled, of the same width, to go with the text of a button. The icon font changes: update `assets/remixicon.woff2` and `icons.min.css` too.
- Table: `.tmb-table--striped`, every other row of the body on a light background of the primary color; the hidden rows are not counted.

### Fixed
- Code: the pink of the tags is readable (6:1 instead of 3.9:1), and the focus indicator of a code block is visible.
- Colors: `.tmb-text--gold` and `.tmbi--gold` darker, above 4.5:1 on white. Footer: the links within the text of the bottom part are underlined.
- Consent: the allow and deny buttons of the preferences (each service, all the services), once chosen, at 7:1 at least, like the other buttons.
- Tooltip: near an edge of the window, the text is no longer cut off (`--tmb-tooltip-shift`); below `md`, `--left` and `--right` show it above the element.

## 0.4.0 (2026-12-25)

### Changed
- Versions renumbered to 0.x, the library being in early development: 3.6.0 is now 0.3.6.
- Buttons: 7:1 contrast at least in every state (gold and yellow darker), and a two-tone focus indicator, visible on every background, instead of a change of color.
- Banner with an image on half or a third: a slower, eased melt of the image into the color (no visible edge).

### Added
- Banner with an image on half or a third: a slideshow of several pictures (up to 5) melting into each other, with a pause / play button (`data-banner-interval`, default 11 seconds, `data-banner-pause`, `data-banner-play`); the first picture only for the visitors who prefer reduced motion.
- Fonts: nine display fonts for the headings and the logo, by family: Oswald (condensed), Pacifico and Caveat Brush (handwriting), Special Elite (typewriter), Rye (western), Pirata One (blackletter), Stardos Stencil (stencil), Rubik Dirt (distressed), Creepster (horror). The display fonts are listed by family in `fonts.css` and the test page.
- Banner with an image on half or a third (`.tmb-banner--half`, `.tmb-banner--third`): the length of the melt into the color is set by `--tmb-banner-melt` (width, default 85%) and `--tmb-banner-melt-y` (below `md`, height, default 70%).
- Text size: `data-font-size` on `<html>`, in points as in a word processor (10 to 16; 12: the size of the browser). Everything sized in rem follows, like a zoom.
- Fonts: `data-font-h1`, a font for the main heading only (h1, `.tmb-h1`; default: the font of the headings), e.g. a display font too heavy for the smaller headings.
- Colors: sky, the Tailwind palette (`--color-sky-*`, `bg-sky-*`, `text-sky-*`), next to blue; as a primary color (`data-primary="sky"`), a page background (`data-background="sky"`) and a variant of the components (`.tmb-text--sky`, `.tmb-bg--sky`, `.tmb-bg--sky-dark`, `.tmb-btn--sky`, `.tmb-tag--sky`, `.tmb-tile--sky`, `.tmb-hl--sky`, `.tmb-callout--sky`, `.tmb-block--sky`, `.tmb-quote--sky`, `.tmb-link--line-sky`, `.tmb-heading--sky`).

## 0.3.7 (2026-12-14, formerly 3.7.0)

### Added
- Components: table, notice, segmented control, skip links; error pages (403, 404) and login in a modal.
- Banner: full screen, image, fade, box, picture on half or a third of the band.
- Header: compact, brand zone. Navigation: search in the bar, short menu with a Menu button (up to `md` or `xl`).
- Card: compact, clickable, cropped image, footer on both sides. Tile: compact.
- Timeline: striped, horizontal. Carousel: slow. Calendar: tooltips, month limits.
- Search: autocomplete from a JSON index. Page background: `data-background`.
- Invalid fields: `aria-invalid="true"` on inputs, textareas, selects, checkboxes and groups of radios.

### Changed
- The library moves to GitHub; its documentation moves to temibox.com.
- The Tailwind classes of `core.min.css` are listed in `tmb-safelist.css`.
- Sidebar and list links: the current page in bold.

### Fixed
- The core no longer requests a missing script (404) for the components which only have styles.
- `.tmb-h5` missing from the styles of the headings; width of the tags in columns.

Earlier versions: [Packagist](https://packagist.org/packages/netprogfr/temibox).
