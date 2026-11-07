import { describe, expect, it } from 'vitest';
import { filterPickerModels, declaredEffortDefault, isFreeModel, isFreeTierBaseUrl, splitModelGenerations } from './model-picker-options';
import { readModelPickerPreferences } from './model-picker-preferences';
describe('Studio picker catalog and presentation', () => {
  const models=[{id:'codex:same',label:'Modelo Ágil'},{id:'opencode:same',label:'Modelo Ágil'}];
  it('keeps favorites and search inside the active connection catalog',()=>{
    expect(filterPickerModels(models,'codex','agil',true,['opencode:same'])).toEqual([]);
    expect(filterPickerModels(models,'codex','agil',true,['codex:same'])).toEqual([models[0]]);
  });
  it('uses only a declared valid default from the current model',()=>{
    const levels=[{id:'low'},{id:'high'}];
    expect(declaredEffortDefault(levels,'high')).toBe('high');
    expect(declaredEffortDefault(levels,'max')).toBeUndefined();
    expect(declaredEffortDefault(levels)).toBeUndefined();
  });
  it('reads presentation without allowing a persisted account, model or effort to leak in',()=>{
    const result=readModelPickerPreferences({getItem:()=>JSON.stringify({orientation:'horizontal',material:'glass',favorites:['codex:same','codex:same',42],model:'sol',effort:'low',account:'other'})});
    expect(result).toEqual({orientation:'horizontal',material:'glass',favorites:['codex:same']});
  });
  it('recovers safely from corrupt or unavailable local storage',()=>{
    expect(readModelPickerPreferences({getItem:()=>'{'})).toEqual({orientation:'vertical',material:'solid',favorites:[]});
    expect(readModelPickerPreferences({getItem:()=>{throw Error('blocked')}})).toEqual({orientation:'vertical',material:'solid',favorites:[]});
  });
  it('reads the durable Studio envelope used across app upgrades',()=>{
    expect(readModelPickerPreferences({getItem:()=>JSON.stringify({value:{orientation:'horizontal',material:'glass',favorites:[]}})})).toEqual({orientation:'horizontal',material:'glass',favorites:[]});
  });
  it('finds the free models of a provider for «Gratis», like Syka Code',()=>{
    expect(isFreeModel('opencode/glm-5-free','GLM-5 Free')).toBe(true);
    expect(isFreeModel('p:openrouter-1a2b3c4d:meta/llama-4:free','meta/llama-4:free · OpenRouter')).toBe(true);
    expect(isFreeModel('opencode/glm-5','GLM-5')).toBe(false);
    expect(isFreeModel('opencode/freeform-1','Freeform 1')).toBe(false);
    expect(isFreeModel('p:openaicompatible-9f8e7d6c:meta/llama-3.3-70b','meta/llama-3.3-70b · NVIDIA',new Set(['openaicompatible-9f8e7d6c']))).toBe(true);
    expect(isFreeTierBaseUrl('https://integrate.api.nvidia.com/v1')).toBe(true);
    expect(isFreeTierBaseUrl('https://api.groq.com/openai/v1')).toBe(true);
    expect(isFreeTierBaseUrl('https://api.openai.com/v1')).toBe(false);
    const list=[{id:'opencode:a-free',label:'A Free',free:true},{id:'opencode:b',label:'B'}];
    expect(filterPickerModels(list,'opencode','',false,[],true)).toEqual([list[0]]);
  });
});

describe('model generations', () => {
  it('keeps aliases on top and pinned older versions apart', () => {
    const ids = ['claude:default', 'claude:opus', 'claude:haiku', 'claude:claude-opus-5', 'claude:claude-haiku-4-5', 'codex:gpt-6'].map(id => ({ id }));
    const { latest, older } = splitModelGenerations(ids);
    expect(latest.map(m => m.id)).toEqual(['claude:default', 'claude:opus', 'claude:haiku', 'codex:gpt-6']);
    expect(older.map(m => m.id)).toEqual(['claude:claude-opus-5', 'claude:claude-haiku-4-5']);
  });
});
