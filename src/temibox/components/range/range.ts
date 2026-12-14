// src/temibox/components/range/range.ts
//
// Range: fills the track up to the thumb (--tmb-range-progress, for the
// browsers without a native filled part) and shows the value in the
// <output for="<id of the input>"> elements.
import './range.css';

function update(input: HTMLInputElement): void {
  const min = Number.parseFloat(input.min || '0');
  const max = Number.parseFloat(input.max || '100');
  const value = Number.parseFloat(input.value);
  const progress = max > min ? ((value - min) / (max - min)) * 100 : 0;
  input.style.setProperty('--tmb-range-progress', `${progress}%`);
  if (input.id) {
    document.querySelectorAll<HTMLOutputElement>('output').forEach((output) => {
      if (output.htmlFor.contains(input.id)) output.value = input.value;
    });
  }
}

function isRange(target: EventTarget | null): target is HTMLInputElement {
  return target instanceof HTMLInputElement && target.type === 'range';
}

function init(): void {
  document.querySelectorAll<HTMLInputElement>('input[type="range"]').forEach(update);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
document.addEventListener('input', (event) => { if (isRange(event.target)) update(event.target); });
// Reset of a form: the values change without an input event.
document.addEventListener('reset', () => setTimeout(init));
document.addEventListener('htmx:afterSettle', init);
