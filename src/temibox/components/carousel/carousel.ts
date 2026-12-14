// src/temibox/components/carousel/carousel.ts
//
// Carousel: up to 3 slides, one visible at a time (see carousel.css for the
// markup). Adds the controls: previous / next chevrons and one numbered
// button per slide; arrow keys on the controls, swipe on touch screens.
// The hidden slides are inert (not focusable, not read); the new slide is
// announced (polite live region).
//
// Events, on the .tmb-carousel element:
// - sent: "tmb-carousel:change" (detail: index, from 0, and total) when the
//   slide changes;
// - received: "tmb-carousel:go" (detail: index, from 0), e.g. with Alpine:
//   $dispatch on an element inside, or el.dispatchEvent(new CustomEvent(...)).
import './carousel.css';

const MAX = 3;

function label(root: HTMLElement, key: string, fallback: string): string {
  return root.dataset[key] || fallback;
}

function button(className: string, text: string, ariaLabel: string): HTMLButtonElement {
  const element = document.createElement('button');
  element.type = 'button';
  element.className = className;
  element.textContent = text;
  element.setAttribute('aria-label', ariaLabel);
  return element;
}

function setup(root: HTMLElement): void {
  if (root.dataset.carouselReady) return;
  const track = root.querySelector<HTMLElement>('.tmb-carousel--track');
  if (!track) return;
  const slides = Array.from(track.querySelectorAll<HTMLElement>(':scope > .tmb-carousel--slide')).slice(0, MAX);
  if (slides.length < 2) return;
  root.dataset.carouselReady = 'true';
  root.setAttribute('aria-roledescription', 'carousel');

  const slideLabel = (index: number) => label(root, 'carouselSlide', 'Slide %1 of %2')
    .replace('%1', String(index + 1)).replace('%2', String(slides.length));

  slides.forEach((slide, index) => {
    slide.setAttribute('role', 'group');
    slide.setAttribute('aria-roledescription', 'slide');
    slide.setAttribute('aria-label', slideLabel(index));
  });

  const controls = document.createElement('div');
  controls.className = 'tmb-carousel--controls';
  const prev = button('tmb-carousel--prev', '', label(root, 'carouselPrev', 'Previous slide'));
  const next = button('tmb-carousel--next', '', label(root, 'carouselNext', 'Next slide'));
  const numbers = slides.map((_, index) => button('tmb-carousel--number', String(index + 1), slideLabel(index)));
  const status = document.createElement('div');
  status.className = 'tmb-carousel--status';
  status.setAttribute('aria-live', 'polite');
  controls.append(prev, ...numbers, next);
  root.append(controls, status);

  let current = 0;
  function go(index: number, announce = true): void {
    current = (index + slides.length) % slides.length;
    root.style.setProperty('--tmb-carousel-index', String(current));
    slides.forEach((slide, i) => {
      slide.inert = i !== current;
      slide.setAttribute('aria-hidden', String(i !== current));
    });
    numbers.forEach((number, i) => {
      if (i === current) number.setAttribute('aria-current', 'true');
      else number.removeAttribute('aria-current');
    });
    if (announce) {
      status.textContent = slideLabel(current);
      root.dispatchEvent(new CustomEvent('tmb-carousel:change', { bubbles: true, detail: { index: current, total: slides.length } }));
    }
  }

  root.addEventListener('tmb-carousel:go', (event) => {
    const index = Number((event as CustomEvent).detail?.index);
    if (Number.isInteger(index)) go(index);
  });

  prev.addEventListener('click', () => go(current - 1));
  next.addEventListener('click', () => go(current + 1));
  numbers.forEach((number, index) => number.addEventListener('click', () => go(index)));

  // Arrow keys on the controls (reversed in right-to-left).
  controls.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    const rtl = getComputedStyle(root).direction === 'rtl';
    const step = (event.key === 'ArrowRight') !== rtl ? 1 : -1;
    event.preventDefault();
    go(current + step);
    numbers[current].focus();
  });

  // Swipe (touch screens).
  let startX: number | null = null;
  const viewport = root.querySelector<HTMLElement>('.tmb-carousel--viewport') ?? track;
  viewport.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'mouse') startX = event.clientX;
  });
  viewport.addEventListener('pointerup', (event) => {
    if (startX === null) return;
    const delta = event.clientX - startX;
    startX = null;
    if (Math.abs(delta) < 40) return;
    const rtl = getComputedStyle(root).direction === 'rtl';
    go(current + ((delta < 0) !== rtl ? 1 : -1));
  });
  viewport.addEventListener('pointercancel', () => { startX = null; });

  // Without JavaScript the viewport may have been scrolled: back to the start.
  viewport.scrollLeft = 0;
  go(0, false);
}

function init(): void {
  document.querySelectorAll<HTMLElement>('.tmb-carousel').forEach(setup);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
document.addEventListener('htmx:afterSettle', init);
