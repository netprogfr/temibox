// src/temibox/components/image/image.ts
//
// Full width (.tmb-image--full) and full screen (.tmb-image--screen) images
// go from one edge of the window to the other. CSS alone centers them on
// their column (calc(50% - 50vw)), which is right only when the column is
// centered in the window; this script measures the real position of the
// column and the width of the window without the scrollbar.
//
// Recomputed when the window or the page changes (ResizeObserver on the
// body) and after an htmx swap.
import './image.css';

const SELECTOR = '.tmb-image--full, .tmb-image--screen';

function update(): void {
  const width = document.documentElement.clientWidth;

  for (const el of document.querySelectorAll<HTMLElement>(SELECTOR)) {
    const parent = el.parentElement;
    if (!parent) continue;
    const style = getComputedStyle(parent);
    const left =
      parent.getBoundingClientRect().left +
      parseFloat(style.borderLeftWidth) +
      parseFloat(style.paddingLeft);
    el.style.setProperty('--tmb-image-width', `${width}px`);
    el.style.setProperty('--tmb-image-shift', `${-left}px`);
  }
}

let frame = 0;
const schedule = () => {
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(update);
};

new ResizeObserver(schedule).observe(document.body);
document.body.addEventListener('htmx:afterSettle', schedule);
schedule();
