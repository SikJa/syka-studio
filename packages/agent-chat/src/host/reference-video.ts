import {spawn} from 'node:child_process';
import {randomUUID} from 'node:crypto';
import {mkdir,readFile,writeFile,realpath,readdir,lstat,stat,rm,copyFile} from 'node:fs/promises';
import {join,relative,isAbsolute,sep,dirname,delimiter} from 'node:path';
import {existsSync} from 'node:fs';
import type {ToolImage} from '../protocol';
import {killTree} from './env';
import {videoDownloadError} from './video-download-error';
import {parseVideoToolJson, VideoToolOutput, YTDLP_METADATA_ARGS, YTDLP_FFMPEG_NETWORK_ARGS, youtubeSectionFormat} from './yt-dlp';
import {addStorageJobOwner,createStorageJob,finishStorageJob,moveToStorageTrash,settleStorageOwners} from './storage-ledger';
import {type FrameTrack,type Picture,detectShots,pictureOf,readFrameTrack} from './shot-detector';

export const REFERENCE_VIDEO_TOOL={type:'function',name:'syka_reference_video',description:'Watch-style local evidence from a public Instagram, TikTok, X/Twitter, YouTube/Shorts URL or an existing local video. Briefly inspect representative frames before asking about an unspecified purpose; recommend a direction grounded in what you actually saw, then wait for syka_ask_user before deeper analysis or editing. For this initial pass set initialInspection: true; it clamps the excerpt to at most 20 seconds and four frames, without preparing audio or retaining the source. analyze downloads temporarily, returns timestamped frame images to vision and persists a small reference manifest in the project. The downloaded source is removed in finally; local originals are never deleted. includeAudio prepares a playable MP3 for requested speech/music analysis; use media_transcribe for real speech timestamps. keepSource is opt-in to retain an editable source when explicitly needed. Never insert music/video into the timeline without a preview and placement answer. Public only, no automatic cookies/login. There is no length limit: a long video is downloaded whole at a smaller picture (720p past 10 minutes, 480p past an hour) and its full shot list and chapters come back, and by default every shot gets a frame, up to 96, delivered as contact sheets when there are more than 24; times: [seconds] gives one large picture at each moment you name, the cheap way to see what a transcript or an index pointed at. To CHECK a render of yours before delivering it use sampling: review: one picture a second (8 to 24), each large enough to read; look at every one yourself for cut-off or unreadable text, elements on top of each other, bad crops and large empty areas, and say what you could not see between pictures. Read the sheets and the shot list first, then analyze the ranges that matter for detail, and say which parts you did not look at; to have the whole video watched use syka_video_watch when it is available. Frames follow the detected shots (at least one per shot while they fit) and the manifest lists every shot with its times and, when it does not start on a plain cut, its transition (jump, fade, dissolve, flash); sampling: "uniform" spreads them evenly instead. To copy a transition or an animated text, analyze again a range of a few seconds around that cut. breakdown (only where rea-video is installed, on a reference analyzed with keepSource: true) returns a finer shot list with the kind of each transition (cut, dissolve, jump, fade, wipe) and a storyboard; its guess of how each shot was produced is unreliable without a vision model, so do not repeat it as fact. read reopens persisted evidence; release removes only the disposable source; dispose removes this reference evidence only if the user explicitly asks.',inputSchema:{type:'object',properties:{action:{type:'string',enum:['analyze','read','release','dispose','breakdown']},source:{type:'string'},initialInspection:{type:'boolean',description:'Bounded visual first look: up to 20 seconds from start (default 0), four frames, no prepared audio or retained source. Not an approved edit range.'},focus:{type:'string',description:'Specific inspection scope: a bounded initial visual inspection, or the aspect already specified by the user. An initial scope is not a chosen creative goal.'},id:{type:'string'},start:{type:'number',minimum:0},end:{type:'number',exclusiveMinimum:0},includeAudio:{type:'boolean'},keepSource:{type:'boolean'},times:{type:'array',minItems:1,maxItems:24,items:{type:'number',minimum:0},description:'Seconds of the video to see, one large picture each: the moments you chose from the transcript or the index. For a link only the stretch that holds them is downloaded.'},frames:{type:'integer',minimum:2,maximum:96,description:'Default: one per detected shot, up to 96. Up to 24 come as separate pictures; more come as contact sheets of twelve small labelled cells (shot number and time), good for the whole picture of a video, not for reading detail.'},sampling:{type:'string',enum:['shots','uniform','review'],description:'shots (default): frames placed inside the detected shots, with the full shot list in the manifest. uniform: evenly spaced. review: one large picture a second, 8 to 24, to check a render by eye.'}},required:['action'],additionalProperties:false}};
/** In every chat's instructions: without it the agent has the tools but nothing says when a shared video calls for them. */
export const REFERENCE_VIDEO_INSTRUCTIONS="VIDEO SHARED AS A REFERENCE (a YouTube, Instagram, TikTok or X link, or a video file): look at it with tools before answering, never from its title or memory. syka_reference_video (action: analyze) downloads it at any length and returns its real shots, chapters and pictures; with no stated purpose start with initialInspection: true, then ask. syka_video_watch with the same link has Gemini watch all of it, picture and sound, when enabled: use it for long videos, motion and speech. To make a video like it or explain how it was made, read the skill syka-video-recreate with syka_skills. Say which parts you did not look at.";
type Tools={ytDlp?:string;ffmpeg?:string;ffprobe?:string;node?:string;env?:Record<string,string>;reaVideo?:string};
/**
 * A reference has no length limit. What grows with length is the download, so the picture gets
 * smaller: it is for looking, not for editing. Past the size cap the download stops with an error.
 */
