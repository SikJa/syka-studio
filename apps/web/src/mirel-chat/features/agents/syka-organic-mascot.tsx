/** @jsxImportSource react */
import {useEffect, useRef} from 'react';
import {drawSykaOrbBody, MASCOT_LABELS, mascotState, type MascotActivity, type MascotPointer} from '@/lib/syka-mascot';
import {createMascotRenderer, type MascotRenderer} from '@/lib/mascot/renderer';
import {subscribeMascotFrames} from '@/lib/mascot/scheduler';
import {mascotPrefs, onMascotPrefsChange} from '@/lib/mascot/prefs';
import {DEFAULT_ACCENT, parseColor} from '@/lib/appearance/color';

/** Syka's mascot: the composing orb with a black body that follows its dots and a face for what the agent is doing. */
// eslint-disable-next-line solid/no-destructure -- This is a React island.
export function SykaOrganicMascot({activity, size=36, paused=false, face=true, accent, interactive=true}: {
  activity:MascotActivity; size?:number; paused?:boolean; face?:boolean; accent?:string; interactive?:boolean;
}) {
  const canvas=useRef<HTMLCanvasElement>(null),renderer=useRef<MascotRenderer|null>(null);
  const pointer=useRef<MascotPointer>(null),activityRef=useRef(activity);
  activityRef.current=activity;
  useEffect(()=>{
    const node=canvas.current;if(!node)return;
    const px=Math.min(360,Math.ceil(size*Math.min(2,devicePixelRatio||1)));
    node.width=node.height=px;
    const ctx=node.getContext('2d');if(!ctx)return;
    const media=matchMedia('(prefers-reduced-motion: reduce)');
    const staticMotion=()=>media.matches||paused||(document.documentElement.dataset.motion==='reduced'||document.documentElement.dataset.sykaMotion==='reduced');
    const dark=()=>(document.documentElement.getAttribute('data-kb-theme')??'dark')!=='light';
    // The person's accent is set on the page root. Elements under [data-kb-theme] (like the portaled chat orb) fall back to the stock blue, so the root is read first.
    const accentColor=()=>parseColor(accent??(document.documentElement.style.getPropertyValue('--primary').trim()||getComputedStyle(node).getPropertyValue('--primary').trim()))??DEFAULT_ACCENT;
    const mascot=createMascotRenderer(node);renderer.current=mascot;
    let visible=false,last=0,clock=.6;
    // Dying and coming back are short scenes of their own: the face shows a last X, or a surprised look, before the orb is plain or alive again.
    let scene:{activity:MascotActivity;until:number}|null=null,alive=mascotPrefs().enabled,sceneTimer=0;
    const play=(next:boolean)=>{
      if(next===alive)return;alive=next;
      if(staticMotion()||!visible)return;
      scene={activity:next?'surprised':'error',until:performance.now()+(next?1200:1000)};
      clearTimeout(sceneTimer);sceneTimer=window.setTimeout(()=>{scene=null;sync();},next?1200:1000);
      node.animate(next
        ?[{transform:'scale(.7)',opacity:.4},{transform:'scale(1.12)',opacity:1,offset:.55},{transform:'scale(1)',opacity:1}]
        :[{transform:'scale(1) rotate(0)'},{transform:'scale(1.08) rotate(-7deg)',offset:.2},{transform:'scale(.96) rotate(6deg)',offset:.4},{transform:'scale(.9) rotate(-3deg)',offset:.7},{transform:'scale(1) rotate(0)'}],
        {duration:next?600:900,easing:'cubic-bezier(0.22, 1, 0.36, 1)'});
    };
    const apply=()=>{
      const prefs=mascotPrefs();
      mascot.setAppearance({style:prefs.faceStyle,dot:prefs.dotSize,eyeColor:prefs.eyeColor,accent:accentColor(),dark:dark(),refined:prefs.refined});
      mascot.setDisplaySize(node.getBoundingClientRect().width||size);mascot.setReduced(staticMotion());
    };
    const paint=(now:number)=>{
      const prefs=mascotPrefs();
      if(scene&&face){mascot.setPointer(null);mascot.setState(mascotState(scene.activity));mascot.draw(now);return;}
      if(!prefs.enabled||!face){ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,px,px);drawSykaOrbBody(ctx,px,staticMotion()?.6:clock,dark());return;}
      mascot.setPointer(pointer.current);mascot.setState(mascotState(activityRef.current));mascot.draw(now);
    };
    // It only draws as often as the face needs: asleep it barely moves, idle it breathes, working it is lively.
    // Offscreen, in a hidden window, or in the background (when Settings says to pause there) it does not draw at all.
    // 10 and 20 fps looked laggy (Sikora, 2026-11-07). The canvas is ~100 px, so 30–40 fps costs little;
    // asleep, offscreen or in a hidden window it still draws rarely or not at all.
    const interval=()=>pointer.current?1000/48:({sleeping:1000/10,idle:1000/30,waiting:1000/30,usage:1000/24} as Partial<Record<MascotActivity,number>>)[activityRef.current]??1000/40;
    const running=()=>!staticMotion()&&!document.hidden&&visible&&document.documentElement.dataset.sykaPaused!=='true';
    // All mascots share one loop (see scheduler.ts): it only runs while this one is on screen and awake.
    let stop:(()=>void)|null=null;
    const halt=()=>{stop?.();stop=null;};
    const sync=()=>{
      halt();last=0;apply();paint(performance.now());
      if(running())stop=subscribeMascotFrames(now=>{
        if(!running()){halt();return;}
        if(last)clock+=Math.min(.12,(now-last)/1000);last=now;paint(now);
      },interval);
    };
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();});observer.observe(node);
    const input:HTMLElement=node.closest('button')??node;
    const look=(event:PointerEvent)=>{
      if(event.pointerType==='touch'||staticMotion())return;
      const rect=node.getBoundingClientRect();
      pointer.current={x:(event.clientX-rect.left)/rect.width*2-1,y:(event.clientY-rect.top)/rect.height*2-1};
      node.dataset.interaction='following';if(!stop)paint(performance.now());
    };
    const rest=()=>{pointer.current=null;node.dataset.interaction='rest';paint(performance.now());};
    const focus=()=>{pointer.current={x:0,y:0};node.dataset.interaction='following';paint(performance.now());};
    input.addEventListener('pointerenter',look);input.addEventListener('pointermove',look);
    input.addEventListener('pointerleave',rest);input.addEventListener('pointercancel',rest);
    input.addEventListener('focus',focus);input.addEventListener('blur',rest);
    // The root changes style for many reasons; the mascot only cares about the accent, the theme and motion.
    let seen=`${accentColor()}|${dark()}|${staticMotion()}|${document.documentElement.dataset.sykaPaused}`;
    const appearance=new MutationObserver(()=>{const now=`${accentColor()}|${dark()}|${staticMotion()}|${document.documentElement.dataset.sykaPaused}`;if(now===seen)return;seen=now;sync();});
    appearance.observe(document.documentElement,{attributes:true,attributeFilter:['style','data-kb-theme','data-theme','data-motion','data-syka-motion','data-syka-paused']});
    const prefsOff=onMascotPrefsChange(()=>{play(mascotPrefs().enabled);sync();});
    const resize=new ResizeObserver(sync);resize.observe(node);
    media.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);window.addEventListener('resize',sync);
    window.addEventListener('focus',sync);window.addEventListener('blur',sync);sync();
    return()=>{halt();clearTimeout(sceneTimer);renderer.current=null;resize.disconnect();observer.disconnect();appearance.disconnect();prefsOff();media.removeEventListener('change',sync);document.removeEventListener('visibilitychange',sync);window.removeEventListener('resize',sync);
      window.removeEventListener('focus',sync);window.removeEventListener('blur',sync);
      input.removeEventListener('pointerenter',look);input.removeEventListener('pointermove',look);input.removeEventListener('pointerleave',rest);input.removeEventListener('pointercancel',rest);input.removeEventListener('focus',focus);input.removeEventListener('blur',rest);};
  },[size,paused,face,accent]);
  // A new activity changes the face at once, even while the frame loop is asleep.
  useEffect(()=>{const r=renderer.current;if(!r)return;r.setState(mascotState(activity));if(mascotPrefs().enabled)r.draw(performance.now());},[activity]);
  return <canvas ref={canvas} role="img" tabIndex={face&&interactive?0:undefined} title={interactive?'Pasá el mouse: Syka sigue tu mirada':undefined} aria-label={MASCOT_LABELS[activity]} style={{display:'block',width:size,height:size}}/>;
}
