// src/temibox/components/header/header.ts
//
// Header + navigation (.tmb-masthead, see header.css): fixed at the top of
// the window, and shown again when the page is scrolled up.
//
// - data-masthead-sticky="nav": the header scrolls away, the navigation
//   stays (sticky, top: minus the height of the header).
// - data-masthead-sticky="all": the header and the navigation stay.
// - data-masthead-reveal: out of the window while scrolling down, back as
//   soon as the page is scrolled up; with data-masthead-sticky="nav", only
//   the header leaves.
// - The focus in the masthead (keyboard) shows it.
// - scroll-padding-top of the page: the height of the fixed part, so that
//   the anchors are not hidden under it.
// - data-masthead-scroll on an ancestor: the element that scrolls, instead
//   of the window (demo in a box).
// - Header + hero (.tmb-masthead--cover): never fixed.
import './header.css';

type Scroller = Window | HTMLElement;

function setup(root: HTMLElement): void {
  if (root.dataset.mastheadReady) return;
  const sticky = root.dataset.mastheadSticky ?? '';
  const reveal = root.hasAttribute('data-masthead-reveal');
  // Not fixed: without the options, and for the header + hero (cover).
  if ((!sticky && !reveal) || root.classList.contains('tmb-masthead--cover')) return;
  root.dataset.mastheadReady = 'true';

  const header = root.querySelector<HTMLElement>(':scope > .tmb-header');
  const box = root.closest<HTMLElement>('[data-masthead-scroll]');
  const scroller: Scroller = box ?? window;
  const scrollTop = () => (box ? box.scrollTop : window.scrollY);
  const page = box ?? document.documentElement;

  // Marker just before the masthead: where it starts in the page.
  const marker = document.createElement('div');
  marker.setAttribute('aria-hidden', 'true');
  root.before(marker);
  // Scrolled past the start of the masthead (pixels, 0 above it).
  const past = () => Math.max(0, (box ? box.getBoundingClientRect().top : 0) - marker.getBoundingClientRect().top);

  let last = scrollTop();
  let hidden = false;
  let frame = 0;

  const headerHeight = () => (header ? header.offsetHeight : 0);

  // "nav": the header out of the window (top: minus its height); "all" and
  // reveal alone: top 0.
  function layout(): void {
    const top = sticky === 'nav' ? -headerHeight() : 0;
    root.style.setProperty('--tmb-masthead-top', `${top}px`);
    const kept = sticky === 'nav' ? root.offsetHeight - headerHeight() : root.offsetHeight;
    page.style.scrollPaddingTop = `${Math.max(0, kept)}px`;
  }

  // Reveal: shift of the masthead. Shown: "nav" brings the header back over
  // the navigation (as far as it is out of the window); hidden: the whole
  // masthead leaves ("nav": the navigation stays).
  function shift(value: boolean): void {
    hidden = value;
    let offset = 0;
    if (sticky === 'nav') {
      offset = hidden ? 0 : Math.min(headerHeight(), past());
    } else if (hidden) {
      offset = -root.offsetHeight;
    }
    root.style.setProperty('--tmb-masthead-shift', `${offset}px`);
  }

  function update(): void {
    frame = 0;
    const y = scrollTop();
    const delta = y - last;
    last = y;
    if (past() <= root.offsetHeight) {
      shift(false);
    } else if (Math.abs(delta) > 4) {
      shift(delta > 0);
    } else {
      shift(hidden);
    }
  }

  layout();
  if (reveal) {
    shift(false);
    scroller.addEventListener('scroll', () => {
      if (!frame) frame = requestAnimationFrame(update);
    }, { passive: true });
    root.addEventListener('focusin', () => shift(false));
  }
  new ResizeObserver(() => {
    layout();
    if (reveal) shift(hidden);
  }).observe(root);
}

function init(): void {
  document.querySelectorAll<HTMLElement>('.tmb-masthead').forEach(setup);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
document.addEventListener('htmx:afterSettle', init);
