import { describe, expect, it } from 'vitest';
import { LOCALES, missingKeys, localeFromPathname, localePath, stripLocale } from './i18n';

describe('i18n', () => {
  it.each(LOCALES)('%s translates every English key', (locale) => {
    expect(missingKeys(locale)).toEqual([]);
  });

  it('reads and rewrites locale prefixes in paths', () => {
    expect(localeFromPathname('/es/radio')).toBe('es');
    expect(localeFromPathname('/es')).toBe('es');
    expect(localeFromPathname('/radio')).toBeNull();
    expect(stripLocale('/fr/radio/au')).toBe('/radio/au');
    expect(stripLocale('/fr')).toBe('/');
    expect(localePath('de', '/radio')).toBe('/de/radio');
    expect(localePath('de', '/')).toBe('/de');
    expect(localePath('en', '/es/radio')).toBe('/radio');
  });
});
