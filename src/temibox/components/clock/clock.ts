// src/temibox/components/clock/clock.ts
//
// Clock: the time of a place, a countdown to a date (opening of a place,
// event) or the time elapsed since a date. Updated every second.
//
// <div class="tmb-clock" data-clock="time" data-clock-zone="Asia/Tokyo"
//      data-clock-place="Tokyo"></div>
// <div class="tmb-clock" data-clock="countdown"
//      data-clock-date="2027-01-01T09:00:00+01:00"
//      data-clock-end="The shop is open!"></div>
// <div class="tmb-clock" data-clock="countup"
//      data-clock-date="2026-06-01T00:00:00+02:00"></div>
//
// - data-clock: "time" (default), "countdown" or "countup".
// - data-clock-zone: IANA time zone (Europe/Paris, Asia/Tokyo...) of the
//   time; default: the zone of the visitor.
// - data-clock-place: name of the place, shown under the time ("Paris"...).
// - data-clock-seconds="false": no seconds.
// - data-clock-hours: "24" (13:05) or "12" (01:05 PM) for the time of a
//   place; default: as the language of the page.
// - data-clock-date: ISO date of the countdown (end) or of the count up
//   (start), with its offset (+01:00) or Z.
// - data-clock-end: text shown at the end of the countdown (otherwise 0).
// - data-clock-title: text before the clock ("Opening in", "Open since"...).
// Labels (hours, days...) and figures follow the language of the page
// (lang attribute), with Intl. Variant: .tmb-clock--inline (one line).
// The content is built by the script; a "tmb:clock-end" event is sent on
// the element at the end of the countdown.
import './clock.css';

type Unit = 'day' | 'hour' | 'minute' | 'second' | 'period';

const lang = (el: Element) => el.closest('[lang]')?.getAttribute('lang') || navigator.language || 'en';

function unitLabel(locale: string, unit: Exclude<Unit, 'period'>, value: number, display: 'long' | 'short'): string {
  try {
    const parts = new Intl.NumberFormat(locale, { style: 'unit', unit, unitDisplay: display }).formatToParts(value);
    return parts.filter((part) => part.type === 'unit').map((part) => part.value).join('').trim();
  } catch {
    return unit + (value === 1 ? '' : 's');
  }
}

const pad = (value: number) => String(value).padStart(2, '0');

function el(tag: string, className: string, text = ''): HTMLElement {
  const node = document.createElement(tag);
  node.className = className;
  if (text) node.textContent = text;
  return node;
}

// Time of a zone: hours, minutes, seconds (24 h or 12 h: forced or as the
// language).
function timeParts(locale: string, zone: string | undefined, seconds: boolean, hours?: string): { value: string; unit: Unit }[] {
  const options: Intl.DateTimeFormatOptions = { hour: '2-digit', minute: '2-digit', second: '2-digit' };
  if (hours === '24') options.hourCycle = 'h23';
  else if (hours === '12') options.hourCycle = 'h12';
  let format: Intl.DateTimeFormat;
  try {
    format = new Intl.DateTimeFormat(locale, { ...options, timeZone: zone });
  } catch {
    format = new Intl.DateTimeFormat(locale, options);
  }
  const parts = format.formatToParts(new Date());
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? '';
  const result: { value: string; unit: Unit }[] = [
    { value: get('hour'), unit: 'hour' },
    { value: get('minute'), unit: 'minute' },
  ];
  if (seconds) result.push({ value: get('second'), unit: 'second' });
  // 12-hour languages: AM / PM, after the figures.
  const period = get('dayPeriod');
  if (period) result.push({ value: period, unit: 'period' });
  return result;
}

