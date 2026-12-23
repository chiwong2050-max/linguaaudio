import { describe, it, expect } from 'vitest';
import { getStationGuide, getCountrySpotlight } from '@/lib/stationGuides';

const xeb = {
  name: 'XEB La B grande de Mexico 1220 AM / 94.5 HD2 "Con la Música de México" IMER',
  country: 'Mexico',
  state: 'Ciudad de México',
  language: 'spanish',
  tags: 'baladas,bolero,ciudad de mexico,estado de mexico,guerrero,hidalgo,mexico,mexico city',
};

const SLUG = 'xeb-la-b-grande-de-mexico-1220-am-94-5-hd2-con-la-mu-sica-de-me-xico-i-68aba2';

describe('station guides', () => {
  it('exists for La B Grande de México only', () => {
    expect(getStationGuide(SLUG)).toBeDefined();
    expect(getStationGuide('some-other-station')).toBeUndefined();
  });

  it('keeps the title and meta description within search limits', () => {
    const guide = getStationGuide(SLUG)!;
    // The root layout appends " — Lingua Audio" (15 characters) to the title.
    expect(guide.title.length + 15).toBeLessThanOrEqual(65);
    expect(guide.description.length).toBeLessThanOrEqual(160);
    expect(guide.description.length).toBeGreaterThanOrEqual(150);
  });

  it('writes a 60-120 word intro from the station facts', () => {
    const intro = getStationGuide(SLUG)!.intro(xeb);
    const words = intro.split(/\s+/).filter(Boolean).length;
    expect(words).toBeGreaterThanOrEqual(60);
    expect(words).toBeLessThanOrEqual(120);
    expect(intro).toContain('Ciudad de México, Mexico');
    expect(intro).toContain('Spanish');
    expect(intro).toContain('Baladas');
  });

  it('answers 3-4 FAQs with real data and only internal links', () => {
    const guide = getStationGuide(SLUG)!;
    const faqs = guide.faqs(xeb);
    expect(faqs.length).toBeGreaterThanOrEqual(3);
    expect(faqs.length).toBeLessThanOrEqual(4);
    const text = faqs.map((faq) => `${faq.question} ${faq.answer}`).join(' ');
    expect(text).toContain('1220 AM');
    expect(text).toContain('Ciudad de México');
    for (const link of guide.related) expect(link.href.startsWith('/')).toBe(true);
  });

  it('spotlights the station on the Mexico hub only', () => {
    expect(getCountrySpotlight('MX')?.stationSlug).toBe(SLUG);
    expect(getCountrySpotlight('AU')).toBeUndefined();
  });
});

describe('LBC News station guide', () => {
  const lbc = {
    name: 'LBC News',
    country: 'The United Kingdom Of Great Britain And Northern Ireland',
    state: null,
    language: 'english',
    tags: 'london,news,uk',
    codec: 'AAC',
    bitrate: 48,
  };
  const LBC_SLUG = 'lbc-news-8e32c7';

  it('exists for the LBC News station page', () => {
    expect(getStationGuide(LBC_SLUG)).toBeDefined();
  });

  it('keeps the title and meta description within search limits', () => {
    const guide = getStationGuide(LBC_SLUG)!;
    expect(guide.title.length + 15).toBeLessThanOrEqual(65);
    expect(guide.description.length).toBeLessThanOrEqual(160);
    expect(guide.description.length).toBeGreaterThanOrEqual(150);
  });

  it('writes a 60-120 word intro from the station facts', () => {
    const intro = getStationGuide(LBC_SLUG)!.intro(lbc);
    const words = intro.split(/\s+/).filter(Boolean).length;
    expect(words).toBeGreaterThanOrEqual(60);
    expect(words).toBeLessThanOrEqual(120);
    expect(intro).toContain('English');
    expect(intro).toContain('London');
    expect(intro).toContain('AAC at 48 kbps');
  });

  it('answers 3-4 FAQs with real data and only internal links', () => {
    const guide = getStationGuide(LBC_SLUG)!;
    const faqs = guide.faqs(lbc);
    expect(faqs.length).toBeGreaterThanOrEqual(3);
    expect(faqs.length).toBeLessThanOrEqual(4);
    const text = faqs.map((faq) => `${faq.question} ${faq.answer}`).join(' ');
    expect(text).toContain('United Kingdom');
    expect(text).toContain('English');
    expect(text).toContain('AAC at 48 kbps');
    for (const link of guide.related) expect(link.href.startsWith('/')).toBe(true);
  });

  it('spotlights the station on the United Kingdom hub', () => {
    expect(getCountrySpotlight('GB')?.stationSlug).toBe(LBC_SLUG);
  });
});
