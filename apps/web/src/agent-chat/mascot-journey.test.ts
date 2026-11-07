import {describe,expect,it} from 'vitest';
import {trackKind,isFreshMascotCue,isMascotTargetVisible,mascotJourneyActivity,mascotPlaceForTool,mascotRectsOverlap,placeSlot,referenceMascotSlot} from './mascot-journey';
describe('bounded editor mascot journeys',()=>{
  it('goes where the tool works, and stays home for reading tools',()=>{
    expect(mascotPlaceForTool('mcp__syka__syka_edit_source')).toBe('text');
    expect(mascotPlaceForTool('syka_audio_balance')).toBe('audio');
    expect(mascotPlaceForTool('syka_music_create')).toBe('audio');
    expect(mascotPlaceForTool('media_transcribe')).toBe('captions');
    expect(mascotPlaceForTool('syka_remove_background')).toBe('video');
    expect(mascotPlaceForTool('mcp__syka__syka_edit_source')).toBe('text');
    expect(mascotPlaceForTool('syka_undo_source')).toBe('undo');
    expect(mascotPlaceForTool('syka_motion_review')).toBe('preview');
    expect(mascotPlaceForTool('export')).toBe('export');
    expect(mascotPlaceForTool('mcp__syka__syka_edit_source','bajar el volumen de la música')).toBe('audio');
    expect(mascotPlaceForTool('mcp__syka__syka_edit_source','cambiar el subtítulo')).toBe('captions');
    expect(mascotPlaceForTool('syka_earshot_analyze')).toBe('audio');
    expect(mascotPlaceForTool('syka_launch_audio')).toBe('audio');
    expect(mascotPlaceForTool('read_file')).toBeUndefined();
    expect(mascotPlaceForTool('apply_patch')).toBeUndefined();
  });
  it('stands next to the place, never on top of it',()=>{
    const rect={x:400,y:300,width:200,height:100};
    expect(placeSlot('export',rect)).toEqual({x:464,y:410,size:72});
    expect(placeSlot('undo',rect)).toEqual({x:464,y:218,size:72});
    expect(placeSlot('preview',rect)).toEqual({x:504,y:324,size:72});
    expect(placeSlot('timeline',{x:0,y:0,width:40,height:30}).size).toBe(64);
  });
  it('tells what a timeline row holds from its name',()=>{
    expect(trackKind('Whispera-2026-11-06 1 · audio')).toBe('audio');
    expect(trackKind('SFX pop 2')).toBe('audio');
    expect(trackKind('Frase · Hola')).toBe('text');
    expect(trackKind('Text')).toBe('text');
    expect(trackKind('Whispera-2026-11-06 1')).toBe('video');
  });
  it('stands beside the row of the track it works on',()=>{
    expect(placeSlot('audio',{x:0,y:649,width:373,height:40})).toEqual({x:379,y:649,size:40});
  });
  it('thinks on the way out, works there and returns pleased',()=>{
    expect(mascotJourneyActivity('timeline','outbound')).toBe('thinking');
    expect(mascotJourneyActivity('timeline','action')).toBe('editing');
    expect(mascotJourneyActivity('preview','action')).toBe('review');
    expect(mascotJourneyActivity('timeline','action','captions')).toBe('captions');
    expect(mascotJourneyActivity('timeline','return')).toBe('ready');
  });
  it('collects the reference at arrival and only carries it on the way back',()=>{
    expect(mascotJourneyActivity('reference','outbound')).toBe('thinking');
    expect(mascotJourneyActivity('reference','action')).toBe('reference');
    expect(mascotJourneyActivity('reference','return')).toBe('reference');
  });
  it('never replays a stale reference or borrows another project cue',()=>{
    const cue={id:1,projectId:'a',createdAt:1000,kind:'timeline' as const};
    expect(isFreshMascotCue(cue,'a',1100)).toBe(true);
    expect(isFreshMascotCue(cue,'a',3000)).toBe(false);
    expect(isFreshMascotCue(cue,'b',1100)).toBe(false);
    expect(isFreshMascotCue(cue,'a',900)).toBe(false);
  });
  it('rejects targets outside the visible editor',()=>{
    const viewport={width:1000,height:700};
    expect(isMascotTargetVisible({x:30,y:40,width:64,height:32},viewport)).toBe(true);
    for(const x of [-1,990,NaN])expect(isMascotTargetVisible({x,y:40,width:64,height:32},viewport)).toBe(false);
    expect(isMascotTargetVisible({x:30,y:40,width:0,height:32},viewport)).toBe(false);
  });
  it('docks outside the complete reference card, including its title and action',()=>{
    const card={x:700,y:150,width:160,height:120};
    const slot=referenceMascotSlot(card,{width:1000,height:700})!;
    expect(slot).toEqual({x:628,y:180,size:60});
    expect(mascotRectsOverlap({...slot,width:60,height:60},card,4)).toBe(false);
  });
  it('tries another side when a neighbouring control occupies the first slot',()=>{
    const card={x:700,y:150,width:160,height:120};
    expect(referenceMascotSlot(card,{width:1000,height:700},[{x:620,y:170,width:80,height:80}])?.x).toBe(872);
  });
  it('omits the trip when every adjacent slot is outside the window or blocked',()=>{
    expect(referenceMascotSlot({x:0,y:0,width:160,height:120},{width:160,height:120})).toBeUndefined();
    expect(referenceMascotSlot({x:700,y:150,width:160,height:120},{width:1000,height:700},[{x:0,y:0,width:1000,height:700}])).toBeUndefined();
  });
});
