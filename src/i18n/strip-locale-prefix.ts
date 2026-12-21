import { hasLocale } from 'next-intl';

import { routing } from './routing';

/** "/es/interviews" becomes "/interviews". Paths without a locale don't change. */
export const stripLocalePrefix = (pathname: string): string => {
  const [, maybeLocale, ...segments] = pathname.split('/');
  return hasLocale(routing.locales, maybeLocale)
    ? `/${segments.join('/')}`
    : pathname;
};
