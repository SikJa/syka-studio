import { createEffect, createMemo, createSignal, on, onCleanup, onMount, Show } from 'solid-js';
import { Portal } from 'solid-js/web';
import { SykaChatOrb } from './mirel-messages';
import { pulseOrb } from '@/lib/orb-motion';
import type {MascotActivity} from '@/lib/syka-mascot';
import {mascotPrefs,onMascotPrefsChange,updateMascotPrefs} from '@/lib/mascot/prefs';
import {MascotMotion,routeBack,routeTo} from '@/lib/mascot/motion';
import {createTrail,type TrailPainter} from '@/lib/mascot/trail';
import {playBlip,playWhoosh} from '@/lib/mascot/sound';
import {parseColor} from '@/lib/appearance/color';
import {ContextMenu,ContextMenuCheckboxItem,ContextMenuContent,ContextMenuItem,ContextMenuPortal,ContextMenuTrigger} from '@/components/ui/context-menu';
import {openSettings} from '@/components/settings/state';
import {trackKind,isFreshMascotCue,isMascotTargetVisible,mascotJourneyActivity,placeSlot,referenceMascotSlot,subscribeMascotCues,type MascotCue,type MascotSlot} from './mascot-journey';

const DESTINATIONS:Record<'timeline'|'text'|'video'|'audio'|'captions'|'preview'|'export'|'exporting'|'undo',string>={
  // The timeline reserves its own slot, so the mascot never sits on a tool; the others are the places the editor already marks for its tour.
  timeline:'[data-syka-mascot-target="timeline"]',text:'[data-syka-mascot-target="timeline"]',video:'[data-syka-mascot-target="timeline"]',audio:'[data-syka-mascot-target="timeline"]',captions:'[data-syka-mascot-target="timeline"]',preview:'.syka-preview-surface',export:'[data-tour-target="export"]',exporting:'[data-tour-target="export"]',undo:'[data-tour-target="undo"]',
};
const ACTION_MS=1400,STAY_MAX_MS=20000;
/** The progress card the editor shows while it renders a video. */
const exportCard=():HTMLElement|undefined=>{
  const title=[...document.querySelectorAll<HTMLElement>('h1,h2,h3,p,div,span')].find(e=>e.children.length===0&&e.textContent?.trim()==='Exportando composición');
  if(!title)return undefined;
  // The card itself, not the full-screen overlay around it: the largest ancestor that still looks like a card.
  let card:HTMLElement=title;
  for(let node:HTMLElement|null=title.parentElement;node&&node!==document.body;node=node.parentElement){
    const rect=node.getBoundingClientRect();
    if(rect.width>760||rect.height>innerHeight*.92)break;
    card=node;
  }
  return card;
};
const sleep=(ms:number)=>new Promise<void>(resolve=>setTimeout(resolve,ms));

