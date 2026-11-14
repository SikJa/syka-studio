import { mkdir, realpath, stat } from 'node:fs/promises';
import { dirname, isAbsolute, join, relative, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { randomInt, randomUUID } from 'node:crypto';
import { Worker } from 'node:worker_threads';

/**
 * Where a composed bed peaks. At -9 dBFS it came out at -21 to -23 LUFS and every mix started 9 dB short, so the
 * agent raised the music by hand (measured 14/11/2026). At -3 it lands near -15 to -17 LUFS: a bed that, with the
 * effects on top, sits near the web's -14 without the export lifting it.
 */
export const MUSIC_PEAK_DB = -3;
export const MUSIC_CREATE_TOOL = {
  type: 'function', name: 'syka_music_create',
  description: 'Compose original music for THIS video, written to its moments: pass moments (seconds from the start of the music) and the beat comes in on the drop, accents land on the hits, tension rises over a build and the chord rings out from the end. Music written to the cut is what makes a piece feel finished; a bed laid under it is not. Read the moments off the composition before calling (the hook, the reveal, the payoff, the end card); duration is the video length. On this computer: soft synthesized keys, plucks, pads and electronic percussion; it does not sound like a recorded band. Composes a genuinely new LOCAL instrumental bed (4–60 seconds) and separate WAV stems inside the project, using original procedural synthesis without network, paid services or model installation. Varies harmony, motif and rhythmic arrangement; avoids recently used harmony families. Supports soft synthesized keys/plucks/pads and electronic percussion, not realistic orchestral performances, vocals or arbitrary text-to-music. When those are needed or the user dislikes synthesis, ASK for an authorized source/provider; never silently reuse a recent stock bed. Returns files and composition metadata, not a timeline insertion or listening approval.',
  inputSchema: { type: 'object', additionalProperties: false, properties: {
    style: { type: 'string', enum: ['editorial','ambient','lofi','cinematic','bright'] },
    duration: { type: 'number', minimum: 4, maximum: 60 }, bpm: { type: 'number', minimum: 40, maximum: 180 },
    seed: { type: 'integer', minimum: 0, maximum: 4294967295 }, loop: { type: 'boolean' },
    moments: { type: 'array', minItems: 1, maxItems: 24, description: 'The video moments the music follows, in seconds from the start of the music. drop: the beat comes in, on a downbeat (the hook resolves, the product appears). build: tension rises until the next moment. hit: an accent exactly there (a slam, a key reveal). break: back to the pad alone. end: a last hit and the chord rings to the end (the end card). Not with loop.', items: { type: 'object', additionalProperties: false, properties: { t: { type: 'number', minimum: 0 }, kind: { type: 'string', enum: ['drop','build','hit','break','end'] } }, required: ['t','kind'] } },
  }, required: ['style','duration'] },
};
const within = (root: string, path: string) => { const rel = relative(root, path); return !isAbsolute(rel) && rel !== '..' && !rel.startsWith('..' + sep); };
export async function createMusic(cwd: string, docs: string | undefined, raw: unknown, avoidFamilies: string[], jobs = new Set<Worker>(), signal?: AbortSignal) {
  signal?.throwIfAborted();
  const args = raw as { style?: string; duration?: number; bpm?: number; seed?: number; loop?: boolean; moments?: { t: number; kind: string }[] };
  // The 'pulse' style is retired for good: it is the bed the person asked never to hear again (Sikora, 2026-11-13).
  if (args?.style === 'pulse') throw Error('El estilo pulse está retirado: la persona pidió no volver a usar esa música. Elegí otro estilo o buscá la música en otra fuente.');
  if (!args || Object.keys(args).some(key => !['style','duration','bpm','seed','loop','moments'].includes(key)) || !['editorial','ambient','lofi','cinematic','bright'].includes(args.style!) || !Number.isFinite(args.duration) || args.duration! < 4 || args.duration! > 60 || args.bpm !== undefined && (!Number.isFinite(args.bpm) || args.bpm < 40 || args.bpm > 180) || args.seed !== undefined && (!Number.isInteger(args.seed) || args.seed < 0 || args.seed > 4294967295) || args.loop !== undefined && typeof args.loop !== 'boolean') throw Error('Elegí un estilo válido, 4–60 segundos y parámetros musicales válidos.');
  if (args.moments !== undefined) {
    if (args.loop) throw Error('La música con momentos tiene principio y final: no va en loop.');
    if (!Array.isArray(args.moments) || args.moments.length < 1 || args.moments.length > 24) throw Error('moments: de 1 a 24 momentos.');
    const bad = args.moments.find(m => !m || typeof m !== 'object' || Object.keys(m).some(key => key !== 't' && key !== 'kind') || !['drop','build','hit','break','end'].includes(m.kind) || !Number.isFinite(m.t) || m.t < 0 || m.t >= args.duration!);
    if (bad) throw Error(`moments: ${JSON.stringify(bad)} no sirve. Cada uno es {t, kind}: t en segundos desde 0 y menor que la duración (${args.duration}); kind drop, build, hit, break o end.`);
    if (args.moments.filter(m => m.kind === 'end').length > 1) throw Error('moments: un solo end (el último momento fuerte, la tarjeta final).');
  }
  if (!docs) throw Error('El generador local no está disponible. Preguntale al usuario por una fuente o proveedor; no repitas una base como fallback.');
  const script = join(await realpath(docs), 'skills/syka-local-audio/scripts/audio-studio.mjs');
  const scriptPath = await realpath(script);
  if (!within(await realpath(docs), scriptPath)) throw Error('Generador fuera de los recursos de Syka.');
  const root = await realpath(cwd), folder = join(root, '03 Assets reutilizables', 'Audio', 'Musica creada');
  let ancestor = folder;
  while (true) {
    try { if (!within(root, await realpath(ancestor))) throw Error('La carpeta de música sale del proyecto.'); break; }
    catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; ancestor = dirname(ancestor); }
  }
  await mkdir(folder, { recursive: true });
  if (!within(root, await realpath(folder))) throw Error('La carpeta de música sale del proyecto.');
  const seed = args.seed ?? randomInt(0, 4294967296), path = join(folder, `musica-${args.style}-${randomUUID()}.wav`);
  type Created = { state:'created'; path:string; duration:number; stems:string[]; peakDb:number; clippedSamples:number; repeatedFamily?:boolean; composition:{compositionFamily:string;compositionId:string} };
  const workerPath = await realpath(join(dirname(scriptPath), 'music-worker.mjs'));
  if (!within(await realpath(docs), workerPath)) throw Error('Worker fuera de los recursos de Syka.');
  signal?.throwIfAborted();
  const worker = new Worker(pathToFileURL(workerPath), { workerData: { path, avoidFamilies, options: { style: args.style, duration: args.duration, bpm: args.bpm, seed, loop: Boolean(args.loop), avoidFamilies, peakDb: MUSIC_PEAK_DB, ...(args.moments ? { moments: args.moments } : {}) } }, resourceLimits: { maxOldGenerationSizeMb: 128 } });
  jobs.add(worker);
  const abort = () => { void worker.terminate(); };
  signal?.addEventListener('abort',abort,{once:true});
  const output = await new Promise<Created | {state:'needs_direction';reason:string}>((resolve, reject) => {
    let received = false;
    const timer = setTimeout(() => { void worker.terminate(); reject(Error('La composición superó dos minutos; elegí un tramo más corto.')); }, 120_000);
    worker.once('message', result => { received = true; clearTimeout(timer); result.state === 'error' ? reject(Error(result.message)) : resolve(result); });
    worker.once('error', error => { clearTimeout(timer); reject(error); });
    worker.once('exit', () => { clearTimeout(timer); if (!received) reject(Error('La composición se canceló antes de terminar.')); });
  }).finally(async () => { signal?.removeEventListener('abort',abort); jobs.delete(worker); await worker.terminate(); });
  signal?.throwIfAborted();
  if (output.state === 'needs_direction') return output;
  if (!(await stat(path)).isFile()) throw Error('No se pudo guardar la composición.');
  // The bed already sits at its level; turned down by habit (-3 to -8 dB) it left mixes 7 dB short (14/11/2026).
  return { ...output, seed, relativePath: relative(root, path), level: 'Already at bed level (about -15 LUFS, peak -3 dBFS): place it at volume 0. Lower it only under a voice; the effects go on top of it.', evidence: 'New original procedural composition and stems; no external call. Inspect/listen in context and insert native audio nodes. Not a claim of realistic instruments or artistic approval.' };
}
