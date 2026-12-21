import { stripLocalePrefix } from '@/i18n/strip-locale-prefix';

export const DEFAULT_REDIRECT_PATH = '/interviews';

// Only used to resolve paths, so any origin works.
const PLACEHOLDER_ORIGIN = 'http://localhost';
const BACKSLASH_OR_CONTROL_CHARACTER = /[\\\p{Cc}]/u;

/**
 * Turns an untrusted `redirectTo` into a path of this app, without its locale
 * prefix. Anything that a browser could resolve to another site, or run as a
 * script, falls back to the default path.
 */
export const getSafeRedirectPath = (redirectTo: string | null): string => {
  if (!redirectTo?.startsWith('/')) return DEFAULT_REDIRECT_PATH;

  try {
    if (BACKSLASH_OR_CONTROL_CHARACTER.test(decodeURIComponent(redirectTo))) {
      return DEFAULT_REDIRECT_PATH;
    }

    // Parsing resolves dot segments: "/.//host" has the pathname "//host".
    const url = new URL(redirectTo, PLACEHOLDER_ORIGIN);
    const isExternal = url.origin !== PLACEHOLDER_ORIGIN;
    if (isExternal || decodeURIComponent(url.pathname).includes('//')) {
      return DEFAULT_REDIRECT_PATH;
    }

    return `${stripLocalePrefix(url.pathname)}${url.search}${url.hash}`;
  } catch {
    // Malformed encoding or URL.
    return DEFAULT_REDIRECT_PATH;
  }
};
