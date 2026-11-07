/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// «Chat en grande»: the chat panel itself moves over the whole window (below the
// title bar), keeping its header, messages and composer, with the text at
// Syka Code's reading width. It is the same chat: draft and session stay alive.

import { Show, onCleanup, onMount } from 'solid-js';
import { Portal } from 'solid-js/web';
import { chatExpanded, setChatExpanded, setExpandedChatMount } from './chat-presentation';
import './expanded-chat.css';

export function ExpandedChat() {
  return (
    <Show when={chatExpanded()}>
      <Portal>
        <ExpandedSurface />
      </Portal>
    </Show>
  );
}

function ExpandedSurface() {
  let surface!: HTMLDivElement;
  onMount(() => {
    setExpandedChatMount(surface);
    // Escape returns the chat to its place, unless something inside (a menu, a dialog,
    // the composer's own Escape) already handled it.
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      // Only menus and dialogs actually on screen count (some lists stay mounted while hidden).
      const open = [...document.querySelectorAll<HTMLElement>('[role="dialog"], [role="menu"], [role="listbox"]')].some(element => !element.classList.contains('syka-chat-expanded-panel') && element.getClientRects().length > 0 && !element.closest('[aria-hidden="true"], [inert]') && !element.closest('.syka-chat-expanded .syka-chat-transcript'));
      if (open) return;
      setChatExpanded(false);
    };
    window.addEventListener('keydown', onKey);
    onCleanup(() => {
      window.removeEventListener('keydown', onKey);
      setExpandedChatMount(null);
    });
  });
  // As the document reader (Rare UI): the editor dims and blurs behind a centered panel,
  // a little larger than the reader; a click outside the panel puts the chat back.
  return <div class="syka-chat-expanded" onPointerDown={event => { if (event.target === event.currentTarget) setChatExpanded(false); }}>
    <div ref={surface} class="syka-chat-expanded-panel" role="dialog" aria-modal="true" aria-label="Chat en grande" />
  </div>;
}

/** Puts the chat in large and brings a message into view once it is there. */
export function expandChatAt(messageElement?: Element | null) {
  const anchor = messageElement?.closest('[id^="syka-msg-"]')?.id;
  setChatExpanded(true);
  if (!anchor) return;
  // The chat sticks to its end while it resizes: go to the message again once it settled.
  // Only the message list scrolls: scrollIntoView would also shift the surface around it.
  const go = () => {
    const message = document.getElementById(anchor);
    const list = message?.closest<HTMLElement>('.syka-chat-transcript');
    if (!message || !list) return;
    list.scrollTop += message.getBoundingClientRect().top - list.getBoundingClientRect().top - 12;
  };
  requestAnimationFrame(() => requestAnimationFrame(go));
  setTimeout(go, 320);
}
