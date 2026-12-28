// src/temibox/components/consent/consent.ts
//
// Consent banner (cookies, GDPR) and its preferences window.
//
// <section class="tmb-consent" role="region" aria-label="Cookies"
//          data-consent-key="tmb-consent" data-consent-prefs="consent-prefs">
//   <div class="tmb-consent--inner">
//     <p class="tmb-consent--text">This site uses cookies... <a href="/privacy">Privacy policy</a></p>
//     <div class="tmb-consent--actions">
//       <button type="button" class="tmb-consent--btn" data-consent-all="true">Accept all</button>
//       <button type="button" class="tmb-consent--btn" data-consent-all="false">Refuse all</button>
//       <button type="button" class="tmb-consent--link" data-modal-open="consent-prefs">Customize</button>
//     </div>
//   </div>
// </section>
//
// <dialog class="tmb-modal tmb-modal--lg" id="consent-prefs" aria-labelledby="...">
//   ...header (modal component)...
//   <div class="tmb-modal--body">
//     <div class="tmb-consent--all">
//       <p class="tmb-consent--all-title">All the services</p>
//       <div class="tmb-consent--choice" role="group" aria-label="All the services">
//         <button type="button" data-consent-all="true" aria-pressed="false">Allow all</button>
//         <button type="button" data-consent-all="false" aria-pressed="false">Deny all</button>
//       </div>
//     </div>
//     <details class="tmb-consent--group" open>
//       <summary>Audience measurement</summary>
//       <ul class="tmb-consent--services">
//         <li class="tmb-consent--service" data-consent-service="matomo">
//           <div><p class="tmb-consent--service-name">Matomo</p>...</div>
//           <div class="tmb-consent--choice" role="group" aria-label="Matomo">
//             <button type="button" data-consent-value="true" aria-pressed="false">Allow</button>
//             <button type="button" data-consent-value="false" aria-pressed="false">Deny</button>
//           </div>
//         </li>
//       </ul>
//     </details>
//   </div>
//   <div class="tmb-modal--footer">
//     <button type="button" class="tmb-btn" data-consent-save>Save</button>
//   </div>
// </dialog>
//
// - Banner: accept or refuse all the services of the preferences window,
//   saved at once; "Customize" opens the window (modal component).
// - Window: "Allow all" / "Deny all" and the choice of each service, saved
//   with [data-consent-save].
// - The choices are stored in localStorage (data-consent-key, default
//   "tmb-consent") as {service: true|false}; the banner is hidden once the
//   choice is made. Every save sends a "tmb:consent" event on the document
//   (detail: the choices): load the services from there.
// - While the banner is shown, the page keeps room for it at the bottom: the
//   element focused with the keyboard is never behind it.
// - Any [data-modal-open="<window id>"] reopens the window (footer link...).
import './consent.css';

type Choices = Record<string, boolean>;

const banners = () => [...document.querySelectorAll<HTMLElement>('.tmb-consent')];
const keyOf = (banner: HTMLElement) => banner.dataset.consentKey || 'tmb-consent';
const prefsOf = (banner: HTMLElement) =>
  document.getElementById(banner.dataset.consentPrefs ?? '') as HTMLDialogElement | null;
const bannerOf = (prefs: HTMLElement) =>
  banners().find((banner) => banner.dataset.consentPrefs === prefs.id) ?? null;

function read(key: string): Choices | null {
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? 'null');
    return value && typeof value === 'object' ? value : null;
  } catch {
    return null;
  }
}

const services = (prefs: HTMLElement | null) =>
  prefs ? [...prefs.querySelectorAll<HTMLElement>('[data-consent-service]')] : [];

// Pressed buttons of a service (or of "all").
function press(group: Element, value: boolean | null): void {
  group.querySelectorAll<HTMLElement>('[data-consent-value], [data-consent-all]').forEach((button) => {
    const own = button.dataset.consentValue ?? button.dataset.consentAll;
    button.setAttribute('aria-pressed', String(value !== null && own === String(value)));
  });
}

function show(prefs: HTMLElement | null, choices: Choices): void {
  services(prefs).forEach((service) => {
    const value = choices[service.dataset.consentService ?? ''];
    press(service.querySelector('.tmb-consent--choice') ?? service, value === undefined ? null : value);
  });
}

function save(banner: HTMLElement | null, prefs: HTMLElement | null, choices: Choices): void {
  const key = banner ? keyOf(banner) : 'tmb-consent';
  try {
    localStorage.setItem(key, JSON.stringify(choices));
  } catch {
    // Private mode: the choice lasts for the page only.
  }
  if (banner) banner.hidden = true;
  show(prefs, choices);
  document.dispatchEvent(new CustomEvent('tmb:consent', { detail: choices }));
}

// Choices of the window (buttons pressed), all the services.
function collect(prefs: HTMLElement | null, all?: boolean): Choices {
  const choices: Choices = {};
  services(prefs).forEach((service) => {
    const name = service.dataset.consentService ?? '';
    const pressed = service.querySelector<HTMLElement>('[data-consent-value][aria-pressed="true"]');
    choices[name] = all ?? pressed?.dataset.consentValue === 'true';
  });
  return choices;
}

// Height of the banner shown, for the room kept at the bottom of the page
// (consent.css). A hidden or removed banner has no height.
const room = new ResizeObserver(() => {
  const height = Math.max(0, ...banners().map((banner) => banner.offsetHeight));
  document.documentElement.style.setProperty('--tmb-consent-height', `${height}px`);
});

function init(): void {
  banners().forEach((banner) => {
    const choices = read(keyOf(banner));
    banner.hidden = choices !== null;
    show(prefsOf(banner), choices ?? {});
    room.observe(banner);
  });
}

document.addEventListener('click', (event) => {
  const target = (event.target as Element).closest<HTMLElement>(
    '[data-consent-all], [data-consent-value], [data-consent-save]',
  );
  if (!target) return;

  const banner = target.closest<HTMLElement>('.tmb-consent');
  const prefs = target.closest<HTMLDialogElement>('dialog');

  // Banner: accept or refuse all, saved at once.
  if (banner && target.dataset.consentAll) {
    const prefsWindow = prefsOf(banner);
    save(banner, prefsWindow, collect(prefsWindow, target.dataset.consentAll === 'true'));
    return;
  }
  if (!prefs) return;

  if (target.dataset.consentAll) {
    const value = target.dataset.consentAll === 'true';
    press(target.closest('.tmb-consent--choice') ?? target, value);
    services(prefs).forEach((service) => press(service, value));
  } else if (target.dataset.consentValue) {
    press(target.closest('.tmb-consent--choice') ?? target, target.dataset.consentValue === 'true');
    prefs.querySelectorAll('.tmb-consent--all .tmb-consent--choice').forEach((all) => press(all, null));
  } else if (target.hasAttribute('data-consent-save')) {
    save(bannerOf(prefs), prefs, collect(prefs));
    prefs.close();
  }
});

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
// Content injected by htmx.
document.addEventListener('htmx:afterSettle', init);
