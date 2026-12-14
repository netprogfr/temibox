import '../style/core.css';
import { loadComponentsIn } from './component-loader';

if (import.meta.env.DEV) {
  // In dev, main.ts is responsible for loading Alpine/htmx itself,
  // since alpine-entry.ts / htmx-entry.ts are only used as separate
  // vendor bundles in prod (e.g. for Drupal integration)
  const { default: htmx } = await import('htmx.org');
  window.htmx = htmx;
  await import('htmx-ext-head-support');

  const { default: Alpine } = await import('alpinejs');
  window.Alpine = Alpine;
}

// The components of the page (CSS and JS of each [data-component]), with or
// without Alpine: the components with a script of their own (clock,
// carousel...) do not need it. With Alpine, their Alpine.data() are
// registered BEFORE starting Alpine, so they're known when Alpine scans the
// DOM.
await loadComponentsIn(document.body);
if (window.Alpine) {
  window.Alpine.start();
} else if (document.querySelector('[x-data]')) {
  console.warn('[Temibox] Alpine.js not found on window: the [x-data] components (tabs, accordion...) are not started. Load alpine.min.js.');
}

// Components inserted by HTMX. Alpine initializes new x-data as soon as
// they enter the DOM (MutationObserver): its mutations are deferred during
// the swap, the scripts of the new [data-component] are loaded, then the
// mutations are flushed, so that every Alpine.data() is registered first.
if (window.htmx) {
  let deferring = false;

  const flush = () => {
    if (!deferring) return;
    deferring = false;
    window.Alpine?.flushAndStopDeferringMutations();
  };

  document.body.addEventListener('htmx:beforeSwap', (event: Event) => {
    const detail = (event as CustomEvent).detail;
    if (detail.shouldSwap && window.Alpine && !deferring) {
      deferring = true;
      window.Alpine.deferMutations();
    }
  });

  document.body.addEventListener('htmx:afterSettle', async () => {
    // The whole page: main and out-of-band swaps settle separately.
    await loadComponentsIn(document.body);
    flush();
  });

  document.body.addEventListener('htmx:swapError', flush);
} else {
  console.warn('[Temibox] htmx not found on window — dynamic component loading via htmx:afterSettle is disabled.');
}