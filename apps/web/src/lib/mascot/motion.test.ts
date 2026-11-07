import {describe,expect,it} from 'vitest';
import {MascotMotion,routeBack,routeTo} from './motion';
import type {MascotMovement} from './types';

const run=async(movement:MascotMovement)=>{
  const m=new MascotMotion(movement);m.place({x:40,y:60},28);
  const arrived=m.moveTo({x:500,y:300},60);
  for(let t=0;t<400&&m.moving;t++){m.step(1/60);expect(JSON.stringify(m.pose)).not.toMatch(/NaN|Infinity|null/);}
  const landed=!m.moving;
  for(let t=0;t<120;t++)m.step(1/60);
  await arrived;
  return {m,landed};
};
describe('mascot motion',()=>{
  for(const style of ['resorte','planeo','espiral','rayo','portal'] as const)
    it(`${style} arrives at the target and rests there`,async()=>{
      const {m,landed}=await run(style);
      expect(landed).toBe(true);
      expect(m.pose.x).toBeCloseTo(500,0);expect(m.pose.y).toBeCloseTo(300,0);
      expect(m.pose.size).toBeCloseTo(60,0);expect(m.pose.alpha).toBeCloseTo(1,1);
    });
  it('does not travel for a distance that is already reached',async()=>{
    const m=new MascotMotion();m.place({x:10,y:10},28);
    await expect(m.moveTo({x:12,y:10})).resolves.toBeUndefined();
  });
  it('leaves by the left edge to reach a place far to the right, and mirrors the way back',()=>{
    const view={width:1000};
    expect(routeTo({x:50,y:80},{x:800,y:200},view).via).toEqual([{x:-90,y:80},{x:1090,y:80}]);
    expect(routeTo({x:50,y:80},{x:200,y:200},view).via).toEqual([]);
    expect(routeBack({x:800,y:200},{x:50,y:80},view)).toEqual([{x:1090,y:200},{x:-90,y:80}]);
    expect(routeBack({x:200,y:200},{x:50,y:80},view)).toEqual([]);
  });
});
