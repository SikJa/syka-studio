/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// The Memory section: the person's vault of notes (rules, formats, crafts, references, styles, brands), the same
// one the agent reads before editing. Notes are read and edited here or in any Markdown editor; rules proposed
// from corrections wait in "Reglas para aprobar" until the person says yes.

import DOMPurify from "dompurify";
import { marked } from "marked";
import { For, Show, createEffect, createMemo, createSignal, onCleanup, onMount } from "solid-js";
import { setMemoriaPendientes } from "./pending";
import { toast } from "somoto";
import { MAIN_CHANNELS } from "@desktop/main-channels";
import type { MemoriaCoincidencia, MemoriaCorreccion, MemoriaGrafo, MemoriaNota, MemoriaPropuesta, MemoriaRequest, MemoriaResponse, MemoriaSalud } from "@desktop/syka-memoria-contract";
import { mainBridge } from "@/lib/ipc";
import { Button } from "@/components/ui/button";
import { NoteEditor } from "./editor";
import { MemoriaGraphView, MemoriaHealthView } from "./grafo";
import { MemoriaExplorer, MemoriaIcon, type ExplorerActions } from "./explorer";
import "./memoria.css";

const call = (request: MemoriaRequest) => mainBridge.call(MAIN_CHANNELS.SYKA_MEMORIA, request) as Promise<MemoriaResponse>;



const KINDS: Record<string, string> = { formato: "Formato", oficio: "Oficio", estilo: "Estilo", marca: "Marca" };
const capital = (text: string) => text.charAt(0).toLocaleUpperCase("es") + text.slice(1);
/** A scope in the person's words. */
function ambitoLegible(ambito: string): string {
  if (ambito === "global") return "Todos los videos";
  const at = ambito.indexOf(":");
  const kind = KINDS[ambito.slice(0, at)];
  return kind ? `${kind} › ${capital(ambito.slice(at + 1))}` : ambito;
}
/** Where an approved rule is written, in words: which note, and when the agent applies it. */
function destino(ambito: string): string {
  if (ambito === "global") return "la nota Reglas, y el agente la aplica en todos tus videos";
  const at = ambito.indexOf(":"), kind = ambito.slice(0, at), name = capital(ambito.slice(at + 1));
  if (kind === "oficio") return `la nota ${name}, y el agente la aplica cada vez que trabaja ese paso`;
  if (kind === "formato") return `la nota ${name}, y el agente la aplica en ese tipo de video`;
  if (kind === "marca") return `la nota de la marca ${name}, y el agente la aplica en sus videos`;
  if (kind === "estilo") return `el estilo ${name}, y el agente la aplica cuando uses ese estilo`;
  return ambitoLegible(ambito);
}

/** Markdown with [[links]] the person can click to open the note; comments meant for the agent stay hidden. */
function renderNote(body: string): string {
  // Block ids (" ^r-7k2m") identify a rule for Syka; Obsidian hides them when reading, and so does this view.
  const text = body.replace(/<!--[\s\S]*?-->/g, "").replace(/[ \t]\^[A-Za-z0-9-]+[ \t]*$/gm, "").replace(/\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|([^\]]+))?\]\]/g,
    (_, target: string, label?: string) => `<a href="#" data-nota="${target.trim().replace(/"/g, "&quot;")}">${(label ?? target).trim()}</a>`);
  return DOMPurify.sanitize(marked.parse(text, { gfm: true, breaks: false, async: false }) as string, { USE_PROFILES: { html: true } });
}

/** A search passage with the words that matched marked, as the index returns them between \u0001 and \u0002. */
function Fragmento(props: { texto: string }) {
  // Read as text, not Markdown: [[links]] show their name, list dashes and rule ids go.
  const text = () => props.texto.replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, "$1").replace(/(^|\n)\s*[-*]\s+/g, "$1").replace(/\s\^[A-Za-z0-9-]+/g, "");
  return <For each={text().split(/(\u0001[^\u0002]*\u0002)/)}>{part => part.startsWith("\u0001") ? <mark>{part.slice(1, -1)}</mark> : <>{part}</>}</For>;
}

