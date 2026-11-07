import {describe,expect,it} from 'vitest';
import {DEFAULT_MASCOT_PREFS,sanitizeMascotPrefs} from './prefs';

describe('mascot preferences',()=>{
  it('starts from the defaults when nothing is stored',()=>expect(sanitizeMascotPrefs({})).toEqual(DEFAULT_MASCOT_PREFS));
  it('keeps valid choices',()=>{
    const prefs=sanitizeMascotPrefs({enabled:false,travel:'home',faceStyle:'dither',movement:'rayo',trail:'cometa',trailIntensity:3,dotSize:2,eyeColor:'white',sounds:true,soundVolume:.2});
    expect(prefs).toMatchObject({enabled:false,travel:'home',faceStyle:'dither',movement:'rayo',trail:'cometa',trailIntensity:3,dotSize:2,eyeColor:'white',sounds:true,soundVolume:.2});
  });
  it('falls back for values from another version or hand-edited files',()=>{
    const prefs=sanitizeMascotPrefs({faceStyle:'bloub-luz',movement:'salto',trail:'linea',travel:'sideways',eyeColor:'red',enabled:'yes'});
    expect(prefs.faceStyle).toBe(DEFAULT_MASCOT_PREFS.faceStyle);
    expect(prefs.movement).toBe(DEFAULT_MASCOT_PREFS.movement);
    expect(prefs.trail).toBe(DEFAULT_MASCOT_PREFS.trail);
    expect(prefs.travel).toBe('always');
    expect(prefs.eyeColor).toBe('white');
    expect(prefs.enabled).toBe(true);
  });
  it('keeps numbers inside their range and ignores NaN',()=>{
    const prefs=sanitizeMascotPrefs({trailIntensity:99,dotSize:-3,soundVolume:Number.NaN});
    expect(prefs.trailIntensity).toBe(3.5);
    expect(prefs.dotSize).toBe(1.1);
    expect(prefs.soundVolume).toBe(DEFAULT_MASCOT_PREFS.soundVolume);
  });
});
