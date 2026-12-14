// src/temibox/components/weather/weather.ts
//
// Weather (see weather.css for the options): current weather and daily
// forecast of a place, from Open-Meteo (geocoding by name, or GPS
// coordinates). WMO weather codes -> text and icon (day / night).
import './weather.css';

const LANGS = ['en', 'fr', 'de', 'es', 'it'] as const;
type Lang = typeof LANGS[number];

type Kind = 'clear' | 'mainly' | 'partly' | 'overcast' | 'fog' | 'drizzle' | 'freezingDrizzle' | 'rain' | 'heavyRain'
  | 'freezingRain' | 'snow' | 'snowGrains' | 'showers' | 'heavyShowers' | 'snowShowers' | 'storm' | 'hail';

const TEXTS: Record<Lang, Record<Kind | 'feels' | 'humidity' | 'wind' | 'loading' | 'error' | 'notFound' | 'source' | 'now', string>> = {
  en: {
    clear: 'Clear sky', mainly: 'Mainly clear', partly: 'Partly cloudy', overcast: 'Overcast', fog: 'Fog',
    drizzle: 'Drizzle', freezingDrizzle: 'Freezing drizzle', rain: 'Rain', heavyRain: 'Heavy rain', freezingRain: 'Freezing rain',
    snow: 'Snow', snowGrains: 'Snow grains', showers: 'Showers', heavyShowers: 'Heavy showers', snowShowers: 'Snow showers',
    storm: 'Thunderstorm', hail: 'Thunderstorm with hail',
    feels: 'Feels like', humidity: 'Humidity', wind: 'Wind', loading: 'Loading the weather...',
    error: 'The weather could not be loaded.', notFound: 'Place not found.', source: 'Weather data', now: 'Now',
  },
  fr: {
    clear: 'Ciel dégagé', mainly: 'Plutôt dégagé', partly: 'Partiellement nuageux', overcast: 'Couvert', fog: 'Brouillard',
    drizzle: 'Bruine', freezingDrizzle: 'Bruine verglaçante', rain: 'Pluie', heavyRain: 'Forte pluie', freezingRain: 'Pluie verglaçante',
    snow: 'Neige', snowGrains: 'Neige en grains', showers: 'Averses', heavyShowers: 'Fortes averses', snowShowers: 'Averses de neige',
    storm: 'Orage', hail: 'Orage avec grêle',
    feels: 'Ressenti', humidity: 'Humidité', wind: 'Vent', loading: 'Chargement de la météo...',
    error: 'La météo n’a pas pu être chargée.', notFound: 'Lieu introuvable.', source: 'Données météo', now: 'Maintenant',
  },
  de: {
    clear: 'Klarer Himmel', mainly: 'Überwiegend klar', partly: 'Teilweise bewölkt', overcast: 'Bedeckt', fog: 'Nebel',
    drizzle: 'Nieselregen', freezingDrizzle: 'Gefrierender Nieselregen', rain: 'Regen', heavyRain: 'Starker Regen', freezingRain: 'Gefrierender Regen',
    snow: 'Schnee', snowGrains: 'Schneegriesel', showers: 'Schauer', heavyShowers: 'Starke Schauer', snowShowers: 'Schneeschauer',
    storm: 'Gewitter', hail: 'Gewitter mit Hagel',
    feels: 'Gefühlt', humidity: 'Luftfeuchtigkeit', wind: 'Wind', loading: 'Wetter wird geladen...',
    error: 'Das Wetter konnte nicht geladen werden.', notFound: 'Ort nicht gefunden.', source: 'Wetterdaten', now: 'Jetzt',
  },
  es: {
    clear: 'Cielo despejado', mainly: 'Mayormente despejado', partly: 'Parcialmente nublado', overcast: 'Cubierto', fog: 'Niebla',
    drizzle: 'Llovizna', freezingDrizzle: 'Llovizna helada', rain: 'Lluvia', heavyRain: 'Lluvia fuerte', freezingRain: 'Lluvia helada',
    snow: 'Nieve', snowGrains: 'Granos de nieve', showers: 'Chubascos', heavyShowers: 'Chubascos fuertes', snowShowers: 'Chubascos de nieve',
    storm: 'Tormenta', hail: 'Tormenta con granizo',
    feels: 'Sensación', humidity: 'Humedad', wind: 'Viento', loading: 'Cargando el tiempo...',
    error: 'No se pudo cargar el tiempo.', notFound: 'Lugar no encontrado.', source: 'Datos meteorológicos', now: 'Ahora',
  },
  it: {
    clear: 'Cielo sereno', mainly: 'Prevalentemente sereno', partly: 'Parzialmente nuvoloso', overcast: 'Coperto', fog: 'Nebbia',
    drizzle: 'Pioviggine', freezingDrizzle: 'Pioviggine gelata', rain: 'Pioggia', heavyRain: 'Pioggia forte', freezingRain: 'Pioggia gelata',
    snow: 'Neve', snowGrains: 'Neve granulosa', showers: 'Rovesci', heavyShowers: 'Forti rovesci', snowShowers: 'Rovesci di neve',
    storm: 'Temporale', hail: 'Temporale con grandine',
    feels: 'Percepita', humidity: 'Umidità', wind: 'Vento', loading: 'Caricamento del meteo...',
    error: 'Impossibile caricare il meteo.', notFound: 'Luogo non trovato.', source: 'Dati meteo', now: 'Adesso',
  },
};

