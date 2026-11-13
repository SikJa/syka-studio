// The listening engine as a command, one JSON answer on stdout. Syka's agent host runs it as a separate process
// (the models stay out of the app's memory and a crash here cannot take the app down).
//
//   node cli.mjs status
//   node cli.mjs rank     '{"query":"a fast whoosh","files":["a.wav","b.wav"]}'
//   node cli.mjs realness '{"files":["stem.wav"]}'
//   node cli.mjs audition '{"query":"a soft cork pop","files":["a.mp3","b.mp3"]}'   (match and realness of each, one load)
//   node cli.mjs critique '{"file":"film.mp4","video":null,"fast":false}'
//   SYKA_LISTEN_DOWNLOAD=1 node cli.mjs download      (the install step: fetches the three models once)
//
// FFMPEG and FFPROBE name the binaries; SYKA_LISTEN_MODELS and SYKA_LISTEN_CACHE the folders (default: next to this file).
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { AUDIO_DTYPE, MODEL, MODELS_DIR, TEXT_DTYPE, decode, embedSamples, rank, realness, realnessOf, score, warmVocabulary } from './match.mjs';
import { AST_DTYPE, AST_MODEL, critique, loadTagger } from './critique.mjs';

const suffix = dtype => dtype === 'fp32' ? '' : dtype === 'q8' ? '_quantized' : `_${dtype}`;
const modelFiles = () => [
  [MODEL, `text_model${suffix(TEXT_DTYPE)}.onnx`], [MODEL, `audio_model${suffix(AUDIO_DTYPE)}.onnx`], [AST_MODEL, `model${suffix(AST_DTYPE)}.onnx`],
].map(([model, file]) => join(MODELS_DIR, ...model.split('/'), 'onnx', file));

const [action, raw] = process.argv.slice(2);
try {
  const args = raw ? JSON.parse(raw) : {}, started = Date.now();
  let result;
  if (action === 'status') { const files = modelFiles(); result = { ready: files.every(existsSync), models: files.map(file => ({ file, present: existsSync(file) })) }; }
  else if (action === 'download') {
    if (process.env.SYKA_LISTEN_DOWNLOAD !== '1') throw Error('Set SYKA_LISTEN_DOWNLOAD=1 to fetch the models.');
    // Loading each model fetches it; the vocabulary of the match (1610 phrases) is embedded now, once, not on the first ranking.
    await warmVocabulary(); await embedSamples(new Float32Array(48000)); await loadTagger();
    result = { ready: modelFiles().every(existsSync), folder: MODELS_DIR };
  }
  else if (!['rank', 'realness', 'critique', 'audition'].includes(action)) throw Error('Use status, rank, realness, audition, critique or download.');
  else if (!modelFiles().every(existsSync)) throw Error(`The listening models are not in ${MODELS_DIR}. Install them once: node scripts/install-listening.mjs <runtime root> --models`);
  else if (action === 'rank') result = { query: args.query, results: await rank(args.query, args.files) };
  else if (action === 'audition') {
    // Candidates for one sound: how well each matches the description and whether it sounds recorded, decoding each once.
    result = { query: args.query, results: [] };
    for (const file of args.files) {
      try {
        const samples = decode(file), heard = await score(await embedSamples(samples), [args.query]), real = args.realness === false ? { p_real: null, verdict: 'not judged' } : await realnessOf(samples);
        result.results.push({ path: file, z: heard.results[0].z, verdict: heard.results[0].verdict, sounds_most_like: heard.closest[0]?.term, p_real: real.p_real, realness: real.verdict });
      } catch (error) { result.results.push({ path: file, z: -99, verdict: 'no match', sounds_most_like: 'unreadable file', p_real: null, realness: 'unread', error: String(error?.message ?? error).slice(0, 120) }); }
    }
  }
  else if (action === 'realness') { result = { results: [] }; for (const file of args.files) result.results.push({ path: file, ...await realness(file) }); }
  else if (action === 'critique') { const report = await critique(args.file, { video: args.video || undefined, useAst: !args.fast, realness: args.fast ? null : realness }); result = { verdict: report.verdict, score: report.score, actions: report.actions, tips: report.tips, text: report.text }; }
  process.stdout.write(JSON.stringify({ ...result, seconds: Number(((Date.now() - started) / 1000).toFixed(1)) }));
} catch (error) {
  process.stdout.write(JSON.stringify({ error: String(error?.message ?? error) }));
  process.stderr.write(String(error?.message ?? error));
  process.exitCode = 1;
}
