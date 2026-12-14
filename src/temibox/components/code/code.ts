// src/temibox/components/code/code.ts
//
// Copy buttons ([data-copy]): the code of their .tmb-code block, or, with a
// value, the text of the element it selects, anywhere in the page:
//   <code id="install">composer require netprogfr/temibox</code>
//   <button type="button" data-copy="#install"><span data-copy-label>Copy</span></button>
// After the copy, the label shows "Copied !" for 2 seconds, then its own text
// again; data-copy-done="Copié !" on the button: another text (translation).
import './prism/prism.min.css';
import './code.css';
import './prism/prism.min.js';

const COPIED_LABEL = 'Copied !';

async function copyText(text: string): Promise<void> {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }
  // Repli pour http:// ou anciens navigateurs
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  const ok = document.execCommand('copy');
  document.body.removeChild(textarea);
  if (!ok) throw new Error('execCommand(copy) a échoué');
}

// Un seul écouteur, valable pour tout contenu injecté par htmx
document.addEventListener('click', async (event) => {
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-copy]');
  if (!button) return;

  // data-copy="<selector>": the element to copy; else the code of the block.
  const selector = button.dataset.copy;
  const code = selector
    ? document.querySelector(selector)
    : button.closest('.tmb-code')?.querySelector('code');
  if (!code) return;

  try {
    await copyText(code.textContent ?? '');
    const label = button.querySelector<HTMLElement>('[data-copy-label]');
    if (label) {
      // Its own text, kept at the first copy (a second click within the 2
      // seconds does not keep "Copied !").
      const text = (label.dataset.copyText ??= label.textContent ?? '');
      label.textContent = button.dataset.copyDone || COPIED_LABEL;
      window.setTimeout(() => (label.textContent = text), 2000);
    }
  } catch (err) {
    console.error('Copie impossible :', err);
  }
});

// Coloration syntaxique du contenu injecté par htmx
function highlight(root: ParentNode = document) {
  const Prism = (window as any).Prism;
  if (Prism) Prism.highlightAllUnder(root);
}

document.addEventListener('htmx:afterSettle', (e) => highlight(e.target as ParentNode));
document.addEventListener('DOMContentLoaded', () => highlight());