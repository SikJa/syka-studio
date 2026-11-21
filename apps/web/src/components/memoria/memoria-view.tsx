/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// The Memory section: the person's vault of notes (rules, formats, crafts, references, styles, brands), the same
// one the agent reads before editing. Notes are read and edited here or in any Markdown editor; rules proposed
// from corrections wait in "Reglas para aprobar" until the person says yes.

import DOMPurify from "dompurify";
import { marked } from "marked";
import { For, Show, createMemo, createSignal, onMount } from "solid-js";
import { toast } from "somoto";
import { MAIN_CHANNELS } from "@desktop/main-channels";
import type { MemoriaNota, MemoriaPropuesta, MemoriaRequest, MemoriaResponse } from "@desktop/syka-memoria-contract";
import { mainBridge } from "@/lib/ipc";
import { Button } from "@/components/ui/button";
import { NoteEditor } from "./editor";
import "./memoria.css";

const call = (request: MemoriaRequest) => mainBridge.call(MAIN_CHANNELS.SYKA_MEMORIA, request) as Promise<MemoriaResponse>;

const GROUPS: { title: string; types: string[] }[] = [
  { title: "Empezá acá", types: ["mapa", "ficha", "reglas"] },
  { title: "Formatos", types: ["formato"] },
  { title: "Oficios", types: ["oficio"] },
  { title: "Biblioteca", types: ["indice", "referencia", "estilo"] },
  { title: "Marcas", types: ["marca"] },
  { title: "Para el agente", types: ["lecciones"] },
];
const ORDER = ["mapa", "ficha", "reglas"];

/** A scope in the person's words. */
function ambitoLegible(ambito: string): string {
  if (ambito === "global") return "Todos los videos";
  const [kind, name] = [ambito.slice(0, ambito.indexOf(":")), ambito.slice(ambito.indexOf(":") + 1)];
  return { formato: "Formato", oficio: "Oficio", estilo: "Estilo", marca: "Marca" }[kind] ? `${{ formato: "Formato", oficio: "Oficio", estilo: "Estilo", marca: "Marca" }[kind]} › ${name}` : ambito;
}

