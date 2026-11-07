import { Show } from 'solid-js';
import { PreviewIcon } from '@/components/canvas/preview-icon';
import { chatDockReady, chatExpanded, chatFloating, fullscreenChatMount, setChatExpanded, setChatFloating } from './chat-presentation';
import './chat-placement-control.css';
import { Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip';

/** One icon in the header's trailing slot; text remains available to assistive tools. */
export function ChatPlacementButton() {
  return <Tooltip><TooltipTrigger type="button" class="syka-chat-placement-action"
    aria-label={chatFloating() ? 'Acoplar chat' : 'Desacoplar chat'}
    disabled={!!fullscreenChatMount()}
    onClick={() => setChatFloating(!chatFloating())}>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
      stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <Show when={chatFloating()} fallback={<path d="M13 4h4a3 3 0 0 1 3 3v4m-1-6-7 7M9 4H7a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-2" />}>
        <rect x="3" y="4" width="18" height="16" rx="4" />
        <path d="M9 4v16m8-11-3 3 3 3m-3-3h4" />
      </Show>
    </svg>
  </TooltipTrigger><TooltipContent>{chatFloating()?'Acoplar chat':'Desacoplar chat'}</TooltipContent></Tooltip>;
}

/** Â«Chat en grandeÂ»: the same chat over the whole window, and back. */
export function ChatExpandButton() {
  const label = () => chatExpanded() ? 'Volver al panel' : 'Chat en grande';
  return <Tooltip><TooltipTrigger type="button" class="syka-chat-placement-action"
    aria-label={label()} aria-pressed={chatExpanded()}
    disabled={!!fullscreenChatMount()}
    onClick={() => setChatExpanded(!chatExpanded())}>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
      stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <Show when={chatExpanded()} fallback={<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />}>
        <path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7" />
      </Show>
    </svg>
  </TooltipTrigger><TooltipContent>{label()}</TooltipContent></Tooltip>;
}

/** The drag cue owns a temporary row, never an overlay on the conversation. */
export function ChatPlacementControl() {
  return <Show when={!fullscreenChatMount()}>
    <div class="syka-chat-placement-row" data-dock-ready={chatDockReady()}>
      <div class="syka-chat-dock-feedback t-panel-slide" data-open={chatDockReady()}
        role="status" aria-hidden={!chatDockReady()}>
        <PreviewIcon name="dock" />
        <span>Soltá para fijar el chat</span>
      </div>
    </div>
  </Show>;
}
