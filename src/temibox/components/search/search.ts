// src/temibox/components/search/search.ts
//
// Search bar (see search.css). Without data-search-index, CSS only: a plain
// form sent to the search page.
//
// Autocomplete: with data-search-index (URL of a JSON index), the results
// are suggested under the input while typing (10 at most).
//
// <form class="tmb-search" role="search" action="/search" data-component="search"
//   data-search-index="/search-index.json"
//   data-search-none="No result" data-search-one="1 result" data-search-many="{n} results">
//   <label class="sr-only" for="search-q">Search the site</label>
//   <input type="search" id="search-q" name="q" placeholder="Search">
//   <button type="submit" class="tmb-search--button tmbi-search">Search</button>
// </form>
//
// The index: [{"title": "Button", "url": "/button", "text": "Keywords...",
// "group": "Components"}, ...]; "text" (searched, not shown) and "group"
// (shown under the title) are optional.
//
// - A result matches when every word typed is in its title or its text.
//   Case and accents are ignored ("ete" finds "Été"). Titles that start with
//   the text come first, then titles that contain it, then the others.
// - data-search-max: number of results (default 10); data-search-min:
//   characters before the suggestions (default 2).
// - Keyboard (ARIA combobox pattern): Down / Up move in the list, Enter
//   opens the chosen result (or sends the form when none is chosen),
//   Escape closes the list (then clears the input). A click outside closes.
// - The number of results is read by screen readers (live region), with the
//   texts of data-search-none / -one / -many ("{n}": the number).
// - The index is loaded once, at the first focus of the input (or the first
//   key typed).
import './search.css';

type Entry = { title: string; url: string; text?: string; group?: string };
type Indexed = Entry & { t: string; k: string };

/** Lower case, without accents, spaces collapsed. */
function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

const indexes = new Map<string, Promise<Indexed[]>>();

/** The index of a URL, loaded once for all the forms of the page. */
function load(url: string): Promise<Indexed[]> {
  let index = indexes.get(url);
  if (!index) {
    index = fetch(url)
      .then((response) => (response.ok ? response.json() : []))
      .then((entries: Entry[]) => entries.map((e) => ({ ...e, t: normalize(e.title), k: normalize(e.text ?? '') })))
      .catch(() => []);
    indexes.set(url, index);
  }
  return index;
}

/** Results for the query, best first. */
function find(index: Indexed[], query: string, max: number): Indexed[] {
  const q = normalize(query);
  const words = q.split(' ');
  const rank = (e: Indexed) => (e.t.startsWith(q) ? 0 : e.t.includes(q) ? 1 : 2);
  return index
    .filter((e) => words.every((w) => e.t.includes(w) || e.k.includes(w)))
    .sort((a, b) => rank(a) - rank(b) || a.title.localeCompare(b.title))
    .slice(0, max);
}

/** The title, with the typed words in <mark> (accents ignored). */
function highlight(title: string, query: string): DocumentFragment {
  const fragment = document.createDocumentFragment();
  const plain = normalize(title);
  // normalize() keeps one character per character here (accents removed,
  // single spaces in titles): the positions match the original title.
  const marks: boolean[] = new Array(title.length).fill(false);
  if (plain.length === title.length) {
    for (const word of normalize(query).split(' ').filter(Boolean)) {
      let at = plain.indexOf(word);
      while (at >= 0) {
        marks.fill(true, at, at + word.length);
        at = plain.indexOf(word, at + word.length);
      }
    }
  }
  let i = 0;
  while (i < title.length) {
    let j = i;
    while (j < title.length && marks[j] === marks[i]) j++;
    const text = document.createTextNode(title.slice(i, j));
    if (marks[i]) {
      const mark = document.createElement('mark');
      mark.append(text);
      fragment.append(mark);
    } else {
      fragment.append(text);
    }
    i = j;
  }
  return fragment;
}

let counter = 0;

