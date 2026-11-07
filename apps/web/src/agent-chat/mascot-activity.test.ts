import {describe,expect,it} from 'vitest';
import type {Item} from '@diffusionstudio/agent-chat';
import {mascotActivity,mascotTimelineTool,noticeMascotActivity} from './mascot-activity';
const user:Item={kind:'user',id:'u',text:'Editá mi video'};
const tool=(name:string,status:'running'|'done'|'failed'='running'):Extract<Item,{kind:'tool'}>=>({kind:'tool',id:name,name,title:name,status});
describe('mascot activity from real current-turn events',()=>{
  it.each([
    ['mcp__syka__media_transcribe','captions'],['syka_read_transcript','captions'],
    ['mcp__syka__syka_audio_analyze','audio'],['syka_audio_enhance','audio'],
    ['syka_edit_source','editing'],['fileChange','editing'],['capture','review'],
    ['syka_motion_review','review'],['commandExecution','thinking'],['WebSearch','searching'],['web_search','searching'],['mcp__x__webfetch','searching'],['syka_audio_review','review'],
  ])('maps %s to %s',(name,result)=>expect(mascotActivity([user,tool(name)],true,false)).toBe(result));
  it('a pending question wins over background work',()=>expect(mascotActivity([user,tool('syka_edit_source')],true,true)).toBe('question'));
  it('does not infer execution from user text or tool output',()=>expect(mascotActivity([{...user,text:'media_transcribe'}, {...tool('commandExecution'),detail:'syka_audio_analyze',output:'caption'}],true,false)).toBe('thinking'));
  it('ignores stale tools from an earlier turn',()=>expect(mascotActivity([tool('media_transcribe'),user],true,false)).toBe('thinking'));
  it('returns to generic work after the specialized tool ends',()=>expect(mascotActivity([user,tool('media_transcribe','done')],true,false)).toBe('thinking'));
  it('does not celebrate an idle or interrupted turn',()=>expect(mascotActivity([user,tool('media_transcribe','failed')],false,false)).toBe('idle'));
  it('surfaces a terminal error notice',()=>expect(mascotActivity([user,{kind:'notice',id:'n',level:'error',text:'Missing file'}],false,false)).toBe('error'));
  it('only travels for a live native edit in the current turn',()=>{
    expect(mascotTimelineTool([user,tool('mcp__syka__syka_edit_source')],true)?.id).toBe('mcp__syka__syka_edit_source');
    expect(mascotTimelineTool([tool('syka_edit_source'),user],true)).toBeUndefined();
    expect(mascotTimelineTool([user,tool('syka_edit_source','done')],true)).toBeUndefined();
    expect(mascotTimelineTool([user,tool('syka_edit_source')],false)).toBeUndefined();
    expect(mascotTimelineTool([user,tool('apply_patch')],true)).toBeUndefined();
  });
  it('gives alerts their own expression without celebrating a blocking error',()=>{
    expect(noticeMascotActivity('question')).toBe('question');
    expect(noticeMascotActivity('blocked')).toBe('blocked');
    expect(noticeMascotActivity('auth')).toBe('blocked');
    for(const kind of ['complete','export','review','transcription','download','analysis'] as const)expect(noticeMascotActivity(kind)).toBe('notification');
  });
});

describe('mascot signals beyond the tools',()=>{
  const failed=(id:string):Item=>({...tool(id,'failed'),id});
  it('listens while the microphone is open, unless a question is waiting',()=>{
    expect(mascotActivity([user],false,false,{listening:true})).toBe('listening');
    expect(mascotActivity([user],false,true,{listening:true})).toBe('question');
  });
  it('shows the empty battery for a 402 or 429 and for words that say the credits ran out',()=>{
    for(const text of ['HTTP 402 Payment Required','Error 429: too many requests','Insufficient credits for this model','Se agotó la cuota del modelo','Has alcanzado el límite de uso','RESOURCE_EXHAUSTED'])
      expect(mascotActivity([user,{kind:'notice',id:'n',level:'error',text}],false,false)).toBe('usage');
    expect(mascotActivity([user,{kind:'notice',id:'n',level:'error',text:'Missing file'}],false,false)).toBe('error');
  });
  it('shows the empty battery when little usage is left, but not while unknown',()=>{
    expect(mascotActivity([user],false,false,{usageLow:true})).toBe('usage');
    expect(mascotActivity([user],false,false,{})).toBe('idle');
  });
  it('waits while a long draft is being written, celebrates a finished turn, then falls asleep',()=>{
    expect(mascotActivity([user],false,false,{typingLong:true})).toBe('waiting');
    expect(mascotActivity([user],false,false,{justFinished:true})).toBe('ready');
    expect(mascotActivity([user],false,false,{sleepy:true})).toBe('sleeping');
    expect(mascotActivity([user],false,false,{typingLong:true,sleepy:true})).toBe('waiting');
  });
  it('gets impatient when a turn is slow and frustrated after repeated failures',()=>{
    expect(mascotActivity([user,tool('syka_edit_source')],true,false,{slow:true})).toBe('impatient');
    expect(mascotActivity([user,failed('a'),failed('b'),failed('c'),tool('syka_edit_source')],true,false)).toBe('frustrated');
    expect(mascotActivity([user,failed('a'),failed('b'),tool('syka_edit_source')],true,false)).toBe('editing');
  });
  it('does not sleep or celebrate while a turn is running',()=>{
    expect(mascotActivity([user],true,false,{sleepy:true,justFinished:true})).toBe('thinking');
  });
  it('a turn that ended after three failed tools stays furious instead of celebrating',()=>{
    const failed=[tool('Bash','failed'),tool('Bash2','failed'),tool('Bash3','failed')];
    expect(mascotActivity([user,...failed],false,false,{justFinished:true})).toBe('frustrated');
    expect(mascotActivity([user,failed[0]!],false,false,{justFinished:true})).toBe('ready');
  });
});
