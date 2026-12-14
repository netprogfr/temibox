import './accordion.css';
import type { AlpineComponent } from 'alpinejs';

type Accordion = AlpineComponent<{
  init(): void;
}>;

function accordion(): Accordion {
  return {
    init() {
      const detailsElements = this.$el.querySelectorAll<HTMLDetailsElement>('details');

      detailsElements.forEach((detail) => {
        detail.addEventListener('toggle', () => {
          if (detail.open) {
            // Close all other <details> in the same group
            detailsElements.forEach((otherDetail) => {
              if (otherDetail !== detail) otherDetail.open = false;
            });
          }
        });
      });
    },
  };
}

window.Alpine!.data('accordion', accordion);