/** The search panel: notes by name and by text while the person types, each with where it matched. */
function MemoriaSearch(props: { actual: string | null; onOpen: (path: string) => void }) {
  const [q, setQ] = createSignal("");
  const [hits, setHits] = createSignal<MemoriaCoincidencia[] | null>(null);
  let field!: HTMLInputElement;
  let turn = 0;
  createEffect(() => {
    const text = q().trim();
    const mine = ++turn;
    if (!text) { setHits(null); return; }
    const timer = setTimeout(() => {
      call({ action: "lista", q: text }).then(result => { if (mine === turn) setHits(result.lista ?? []); },
        failure => { if (mine === turn) toast.error("No se pudo buscar", { description: (failure as Error).message }); });
    }, 120);
    onCleanup(() => clearTimeout(timer));
  });
  onMount(() => field.focus());
  const folder = (path: string) => path.split("/").slice(0, -1).join(" › ");
  return (
    <div class="syka-memoria-searchpanel">
      <div class="syka-memoria-search">
        <MemoriaIcon name="search" />
        <input ref={field} type="search" placeholder="Buscar en tus notas…" value={q()} onInput={event => setQ(event.currentTarget.value)}
          onKeyDown={event => { if (event.key === "Enter" && hits()?.[0]) props.onOpen(hits()![0]!.ruta); if (event.key === "Escape") setQ(""); }} aria-label="Buscar en la memoria" />
      </div>
      <Show when={hits()} fallback={<p class="syka-memoria-search-hint">Busca en el nombre y en el texto de tus notas mientras escribís. Es la misma memoria que lee el agente.</p>}>{list => (
        <>
          <p class="syka-memoria-search-hint">{list().length ? `${list().length} ${list().length === 1 ? "nota" : "notas"}` : `Ninguna nota habla de «${q().trim()}».`}</p>
          <div class="syka-memoria-hits">
            <For each={list()}>{hit => (
              <button type="button" class="syka-memoria-hit" classList={{ "is-active": props.actual === hit.ruta }} onClick={() => props.onOpen(hit.ruta)}>
                <span class="syka-memoria-hit-title">{hit.titulo}</span>
                <Show when={folder(hit.ruta) || hit.seccion}><span class="syka-memoria-hit-where">{[folder(hit.ruta), hit.seccion].filter(Boolean).join(" › ")}</span></Show>
                <Show when={hit.fragmento}><span class="syka-memoria-hit-text"><Fragmento texto={hit.fragmento} /></span></Show>
              </button>
            )}</For>
          </div>
        </>
      )}</Show>
    </div>
  );
}

