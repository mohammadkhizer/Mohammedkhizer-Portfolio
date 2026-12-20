import { describe, it, expect } from 'vitest';
import { sanitizeSvg, sanitizeText } from '@/lib/sanitize';
import { isAllowedLink, HomeHeroSchema, ServiceSchema } from '@/lib/validations/cms';

describe('CMS Sanitization & Validation', () => {
  it('strips script tags and event handlers from SVG', () => {
    const dirty =
      '<svg viewBox="0 0 100 100" onload="alert(1)"><script>alert(2)</script><rect x="0" y="0" width="10" height="10" onclick="evil()" /></svg>';
    const clean = sanitizeSvg(dirty);
    expect(clean).toContain('<svg');
    expect(clean).toContain('<rect');
    expect(clean).not.toContain('script');
    expect(clean).not.toContain('onload');
    expect(clean).not.toContain('onclick');
  });

  it('sanitizes HTML tags from plain text', () => {
    expect(sanitizeText('<script>xss()</script>Hello <b>World</b>')).toBe('Hello World');
  });

  it('validates allowed link patterns and rejects javascript: URLs', () => {
    expect(isAllowedLink('/contact')).toBe(true);
    expect(isAllowedLink('https://example.com')).toBe(true);
    expect(isAllowedLink('mailto:test@example.com')).toBe(true);
    expect(isAllowedLink('javascript:alert(1)')).toBe(false);
    expect(isAllowedLink('//evil.com')).toBe(false);
  });

  it('rejects unknown fields in strict CMS schemas', () => {
    const res = HomeHeroSchema.safeParse({
      tagline: 'Hi',
      subtitle: 'Dev',
      primaryButtonText: 'Go',
      primaryButtonUrl: '/contact',
      secondaryButtonText: 'Work',
      secondaryButtonUrl: '/projects',
      stats: [{ label: 'Support', value: '30 Days', visible: true }],
      isPublished: true,
      unexpectedField: 'should-fail',
    });
    expect(res.success).toBe(false);

    const svc = ServiceSchema.safeParse({
      title: 'Web App',
      bullets: ['Fast'],
      buttonText: 'Contact',
      buttonUrl: '/contact',
      extra: 123,
    });
    expect(svc.success).toBe(false);
  });
});

