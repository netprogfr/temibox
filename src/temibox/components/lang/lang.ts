// src/temibox/components/lang/lang.ts
//
// Language switcher, dropdown (.tmb-lang--dropdown): a <details> that works
// without JavaScript. The script closes it on a click outside, Escape (the
// focus goes back to the button) or the choice of a language.
import './lang.css';

function dropdowns(): NodeListOf<HTMLDetailsElement> {
  return document.querySelectorAll<HTMLDetailsElement>('.tmb-lang--dropdown details[open]');
}

document.addEventListener('click', (event) => {
  const target = event.target as Element;
  dropdowns().forEach((details) => {
    if (!details.contains(target) || target.closest('a')) details.open = false;
  });
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  dropdowns().forEach((details) => {
    const focused = details.contains(document.activeElement);
    details.open = false;
    if (focused) details.querySelector('summary')?.focus();
  });
});
