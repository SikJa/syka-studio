/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// The messages, top-anchored like a document and pinned to the bottom once
// they overflow: the end of the streaming text stays right above the
// composer, a wheel-up lets go, scrolling back near the bottom pins again.

import { For, Show, createEffect, createSignal, createMemo, on, onCleanup, onMount } from "solid-js";

import type { Item } from "@diffusionstudio/agent-chat";

import { ChatItem } from "./items";
import { TurnActivity } from "./turn-activity";
import { createStickToBottom } from "./stick-to-bottom";
import { transcriptPresentation } from './transcript-visibility';
import { turnTraces } from './thinking-entries';
import { MirelThinking } from './mirel-messages';
import { answerView } from './answer-sources';
import { isWebItem } from '@/mirel-chat/features/agents/web-search/web-search-items';
import { createElement } from 'react';
import { createRoot } from '@/lib/react-root';
import { MessageRail, RailWindow, messageAnchorId } from '@/mirel-chat/features/agents/proximity/MessageRail';

type TranscriptProps = {
  items: Item[];
  /** Bumped by the panel after every send, to pin the view to the end. */
  sendCount: number;
  /** Changes with the chat, so a newly opened one starts at its end. */
  chatKey: string;
  /** A turn is running: the last item is where the agent is right now. */
  running: boolean;
  /** The turn is paused on a question: the card below is the affordance, not a loader. */
  waiting: boolean;
};

/** Messages mounted at a time when a chat opens, and per «Ver anteriores». */
const PAGE = 60;

export function Transcript(props: TranscriptProps) {
  const [scrollEl, setScrollEl] = createSignal<HTMLDivElement>();
  const stick = createStickToBottom(scrollEl, { initial: "instant" });
  const byId=createMemo(()=>new Map(props.items.map(item=>[item.id,item])));
  const presentation = createMemo(() => transcriptPresentation(props.items, props.running || props.waiting));
  // Each finished turn keeps its steps folded before its answer, as in Syka Code.
  const traces = createMemo(() => turnTraces(props.items, new Set(presentation().messages.map(item => item.id)), props.running || props.waiting));
  // A long chat opens with its latest messages only: each message is its own
  // React root with Markdown, and mounting hundreds at once stalls the panel.
  const [shown, setShown] = createSignal(PAGE);
  const hidden = () => Math.max(0, presentation().messages.length - shown());
  // Ids only change when messages come or go, so <For> keeps every row in place.
  const visibleIds = createMemo(() => presentation().messages.slice(-shown()).map(item => item.id), undefined, { equals: (a, b) => a.length === b.length && a.every((id, index) => id === b[index]) });
  const showEarlier = () => {
    const element = scrollEl();
    const before = element ? element.scrollHeight - element.scrollTop : 0;
    setShown(count => count + PAGE);
    // Keep the message the person was reading in the same place.
    queueMicrotask(() => requestAnimationFrame(() => { if (element) element.scrollTop = element.scrollHeight - before; }));
  };
  const responding = () => {
    const start = props.items.findLastIndex(item => item.kind === 'user');
    return props.items.slice(start + 1).some(item => item.kind === 'assistant' && item.phase === 'final');
  };

  const pin = () => {
    // A chat opens at its end, with no scroll to watch
    const element = scrollEl();
    if (!element) return;
    element.scrollTop = element.scrollHeight;
    stick.scrollToBottom({ animation: "instant" });
  };

  createEffect(on(() => props.sendCount, (count) => count > 0 && stick.scrollToBottom(), { defer: true }));
  createEffect(on([() => props.chatKey, () => props.items.length > 0], pin));
  createEffect(on(() => props.chatKey, () => setShown(PAGE), { defer: true }));

  // Syka Code's message rail, in the chat's left margin: one dash per message,
  // a preview with a bookmark on hover; a message beyond «Ver anteriores» is shown first.
  const railItems = createMemo(() => presentation().messages);
  const reveal = (id: string) => { setShown(presentation().messages.length); return document.getElementById(messageAnchorId(id)); };

  return (
    <div class="syka-chat-rail-host relative flex min-h-0 flex-1 flex-col" data-rail={railItems().filter(item => item.kind === 'user' || item.kind === 'assistant').length > 1 ? '' : undefined}>
    <div ref={setScrollEl} tabIndex={0} aria-label="Mensajes del chat" class="syka-chat-transcript min-h-0 flex-1 overflow-y-auto overflow-x-hidden">
      <div class="syka-chat-transcript-content flex flex-col gap-2 px-4 pb-2 pt-4">
        <Show when={hidden() > 0}>
          <button type="button" class="syka-chat-earlier self-center rounded-full px-3 py-1 text-xs text-muted-foreground hover:bg-accent hover:text-foreground focus-ring" onClick={showEarlier}>
            {hidden() === 1 ? "Ver 1 mensaje anterior" : `Ver ${Math.min(hidden(), PAGE)} mensajes anteriores`}
          </button>
        </Show>
        <For each={visibleIds()}>
          {(id) => <div id={messageAnchorId(id)} class="flex flex-col gap-2">
            <Show when={traces().get(id)}>{trace => <MirelThinking items={trace()} thinking={false} />}</Show>
            <ChatItem item={answerView(byId().get(id)!, !!traces().get(id)?.some(isWebItem))} />
          </div>}
        </For>
        <Show when={props.waiting || (props.running && !responding())}>
          <TurnActivity items={presentation().activity} waiting={props.waiting} responding={responding()} />
        </Show>
      </div>
    </div>
    <ChatRail chatKey={props.chatKey} items={railItems()} reveal={reveal} />
    </div>
  );
}

function ChatRail(props: { chatKey: string; items: Item[]; reveal: (id: string) => HTMLElement | null }) {
  let host!: HTMLDivElement;
  let root: ReturnType<typeof createRoot> | undefined;
  onMount(() => {
    root = createRoot(host);
    createEffect(() => root!.render(createElement(RailWindow, null, createElement(MessageRail, { threadId: props.chatKey, items: props.items, reveal: props.reveal, className: 'h-auto! py-8' }))));
  });
  onCleanup(() => root?.unmount());
  return <div ref={host} class="syka-chat-rail contents" />;
}
