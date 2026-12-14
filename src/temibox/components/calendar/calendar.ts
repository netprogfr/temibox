// src/temibox/components/calendar/calendar.ts
//
// Compact month calendar (see calendar.css for the options): month and year
// as the caption of a table, previous / next month buttons, the days of the
// week with their first letter (<abbr> with the full name). Languages: en,
// fr, es, it, de (names of the months and days from Intl).
//
// Events (data-calendar-events, JSON { "2026-12-24": "Title" } or a list of
// titles for a day): the day is marked, and its titles shown in a tooltip
// on hover and on focus (the day becomes a button; Esc hides the tooltip).
// Limits: data-calendar-min (first month that can be shown, "2020-01-01" or
// "2020-01"), data-calendar-max (last one; default: December of next year);
// the previous / next button is disabled at the limit.
import './calendar.css';

const LANGS = ['en', 'fr', 'es', 'it', 'de'] as const;
type Lang = typeof LANGS[number];

const LABELS: Record<Lang, { prev: string; next: string; marked: string }> = {
  en: { prev: 'Previous month', next: 'Next month', marked: 'event' },
  fr: { prev: 'Mois précédent', next: 'Mois suivant', marked: 'événement' },
  es: { prev: 'Mes anterior', next: 'Mes siguiente', marked: 'evento' },
  it: { prev: 'Mese precedente', next: 'Mese successivo', marked: 'evento' },
  de: { prev: 'Vorheriger Monat', next: 'Nächster Monat', marked: 'Termin' },
};

function language(root: HTMLElement): Lang {
  const value = (root.dataset.calendarLang
    || root.closest<HTMLElement>('[lang]')?.lang
    || document.documentElement.lang || 'en').slice(0, 2).toLowerCase();
  return (LANGS as readonly string[]).includes(value) ? value as Lang : 'en';
}

