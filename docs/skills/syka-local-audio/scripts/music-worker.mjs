/** Original Syka composition worker, MIT. Exits after writing portable audio. */
import { parentPort, workerData } from 'node:worker_threads';
import { synthMusic, saveAudio } from './audio-studio.mjs';
import { HARMONIES } from './music-composition.mjs';
try {
  // Every family used recently: music written to a video's moments is still a new piece (its own grid, accents,
  // motif and key), so it is composed anyway and says so; a bed with no moments still asks for direction.
  const exhausted = HARMONIES.every(item=>workerData.avoidFamilies.includes('syka-harmony:'+item.id));
  if (exhausted && !workerData.options.moments) parentPort.postMessage({ state: 'needs_direction', reason: 'Las familias locales ya se usaron recientemente. Pasá los momentos del video (moments) para componer una pieza propia, o pedí otra fuente.' });
  else {
    const result = synthMusic(workerData.options);
    parentPort.postMessage({ state: 'created', ...await saveAudio(workerData.path, result, { stems: true }), ...(exhausted ? { repeatedFamily: true } : {}) });
  }
} catch (error) { parentPort.postMessage({ state: 'error', message: String(error?.message ?? error) }); }
finally { parentPort.close(); }
