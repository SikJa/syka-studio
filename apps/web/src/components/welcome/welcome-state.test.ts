import { describe, expect, it } from 'vitest';
import { shouldOpenWelcome } from './welcome-state';

describe('when Syka says welcome', () => {
  const at = (search = '', hash = '#/') => ({ search, hash });
  it('opens on the first start of the desktop app, and never again once seen', () => {
    expect(shouldOpenWelcome(at(), true, () => null)).toBe(true);
    expect(shouldOpenWelcome(at(), true, () => '2026-11-14T00:00:00Z')).toBe(false);
  });
  it('stays closed in a browser, unless asked for a preview', () => {
    expect(shouldOpenWelcome(at(), false, () => null)).toBe(false);
    expect(shouldOpenWelcome(at('?instance=pruebas&welcome=1'), false, () => 'seen')).toBe(true);
    expect(shouldOpenWelcome(at('', '#/?welcome=1'), true, () => 'seen')).toBe(true);
  });
  it('does not open when the browser storage cannot be read', () => {
    expect(shouldOpenWelcome(at(), true, () => { throw Error('blocked'); })).toBe(false);
  });
});
