/** Original Syka audio synthesis, MIT. Node standard library only; deterministic PCM. */
import { mkdir, writeFile, access } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { composePlan } from './music-composition.mjs';

export const RATE = 48000;
export const EFFECTS = { pop: .24, click: .07, tap: .15, whoosh: .62, swipe: .32, impact: .85, riser: 1.8, downer: 1.2, chime: 1.5, success: .8, notification: .65, shimmer: 1.8 };
const TAU = Math.PI * 2;
const dbGain = db => 10 ** (db / 20);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const hz = note => 440 * 2 ** ((note - 69) / 12);
const smooth = u => { const x=clamp(u,0,1); return x*x*(3-2*x); };
function random(seed) { let state=seed>>>0; return () => { state=(Math.imul(state,1664525)+1013904223)>>>0; return state/4294967296; }; }
function channels(count) { return [new Float32Array(count),new Float32Array(count)]; }
function fadeEnds(samples, rate, fadeIn=.003, fadeOut=.04) {
  const count=samples[0].length;
  for(let i=0;i<count;i++) {
    const gain=smooth(i/(rate*fadeIn))*smooth((count-1-i)/(rate*fadeOut));
    for(const channel of samples) channel[i]*=gain;
  }
}
function normalize(samples, peakDb=-6) {
  let peak=0; for(const c of samples) for(const v of c) { if(!Number.isFinite(v))throw Error('Non-finite audio'); peak=Math.max(peak,Math.abs(v)); }
  const gain=peak?dbGain(peakDb)/peak:1;
  for(const c of samples) for(let i=0;i<c.length;i++)c[i]*=gain;
  return samples;
}
function finish(samples, peakDb, loop=false) {
  // Remove DC; smooth saturation bounds unusually coincident attacks before normalization.
  for(const c of samples) { let mean=0;for(const x of c)mean+=x;mean/=c.length;for(let i=0;i<c.length;i++)c[i]=Math.tanh(c[i]-mean); }
  if(!loop)fadeEnds(samples,RATE,.004,.065);
  return normalize(samples,peakDb);
}
export function synthEffect({kind='pop',variant=0,seed=7,duration=EFFECTS[kind],peakDb=-6}={}) {
  if(!(kind in EFFECTS))throw Error('Unknown effect');
  if(!Number.isFinite(duration)||duration<.04||duration>20||!Number.isSafeInteger(seed)||!Number.isInteger(variant)||variant<0||variant>8||!Number.isFinite(peakDb)||peakDb>0||peakDb< -60)throw Error('Invalid synthesis options');
  const samples=channels(Math.round(duration*RATE)),rng=random(seed),pitch=2**((variant-1)*2/12);
  let low=0,highLow=0,phase=0;
  for(let i=0;i<samples[0].length;i++) {
    const t=i/RATE,u=i/Math.max(1,samples[0].length-1),noise=rng()*2-1;
    const cutoff=kind==='whoosh'||kind==='swipe'?450+4200*Math.sin(Math.PI*u)**2:1800;
    low+=(1-Math.exp(-TAU*cutoff/RATE))*(noise-low);
    highLow+=(1-Math.exp(-TAU*160/RATE))*(noise-highLow);
    const band=low-highLow;
    let value=0;
    if(kind==='pop') {
      phase+=TAU*(125+310*Math.exp(-t/.027))*pitch/RATE;
      value=.78*Math.sin(phase)*Math.exp(-t/.05)+.11*band*Math.exp(-t/.012);
    } else if(kind==='click'||kind==='tap') {
      const decay=kind==='tap'?.024:.008;
      value=.55*band*Math.exp(-t/decay)+.35*Math.sin(TAU*760*pitch*t)*Math.exp(-t/(decay*.8));
    } else if(kind==='whoosh'||kind==='swipe') {
      const shape=Math.sin(Math.PI*u)**(kind==='swipe'?1.8:2.5);
      phase+=TAU*(95+220*u)*pitch/RATE;
      value=band*shape+.045*Math.sin(phase)*shape;
    } else if(kind==='impact') {
      phase+=TAU*(47+115*Math.exp(-t/.025))*pitch/RATE;
      value=.8*Math.sin(phase)*Math.exp(-t/.16)+.2*band*Math.exp(-t/.04);
    } else if(kind==='riser'||kind==='downer') {
      const rise=kind==='riser'?u:1-u;
      phase+=TAU*(110+820*rise*rise)*pitch/RATE;
      value=(.14*Math.sin(phase)+.45*band)*Math.sin(Math.PI*u)**.8;
    } else {
      const notes=kind==='success'?[72,76,79]:kind==='notification'?[72,79]:kind==='shimmer'?[79,84,88,91]:[72,76,79];
      for(let n=0;n<notes.length;n++) {
        const local=t-n*(kind==='shimmer'?.085:.095);
        if(local<0)continue;
        const f=hz(notes[n])*pitch,env=smooth(local/.006)*Math.exp(-local/(kind==='shimmer'?.55:.24));
        value+=env*(Math.sin(TAU*f*local)+.18*Math.sin(TAU*f*2.003*local)+.05*Math.sin(TAU*f*3.98*local))/notes.length;
      }
    }
    const pan=kind==='whoosh'||kind==='swipe'?Math.sin((u-.5)*Math.PI)*.55:Math.sin(u*TAU)*.12;
    samples[0][i]=value*Math.sqrt((1-pan)/2);
    samples[1][i]=value*Math.sqrt((1+pan)/2);
  }
  // Small stereo reflections give tonal cues a tail without smearing the contact.
  if(['chime','success','notification','shimmer'].includes(kind)) {
    const delay=Math.round(.071*RATE);
    for(let i=samples[0].length-1;i>=delay;i--) { samples[0][i]+=.12*samples[1][i-delay]; samples[1][i]+=.14*samples[0][i-delay]; }
  }
  return {samples:finish(samples,peakDb),rate:RATE,kind,seed,variant,duration:samples[0].length/RATE,loop:false};
}

