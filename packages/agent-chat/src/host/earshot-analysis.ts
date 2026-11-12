/** Optional isolated Earshot semantic ranking; never starts on app launch/search. */
import { existsSync } from 'node:fs';
import { realpath, stat } from 'node:fs/promises';
import { isAbsolute, join } from 'node:path';
import { analysisSource, mediaProcess } from './media-analysis';
import type { ToolSearch } from './local-tools';

/**
 * The Earshot install to use: the one named by SYKA_EARSHOT_PYTHON, or the one under the app's tools folder
 * (tools/earshot: its own Python environment and its model cache), which is where Syka installs it.
 */
export function findEarshot(env: Record<string, string | undefined> = process.env): { python: string; home?: string } | undefined {
  if (env.SYKA_EARSHOT_PYTHON) return { python: env.SYKA_EARSHOT_PYTHON, home: env.EARSHOT_HOME };
  const root = env.SYKA_RUNTIME_ROOT && join(env.SYKA_RUNTIME_ROOT, 'tools', 'earshot');
  const python = root && join(root, 'venv', process.platform === 'win32' ? 'Scripts' : 'bin', process.platform === 'win32' ? 'python.exe' : 'python');
  return python && isAbsolute(python) && existsSync(python) ? { python, home: join(root!, 'cache') } : undefined;
}

export const EARSHOT_ANALYSIS_TOOL = {type:'function',name:'syka_earshot_analyze',
  description:'Check sound effects by ear before choosing: local audio models listen to 1-4 candidate files (each up to 15 s) and rank how well each matches a description in English, with a verdict (strong, weak, no match) and what each one sounds most like. Use it when picking a sound for a moment, and to confirm the one you placed. action:rank with query and sources (project files or library paths). action:critique with one source, an exported video or mix: a scorecard of its sound against professional launch films (loudness, real or synthesized, sound on the picture changes, hit density, stereo, ending) with the fixes to make, most important first; run it on the export before calling a piece with sound ready. action:status says whether it is installed. Offline, on the CPU, 20-120 seconds (a critique, one to five minutes). A ranking is evidence of what the sound is, not of how it sits in the mix: say so, and the person still listens.',
  inputSchema:{type:'object',additionalProperties:false,properties:{action:{type:'string',enum:['status','rank','critique']},useModels:{type:'boolean'},query:{type:'string',minLength:1,maxLength:240},sources:{type:'array',minItems:1,maxItems:4,items:{type:'string'}}},required:['action']}};

export async function optionalEarshotAnalysis(cwd:string,raw:unknown,search?:ToolSearch,signal?:AbortSignal) {
  if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('Argumentos Earshot requeridos.');
  const args=raw as Record<string,unknown>;
  if(Object.keys(args).some(k=>!['action','useModels','query','sources'].includes(k)))throw Error('Campo Earshot desconocido.');
  const found=findEarshot({...process.env,...search?.env}),configured=found?.python;
  if(args.action==='status')return {configured:Boolean(configured),modelsLoaded:false,automaticDownloads:false,requiresExplicitUseModels:false,normalLibraryAndLaunchNeedModels:false,setup:'Earshot 0.4 in its own Python environment with its models already downloaded, under the tools folder of the app (tools/earshot) or named by SYKA_EARSHOT_PYTHON.'};
  if(args.action!=='rank'&&args.action!=='critique')throw Error('Usá action:rank con query y sources, action:critique con un source, o action:status.');
  if(!configured)throw Error('La escucha de Earshot no está instalada en esta máquina. La biblioteca y syka_launch_audio siguen funcionando; elegí por los perfiles medidos y avisá que nadie lo escuchó.');
  if(args.action==='critique'){
    // The whole soundtrack of an export against Earshot's profile of professional films: its report is the evidence.
    if(!Array.isArray(args.sources)||args.sources.length!==1||typeof args.sources[0]!=='string')throw Error('La crítica toma un solo source: el video o la mezcla exportada.');
    const item=await analysisSource(cwd,args.sources[0],search);
    const python=await realpath(configured);if(!(await stat(python)).isFile())throw Error('Python Earshot inválido.');
    const env={...process.env,...search?.env,...(found?.home?{EARSHOT_HOME:found.home}:{}),EARSHOT_OFFLINE:'1',HF_HUB_OFFLINE:'1',TRANSFORMERS_OFFLINE:'1',HF_HUB_DISABLE_TELEMETRY:'1',CUDA_VISIBLE_DEVICES:'',EARSHOT_THREADS:'2',OMP_NUM_THREADS:'2',MKL_NUM_THREADS:'2',PYTHONUTF8:'1'};
    const result=await mediaProcess(python,['-m','earshot','critique',item.path,'--threads','2'],200000,600000,signal,env);
    return {state:'critiqued',report:result.stdout.toString().slice(0,9000),offline:true,requiresListening:true};
  }
  if(typeof args.query!=='string'||!args.query.trim()||args.query.length>240||!Array.isArray(args.sources)||!args.sources.length||args.sources.length>4||!args.sources.every(p=>typeof p==='string')||new Set(args.sources).size!==args.sources.length)throw Error('Elegí una consulta y 1–4 SFX distintos del proyecto.');
  const python=await realpath(configured);if(!(await stat(python)).isFile())throw Error('Python Earshot inválido.');
  const paths=[];
  for(const source of args.sources) {
    const item=await analysisSource(cwd,source,search);
    const probe=JSON.parse((await mediaProcess(item.ffprobe,['-v','error','-show_streams','-show_format','-of','json',item.path],100000,15000,signal)).stdout.toString());
    const stream=probe.streams?.find((s:{codec_type:string})=>s.codec_type==='audio'),duration=Number(stream?.duration??probe.format?.duration);
    if(!stream||!Number.isFinite(duration)||duration<=0||duration>15)throw Error('Cada candidato debe tener audio y durar hasta 15 segundos.');
    paths.push(item.path);
  }
  const env={...process.env,...search?.env,...(found?.home?{EARSHOT_HOME:found.home}:{}),EARSHOT_OFFLINE:'1',HF_HUB_OFFLINE:'1',TRANSFORMERS_OFFLINE:'1',HF_HUB_DISABLE_TELEMETRY:'1',CUDA_VISIBLE_DEVICES:'',EARSHOT_THREADS:'2',OMP_NUM_THREADS:'2',MKL_NUM_THREADS:'2',PYTHONUTF8:'1'};
  const result=await mediaProcess(python,['-m','earshot','rank',args.query,...paths,'--top',String(paths.length),'--threads','2','--json'],64000,240000,signal,env);
  const ranking=JSON.parse(result.stdout.toString());
  return {state:'ranked',ranking,modelsOptional:true,offline:true,subprocessFinished:true,requiresListening:true};
}