function Propuesta(props: { item: MemoriaPropuesta; busy: boolean; onDone: (pending: MemoriaPropuesta[]) => void }) {
  const [texto, setTexto] = createSignal(props.item.texto);
  const [choque, setChoque] = createSignal<string | null>(null);
  const decidir = async (decision?: "reemplazar" | "quedarme" | "ambas") => {
    try {
      const result = await call({ action: "aprobar", id: props.item.id, texto: texto(), ...(decision ? { decision } : {}) });
      if (result.aprobacion?.estado === "choque") { setChoque(result.aprobacion.choque ?? ""); return; }
      toast.success(result.aprobacion?.estado === "conservada" ? "Te quedaste con la regla que tenías" : "Regla guardada", { description: result.aprobacion?.nota });
      props.onDone(result.pendientes ?? []);
    } catch (error) { toast.error("No se pudo guardar la regla", { description: (error as Error).message }); }
  };
  const descartar = async () => {
    try { props.onDone((await call({ action: "descartar", id: props.item.id })).pendientes ?? []); }
    catch (error) { toast.error("No se pudo descartar", { description: (error as Error).message }); }
  };
  return (
    <article class="syka-memoria-card">
      <span class="syka-memoria-card-kicker">{ambitoLegible(props.item.ambito)}</span>
      <label class="syka-memoria-card-label">Regla propuesta <span>(podés cambiar el texto)</span></label>
      <textarea class="syka-memoria-card-text" value={texto()} rows={2} onInput={event => setTexto(event.currentTarget.value)} aria-label="Texto de la regla" />
      <div class="syka-memoria-why">
        <strong>Por qué te la propongo:</strong> {props.item.por.charAt(0).toLocaleLowerCase("es") + props.item.por.slice(1)}.
        <Show when={props.item.evidencia.some(entry => entry.pedido)}>
          <ul><For each={props.item.evidencia.filter(entry => entry.pedido)}>{entry => (
            <li>«{entry.pedido}»<span> · {entry.fecha}{entry.proyecto ? ` · ${entry.proyecto.split(/[\\/]/).pop()}` : ""}</span></li>
          )}</For></ul>
        </Show>
      </div>
      <p class="syka-memoria-card-meta">Si la guardás, queda escrita en {destino(props.item.ambito)}.</p>
      <Show when={choque()} fallback={
        <div class="syka-memoria-card-actions">
          <Button disabled={props.busy || !texto().trim()} onClick={() => void decidir()}>Guardar como regla</Button>
          <Button variant="ghost" disabled={props.busy} onClick={() => void descartar()}>No, era solo para ese video</Button>
        </div>}>
        <div class="syka-memoria-choque" role="alert">
          <p>Ya tenés una regla parecida: <strong>«{choque()}»</strong>. ¿Cuál queda?</p>
          <div class="syka-memoria-card-actions">
            <Button onClick={() => void decidir("reemplazar")}>Usar la nueva</Button>
            <Button variant="secondary" onClick={() => void decidir("quedarme")}>Quedarme con la que tengo</Button>
            <Button variant="ghost" onClick={() => void decidir("ambas")}>Son distintas: guardar las dos</Button>
          </div>
        </div>
      </Show>
    </article>
  );
}

