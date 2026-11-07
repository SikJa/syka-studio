import { mascotPrefs } from './prefs';

/**
 * Two soft sounds, synthesised on the spot (no files): a whoosh when the mascot travels and a blip when
 * something fails. They stay silent unless Settings › Mascota turns them on.
 */
let context: AudioContext | undefined;
function audio(): AudioContext | undefined {
  try { context ??= new AudioContext(); if (context.state === 'suspended') void context.resume(); return context; } catch { return undefined; }
}

export function playWhoosh(): void {
  const prefs = mascotPrefs(); if (!prefs.sounds || prefs.soundVolume <= 0) return;
  const a = audio(); if (!a) return;
  const t = a.currentTime, length = .38, buffer = a.createBuffer(1, Math.floor(a.sampleRate * length), a.sampleRate), data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / data.length);
  const source = a.createBufferSource(); source.buffer = buffer;
  const band = a.createBiquadFilter(); band.type = 'bandpass'; band.Q.value = .9; band.frequency.setValueAtTime(350, t); band.frequency.exponentialRampToValueAtTime(2200, t + length);
  const gain = a.createGain(); gain.gain.setValueAtTime(0, t); gain.gain.linearRampToValueAtTime(.05 * prefs.soundVolume, t + .12); gain.gain.linearRampToValueAtTime(0, t + length);
  source.connect(band); band.connect(gain); gain.connect(a.destination); source.start(t);
}

export function playBlip(): void {
  const prefs = mascotPrefs(); if (!prefs.sounds || prefs.soundVolume <= 0) return;
  const a = audio(); if (!a) return;
  const t = a.currentTime, osc = a.createOscillator(), gain = a.createGain();
  osc.type = 'sine'; osc.frequency.setValueAtTime(540, t); osc.frequency.exponentialRampToValueAtTime(330, t + .14);
  gain.gain.setValueAtTime(.0001, t); gain.gain.exponentialRampToValueAtTime(.07 * prefs.soundVolume, t + .015); gain.gain.exponentialRampToValueAtTime(.0001, t + .16);
  osc.connect(gain); gain.connect(a.destination); osc.start(t); osc.stop(t + .18);
}
