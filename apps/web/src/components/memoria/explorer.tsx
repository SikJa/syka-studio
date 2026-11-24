/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// The memory's folders as they are on disk, the way Obsidian's file explorer shows a vault: folders that fold,
// notes inside, a toolbar to add notes and folders, sort and fold everything, and a context menu per note.

import { For, Show, createMemo, createSignal, onCleanup, onMount, type JSX } from "solid-js";
import type { MemoriaNota } from "@desktop/syka-memoria-contract";

const ICONS: Record<string, string> = {
  "new-note": "M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M12 11v6M9 14h6",
  "new-folder": "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM12 10v6M9 13h6",
  sort: "M7 4v16M4 17l3 3 3-3M17 20V4M14 7l3-3 3 3",
  fold: "M7 15l5-5 5 5M7 20l5-5 5 5",
  chevron: "M9 6l6 6-6 6",
  folder: "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",
  note: "M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5",
  files: "M4 6a2 2 0 0 1 2-2h3l2 2h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4",
  graph: "M6 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM12 21a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM7.6 6l8.8 1.5M7 6.8l4.2 10.4M17.2 8.8l-4.4 8.4",
  inbox: "M4 13l2.5-7h11L20 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM4 13h4l1.5 2.5h5L16 13h4",
  health: "M3 12h4l2-5 4 10 2-5h6",
  more: "M5 12h.01M12 12h.01M19 12h.01",
  "panel-left": "M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM9 5v14",
  "panel-right": "M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM15 5v14",
};
export function MemoriaIcon(props: { name: string; class?: string }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" class={props.class ?? "syka-memoria-icon"} aria-hidden="true"><path d={ICONS[props.name] ?? ICONS.note} /></svg>;
}

type Sort = "nombre" | "nombre-desc" | "reciente";
type Folder = { name: string; path: string; folders: Folder[]; notes: MemoriaNota[] };
const SORT_LABEL: Record<Sort, string> = { nombre: "Nombre (A a Z)", "nombre-desc": "Nombre (Z a A)", reciente: "Modificadas recientemente" };
const stored = <T,>(key: string, fallback: T): T => { try { const value = localStorage.getItem(key); return value ? JSON.parse(value) as T : fallback; } catch { return fallback; } };

/** The notes in a folder and every folder inside it. */
const countNotes = (folder: Folder): number => folder.notes.length + folder.folders.reduce((sum, inner) => sum + countNotes(inner), 0);

function buildTree(notes: MemoriaNota[], folders: string[], sort: Sort): Folder {
  const root: Folder = { name: "", path: "", folders: [], notes: [] };
  const folderAt = (path: string): Folder => {
    if (!path) return root;
    const parent = folderAt(path.split("/").slice(0, -1).join("/"));
    let folder = parent.folders.find(entry => entry.path === path);
    if (!folder) { folder = { name: path.split("/").pop()!, path, folders: [], notes: [] }; parent.folders.push(folder); }
    return folder;
  };
  for (const path of folders) folderAt(path);
  for (const note of notes) folderAt(note.path.split("/").slice(0, -1).join("/")).notes.push(note);
  const byName = (a: string, b: string) => a.localeCompare(b, "es", { numeric: true, sensitivity: "base" });
  const order = (folder: Folder) => {
    folder.folders.sort((a, b) => sort === "nombre-desc" ? byName(b.name, a.name) : byName(a.name, b.name));
    folder.notes.sort((a, b) => sort === "reciente" ? (b.updated ?? "").localeCompare(a.updated ?? "") || byName(a.title, b.title)
      : sort === "nombre-desc" ? byName(b.title, a.title) : byName(a.title, b.title));
    folder.folders.forEach(order);
  };
  order(root);
  return root;
}

