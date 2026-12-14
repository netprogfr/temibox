// src/temibox/components/converter/converter.ts
//
// Converters (see converter.css for the options): temperature, VAT,
// measure, currency. The script builds the form in the element; every
// change updates the result at once (aria-live).
import './converter.css';

const LANGS = ['en', 'fr', 'de', 'es', 'it'] as const;
type Lang = typeof LANGS[number];

const LABELS: Record<Lang, Record<string, string>> = {
  en: {
    amount: 'Amount', rate: 'VAT rate', excl: 'Excl. tax', incl: 'Incl. tax', vat: 'VAT', given: 'The amount is',
    value: 'Value', from: 'From', to: 'To', swap: 'Swap the units', kind: 'Quantity',
    length: 'Length', mass: 'Mass', volume: 'Volume', area: 'Area', speed: 'Speed',
    rates: 'Rates of the European Central Bank on', fixed: 'Fixed rates', error: 'The rates could not be loaded.', loading: 'Loading the rates...',
  },
  fr: {
    amount: 'Montant', rate: 'Taux de TVA', excl: 'HT', incl: 'TTC', vat: 'TVA', given: 'Le montant est',
    value: 'Valeur', from: 'De', to: 'Vers', swap: 'Inverser les unités', kind: 'Grandeur',
    length: 'Longueur', mass: 'Masse', volume: 'Volume', area: 'Surface', speed: 'Vitesse',
    rates: 'Taux de la Banque centrale européenne du', fixed: 'Taux fixes', error: 'Les taux n’ont pas pu être chargés.', loading: 'Chargement des taux...',
  },
  de: {
    amount: 'Betrag', rate: 'MwSt.-Satz', excl: 'Netto', incl: 'Brutto', vat: 'MwSt.', given: 'Der Betrag ist',
    value: 'Wert', from: 'Von', to: 'Nach', swap: 'Einheiten tauschen', kind: 'Größe',
    length: 'Länge', mass: 'Masse', volume: 'Volumen', area: 'Fläche', speed: 'Geschwindigkeit',
    rates: 'Kurse der Europäischen Zentralbank vom', fixed: 'Feste Kurse', error: 'Die Kurse konnten nicht geladen werden.', loading: 'Kurse werden geladen...',
  },
  es: {
    amount: 'Importe', rate: 'Tipo de IVA', excl: 'Sin IVA', incl: 'Con IVA', vat: 'IVA', given: 'El importe es',
    value: 'Valor', from: 'De', to: 'A', swap: 'Invertir las unidades', kind: 'Magnitud',
    length: 'Longitud', mass: 'Masa', volume: 'Volumen', area: 'Superficie', speed: 'Velocidad',
    rates: 'Tipos del Banco Central Europeo del', fixed: 'Tipos fijos', error: 'No se pudieron cargar los tipos.', loading: 'Cargando los tipos...',
  },
  it: {
    amount: 'Importo', rate: 'Aliquota IVA', excl: 'Senza IVA', incl: 'IVA inclusa', vat: 'IVA', given: 'L’importo è',
    value: 'Valore', from: 'Da', to: 'A', swap: 'Inverti le unità', kind: 'Grandezza',
    length: 'Lunghezza', mass: 'Massa', volume: 'Volume', area: 'Superficie', speed: 'Velocità',
    rates: 'Tassi della Banca centrale europea del', fixed: 'Tassi fissi', error: 'Impossibile caricare i tassi.', loading: 'Caricamento dei tassi...',
  },
};

