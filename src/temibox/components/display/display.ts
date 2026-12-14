// src/temibox/components/display/display.ts
//
// Display (theme) switcher: light <-> dark.
//
// Dark mode is driven by [data-theme="dark"] on <html> (see the dark
// variant in core.css). Until the user clicks, the theme follows the
// browser (prefers-color-scheme, live) and the button shows it. A click
// switches and keeps the choice in localStorage ("tmb-theme"); all the
// switchers of the page (and the other tabs) stay in sync.
//
// <button type="button" class="tmb-display" x-data="display"
//         @click="toggle()" :class="icon" :aria-label="label" :title="label">
//   <span class="tmb-display--label" x-text="text"></span>
// </button>
//
// Texts (optional, e.g. translations): data-text-light, data-text-dark
// (button text), data-label-light, data-label-dark (aria-label and title
// when the current theme is light / dark).
import './display.css';
import type { AlpineComponent } from 'alpinejs';

type Mode = 'light' | 'dark';

const STORAGE_KEY = 'tmb-theme';
const CHANGE_EVENT = 'tmb-theme-change';
const ICONS: Record<Mode, string> = { light: 'tmbi-sun', dark: 'tmbi-moon' };
const TEXTS: Record<Mode, string> = { light: 'Light', dark: 'Dark' };

const media = window.matchMedia('(prefers-color-scheme: dark)');

/** Choice of the user, or null (follow the browser). */
function storedMode(): Mode | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    if (value === 'light' || value === 'dark') return value;
  } catch {
    // Storage unavailable (private mode, blocked cookies).
  }
  return null;
}

function browserMode(): Mode {
  return media.matches ? 'dark' : 'light';
}

function store(mode: Mode): void {
  try {
    localStorage.setItem(STORAGE_KEY, mode);
  } catch {
    // Storage unavailable: the choice lasts for the page only.
  }
}

let current: Mode = storedMode() ?? browserMode();

/** Sets data-theme and color-scheme on <html>, and syncs the switchers. */
function apply(mode: Mode): void {
  current = mode;
  const root = document.documentElement;
  root.dataset.theme = mode;
  root.style.colorScheme = mode;
  window.dispatchEvent(new CustomEvent<Mode>(CHANGE_EVENT, { detail: mode }));
}

// Apply as soon as the script runs (once for the page).
apply(current);
// No choice yet: follow the browser setting.
media.addEventListener('change', () => {
  if (storedMode() === null) apply(browserMode());
});
// Choice made in another tab.
window.addEventListener('storage', (event) => {
  if (event.key !== null && event.key !== STORAGE_KEY) return;
  apply(storedMode() ?? browserMode());
});

type Display = AlpineComponent<{
  mode: Mode;
  data: DOMStringMap;
  readonly icon: string;
  readonly text: string;
  readonly label: string;
  init(): void;
  toggle(): void;
}>;

function display(): Display {
  return {
    mode: current,
    data: {},

    get icon() {
      return ICONS[this.mode];
    },
    get text() {
      return (this.mode === 'dark' ? this.data.textDark : this.data.textLight) ?? TEXTS[this.mode];
    },
    get label() {
      const custom = this.mode === 'dark' ? this.data.labelDark : this.data.labelLight;
      return custom ?? `Theme: ${TEXTS[this.mode]} (switch to ${TEXTS[this.mode === 'dark' ? 'light' : 'dark']})`;
    },

    init() {
      this.data = { ...this.$el.dataset };
      this.mode = current;
      window.addEventListener(CHANGE_EVENT, (event) => {
        this.mode = (event as CustomEvent<Mode>).detail;
      });
    },

    toggle() {
      const next: Mode = current === 'dark' ? 'light' : 'dark';
      store(next);
      apply(next);
    },
  };
}

window.Alpine!.data('display', display);
