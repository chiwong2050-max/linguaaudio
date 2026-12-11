import { describe, it, expect } from 'vitest';
import {
  containsProfanity,
  maskProfanity,
  sanitizeText,
  isEmail,
  rateLimit,
} from '@/app/api/utils/validate';

describe('profanity filter', () => {
  it('detects rude words', () => {
    expect(containsProfanity('this is shit')).toBe(true);
    expect(containsProfanity('fuck')).toBe(true);
  });

  it('detects embedded profanity in long words', () => {
    expect(containsProfanity('shitty day')).toBe(true);
  });

  it('allows clean text', () => {
    expect(containsProfanity('a lovely calm station')).toBe(false);
    expect(containsProfanity('classical')).toBe(false);
  });

  it('does not false-positive on short words containing substrings', () => {
    expect(containsProfanity('assess the situation')).toBe(false);
  });

  it('masks profanity for display', () => {
    expect(maskProfanity('this is shit')).toBe('this is ****');
  });
});

describe('sanitizeText', () => {
  it('trims and caps length', () => {
    expect(sanitizeText('  hello  ', 3)).toBe('hel');
  });

  it('strips control characters', () => {
    expect(sanitizeText('a\x00b\x1Fc', 10)).toBe('abc');
  });

  it('returns empty for non-strings', () => {
    expect(sanitizeText(42 as any, 10)).toBe('');
    expect(sanitizeText(null, 10)).toBe('');
  });
});

describe('isEmail', () => {
  it('accepts valid emails', () => {
    expect(isEmail('a@b.co')).toBe(true);
  });

  it('rejects invalid emails', () => {
    expect(isEmail('not-an-email')).toBe(false);
    expect(isEmail('a@b')).toBe(false);
  });
});

describe('rateLimit', () => {
  it('allows under the limit and blocks over it', () => {
    const key = `test-${Math.random()}`;
    expect(rateLimit(key, 3, 1000)).toBe(true);
    expect(rateLimit(key, 3, 1000)).toBe(true);
    expect(rateLimit(key, 3, 1000)).toBe(true);
    expect(rateLimit(key, 3, 1000)).toBe(false);
  });
});