const pad = (n: number) => String(n).padStart(2, '0');
const iso = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`;

function setup(root: HTMLElement): void {
  if (root.dataset.calendarReady) return;
  root.dataset.calendarReady = 'true';

  const lang = language(root);
  const labels = LABELS[lang];
  const firstDay = Math.min(6, Math.max(0, Number.parseInt(root.dataset.calendarFirstDay ?? '1', 10) || 0));
  const marked = new Set((root.dataset.calendarDates ?? '').split(/[\s,]+/).filter(Boolean));
  const events = new Map<string, string[]>();
  try {
    const data = JSON.parse(root.dataset.calendarEvents || '{}') as Record<string, string | string[]>;
    for (const [date, titles] of Object.entries(data)) {
      events.set(date, (Array.isArray(titles) ? titles : [titles]).map(String));
      marked.add(date);
    }
  } catch { /* no events */ }
  const today = new Date();
  const todayIso = iso(today.getFullYear(), today.getMonth(), today.getDate());

  // Months as numbers (year * 12 + month) for the limits.
  const monthOf = (value: string | undefined): number | null => {
    const m = /^(\d{4})-(\d{2})/.exec(value ?? '');
    return m ? Number(m[1]) * 12 + Number(m[2]) - 1 : null;
  };
  const min = monthOf(root.dataset.calendarMin);
  const max = monthOf(root.dataset.calendarMax) ?? (today.getFullYear() + 1) * 12 + 11;
  const clamp = (n: number) => Math.max(min ?? n, Math.min(max, n));

  const start = clamp(monthOf(root.dataset.calendarMonth) ?? today.getFullYear() * 12 + today.getMonth());
  let year = Math.floor(start / 12);
  let month = start % 12;

  const monthFormat = new Intl.DateTimeFormat(lang, { month: 'long', year: 'numeric' });
  const narrow = new Intl.DateTimeFormat(lang, { weekday: 'narrow' });
  const long = new Intl.DateTimeFormat(lang, { weekday: 'long' });
  const fullDate = new Intl.DateTimeFormat(lang, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  // 2023-01-01 was a Sunday: day d of the week (0 Sunday) is 2023-01-(1 + d).
  const weekdays = Array.from({ length: 7 }, (_, i) => (firstDay + i) % 7);
  const weekdayDate = (d: number) => new Date(2023, 0, 1 + d);

  const header = document.createElement('div');
  header.className = 'tmb-calendar--header';
  const prev = document.createElement('button');
  prev.type = 'button';
  prev.className = 'tmb-calendar--prev';
  prev.setAttribute('aria-label', labels.prev);
  const next = document.createElement('button');
  next.type = 'button';
  next.className = 'tmb-calendar--next';
  next.setAttribute('aria-label', labels.next);
  const title = document.createElement('p');
  title.className = 'tmb-calendar--title';
  title.setAttribute('aria-live', 'polite');
  title.id = `tmb-calendar-${Math.random().toString(36).slice(2, 9)}`;
  header.append(prev, title, next);

  const table = document.createElement('table');
  table.setAttribute('aria-labelledby', title.id);
  const head = table.createTHead().insertRow();
  weekdays.forEach((d) => {
    const th = document.createElement('th');
    th.scope = 'col';
    const abbr = document.createElement('abbr');
    abbr.title = long.format(weekdayDate(d));
    abbr.textContent = narrow.format(weekdayDate(d));
    th.append(abbr);
    head.append(th);
  });
  const body = table.createTBody();

  root.replaceChildren(header, table);
  root.lang ||= lang;

  let tips = 0;
  function render(): void {
    title.textContent = monthFormat.format(new Date(year, month, 1));
    const current = year * 12 + month;
    prev.disabled = min !== null && current <= min;
    next.disabled = current >= max;
    body.replaceChildren();
    const offset = (new Date(year, month, 1).getDay() - firstDay + 7) % 7;
    const days = new Date(year, month + 1, 0).getDate();
    let row = body.insertRow();
    for (let i = 0; i < offset; i++) row.insertCell();
    for (let day = 1; day <= days; day++) {
      if (row.cells.length === 7) row = body.insertRow();
      const date = new Date(year, month, day);
      const cell = row.insertCell();
      if (date.getDay() === 0 || date.getDay() === 6) cell.className = 'tmb-calendar--weekend';
      // The number, and the full date for the screen readers.
      const span = document.createElement('span');
      span.className = 'tmb-calendar--day';
      span.textContent = String(day);
      span.setAttribute('aria-hidden', 'true');
      const value = iso(year, month, day);
      let label = fullDate.format(date);
      if (value === todayIso) {
        span.setAttribute('aria-current', 'date');
        cell.setAttribute('aria-current', 'date');
      }
      if (marked.has(value)) {
        span.classList.add('tmb-calendar--marked');
        label += ` (${labels.marked})`;
      }
      const titles = events.get(value);
      if (titles) {
        // Event day: a button (focus), its titles in a tooltip.
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'tmb-calendar--event';
        button.setAttribute('aria-label', label);
        const tip = document.createElement('span');
        tip.className = 'tmb-calendar--tooltip';
        tip.setAttribute('role', 'tooltip');
        tip.id = `${title.id}-tip-${++tips}`;
        tip.innerHTML = titles.map((t) => `<span>${t.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)}</span>`).join('');
        button.setAttribute('aria-describedby', tip.id);
        button.append(span);
        cell.classList.add('tmb-calendar--has-event');
        cell.append(button, tip);
        continue;
      }
      const text = document.createElement('span');
      text.className = 'sr-only';
      text.textContent = label;
      cell.append(span, text);
    }
    while (row.cells.length < 7) row.insertCell();
  }

  function move(step: number): void {
    const n = clamp(year * 12 + month + step);
    year = Math.floor(n / 12);
    month = n % 12;
    render();
  }

  prev.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  // Esc hides the tooltip shown (WCAG 1.4.13); back on the next hover / focus.
  root.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') root.dataset.calendarDismissed = '';
  });
  const reset = () => { delete root.dataset.calendarDismissed; };
  root.addEventListener('focusin', reset);
  root.addEventListener('pointerover', reset);
  render();
}

function init(): void {
  document.querySelectorAll<HTMLElement>('.tmb-calendar').forEach(setup);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
document.addEventListener('htmx:afterSettle', init);
