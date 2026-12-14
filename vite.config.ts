import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath } from 'node:url';
import { readdirSync, existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const componentsDir = path.resolve(__dirname, 'src/temibox/components');
const extensionsDir = path.resolve(__dirname, 'src/temibox/extensions');

// One entry per folder <dir>/<name>: <name>.ts if any (it imports the CSS),
// otherwise <name>.css. Plus one entry per <name>-<part>.css of the folder
// (optional parts, e.g. icons/icons-social.css), built next to <name>.
const folderOf: Record<string, string> = {};

function getEntries(dir: string): Record<string, string> {
  const entries: Record<string, string> = {};

  for (const name of readdirSync(dir)) {
    const tsFile = path.join(dir, name, `${name}.ts`);
    const cssFile = path.join(dir, name, `${name}.css`);

    if (existsSync(tsFile)) {
      entries[name] = tsFile;
    } else if (existsSync(cssFile)) {
      entries[name] = cssFile;
    }
    folderOf[name] = name;

    for (const file of readdirSync(path.join(dir, name))) {
      const part = file.match(new RegExp(`^(${name}-[a-z0-9-]+)\\.css$`))?.[1];
      if (!part) continue;
      entries[part] = path.join(dir, name, file);
      folderOf[part] = name;
    }
  }

  return entries;
}

function removeEmptyJsChunks(): Plugin {
  return {
    name: 'remove-empty-js-chunks',
    generateBundle(_, bundle) {
      for (const [fileName, chunk] of Object.entries(bundle)) {
        if (chunk.type !== 'chunk') continue;

        const code = chunk.code
          .replace(/\/\*[\s\S]*?\*\//g, '')
          .replace(/\/\/.*$/gm, '')
          .trim();

        if (code === '' || code === '"use strict";') {
          delete bundle[fileName];
        }
      }
    },
  };
}

// Licences of the fonts (extensions/fonts/files/LICENSE-<font>.txt): next to
// their stylesheets in dist/extensions/fonts (the font files go to assets/).
function copyFontLicenses(): Plugin {
  const dir = path.join(extensionsDir, 'fonts', 'files');
  return {
    name: 'copy-font-licenses',
    generateBundle() {
      if (!existsSync(dir)) return;
      for (const file of readdirSync(dir)) {
        if (!file.startsWith('LICENSE-')) continue;
        this.emitFile({ type: 'asset', fileName: `extensions/fonts/${file}`, source: readFileSync(path.join(dir, file)) });
      }
    },
  };
}

// bun run dev: the built files as they are for the test pages (?files=dist).
// Vite would transform them like sources, and break the paths of the loader.
function serveDist(): Plugin {
  const types: Record<string, string> = { '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2' };
  const dist = path.resolve(__dirname, 'dist');
  return {
    name: 'serve-dist',
    configureServer(server) {
      server.middlewares.use('/dist', (req, res, next) => {
        const file = path.join(dist, path.normalize(decodeURIComponent((req.url ?? '').split('?')[0])));
        const type = types[path.extname(file)];
        if (!type || !file.startsWith(dist + path.sep) || !existsSync(file)) return next();
        res.setHeader('Content-Type', type);
        res.setHeader('Cache-Control', 'no-store');
        res.end(readFileSync(file));
      });
    },
  };
}

const componentEntries = getEntries(componentsDir);
const extensionEntries = getEntries(extensionsDir);
const componentNames = new Set(Object.keys(componentEntries));
const extensionNames = new Set(Object.keys(extensionEntries));

// Entries without a script: a .css alone, or a .ts which only imports it. No
// .min.js is built for them (removeEmptyJsChunks): the loader must not ask
// for it.
const styleOnly = Object.entries({ ...extensionEntries, ...componentEntries })
  .filter(([, file]) => file.endsWith('.css') || readFileSync(file, 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '')
    .replace(/^\s*import\s+['"][^'"]+\.css['"];?\s*$/gm, '')
    .trim() === '')
  .map(([name]) => name);

for (const name of extensionNames) {
  if (componentNames.has(name)) throw new Error(`"${name}" is both a component and an extension`);
}

// components/<name> for a component, extensions/<name> for an optional
// extension of the core (icons, grid, columns), core for the rest.
const outputDir = (name: string) =>
  componentNames.has(name) ? `components/${folderOf[name]}`
  : extensionNames.has(name) ? `extensions/${folderOf[name]}`
  : 'core';

export default defineConfig({
  plugins: [tailwindcss(), removeEmptyJsChunks(), copyFontLicenses(), serveDist()],
  // Relative URLs in the built CSS (icon font: ../../assets/remixicon.*),
  // so that dist/ works from any folder (e.g. /libraries/temibox in Drupal).
  base: './',
  // bun run dev: the test pages.
  server: { open: '/tests/index.html' },
  define: { __STYLE_ONLY__: JSON.stringify(styleOnly) },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    cssCodeSplit: true,
    rollupOptions: {
      input: {
        core: path.resolve(__dirname, 'src/temibox/core/scripts/core.ts'),
        htmx: path.resolve(__dirname, 'src/temibox/core/scripts/vendor/htmx-entry.ts'),
        alpine: path.resolve(__dirname, 'src/temibox/core/scripts/vendor/alpine-entry.ts'),
        ...extensionEntries,
        ...componentEntries,
      },
      output: {
        entryFileNames: (chunk) => `${outputDir(chunk.name)}/[name].min.js`,
        chunkFileNames: 'core/chunks/[name].min.js',
        assetFileNames: (asset) => {
          const fullName = asset.names?.[0] ?? asset.name ?? '';

          if (fullName.endsWith('.css')) {
            const baseName = fullName.replace(/\.css$/, '');
            return `${outputDir(baseName)}/[name].min.css`;
          }

          return 'assets/[name][extname]';
        },
      },
      onwarn(warning, warn) {
        if (warning.code === 'EVAL') return;
        warn(warning);
      },
    },
  },
});