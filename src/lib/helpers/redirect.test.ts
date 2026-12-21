import { DEFAULT_REDIRECT_PATH, getSafeRedirectPath } from './redirect';

describe('getSafeRedirectPath', () => {
  it.each([
    ['/interviews', '/interviews'],
    ['/interviews/1?tab=notes#top', '/interviews/1?tab=notes#top'],
    [
      '/interviews?from=https://example.com',
      '/interviews?from=https://example.com',
    ],
    ['/es/interviews', '/interviews'],
    ['/en/interviews/1', '/interviews/1'],
    ['/es', '/'],
    ['/essays', '/essays'],
  ])('keeps the path of %s without its locale', (redirectTo, expected) => {
    expect(getSafeRedirectPath(redirectTo)).toBe(expected);
  });

  it.each([
    ['a missing value', null],
    ['an empty value', ''],
    ['an absolute URL', 'https://evil.example'],
    ['a script URL', 'javascript:alert(1)'],
    ['a script URL after a space', ' javascript:alert(1)'],
    ['a data URL', 'data:text/html,hi'],
    ['a relative path', 'interviews'],
    ['a protocol-relative URL', '//evil.example'],
    ['more than two slashes', '///evil.example'],
    ['a slash and a backslash', '/\\evil.example'],
    ['two backslashes', '\\\\evil.example'],
    ['a backslash later in the path', '/es/\\evil.example'],
    ['a tab between slashes', '/\t/evil.example'],
    ['a line break between slashes', '/\n/evil.example'],
    ['a null character', '/\0/evil.example'],
    ['an encoded slash', '/%2Fevil.example'],
    ['an encoded backslash', '/%5Cevil.example'],
    ['an encoded tab', '/%09/evil.example'],
    ['a dot segment before two slashes', '/.//evil.example'],
    ['an encoded dot segment', '/%2e//evil.example'],
    ['a parent segment', '/es/..//evil.example'],
    ['an encoded parent segment', '/x/%2e%2e//evil.example'],
    ['two slashes after the locale', '/es//evil.example'],
    ['malformed encoding', '/%E0%A4%A'],
  ])('falls back to the default path for %s', (_label, redirectTo) => {
    expect(getSafeRedirectPath(redirectTo)).toBe(DEFAULT_REDIRECT_PATH);
  });
});
