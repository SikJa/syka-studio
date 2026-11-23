import { describe, expect, it, vi } from 'vitest';
vi.mock('electron', () => ({ BrowserWindow: class {}, session: {} }));
import { brandName, firstFamily, parseColor, pickBrand } from './brand-web-pick';
import { webAddress } from './syka-brand-from-web';

describe('brand from a website', () => {
  it('reads rgb, rgba and hex colours, and leaves out transparent ones', () => {
    expect(parseColor('rgb(52, 136, 255)')).toEqual([52, 136, 255]);
    expect(parseColor('#fff')).toEqual([255, 255, 255]);
    expect(parseColor('rgba(0, 0, 0, 0)')).toBeNull();
    expect(parseColor('transparent')).toBeNull();
  });

  it('takes the first real family of a font stack', () => {
    expect(firstFamily('"Inter Display", Inter, system-ui, sans-serif')).toBe('Inter Display');
    expect(firstFamily('-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif')).toBeNull();
    expect(firstFamily('__Geist_a1b2c3, Geist, sans-serif')).toBe('Geist');
  });

  it('names the brand from the site name, else the part of the title that matches the domain', () => {
    expect(brandName({ url: 'https://www.acme.com/', title: 'Inicio | Acme', siteName: 'Acme Studio' })).toBe('Acme Studio');
    expect(brandName({ url: 'https://www.acme.com/', title: 'Herramientas para equipos — Acme' })).toBe('Acme');
    expect(brandName({ url: 'https://linear.app/', title: 'Linear – Plan and build products' })).toBe('Linear');
  });

  it('finds the main colour by area, an accent that differs, and the page background and text', () => {
    const brand = pickBrand({
      url: 'https://acme.com/', title: 'Acme', description: '  Hacemos cosas.  ',
      background: 'rgb(255, 255, 255)', text: 'rgb(17, 17, 17)',
      swatches: [
        { color: 'rgb(52, 136, 255)', weight: 0.4 }, { color: 'rgb(50, 133, 250)', weight: 0.2 },
        { color: 'rgb(255, 92, 53)', weight: 0.1 }, { color: 'rgb(240, 240, 240)', weight: 2 },
        { color: 'rgba(0, 0, 0, 0)', weight: 5 },
      ],
      fonts: { titles: '"Söhne", sans-serif', body: 'Inter, system-ui' },
    });
    expect(brand.colors).toEqual([
      { rol: 'principal', hex: '#3488FF' }, { rol: 'acento', hex: '#FF5C35' },
      { rol: 'fondo', hex: '#FFFFFF' }, { rol: 'texto', hex: '#111111' },
    ]);
    expect(brand.fonts).toEqual([{ rol: 'títulos', family: 'Söhne' }, { rol: 'texto', family: 'Inter' }]);
    expect(brand.description).toBe('Hacemos cosas.');
  });

  it('uses the theme colour when the page has no coloured blocks, and never invents an accent', () => {
    const brand = pickBrand({ url: 'https://plain.com/', title: 'Plain', themeColor: '#0F9D58', swatches: [{ color: 'rgb(250, 250, 250)', weight: 1 }], fonts: {} });
    expect(brand.colors.map(color => color.rol)).toEqual(['principal', 'fondo']);
    expect(brand.colors[0]!.hex).toBe('#0F9D58');
  });

  it('accepts a bare domain and refuses addresses that are not websites', () => {
    expect(webAddress('acme.com').href).toBe('https://acme.com/');
    expect(webAddress(' http://acme.com/precios ').href).toBe('http://acme.com/precios');
    expect(() => webAddress('file:///C:/secreto.txt')).toThrow();
    expect(() => webAddress('https://user:pass@acme.com')).toThrow();
    expect(() => webAddress('localhost')).toThrow();
  });
});