// Measures: factor to the base unit of each quantity (Intl unit names).
const MEASURES: Record<string, Record<string, number>> = {
  length: { millimeter: 0.001, centimeter: 0.01, meter: 1, kilometer: 1000, inch: 0.0254, foot: 0.3048, yard: 0.9144, mile: 1609.344 },
  mass: { gram: 0.001, kilogram: 1, ounce: 0.028349523125, pound: 0.45359237, stone: 6.35029318 },
  volume: { milliliter: 0.001, liter: 1, 'fluid-ounce': 0.0295735295625, gallon: 3.785411784 },
  area: { 'square-meter': 1, hectare: 10000, 'square-kilometer': 1e6, acre: 4046.8564224, 'square-foot': 0.09290304, 'square-mile': 2589988.110336 },
  speed: { 'kilometer-per-hour': 1 / 3.6, 'meter-per-second': 1, 'mile-per-hour': 0.44704, knot: 0.514444 },
};
// Units without an Intl name.
const SQUARE: Record<string, string> = { 'square-meter': 'm²', 'square-kilometer': 'km²', 'square-foot': 'ft²', 'square-mile': 'mi²' };

let counter = 0;

function language(root: HTMLElement): Lang {
  const value = (root.dataset.converterLang
    || root.closest<HTMLElement>('[lang]')?.lang
    || document.documentElement.lang || 'en').slice(0, 2).toLowerCase();
  return (LANGS as readonly string[]).includes(value) ? value as Lang : 'en';
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, props: Record<string, string> = {}, text = ''): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  for (const [name, value] of Object.entries(props)) element.setAttribute(name, value);
  if (text) element.textContent = text;
  return element;
}

function field(label: string, control: HTMLInputElement | HTMLSelectElement): HTMLDivElement {
  const id = control.id || `tmb-converter-${++counter}`;
  control.id = id;
  const wrapper = el('div');
  wrapper.append(el('label', { for: id }, label), control);
  return wrapper;
}

function numberInput(value = ''): HTMLInputElement {
  return el('input', { type: 'number', inputmode: 'decimal', step: 'any', value });
}

function select(options: [string, string][], selected?: string): HTMLSelectElement {
  const element = el('select');
  for (const [value, label] of options) {
    const option = el('option', { value }, label);
    if (value === selected) option.selected = true;
    element.append(option);
  }
  return element;
}

function read(input: HTMLInputElement): number {
  return Number.parseFloat(input.value.replace(',', '.'));
}

function unitName(lang: Lang, unit: string): string {
  if (SQUARE[unit]) return SQUARE[unit];
  try {
    const parts = new Intl.NumberFormat(lang, { style: 'unit', unit, unitDisplay: 'long' }).formatToParts(2);
    const name = parts.filter((p) => p.type === 'unit').map((p) => p.value).join(' ').trim();
    return name || unit;
  } catch {
    return unit;
  }
}

function live(): HTMLOutputElement {
  return el('output', { class: 'tmb-converter--result', 'aria-live': 'polite' });
}

// Temperature: three fields, each one updates the two others.
function temperature(root: HTMLElement, lang: Lang): void {
  const fmt = new Intl.NumberFormat(lang, { maximumFractionDigits: 2, useGrouping: false });
  const units: [string, string, (c: number) => number, (v: number) => number][] = [
    ['c', unitName(lang, 'celsius'), (c) => c, (v) => v],
    ['f', unitName(lang, 'fahrenheit'), (c) => c * 9 / 5 + 32, (v) => (v - 32) * 5 / 9],
    ['k', 'Kelvin', (c) => c + 273.15, (v) => v - 273.15],
  ];
  const row = el('div', { class: 'tmb-converter--row' });
  const inputs = units.map(([, label]) => {
    const input = numberInput();
    row.append(field(label.charAt(0).toLocaleUpperCase(lang) + label.slice(1), input));
    return input;
  });
  const update = (from: number) => {
    const value = read(inputs[from]);
    if (Number.isNaN(value)) return;
    const celsius = units[from][3](value);
    inputs.forEach((input, i) => {
      if (i !== from) input.value = fmt.format(units[i][2](celsius)).replace(',', '.');
    });
  };
  inputs.forEach((input, i) => input.addEventListener('input', () => update(i)));
  inputs[0].value = root.dataset.converterValue ?? '20';
  update(0);
  root.append(row);
}