export const referenceHeight=(seconds:number,forEditing=false)=>forEditing?(seconds<=3600?1080:720):seconds<=120?1080:seconds<=600?720:480;
/** Past this many frames they travel as contact sheets: twelve labelled cells per picture. */
export const SHEET_FROM=24,SHEET_CELLS=12,MAX_FRAMES=96;
/** Bytes of pictures one answer carries: enough for six to eight contact sheets, and well inside what every assistant accepts in a tool result. */
export const PICTURE_BUDGET=2_500_000;
/** Two pictures whose 16x16 grey thumbnails differ by less than this share of the range are the same picture. */
export const DISTINCT_FROM=0.015;
/** A review by eye: how many pictures, and their size (1024 on the long side: a vertical frame stays readable and light). */
export const REVIEW_MIN=8,REVIEW_MAX=24,REVIEW_FILTER="scale=w='if(gt(iw,ih),1024,-2)':h='if(gt(iw,ih),-2,1024)'";
const PICTURES_NOTE='Se envió una muestra pareja de las imágenes. Todas están en la carpeta de la referencia (sheets o frames del manifiesto): para ver un tramo completo, analizá ese rango con start y end.';
const LABEL_FONTS=['C:/Windows/Fonts/arial.ttf','/System/Library/Fonts/Helvetica.ttc','/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'];
/** m:ss for a drawtext label, where a colon has to be escaped. */
const clock=(seconds:number)=>`${Math.floor(seconds/60)}\\:${String(Math.floor(seconds%60)).padStart(2,'0')}`;
const MAX_DOWNLOAD='4G';
/**
 * rea-video (Apache-2.0, github.com/JuneYaooo/rea-video) when the person has it: SYKA_REA_VIDEO, Syka's own tools
 * folder, or PATH. Syka never installs it by itself.
 */
export function findReaVideo(env:Record<string,string|undefined>=process.env):string|undefined{
 const exe=process.platform==='win32'?'rea-video.exe':'rea-video',runtime=env.SYKA_RUNTIME_ROOT;
 const candidates=[env.SYKA_REA_VIDEO,runtime&&join(runtime,'tools','rea-video','venv',process.platform==='win32'?'Scripts':'bin',exe),...(env.PATH??env.Path??'').split(delimiter).filter(Boolean).map(dir=>join(dir,exe))];
 return candidates.find((path):path is string=>!!path&&isAbsolute(path)&&existsSync(path));
}
export type ReferenceManifest={version:1;id:string;source:string;focus:string;createdAt:string;duration:number;sourceStart:number;frames:{path:string;time:number;shot?:number}[];shots?:{start:number;end:number;transition?:string}[];chapters?:{start:number;end:number;title:string}[];sheets?:{path:string;frames:number[]}[];audioPath?:string;sourcePath?:string;temporarySourceRemoved:boolean;sampling:string};
const within=(root:string,path:string)=>{const r=relative(root,path);return !!r&&!isAbsolute(r)&&r!=='..'&&!r.startsWith('..'+sep)};
const clockPlain=(seconds:number)=>Math.floor(seconds/60)+':'+(seconds%60).toFixed(1).padStart(4,'0');
/** YouTube's json3 subtitles as words with their time in seconds, and as lines of about ten seconds for reading. */
export function parseSubtitles(json:string,range:{start?:number;end?:number}={}):{words:{t:number;w:string}[];lines:{t:number;text:string}[]}{
 const events=(JSON.parse(json) as {events?:{tStartMs?:number;dDurationMs?:number;segs?:{utf8?:string;tOffsetMs?:number}[]}[]}).events??[],words:{t:number;w:string}[]=[];
 for(const event of events)for(const seg of event.segs??[]){
  // Automatic subtitles come word by word; the ones an author wrote come line by line, and the time of the line is
  // spread evenly over its words.
  const parts=(seg.utf8??'').trim().split(/\s+/).filter(Boolean),from=(event.tStartMs??0)+(seg.tOffsetMs??0),step=parts.length>1?(event.dDurationMs??0)/parts.length:0;
  parts.forEach((w,i)=>{const t=Math.round((from+i*step)/10)/100;if(t>=(range.start??0)&&t<=(range.end??Infinity))words.push({t,w});});
 }
 const lines:{t:number;text:string}[]=[];
 for(const word of words){const last=lines.at(-1);if(last&&word.t-last.t<10)last.text+=' '+word.w;else lines.push({t:word.t,text:word.w});}
 return{words,lines};
}
export function publicVideoUrl(raw:string):{url:string;platform:string}|null {
 try {const u=new URL(raw.trim());if(!['http:','https:'].includes(u.protocol)||u.username||u.password||u.port)return null;
  const h=u.hostname.toLowerCase(),p=u.pathname;
  let platform:string|undefined;
  if(['instagram.com','www.instagram.com'].includes(h)&&/^\/(?:p|reel|reels|tv)\/[\w-]+\/?$/.test(p))platform='instagram';
  if(['tiktok.com','www.tiktok.com','m.tiktok.com'].includes(h)&&/^\/@[^/]+\/video\/\d+\/?$/.test(p)||['vm.tiktok.com','vt.tiktok.com'].includes(h)&&/^\/[\w-]+\/?$/.test(p))platform='tiktok';
  if(['x.com','www.x.com','twitter.com','www.twitter.com','mobile.twitter.com'].includes(h)&&/^\/(?:[^/]+\/status|i\/status)\/\d+(?:\/video\/\d+)?\/?$/.test(p))platform='x';
  if(h==='youtu.be'&&/^\/[\w-]{11}\/?$/.test(p)||['youtube.com','www.youtube.com','m.youtube.com'].includes(h)&&(p==='/watch'&&/^[\w-]{11}$/.test(u.searchParams.get('v')??'')||/^\/(?:shorts|live|embed)\/[\w-]{11}\/?$/.test(p)))platform='youtube';
  if(!platform)return null;
  u.protocol='https:';const videoId=u.searchParams.get('v');u.search='';u.hash='';if(platform==='youtube'&&p==='/watch')u.searchParams.set('v',videoId!);
  return{url:u.toString(),platform};
 }catch{return null}
}
/** Cut times that are real shot changes: inside the range, in order and at least `gap` seconds apart. */
export function shotCuts(times:number[],duration:number,gap=.4):number[]{
 const cuts:number[]=[];
 for(const time of [...times].filter(t=>Number.isFinite(t)&&t>=gap&&t<=duration-gap).sort((a,b)=>a-b))if(!cuts.length||time-cuts.at(-1)!>=gap)cuts.push(time);
 return cuts;
}
/**
 * Where to capture so every shot is seen while the frames last: one in the middle of each shot,
 * the spare ones in the longest shots; with more shots than frames, evenly spaced shots.
 */
