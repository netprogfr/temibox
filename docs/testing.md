# Test pages

English · [Français](testing.fr.md)

`tests/` holds one raw HTML page per component, with its variants and states.
They are for the development of the library; the documentation is on
[temibox.com](https://temibox.com).

```shell
bun run dev
```

The bar at the top of each page, or the URL, changes:

- `?files=src` (default): the sources, reloaded when they change;
- `?files=dist`: the built files, as a site loads them. Run `bun run build`
  first;
- `?theme=light` or `?theme=dark`.

## Before a release

Look at the pages changed, with `files=dist`:

- in light and dark themes;
- on a small screen (375px), without horizontal scrolling;
- with the keyboard only: focus visible, order, <kbd>Esc</kbd>;
- with the console open: no error, no missing file.

## Add a page

Copy `tests/table.html`, add it to `tests/index.html`. `tests/test.js` loads the
library and adds the bar. Images are in `tests/img/`.

The build never reads these pages: a Tailwind class used in one of them works
only if it is in `src/temibox/core/style/tmb-safelist.css`.
