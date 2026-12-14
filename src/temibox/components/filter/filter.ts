// src/temibox/components/filter/filter.ts
//
// Filter: a search field that filters a list of items while typing.
//
// <div class="tmb-filter" data-component="filter" x-data="filter">
//   <div class="tmb-filter--bar">
//     <div class="tmb-field tmbi-search">                  (input component, optional)
//       <input type="search" data-filter-input aria-label="Filter">
//     </div>
//     <p class="tmb-filter--count" data-filter-count></p>  (optional)
//   </div>
//
//   <div data-filter-group>                                (optional: hidden when empty)
//     <h2>Group</h2>
//     <a href="..." data-filter-item>Searched text</a>
//     <a href="..." data-filter-item="extra keywords">...</a>
//   </div>
//
//   <p class="tmb-filter--empty" data-filter-empty>No result.</p>  (optional)
// </div>
//
// - An item matches when every word typed is found in its text content and
//   in the value of its data-filter-item attribute (keywords). Case and
//   accents are ignored ("ete" finds "Été").
// - The groups ([data-filter-group]) without visible items are hidden.
// - [data-filter-empty] is shown only when nothing matches.
// - [data-filter-count]: number of visible items, with the texts of its
//   attributes data-filter-none, data-filter-one, data-filter-many ("{n}"
//   is the number). Defaults: "No result", "1 result", "{n} results".
//   Empty while the field is empty, unless data-filter-always is set.
// - Alpine state, usable in the markup: q (the text typed), found (number of
//   visible items), total (number of items).
//
// Items added later inside the component (htmx, x-for...) are taken into
// account at the next input. Without JavaScript, all the items stay visible
// and the search bar (.tmb-filter--bar) and the empty message are hidden.
import './filter.css';
import type { AlpineComponent } from 'alpinejs';

type Filter = AlpineComponent<{
  q: string;
  found: number;
  total: number;
  init(): void;
  apply(): void;
}>;

/** Lower case, without accents, spaces collapsed. */
function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function filter(): Filter {
  return {
    q: '',
    found: 0,
    total: 0,

    init() {
      const el = this.$root as HTMLElement;
      const input = el.querySelector<HTMLInputElement>('[data-filter-input]');
      if (input) {
        this.q = input.value;
        input.addEventListener('input', () => {
          this.q = input.value;
          this.apply();
        });
      } else {
        console.warn('[Temibox] filter: no [data-filter-input] in', el);
      }
      this.apply();
      el.dataset.filterReady = '';
    },

    apply() {
      const el = this.$root as HTMLElement;
      const words = normalize(this.q).split(' ').filter(Boolean);
      const items = Array.from(el.querySelectorAll<HTMLElement>('[data-filter-item]'));

      let found = 0;
      for (const item of items) {
        const haystack = normalize(`${item.textContent ?? ''} ${item.dataset.filterItem ?? ''}`);
        const match = words.every((word) => haystack.includes(word));
        item.hidden = !match;
        if (match) found++;
      }

      for (const group of el.querySelectorAll<HTMLElement>('[data-filter-group]')) {
        group.hidden = !group.querySelector('[data-filter-item]:not([hidden])');
      }

      for (const empty of el.querySelectorAll<HTMLElement>('[data-filter-empty]')) {
        empty.hidden = found > 0;
      }

      for (const count of el.querySelectorAll<HTMLElement>('[data-filter-count]')) {
        const always = count.hasAttribute('data-filter-always');
        const template =
          found === 0
            ? count.dataset.filterNone ?? 'No result'
            : found === 1
              ? count.dataset.filterOne ?? '1 result'
              : count.dataset.filterMany ?? '{n} results';
        count.textContent = words.length || always ? template.replace('{n}', String(found)) : '';
        count.setAttribute('aria-live', 'polite');
      }

      this.found = found;
      this.total = items.length;
    },
  };
}

window.Alpine!.data('filter', filter);
