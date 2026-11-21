/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// A Markdown editor for the memory's notes: CodeMirror 6 (MIT), the engine Obsidian's own editor is built on, in
// a small adapter for this app's Solid version.

import { onCleanup, onMount } from "solid-js";
import { EditorState } from "@codemirror/state";
import { EditorView, keymap, drawSelection, highlightActiveLine } from "@codemirror/view";
import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import { markdown } from "@codemirror/lang-markdown";
import { syntaxHighlighting, defaultHighlightStyle } from "@codemirror/language";

export function NoteEditor(props: { value: string; onChange: (value: string) => void; onSave: () => void }) {
  let host!: HTMLDivElement;
  let view: EditorView | undefined;
  onMount(() => {
    view = new EditorView({
      parent: host,
      state: EditorState.create({
        doc: props.value,
        extensions: [
          history(), drawSelection(), highlightActiveLine(), EditorView.lineWrapping,
          markdown(), syntaxHighlighting(defaultHighlightStyle, { fallback: true }),
          keymap.of([{ key: "Mod-s", preventDefault: true, run: () => { props.onSave(); return true; } }, indentWithTab, ...defaultKeymap, ...historyKeymap]),
          EditorView.updateListener.of(update => { if (update.docChanged) props.onChange(update.state.doc.toString()); }),
          EditorView.theme({ "&": { height: "100%", fontSize: "13px" }, ".cm-content": { fontFamily: "var(--font-mono, monospace)", padding: "12px 0" }, ".cm-scroller": { overflow: "auto" } }),
        ],
      }),
    });
    view.focus();
  });
  onCleanup(() => view?.destroy());
  return <div ref={host} class="syka-memoria-editor" />;
}
