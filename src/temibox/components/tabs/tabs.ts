// src/temibox/components/tabs/tabs.ts
//
// Tabs: a list of tabs (buttons) above their panels, one panel visible at a
// time.
//
// <div class="tmb-tabs" data-component="tabs" x-data="tabs">
//   <div class="tmb-tabs--list" aria-label="Example">
//     <button type="button" class="tmb-tabs--tab" aria-controls="tab-one">One</button>
//     <button type="button" class="tmb-tabs--tab" aria-controls="tab-two">Two</button>
//   </div>
//   <div class="tmb-tabs--panel" id="tab-one">...</div>
//   <div class="tmb-tabs--panel" id="tab-two">...</div>
// </div>
//
// Each tab points to its panel with aria-controls. The roles (tablist, tab,
// tabpanel), aria-selected, aria-labelledby and tabindex are set by the
// script. The tab selected at start: the one with aria-selected="true",
// else the first.
//
// Keyboard: Left / Right arrows (looping), Home, End move to a tab and
// select it; Tab goes to the panel.
//
// Without JavaScript (or before Alpine), the tabs are hidden and all the
// panels stay visible, one after the other ([data-tabs-ready]).
//
// The panel of the selected tab fades in ([data-tabs-animate], not at
// start).
import './tabs.css';
import type { AlpineComponent } from 'alpinejs';

type Tabs = AlpineComponent<{
  init(): void;
}>;

let counter = 0;

function tabs(): Tabs {
  return {
    init() {
      const el = this.$el as HTMLElement;
      const list = el.querySelector<HTMLElement>(':scope > .tmb-tabs--list');
      if (!list) return;

      const items = Array.from(list.querySelectorAll<HTMLButtonElement>('.tmb-tabs--tab'))
        .map((tab) => ({ tab, panel: document.getElementById(tab.getAttribute('aria-controls') ?? '') }))
        .filter((item): item is { tab: HTMLButtonElement; panel: HTMLElement } => {
          if (!item.panel) console.warn('[Temibox] tabs: panel not found for', item.tab);
          return item.panel !== null;
        });
      if (items.length === 0) return;

      list.setAttribute('role', 'tablist');
      for (const { tab, panel } of items) {
        if (!tab.id) tab.id = `tmb-tab-${++counter}`;
        tab.setAttribute('role', 'tab');
        panel.setAttribute('role', 'tabpanel');
        panel.setAttribute('aria-labelledby', tab.id);
        panel.tabIndex = 0;
      }

      const select = (index: number, focus = false) => {
        // After the first selection: the panels fade in (tabs.css).
        if (el.dataset.tabsReady !== undefined) el.dataset.tabsAnimate = '';
        items.forEach(({ tab, panel }, i) => {
          const selected = i === index;
          tab.setAttribute('aria-selected', String(selected));
          tab.tabIndex = selected ? 0 : -1;
          panel.hidden = !selected;
        });
        if (focus) items[index].tab.focus();
      };

      const initial = items.findIndex(({ tab }) => tab.getAttribute('aria-selected') === 'true');
      select(Math.max(initial, 0));
      el.dataset.tabsReady = '';

      list.addEventListener('click', (event) => {
        const tab = (event.target as Element).closest<HTMLButtonElement>('.tmb-tabs--tab');
        const index = items.findIndex((item) => item.tab === tab);
        if (index >= 0) select(index);
      });

      list.addEventListener('keydown', (event) => {
        const current = items.findIndex(({ tab }) => tab === document.activeElement);
        if (current < 0) return;
        const last = items.length - 1;
        const next = {
          ArrowRight: current === last ? 0 : current + 1,
          ArrowLeft: current === 0 ? last : current - 1,
          Home: 0,
          End: last,
        }[event.key];
        if (next === undefined) return;
        event.preventDefault();
        select(next, true);
      });
    },
  };
}

window.Alpine!.data('tabs', tabs);