/** A small room for pads and melodies (Schroeder: four combs, two allpasses), mixed in place; stems stay additive. */
function room(stem, mix=.2) {
  for(let c=0;c<stem.length;c++) {
    const input=stem[c],count=input.length,wet=new Float32Array(count),spread=c*23;
    for(const [ms,fb] of [[29.7,.78],[37.1,.76],[41.1,.74],[43.7,.72]]) {
      const d=Math.round(ms*RATE/1000)+spread,buf=new Float32Array(d);let k=0,lp=0;
      for(let i=0;i<count;i++){const out=buf[k];lp=.6*out+.4*lp;buf[k]=input[i]+lp*fb;k=(k+1)%d;wet[i]+=out*.25;}
    }
    for(const ms of [5,1.7]) {
      const d=Math.round(ms*RATE/1000)+spread,buf=new Float32Array(d);let k=0;
      for(let i=0;i<count;i++){const b=buf[k],x=wet[i],y=-.7*x+b;buf[k]=x+.7*y;wet[i]=y;k=(k+1)%d;}
    }
    for(let i=0;i<count;i++)input[i]+=mix*wet[i];
  }
}

function voice(stem, start, duration, frequency, type, gain, pan, rng, wrap=false) {
  const from=Math.round(start*RATE),count=Math.round(duration*RATE),gL=Math.sqrt((1-pan)/2)*gain,gR=Math.sqrt((1+pan)/2)*gain;
  let low=0,phase=0;
  for(let n=0;n<count;n++) {
    const raw=from+n,i=wrap?((raw%stem[0].length)+stem[0].length)%stem[0].length:raw;if(i<0||i>=stem[0].length)continue;
    const t=n/RATE,u=n/Math.max(1,count-1);let v=0;
    if(type==='pad') {
      // Two detuned saw-like voices with their upper harmonics rolled off: a warm, moving pad instead of three sines.
      const env=smooth(t/.3)*smooth((duration-t)/.45);
      let s=0;for(let k=1;k<=6;k++)s+=(Math.sin(TAU*frequency*k*t)+Math.sin(TAU*frequency*1.004*k*t+k))*(1/k)*Math.exp(-(k-1)*.35);
      v=env*.55*s;
    } else if(type==='keys') {
      v=smooth(t/.009)*Math.exp(-t/.48)*smooth((duration-t)/.12)*(Math.sin(TAU*frequency*t)+.3*Math.sin(TAU*frequency*2*t)*Math.exp(-t/.15)+.12*Math.sin(TAU*frequency*3*t)*Math.exp(-t/.08)+.05*Math.sin(TAU*frequency*4.01*t)*Math.exp(-t/.05));
    } else if(type==='bell') {
      v=smooth(t/.006)*Math.exp(-t/.65)*smooth((duration-t)/.16)*(Math.sin(TAU*frequency*t)+.16*Math.sin(TAU*frequency*2.01*t)*Math.exp(-t/.25));
    } else if(type==='pluck') {
      const env=smooth(t/.004)*Math.exp(-t/.24)*smooth((duration-t)/.09);
      v=env*(Math.sin(TAU*frequency*t)+.35*Math.sin(TAU*frequency*2*t)*Math.exp(-t/.1)+.18*Math.sin(TAU*frequency*3*t)*Math.exp(-t/.06)+.08*Math.sin(TAU*frequency*5*t)*Math.exp(-t/.03));
    } else if(type==='bass') {
      // Gently saturated, with harmonics that let it read on a phone speaker, not only on a subwoofer.
      v=smooth(t/.012)*smooth((duration-t)/.055)*Math.exp(-t/.48)*Math.tanh(1.6*(Math.sin(TAU*frequency*t)+.35*Math.sin(TAU*frequency*2*t)+.15*Math.sin(TAU*frequency*3*t)))*.8;
    } else if(type==='kick') {
      // A longer body that drops from 160 to 48 Hz, plus a short click so it cuts through the mix.
      phase+=TAU*(48+112*Math.exp(-t/.03))/RATE;
      const click=(rng()*2-1)*Math.exp(-t/.0025)*.35;
      v=(Math.tanh(1.4*Math.sin(phase))*Math.exp(-t/.16)+click)*smooth(t/.0015)*smooth((duration-t)/.025);
    } else if(type==='crash') {
      const noise=rng()*2-1;low+=.35*(noise-low);
      v=(noise-low)*Math.exp(-t/.7)*smooth(t/.002)*smooth((duration-t)/.2);
    } else if(type==='riser') {
      // Noise whose high-pass cutoff climbs, swelling into the moment it leads to.
      const noise=rng()*2-1;low+=(.03+.5*u*u)*(noise-low);
      v=(noise-low)*u**2.2*smooth((duration-t)/.01);
    } else {
      const noise=rng()*2-1;low+=.12*(noise-low);
      v=(noise-low)*Math.exp(-t/(type==='hat'?.018:.07))*smooth(t/.001)*smooth(1-u);
      // A snare with a tuned body under its noise, like a real shell.
      if(type==='snare')v=.65*v+.35*(Math.sin(TAU*190*t)+.5*Math.sin(TAU*330*t))*Math.exp(-t/.045);
    }
    stem[0][i]+=v*gL;stem[1][i]+=v*gR;
  }
}
/**
 * The moments of the video the music is written to, in seconds from the start of the music:
 * drop (the beat comes in, on a downbeat), build (tension rises until the next moment), hit (an accent
 * exactly there), break (back to the pad alone) and end (a last hit, then the chord rings to the end).
 */