export type ExplorerActions = {
  open(path: string): void;
  createNote(folder: string, title: string): Promise<void>;
  createFolder(parent: string, name: string): Promise<void>;
  rename(path: string, title: string): Promise<void>;
  trash(path: string): Promise<void>;
  reveal(path: string): void;
  obsidian?: (path: string) => void;
};

export function MemoriaExplorer(props: { notas: MemoriaNota[]; carpetas: string[]; actual: string | null; actions: ExplorerActions }) {
  const [sort, setSort] = createSignal<Sort>(stored("syka.memoria.sort", "nombre"));
  const [closed, setClosed] = createSignal<Set<string>>(new Set(stored<string[]>("syka.memoria.closed", [])));
  const [creating, setCreating] = createSignal<{ kind: "nota" | "carpeta"; parent: string } | null>(null);
  const [renaming, setRenaming] = createSignal<string | null>(null);
  const [menu, setMenu] = createSignal<{ x: number; y: number; path: string; folder: boolean } | null>(null);
  const [sortOpen, setSortOpen] = createSignal(false);
  const tree = createMemo(() => buildTree(props.notas, props.carpetas, sort()));
  const persistClosed = (next: Set<string>) => { setClosed(next); localStorage.setItem("syka.memoria.closed", JSON.stringify([...next])); };
  const toggle = (path: string) => { const next = new Set(closed()); if (next.has(path)) next.delete(path); else next.add(path); persistClosed(next); };
  // New notes and folders go into the folder of the note that is open, as in Obsidian.
  const currentFolder = () => props.actual?.split("/").slice(0, -1).join("/") ?? "";
  // A folder being added to opens first, so the new name field is visible.
  const startCreate = (kind: "nota" | "carpeta", parent: string) => { if (closed().has(parent)) toggle(parent); setCreating({ kind, parent }); };
  const close = () => { setMenu(null); setSortOpen(false); };
  onMount(() => { window.addEventListener("click", close); onCleanup(() => window.removeEventListener("click", close)); });

  const NameInput = (input: { initial: string; depth: number; onSubmit: (value: string) => Promise<void>; onCancel: () => void }) => {
    let field!: HTMLInputElement;
    let done = false;
    onMount(() => { field.focus(); field.select(); });
    const submit = async () => {
      if (done) return;
      const value = field.value.trim();
      if (!value) { done = true; input.onCancel(); return; }
      done = true;
      try { await input.onSubmit(value); } finally { input.onCancel(); }
    };
    return <input ref={field} class="syka-memoria-rename" style={{ "padding-left": `${0.5 + input.depth * 0.9}rem` }} value={input.initial}
      onKeyDown={event => { if (event.key === "Enter") void submit(); if (event.key === "Escape") { done = true; input.onCancel(); } }}
      onBlur={() => void submit()} />;
  };

  const FolderRows = (rows: { folder: Folder; depth: number }): JSX.Element => (
    <>
      <Show when={creating()?.parent === rows.folder.path}>
        <NameInput initial="" depth={rows.depth} onCancel={() => setCreating(null)}
          onSubmit={value => creating()!.kind === "nota" ? props.actions.createNote(rows.folder.path, value) : props.actions.createFolder(rows.folder.path, value)} />
      </Show>
      <For each={rows.folder.folders}>{folder => (
        <>
          <button type="button" class="syka-memoria-row is-folder" style={{ "padding-left": `${0.25 + rows.depth * 0.9}rem` }} onClick={() => toggle(folder.path)}
            onContextMenu={event => { event.preventDefault(); event.stopPropagation(); setMenu({ x: event.clientX, y: event.clientY, path: folder.path, folder: true }); }}>
            <MemoriaIcon name="chevron" class={`syka-memoria-chevron${closed().has(folder.path) ? "" : " is-open"}`} />
            <MemoriaIcon name="folder" class="syka-memoria-row-icon" />
            <span>{folder.name}</span>
            <small class="syka-memoria-count">{countNotes(folder)}</small>
          </button>
          <Show when={!closed().has(folder.path)}><FolderRows folder={folder} depth={rows.depth + 1} /></Show>
        </>
      )}</For>
      <For each={rows.folder.notes}>{note => (
        <Show when={renaming() !== note.path} fallback={<NameInput initial={note.title} depth={rows.depth} onCancel={() => setRenaming(null)} onSubmit={value => props.actions.rename(note.path, value)} />}>
          <button type="button" class="syka-memoria-row" classList={{ "is-active": props.actual === note.path }} style={{ "padding-left": `${1.25 + rows.depth * 0.9}rem` }}
            title={note.summary ?? note.path} onClick={() => props.actions.open(note.path)}
            onContextMenu={event => { event.preventDefault(); event.stopPropagation(); setMenu({ x: event.clientX, y: event.clientY, path: note.path, folder: false }); }}>
            <MemoriaIcon name="note" class="syka-memoria-row-icon" />
            <span>{note.title}</span>
          </button>
        </Show>
      )}</For>
    </>
  );

  return (
    <div class="syka-memoria-explorer">
      <div class="syka-memoria-toolbar">
        <button type="button" title="Nueva nota" aria-label="Nueva nota" onClick={() => startCreate("nota", currentFolder())}><MemoriaIcon name="new-note" /></button>
        <button type="button" title="Nueva carpeta" aria-label="Nueva carpeta" onClick={() => startCreate("carpeta", currentFolder())}><MemoriaIcon name="new-folder" /></button>
        <span class="syka-memoria-toolbar-menu">
          <button type="button" title="Cambiar el orden" aria-label="Cambiar el orden" onClick={event => { event.stopPropagation(); setSortOpen(!sortOpen()); }}><MemoriaIcon name="sort" /></button>
          <Show when={sortOpen()}>
            <div class="syka-memoria-menu is-anchored" onClick={event => event.stopPropagation()}>
              <For each={Object.keys(SORT_LABEL) as Sort[]}>{mode => (
                <button type="button" classList={{ "is-checked": sort() === mode }} onClick={() => { setSort(mode); localStorage.setItem("syka.memoria.sort", JSON.stringify(mode)); setSortOpen(false); }}>{SORT_LABEL[mode]}</button>
              )}</For>
            </div>
          </Show>
        </span>
        <button type="button" title={closed().size ? "Desplegar todo" : "Plegar todo"} aria-label="Plegar o desplegar todo"
          onClick={() => persistClosed(closed().size ? new Set() : new Set(props.carpetas))}><MemoriaIcon name="fold" /></button>
      </div>
      <div class="syka-memoria-rows" onContextMenu={event => { event.preventDefault(); setMenu({ x: event.clientX, y: event.clientY, path: "", folder: true }); }}>
        <FolderRows folder={tree()} depth={0} />
      </div>
      <Show when={menu()}>{open => (
        <div class="syka-memoria-menu" style={{ left: `${open().x}px`, top: `${open().y}px` }} onClick={event => event.stopPropagation()}>
          <Show when={open().folder} fallback={<>
            <button type="button" onClick={() => { setRenaming(open().path); close(); }}>Renombrar</button>
            <button type="button" onClick={() => { props.actions.reveal(open().path); close(); }}>Mostrar en la carpeta</button>
            <Show when={props.actions.obsidian}><button type="button" onClick={() => { props.actions.obsidian!(open().path); close(); }}>Abrir en Obsidian</button></Show>
            <hr />
            <button type="button" class="is-danger" onClick={() => { void props.actions.trash(open().path); close(); }}>Mandar a la Papelera</button>
          </>}>
            <button type="button" onClick={() => { startCreate("nota", open().path); close(); }}>Nueva nota acá</button>
            <button type="button" onClick={() => { startCreate("carpeta", open().path); close(); }}>Nueva carpeta acá</button>
          </Show>
        </div>
      )}</Show>
    </div>
  );
}