/** One persistent canvas follows the header/activity anchors without being remounted. */
export function ChatIdentityOrb(props: { working: boolean; paused?: boolean; activity?:MascotActivity; projectId?:string }) {
  let anchor!: HTMLSpanElement;
  let frame: number | undefined;
  let activeTarget: Element | undefined;
  const [travel, setTravel] = createSignal(false);
  const [position, setPosition] = createSignal({ x: 0, y: 0, size: 28, visible: false, zIndex: 55 });
  const orbPaused=createMemo(()=>!!props.paused||!position().visible);
  const [theme, setTheme] = createSignal<string | undefined>();
  const [excursion,setExcursion]=createSignal<MascotActivity|null>(null);
  // How the body is squashed and leaned while it travels, and how visible it is (the portal shrinks it away).
  const [lean,setLean]=createSignal({transform:'',alpha:1});
  let home={x:0,y:0,size:28,visible:false,zIndex:55};
  let journeyRun=0,journeyFrame=0,trail:TrailPainter|null=null;
  const [prefs,setPrefs]=createSignal(mascotPrefs());onCleanup(onMascotPrefsChange(()=>setPrefs(mascotPrefs())));
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const motionReduced=()=>reduced.matches||document.documentElement.dataset.motion==='reduced'||document.documentElement.dataset.sykaMotion==='reduced';
  const measure = () => {
    setTheme(anchor.closest('[data-kb-theme]')?.getAttribute('data-kb-theme') ?? undefined);
    const panel = anchor.closest('.syka-agent-chat');
    const panelRect = panel?.getBoundingClientRect();
    const locate = (target: Element) => {
      const rect = target.getBoundingClientRect();
      let visible = !!panel && !!panelRect?.width && rect.width > 0 && getComputedStyle(panel).visibility !== 'hidden'
        && rect.top >= panelRect!.top && rect.bottom <= panelRect!.bottom
        && isMascotTargetVisible(rect,{width:innerWidth,height:innerHeight});
      // The portal must respect the transcript's clipping. Otherwise a response
      // scrolled underneath the composer leaves its orb floating over the draft.
      for (let parent = target.parentElement; visible && parent && parent !== panel; parent = parent.parentElement) {
        const style = getComputedStyle(parent);
        if (/auto|scroll|hidden|clip/.test(style.overflowY)) {
          const clip = parent.getBoundingClientRect();
          visible = rect.top >= clip.top && rect.bottom <= clip.bottom;
        }
      }
      return { rect, visible };
    };
    let target = props.working
      ? panel?.querySelector('[data-chat-orb-anchor="question"]')
        ?? panel?.querySelector('[data-chat-orb-anchor="activity"]')
        ?? [...(panel?.querySelectorAll('[data-chat-message="assistant"] [data-chat-orb-anchor="response"]') ?? [])].at(-1)
        ?? anchor
      : anchor;
    let found = locate(target);
    // Scrolled out of sight while it works: it waits in the header instead of vanishing.
    if (!found.visible && target !== anchor) { target = anchor; found = locate(target); }
    const { rect, visible } = found;
    if (activeTarget !== target) {
      setTravel(activeTarget !== undefined);
      activeTarget?.removeAttribute('data-orb-active');
      activeTarget = target;
    }
    if (props.working && target !== anchor) target.setAttribute('data-orb-active', 'true');
    else target.removeAttribute('data-orb-active');
    let zIndex = 55;
    for (let parent = panel; parent; parent = parent.parentElement) {
      const value = Number.parseInt(getComputedStyle(parent).zIndex, 10);
      if (Number.isFinite(value)) zIndex = Math.max(zIndex, value + 1);
    }
    // Question cards reserve a larger anchor. Size the same travelling canvas
    // to that slot rather than leaving a 28px orb inside a hero-sized space.
    const size = target.matches('[data-chat-orb-anchor="question"], [data-chat-orb-anchor="header"]')
      ? (target as HTMLElement).clientWidth || rect.width
      : target.matches('[data-chat-orb-anchor="activity"]') ? 28 : 40;
    home={ x: rect.left + rect.width / 2 - size / 2, y: rect.top + rect.height / 2 - size / 2, size, visible:visible&&!document.hidden, zIndex };
    if(!journeyFrame)setPosition(home);
  };
  // The chat changes constantly while it streams; measuring on every change costs layout reads each time.
  // Page changes are measured at most ~11 times a second; dragging a panel measures every frame.
  let lastMeasure = 0, later: ReturnType<typeof setTimeout> | undefined;
  const schedule = (now = false) => {
    // While a panel is dragged, pointer moves come faster than frames: cancelling the
    // pending frame on each one starved it and the mascot was left behind (Sikora, 2026-11-07).
    // A frame already on its way measures the latest layout anyway: keep it.
    if (frame !== undefined) return;
    clearTimeout(later);
    const run = () => { frame = requestAnimationFrame(() => { frame = undefined; lastMeasure = performance.now(); measure(); }); };
    const wait = now ? 0 : Math.max(0, lastMeasure + 90 - performance.now());
    if (wait > 0) later = setTimeout(run, wait); else run();
  };
  const trackDrag = (event: PointerEvent) => { if (event.buttons) schedule(true); };
  const endJourney=()=>{
    journeyRun++;cancelAnimationFrame(journeyFrame);journeyFrame=0;
    trail?.dispose();trail=null;
    setExcursion(null);setLean({transform:'',alpha:1});setTravel(false);measure();
  };
  const destination=(cue:MascotCue):MascotSlot|undefined=>{
    const view={width:innerWidth,height:innerHeight};
    if(cue.kind==='reference'){
      if(!isMascotTargetVisible(cue.origin,view))return;
      const obstacles=[...document.querySelectorAll<HTMLElement>('button,a,input,textarea,select,label,[role=menuitem],[role=dialog],.syka-resource-card,.syka-resource-reference,.quick-bubble')]
        .filter(element=>!element.matches('.syka-shared-chat-orb')&&!element.closest('[inert]'))
        .map(element=>element.getBoundingClientRect())
        .filter(block=>block.width>0&&block.height>0&&block.right>cue.origin.x-100&&block.left<cue.origin.x+cue.origin.width+100&&block.bottom>cue.origin.y-100&&block.top<cue.origin.y+cue.origin.height+100);
      return referenceMascotSlot(cue.origin,view,obstacles);
    }
    // Work on a track goes to that track's row; with no such row it goes to the timeline dock.
    const wanted=cue.kind==='captions'?'text':cue.kind;
    const row=cue.kind==='text'||cue.kind==='video'||cue.kind==='audio'||cue.kind==='captions'
      ?[...document.querySelectorAll<HTMLElement>('[data-layer-row]')].find(r=>trackKind(r.innerText)===wanted&&r.getBoundingClientRect().height>0)
      :undefined;
    const node=cue.kind==='exporting'?exportCard():row??document.querySelector<HTMLElement>(DESTINATIONS[cue.kind]);
    const rect=node?.getBoundingClientRect();
    if(!node||!rect||rect.width<=0||rect.height<=0||getComputedStyle(node).visibility==='hidden')return;
    for(let p=node.parentElement;p;p=p.parentElement){
      if(/auto|scroll|hidden|clip/.test(getComputedStyle(p).overflowX)){
        const clip=p.getBoundingClientRect();if(rect.x<clip.left||rect.x+rect.width>clip.right)return;
      }
    }
    const slot=placeSlot(row||cue.kind==='exporting'?cue.kind:'timeline',rect);
    // Body, hands and prop all fit inside the slot, and the slot is inside the window.
    return {x:Math.min(innerWidth-slot.size,Math.max(0,slot.x)),y:Math.min(innerHeight-slot.size,Math.max(0,slot.y)),size:slot.size};
  };
  const startJourney=(cue:MascotCue)=>{
    const settings=mascotPrefs();if(!settings.enabled||settings.travel==='home'||journeyFrame)return;
    if(!isFreshMascotCue(cue,props.projectId??''))return;
    if(props.activity==='question'||props.paused||motionReduced()||document.hidden)return;
    const slot=destination(cue);measure();if(!slot||!home.visible)return;
    void runJourney(cue,slot,settings);
  };
  /** Out, work, and back: with a spring (or the chosen movement), a trail only while it moves, and the other side of the screen when the place is far. */
  const runJourney=async(cue:MascotCue,slot:MascotSlot,settings:ReturnType<typeof mascotPrefs>)=>{
    const run=++journeyRun,alive=()=>run===journeyRun;
    const centre=(s:{x:number;y:number;size:number})=>({x:s.x+s.size/2,y:s.y+s.size/2});
    const from=centre(position()),target=centre(slot),size=slot.size;
    const motion=new MascotMotion(settings.movement);motion.place(from,position().size);
    const accent=parseColor(getComputedStyle(document.documentElement).getPropertyValue('--primary').trim())??'#008CFF';
    const rgb=[1,3,5].map(i=>parseInt(accent.slice(i,i+2),16)).join(',');
    trail=createTrail(settings.trail,settings.trailIntensity,rgb);
    setTravel(false);setExcursion(mascotJourneyActivity(cue.kind,'outbound',cue.activity));
    let last=performance.now();
    const tick=(now:number)=>{
      journeyFrame=0;if(!alive())return;
      if(document.hidden||motionReduced()||props.paused||props.activity==='question'||cue.projectId!==props.projectId){endJourney();return;}
      const dt=Math.min(.1,(now-last)/1000);last=now;
      for(let n=Math.max(1,Math.ceil(dt/.0166)),i=0;i<n;i++)motion.step(dt/n);
      const p=motion.pose,s=Math.max(8,p.size);
      setPosition({...home,x:p.x-s/2,y:p.y-s/2,size:s});
      setLean({alpha:p.alpha,transform:`rotate(${p.angle}rad) scale(${1+p.stretch},${1-p.stretch*.5}) rotate(${-p.angle}rad) scale(${1+p.squash*.5},${1-p.squash})`});
      trail?.update(p.x,p.y,s,p.speed,dt,document.querySelector<HTMLCanvasElement>('.syka-shared-chat-orb canvas'));
      journeyFrame=requestAnimationFrame(tick);
    };
    journeyFrame=requestAnimationFrame(tick);
    const go=async(point:{x:number;y:number},to:number)=>{
      if(Math.hypot(point.x-motion.x,point.y-motion.y)>160)playWhoosh();
      await motion.moveTo(point,to);
    };
    const away=routeTo(from,target,{width:innerWidth});
    for(const[i,stop] of away.via.entries()){await go(stop,size);if(!alive())return;if(i===0&&away.via[1])motion.place(away.via[1],size);}
    await go(target,size);if(!alive())return;
    setExcursion(mascotJourneyActivity(cue.kind,'action',cue.activity));
    await sleep(ACTION_MS);if(!alive())return;
    // It stays while the tool is still working there.
    for(let waited=0;cue.done&&!cue.done()&&waited<(cue.stayMax??STAY_MAX_MS)&&alive();waited+=200)await sleep(200);
    if(!alive())return;
    // Some work continues somewhere else (the export goes on in its progress card).
    const follow=cue.next?.();
    const where=follow&&destination(follow);
    if(follow&&where){
      const spot=centre(where);
      await go(spot,where.size);if(!alive())return;
      setExcursion(mascotJourneyActivity(follow.kind,'action',follow.activity));
      for(let waited=0;follow.done&&!follow.done()&&waited<(follow.stayMax??STAY_MAX_MS)&&alive();waited+=200)await sleep(200);
      if(!alive())return;
      target.x=spot.x;target.y=spot.y;
    }
    setExcursion(mascotJourneyActivity(cue.kind,'return',cue.activity));
    measure();const base=centre(home);
    const back=routeBack(target,base,{width:innerWidth});
    for(const[i,stop] of back.entries()){await go(stop,size);if(!alive())return;if(i===0&&back[1])motion.place(back[1],size);}
    await go(base,home.size);if(!alive())return;
    // The chat keeps moving while it travels: if its place shifted meanwhile, go to where it is now.
    measure();const now=centre(home);
    if(Math.hypot(now.x-motion.x,now.y-motion.y)>12){await go(now,home.size);if(!alive())return;}
    endJourney();
  };
  // The transcript scrolls by itself while the agent writes: that must not cut a journey short. Only a resized window does.
  const trackScroll = () => { if(!journeyFrame)setTravel(false);schedule(); };
  const trackLayout = () => { if(journeyFrame)endJourney();setTravel(false);schedule(); };
  const trackVisibility=()=>{if(document.hidden||motionReduced())endJourney();setTravel(false);schedule();};
  onMount(() => {
    const panel = anchor.closest('.syka-agent-chat');
    const resize = new ResizeObserver(() => schedule());
    const mutations = new MutationObserver(() => schedule());
    const themeChanges = new MutationObserver(() => schedule());
    themeChanges.observe(document.documentElement, { attributes: true, subtree: true, attributeFilter: ['data-kb-theme','data-motion','data-syka-motion'] });
    if (panel) {
      resize.observe(panel);
      mutations.observe(panel, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'class'] });
      panel.addEventListener('scroll', trackScroll, true);
    }
    window.addEventListener('resize', trackLayout);
    window.addEventListener('focus', trackVisibility);
    document.addEventListener('visibilitychange', trackVisibility);
    window.addEventListener('pointermove', trackDrag, { passive: true });
    reduced.addEventListener('change',trackVisibility);
    measure();
    const offCues=subscribeMascotCues(startJourney);
    // Exporting is the person's own action: the mascot goes to the button too.
    const exporting=(event:MouseEvent)=>{if((event.target as Element|null)?.closest('[data-tour-target="export"]')){
      // To the button while the save window is open; once the render starts, to its progress card, and it stays until it ends.
      const at=Date.now(),id=props.projectId??'';
      startJourney({id:-1,projectId:id,createdAt:at,kind:'export',done:()=>!!exportCard()||Date.now()-at>120000,stayMax:120000,
        next:()=>exportCard()?{id:-2,projectId:id,createdAt:Date.now(),kind:'exporting',done:()=>!exportCard(),stayMax:30*60000}:undefined});
    }};
    document.addEventListener('click',exporting,true);
    onCleanup(() => {
      resize.disconnect(); mutations.disconnect(); themeChanges.disconnect();
      panel?.removeEventListener('scroll', trackScroll, true);
      window.removeEventListener('resize', trackLayout);
      window.removeEventListener('focus', trackVisibility);
      document.removeEventListener('visibilitychange', trackVisibility);
      window.removeEventListener('pointermove', trackDrag);
      reduced.removeEventListener('change',trackVisibility);offCues();document.removeEventListener('click',exporting,true);journeyRun++;cancelAnimationFrame(journeyFrame);trail?.dispose();
      if (frame !== undefined) cancelAnimationFrame(frame);
      clearTimeout(later);
      activeTarget?.removeAttribute('data-orb-active');
    });
  });
  createEffect(() => {
    props.working;props.activity;
    if(journeyFrame&&(props.activity==='question'||props.paused))endJourney();
    schedule();
  });
  // A failure beeps once, if the person asked for sounds.
  createEffect(on(()=>props.activity,(activity,before)=>{if(activity==='error'&&before!=='error')playBlip();},{defer:true}));
  return <>
    <span ref={anchor} class="syka-orb-anchor" data-chat-orb-anchor="header" aria-hidden="true" />
    <Portal>
      <ContextMenu>
      <ContextMenuTrigger as="button" type="button" class="syka-shared-chat-orb" data-working={props.working} data-travel={travel()} data-excursion={!!excursion()} data-activity={excursion()??props.activity??'idle'} data-kb-theme={theme()} aria-label="Animar orbe de Syka" aria-hidden={!position().visible} tabIndex={position().visible&&!excursion()?0:-1} onClick={event => pulseOrb(event.currentTarget)}
        style={{ '--chat-orb-size': `${position().size}px`, transform: `translate3d(${position().x}px,${position().y}px,0) ${lean().transform}`, opacity: position().visible ? lean().alpha : 0, 'pointer-events':position().visible&&!excursion()?'auto':'none', 'z-index': position().zIndex }}>
        <SykaChatOrb working={props.working && !props.paused} paused={orbPaused()} activity={excursion()??props.activity} />
      </ContextMenuTrigger>
      <ContextMenuPortal><ContextMenuContent class="syka-chat-placement-menu" aria-label="Mascota">
        <Show when={prefs().enabled} fallback={<ContextMenuItem onSelect={()=>updateMascotPrefs({enabled:true})}>Revivir a la mascota</ContextMenuItem>}>
          <ContextMenuItem onSelect={()=>updateMascotPrefs({enabled:false})}>Matar a la mascota</ContextMenuItem>
          <ContextMenuCheckboxItem checked={prefs().travel==='always'} onChange={on=>updateMascotPrefs({travel:on?'always':'home'})}>Viajar por la pantalla</ContextMenuCheckboxItem>
        </Show>
        <ContextMenuItem onSelect={()=>openSettings('mascot')}>Ajustes de la mascota…</ContextMenuItem>
      </ContextMenuContent></ContextMenuPortal>
      </ContextMenu>
    </Portal>
  </>;
}