// WMO weather code -> kind.
function kind(code: number): Kind {
  if (code === 0) return 'clear';
  if (code === 1) return 'mainly';
  if (code === 2) return 'partly';
  if (code === 3) return 'overcast';
  if (code === 45 || code === 48) return 'fog';
  if (code === 51 || code === 53 || code === 55) return 'drizzle';
  if (code === 56 || code === 57) return 'freezingDrizzle';
  if (code === 61 || code === 63) return 'rain';
  if (code === 65) return 'heavyRain';
  if (code === 66 || code === 67) return 'freezingRain';
  if (code === 71 || code === 73 || code === 75) return 'snow';
  if (code === 77) return 'snowGrains';
  if (code === 80 || code === 81) return 'showers';
  if (code === 82) return 'heavyShowers';
  if (code === 85 || code === 86) return 'snowShowers';
  if (code === 95) return 'storm';
  if (code === 96 || code === 99) return 'hail';
  return 'overcast';
}

const ICONS: Record<Kind, string> = {
  clear: 'sun', mainly: 'sun-cloudy', partly: 'sun-cloudy', overcast: 'cloudy', fog: 'foggy', drizzle: 'drizzle',
  freezingDrizzle: 'drizzle', rain: 'rainy', heavyRain: 'heavy-showers', freezingRain: 'rainy', snow: 'snowy',
  snowGrains: 'snowy', showers: 'showers', heavyShowers: 'heavy-showers', snowShowers: 'snowy', storm: 'thunderstorms', hail: 'hail',
};
const NIGHT: Partial<Record<Kind, string>> = { clear: 'moon-clear', mainly: 'moon-cloudy', partly: 'moon-cloudy' };

const CACHE_MINUTES = 30;

async function getJson<T>(url: string): Promise<T> {
  try {
    const cached = JSON.parse(sessionStorage.getItem(`tmb-weather:${url}`) ?? 'null');
    if (cached && Date.now() - cached.time < CACHE_MINUTES * 60000) return cached.data as T;
  } catch { /* no storage */ }
  const response = await fetch(url);
  if (!response.ok) throw new Error(String(response.status));
  const data = await response.json() as T;
  try {
    sessionStorage.setItem(`tmb-weather:${url}`, JSON.stringify({ time: Date.now(), data }));
  } catch { /* no storage */ }
  return data;
}

function language(root: HTMLElement): Lang {
  const value = (root.dataset.weatherLang
    || root.closest<HTMLElement>('[lang]')?.lang
    || document.documentElement.lang || 'en').slice(0, 2).toLowerCase();
  return (LANGS as readonly string[]).includes(value) ? value as Lang : 'en';
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text = ''): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

function icon(code: number, day = true): HTMLSpanElement {
  const k = kind(code);
  const span = el('span', `tmb-weather--icon tmbi-${(!day && NIGHT[k]) || ICONS[k]}`);
  span.setAttribute('aria-hidden', 'true');
  return span;
}

interface Place { name: string; lat: number; lon: number }

