import type { Item } from '@diffusionstudio/agent-chat';
import type { MascotActivity } from '@/lib/syka-mascot';
import type {NoticeKind} from '../../../../packages/agent-chat/src/notifications';
import { isUsageLimitText, type MascotSignals } from './mascot-signals';
import { mascotPlaceForTool } from './mascot-journey';

/** A question needs you; a block or a sign-in needs your help; the rest is just news. */
export function noticeMascotActivity(kind:NoticeKind):MascotActivity {
  return kind==='question'?'question':kind==='blocked'||kind==='auth'?'blocked':'notification';
}

/** A generic shell/file change isn't proof of an edit in the native timeline. */
export function mascotTimelineTool(items:readonly Item[],running:boolean) {
  if(!running)return undefined;
  const start=items.findLastIndex(item=>item.kind==='user')+1;
  return items.slice(start).findLast(item=>item.kind==='tool'&&item.status==='running'
    && ['syka_edit_source','syka_undo_source','syka_redo_source','source_update','source_create']
      .includes(item.name.replace(/^.*__/,'').toLowerCase()));
}

/** The running tool of this turn that sends the mascot somewhere (timeline, preview, export, undo). */
export function mascotTravelTool(items:readonly Item[],running:boolean) {
  if(!running)return undefined;
  const start=items.findLastIndex(item=>item.kind==='user')+1;
  for(let i=items.length-1;i>=start;i--){
    const item=items[i]!;
    if(item.kind!=='tool'||item.status!=='running')continue;
    const place=mascotPlaceForTool(item.name,item.detail??'');
    if(place)return {id:item.id,place};
  }
}

/** Tools whose only job is to look something up on the web. */
const SEARCH_TOOLS=['websearch','web_search','webfetch','web_fetch','google_search','search_query'];
/** Failures in one turn before the mascot loses its patience. */
export const FRUSTRATED_FAILURES=3;

/** Only explicit tool names from the current turn select a specialized gesture.
 * Prompt/reasoning/output text cannot pretend that an operation is running. `signals` are the other
 * things the chat knows: the microphone, the draft, the clock and the provider's usage. */
export function mascotActivity(items: readonly Item[], running: boolean, waiting: boolean, signals: MascotSignals = {}): MascotActivity {
  if (waiting) return 'question';
  if (signals.listening) return 'listening';
  const start = items.findLastIndex(item => item.kind === 'user') + 1;
  const turn = items.slice(start);
  if (!running) {
    const last = turn.at(-1);
    if (last?.kind === 'notice' && last.level === 'error') return isUsageLimitText(`${last.text}`) ? 'usage' : 'error';
    if (signals.usageLow) return 'usage';
    if (signals.typingLong) return 'waiting';
    // A turn that ended after several failed tools is not a happy one: it stays furious for the moment it would have celebrated.
    if (signals.justFinished) return turn.filter(item => item.kind === 'tool' && item.status === 'failed').length >= FRUSTRATED_FAILURES ? 'frustrated' : 'ready';
    if (signals.sleepy) return 'sleeping';
    return 'idle';
  }
  if (turn.filter(item => item.kind === 'tool' && item.status === 'failed').length >= FRUSTRATED_FAILURES) return 'frustrated';
  if (signals.slow) return 'impatient';
  const tool = turn.findLast(item => item.kind === 'tool' && item.status === 'running');
  if (tool?.kind !== 'tool') return 'thinking';
  const name = tool.name.replace(/^.*__/, '').toLowerCase();
  if (SEARCH_TOOLS.includes(name)) return 'searching';
  if (['media_transcribe', 'syka_read_transcript', 'captions_create', 'captions_update'].includes(name)) return 'captions';
  if (['syka_audio_analyze', 'syka_audio_enhance', 'audio_analyze', 'audio_mix', 'syka_local_audio'].includes(name)) return 'audio';
  if (['syka_motion_review', 'syka_audio_review', 'check', 'capture', 'gate', 'syka_check', 'syka_capture', 'syka_gate'].includes(name)) return 'review';
  if (['syka_edit_source', 'syka_undo_source', 'syka_redo_source', 'apply_patch', 'filechange', 'source_update', 'source_create'].includes(name)) return 'editing';
  return 'thinking';
}