export function shotFrameTimes(cuts:number[],duration:number,count:number):{time:number;shot:number}[]{
 const bounds=[0,...cuts,duration],shots=bounds.slice(0,-1).map((start,i)=>({start,length:bounds[i+1]!-start}));
 const at=(shot:number,fraction:number)=>({time:Math.max(0,Math.min(duration-.08,shots[shot]!.start+shots[shot]!.length*fraction)),shot});
 if(shots.length>=count)return Array.from({length:count},(_,k)=>at(count===1?0:Math.round(k*(shots.length-1)/(count-1)),.5));
 const per=shots.map(()=>1);
 for(let spare=count-shots.length;spare>0;spare--){let best=0;for(let i=1;i<shots.length;i++)if(shots[i]!.length/per[i]!>shots[best]!.length/per[best]!)best=i;per[best]!++;}
 return shots.flatMap((_,i)=>Array.from({length:per[i]!},(_,k)=>at(i,(k+.5)/per[i]!)));
}
const round=(seconds:number)=>Math.round(seconds*1000)/1000;
export class ReferenceVideos {
 private children=new Set<ReturnType<typeof spawn>>();
 private busy=false;
 private cancelled=false;
 private readonly cwd:string;
 private readonly tools:Tools;
 private storageJobId:string|undefined;
 private storageRuntime(){return process.env.SYKA_RUNTIME_ROOT;}
 constructor(cwd:string,tools:Tools){this.cwd=cwd;this.tools=tools;}
 async close(){this.cancelled=true;await Promise.allSettled([...this.children].map(child=>killTree(child)));}
 private async run(binary:string|undefined,args:string[],timeout=120000,json=false,env=this.tools.env):Promise<string>{
  if(!binary)throw Error('Falta una herramienta local: necesitás yt-dlp, FFmpeg y FFprobe configurados.');
  if(this.cancelled)throw Error('Análisis de referencia cancelado.');
  return new Promise((resolve,reject)=>{const child=spawn(binary,args,{windowsHide:true,env,stdio:['ignore','pipe','pipe']});this.children.add(child);const out=new VideoToolOutput(json);let err='',expired=false;
   if(this.storageJobId)void addStorageJobOwner(this.storageRuntime(),this.storageJobId,child.pid).catch(()=>{});
   const timer=setTimeout(()=>{expired=true;void killTree(child)},timeout);timer.unref();
   child.stdout!.setEncoding('utf8');child.stderr!.setEncoding('utf8');
   child.stdout!.on('data',d=>out.append(String(d)));child.stderr!.on('data',d=>err=(err+String(d)).slice(-8000));
   child.on('error',e=>{clearTimeout(timer);this.children.delete(child);reject(e)});
   child.on('close',code=>{clearTimeout(timer);this.children.delete(child);if(code!==0||this.cancelled||expired){reject(Error(this.cancelled?'Análisis de referencia cancelado.':expired?'La referencia tardó demasiado. Probá con un tramo más corto.':this.friendlyError(err||'La herramienta local falló.')));return;}try{resolve(out.read())}catch(error){reject(error)}});
  });
 }
 private friendlyError(raw:string){return videoDownloadError(raw);}
 /**
  * Shot boundaries of the range. The fallback (sceneCuts) is ffmpeg's scene score, hard cuts only, none when it cannot tell.
  * 0.2 was measured against rea-video on a 3-minute talking-head video with screen recordings: 24 of its 27 cuts
  * and no false one (0.32 found 18; 0.1 added five false ones). It still misses dissolves and jump cuts.
  */
 private async cuts(source:string,offset:number,duration:number,picture?:Picture):Promise<{time:number;kind:string}[]>{
  // Syka's own detector first: it also finds jump cuts, fades and dissolves and says which is which.
  if(picture){
   try{
    const track=await this.frameTrack(source,offset,duration,picture);
    if(track.length>2)return detectShots(track).slice(1).map(shot=>({time:shot.start,kind:shot.transition}));
   }catch(error){if(this.cancelled)throw error}
  }
  return(await this.sceneCuts(source,offset,duration)).map(time=>({time,kind:'cut'}));
 }
 private async frameTrack(source:string,offset:number,duration:number,picture:Picture):Promise<FrameTrack>{
  if(!this.tools.ffmpeg)throw Error('Falta FFmpeg.');
  if(this.cancelled)throw Error('Análisis de referencia cancelado.');
  const track=await readFrameTrack({ffmpeg:this.tools.ffmpeg,source,offset,duration,picture,env:this.tools.env,child:(process,running)=>{if(running)this.children.add(process);else this.children.delete(process)}});
  if(this.cancelled)throw Error('Análisis de referencia cancelado.');
  return track;
 }
 private async sceneCuts(source:string,offset:number,duration:number):Promise<number[]>{
  try{
   const out=await this.run(this.tools.ffmpeg,['-nostdin','-hide_banner','-loglevel','error','-ss',String(offset),'-t',String(duration),'-i',source,'-an','-vf',"scale=320:-2,select='gt(scene,0.2)',metadata=print:file=-",'-f','null','-'],180000+duration*500);
   return shotCuts([...out.matchAll(/pts_time:([\d.]+)/g)].map(match=>Number(match[1])),duration);
  }catch(error){if(this.cancelled)throw error;return []}
 }
 private async roots(){const root=await realpath(this.cwd),folder=join(root,'03 Assets reutilizables','Referencias');await mkdir(folder,{recursive:true});const actual=await realpath(folder);if(!within(root,actual))throw Error('La carpeta de referencias sale del proyecto.');await this.recoverDownloads(actual);return{root,folder:actual};}
 private async recoverDownloads(root:string){
  // Desktop retention belongs to StorageService, which honors the configured
  // deadline and checks every owner PID. The CLI fallback must not evict its
  // downloads early merely because another reference is being opened.
  if(this.storageRuntime())return;
  for(const entry of await readdir(root,{withFileTypes:true})){
   if(!entry.isDirectory()||entry.isSymbolicLink()||!/^ref-[a-f0-9-]{36}$/.test(entry.name))continue;
   const folder=join(root,entry.name),owner=await readFile(join(folder,'owner.json'),'utf8').then(JSON.parse).catch(()=>null);
   if(!owner||!Number.isSafeInteger(owner.pid))continue;
   let alive=true;try{process.kill(owner.pid,0)}catch{alive=false}
   if(alive)continue;
   const complete=await readFile(join(folder,'reference.json'),'utf8').then(JSON.parse).catch(()=>null);
   const target=complete?.version===1&&complete.id===entry.name?join(folder,'download'):folder;
   // A crashed session's disposable directory only; no age-based eviction of
   // completed evidence or media retained for a week-long edit.
   const info=await lstat(target).catch(()=>null);if(info&&!info.isSymbolicLink()&&within(root,await realpath(target)))await rm(target,{recursive:true});
  }
 }
 private async folder(id:string){if(!/^ref-[a-f0-9-]{36}$/.test(id))throw Error('ID de referencia inválido.');const {folder}=await this.roots(),path=join(folder,id);if((await lstat(path)).isSymbolicLink()||!within(folder,await realpath(path)))throw Error('Referencia fuera del proyecto.');return path;}
 private base(){return ['--encoding','utf-8','--ignore-config','--no-plugin-dirs','--no-remote-components','--no-playlist','--no-cache-dir','--no-warnings','--socket-timeout','15','--retries','3','--fragment-retries','3',...(this.tools.node?['--js-runtimes',`node:${this.tools.node}`]:[])];}
 /** The pictures that differ from the one kept before them: each is read as a 16x16 grey thumbnail and compared. */
 private async distinct(paths:string[]):Promise<string[]>{
  const thumbs:Buffer[]=[];
  for(const path of paths)thumbs.push(await this.pixels(path));
  const kept=[paths[0]!];let last=thumbs[0]!;
  for(let i=1;i<paths.length;i++){
   const now=thumbs[i]!;let sum=0;for(let k=0;k<256;k++)sum+=Math.abs(now[k]!-last[k]!);
   // The first and the last are always kept; in between, a mean change under 1.5 % of the range is the same picture.
   if(sum/256/255>=DISTINCT_FROM||i===paths.length-1){kept.push(paths[i]!);last=now;}
  }
  return kept;
 }
 private pixels(path:string):Promise<Buffer>{
  return new Promise((done,fail)=>{
   const child=spawn(this.tools.ffmpeg!,['-nostdin','-v','error','-i',path,'-vf','scale=16:16:flags=area,format=gray','-frames:v','1','-f','rawvideo','-'],{windowsHide:true,stdio:['ignore','pipe','ignore'],env:this.tools.env});
   const chunks:Buffer[]=[];child.stdout.on('data',chunk=>chunks.push(chunk as Buffer));child.once('error',fail);
   child.once('close',()=>{const data=Buffer.concat(chunks);if(data.length>=256)done(data.subarray(0,256));else fail(Error('thumbnail'));});
  });
 }
 /**
  * What is said in a YouTube video, from the subtitles YouTube publishes, without downloading the video: the ones
  * it writes by itself in the language spoken (word by word, each with its time) or, failing that, any in Spanish
  * or English. They are saved in the project as text with times and as words; null when the video has none.
  */
 async subtitles(url:string,range:{start?:number;end?:number}={}):Promise<{archivo:string;palabrasArchivo:string;idioma:string;palabras:number;desde:number;hasta:number;muestra:string}|null>{
  const remote=publicVideoUrl(url);if(remote?.platform!=='youtube'||!this.tools.ytDlp)return null;
  const {folder}=await this.roots(),temp=join(folder,'subs-'+randomUUID());await mkdir(temp);
  try{
   // The language spoken, from YouTube's own data: a video can carry automatic subtitles marked as original in other
   // languages too (measured: an Arabic one came first for a video in Spanish).
   const spoken=(await this.run(this.tools.ytDlp,[...this.base(),'--skip-download','--print','%(language)s','--',remote.url],90000).catch(()=>'')).trim().split(/\s+/).pop()??'';
   const language=/^[a-z]{2,3}(-[A-Za-z0-9]+)?$/.test(spoken)?spoken:'';
   // One language per request: asking for several at once is answered with 429.
   // The automatic ones of the language spoken first (word by word), then the ones the author wrote. A plain language
   // code is asked without the automatic ones: those would be YouTube's machine translation of another language
   // (measured: a video in English came back in translated Spanish). With the language unknown, every automatic
   // original is asked and Spanish or English is preferred.
   // YouTube names the language with its region (es-US) and the automatic subtitles without it (es-orig).
   const base=language.split('-')[0]!;
   const tries:[string,boolean][]=language?[[base+'-orig',true],[base+'.*',false]]:[['.*-orig',true],['es.*',false],['en.*',false]];
   for(const [langs,automatic] of tries){
    await this.run(this.tools.ytDlp,[...this.base(),'--skip-download',automatic?'--write-auto-subs':'--write-subs','--sub-langs',langs,'--sub-format','json3','--output',join(temp,'sub'),'--',remote.url],90000).catch(()=>undefined);
    const found=(await readdir(temp)).filter(name=>name.endsWith('.json3')),file=found.find(name=>/\.es-orig\./.test(name))??found.find(name=>/\.en-orig\./.test(name))??found[0];if(!file)continue;
    const parsed=parseSubtitles(await readFile(join(temp,file),'utf8'),range);if(!parsed.words.length)return null;
    const id=new URL(remote.url).searchParams.get('v')??remote.url.split('/').filter(Boolean).pop()!,stem=join(folder,'subtitulos-'+id.replace(/[^\w-]/g,''));
    await writeFile(stem+'.txt',parsed.lines.map(line=>'['+clockPlain(line.t)+'] '+line.text).join('\n')+'\n');
    await writeFile(stem+'.json',JSON.stringify(parsed.words));
    return{archivo:stem+'.txt',palabrasArchivo:stem+'.json',idioma:file.replace(/^sub\./,'').replace(/\.json3$/,''),palabras:parsed.words.length,desde:parsed.words[0]!.t,hasta:parsed.words.at(-1)!.t,muestra:parsed.lines.slice(0,3).map(line=>line.text).join(' ').slice(0,240)};
   }
   return null;
  }finally{await rm(temp,{recursive:true,force:true}).catch(()=>undefined);}
 }
 async call(raw:unknown):Promise<{output:unknown;images?:ToolImage[]}>{
  if(!raw||typeof raw!=='object')throw Error('Faltan los argumentos.');
  const a=raw as {action?:string;source?:string;focus?:string;id?:string;start?:number;end?:number;frames?:number;times?:number[];includeAudio?:boolean;keepSource?:boolean;initialInspection?:boolean;sampling?:string;quality?:string};
  if(a.action==='analyze'){
   if(this.busy)throw Error('Ya se está analizando una referencia. Esperá a que termine.');this.busy=true;this.cancelled=false;
   try{return await this.analyze(a)}finally{this.busy=false}
  }
  if(!a.id)throw Error('Falta el ID de referencia.');const folder=await this.folder(a.id);
  const m=JSON.parse(await readFile(join(folder,'reference.json'),'utf8')) as ReferenceManifest;
  if(m.id!==a.id||m.version!==1)throw Error('Referencia inválida.');
  if(a.action==='read'){const images=await this.images(m,folder);return{output:this.picturesLeftOut?{...m,picturesNotSent:this.picturesLeftOut,picturesNote:PICTURES_NOTE}:m,images};}
  if(a.action==='breakdown')return this.breakdown(m,folder);
  if(a.action==='release'){
   if(m.sourcePath){const target=await realpath(m.sourcePath);if(!within(folder,target)||await lstat(target).then(s=>s.isSymbolicLink()))throw Error('El archivo no pertenece a esta referencia.');await rm(target);delete m.sourcePath;m.temporarySourceRemoved=true;await writeFile(join(folder,'reference.json'),JSON.stringify(m,null,2));}
   return{output:{id:m.id,released:true,framesPreserved:true,audioPreserved:!!m.audioPath}};
  }
  // Intentionally no broad cache deletion: never delete user media/project imports.
  if(a.action==='dispose'){const runtime=this.storageRuntime();if(!runtime)throw Error('No está disponible la papelera de Syka. La referencia se conserva.');const trashId=await moveToStorageTrash(runtime,await realpath(this.cwd),folder,'reference','Referencia descartada');return{output:{id:a.id,removed:true,trashId,recoverable:true,note:'Podés recuperarla desde Configuración → Almacenamiento durante el plazo de la papelera.'}};}
  throw Error('Acción de referencia desconocida.');
 }
 /** rea-video's deterministic breakdown of the kept source: no vision model, no stem separation, no paid service. */
 private async breakdown(m:ReferenceManifest,folder:string):Promise<{output:unknown;images?:ToolImage[]}>{
  const binary=this.tools.reaVideo??findReaVideo({...process.env,...this.tools.env});
  if(!binary)throw Error('rea-video no está instalado en esta máquina. Seguí con la lista de planos de syka_reference_video; no lo instales por tu cuenta.');
  if(!m.sourcePath)throw Error('Esta referencia no conserva el video. Analizala de nuevo con keepSource: true.');
  const source=await realpath(m.sourcePath);if(!within(folder,source))throw Error('El archivo no pertenece a esta referencia.');
  if(this.busy)throw Error('Ya se está analizando una referencia. Esperá a que termine.');this.busy=true;this.cancelled=false;
  const out=join(folder,'rea');
  try{
   // rea-video calls ffmpeg by name and prints Chinese help text: it needs both on Windows.
   const env={...this.tools.env,PYTHONUTF8:'1',PYTHONIOENCODING:'utf-8',...(this.tools.ffmpeg&&isAbsolute(this.tools.ffmpeg)?{PATH:[dirname(this.tools.ffmpeg),this.tools.env?.PATH??this.tools.env?.Path??process.env.PATH??''].join(delimiter)}:{})};
   await this.run(binary,['decompose',source,'-o',out,'--no-vlm','--no-stems','--lang','en'],30*60_000,false,env);
   const data=JSON.parse(await readFile(join(out,'breakdown.json'),'utf8')) as {shots?:{index?:number;start?:number;end?:number;transition_in?:string}[];audio?:{voice?:{segments?:number[][]}}};
   const shots=(data.shots??[]).filter(shot=>Number.isFinite(shot.start)&&Number.isFinite(shot.end)).map((shot,i)=>({index:i,start:round(m.sourceStart+shot.start!),end:round(m.sourceStart+shot.end!),transition:i===0?'start':String(shot.transition_in??'cut')}));
   if(!shots.length)throw Error('rea-video no devolvió planos para este video.');
   const transitions:Record<string,number>={};for(const shot of shots.slice(1))transitions[shot.transition]=(transitions[shot.transition]??0)+1;
   const storyboard=join(out,'storyboard.jpg'),images:ToolImage[]=[];
   const size=await stat(storyboard).then(info=>info.size,()=>0);if(size>0&&size<=1024*1024)images.push({mediaType:'image/jpeg',data:(await readFile(storyboard)).toString('base64')});
   return{output:{id:m.id,engine:'rea-video',shots,transitions,voiceSegments:(data.audio?.voice?.segments??[]).slice(0,200).map(([start,end])=>[round(m.sourceStart+start!),round(m.sourceStart+end!)]),folder:out,storyboardPath:size?storyboard:undefined,reportPath:join(out,'report.md'),shotImages:join(out,'shots'),note:'Deterministic pass: cuts and transition kinds are measured. Its labels of how each shot was produced (live action, AI, render) are unreliable without a vision model: classify the shots yourself from the images. Every shot has first, middle and last frames in shotImages.'},images};
  }catch(error){await rm(out,{recursive:true}).catch(()=>{});throw error}
  finally{this.busy=false}
 }
 private async images(m:ReferenceManifest,folder:string){const images:ToolImage[]=[];
  // Sheets when there are any: twelve cells in one picture instead of twelve pictures.
  const files:{path:string;size:number}[]=[];
  for(const frame of m.sheets?.length?m.sheets:m.frames){const path=await realpath(frame.path);if(!within(folder,path))throw Error('Captura fuera de la referencia.');const size=(await stat(path)).size;if(size>(m.sheets?.length?2048:512)*1024)continue;files.push({path,size});}
  const total=files.reduce((sum,file)=>sum+file.size,0),keep=total>PICTURE_BUDGET?Math.max(1,Math.floor(files.length*PICTURE_BUDGET/total)):files.length;
  for(let i=0;i<keep;i++)images.push({mediaType:'image/jpeg',data:(await readFile(files[Math.floor(i*files.length/keep)]!.path)).toString('base64')});
  this.picturesLeftOut=files.length-keep;return images;}
 /** Pictures of the last answer that did not travel with it: they are in the evidence folder. */
 private picturesLeftOut=0;
 private async analyze(a:{source?:string;focus?:string;start?:number;end?:number;frames?:number;times?:number[];includeAudio?:boolean;keepSource?:boolean;initialInspection?:boolean;sampling?:string;quality?:string}):Promise<{output:unknown;images?:ToolImage[]}>{
  // A link alone is a complete request: look at the whole video. Refusing it cost two calls in every measured run.
  if(a.source&&!a.focus?.trim())a={...a,focus:'Vista general del video'};
  if(!a.source||!a.focus?.trim()||a.focus.length>1200)throw Error('Indicá el video (source) y, si querés, qué mirar (focus, hasta 1200 caracteres).');
  // A path inside the project works as written: only a link or an absolute path used to, which cost a failed call.
  // Pictures at chosen times: of a link, only the stretch that holds them is downloaded.
  if(a.times!==undefined){
   if(!Array.isArray(a.times)||!a.times.length||a.times.length>24||!a.times.every(t=>typeof t==='number'&&Number.isFinite(t)&&t>=0))throw Error('times: de 1 a 24 segundos del video.');
   const sorted=[...a.times].sort((x,y)=>x-y);a={...a,times:sorted,...(a.start===undefined&&a.end===undefined?{start:Math.max(0,sorted[0]!-2),end:sorted.at(-1)!+2}:{})};
  }
  const given=a.source as string,sourceInput=publicVideoUrl(given)||isAbsolute(given)?given:join(this.cwd,given);
  if(a.initialInspection!==undefined&&typeof a.initialInspection!=='boolean')throw Error('initialInspection debe ser booleano.');
  if(a.initialInspection)a={...a,frames:4,includeAudio:false,keepSource:false};
  if(a.frames!==undefined&&(!Number.isInteger(a.frames)||a.frames<2||a.frames>MAX_FRAMES))throw Error(`Usá de 2 a ${MAX_FRAMES} capturas.`);
  const remote=publicVideoUrl(sourceInput);if(!remote&&!isAbsolute(sourceInput))throw Error('Usá un video local o un enlace público individual de Instagram, TikTok, X o YouTube.');
  const {folder}=await this.roots(),id='ref-'+randomUUID(),evidence=join(folder,id);await mkdir(evidence);
  const temp=join(evidence,'download');await mkdir(temp);await writeFile(join(evidence,'owner.json'),JSON.stringify({pid:process.pid,createdAt:new Date().toISOString()}),{flag:'wx'});let downloaded=false,source='',sourceStart=a.start??0,chapters:NonNullable<ReferenceManifest['chapters']>=[];
  try {
   this.storageJobId=id.slice(4);await createStorageJob(this.storageRuntime(),{id:this.storageJobId,kind:'reference-download',base:await realpath(this.cwd),path:temp});
   if(remote){
    const info=parseVideoToolJson(await this.run(this.tools.ytDlp,[...this.base(),...YTDLP_METADATA_ARGS,'--',remote.url],90000,true),'metadata');
    if(['playlist','multi_video'].includes(info._type))throw Error('Este enlace tiene varios elementos. Pasá un enlace individual o el archivo que querés analizar.');
    if(info.is_live||['is_live','is_upcoming','post_live'].includes(info.live_status))throw Error('Elegí un video terminado o un archivo local; no descargamos directos en curso.');
    const duration=Number(info.duration);
    if(a.initialInspection)a.end=Math.min(a.end??sourceStart+20,sourceStart+20,Number.isFinite(duration)&&duration>0?duration:Infinity);
    if((!Number.isFinite(duration)||duration<=0)&&a.end===undefined)throw Error('No se pudo leer la duración del video: indicá el tramo con start y end.');
    chapters=(Array.isArray(info.chapters)?info.chapters:[]).filter((c:any)=>c&&Number.isFinite(Number(c.start_time))&&Number.isFinite(Number(c.end_time))).slice(0,80).map((c:any)=>({start:Number(c.start_time),end:Number(c.end_time),title:String(c.title??'').slice(0,120)}));
    const end=a.end??duration;this.range(sourceStart,end,duration);
    const height=referenceHeight(end-sourceStart,a.keepSource===true&&a.quality!=='look');
    const section=a.start!==undefined||a.end!==undefined,normalFormat=`bestvideo[ext=mp4][height<=${height}]+bestaudio[ext=m4a]/best[ext=mp4][height<=${height}]/best[height<=${height}]`;
    const format=remote.platform==='youtube'&&section?youtubeSectionFormat(normalFormat,height):normalFormat;
    await this.run(this.tools.ytDlp,[...this.base(),...YTDLP_FFMPEG_NETWORK_ARGS,'--max-filesize',MAX_DOWNLOAD,'--format',format,'--merge-output-format','mp4',...(this.tools.ffmpeg?['--ffmpeg-location',this.tools.ffmpeg]:[]),...(section?['--download-sections',`*${sourceStart}-${end}`,'--force-keyframes-at-cuts']:[]),'--output',join(temp,'source.%(ext)s'),'--',remote.url],45*60_000);
    const candidates=(await readdir(temp)).filter(f=>/^source\.(mp4|webm|mkv|mov)$/.test(f));if(candidates.length!==1)throw Error('La descarga no produjo un video individual compatible.');source=join(temp,candidates[0]!);downloaded=true;
   }else{source=await realpath(sourceInput);if(!(await stat(source)).isFile())throw Error('El archivo local no existe.');}
   const probe=parseVideoToolJson(await this.run(this.tools.ffprobe,['-v','error','-show_format','-show_streams','-of','json',source],120000,true),'probe');
   if(!probe.streams?.some((s:any)=>s.codec_type==='video'))throw Error('El archivo no tiene una pista de video.');
   const total=Number(probe.format?.duration);if(!Number.isFinite(total)||total<=0)throw Error('No se pudo leer la duración real.');
   const offset=downloaded?0:sourceStart,end=downloaded?total:(a.initialInspection?Math.min(a.end??total,sourceStart+20,total):(a.end??total));this.range(offset,end,total);
   const duration=end-offset,frames:ReferenceManifest['frames']=[];
   if(a.sampling!==undefined&&a.sampling!=='shots'&&a.sampling!=='uniform'&&a.sampling!=='review')throw Error("sampling debe ser 'shots', 'uniform' o 'review'.");
   // review: the pictures of a render to be checked by eye. One a second, eight to twenty-four, each on its own and
   // large enough to read its text (a contact sheet shrinks a vertical frame to a strip).
   const review=a.sampling==='review'||a.times!==undefined;
   // A first look stays cheap; otherwise the frames go where the shots are.
   const picture=pictureOf(probe.streams.find((stream:any)=>stream.codec_type==='video'));
   const boundaries=a.initialInspection||a.sampling==='uniform'||review||duration<1?[]:await this.cuts(source,offset,duration,picture);
   const cuts=boundaries.map(boundary=>boundary.time);
   // Unless asked otherwise, every shot is seen: one frame each, as many as fit in one answer.
   const count=a.frames??(review?Math.min(Math.max(Math.ceil(duration),REVIEW_MIN),REVIEW_MAX):cuts.length?Math.min(Math.max(cuts.length+1,12),MAX_FRAMES):12),sheeted=count>SHEET_FROM&&!review;
   const plan:{time:number;shot?:number}[]=a.times?a.times.map(t=>({time:Math.min(Math.max(t-sourceStart,0),Math.max(duration-.05,0))})):cuts.length?shotFrameTimes(cuts,duration,count):Array.from({length:count},(_,i)=>({time:duration<.1?0:(duration-.08)*i/(count-1)}));
   const font=sheeted?LABEL_FONTS.find(path=>existsSync(path)):undefined;
   for(const [i,{time,shot}] of plan.entries()){
    const path=join(evidence,`frame-${String(i).padStart(sheeted?3:2,'0')}.jpg`);
    // A cell of a sheet is small and carries its shot number and its time burned in.
    const label=font?`,drawtext=fontfile='${font.replace(':','\\:')}':text='${shot===undefined?'':`#${shot+1}  `}${clock(sourceStart+time)}':x=8:y=8:fontsize=24:fontcolor=white:box=1:boxcolor=black@0.65:boxborderw=6`:'';
    const filter=sheeted?`scale=480:270:force_original_aspect_ratio=decrease,pad=480:270:(ow-iw)/2:(oh-ih)/2${label}`:review?REVIEW_FILTER:'scale=960:-2:force_original_aspect_ratio=decrease';
    // The picture of a download can end a moment before the file does (the sound runs longer): a frame asked past
    // the last picture gives ffmpeg nothing to encode, so it is asked again a little earlier instead of failing the whole reference.
    let taken=time;
    for(const back of [0,.5,2,5]){
     taken=Math.max(0,time-back);
     const done=await this.run(this.tools.ffmpeg,['-nostdin','-hide_banner','-loglevel','error','-y','-ss',String(offset+taken),'-i',source,'-frames:v','1','-vf',filter,'-q:v','3',path],30000).then(()=>true,error=>{if(back===5||taken===0)throw error;return false;});
     if(done&&await stat(path).then(info=>info.size>0,()=>false))break;
     if(back===5||taken===0)throw Error('No se pudo extraer una captura.');
    }
    frames.push({path,time:round(sourceStart+taken),...(shot===undefined?{}:{shot})});
   }
   // Pictures that came out the same as the one before (a person talking to camera, a held title) say nothing new:
   // they are left out of the answer, not when the times were chosen one by one or the pictures go into sheets.
   let repeated=0;
   if(!sheeted&&!a.times&&frames.length>2){
    const kept=await this.distinct(frames.map(frame=>frame.path)).catch(()=>null);
    if(kept&&kept.length<frames.length){repeated=frames.length-kept.length;const keep=new Set(kept);for(let i=frames.length-1;i>=0;i--)if(!keep.has(frames[i]!.path))frames.splice(i,1);}
   }
   const sheets:NonNullable<ReferenceManifest['sheets']>=[];
   for(let first=0;sheeted&&first<frames.length;first+=SHEET_CELLS){
    const path=join(evidence,`sheet-${String(sheets.length).padStart(2,'0')}.jpg`),cells=Math.min(SHEET_CELLS,frames.length-first);
    await this.run(this.tools.ffmpeg,['-nostdin','-hide_banner','-loglevel','error','-n','-framerate','1','-start_number',String(first),'-i',join(evidence,'frame-%03d.jpg'),'-frames:v','1','-vf',`trim=end_frame=${cells},tile=4x3:padding=4:color=0x202020`,'-q:v','4',path],60000);
    sheets.push({path,frames:Array.from({length:cells},(_,k)=>first+k)});
   }
   const bounds=[0,...cuts,duration],shots=cuts.length?bounds.slice(0,-1).map((start,i)=>({start:round(sourceStart+start),end:round(sourceStart+bounds[i+1]!),...(i>0&&boundaries[i-1]!.kind!=='cut'?{transition:boundaries[i-1]!.kind}:{})})):undefined;
   const m:ReferenceManifest&{repeatedPicturesLeftOut?:number}={...(repeated?{repeatedPicturesLeftOut:repeated}:{}),version:1,id,source:remote?.url??source,focus:a.focus!.trim(),createdAt:new Date().toISOString(),duration,sourceStart,frames,...(shots?{shots}:{}),...(chapters.length?{chapters}:{}),...(sheets.length?{sheets}:{}),temporarySourceRemoved:downloaded&&!a.keepSource,sampling:shots?`${shots.length} shots detected frame by frame; a shot that does not start on a plain cut says how it starts in transition (jump: a cut inside the same take; fade; dissolve; flash). Wipes are not detected; frames sit in the middle of the shots named by their shot index, ${new Set(frames.map(f=>f.shot)).size} of ${shots.length} shots have a frame. Not full motion coverage: analyze a range of a few seconds around a cut to read a transition.`:'Uniform samples at requested approximate seek times; not frame-exact or full motion coverage. View every frame; request a narrower interval for fast animation.'};
   if(a.includeAudio&&probe.streams?.some((s:any)=>s.codec_type==='audio')){
    m.audioPath=join(evidence,'audio-preview.mp3');await this.run(this.tools.ffmpeg,['-nostdin','-hide_banner','-loglevel','error','-n','-ss',String(offset),'-i',source,'-t',String(duration),'-map','0:a:0','-vn','-ar','48000','-c:a','libmp3lame','-b:a','192k',m.audioPath]);
   }
   if(a.keepSource){m.sourcePath=join(evidence,'source'+(source.match(/\.(mp4|webm|mkv|mov)$/i)?.[0]??'.mp4'));await copyFile(source,m.sourcePath);m.temporarySourceRemoved=false;}
   await writeFile(join(evidence,'reference.json'),JSON.stringify(m,null,2),{flag:'wx'});
   const images=await this.images(m,evidence);
   return{output:{...m,manifestPath:join(evidence,'reference.json'),note:'Capturas preparadas; leelas antes de describir el estilo. audioPath es una previsualización, no se agregó a la timeline. El original local sigue intacto.',...(this.picturesLeftOut?{picturesNotSent:this.picturesLeftOut,picturesNote:PICTURES_NOTE}:{})},images};
  }catch(error){await rm(evidence,{recursive:true}).catch(()=>{});throw error}
  finally{await rm(temp,{recursive:true}).catch(()=>{});if(this.storageJobId){await settleStorageOwners(this.storageRuntime(),this.storageJobId);await finishStorageJob(this.storageRuntime(),this.storageJobId);this.storageJobId=undefined;}}
 }
 private range(start:number,end:number,total:number){if(!Number.isFinite(start)||!Number.isFinite(end)||start<0||end<=start||Number.isFinite(total)&&end>total+.1)throw Error('Elegí un tramo válido dentro del video.');}
}
