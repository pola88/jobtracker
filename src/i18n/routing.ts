import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({
  // A list of all locales that are supported
  locales: ['en', 'es'],

  // Used when no locale matches
  defaultLocale: 'en',

  // Remembers the chosen language after the browser closes.
  localeCookie: { maxAge: 60 * 60 * 24 * 365 },
});
