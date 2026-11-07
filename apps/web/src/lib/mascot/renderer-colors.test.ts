import {describe,expect,it} from 'vitest';
import {legibleAccent} from './renderer';

const luminance=(hex:string)=>{const c=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));return (.2126*c[0]!+.7152*c[1]!+.0722*c[2]!)/255;};
describe('eye colour against the body',()=>{
  it('lightens a dark accent so the eyes show on the black body',()=>{
    expect(luminance(legibleAccent('#7a0f4f',true))).toBeGreaterThanOrEqual(.4);
    expect(luminance(legibleAccent('#7a0f4f',true))).toBeGreaterThan(luminance('#7a0f4f'));
  });
  it('leaves a bright accent alone and keeps its hue',()=>{
    expect(legibleAccent('#008CFF',true)).toBe('#008cff');
    expect(legibleAccent('#ffd400',true)).toBe('#ffd400');
  });
  it('keeps the hue of a dark red instead of turning it pink or cyan',()=>{
    const [r,g,b]=[1,3,5].map(i=>parseInt(legibleAccent('#700606',true).slice(i,i+2),16));
    expect(r).toBeGreaterThan(200);expect(g).toBeLessThan(110);expect(b).toBeLessThan(110);
  });
  it('darkens a pale accent on the white body',()=>expect(luminance(legibleAccent('#f6e7a8',false))).toBeLessThan(.46));
  it('returns anything that is not a hex colour unchanged',()=>expect(legibleAccent('hsl(0 0% 50%)',true)).toBe('hsl(0 0% 50%)'));
});
