import {describe,it,expect,vi,afterEach} from 'vitest';
import {mkdtemp,writeFile,readFile,readdir,access,mkdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {EventEmitter} from 'node:events';
import {PassThrough} from 'node:stream';
const calls=vi.hoisted(()=>({args:[] as string[][],mode:'normal',fullMetadataBytes:0,scenes:'',chapters:undefined as unknown}));
vi.mock('node:child_process',()=>({spawn:vi.fn((binary:string,args:string[])=>{
 const child=Object.assign(new EventEmitter(),{stdout:new PassThrough(),stderr:new PassThrough(),pid:undefined,exitCode:null,kill:vi.fn()});
 calls.args.push(args);
 queueMicrotask(async()=>{try{
  if(binary==='download'&&(args.includes('--dump-single-json')||args.includes('--print'))){
   const info:Record<string,unknown>={id:'test',title:'Una charla con ñandúes',duration:['long','huge'].includes(calls.mode)?43200:2,...(calls.chapters?{chapters:calls.chapters}:{})};
   if(calls.mode==='huge')info.formats=[{fragments:'x'.repeat(9*1024*1024)}];
   calls.fullMetadataBytes=Buffer.byteLength(JSON.stringify(info));
   if(calls.mode==='invalid-json')child.stdout.write('{"id":');
   else if(calls.mode==='overflow-json')child.stdout.write('{"title":"'+'x'.repeat(9*1024*1024)+'"}');
   else {const keys=args.includes('--print')?args[args.indexOf('--print')+1]!.match(/\{([^}]+)\}/)![1]!.split(','):Object.keys(info);const json=JSON.stringify(Object.fromEntries(keys.filter(k=>k in info).map(k=>[k,info[k]]))),bytes=Buffer.from(json),at=bytes.indexOf(Buffer.from('ñ'))+1;child.stdout.write(bytes.subarray(0,at));child.stdout.write(bytes.subarray(at));}
  }
  else if(binary==='download'){const path=args[args.indexOf('--output')+1]!.replace('%(ext)s','mp4');await writeFile(path,'downloaded');}
  else if(binary==='probe')child.stdout.write(JSON.stringify({format:{duration:2},streams:[{codec_type:'video'},{codec_type:'audio'}]}));
  else if(binary==='ffmpeg'&&args.includes('rawvideo')){child.emit('close',1);return;}
  else if(binary==='ffmpeg'&&args.at(-1)==='-'){if(calls.mode==='no-scenes'){child.stderr.write('filter failed');child.emit('close',1);return;}child.stdout.write(calls.scenes)}
  else if(binary==='ffmpeg'){if(calls.mode==='fail'){child.stderr.write('sample failed');child.emit('close',1);return;}await writeFile(args.at(-1)!,Buffer.from('fixture'))}
  child.emit('close',0);
 }catch(e){child.emit('error',e)}});return child;
})}));
import {publicVideoUrl,ReferenceVideos,referenceHeight,shotCuts,shotFrameTimes,findReaVideo,type ReferenceManifest} from '../src/host/reference-video';
afterEach(()=>{calls.args=[];calls.mode='normal';calls.fullMetadataBytes=0;calls.scenes='';calls.chapters=undefined;vi.unstubAllEnvs()});
describe('video reference lifecycle',()=>{
 it('accepts individual network links, drops tracking, and rejects lookalike/private/profile URLs',()=>{
  expect(publicVideoUrl('https://www.instagram.com/p/DeK6sw9CbIT/?mdxt=token')?.url).toBe('https://www.instagram.com/p/DeK6sw9CbIT/');
  for(const url of ['https://www.tiktok.com/@person/video/1234','https://vm.tiktok.com/Abcd/','https://x.com/user/status/1234','https://youtu.be/BaW_jenozKc','https://www.youtube.com/shorts/BaW_jenozKc'])expect(publicVideoUrl(url)).not.toBeNull();
  for(const url of ['http://localhost/v.mp4','file:///tmp/video','https://instagram.com.evil.test/p/a/','https://user:password@instagram.com/p/a/','https://instagram.com:4433/p/a/','https://www.instagram.com/person/','https://youtube.com/playlist?list=123'])expect(publicVideoUrl(url)).toBeNull();
 });
 it('persists re-openable frames and audio, deletes the downloaded source, and preserves local originals',async()=>{
  const root=await mkdtemp(join(tmpdir(),'syka-reference-')),service=new ReferenceVideos(root,{ytDlp:'download',ffmpeg:'ffmpeg',ffprobe:'probe'});
  const result=await service.call({action:'analyze',source:'https://x.com/user/status/1234',focus:'Cómo aparecen los subtítulos',frames:3,includeAudio:true});
  const m=result.output as ReferenceManifest;
  expect(result.images).toHaveLength(3);expect(m.frames.map(f=>f.time)).toEqual([0,.96,1.92]);
  expect(m.temporarySourceRemoved).toBe(true);await expect(access(join(root,'03 Assets reutilizables/Referencias',m.id,'download'))).rejects.toThrow();
  const reopened=await service.call({action:'read',id:m.id});expect(reopened.images).toHaveLength(3);await access(m.audioPath!);
  const local=join(root,'original.mp4');await writeFile(local,'original');
  await service.call({action:'analyze',source:local,focus:'Los textos',frames:2});expect(await readFile(local,'utf8')).toBe('original');
  const download=calls.args.find(args=>args.includes('--output'))!;expect(download).toContain('--ignore-config');expect(download).toContain('--no-cache-dir');expect(download).not.toContain('--cookies-from-browser');
 });
 it('cleans failed partial downloads and analyzes a long video whole, smaller, with its chapters',async()=>{
  const root=await mkdtemp(join(tmpdir(),'syka-reference-fail-')),service=new ReferenceVideos(root,{ytDlp:'download',ffmpeg:'ffmpeg',ffprobe:'probe'});
  calls.mode='fail';await expect(service.call({action:'analyze',source:'https://x.com/user/status/1234',focus:'Texto'})).rejects.toThrow('sample failed');
  expect(await readdir(join(root,'03 Assets reutilizables/Referencias'))).toEqual([]);
  // Twelve hours: no range is asked for; the picture gets smaller and the chapters travel with the evidence.
  calls.mode='long';calls.chapters=[{start_time:0,end_time:21,title:'Introducción'},{start_time:21,end_time:190,title:'Primer tema'},{title:'sin tiempos'}];calls.args=[];
  const m=(await service.call({action:'analyze',source:'https://youtu.be/BaW_jenozKc',focus:'Ritmo',frames:2})).output as ReferenceManifest;
  expect(m.chapters).toEqual([{start:0,end:21,title:'Introducción'},{start:21,end:190,title:'Primer tema'}]);expect(m.frames).toHaveLength(2);
  const download=calls.args.find(args=>args.includes('--output'))!;
  expect(download[download.indexOf('--format')+1]).toContain('height<=480');expect(download[download.indexOf('--max-filesize')+1]).toBe('4G');expect(download).not.toContain('--download-sections');
  // Looked at: small and fast. Kept for editing: sharp.
  expect([120,121,600,601].map(seconds=>referenceHeight(seconds))).toEqual([1080,720,720,480]);expect([601,3601].map(seconds=>referenceHeight(seconds,true))).toEqual([1080,720]);
 });
 it('bounds an initial inspection of a long video and never keeps its source or prepares audio',async()=>{
  const root=await mkdtemp(join(tmpdir(),'syka-reference-peek-')),service=new ReferenceVideos(root,{ytDlp:'download',ffmpeg:'ffmpeg',ffprobe:'probe'});
  calls.mode='long';
  const result=await service.call({action:'analyze',source:'https://youtu.be/BaW_jenozKc',focus:'Inspección visual inicial para sugerir dirección',initialInspection:true,start:30,end:900,frames:24,includeAudio:true,keepSource:true});
  const m=result.output as ReferenceManifest;
  expect(result.images).toHaveLength(4);expect(m.sourceStart).toBe(30);expect(m.audioPath).toBeUndefined();expect(m.sourcePath).toBeUndefined();expect(m.temporarySourceRemoved).toBe(true);
  const download=calls.args.find(args=>args.includes('--output'))!;
  expect(download[download.indexOf('--download-sections')+1]).toBe('*30-50');
  await expect(access(join(root,'03 Assets reutilizables/Referencias',m.id,'download'))).rejects.toThrow();
 });
 it('inspects long archives with more than 8 MiB of raw metadata using compact JSON and only downloads the requested excerpt',async()=>{
  const root=await mkdtemp(join(tmpdir(),'syka-reference-large-json-')),service=new ReferenceVideos(root,{ytDlp:'download',ffmpeg:'ffmpeg',ffprobe:'probe',node:'node'});
  calls.mode='huge';
  const result=await service.call({action:'analyze',source:'https://youtu.be/BaW_jenozKc',focus:'Primera mirada',initialInspection:true,start:7200});
  expect(calls.fullMetadataBytes).toBeGreaterThan(8*1024*1024);expect(result.images).toHaveLength(4);
  const inspect=calls.args.find(a=>a.includes('--print'))!;expect(inspect).toContain('node:node');expect(inspect).not.toContain('--dump-single-json');
  const download=calls.args.find(a=>a.includes('--output'))!;expect(download[download.indexOf('--download-sections')+1]).toBe('*7200-7220');
  expect(download[download.indexOf('--format')+1]!.split('/')[0]).toContain('protocol^=m3u8');expect(download).toContain('ffmpeg_i:-rw_timeout 20000000');
 });
 it('explains invalid or oversized metadata without continuing to download or suggesting an account problem',async()=>{
  for(const mode of ['invalid-json','overflow-json']){
   const root=await mkdtemp(join(tmpdir(),'syka-reference-bad-json-')),service=new ReferenceVideos(root,{ytDlp:'download',ffmpeg:'ffmpeg',ffprobe:'probe'});
   calls.mode=mode;await expect(service.call({action:'analyze',source:'https://youtu.be/BaW_jenozKc',focus:'Primera mirada',initialInspection:true})).rejects.toThrow(/metadatos|JSON/);
   expect(await readdir(join(root,'03 Assets reutilizables/Referencias'))).toEqual([]);
  }
  expect(calls.args.filter(a=>a.includes('--output'))).toHaveLength(0);
 });
 it('clamps the initial excerpt to actual duration and leaves a local original intact',async()=>{
  const root=await mkdtemp(join(tmpdir(),'syka-reference-short-')),service=new ReferenceVideos(root,{ytDlp:'download',ffmpeg:'ffmpeg',ffprobe:'probe'});
  await service.call({action:'analyze',source:'https://x.com/user/status/1234',focus:'Primera mirada',initialInspection:true});
  const download=calls.args.find(args=>args.includes('--output'))!;expect(download[download.indexOf('--download-sections')+1]).toBe('*0-2');
  const local=join(root,'original.mp4');await writeFile(local,'original');
  const result=await service.call({action:'analyze',source:local,focus:'Primera mirada',initialInspection:true,keepSource:true,includeAudio:true});
  expect(result.images).toHaveLength(4);expect(await readFile(local,'utf8')).toBe('original');expect((result.output as ReferenceManifest).audioPath).toBeUndefined();
 });
 it('retains a requested source without expiry, then releases only that source',async()=>{
  const root=await mkdtemp(join(tmpdir(),'syka-reference-retain-')),service=new ReferenceVideos(root,{ytDlp:'download',ffmpeg:'ffmpeg',ffprobe:'probe'});
  const r=await service.call({action:'analyze',source:'https://x.com/user/status/1234',focus:'Un fragmento para editar',keepSource:true,frames:2});const m=r.output as ReferenceManifest;
  await access(m.sourcePath!);await service.call({action:'release',id:m.id});await expect(access(m.sourcePath!)).rejects.toThrow();
  expect((await service.call({action:'read',id:m.id})).images).toHaveLength(2);
  await expect(service.call({action:'dispose',id:'../../original'})).rejects.toThrow('ID');
 });
 it('recovers an abandoned download without evicting finished evidence',async()=>{
  const root=await mkdtemp(join(tmpdir(),'syka-reference-crash-')),id='ref-00000000-0000-0000-0000-000000000000',folder=join(root,'03 Assets reutilizables/Referencias',id);
  await mkdir(join(folder,'download'),{recursive:true});await writeFile(join(folder,'owner.json'),JSON.stringify({pid:2147483647}));await writeFile(join(folder,'download/partial'),'partial');
  const service=new ReferenceVideos(root,{ytDlp:'download',ffmpeg:'ffmpeg',ffprobe:'probe'});
  await service.call({action:'analyze',source:'https://x.com/user/status/1234',focus:'Los textos',frames:2});await expect(access(folder)).rejects.toThrow();
 });
 it('leaves abandoned desktop downloads for the configured storage policy',async()=>{
  const root=await mkdtemp(join(tmpdir(),'syka-reference-policy-')),runtime=join(root,'runtime'),id='ref-00000000-0000-0000-0000-000000000000',folder=join(root,'03 Assets reutilizables/Referencias',id);
  await mkdir(runtime);vi.stubEnv('SYKA_RUNTIME_ROOT',runtime);
  await mkdir(join(folder,'download'),{recursive:true});await writeFile(join(folder,'owner.json'),JSON.stringify({pid:2147483647}));await writeFile(join(folder,'download/partial'),'waiting for the retention deadline');
  const service=new ReferenceVideos(root,{ytDlp:'download',ffmpeg:'ffmpeg',ffprobe:'probe'});
  await service.call({action:'analyze',source:'https://x.com/user/status/1234',focus:'Los textos',frames:2});
  expect(await readFile(join(folder,'download/partial'),'utf8')).toBe('waiting for the retention deadline');
 });
 it('keeps real cuts and places the frames inside the shots',()=>{
  // Too close to an edge or to the previous cut is not a shot change.
  expect(shotCuts([9.9,2,.1,2.2,6,NaN],10)).toEqual([2,6]);
  // Three shots, three frames: the middle of each.
  expect(shotFrameTimes([2,6],10,3)).toEqual([{time:1,shot:0},{time:4,shot:1},{time:8,shot:2}]);
  // Spare frames go to the longest shots.
  expect(shotFrameTimes([2],10,4).map(frame=>frame.shot)).toEqual([0,1,1,1]);
  // More shots than frames: evenly spaced shots, first and last included.
  expect(shotFrameTimes([1,2,3,4,5,6,7,8,9],10,4).map(frame=>frame.shot)).toEqual([0,3,6,9]);
 });
 it('lists the detected shots in the manifest, falls back to even samples and retries a dropped download',async()=>{
  const root=await mkdtemp(join(tmpdir(),'syka-reference-shots-')),service=new ReferenceVideos(root,{ytDlp:'download',ffmpeg:'ffmpeg',ffprobe:'probe'});
  calls.scenes='frame:0 pts:1 pts_time:0.8\nlavfi.scene_score=0.61\nframe:1 pts:2 pts_time:1.4\nlavfi.scene_score=0.50\n';
  const m=(await service.call({action:'analyze',source:'https://x.com/user/status/1234',focus:'Ritmo de cortes',frames:3})).output as ReferenceManifest;
  expect(m.shots).toEqual([{start:0,end:.8},{start:.8,end:1.4},{start:1.4,end:2}]);
  expect(m.frames.map(frame=>frame.shot)).toEqual([0,1,2]);expect(m.frames.map(frame=>frame.time)).toEqual([.4,1.1,1.7]);expect(m.sampling).toContain('3 of 3 shots');
  const download=calls.args.find(args=>args.includes('--output'))!;
  expect(download[download.indexOf('--retries')+1]).toBe('3');expect(download[download.indexOf('--fragment-retries')+1]).toBe('3');
  // Asked for even samples, or a detector that fails: the old uniform spread, with no shot list.
  const uniform=(await service.call({action:'analyze',source:'https://x.com/user/status/1234',focus:'Parejo',frames:3,sampling:'uniform'})).output as ReferenceManifest;
  expect(uniform.shots).toBeUndefined();expect(uniform.frames.map(frame=>frame.time)).toEqual([0,.96,1.92]);
  calls.mode='no-scenes';
  const fallback=(await service.call({action:'analyze',source:'https://x.com/user/status/1234',focus:'Sin detector',frames:3})).output as ReferenceManifest;
  expect(fallback.shots).toBeUndefined();expect(fallback.frames).toHaveLength(3);
  await expect(service.call({action:'analyze',source:'https://x.com/user/status/1234',focus:'Mal',sampling:'denso'})).rejects.toThrow('sampling');
 });
 it('finds rea-video only where the person has it and refuses a breakdown without it or without the kept video',async()=>{
  const root=await mkdtemp(join(tmpdir(),'syka-reference-rea-')),exe=process.platform==='win32'?'rea-video.exe':'rea-video';
  expect(findReaVideo({PATH:root})).toBeUndefined();
  const managed=join(root,'tools','rea-video','venv',process.platform==='win32'?'Scripts':'bin');await mkdir(managed,{recursive:true});await writeFile(join(managed,exe),'');
  expect(findReaVideo({SYKA_RUNTIME_ROOT:root,PATH:''})).toBe(join(managed,exe));
  expect(findReaVideo({SYKA_REA_VIDEO:join(managed,exe),PATH:''})).toBe(join(managed,exe));
  expect(findReaVideo({SYKA_REA_VIDEO:'rea-video',PATH:''})).toBeUndefined();
  const project=await mkdtemp(join(tmpdir(),'syka-reference-rea-project-'));
  const without=new ReferenceVideos(project,{ytDlp:'download',ffmpeg:'ffmpeg',ffprobe:'probe',env:{PATH:''}});
  const m=(await without.call({action:'analyze',source:'https://x.com/user/status/1234',focus:'Planos',frames:2})).output as ReferenceManifest;
  vi.stubEnv('SYKA_RUNTIME_ROOT','');vi.stubEnv('SYKA_REA_VIDEO','');vi.stubEnv('PATH','');vi.stubEnv('Path','');
  await expect(without.call({action:'breakdown',id:m.id})).rejects.toThrow('no está instalado');
  const withIt=new ReferenceVideos(project,{ytDlp:'download',ffmpeg:'ffmpeg',ffprobe:'probe',reaVideo:join(managed,exe)});
  await expect(withIt.call({action:'breakdown',id:m.id})).rejects.toThrow('keepSource');
 });
 it('delivers more than 24 frames as contact sheets of twelve cells',async()=>{
  const root=await mkdtemp(join(tmpdir(),'syka-reference-sheets-')),service=new ReferenceVideos(root,{ytDlp:'download',ffmpeg:'ffmpeg',ffprobe:'probe'});
  const result=await service.call({action:'analyze',source:'https://x.com/user/status/1234',focus:'Todo el video',frames:30,sampling:'uniform'});
  const m=result.output as ReferenceManifest;
  expect(m.frames).toHaveLength(30);expect(m.sheets!.map(sheet=>sheet.frames.length)).toEqual([12,12,6]);expect(m.sheets![2]!.frames[0]).toBe(24);
  // Three pictures reach the model instead of thirty, and reopening returns the same sheets.
  expect(result.images).toHaveLength(3);expect((await service.call({action:'read',id:m.id})).images).toHaveLength(3);
  const tile=calls.args.filter(args=>args.some(arg=>arg.includes('tile=4x3')));expect(tile).toHaveLength(3);expect(tile[2]![tile[2]!.indexOf('-start_number')+1]).toBe('24');
  await expect(service.call({action:'analyze',source:'https://x.com/user/status/1234',focus:'Demasiadas',frames:97})).rejects.toThrow('2 a 96');
 });
});

describe('YouTube subtitles',()=>{
 it('become words with their time and lines of about ten seconds, inside the range asked',async()=>{
  const {parseSubtitles}=await import('../src/host/reference-video');
  const json=JSON.stringify({events:[{tStartMs:1640,segs:[{utf8:'me'},{utf8:' tenéis',tOffsetMs:120},{utf8:' una',tOffsetMs:480}]},{tStartMs:3429,segs:[{utf8:'\n'}]},{tStartMs:12000,segs:[{utf8:'semana'},{utf8:' más',tOffsetMs:300}]},{tStartMs:20000}]});
  const all=parseSubtitles(json);
  expect(all.words).toEqual([{t:1.64,w:'me'},{t:1.76,w:'tenéis'},{t:2.12,w:'una'},{t:12,w:'semana'},{t:12.3,w:'más'}]);
  expect(all.lines).toEqual([{t:1.64,text:'me tenéis una'},{t:12,text:'semana más'}]);
  expect(parseSubtitles(json,{start:10,end:12.1}).words).toEqual([{t:12,w:'semana'}]);
 });
});
