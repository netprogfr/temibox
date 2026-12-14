// src/temibox/components/summary/summary.ts
//
// Summary (table of contents): lists the h2 and h3 of an article, with
// anchors. The h3 are nested under the previous h2.
//
// <nav class="tmb-summary" data-component="summary" x-data="summary"
//      data-summary-target="#article" aria-label="Summary">
//   <div class="tmb-summary--title">Summary</div>
// </nav>
//
// Zone analyzed (first match):
//   1. data-summary-target: any CSS selector (the summary can be anywhere);
//   2. the <article> that contains the summary;
//   3. <main>, else <body>.
// Ignored: headings inside the summary, or inside [data-summary-ignore].
// Headings without id get one, from their text ("my-title", "my-title-2"...).
// Without any heading, the summary is hidden.
import './summary.css';
import type { AlpineComponent } from 'alpinejs';

type Summary = AlpineComponent<{
  init(): void;
}>;

function zone(el: HTMLElement): Element {
  const selector = el.dataset.summaryTarget;
  if (selector) {
    const target = document.querySelector(selector);
    if (target) return target;
    console.warn(`[Temibox] summary: target "${selector}" not found.`);
  }
  return el.closest('article') ?? document.querySelector('main') ?? document.body;
}

function slugify(text: string): string {
  const slug = text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return slug || 'section';
}

function ensureId(heading: HTMLElement): string {
  if (heading.id) return heading.id;
  const base = slugify(heading.textContent ?? '');
  let id = base;
  for (let i = 2; document.getElementById(id); i++) id = `${base}-${i}`;
  heading.id = id;
  return id;
}

function item(heading: HTMLElement): HTMLLIElement {
  const li = document.createElement('li');
  const link = document.createElement('a');
  link.href = `#${ensureId(heading)}`;
  link.textContent = heading.textContent?.trim() ?? '';
  li.append(link);
  return li;
}

function summary(): Summary {
  return {
    init() {
      const el = this.$el as HTMLElement;
      const root = zone(el);
      // Ignored zones are looked for inside the analyzed zone only.
      const ignored = (h: HTMLElement) => {
        const ignore = h.closest('[data-summary-ignore]');
        return ignore !== null && root.contains(ignore);
      };
      const headings = Array.from(root.querySelectorAll<HTMLElement>('h2, h3')).filter(
        (h) => !el.contains(h) && !ignored(h) && h.textContent?.trim()
      );

      el.querySelector(':scope > .tmb-summary--list')?.remove();
      el.hidden = headings.length === 0;
      if (el.hidden) return;

      const list = document.createElement('ol');
      list.className = 'tmb-summary--list';
      let parent: HTMLLIElement | null = null;

      for (const heading of headings) {
        const li = item(heading);
        if (heading.tagName === 'H3' && parent) {
          let sub = parent.querySelector(':scope > ol');
          if (!sub) {
            sub = document.createElement('ol');
            parent.append(sub);
          }
          sub.append(li);
        } else {
          list.append(li);
          if (heading.tagName === 'H2') parent = li;
        }
      }

      el.append(list);
    },
  };
}

window.Alpine!.data('summary', summary);
