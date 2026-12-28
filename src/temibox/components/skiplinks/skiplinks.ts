// src/temibox/components/skiplinks/skiplinks.ts
//
// Skip links (see skiplinks.css for the markup): the target of a link gets
// the focus, even when it is not focusable (tabindex="-1" added), so that
// the keyboard navigation continues from the section, in every browser.
import './skiplinks.css';

function go(event: Event): void {
  const link = event.currentTarget as HTMLAnchorElement;
  const id = decodeURIComponent(link.hash.slice(1));
  const target = id ? document.getElementById(id) : null;
  if (!target) return;
  event.preventDefault();
  if (!target.matches('a[href], button, input, select, textarea, [tabindex]')) {
    target.setAttribute('tabindex', '-1');
    target.setAttribute('data-skiplinks-target', '');
  }
  // Focus first: the skip links are hidden again, which moves the page.
  target.focus({ preventScroll: true });
  target.scrollIntoView();
  if (window.location.hash !== link.hash) {
    // Full address: a hash alone would be relative to <base>, if any.
    history.pushState(null, '', location.pathname + location.search + link.hash);
  }
}

function init(): void {
  document.querySelectorAll<HTMLAnchorElement>('.tmb-skiplinks a[href^="#"]').forEach((link) => {
    if (link.dataset.skiplinksReady) return;
    link.dataset.skiplinksReady = 'true';
    link.addEventListener('click', go);
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
document.addEventListener('htmx:afterSettle', init);
