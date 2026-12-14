import htmx from 'htmx.org';
import 'htmx-ext-head-support';

// Same pattern as alpine-entry.ts: single source of truth for htmx,
// exposed on window so main.ts and component-loader.ts can rely on it.
window.htmx = htmx;