async function place(root: HTMLElement, lang: Lang): Promise<Place | null> {
  const lat = Number.parseFloat(root.dataset.weatherLat ?? '');
  const lon = Number.parseFloat(root.dataset.weatherLon ?? '');
  if (!Number.isNaN(lat) && !Number.isNaN(lon)) return { name: root.dataset.weatherPlace ?? '', lat, lon };
  const city = root.dataset.weatherCity?.trim();
  if (!city) return null;
  const country = root.dataset.weatherCountry?.trim().toUpperCase();
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=10&language=${lang}&format=json`;
  const data = await getJson<{ results?: { name: string; latitude: number; longitude: number; country_code: string }[] }>(url);
  const found = (data.results ?? []).find((r) => !country || r.country_code === country);
  return found ? { name: root.dataset.weatherPlace ?? found.name, lat: found.latitude, lon: found.longitude } : null;
}

interface Forecast {
  current: { time: string; temperature_2m: number; apparent_temperature: number; relative_humidity_2m: number; wind_speed_10m: number; weather_code: number; is_day: number };
  daily: { time: string[]; weather_code: number[]; temperature_2m_max: number[]; temperature_2m_min: number[] };
}

async function setup(root: HTMLElement): Promise<void> {
  if (root.dataset.weatherReady) return;
  root.dataset.weatherReady = 'true';
  const lang = language(root);
  const t = TEXTS[lang];
  const fahrenheit = root.dataset.weatherUnits === 'fahrenheit';
  const days = Math.min(7, Math.max(0, Number.parseInt(root.dataset.weatherDays ?? '3', 10) || 0));
  root.setAttribute('aria-busy', 'true');
  root.replaceChildren(el('p', 'tmb-weather--loading', t.loading));

  try {
    const where = await place(root, lang);
    if (!where) {
      root.replaceChildren(el('p', 'tmb-weather--error', t.notFound));
      return;
    }
    const params = new URLSearchParams({
      latitude: String(where.lat), longitude: String(where.lon), timezone: 'auto', forecast_days: String(days + 1),
      current: 'temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day',
      daily: 'weather_code,temperature_2m_max,temperature_2m_min',
    });
    if (fahrenheit) {
      params.set('temperature_unit', 'fahrenheit');
      params.set('wind_speed_unit', 'mph');
    }
    const data = await getJson<Forecast>(`https://api.open-meteo.com/v1/forecast?${params}`);
    const number = new Intl.NumberFormat(lang, { maximumFractionDigits: 0 });
    // Rounded, without "-0".
    const deg = { format: (value: number) => number.format(Math.round(value) || 0) };
    const unit = fahrenheit ? '°F' : '°C';
    const now = data.current;

    const head = el('div', 'tmb-weather--head');
    if (where.name) head.append(el('p', 'tmb-weather--place', where.name));
    const time = el('time', 'tmb-weather--time', `${t.now}, ${new Intl.DateTimeFormat(lang, { weekday: 'long', hour: '2-digit', minute: '2-digit' }).format(new Date(now.time))}`);
    time.dateTime = now.time;
    head.append(time);

    const current = el('div', 'tmb-weather--now');
    const summary = el('div');
    summary.append(el('div', 'tmb-weather--temp', `${deg.format(now.temperature_2m)}${unit}`), el('div', 'tmb-weather--text', t[kind(now.weather_code)]));
    const details = el('ul', 'tmb-weather--details');
    details.append(
      el('li', 'tmbi-temp-hot', `${t.feels} ${deg.format(now.apparent_temperature)}${unit}`),
      el('li', 'tmbi-drop', `${t.humidity} ${deg.format(now.relative_humidity_2m)} %`),
      el('li', 'tmbi-windy', `${t.wind} ${deg.format(now.wind_speed_10m)} ${fahrenheit ? 'mph' : 'km/h'}`),
    );
    current.append(icon(now.weather_code, now.is_day === 1), summary, details);

    const parts: HTMLElement[] = [head, current];
    if (days) {
      const list = el('ul', 'tmb-weather--days');
      const dayName = new Intl.DateTimeFormat(lang, { weekday: 'short', day: 'numeric' });
      for (let i = 1; i <= days && i < data.daily.time.length; i++) {
        const code = data.daily.weather_code[i];
        const li = el('li');
        const range = el('span', 'tmb-weather--range');
        range.append(el('strong', '', `${deg.format(data.daily.temperature_2m_max[i])}°`), ` / ${deg.format(data.daily.temperature_2m_min[i])}°`);
        const label = el('span', 'sr-only', `${t[kind(code)]}, `);
        li.append(el('span', 'tmb-weather--day', dayName.format(new Date(`${data.daily.time[i]}T12:00:00`))), icon(code), label, range);
        list.append(li);
      }
      parts.push(list);
    }
    const note = el('p', 'tmb-weather--note', `${t.source}: `);
    const link = el('a', '', 'Open-Meteo.com');
    link.href = 'https://open-meteo.com/';
    link.rel = 'noopener noreferrer';
    note.append(link, ' (CC BY 4.0)');
    parts.push(note);
    root.replaceChildren(...parts);
  } catch {
    root.replaceChildren(el('p', 'tmb-weather--error', t.error));
  } finally {
    root.removeAttribute('aria-busy');
  }
}

function init(): void {
  document.querySelectorAll<HTMLElement>('.tmb-weather').forEach((root) => { void setup(root); });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
document.addEventListener('htmx:afterSettle', init);
