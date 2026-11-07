import type { MascotActivity } from '@/lib/syka-mascot';

/** Local presentation cues only. They never edit a project or report progress. */
export type MascotRect = {x:number; y:number; width:number; height:number};
export type MascotSlot = {x:number; y:number; size:number};
/** Where the mascot goes: the timeline, the preview, the export button, the undo button or a reference the person used. */
export type MascotPlace = 'timeline' | 'text' | 'video' | 'audio' | 'captions' | 'preview' | 'export' | 'exporting' | 'undo';
export type MascotCue = {id:number; projectId:string; createdAt:number; /** The face it wears once it has arrived. */ activity?:MascotActivity; /** True once the work there is finished: it stays until then (up to 20 s). */ done?:()=>boolean; /** How long it may stay, in ms (default 20 s). */ stayMax?:number; /** Where it goes next, once the work here is over, before heading home. */ next?:()=>MascotCue|undefined} & (
  {kind:MascotPlace} | {kind:'reference'; origin:MascotRect}
);
export type MascotCueTarget = {kind:MascotPlace; activity?:MascotActivity; done?:()=>boolean; /** How long it may stay, in ms (default 20 s). */ stayMax?:number; /** Where it goes next, once the work here is over, before heading home. */ next?:()=>MascotCue|undefined} | {kind:'reference'; origin:MascotRect};
const EVENT = 'syka:mascot-cue';
let serial = 0;
let recent: MascotCue | undefined;

export function emitMascotCue(projectId:string, target:MascotCueTarget) {
  const cue:MascotCue = {...target,projectId,id:++serial,createdAt:Date.now()};
  recent=cue;
  window.dispatchEvent(new CustomEvent<MascotCue>(EVENT,{detail:cue}));
}
export function isFreshMascotCue(cue:MascotCue,projectId:string,now=Date.now()) {
  return cue.projectId===projectId && now>=cue.createdAt && now-cue.createdAt<2000;
}
/** A short replay window lets the chat mount after using a library reference. */
export function subscribeMascotCues(listener:(cue:MascotCue)=>void) {
  const receive=(event:Event)=>listener((event as CustomEvent<MascotCue>).detail);
  window.addEventListener(EVENT,receive);
  if(recent)listener(recent);
  return ()=>window.removeEventListener(EVENT,receive);
}

/** What the mascot does while it is there, when the tool did not say. */
const ARRIVAL:Record<MascotCue['kind'],MascotActivity> = {timeline:'editing',text:'editing',video:'editing',audio:'audio',captions:'captions',preview:'review',export:'ready',exporting:'editing',undo:'editing',reference:'reference'};
/** Outbound it thinks; once there it does the work; it comes back pleased. */
export function mascotJourneyActivity(kind:MascotCue['kind'],phase:'outbound'|'action'|'return',activity?:MascotActivity):MascotActivity {
  if(phase==='outbound')return 'thinking';
  if(phase==='return')return kind==='reference'?'reference':'ready';
  return activity??ARRIVAL[kind];
}

/** The tool's own words decide where it goes. Reading tools stay home: only work that changes or checks the project travels. */
export function mascotPlaceForTool(name:string,detail=''):MascotPlace|undefined {
  const tool=name.replace(/^.*__/,'').toLowerCase();
  // People never name tools: whatever the agent really runs decides where the mascot goes. Families of tools, so a new one in the family still works.
  if(['syka_undo_source','syka_redo_source'].includes(tool))return 'undo';
  if(['export','syka_delivery'].includes(tool))return 'export';
  if(['syka_motion_review','check','capture','gate','screenshot'].includes(tool)||/review|screenshot/.test(tool))return 'preview';
  if(/audio|earshot|music|mixkit|sound/.test(tool))return /transcri|caption/.test(tool)?'captions':'audio';
  if(/transcri|caption|subtitle/.test(tool))return 'captions';
  if(/background|chroma|keying/.test(tool))return 'video';
  if(['syka_edit_source','syka_patch_source'].includes(tool)){
    // An edit goes where it lands: volume and music edits to the audio row, subtitles to theirs.
    if(/volume|volumen|gain|duck|audio|m[uú]sica|music|sfx|mute/i.test(detail))return 'audio';
    if(/caption|subt[ií]tul|subtitle/i.test(detail))return 'captions';
    return 'text';
  }
  return undefined;
}

/** What a timeline row holds, from its name: the editor names audio rows "… · audio" and text rows after their text. */
export function trackKind(label:string):'audio'|'text'|'video' {
  const name=label.trim().toLowerCase();
  if(/(audio|sonido|sfx|música|musica|music)/.test(name))return 'audio';
  if(/^(text|texto|frase|title|título|titulo|subtitle|subtítulo)/.test(name))return 'text';
  return 'video';
}

/** Where the mascot stands next to a place, so it never sits on top of what it points at. */
export function placeSlot(kind:MascotPlace,rect:MascotRect,size=72):MascotSlot {
  const cx=rect.x+rect.width/2-size/2,cy=rect.y+rect.height/2-size/2;
  if(kind==='text'||kind==='video'||kind==='audio'||kind==='captions')return {x:rect.x+rect.width+6,y:rect.y+rect.height/2-20,size:40};
  if(kind==='exporting')return {x:rect.x+rect.width/2-size/2,y:Math.max(4,rect.y-size-12),size};
  if(kind==='preview')return {x:rect.x+rect.width-size-24,y:rect.y+24,size};
  if(kind==='export')return {x:rect.x+rect.width/2-size/2,y:rect.y+rect.height+10,size};
  if(kind==='undo')return {x:cx,y:rect.y-size-10,size};
  return {x:cx,y:cy,size:Math.min(size,64)};
}

/** Full target visibility is required; don't fly to hidden/scrolled controls. */
export function isMascotTargetVisible(rect:MascotRect,viewport:{width:number;height:number}) {
  return [rect.x,rect.y,rect.width,rect.height].every(Number.isFinite) && rect.width>0 && rect.height>0
    && rect.x>=0 && rect.y>=0 && rect.x+rect.width<=viewport.width && rect.y+rect.height<=viewport.height;
}

export function mascotRectsOverlap(a:MascotRect,b:MascotRect,gap=0) {
  return a.x<b.x+b.width+gap&&a.x+a.width+gap>b.x&&a.y<b.y+b.height+gap&&a.y+a.height+gap>b.y;
}
/** Pick a clear neighbour of the reference, never the reference itself.
 * If the interface has no room, omit the decorative trip. */
export function referenceMascotSlot(origin:MascotRect,viewport:{width:number;height:number},obstacles:readonly MascotRect[]=[],size=60):MascotSlot|undefined {
  const gap=12,cx=origin.x+(origin.width-size)/2,cy=origin.y+(origin.height-size)/2;
  const candidates=[{x:origin.x-size-gap,y:cy},{x:origin.x+origin.width+gap,y:cy},
    {x:cx,y:origin.y+origin.height+gap},{x:cx,y:origin.y-size-gap}];
  for(const candidate of candidates){
    const rect={...candidate,width:size,height:size};
    if(isMascotTargetVisible(rect,viewport)&&![origin,...obstacles].some(block=>mascotRectsOverlap(rect,block,4)))return {...candidate,size};
  }
}
