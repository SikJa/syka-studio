import { describe, expect, it } from 'vitest';
import { withoutTrailingSources } from './answer-sources';

describe('answer sources', () => {
  it('drops the trailing sources block the Web Search card already lists', () => {
    const text = 'Node.js 26 es la última.\n\nSources:\n- [endoflife.date](https://endoflife.date/nodejs)\n- [Latest Stable](https://nodejs.org/en)';
    expect(withoutTrailingSources(text)).toBe('Node.js 26 es la última.');
    expect(withoutTrailingSources('Listo.\n\n**Fuentes:**\n1. https://nodejs.org/en/blog')).toBe('Listo.');
  });
  it('keeps answers whose links are part of the text', () => {
    const text = 'Mirá [la guía](https://nodejs.org) y después seguimos.';
    expect(withoutTrailingSources(text)).toBe(text);
  });
});
