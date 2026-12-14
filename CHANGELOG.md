# Changelog

## 3.7.0 (2026-12-14)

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