export const MOMENT_KINDS=['drop','build','hit','break','end'];
export function checkMoments(moments,duration) {
  if(!Array.isArray(moments)||moments.length<1||moments.length>24)throw Error('moments: from 1 to 24 moments.');
  for(const m of moments)if(!m||typeof m!=='object'||Object.keys(m).some(k=>!['t','kind'].includes(k))||!MOMENT_KINDS.includes(m.kind)||!Number.isFinite(m.t)||m.t<0||m.t>=duration)throw Error('Each moment is {t, kind}: t in seconds inside the music, kind one of '+MOMENT_KINDS.join(', ')+'.');
  if(moments.filter(m=>m.kind==='end').length>1)throw Error('moments: only one end.');
  return [...moments].sort((a,b)=>a.t-b.t);
}
function synthMoments({style,bpm,seed,peakDb,seconds,avoidFamilies,harmony,moments}) {
  const count=Math.round(seconds*RATE),period=count/RATE,beat=60/bpm,barLength=beat*4,rng=random(seed),plan=composePlan({style,seed,avoidFamilies,harmony});
  const marks=checkMoments(moments,period),firstDrop=marks.find(m=>m.kind==='drop'),end=marks.find(m=>m.kind==='end');
  // The grid starts on the first drop, so the beat lands exactly where the picture asks for it.
  const origin=firstDrop?firstDrop.t:0;
  const levels=[{t:0,level:firstDrop?'intro':'full'}];
  for(const m of marks)if(m.kind==='drop'||m.kind==='break'||m.kind==='end')levels.push({t:m.t,level:m.kind==='drop'?'full':m.kind==='break'?'low':'end'});
  const levelAt=t=>{let level=levels[0].level;for(const item of levels){if(item.t<=t+1e-6)level=item.level;else break;}return level;};
  const builds=marks.flatMap((m,i)=>{if(m.kind!=='build')return [];const next=marks.slice(i+1).find(n=>n.kind!=='hit'&&n.kind!=='build');return [{from:m.t,to:next?next.t:period}];});
  const accents=marks.filter(m=>m.kind==='drop'||m.kind==='hit'||m.kind==='end').map(m=>m.t);
  const stems=Object.fromEntries(['harmony','melody','bass','drums','fx'].map(name=>[name,channels(count)]));
  const kicks=[],drumStyle=plan.drums||style==='bright';
  const chordAt=bar=>{const n=plan.chords.length,index=((Math.floor(bar/plan.phraseBars)%n)+n)%n;return plan.chords[index].map(note=>note+plan.root);};
  const kick=(t,gain)=>{voice(stems.drums,t,.25,0,'kick',gain,0,rng);kicks.push(t);};
  const nearAccent=t=>accents.some(a=>Math.abs(a-t)<.03);
  const firstBar=Math.floor((0-origin)/barLength),lastBar=Math.ceil((period-origin)/barLength);
  for(let bar=firstBar;bar<=lastBar;bar++) {
    const start=origin+bar*barLength,chord=chordAt(bar),energy=plan.density;
    const padLevel=levelAt(Math.max(0,start));
    if(padLevel!=='end'&&start<period)for(let n=0;n<chord.length;n++)voice(stems.harmony,start,Math.min(barLength+.4,(end?end.t:period)-start+.3),hz(chord[n]+12),'pad',padLevel==='full'?.026:.022,n%2?.52:-.52,rng);
    plan.rhythm.forEach((step,index)=>{
      const swing=style==='lofi'&&step%2?beat*.08:0,t=start+step*beat/2+swing,level=levelAt(t);
      if(t<0||t>period-.3||level==='end'||level!=='full'&&index>0)return;
      const note=chord[plan.motif[((step+bar)%plan.motif.length+plan.motif.length)%plan.motif.length]%chord.length]+(style==='ambient'?12:24);
      voice(stems.melody,t,Math.min(1.4,beat*2),hz(note),plan.voice,.065*(level==='full'?1:.5)*(step%2?.7:1),step%2?.38:-.38,rng);
    });
    for(const bassBeat of plan.bass){const t=start+bassBeat*beat;if(t>=0&&t<period&&levelAt(t)==='full')voice(stems.bass,t,beat*1.3,hz(chord[0]-12),'bass',.09*energy,0,rng);}
    for(let b=0;b<4;b++) {
      const t=start+b*beat,level=levelAt(t);
      if(t<0||t>=period)continue;
      if(level==='full') {
        if(style!=='ambient'&&(b===0||b===2&&style!=='cinematic')&&!nearAccent(t))kick(t,.12*energy);
        if(drumStyle&&b%2===1)voice(stems.drums,t,.17,0,'snare',.027*energy,-.1,rng);
        if(drumStyle)voice(stems.drums,t+beat/2,.09,0,'hat',.018*energy,.38,rng);
      } else if(level==='intro'&&drumStyle)voice(stems.drums,t+beat/2,.09,0,'hat',.009,.38,rng);
    }
  }
  for(const {from,to} of builds) {
    const span=to-from;if(span<.2)continue;
    const riseFrom=Math.max(from,to-4);voice(stems.fx,riseFrom,to-riseFrom,0,'riser',.05,0,rng);
    for(let t=from;t<to-1e-6;t+=beat/4)voice(stems.drums,t,.08,0,'hat',.008+.02*(t-from)/span,.3,rng);
    const rollFrom=to-Math.min(1,span);
    for(let t=rollFrom;t<to-1e-6;t+=t<rollFrom+(to-rollFrom)/2?beat/2:beat/4)voice(stems.drums,t,.15,0,'snare',.015+.035*(t-rollFrom)/(to-rollFrom),-.1,rng);
  }
  for(const t of accents) {
    const chord=chordAt(Math.floor((t-origin)/barLength));
    kick(t,.14);
    voice(stems.fx,t,Math.min(1.6,period-t),0,'crash',.045,.15,rng);
    voice(stems.bass,t,Math.min(beat*2,period-t),hz(chord[0]-12),'bass',.1,0,rng);
  }
  if(end) {
    const chord=chordAt(Math.floor((end.t-origin)/barLength)),ring=period-end.t;
    for(let n=0;n<chord.length;n++)voice(stems.harmony,end.t,ring,hz(chord[n]+12),'pad',.03,n%2?.52:-.52,rng);
    for(let n=0;n<chord.length;n++)voice(stems.melody,end.t+n*.06,Math.min(2.5,ring),hz(chord[n]+24),plan.voice,.05,n%2?.38:-.38,rng);
  }
  // Light sidechain: the bed breathes with each kick, as a produced track does.
  const duck=new Float32Array(count).fill(1),window=Math.round(.25*RATE);
  for(const t of kicks){const from=Math.round(t*RATE);for(let n=0;n<window;n++){const i=from+n;if(i<0||i>=count)continue;duck[i]=Math.min(duck[i],1-.5*Math.exp(-n/RATE/.08));}}
  for(const name of ['harmony','melody','bass'])for(const c of stems[name])for(let i=0;i<count;i++)c[i]*=duck[i];
  const delay=Math.round(beat*.75*RATE),melody=stems.melody;
  for(let i=melody[0].length-1;i>=delay;i--){melody[0][i]+=.18*melody[1][i-delay];melody[1][i]+=.18*melody[0][i-delay];}
  room(stems.harmony,.22);room(stems.melody,.18);
  const sliced=Object.fromEntries(Object.entries(stems).filter(([,pair])=>pair.some(c=>c.some(v=>v!==0))));
  const mix=channels(count);
  for(const pair of Object.values(sliced))for(let c=0;c<2;c++)for(let i=0;i<count;i++)mix[c][i]+=pair[c][i];
  let peak=0;for(const c of mix)for(const v of c)peak=Math.max(peak,Math.abs(v));const gain=dbGain(peakDb)/Math.max(peak,1e-9);
  for(const pair of [...Object.values(sliced),mix]){for(const c of pair)for(let i=0;i<count;i++)c[i]*=gain;fadeEnds(pair,RATE,.01,end?Math.min(1.5,Math.max(.1,period-end.t)):Math.min(1.2,beat*2));}
  return {samples:mix,stems:sliced,rate:RATE,duration:period,bpm,bars:lastBar-firstBar+1,seed,mood:'warm',style,composition:{...plan,moments:marks,gridStart:origin},kind:'music',loop:false};
}
export function synthMusic({mood='warm',style=mood==='warm'?'editorial':mood,bpm=({editorial:92,ambient:72,pulse:118,lofi:78,cinematic:84,bright:112}[style]??96),bars=8,seed=7,loop=false,peakDb=-9,duration,avoidFamilies=[],harmony,moments}={}) {
  if(!['warm','pulse','ambient'].includes(mood)||!Number.isFinite(bpm)||bpm<40||bpm>180||!Number.isInteger(bars)||bars<4||bars>32||!Number.isSafeInteger(seed)||!Number.isFinite(peakDb)||peakDb>0||peakDb< -60)throw Error('Invalid music options');
  const seconds=duration??bars*4*60/bpm;
  if(!Number.isFinite(seconds)||seconds<4||seconds>90)throw Error('Music must be 4–90 seconds; render longer pieces in sections.');
  if(moments!==undefined) {
    if(loop)throw Error('Music written to moments has a start and an end; it does not loop.');
    return synthMoments({style,bpm,seed,peakDb,seconds,avoidFamilies,harmony,moments});
  }
  const count=Math.round(seconds*RATE),period=count/RATE,beat=60/bpm,rng=random(seed),plan=composePlan({style,seed,avoidFamilies,harmony});
  const stems=Object.fromEntries(['harmony','melody','bass','drums'].map(name=>[name,channels(count)]));
  const totalBars=Math.ceil(period/(beat*4));
  for(let bar=0;bar<totalBars;bar++) {
    const start=bar*beat*4,chord=plan.chords[Math.floor(bar/plan.phraseBars)%plan.chords.length].map(note=>note+plan.root),energy=plan.density;
    const phrase=!loop&&bar===0?.65:!loop&&bar===totalBars-1?.72:1;
    for(let n=0;n<chord.length;n++)voice(stems.harmony,start,beat*4+.4,hz(chord[n]+12),'pad',.026*phrase,n%2?.52:-.52,rng,loop);
    for(const step of plan.rhythm) {
      if(!loop&&start+step*beat/2>period-.8)continue;
      const note=chord[plan.motif[(step+bar)%plan.motif.length]%chord.length]+(style==='ambient'?12:24);
      const swing=style==='lofi'&&step%2?beat*.08:0;
      voice(stems.melody,start+step*beat/2+swing,Math.min(1.4,beat*2),hz(note),plan.voice,.065*phrase*(step%2?.7:1),step%2?.38:-.38,rng,loop);
    }
    for(const bassBeat of plan.bass)voice(stems.bass,start+bassBeat*beat,beat*1.3,hz(chord[0]-12),'bass',.09*energy,0,rng,loop);
    for(let b=0;b<4;b++) {
      if(!plan.drums||!loop&&bar===0&&b<2)continue;
      if(b===0||b===2||style==='pulse')voice(stems.drums,start+b*beat,.25,0,'kick',.12*energy,0,rng,loop);
      if(b%2===1)voice(stems.drums,start+b*beat,.17,0,'snare',.027*energy,-.1,rng,loop);
      voice(stems.drums,start+b*beat+beat/2,.09,0,'hat',.018*energy,.38,rng,loop);
    }
  }
  // Tempo-derived stereo delays. Keep the middle period to preserve looping tails.
  const delay=Math.round(beat*.75*RATE),melody=stems.melody;
  if(loop){const dry=melody.map(channel=>channel.slice());for(let i=0;i<count;i++){const at=(i-delay+count)%count;melody[0][i]+=.18*dry[1][at];melody[1][i]+=.18*dry[0][at];}}
  else { for(let i=melody[0].length-1;i>=delay;i--) { melody[0][i]+=.18*melody[1][i-delay];melody[1][i]+=.18*melody[0][i-delay]; } room(stems.harmony,.22);room(stems.melody,.18); }
  const sliced=Object.fromEntries(Object.entries(stems).filter(([,pair])=>pair.some(c=>c.some(v=>v!==0))));
  const mix=channels(count);
  for(const pair of Object.values(sliced))for(let c=0;c<2;c++)for(let i=0;i<count;i++)mix[c][i]+=pair[c][i];
  // Linear bus gain keeps exported stems reconstructable; no per-stem normalization.
  let peak=0;for(const c of mix)for(const v of c)peak=Math.max(peak,Math.abs(v));const gain=dbGain(peakDb)/Math.max(peak,1e-9);
  for(const pair of [...Object.values(sliced),mix]) {
    for(const c of pair)for(let i=0;i<count;i++)c[i]*=gain;
    if(!loop)fadeEnds(pair,RATE,.12,Math.min(1.2,beat*2));
  }
  return {samples:mix,stems:sliced,rate:RATE,duration:period,bpm,bars:totalBars,seed,mood,style,composition:plan,kind:'music',loop};
}
export function measure(samples,rate=RATE) {
  let peak=0,sum=0,clipped=0;const frames=samples[0].length;
  for(const c of samples)for(const x of c) { if(!Number.isFinite(x))throw Error('Invalid sample');peak=Math.max(peak,Math.abs(x));sum+=x*x;if(Math.abs(x)>=1)clipped++; }
  return {duration:frames/rate,rate,channels:samples.length,frames,peakDb:20*Math.log10(Math.max(peak,1e-12)),rmsDb:10*Math.log10(Math.max(sum/(frames*samples.length),1e-24)),clippedSamples:clipped};
}
export function pcmWave(samples,rate=RATE) {
  const count=samples[0].length,channels=samples.length;if(channels<1||channels>2||samples.some(c=>c.length!==count))throw Error('Invalid channel layout');
  const data=Buffer.alloc(44+count*channels*2);data.write('RIFF',0);data.writeUInt32LE(data.length-8,4);data.write('WAVEfmt ',8);data.writeUInt32LE(16,16);data.writeUInt16LE(1,20);data.writeUInt16LE(channels,22);data.writeUInt32LE(rate,24);data.writeUInt32LE(rate*channels*2,28);data.writeUInt16LE(channels*2,32);data.writeUInt16LE(16,34);data.write('data',36);data.writeUInt32LE(data.length-44,40);
  let offset=44;for(let i=0;i<count;i++)for(const c of samples) { if(!Number.isFinite(c[i]))throw Error('Invalid sample');data.writeInt16LE(Math.round(clamp(c[i],-1,1)*32767),offset);offset+=2; }return data;
}
export async function saveAudio(path,result,{stems=false}={}) {
  path=resolve(path);if(!path.toLowerCase().endsWith('.wav'))throw Error('Output must end in .wav');
  const files=[{path,data:pcmWave(result.samples,result.rate)}];
  if(stems&&result.stems)for(const [name,samples] of Object.entries(result.stems))files.push({path:path.replace(/\.wav$/i,'-'+name+'.wav'),data:pcmWave(samples,result.rate)});
  const metadata={...measure(result.samples,result.rate),kind:result.kind,mood:result.mood,style:result.style,composition:result.composition,bpm:result.bpm,bars:result.bars,seed:result.seed,variant:result.variant,loop:result.loop,license:'MIT',generator:'Syka audio-studio',stems:files.slice(1).map(f=>f.path.split(/[\\/]/).pop())};
  files.push({path:path.replace(/\.wav$/i,'.json'),data:JSON.stringify(metadata,null,2)+'\n'});
  for(const file of files) {try {await access(file.path);}catch(error){if(error.code==='ENOENT')continue;throw error;}throw Error('Refusing to overwrite '+file.path);}
  await mkdir(dirname(path),{recursive:true});for(const file of files)await writeFile(file.path,file.data,{flag:'wx'});return {path,...metadata};
}
async function main() {
  const args={};for(let i=2;i<process.argv.length;i++) {const key=process.argv[i];if(['--loop','--stems'].includes(key)){args[key.slice(2)]=true;continue;}if(!key.startsWith('--')||!process.argv[i+1]||process.argv[i+1].startsWith('--'))throw Error('Expected --option value');args[key.slice(2)]=process.argv[++i];}
  const allowed=['kind','mood','style','harmony','bpm','bars','seed','variant','duration','peak-db','output','loop','stems','moments'];if(Object.keys(args).some(k=>!allowed.includes(k))||!args.output||!args.kind)throw Error('Use --kind pop|whoosh|music --output file.wav, optionally --style editorial|ambient|pulse|lofi|cinematic|bright --duration 12 --bpm 96 --bars 8 --seed 7 --loop --stems --moments JSON (e.g. [{"t":2,"kind":"drop"},{"t":15.5,"kind":"end"}])');
  const number=key=>args[key]===undefined?undefined:Number(args[key]);
  const result=args.kind==='music'?synthMusic({mood:args.mood,style:args.style,harmony:args.harmony,duration:number('duration'),bpm:number('bpm'),bars:number('bars'),seed:number('seed'),loop:!!args.loop,peakDb:number('peak-db'),moments:args.moments===undefined?undefined:JSON.parse(args.moments)}):synthEffect({kind:args.kind,duration:number('duration'),variant:number('variant'),seed:number('seed'),peakDb:number('peak-db')});
  console.log(JSON.stringify(await saveAudio(args.output,result,{stems:!!args.stems})));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href)main().catch(error=>{console.error(error.message);process.exitCode=1;});
