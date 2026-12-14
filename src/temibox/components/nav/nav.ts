// src/temibox/components/nav/nav.ts
//
// Main navigation, between the header and the banner: horizontal bar from
// md (768px); below, a "Menu" button opens and closes the list.
//
// <nav class="tmb-nav" x-data="nav" aria-label="Main">
//   <div class="tmb-nav--block tmb-container">
//     <button type="button" class="tmb-nav--toggle"
//       @click="toggle()" :class="icon" :aria-expanded="open"
//       aria-controls="main-menu">Menu</button>
//     <ul class="tmb-nav--menu" id="main-menu" :class="{ 'is-open': open }">
//       <li><a href="/" aria-current="page">Home</a></li>
//       <li>
//         <button type="button" class="tmb-nav--parent"
//           aria-expanded="false" aria-controls="sub-docs">Docs</button>
//         <ul class="tmb-nav--sub" id="sub-docs">
//           <li><a href="/docs/install">Install</a></li>
//         </ul>
//       </li>
//     </ul>
//   </div>
// </nav>
//
// Submenus (dropdown): a .tmb-nav--parent button followed by its
// .tmb-nav--sub list, or by a .tmb-nav--mega panel (mega menu: up to 4
// columns of up to 8 links, see nav.css). Click (or Enter/Space) opens it, one at a time;
// a click outside or Escape closes it. Below md, the submenu is nested in
// the list. A parent whose submenu holds the current page is .is-active.
//
// Without JavaScript (or before Alpine), the menu and the submenus stay
// visible: they are hidden only once the component is ready
// ([data-nav-ready]). Escape and a click on a link close the menu.
import './nav.css';
import type { AlpineComponent } from 'alpinejs';

type Nav = AlpineComponent<{
  open: boolean;
  readonly icon: string;
  init(): void;
  destroy(): void;
  toggle(): void;
  close(): void;
}>;

const parents = (el: HTMLElement) =>
  Array.from(el.querySelectorAll<HTMLButtonElement>('.tmb-nav--parent'));

/** Closes the submenus of the nav, except `keep`. */
function closeSubs(el: HTMLElement, keep?: HTMLButtonElement): void {
  for (const parent of parents(el)) {
    if (parent !== keep) parent.setAttribute('aria-expanded', 'false');
  }
}

function nav(): Nav {
  let outside: ((event: MouseEvent) => void) | null = null;

  return {
    open: false,

    get icon() {
      return this.open ? 'tmbi-cross' : 'tmbi-align-justify';
    },

    init() {
      const el = this.$el as HTMLElement;
      el.dataset.navReady = '';

      for (const parent of parents(el)) {
        parent.setAttribute('aria-expanded', 'false');
        // The current page is in this submenu.
        const sub = parent.nextElementSibling;
        if (sub?.querySelector('[aria-current="page"]')) parent.classList.add('is-active');
      }

      el.addEventListener('click', (event) => {
        const target = event.target as Element;
        const parent = target.closest<HTMLButtonElement>('.tmb-nav--parent');
        if (parent && el.contains(parent)) {
          const expanded = parent.getAttribute('aria-expanded') === 'true';
          closeSubs(el, parent);
          parent.setAttribute('aria-expanded', String(!expanded));
          return;
        }
        // A link closes the menu and the submenus (useful with htmx).
        if (target.closest('.tmb-nav--menu a')) {
          closeSubs(el);
          this.close();
        }
      });

      // Click outside: close the submenus (and the panel of a short menu).
      outside = (event) => {
        if (el.contains(event.target as Node)) return;
        closeSubs(el);
        if (el.classList.contains('tmb-nav--short')) this.close();
      };
      document.addEventListener('click', outside);

      el.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape') return;
        const open = parents(el).find((p) => p.getAttribute('aria-expanded') === 'true');
        if (open) {
          closeSubs(el);
          open.focus();
        } else if (this.open) {
          this.close();
          el.querySelector<HTMLElement>('.tmb-nav--toggle')?.focus();
        }
      });
    },

    destroy() {
      if (outside) document.removeEventListener('click', outside);
    },

    toggle() {
      this.open = !this.open;
    },

    close() {
      this.open = false;
    },
  };
}

window.Alpine!.data('nav', nav);
