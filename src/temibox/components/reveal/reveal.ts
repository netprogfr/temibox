// src/temibox/components/reveal/reveal.ts
//
// Reveal on scroll: the elements fade in (and slide slightly) when they
// enter the window.
//
// <div data-component="reveal" data-reveal>...</div>
// <div data-component="reveal" data-reveal="left">...</div>
// <div class="tmb-grid" data-component="reveal" data-reveal-children>
//   <article class="tmb-card">...</article>   (one after the other)
// </div>
//
// - data-reveal: the element; value: "up" (default, slides upwards),
//   "down", "left", "right", "zoom" or "fade" (no slide).
// - data-reveal-children (same values): each child of the element, one
//   after the other (data-reveal-stagger: delay between two children, in
//   milliseconds, default 80).
// - Once only: a revealed element stays visible.
// - Without JavaScript, or when the motion is off (data-motion="off" on the
//   element or an ancestor, or the visitor prefers reduced motion), the
//   elements are visible at once.
import './reveal.css';

let observer: IntersectionObserver | null = null;

function motionOff(element: Element): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
    || element.closest('[data-motion="off"]') !== null
    || !('IntersectionObserver' in window);
}

function getObserver(): IntersectionObserver {
  observer ??= new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      (entry.target as HTMLElement).dataset.revealed = '';
      observer!.unobserve(entry.target);
    }
  }, { rootMargin: '0px 0px -10% 0px' });
  return observer;
}

function prepare(element: HTMLElement, effect: string, delay = 0): void {
  if (element.dataset.revealReady !== undefined) return;
  if (motionOff(element)) return;
  element.dataset.revealReady = effect || 'up';
  if (delay) element.style.setProperty('--tmb-reveal-delay', `${delay}ms`);
  // End of the reveal: the element gets its own transitions back.
  element.addEventListener('transitionend', function done(event) {
    if (event.target !== element || element.dataset.revealed === undefined) return;
    element.dataset.revealDone = '';
    element.removeEventListener('transitionend', done);
  });
  getObserver().observe(element);
}

function init(root: ParentNode = document): void {
  root.querySelectorAll<HTMLElement>('[data-reveal]').forEach((element) => {
    prepare(element, element.dataset.reveal ?? '');
  });
  root.querySelectorAll<HTMLElement>('[data-reveal-children]').forEach((parent) => {
    const step = Number.parseInt(parent.dataset.revealStagger ?? '', 10);
    const stagger = Number.isNaN(step) ? 80 : step;
    Array.from(parent.children).forEach((child, index) => {
      prepare(child as HTMLElement, parent.dataset.revealChildren ?? '', index * stagger);
    });
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => init());
} else {
  init();
}
document.addEventListener('htmx:afterSettle', (event) => init(event.target as ParentNode));