// VAT: an amount excl. or incl. tax, a rate: excl. tax, VAT, incl. tax.
function vat(root: HTMLElement, lang: Lang, t: Record<string, string>): void {
  const money = new Intl.NumberFormat(lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const percent = new Intl.NumberFormat(lang, { maximumFractionDigits: 2 });
  const rates = (root.dataset.converterRates ?? '20,10,5.5,2.1').split(',').map((r) => Number.parseFloat(r)).filter((r) => !Number.isNaN(r));
  const amount = numberInput(root.dataset.converterValue ?? '100');
  const rate = select(rates.map((r) => [String(r), `${percent.format(r)} %`]));
  const row = el('div', { class: 'tmb-converter--row' });
  row.append(field(t.amount, amount), field(t.rate, rate));
  const name = `tmb-converter-mode-${++counter}`;
  const choices = el('fieldset', { class: 'tmb-converter--choices' });
  choices.append(el('legend', {}, t.given));
  const modes = (['excl', 'incl'] as const).map((mode, i) => {
    const input = el('input', { type: 'radio', name, value: mode });
    input.checked = i === 0;
    const label = el('label');
    label.append(input, ` ${t[mode]}`);
    choices.append(label);
    return input;
  });
  const table = el('table', { class: 'tmb-converter--table', 'aria-live': 'polite' });
  const update = () => {
    const value = read(amount);
    const r = Number.parseFloat(rate.value) / 100;
    if (Number.isNaN(value)) return;
    const excl = modes[1].checked ? value / (1 + r) : value;
    const rows: [string, number][] = [[t.excl, excl], [`${t.vat} (${percent.format(r * 100)} %)`, excl * r], [t.incl, excl * (1 + r)]];
    table.replaceChildren(...rows.map(([label, number]) => {
      const tr = el('tr');
      tr.append(el('th', { scope: 'row' }, label), el('td', {}, money.format(number)));
      return tr;
    }));
  };
  [amount, rate, ...modes].forEach((control) => control.addEventListener('input', update));
  modes.forEach((mode) => mode.addEventListener('change', update));
  update();
  root.append(row, choices, table);
}

// A value, a "from" and a "to" unit, a swap button, the result.
function pair(root: HTMLElement, t: Record<string, string>, options: [string, string][], from: string, to: string,
  convert: (value: number, from: string, to: string) => number | null, format: (value: number, unit: string) => string,
  before: HTMLElement[] = []): { refresh: () => void; setOptions: (options: [string, string][], from: string, to: string) => void } {
  const value = numberInput(root.dataset.converterValue ?? '1');
  const source = select(options, from);
  const target = select(options, to);
  const swap = el('button', { type: 'button', class: 'tmb-converter--swap', 'aria-label': t.swap, title: t.swap });
  const row = el('div', { class: 'tmb-converter--row' });
  row.append(field(t.value, value), field(t.from, source), swap, field(t.to, target));
  const result = live();
  const update = () => {
    const number = read(value);
    const converted = Number.isNaN(number) ? null : convert(number, source.value, target.value);
    result.textContent = converted === null ? '' : `${format(number, source.value)} = ${format(converted, target.value)}`;
  };
  swap.addEventListener('click', () => {
    [source.value, target.value] = [target.value, source.value];
    update();
  });
  [value, source, target].forEach((control) => control.addEventListener('input', update));
  [source, target].forEach((control) => control.addEventListener('change', update));
  root.append(...before, row, result);
  update();
  return {
    refresh: update,
    setOptions(next, f, tt) {
      source.replaceChildren(...select(next, f).children);
      target.replaceChildren(...select(next, tt).children);
      source.value = f;
      target.value = tt;
      update();
    },
  };
}

function measure(root: HTMLElement, lang: Lang, t: Record<string, string>): void {
  const number = new Intl.NumberFormat(lang, { maximumSignificantDigits: 6 });
  const kinds = Object.keys(MEASURES);
  const kind = select(kinds.map((k) => [k, t[k]]), root.dataset.converterKind ?? 'length');
  const options = (k: string): [string, string][] => Object.keys(MEASURES[k]).map((u) => [u, unitName(lang, u)]);
  const firstTwo = (k: string) => Object.keys(MEASURES[k]).slice(1, 3) as [string, string];
  const kindRow = el('div', { class: 'tmb-converter--row' });
  kindRow.append(field(t.kind, kind));
  const label = (u: string) => (SQUARE[u] ? SQUARE[u] : unitName(lang, u));
  const control = pair(root, t, options(kind.value), ...firstTwo(kind.value),
    (v, f, to) => (MEASURES[kind.value][f] && MEASURES[kind.value][to] ? v * MEASURES[kind.value][f] / MEASURES[kind.value][to] : null),
    (v, u) => {
      if (SQUARE[u]) return `${number.format(v)} ${SQUARE[u]}`;
      try {
        return new Intl.NumberFormat(lang, { style: 'unit', unit: u, unitDisplay: 'short', maximumSignificantDigits: 6 }).format(v);
      } catch {
        return `${number.format(v)} ${label(u)}`;
      }
    }, [kindRow]);
  kind.addEventListener('change', () => control.setOptions(options(kind.value), ...firstTwo(kind.value)));
}

function currency(root: HTMLElement, lang: Lang, t: Record<string, string>): void {
  const codes = (root.dataset.converterCurrencies ?? 'EUR,USD,CNY,JPY,THB').split(',').map((c) => c.trim().toUpperCase()).filter(Boolean);
  let names: Intl.DisplayNames | null = null;
  try { names = new Intl.DisplayNames([lang], { type: 'currency' }); } catch { /* old browsers: the codes */ }
  const options: [string, string][] = codes.map((c) => [c, `${names?.of(c) ?? c} (${c})`]);
  const rates: Record<string, number> = { EUR: 1 };
  const note = el('p', { class: 'tmb-converter--note' });
  const control = pair(root, t, options, codes[0], codes[1] ?? codes[0],
    (v, f, to) => (rates[f] && rates[to] ? v / rates[f] * rates[to] : null),
    (v, c) => new Intl.NumberFormat(lang, { style: 'currency', currency: c }).format(v));
  root.append(note);
  const fixed = root.dataset.converterRates;
  if (fixed) {
    try { Object.assign(rates, JSON.parse(fixed)); } catch { /* invalid JSON: no rate */ }
    note.textContent = t.fixed;
    control.refresh();
    return;
  }
  note.textContent = t.loading;
  const wanted = codes.filter((c) => c !== 'EUR').join(',');
  fetch(`https://api.frankfurter.dev/v1/latest?base=EUR&symbols=${wanted}`)
    .then((response) => (response.ok ? response.json() : Promise.reject(response.status)))
    .then((data: { date: string; rates: Record<string, number> }) => {
      Object.assign(rates, data.rates);
      const date = new Intl.DateTimeFormat(lang, { dateStyle: 'long' }).format(new Date(`${data.date}T12:00:00`));
      note.textContent = `${t.rates} ${date}.`;
      control.refresh();
    })
    .catch(() => { note.textContent = t.error; });
}

function setup(root: HTMLElement): void {
  if (root.dataset.converterReady) return;
  root.dataset.converterReady = 'true';
  const lang = language(root);
  const t = LABELS[lang];
  switch (root.dataset.converter) {
    case 'vat': vat(root, lang, t); break;
    case 'measure': measure(root, lang, t); break;
    case 'currency': currency(root, lang, t); break;
    default: temperature(root, lang);
  }
}

function init(): void {
  document.querySelectorAll<HTMLElement>('.tmb-converter').forEach(setup);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
document.addEventListener('htmx:afterSettle', init);
