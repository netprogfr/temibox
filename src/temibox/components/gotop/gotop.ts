// src/temibox/components/gotop/gotop.ts
//
// Go to top: a button fixed at the bottom of the window, shown once the page
// is scrolled; it scrolls back to the top of the page smoothly.
//
// <a href="#top" class="tmb-gotop tmbi-chevron-up" data-component="gotop">
//   <span class="tmb-gotop--label">Go to top</span>
// </a>
//
// - A link: without JavaScript, it goes to the anchor (href) and stays
//   visible.
// - data-gotop-offset: scroll (in pixels) from which the button is shown;
//   default: the height of the window.
// - Smooth scroll, unless the visitor prefers reduced motion or the motion
//   is off (data-motion="off" on the button or an ancestor). Then the focus
//   goes to the target of the link (the element with its id, otherwise the
//   <main>, otherwise the body), for the keyboard and the screen readers.
// - Variant .tmb-gotop--text: the label is visible next to the icon.
import './gotop.css';

const buttons = new Set<HTMLElement>();
let frame = 0;

function offset(button: HTMLElement): number {
  const value = Number.parseInt(button.dataset.gotopOffset ?? '', 10);
  return Number.isNaN(value) ? window.innerHeight : value;
}

function update(): void {
  frame = 0;
  buttons.forEach((button) => {
    if (!button.isConnected) {
      buttons.delete(button);
      return;
    }
    button.toggleAttribute('data-gotop-visible', window.scrollY > offset(button));
  });
}

function onScroll(): void {
  if (!frame) frame = requestAnimationFrame(update);
}

// Target of the link: focused after the scroll.
function target(button: HTMLElement): HTMLElement {
  const id = button.getAttribute('href')?.replace(/^#/, '') ?? '';
  const element = (id && document.getElementById(id)) || document.querySelector('main') || document.body;
  if (!element.matches('a[href], button, input, select, textarea, [tabindex]')) {
    element.setAttribute('tabindex', '-1');
  }
  return element as HTMLElement;
}

function goTop(event: Event): void {
  const button = event.currentTarget as HTMLElement;
  event.preventDefault();
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    || button.closest('[data-motion="off"]') !== null;
  window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  target(button).focus({ preventScroll: true });
}

function setup(button: HTMLElement): void {
  if (button.dataset.gotopReady) return;
  button.dataset.gotopReady = 'true';
  button.addEventListener('click', goTop);
  buttons.add(button);
}

function init(): void {
  document.querySelectorAll<HTMLElement>('.tmb-gotop').forEach(setup);
  update();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
document.addEventListener('htmx:afterSettle', init);
window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', onScroll, { passive: true });
