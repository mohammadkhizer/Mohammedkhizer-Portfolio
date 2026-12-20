/**
 * Sanitization utilities for CMS text and SVG inputs.
 * Prevents XSS, script injection, and unsafe attributes before saving to MongoDB.
 */

export function sanitizeText(input: unknown): string {
  if (typeof input !== 'string') return '';
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<[^>]+>/g, '')
    .trim();
}

const ALLOWED_SVG_TAGS = new Set([
  'svg',
  'g',
  'path',
  'rect',
  'circle',
  'ellipse',
  'line',
  'polyline',
  'polygon',
  'text',
  'tspan',
  'defs',
  'lineargradient',
  'radialgradient',
  'stop',
  'marker',
  'title',
  'desc',
]);

const ALLOWED_SVG_ATTRS = new Set([
  'xmlns',
  'viewbox',
  'width',
  'height',
  'fill',
  'stroke',
  'stroke-width',
  'stroke-linecap',
  'stroke-linejoin',
  'stroke-dasharray',
  'stroke-opacity',
  'fill-opacity',
  'opacity',
  'd',
  'x',
  'y',
  'x1',
  'y1',
  'x2',
  'y2',
  'cx',
  'cy',
  'r',
  'rx',
  'ry',
  'points',
  'transform',
  'id',
  'class',
  'role',
  'aria-label',
  'font-size',
  'font-weight',
  'font-family',
  'text-anchor',
  'dominant-baseline',
  'offset',
  'stop-color',
  'stop-opacity',
  'markerwidth',
  'markerheight',
  'refx',
  'refy',
  'orient',
  'marker-end',
  'marker-start',
]);

/**
 * Allow-list SVG sanitizer.
 * Strips dangerous tags (<script>, <iframe>, <foreignObject>, etc.),
 * event handlers (on*), and javascript:/data: URIs.
 */
export function sanitizeSvg(rawSvg: unknown): string {
  if (typeof rawSvg !== 'string') return '';
  const trimmed = rawSvg.trim();
  if (!trimmed) return '';

  // Remove XML/DOCTYPE declarations, comments, and dangerous blocks
  let cleaned = trimmed
    .replace(/<\?xml[\s\S]*?\?>/gi, '')
    .replace(/<!DOCTYPE[\s\S]*?>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|iframe|object|embed|foreignobject|style|link|meta)\b[\s\S]*?<\/\1>/gi, '')
    .replace(/<(script|iframe|object|embed|foreignobject|style|link|meta)\b[^>]*\/?>/gi, '');

  // Filter tags and attributes using allow-list
  cleaned = cleaned.replace(/<\/?([a-zA-Z0-9:-]+)([^>]*)>/g, (fullMatch, tagName: string, attrs: string) => {
    const lowerTag = tagName.toLowerCase();
    if (!ALLOWED_SVG_TAGS.has(lowerTag)) {
      return '';
    }
    if (fullMatch.startsWith('</')) {
      return `</${tagName}>`;
    }

    const isSelfClosing = fullMatch.endsWith('/>');
    const safeAttrs: string[] = [];

    const attrRegex = /([a-zA-Z0-9:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g;
    let match: RegExpExecArray | null;
    while ((match = attrRegex.exec(attrs)) !== null) {
      const attrName = match[1];
      const lowerAttr = attrName.toLowerCase();
      const attrVal = (match[2] ?? match[3] ?? match[4] ?? '').trim();

      if (lowerAttr.startsWith('on')) continue;
      if (/javascript:|vbscript:|data:/i.test(attrVal)) continue;
      if (!ALLOWED_SVG_ATTRS.has(lowerAttr)) continue;

      const escapedVal = attrVal.replace(/"/g, '&quot;');
      safeAttrs.push(`${attrName}="${escapedVal}"`);
    }

    const attrStr = safeAttrs.length > 0 ? ' ' + safeAttrs.join(' ') : '';
    return isSelfClosing ? `<${tagName}${attrStr} />` : `<${tagName}${attrStr}>`;
  });

  const finalSvg = cleaned.trim();
  if (!finalSvg.toLowerCase().startsWith('<svg')) {
    return '';
  }
  return finalSvg;
}

