import { describe, it, expect } from 'vitest';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { audioEnvelope } from '../../../docs/skills/syka-local-audio/examples/audio-envelope';
// @ts-expect-error The portable Node script is deliberately dependency-free JavaScript.
import { synthEffect, synthMusic, pcmWave, measure, saveAudio } from '../../../docs/skills/syka-local-audio/scripts/audio-studio.mjs';

describe('original audio synthesis',()=>{
  it('reproduces seeded sound and makes distinct timbres without clipping',()=>{
    const options={kind:'whoosh',seed:41,variant:1};
    const a=synthEffect(options),b=synthEffect(options),c=synthEffect({...options,seed:42});
    expect(pcmWave(a.samples).equals(pcmWave(b.samples))).toBe(true);
    expect(pcmWave(a.samples).equals(pcmWave(c.samples))).toBe(false);
    expect(measure(a.samples).clippedSamples).toBe(0);
    expect(Math.abs(a.samples[0][0])).toBe(0);expect(Math.abs(a.samples[0].at(-1))).toBe(0);
    expect(pcmWave(a.samples).readUInt16LE(22)).toBe(2);
  });
  it('keeps musical stems additive and the loop seam continuous',()=>{
    const result=synthMusic({mood:'warm',bars:4,bpm:120,loop:true});
    expect(measure(result.samples).duration).toBe(8);
    for(let channel=0;channel<2;channel++){
      for(const index of [0,431,100000,383999]){
        const reconstructed=Object.values(result.stems).reduce((sum:number,pair:any)=>sum+pair[channel][index],0);
        expect(reconstructed).toBeCloseTo(result.samples[channel][index],6);
      }
      expect(Math.abs(result.samples[channel][0]-result.samples[channel].at(-1))).toBeLessThan(.02);
    }
    expect(measure(result.samples).clippedSamples).toBe(0);
  });
  it('writes music to the video moments: quiet before the drop, an accent on each hit, the chord ringing out from the end',()=>{
    const rms=(samples:Float32Array[],from:number,to:number)=>{let sum=0,n=0;for(const c of samples)for(let i=Math.round(from*48000);i<Math.round(to*48000);i++){sum+=c[i]*c[i];n++;}return Math.sqrt(sum/n);};
    const result=synthMusic({style:'bright',bpm:120,duration:12,seed:3,moments:[{t:2,kind:'drop'},{t:6,kind:'hit'},{t:7,kind:'build'},{t:9,kind:'end'}]});
    expect(result.duration).toBe(12);
    expect(result.composition.gridStart).toBe(2);
    expect(rms(result.samples,.2,1.8)).toBeLessThan(rms(result.samples,2.2,3.8)*.7);
    expect(rms(result.samples,6,6.15)).toBeGreaterThan(rms(result.samples,5.6,5.75));
    expect(rms(result.stems.fx,8.4,9)).toBeGreaterThan(rms(result.stems.fx,7,7.5));
    const drums=result.stems.drums;expect(rms(drums,10,11.5)).toBeLessThan(rms(drums,3,4.5)*.2);
    expect(rms(result.samples,9.5,10.5)).toBeGreaterThan(0);
    expect(measure(result.samples).clippedSamples).toBe(0);
    for(let channel=0;channel<2;channel++)for(const index of [1000,150000,300000,500000]){
      const reconstructed=Object.values(result.stems).reduce((sum:number,pair:any)=>sum+pair[channel][index],0);
      expect(reconstructed).toBeCloseTo(result.samples[channel][index],6);
    }
    expect(()=>synthMusic({duration:8,moments:[{t:9,kind:'drop'}]})).toThrow();
    expect(()=>synthMusic({duration:8,moments:[{t:1,kind:'swell'}]})).toThrow();
    expect(()=>synthMusic({duration:8,loop:true,moments:[{t:1,kind:'drop'}]})).toThrow();
  });
  it('refuses invalid duration/tempo and never overwrites an existing output',async()=>{
    expect(()=>synthEffect({kind:'pop',duration:NaN})).toThrow();
    expect(()=>synthMusic({bpm:0})).toThrow();
    const root=await mkdtemp(join(tmpdir(),'syka-sound-test-'));
    try{
      const path=join(root,'sound.wav');await saveAudio(path,synthEffect());const original=await readFile(path);
      await expect(saveAudio(path,synthEffect({kind:'impact'}))).rejects.toThrow('overwrite');
      expect(await readFile(path)).toEqual(original);
    } finally { if(!root.startsWith(join(tmpdir(),'syka-sound-test-')))throw Error('Bad fixture');await rm(root,{recursive:true,force:true}); }
  });
});
describe('native editable music ducking',()=>{
  it('ducks during speech, recovers after it and uses source time after trim/rate',()=>{
    const points=audioEnvelope({duration:8,start:10,sourceIn:2,playbackRate:2,speech:[{start:12,end:14}],fadeIn:0,fadeOut:0});
    expect(points.find(p=>p.timelineTime===12)).toMatchObject({sourceTime:6,volumeDb:-27});
    expect(points.find(p=>p.timelineTime===14.43)?.volumeDb).toBeCloseTo(-16);
    expect(points.at(-1)?.sourceTime).toBe(18);
  });
  it('avoids pumping through a short speech gap and does not mutate input',()=>{
    const speech=[{start:1,end:2},{start:2.1,end:3}];const original=JSON.stringify(speech);
    const points=audioEnvelope({duration:5,speech});
    expect(points.some(p=>p.timelineTime>2&&p.timelineTime<2.1&&p.volumeDb> -27)).toBe(false);
    expect(JSON.stringify(speech)).toBe(original);
    expect(points[0].volumeDb).toBeLessThan(-70);expect(points.at(-1)!.volumeDb).toBeLessThan(-70);
  });
  it('rejects nonfinite timing and invalid playback rates before producing keyframes',()=>{
    expect(()=>audioEnvelope({duration:8,playbackRate:0})).toThrow();
    expect(()=>audioEnvelope({duration:8,speech:[{start:2,end:NaN}]})).toThrow();
  });
});
