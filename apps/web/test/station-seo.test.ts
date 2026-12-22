import { describe, it, expect } from 'vitest';
import { stationIntro, stationMetaDescription } from '@/lib/stationSeo';

const kolChai = {
  name: 'קול חי - Kol Chai',
  country: 'Israel',
  state: 'Tel Aviv',
  language: 'Hebrew',
  tags: 'music, talk',
};

describe('station metadata copy', () => {
  it('describes genre, language and location within the snippet limit', () => {
    const description = stationMetaDescription(kolChai);
    expect(description.length).toBeLessThanOrEqual(155);
    expect(description).toContain('Kol Chai');
    expect(description).toContain('music and talk radio');
    expect(description).toContain('Hebrew');
    expect(description).toContain('Tel Aviv, Israel');
    expect(description).toContain('Lingua Audio');
  });

  it('adds the alternate spelling people search for', () => {
    expect(stationMetaDescription(kolChai)).toContain('Kol Hai');
    expect(stationMetaDescription({ ...kolChai, name: 'Kol Hai Radio' })).toContain('Kol Chai');
  });

  it('does not repeat the country when it is also the state', () => {
    const description = stationMetaDescription({ ...kolChai, state: 'Israel' });
    expect(description).not.toContain('Israel, Israel');
  });

  it('builds a visible intro from the same facts', () => {
    const intro = stationIntro(kolChai);
    expect(intro).toContain('Kol Chai');
    expect(intro).toContain('music and talk radio station');
    expect(intro).toContain('in Hebrew');
    expect(intro).toContain('from Tel Aviv, Israel');
    expect(intro).toContain('Lingua Audio');
  });
});
