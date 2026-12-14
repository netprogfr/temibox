import type htmxType from 'htmx.org';
import type AlpineType from 'alpinejs';

export {};

declare global {
  interface Window {
    htmx?: typeof htmxType;
    Alpine?: typeof AlpineType;
  }
}