// src/temibox/components/notice/notice.ts
//
// Notice: a band of important information at the top of the page, that the
// visitor may close (see notice.css for the markup).
//
// - The close button hides the notice; the focus goes to the next focusable
//   element of the page (not lost on the body).
// - data-notice-id: the notice stays closed on the other pages and on the
//   next visits (localStorage key "tmb-notice:<id>"). Change the id to show
//   a new message.
import './notice.css';

const SELECTOR = '.tmb-notice, .tmb-notice--warning, .tmb-notice--alert';
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function key(notice: HTMLElement): string | null {
  return notice.dataset.noticeId ? `tmb-notice:${notice.dataset.noticeId}` : null;
}

function closed(notice: HTMLElement): boolean {
  const k = key(notice);
  try {
    return k !== null && localStorage.getItem(k) === 'closed';
  } catch {
    return false;
  }
}

// First focusable element after the notice, in the order of the page.
function next(notice: HTMLElement): HTMLElement | null {
  const all = [...document.querySelectorAll<HTMLElement>(FOCUSABLE)];
  return all.find((el) => !notice.contains(el)
    && (notice.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0
    && el.offsetParent !== null) ?? null;
}

function close(notice: HTMLElement): void {
  const target = next(notice);
  notice.hidden = true;
  const k = key(notice);
  if (k) {
    try { localStorage.setItem(k, 'closed'); } catch { /* private browsing: for this page only */ }
  }
  if (target) target.focus();
  notice.dispatchEvent(new CustomEvent('tmb-notice:close', { bubbles: true }));
}

function setup(notice: HTMLElement): void {
  if (notice.dataset.noticeReady !== undefined) return;
  if (closed(notice)) {
    notice.hidden = true;
  }
  notice.setAttribute('data-notice-ready', '');
  notice.querySelector<HTMLElement>('.tmb-notice--close')?.addEventListener('click', () => close(notice));
}

function init(): void {
  document.querySelectorAll<HTMLElement>(SELECTOR).forEach(setup);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
document.addEventListener('htmx:afterSettle', init);
