// Loads the library in the test pages, and adds the bar at the top: the files
// tested and the theme.
//
// Two sets of files, kept from page to page:
//   ?files=src   the sources, served by "bun run dev" (default)
//   ?files=dist  the built files, as a site loads them
(function () {
  const params = new URLSearchParams(location.search);
  const store = {
    get(key) { try { return localStorage.getItem(key); } catch { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch { /* private mode */ } },
  };
  const choice = (name, values) => {
    const value = params.get(name);
    if (values.includes(value)) store.set('tmb-test-' + name, value);
    const kept = values.includes(value) ? value : store.get('tmb-test-' + name);
    return values.includes(kept) ? kept : values[0];
  };
  const files = choice('files', ['src', 'dist']);
  // The key of the display component of the library.
  const asked = params.get('theme');
  const theme = ['light', 'dark'].includes(asked) ? asked : (store.get('tmb-theme') === 'dark' ? 'dark' : 'light');
  store.set('tmb-theme', theme);
  document.documentElement.dataset.theme = theme;

  const fonts = ['amarante', 'caveat-brush', 'creepster', 'lato', 'montserrat', 'noto-sans', 'open-sans', 'oswald', 'pacifico', 'pirata-one', 'playwrite-fr-trad', 'poppins', 'roboto', 'rubik-dirt', 'rye', 'saira', 'special-elite', 'stardos-stencil', 'ubuntu'];
  const icons = ['brands', 'commerce', 'communication', 'design', 'editor', 'media', 'others', 'social', 'technical', 'time', 'travel', 'weather'];
  const extensions = [
    'fonts/fonts', ...fonts.map((name) => 'fonts/fonts-' + name),
    'icons/icons', ...icons.map((name) => 'icons/icons-' + name),
    'grid/grid', 'columns/columns', 'headings/headings', 'effects/effects',
  ];
  const head = [];
  if (files === 'dist') {
    head.push('<link rel="stylesheet" href="/dist/core/core.min.css">');
    extensions.forEach((path) => head.push(`<link rel="stylesheet" href="/dist/extensions/${path}.min.css">`));
    ['alpine', 'htmx', 'core'].forEach((name) => head.push(`<script type="module" src="/dist/core/${name}.min.js"></script>`));
  } else {
    extensions.forEach((path) => head.push(`<link rel="stylesheet" href="/src/temibox/extensions/${path}.css">`));
    head.push('<script type="module" src="/src/temibox/core/scripts/core.ts"></script>');
  }
  head.push('<link rel="stylesheet" href="test.css">');
  document.write(head.join('\n'));

  document.addEventListener('DOMContentLoaded', () => {
    const option = (value, current) => `<option${value === current ? ' selected' : ''}>${value}</option>`;
    const bar = document.createElement('nav');
    bar.className = 'test-bar';
    bar.setAttribute('aria-label', 'Tests');
    bar.innerHTML = `<a href="index.html">All the tests</a>
      <label>Files <select name="files">${['src', 'dist'].map((v) => option(v, files)).join('')}</select></label>
      <label>Theme <select name="theme">${['light', 'dark'].map((v) => option(v, theme)).join('')}</select></label>`;
    bar.addEventListener('change', (event) => {
      const url = new URL(location.href);
      url.searchParams.set(event.target.name, event.target.value);
      location.href = url.href;
    });
    document.body.prepend(bar);
  });
})();
