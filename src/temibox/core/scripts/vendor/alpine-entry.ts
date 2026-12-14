import Alpine from 'alpinejs';

// Single vendor entry point: loaded once by Drupal (or any host page)
// as a standalone bundle. Every other module (main.ts, components)
// reads window.Alpine — none of them import 'alpinejs' directly.
window.Alpine = Alpine;