/** Markdown with [[links]] the person can click to open the note; comments meant for the agent stay hidden. */
function renderNote(body: string): string {
  // Block ids (" ^r-7k2m") identify a rule for Syka; Obsidian hides them when reading, and so does this view.
  const text = body.replace(/<!--[\s\S]*?-->/g, "").replace(/[ \t]\^[A-Za-z0-9-]+[ \t]*$/gm, "").replace(/\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|([^\]]+))?\]\]/g,
    (_, target: string, label?: string) => `<a href="#" data-nota="${target.trim().replace(/"/g, "&quot;")}">${(label ?? target).trim()}</a>`);
  return DOMPurify.sanitize(marked.parse(text, { gfm: true, breaks: false, async: false }) as string, { USE_PROFILES: { html: true } });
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
      <textarea class="syka-memoria-card-text" value={texto()} rows={2} onInput={event => setTexto(event.currentTarget.value)} aria-label="Texto de la regla" />
      <p class="syka-memoria-card-meta">Va en: <strong>{ambitoLegible(props.item.ambito)}</strong> · {props.item.por}{props.item.veces > 1 ? ` · ${props.item.veces} veces` : ""}</p>
      <Show when={props.item.evidencia.some(entry => entry.pedido)}>
        <p class="syka-memoria-card-meta">Lo que pediste: «{props.item.evidencia.findLast(entry => entry.pedido)?.pedido}»</p>
      </Show>
      <Show when={choque()} fallback={
        <div class="syka-memoria-card-actions">
          <Button disabled={props.busy || !texto().trim()} onClick={() => void decidir()}>Guardar regla</Button>
          <Button variant="ghost" disabled={props.busy} onClick={() => void descartar()}>Era solo para ese video</Button>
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
  const [pendientes, setPendientes] = createSignal<MemoriaPropuesta[]>([]);
  const [ruta, setRuta] = createSignal("");
  const [obsidian, setObsidian] = createSignal(false);
  const [vista, setVista] = createSignal<"nota" | "bandeja">("nota");
  const [actual, setActual] = createSignal<string | null>(null);
  const [nota, setNota] = createSignal<MemoriaResponse["nota"] | null>(null);
  const [editando, setEditando] = createSignal(false);
  const [borrador, setBorrador] = createSignal("");
  const [enlaces, setEnlaces] = createSignal<string[]>([]);
  const [busqueda, setBusqueda] = createSignal("");
  const [resultado, setResultado] = createSignal<{ hit?: { nota: string; seccion: string; ruta: string; texto: string }; otras: { nota: string; ruta: string; por: string }[] } | null>(null);
  const [error, setError] = createSignal<string | null>(null);
  const [busy, setBusy] = createSignal(false);

  const cargar = async () => {
    try {
      const estado = await call({ action: "estado" });
      setNotas(estado.notas ?? []); setPendientes(estado.pendientes ?? []); setRuta(estado.ruta ?? ""); setObsidian(!!estado.obsidian); setError(null);
      if (!actual()) await abrir((estado.notas ?? []).find(entry => entry.type === "mapa")?.path ?? estado.notas?.[0]?.path ?? null);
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
  const buscar = async () => {
    const q = busqueda().trim();
    if (!q) { setResultado(null); return; }
    try { setResultado((await call({ action: "buscar", q })).resultado as ReturnType<typeof resultado>); }
    catch (failure) { toast.error("No se pudo buscar", { description: (failure as Error).message }); }
  };
  const grupos = createMemo(() => {
    const all = notas();
    const used = new Set<string>();
    const result = GROUPS.map(group => {
      const items = all.filter(entry => group.types.includes(entry.type ?? "")).sort((a, b) => ORDER.indexOf(a.type ?? "") - ORDER.indexOf(b.type ?? "") || a.title.localeCompare(b.title, "es"));
      items.forEach(item => used.add(item.path));
      return { title: group.title, items };
    });
    const rest = all.filter(entry => !used.has(entry.path));
    return [...result, { title: "Otras notas", items: rest }].filter(group => group.items.length);
  });
  const html = createMemo(() => nota() ? renderNote(nota()!.body) : "");
  const onNoteClick = (event: MouseEvent) => {
    const anchor = (event.target as HTMLElement).closest("a");
    if (!anchor) return;
    event.preventDefault();
    const target = anchor.getAttribute("data-nota");
    if (target) abrirPorNombre(target);
    else if (anchor.href.startsWith("http")) void mainBridge.call(MAIN_CHANNELS.APP_OPEN_EXTERNAL, { url: anchor.href });
  };
  onMount(() => { void cargar(); });

  return (
    <div class="syka-memoria">
      <aside class="syka-memoria-tree">
        <form class="syka-memoria-search" onSubmit={event => { event.preventDefault(); void buscar(); }}>
          <input type="search" placeholder="Buscar en la memoria…" value={busqueda()} onInput={event => setBusqueda(event.currentTarget.value)} aria-label="Buscar en la memoria" />
        </form>
        <button type="button" class="syka-memoria-inbox" classList={{ "is-active": vista() === "bandeja", "has-items": pendientes().length > 0 }} onClick={() => setVista("bandeja")}>
          Reglas para aprobar <span>{pendientes().length}</span>
        </button>
        <For each={grupos()}>{group => (
          <section class="syka-memoria-group">
            <h3>{group.title}</h3>
            <For each={group.items}>{item => (
              <button type="button" class="syka-memoria-item" classList={{ "is-active": vista() === "nota" && actual() === item.path }} title={item.summary ?? item.path} onClick={() => void abrir(item.path)}>{item.title}</button>
            )}</For>
          </section>
        )}</For>
        <div class="syka-memoria-footer">
          <Button variant="ghost" onClick={() => void call({ action: "abrir-carpeta" })}>Abrir carpeta</Button>
          <Show when={obsidian()}><Button variant="ghost" onClick={() => void call({ action: "abrir-obsidian", ...(actual() ? { ruta: actual()! } : {}) })}>Abrir en Obsidian</Button></Show>
        </div>
      </aside>

      <main class="syka-memoria-main">
        <Show when={error()}><p class="syka-memoria-error" role="alert">{error()}</p></Show>
        <Show when={resultado()}>{found => (
          <section class="syka-memoria-result">
            <header><strong>Resultado</strong><button type="button" onClick={() => setResultado(null)} aria-label="Cerrar resultado">×</button></header>
            <Show when={found().hit} fallback={<p>No encontré nada sobre eso en la memoria.</p>}>{hit => (
              <>
                <button type="button" class="syka-memoria-link" onClick={() => void abrir(hit().ruta.split("#")[0]!)}>{hit().nota}{hit().seccion ? ` › ${hit().seccion}` : ""}</button>
                <p class="syka-memoria-result-text">{hit().texto}</p>
              </>
            )}</Show>
            <Show when={found().otras.length}><p class="syka-memoria-card-meta">También: <For each={found().otras}>{(other, index) => <>{index() ? ", " : ""}<button type="button" class="syka-memoria-link" onClick={() => void abrir(other.ruta)}>{other.nota}</button></>}</For></p></Show>
          </section>
        )}</Show>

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
            <p class="syka-memoria-card-meta">Syka las propone a partir de lo que corregiste. Ninguna se aplica hasta que la guardes; podés cambiar el texto antes.</p>
            <Show when={pendientes().length} fallback={<p class="syka-memoria-empty">No hay reglas esperando. Cuando corrijas lo mismo en más de un video, aparece acá.</p>}>
              <For each={pendientes()}>{item => <Propuesta item={item} busy={busy()} onDone={async pending => { setPendientes(pending); await cargar(); }} />}</For>
            </Show>
          </section>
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
