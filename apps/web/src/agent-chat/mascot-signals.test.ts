import {describe,expect,it} from 'vitest';
import {isUsageLimitText,remainingPercent,wordsAtLeast,WAITING_WORDS} from './mascot-signals';

describe('words in the draft',()=>{
  it('counts without splitting the whole text',()=>{
    expect(wordsAtLeast('',1)).toBe(false);
    expect(wordsAtLeast('uno dos tres',3)).toBe(true);
    expect(wordsAtLeast('uno dos tres',4)).toBe(false);
    expect(wordsAtLeast('   uno\n\n dos\t tres  ',3)).toBe(true);
  });
  it('knows when a draft is long enough to wait for',()=>{
    const long=Array.from({length:WAITING_WORDS},(_,i)=>`palabra${i}`).join(' ');
    expect(wordsAtLeast(long,WAITING_WORDS)).toBe(true);
    expect(wordsAtLeast(long.split(' ').slice(1).join(' '),WAITING_WORDS)).toBe(false);
  });
});
describe('usage limit text',()=>{
  it('recognises what providers say when credits run out',()=>{
    for(const text of ['402 Payment Required','status 429','insufficient_quota','You exceeded your current quota','usage limit reached','El proveedor limitó esta solicitud','Se agotó la cuota','Límite de uso alcanzado','sin créditos'])expect(isUsageLimitText(text)).toBe(true);
  });
  it('ignores ordinary errors, including numbers that only look like codes',()=>{
    for(const text of ['Missing file','Timeout after 30s','Port 14290 is busy','line 4029 failed','No se pudo guardar'])expect(isUsageLimitText(text)).toBe(false);
  });
});
describe('usage left in the plan',()=>{
  const limits={windows:[{id:'five_hour',usedPercent:23,resetsAt:2000},{id:'seven_day',usedPercent:93,resetsAt:9000}]};
  it('is the tightest window that has not reset',()=>expect(remainingPercent(limits,1000)).toBe(7));
  it('forgets a window once it has reset',()=>expect(remainingPercent(limits,3000)).toBe(7));
  it('is unknown when nothing was reported or everything already reset',()=>{
    expect(remainingPercent(null)).toBeNull();
    expect(remainingPercent({windows:[]})).toBeNull();
    expect(remainingPercent(limits,10000)).toBeNull();
  });
  it('never goes below zero and keeps windows without a reset time',()=>expect(remainingPercent({windows:[{id:'a',usedPercent:100}]},5)).toBe(0));
});