export function MemoriaView() {
  const [notas, setNotas] = createSignal<MemoriaNota[]>([]);
  const [carpetas, setCarpetas] = createSignal<string[]>([]);
  const [panel, setPanel] = createSignal<"archivos" | "buscar">("archivos");
  const [pendientes, setPendientes] = createSignal<MemoriaPropuesta[]>([]);
  const [historial, setHistorial] = createSignal<MemoriaCorreccion[]>([]);
  createEffect(() => setMemoriaPendientes(pendientes().length));
  const [ruta, setRuta] = createSignal("");
  const [obsidian, setObsidian] = createSignal(false);
  const [vista, setVista] = createSignal<"nota" | "bandeja" | "grafo" | "salud">("nota");
  const [grafo, setGrafo] = createSignal<MemoriaGrafo | null>(null);
  const [salud, setSalud] = createSignal<MemoriaSalud | null>(null);
  // The graph comes from the agent host's Graphify worker; until its first index there is nothing to draw.
  const verGrafo = async () => { setVista("grafo"); try { setGrafo((await call({ action: "grafo" })).grafo ?? null); } catch (failure) { toast.error("No se pudo leer el grafo", { description: (failure as Error).message }); } };
  const verSalud = async () => { setVista("salud"); try { setSalud((await call({ action: "salud" })).salud ?? null); } catch (failure) { toast.error("No se pudo revisar la memoria", { description: (failure as Error).message }); } };
  const [actual, setActual] = createSignal<string | null>(null);
  const [nota, setNota] = createSignal<MemoriaResponse["nota"] | null>(null);
  const [editando, setEditando] = createSignal(false);
  const [borrador, setBorrador] = createSignal("");
  const [enlaces, setEnlaces] = createSignal<string[]>([]);
  const [error, setError] = createSignal<string | null>(null);
  const [busy, setBusy] = createSignal(false);

  const cargar = async () => {
    try {
      const estado = await call({ action: "estado" });
      setNotas(estado.notas ?? []); setCarpetas(estado.carpetas ?? []); setPendientes(estado.pendientes ?? []); setHistorial(estado.historial ?? []); setRuta(estado.ruta ?? ""); setObsidian(!!estado.obsidian); setError(null);
      if (!actual() || !(estado.notas ?? []).some(entry => entry.path === actual())) await abrir((estado.notas ?? []).find(entry => entry.type === "mapa")?.path ?? estado.notas?.[0]?.path ?? null);
    } catch (failure) { setError((failure as Error).message); }
  };
  const abrir = async (path: string | null) => {
    if (editando() && nota() && borrador() !== nota()!.body && !window.confirm("Tenés cambios sin guardar en esta nota. ¿Descartarlos?")) return;
    setEditando(false); setVista("nota"); setActual(path); setNota(null); setEnlaces([]);
    if (!path) return;
    try {
      const [read, links] = await Promise.all([call({ action: "leer", ruta: path }), call({ action: "enlaces", ruta: path }).catch(() => ({ enlaces: [] }))]);
      setNota(read.nota ?? null); setEnlaces(links.enlaces ?? []);
    } catch (failure) { toast.error("No se pudo abrir la nota", { description: (failure as Error).message }); }
  };
  const abrirPorNombre = (name: string) => {
    const lower = name.toLocaleLowerCase("es");
    const found = notas().find(entry => entry.title.toLocaleLowerCase("es") === lower || entry.aliases.some(alias => alias.toLocaleLowerCase("es") === lower));
    if (found) void abrir(found.path); else toast.info(`Todavía no hay una nota «${name}».`);
  };
  const guardar = async () => {
    const current = nota(), path = actual();
    if (!current || !path || busy()) return;
    setBusy(true);
    try {
      await call({ action: "guardar", ruta: path, cuerpo: borrador(), hash: current.hash });
      setEditando(false);
      await abrir(path);
      toast.success("Nota guardada");
    } catch (failure) { toast.error("No se guardó", { description: (failure as Error).message }); }
    finally { setBusy(false); }
  };
  const fail = (title: string) => (failure: unknown) => { toast.error(title, { description: (failure as Error).message }); };
  const explorer: ExplorerActions = {
    open: path => void abrir(path),
    async createNote(folder, title) {
      try { const made = await call({ action: "crear", carpeta: folder, titulo: title, tipo: "nota" }); await cargar(); if (made.creada) await abrir(made.creada); }
      catch (failure) { fail("No se pudo crear la nota")(failure); }
    },
    async createFolder(parent, name) {
      try { await call({ action: "crear-carpeta", padre: parent, nombre: name }); await cargar(); }
      catch (failure) { fail("No se pudo crear la carpeta")(failure); }
    },
    async rename(path, title) {
      try {
        const result = (await call({ action: "renombrar", ruta: path, titulo: title })).renombrada;
        await cargar();
        if (result && actual() === path) await abrir(result.path);
        if (result?.links) toast.success("Nota renombrada", { description: `${result.links} ${result.links === 1 ? "enlace actualizado" : "enlaces actualizados"}` });
      } catch (failure) { fail("No se pudo renombrar")(failure); }
    },
    async trash(path) {
      if (!window.confirm(`¿Mandar «${path.split("/").pop()!.replace(/\.md$/, "")}» a la Papelera? Podés recuperarla desde ahí.`)) return;
      try { await call({ action: "papelera", ruta: path }); if (actual() === path) setActual(null); await cargar(); }
      catch (failure) { fail("No se pudo mandar a la Papelera")(failure); }
    },
    reveal: path => void call({ action: "mostrar", ruta: path }).catch(fail("No se pudo mostrar")),
    get obsidian() { return obsidian() ? (path: string) => void call({ action: "abrir-obsidian", ruta: path }).catch(fail("No se pudo abrir Obsidian")) : undefined; },
  };
  const html = createMemo(() => nota() ? renderNote(nota()!.body) : "");
  const onNoteClick = (event: MouseEvent) => {
    const anchor = (event.target as HTMLElement).closest("a");
    if (!anchor) return;
    event.preventDefault();
    const target = anchor.getAttribute("data-nota");
    if (target) abrirPorNombre(target);
    else if (anchor.href.startsWith("http")) void mainBridge.call(MAIN_CHANNELS.APP_OPEN_EXTERNAL, { url: anchor.href });
  };
  // Proposals arrive from the agent while the section is open: read them again when the window comes back.
  onMount(() => { void cargar(); window.addEventListener("focus", cargar); onCleanup(() => window.removeEventListener("focus", cargar)); });

  return (
    <div class="syka-memoria">
      <aside class="syka-memoria-tree">
        <nav class="syka-memoria-ribbon" aria-label="Memoria">
          <button type="button" title="Archivos" aria-label="Archivos" classList={{ "is-active": panel() === "archivos" }} onClick={() => setPanel("archivos")}><MemoriaIcon name="files" /></button>
          <button type="button" title="Buscar" aria-label="Buscar" classList={{ "is-active": panel() === "buscar" }} onClick={() => setPanel("buscar")}><MemoriaIcon name="search" /></button>
          <button type="button" title="Grafo" aria-label="Grafo" classList={{ "is-active": vista() === "grafo" }} onClick={() => void verGrafo()}><MemoriaIcon name="graph" /></button>
          <button type="button" title="Reglas para aprobar" aria-label="Reglas para aprobar" classList={{ "is-active": vista() === "bandeja" }} onClick={() => { setVista("bandeja"); void cargar(); }}>
            <MemoriaIcon name="inbox" /><Show when={pendientes().length}><span class="syka-memoria-dot">{pendientes().length}</span></Show>
          </button>
          <button type="button" title="Salud de la memoria" aria-label="Salud de la memoria" classList={{ "is-active": vista() === "salud" }} onClick={() => void verSalud()}><MemoriaIcon name="health" /></button>
        </nav>
        <Show when={panel() === "buscar"} fallback={
          <MemoriaExplorer notas={notas()} carpetas={carpetas()} actual={vista() === "nota" ? actual() : null} actions={explorer} />}>
          <MemoriaSearch actual={vista() === "nota" ? actual() : null} onOpen={path => void abrir(path)} />
        </Show>
        <div class="syka-memoria-footer">
          <span class="syka-memoria-vault" title={ruta()}>Memoria</span>
          <button type="button" title="Abrir la carpeta" aria-label="Abrir la carpeta" onClick={() => void call({ action: "abrir-carpeta" })}><MemoriaIcon name="files" /></button>
          <Show when={obsidian()}><button type="button" title="Abrir en Obsidian" aria-label="Abrir en Obsidian" onClick={() => void call({ action: "abrir-obsidian", ...(actual() ? { ruta: actual()! } : {}) })}><MemoriaIcon name="more" /></button></Show>
        </div>
      </aside>

      <main class="syka-memoria-main">
        <Show when={error()}><p class="syka-memoria-error" role="alert">{error()}</p></Show>
        <Show when={vista() === "grafo"}>
          <Show when={grafo()} fallback={<p class="syka-memoria-empty">El grafo todavía se está armando (Graphify indexa la memoria al abrir Syka). Probá de nuevo en un momento.</p>}>{data => (
            <MemoriaGraphView grafo={data()} actual={actual()} onOpen={ruta => void abrir(ruta)} />
          )}</Show>
        </Show>
        <Show when={vista() === "salud"}>
          <Show when={salud()} fallback={<p class="syka-memoria-empty">Todavía no hay datos: Graphify indexa la memoria al abrir Syka.</p>}>{data => (
            <MemoriaHealthView salud={data()} onOpen={ruta => void abrir(ruta)} onCreate={async titulo => {
              try { const made = await call({ action: "crear", carpeta: "", titulo, tipo: "nota" }); await cargar(); toast.success(`Nota «${titulo}» creada`); if (made.creada) await abrir(made.creada); }
              catch (failure) { fail("No se pudo crear la nota")(failure); }
            }} />
          )}</Show>
        </Show>
        <Show when={vista() === "bandeja" || vista() === "nota"}>
        <Show when={vista() === "bandeja"} fallback={
          <Show when={nota()} fallback={<p class="syka-memoria-empty">Elegí una nota.</p>}>{current => (
            <article class="syka-memoria-note">
              <header class="syka-memoria-note-head">
                <div>
                  <h2>{current().meta.title}</h2>
                  <Show when={current().meta.summary}><p>{current().meta.summary}</p></Show>
                </div>
                <div class="syka-memoria-card-actions">
                  <Show when={editando()} fallback={<Button variant="secondary" onClick={() => { setBorrador(current().body); setEditando(true); }}>Editar</Button>}>
                    <Button disabled={busy()} onClick={() => void guardar()}>Guardar</Button>
                    <Button variant="ghost" onClick={() => setEditando(false)}>Cancelar</Button>
                  </Show>
                </div>
              </header>
              <Show when={editando()} fallback={<div class="syka-memoria-render" onClick={onNoteClick} innerHTML={html()} />}>
                <NoteEditor value={current().body} onChange={setBorrador} onSave={() => void guardar()} />
              </Show>
            </article>
          )}</Show>}>
          <section class="syka-memoria-inbox-view">
            <h2>Reglas para aprobar</h2>
            <ol class="syka-memoria-steps">
              <li><strong>Corregís algo</strong> en un video, por ejemplo «subtítulos más cortos».</li>
              <li><strong>Lo volvés a pedir</strong> en otro video: Syka lo nota y te propone una regla acá.</li>
              <li><strong>Si la guardás</strong>, el agente la cumple solo de ahí en adelante. Si no, no se aplica nada.</li>
            </ol>
            <Show when={pendientes().length} fallback={<p class="syka-memoria-empty">Por ahora no hay ninguna esperando. Aparecen cuando repetís un pedido en más de un video.</p>}>
              <For each={pendientes()}>{item => <Propuesta item={item} busy={busy()} onDone={async pending => { setPendientes(pending); await cargar(); }} />}</For>
            </Show>
            <h3 class="syka-memoria-history-title">Lo que fuiste pidiendo</h3>
            <p class="syka-memoria-card-meta">Cada corrección que le pediste al agente en un video queda anotada acá. De esto salen las propuestas: cuando algo se repite en otro video.</p>
            <Show when={historial().length} fallback={<p class="syka-memoria-empty">Todavía no hay correcciones anotadas.</p>}>
              <ul class="syka-memoria-history">
                <For each={historial()}>{row => (
                  <li>
                    <span class="syka-memoria-history-ask">«{row.pedido}»</span>
                    <Show when={row.cambio}><span class="syka-memoria-history-change">{row.cambio}</span></Show>
                    <span class="syka-memoria-history-meta">{[row.fecha, row.proyecto, row.ambito === "este-video" ? "solo ese video" : row.ambito].filter(Boolean).join(" · ")}</span>
                  </li>
                )}</For>
              </ul>
            </Show>
          </section>
        </Show>
        </Show>
      </main>

      <aside class="syka-memoria-side">
        <Show when={vista() === "nota" && nota()}>{current => (
          <>
            <h3>Conexiones</h3>
            <Show when={enlaces().length} fallback={<p class="syka-memoria-card-meta">Sin enlaces.</p>}>
              <For each={enlaces()}>{path => <button type="button" class="syka-memoria-item" onClick={() => void abrir(path)}>{path.split("/").pop()!.replace(/\.md$/, "")}</button>}</For>
            </Show>
            <h3>Propiedades</h3>
            <dl class="syka-memoria-props">
              <Show when={current().meta.type}><dt>Tipo</dt><dd>{current().meta.type}</dd></Show>
              <Show when={current().meta.scope}><dt>Vale para</dt><dd>{ambitoLegible(current().meta.scope!)}</dd></Show>
              <Show when={current().meta.updated}><dt>Actualizada</dt><dd>{current().meta.updated}</dd></Show>
              <Show when={current().meta.aliases.length}><dt>También</dt><dd>{current().meta.aliases.join(", ")}</dd></Show>
            </dl>
            <p class="syka-memoria-path" title={ruta()}>{current().meta.path}</p>
          </>
        )}</Show>
      </aside>
    </div>
  );
}