function setup(form: HTMLFormElement): void {
  if (form.dataset.searchReady) return;
  const input = form.querySelector<HTMLInputElement>('input[type="search"], input[type="text"]');
  const url = form.dataset.searchIndex;
  if (!input || !url) return;
  form.dataset.searchReady = 'true';

  const id = `tmb-search-results-${++counter}`;
  const max = Number.parseInt(form.dataset.searchMax ?? '10', 10) || 10;
  const min = Number.parseInt(form.dataset.searchMin ?? '2', 10) || 1;

  const list = document.createElement('ul');
  list.className = 'tmb-search--results';
  list.id = id;
  list.setAttribute('role', 'listbox');
  list.setAttribute('aria-label', input.labels?.[0]?.textContent?.trim() || input.placeholder || 'Results');
  list.hidden = true;

  const status = document.createElement('p');
  status.className = 'sr-only';
  status.setAttribute('role', 'status');
  form.append(list, status);

  input.setAttribute('role', 'combobox');
  input.setAttribute('aria-autocomplete', 'list');
  input.setAttribute('aria-expanded', 'false');
  input.setAttribute('aria-controls', id);
  input.setAttribute('autocomplete', 'off');

  let results: Indexed[] = [];
  let active = -1;
  let index: Indexed[] | null = null;

  const count = (n: number) => {
    const text = n === 0 ? form.dataset.searchNone ?? 'No result'
      : n === 1 ? form.dataset.searchOne ?? '1 result'
        : form.dataset.searchMany ?? '{n} results';
    return text.replace('{n}', String(n));
  };

  const close = () => {
    list.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
    active = -1;
  };

  const select = (i: number) => {
    const options = list.querySelectorAll<HTMLElement>('[role="option"]');
    options.forEach((o, n) => o.setAttribute('aria-selected', String(n === i)));
    active = i;
    if (i >= 0 && options[i]) {
      input.setAttribute('aria-activedescendant', options[i].id);
      options[i].scrollIntoView({ block: 'nearest' });
    } else {
      input.removeAttribute('aria-activedescendant');
    }
  };

  const render = () => {
    const query = input.value;
    if (!index || normalize(query).length < min) {
      list.replaceChildren();
      status.textContent = '';
      close();
      return;
    }
    results = find(index, query, max);
    list.replaceChildren(...results.map((entry, n) => {
      const li = document.createElement('li');
      li.id = `${id}-${n}`;
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', 'false');
      const link = document.createElement('a');
      link.href = entry.url;
      link.tabIndex = -1;
      const title = document.createElement('span');
      title.className = 'tmb-search--result-title';
      title.append(highlight(entry.title, query));
      link.append(title);
      if (entry.group) {
        const group = document.createElement('span');
        group.className = 'tmb-search--result-group';
        group.textContent = entry.group;
        link.append(group);
      }
      li.append(link);
      return li;
    }));
    if (!results.length) {
      const li = document.createElement('li');
      li.className = 'tmb-search--empty';
      li.textContent = count(0);
      list.append(li);
    }
    status.textContent = count(results.length);
    list.hidden = false;
    input.setAttribute('aria-expanded', 'true');
    select(-1);
  };

  // The index: loaded at the first focus (or the first key, if the focus
  // came before the script), then the list is shown.
  const ready = () => {
    if (index) return;
    void load(url).then((loaded) => {
      index = loaded;
      if (input.value) render();
    });
  };
  input.addEventListener('focus', ready);
  input.addEventListener('input', () => (index ? render() : ready()));

  input.addEventListener('keydown', (event) => {
    const open = !list.hidden && results.length > 0;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      if (list.hidden) { render(); return; }
      if (!open) return;
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      const next = active + step;
      select(next < -1 ? results.length - 1 : next >= results.length ? -1 : next);
    } else if (event.key === 'Enter' && open && active >= 0) {
      event.preventDefault();
      window.location.assign(results[active].url);
    } else if (event.key === 'Escape') {
      if (!list.hidden) {
        event.preventDefault();
        close();
      }
    }
  });

  // Mouse: keep the focus in the input; a click opens the result.
  list.addEventListener('mousedown', (event) => event.preventDefault());

  document.addEventListener('click', (event) => {
    if (!form.contains(event.target as Node)) close();
  });
  input.addEventListener('blur', () => window.setTimeout(() => {
    if (!form.contains(document.activeElement)) close();
  }, 0));
}

function init(): void {
  document.querySelectorAll<HTMLFormElement>('form.tmb-search[data-search-index]').forEach(setup);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
document.addEventListener('htmx:afterSettle', init);
