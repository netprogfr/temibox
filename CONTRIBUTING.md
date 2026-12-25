# Contributing

English · [Français](CONTRIBUTING.fr.md)

Issues and pull requests are welcome, in English.

```shell
git clone https://github.com/netprogfr/temibox.git
cd temibox
bun install
bun run dev     # test pages
bun run build   # dist/
```

## A component

`src/temibox/components/<name>/`:

- `<name>.css`: the styles, in the `components` layer. The comment at the top
  documents the markup and the variants;
- `<name>.ts`: imports the CSS, and holds the script if there is one.

Then add its [test page](docs/testing.md).

## Rules

- Light and split: a site loads only what it uses. What is optional goes in an
  extension, not in the core.
- Accessible: keyboard, focus, contrast, reduced motion, forced colors.
- Works in light and dark themes, and on small screens.
- Commit messages start with ADD, UP, FIX or REMOVE.
- `dist/` is versioned: commit it with the sources.