// Duration in days, hours, minutes, seconds (days only when not 0).
function durationParts(ms: number, seconds: boolean): { value: string; unit: Unit; number: number }[] {
  const total = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(total / 86400);
  const units: { value: string; unit: Unit; number: number }[] = [];
  if (days) units.push({ value: String(days), unit: 'day', number: days });
  const hours = Math.floor((total % 86400) / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  units.push({ value: pad(hours), unit: 'hour', number: hours });
  units.push({ value: pad(minutes), unit: 'minute', number: minutes });
  if (seconds) units.push({ value: pad(total % 60), unit: 'second', number: total % 60 });
  return units;
}

function render(clock: HTMLElement, body: HTMLElement): boolean {
  const locale = lang(clock);
  const mode = clock.dataset.clock || 'time';
  const seconds = clock.dataset.clockSeconds !== 'false';
  let units: { value: string; unit: Unit; number?: number }[];

  if (mode === 'time') {
    units = timeParts(locale, clock.dataset.clockZone || undefined, seconds, clock.dataset.clockHours);
  } else {
    const date = Date.parse(clock.dataset.clockDate ?? '');
    if (Number.isNaN(date)) {
      body.replaceChildren();
      return false;
    }
    const diff = mode === 'countdown' ? date - Date.now() : Date.now() - date;
    if (mode === 'countdown' && diff <= 0 && clock.dataset.clockEnd) {
      body.replaceChildren(el('p', 'tmb-clock--end', clock.dataset.clockEnd));
      return false;
    }
    units = durationParts(diff, seconds);
    if (mode === 'countdown' && diff <= 0) return false;
  }

  // Same units as before: only the values change (no flicker, no reflow).
  const current = body.querySelectorAll<HTMLElement>('.tmb-clock--unit');
  if (current.length !== units.length) {
    body.replaceChildren(
      ...units.map(() => {
        const unit = el('span', 'tmb-clock--unit');
        unit.append(el('span', 'tmb-clock--value'), el('span', 'tmb-clock--label'));
        return unit;
      }),
    );
  }
  // Inline variant: short units (h, min, s).
  const display = clock.classList.contains('tmb-clock--inline') ? 'short' : 'long';
  body.querySelectorAll<HTMLElement>('.tmb-clock--unit').forEach((node, index) => {
    const { value, unit, number } = units[index];
    const label = unit === 'period' ? '' : unitLabel(locale, unit, number ?? Number.parseInt(value, 10), display);
    (node.firstElementChild as HTMLElement).textContent = value;
    (node.lastElementChild as HTMLElement).textContent = label;
    node.dataset.unit = unit;
  });
  return true;
}

// Text for the screen readers, updated every minute (not every second).
function speak(body: HTMLElement, live: HTMLElement): void {
  const text = [...body.querySelectorAll<HTMLElement>('.tmb-clock--unit')]
    .filter((unit) => unit.dataset.unit !== 'second')
    .map((unit) => [...unit.children].map((part) => part.textContent).join(' ').trim())
    .join(', ');
  live.textContent = body.querySelector('.tmb-clock--end')?.textContent ?? text;
}

const clocks = new Set<HTMLElement>();

function setup(clock: HTMLElement): void {
  if (clock.dataset.clockReady) return;
  clock.dataset.clockReady = 'true';
  const mode = clock.dataset.clock || 'time';
  clock.setAttribute('role', mode === 'time' ? 'group' : 'timer');
  clock.replaceChildren();
  if (clock.dataset.clockTitle) clock.append(el('p', 'tmb-clock--title', clock.dataset.clockTitle));
  const body = el('div', 'tmb-clock--body');
  body.setAttribute('aria-hidden', 'true');
  const live = el('span', 'tmb-clock--sr');
  clock.append(body, live);
  if (mode === 'time') {
    const place = clock.dataset.clockPlace || clock.dataset.clockZone?.split('/').pop()?.replace(/_/g, ' ');
    if (place) clock.append(el('p', 'tmb-clock--place', place));
  }
  render(clock, body);
  speak(body, live);
  clocks.add(clock);
}

let minute = -1;
function tick(): void {
  const now = new Date().getMinutes();
  clocks.forEach((clock) => {
    if (!clock.isConnected) {
      clocks.delete(clock);
      return;
    }
    const body = clock.querySelector<HTMLElement>('.tmb-clock--body')!;
    const running = render(clock, body);
    if (now !== minute || !running) speak(body, clock.querySelector('.tmb-clock--sr')!);
    if (!running && clock.dataset.clock === 'countdown') {
      clocks.delete(clock);
      clock.dispatchEvent(new CustomEvent('tmb:clock-end', { bubbles: true }));
    }
  });
  minute = now;
  // Next second, aligned on the clock.
  setTimeout(tick, 1000 - (Date.now() % 1000) + 5);
}

function init(): void {
  document.querySelectorAll<HTMLElement>('.tmb-clock').forEach(setup);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
document.addEventListener('htmx:afterSettle', init);
tick();
