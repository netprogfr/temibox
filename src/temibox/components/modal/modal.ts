// src/temibox/components/modal/modal.ts
//
// Modal window on the native <dialog> element.
//
// <button type="button" data-modal-open="my-modal">Open</button>
//
// <dialog class="tmb-modal" id="my-modal" aria-labelledby="my-modal-title">
//   <div class="tmb-modal--header">
//     <h2 class="tmb-modal--title" id="my-modal-title">Title</h2>
//     <button type="button" class="tmb-modal--close" data-modal-close aria-label="Close"></button>
//   </div>
//   <div class="tmb-modal--body">...</div>
//   <div class="tmb-modal--footer">                     (optional)
//     <button type="button" class="tmb-btn--ghost" data-modal-close>Cancel</button>
//   </div>
// </dialog>
//
// - [data-modal-open="id"]: opens the dialog with this id (showModal()).
// - [data-modal-close]: closes the dialog that contains it.
// - Escape and a click on the backdrop close it too.
// - When it closes, the focus goes back to the button that opened it
//   (native behavior of <dialog>).
//
// From a script: document.getElementById('my-modal').showModal() / .close(),
// or the events "tmb-modal:open" and "tmb-modal:close" (detail: id; without
// an id, close closes the open modal), sent from anywhere in the page, e.g.
// with Alpine: @click="$dispatch('tmb-modal:open', { id: 'my-modal' })".
// The dialog sends the native "close" event.
//
// Listeners on the document: work for content injected by htmx.
import './modal.css';

function dialogById(id: unknown): HTMLDialogElement | null {
  const dialog = typeof id === 'string' ? document.getElementById(id) : null;
  if (dialog instanceof HTMLDialogElement) return dialog;
  console.warn('[Temibox] modal: dialog not found:', id);
  return null;
}

document.addEventListener('tmb-modal:open', (event) => {
  const dialog = dialogById((event as CustomEvent).detail?.id);
  if (dialog && !dialog.open) dialog.showModal();
});

document.addEventListener('tmb-modal:close', (event) => {
  const id = (event as CustomEvent).detail?.id;
  const dialog = id ? dialogById(id) : document.querySelector<HTMLDialogElement>('dialog.tmb-modal[open]');
  dialog?.close();
});

document.addEventListener('click', (event) => {
  const target = event.target as Element;

  const opener = target.closest<HTMLElement>('[data-modal-open]');
  if (opener) {
    const dialog = document.getElementById(opener.dataset.modalOpen ?? '');
    if (dialog instanceof HTMLDialogElement) {
      event.preventDefault();
      if (!dialog.open) dialog.showModal();
    } else {
      console.warn('[Temibox] modal: dialog not found for', opener);
    }
    return;
  }

  const closer = target.closest<HTMLElement>('[data-modal-close]');
  if (closer) {
    closer.closest<HTMLDialogElement>('dialog.tmb-modal')?.close();
    return;
  }

  // Click on the backdrop: the children fill the dialog, so the target is
  // the dialog itself only outside of its content.
  if (target instanceof HTMLDialogElement && target.matches('.tmb-modal[open]')) {
    const rect = target.getBoundingClientRect();
    const { clientX: x, clientY: y } = event as MouseEvent;
    const inside = x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
    if (!inside) target.close();
  }
});
