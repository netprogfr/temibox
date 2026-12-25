// src/temibox/components/banner/banner.ts
//
// Banner with an image on half or a third (.tmb-banner--half,
// .tmb-banner--third) and several pictures (<img class="tmb-banner--picture">,
// up to 5): a slideshow, the pictures melting into each other (cross fade,
// see banner.css). One picture at a time, the next every
// data-banner-interval seconds (on the section, default 11). A pause / play
// button (WCAG 2.2.2: moving content that lasts over 5 seconds), its labels
// in data-banner-pause and data-banner-play. Paused while the page is
// hidden; no slideshow (the first picture only) for the visitors who prefer
// reduced motion and under data-motion="off". Without JavaScript: the first
// picture.
import './banner.css';

const MAX = 5;

function setup(root: HTMLElement): void {
  if (root.dataset.bannerReady) return;
  const pictures = Array.from(root.querySelectorAll<HTMLElement>(':scope > .tmb-banner--picture')).slice(0, MAX);
  if (pictures.length < 2) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || root.closest('[data-motion="off"]')) return;
  root.dataset.bannerReady = 'true';

  const seconds = Number(root.dataset.bannerInterval);
  const interval = (Number.isFinite(seconds) && seconds >= 3 ? seconds : 11) * 1000;
  // The length of the fade (--tmb-banner-fade-duration, banner.css).
  const duration = getComputedStyle(pictures[0]).transitionDuration.split(',')[0].trim();
  const fade = parseFloat(duration) * (duration.endsWith('ms') ? 1 : 1000) || 1500;
  const pauseLabel = root.dataset.bannerPause || 'Pause the slideshow';
  const playLabel = root.dataset.bannerPlay || 'Play the slideshow';

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'tmb-banner--toggle';
  root.append(toggle);

  let current = 0;
  let playing = true;
  let timer: number | undefined;

  function show(index: number): void {
    const previous = pictures[current];
    current = index % pictures.length;
    pictures.forEach((picture) => {
      picture.removeAttribute('data-shown');
      picture.removeAttribute('data-leaving');
    });
    // The previous picture stays under the new one while it appears, then
    // goes: it would show through the melt of the new one (mask).
    const shown = pictures[current];
    if (previous !== shown) {
      previous.setAttribute('data-leaving', '');
      const leave = () => previous.removeAttribute('data-leaving');
      shown.addEventListener('transitionend', leave, { once: true });
      window.setTimeout(leave, fade + 100);
    }
    shown.setAttribute('data-shown', '');
  }

  function render(): void {
    toggle.setAttribute('aria-label', playing ? pauseLabel : playLabel);
    toggle.dataset.state = playing ? 'playing' : 'paused';
  }

  function start(): void {
    window.clearInterval(timer);
    timer = window.setInterval(() => {
      if (!document.hidden) show(current + 1);
    }, interval);
  }

  toggle.addEventListener('click', () => {
    playing = !playing;
    if (playing) start();
    else window.clearInterval(timer);
    render();
  });

  show(0);
  render();
  start();
}

function init(): void {
  document.querySelectorAll<HTMLElement>('.tmb-banner--half, .tmb-banner--third').forEach(setup);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
document.addEventListener('htmx:afterSettle', init);
