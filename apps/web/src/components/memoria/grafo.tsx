/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// The memory as a graph, as Graphify indexed it, drawn the way Obsidian's graph view reads: small grey dots that
// grow with the notes pointing to them, thin links, the open note in the accent colour, a note's neighbours lit
// when the pointer rests on it, names appearing as you zoom in. Its settings follow Obsidian's (filters, groups,
// display, forces, local graph) plus "Respirar", after obsidian-living-graph (MIT): the forces swell and settle
// like breathing. Notes gather by folder (or by Graphify's topic), each group in its own area with its name over it,
// so the memory reads in parts as Obsidian's does. Drawn with force-graph (MIT) on a canvas.

import ForceGraph from "force-graph";
import { forceX, forceY } from "d3-force-3d";
import { For, Show, createEffect, createMemo, createSignal, onCleanup, onMount, type JSX } from "solid-js";
import type { MemoriaGrafo, MemoriaSalud } from "@desktop/syka-memoria-contract";

type Node = { id: number; ruta: string; titulo: string; tipo?: string; tema: number | null; entrantes: number; grado: number; x?: number; y?: number };
type Link = { source: number | Node; target: number | Node };
type Agrupar = "carpeta" | "tema" | "nada";
export type GraphSettings = {
  buscar: string; huerfanas: boolean; local: boolean; profundidad: number; porTema: boolean; agrupar: Agrupar; fuerzaGrupo: number;
  flechas: boolean; umbralTexto: number; tamano: number; grosor: number; respirar: boolean;
  centro: number; repulsion: number; enlace: number; distancia: number;
};
export const DEFAULT_GRAPH: GraphSettings = {
  buscar: "", huerfanas: true, local: false, profundidad: 1, porTema: false, agrupar: "carpeta", fuerzaGrupo: 0.12,
  flechas: false, umbralTexto: 1.6, tamano: 1, grosor: 1, respirar: false,
  centro: 0.05, repulsion: 120, enlace: 0.3, distancia: 45,
};
const KEY = "syka.memoria.grafo";
const loadSettings = (): GraphSettings => { try { return { ...DEFAULT_GRAPH, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") }; } catch { return DEFAULT_GRAPH; } };

/** A group's colour when colours are on: evenly spaced hues, muted so they sit with the grey. */
const groupColor = (index: number | undefined) => index === undefined ? null : `hsl(${(index * 137.508) % 360} 45% 58%)`;
/** A computed rgb() colour at some opacity. */
const alpha = (color: string, a: number) => color.startsWith("rgb(") ? color.replace("rgb(", "rgba(").replace(")", `, ${a})`) : color;
const plain = (text: string) => text.toLocaleLowerCase("es").normalize("NFD").replace(/\p{M}/gu, "");

export function MemoriaGraphView(props: { grafo: MemoriaGrafo; actual: string | null; onOpen: (ruta: string) => void }) {
  let host!: HTMLDivElement;
  let graph: ForceGraph<Node, Link> | undefined;
  let fitted = false;
  // Framing leaves out notes without links: drifting at the edges, they would shrink everything else.
  const linkedOnly = (node: Node) => node.grado > 0;
  const [settings, setSettings] = createSignal<GraphSettings>(loadSettings());
  const [panel, setPanel] = createSignal(false);
  const [hover, setHover] = createSignal<Node | null>(null);
  const set = <K extends keyof GraphSettings>(key: K, value: GraphSettings[K]) => {
    const next = { ...settings(), [key]: value };
    setSettings(next);
    localStorage.setItem(KEY, JSON.stringify(next));
  };
  // The theme's text and accent colours, read from the page so the graph matches light and dark themes.
  const ink = () => getComputedStyle(host).color || "rgb(128, 128, 128)";
  const accent = () => getComputedStyle(host).getPropertyValue("--syka-graph-accent").trim() || ink();

  const all = createMemo(() => {
    const degree = new Map<number, number>();
    for (const [from, to] of props.grafo.enlaces) { degree.set(from, (degree.get(from) ?? 0) + 1); degree.set(to, (degree.get(to) ?? 0) + 1); }
    return props.grafo.notas.map((note, id) => ({ id, ...note, grado: degree.get(id) ?? 0 }));
  });
  /** The notes the filters leave on screen: search, orphans, and the local graph around the open note. */
  const visible = createMemo(() => {
    const options = settings(), nodes = all();
    let keep = new Set(nodes.map(node => node.id));
    if (!options.huerfanas) keep = new Set([...keep].filter(id => nodes[id]!.grado > 0));
    const query = plain(options.buscar.trim());
    if (query) keep = new Set([...keep].filter(id => plain(nodes[id]!.titulo).includes(query) || plain(nodes[id]!.ruta).includes(query)));
    const center = nodes.find(node => node.ruta === props.actual);
    if (options.local && center) {
      const near = new Set([center.id]);
      let frontier = [center.id];
      for (let step = 0; step < options.profundidad; step++) {
        const next: number[] = [];
        for (const [from, to] of props.grafo.enlaces) {
          if (frontier.includes(from) && !near.has(to)) { near.add(to); next.push(to); }
          if (frontier.includes(to) && !near.has(from)) { near.add(from); next.push(from); }
        }
        frontier = next;
      }
      keep = new Set([...keep].filter(id => near.has(id)));
    }
    return keep;
  });
  const neighbours = createMemo(() => {
    const map = new Map<number, Set<number>>();
    for (const [from, to] of props.grafo.enlaces) {
      if (!map.has(from)) map.set(from, new Set()); if (!map.has(to)) map.set(to, new Set());
      map.get(from)!.add(to); map.get(to)!.add(from);
    }
    return map;
  });
  /** The group of each note (its top folder or its topic) and where each group sits: around a circle, the notes at the
   *  vault's root in the middle. */
  const groups = createMemo(() => {
    const mode = settings().agrupar;
    const key = (node: Node) => mode === "carpeta" ? (node.ruta.includes("/") ? node.ruta.split("/")[0]! : "")
      : mode === "tema" && node.tema !== null ? `tema:${node.tema}` : "";
    const names = new Map(props.grafo.temas.map(tema => [`tema:${tema.id}`, tema.nombre]));
    const sizes = new Map<string, number>();
    for (const node of all()) { const group = key(node); sizes.set(group, (sizes.get(group) ?? 0) + 1); }
    const order = [...sizes.keys()].filter(Boolean).sort((a, b) => sizes.get(b)! - sizes.get(a)! || a.localeCompare(b, "es"));
    const ring = Math.max(90, settings().distancia * (1.4 + 0.45 * order.length));
    const anchor = new Map<string, { x: number; y: number; index: number; name: string }>([["", { x: 0, y: 0, index: -1, name: "" }]]);
    order.forEach((group, index) => {
      const angle = (index / order.length) * 2 * Math.PI - Math.PI / 2;
      anchor.set(group, { x: Math.cos(angle) * ring, y: Math.sin(angle) * ring, index, name: names.get(group) ?? group });
    });
    return { of: (node: Node) => anchor.get(key(node))!, list: order.map(group => ({ ...anchor.get(group)!, notas: sizes.get(group)! })) };
  });
  const radius = (node: Node) => (2.2 + Math.sqrt(node.entrantes) * 1.3) * settings().tamano;

  const applyForces = (repelWave = 1, distanceWave = 1) => {
    if (!graph) return;
    const options = settings();
    (graph.d3Force("charge") as { strength?: (value: number) => void } | undefined)?.strength?.(-options.repulsion * repelWave);
    const link = graph.d3Force("link") as { distance?: (value: number) => void; strength?: (value: number) => void } | undefined;
    link?.distance?.(options.distancia * distanceWave);
    link?.strength?.(options.enlace);
    // Obsidian's centre force pulls every note toward the middle (d3's forceCenter only moves the whole graph), so a
    // note without links stays near the rest instead of drifting off and shrinking the framed view.
    // With groups, each note is pulled toward its group's place instead, which is what lays the memory out in parts.
    const grouped = options.agrupar !== "nada";
    const place = groups();
    graph.d3Force("x", forceX((node: Node) => grouped ? place.of(node).x : 0).strength(grouped ? options.centro + options.fuerzaGrupo : options.centro) as never);
    graph.d3Force("y", forceY((node: Node) => grouped ? place.of(node).y : 0).strength(grouped ? options.centro + options.fuerzaGrupo : options.centro) as never);
  };

  onMount(() => {
    graph = new ForceGraph<Node, Link>(host)
      .backgroundColor("rgba(0,0,0,0)")
      .nodeId("id")
      .nodeLabel(() => "")
      .nodeVal(node => radius(node) ** 2 / 16)
      .nodeRelSize(4)
      .autoPauseRedraw(false)
      .nodeCanvasObjectMode(() => "replace")
      .nodeCanvasObject((node, ctx, scale) => {
        const options = settings(), lit = hover(), linked = lit ? neighbours().get(lit.id) : undefined;
        const focus = !lit || lit.id === node.id || !!linked?.has(node.id);
        const current = node.ruta === props.actual;
        const group = groups().of(node);
        const base = options.porTema && options.agrupar !== "nada" ? groupColor(group.index < 0 ? undefined : group.index) ?? ink() : ink();
        ctx.beginPath();
        ctx.arc(node.x ?? 0, node.y ?? 0, radius(node), 0, 2 * Math.PI);
        ctx.fillStyle = current ? accent() : alpha(base, focus ? (lit ? 0.95 : 0.55) : 0.12);
        ctx.fill();
        // The open note keeps a ring, not a colour of its own.
        if (current) {
          ctx.beginPath();
          ctx.arc(node.x ?? 0, node.y ?? 0, radius(node) + 1 + 2.5 / scale, 0, 2 * Math.PI);
          ctx.lineWidth = 1.2 / scale;
          ctx.strokeStyle = alpha(ink(), 0.9);
          ctx.stroke();
        }
        // Names fade in as the graph is zoomed past the threshold; the lit note and its neighbours always show theirs.
        const fade = Math.max(0, Math.min(1, (scale - options.umbralTexto) / 0.6 + 0.5));
        const show = current || (lit && focus) ? 1 : fade;
        if (show <= 0.02) return;
        ctx.font = `${11 / scale}px Inter, system-ui, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.fillStyle = alpha(ink(), show * (focus ? 0.9 : 0.15));
        ctx.fillText(node.titulo, node.x ?? 0, (node.y ?? 0) + radius(node) + 2 / scale);
      })
      .nodePointerAreaPaint((node, color, ctx) => { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(node.x ?? 0, node.y ?? 0, radius(node) + 2, 0, 2 * Math.PI); ctx.fill(); })
      .linkColor(link => {
        const lit = hover();
        const touches = lit && ((link.source as Node).id === lit.id || (link.target as Node).id === lit.id);
        return touches ? alpha(ink(), 0.85) : alpha(ink(), lit ? 0.06 : 0.18);
      })
      .linkWidth(() => 0.6 * settings().grosor)
      .linkDirectionalArrowLength(() => settings().flechas ? 3 : 0)
      .linkDirectionalArrowRelPos(1)
      .onNodeHover(node => { setHover(node ?? null); host.style.cursor = node ? "pointer" : ""; })
      .onNodeClick(node => props.onOpen(node.ruta))
      // Each group's name over its notes, where they actually landed; it fades as you zoom in on the notes' own names.
      .onRenderFramePost((ctx, scale) => {
        const options = settings();
        if (options.agrupar === "nada" || !graph) return;
        const spots = new Map<string, { x: number; top: number; n: number }>();
        for (const node of graph.graphData().nodes) {
          const name = groups().of(node).name;
          if (!name || node.x === undefined || node.y === undefined) continue;
          const spot = spots.get(name) ?? { x: 0, top: Infinity, n: 0 };
          spot.x += node.x; spot.n += 1; spot.top = Math.min(spot.top, node.y - radius(node));
          spots.set(name, spot);
        }
        const fade = Math.max(0.25, Math.min(1, 1.6 - scale * 0.35));
        ctx.font = `600 ${13 / scale}px Inter, system-ui, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "bottom";
        for (const [name, spot] of spots) {
          ctx.fillStyle = alpha(ink(), 0.6 * fade);
          ctx.fillText(name, spot.x / spot.n, spot.top - 8 / scale);
        }
      })
      .warmupTicks(80)
      .cooldownTicks(200)
      // Framed once per set of data, so zooming in by hand is never undone by the simulation settling.
      .onEngineStop(() => { if (!fitted) { fitted = true; graph?.zoomToFit(500, 60, linkedOnly); } });
    const resize = new ResizeObserver(() => graph?.width(host.clientWidth).height(host.clientHeight));
    resize.observe(host);
    let tick = 0;
    // Breathing: the forces swell and settle on slow waves, as in obsidian-living-graph's "Breathing" preset.
    const breath = setInterval(() => {
      if (!settings().respirar || !graph) return;
      tick += 0.06;
      applyForces(1 + 0.35 * Math.sin(tick), 1 + 0.2 * Math.sin(tick * 0.7));
      graph.d3ReheatSimulation();
    }, 80);
    onCleanup(() => { clearInterval(breath); resize.disconnect(); graph?._destructor(); graph = undefined; });
  });

  createEffect(() => {
    const keep = visible();
    const nodes = all().filter(node => keep.has(node.id));
    fitted = false;
    setTimeout(() => { if (graph && !fitted) graph.zoomToFit(400, 60, linkedOnly); }, 700);
    graph?.graphData({ nodes, links: props.grafo.enlaces.filter(([from, to]) => from !== to && keep.has(from) && keep.has(to)).map(([source, target]) => ({ source, target })) });
  });
  createEffect(() => { const options = settings(); void options.repulsion; void options.distancia; void options.enlace; void options.centro; void options.fuerzaGrupo; void groups(); applyForces(); graph?.d3ReheatSimulation(); });

  const Slider = (row: { label: string; field: "umbralTexto" | "tamano" | "grosor" | "centro" | "repulsion" | "enlace" | "distancia" | "profundidad" | "fuerzaGrupo"; min: number; max: number; step: number }) => (
    <label class="syka-graph-row"><span>{row.label}</span>
      <input type="range" min={row.min} max={row.max} step={row.step} value={settings()[row.field]} onInput={event => set(row.field, Number(event.currentTarget.value))} />
    </label>
  );
  const Toggle = (row: { label: string; field: "huerfanas" | "porTema" | "flechas" | "respirar" | "local" }) => (
    <label class="syka-graph-row"><span>{row.label}</span>
      <input type="checkbox" checked={settings()[row.field]} onChange={event => set(row.field, event.currentTarget.checked)} />
    </label>
  );
  const Section = (section: { title: string; children: JSX.Element }) => <details open><summary>{section.title}</summary><div class="syka-graph-section">{section.children}</div></details>;

  return (
    <div class="syka-memoria-graph-wrap">
      <div ref={host} class="syka-memoria-graph" />
      <div class="syka-graph-scope">
        <button type="button" classList={{ "is-active": !settings().local }} onClick={() => set("local", false)}>Global</button>
        <button type="button" classList={{ "is-active": settings().local }} disabled={!props.actual} onClick={() => set("local", true)}>Local</button>
      </div>
      <button type="button" class="syka-graph-cog" title="Ajustes del grafo" aria-label="Ajustes del grafo" aria-expanded={panel()} onClick={() => setPanel(!panel())}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" /></svg>
      </button>
      <Show when={panel()}>
        <aside class="syka-graph-panel">
          <Section title="Filtros">
            <input class="syka-graph-search" type="search" placeholder="Buscar notas…" value={settings().buscar} onInput={event => set("buscar", event.currentTarget.value)} />
            <Toggle label="Notas sin enlaces" field="huerfanas" />
            <Show when={settings().local}><Slider label="Profundidad" field="profundidad" min={1} max={4} step={1} /></Show>
          </Section>
          <Section title="Grupos">
            <label class="syka-graph-row"><span>Agrupar por</span>
              <select class="syka-graph-select" value={settings().agrupar} onChange={event => set("agrupar", event.currentTarget.value as Agrupar)}>
                <option value="carpeta">Carpeta</option><option value="tema">Tema</option><option value="nada">Nada</option>
              </select>
            </label>
            <Show when={settings().agrupar !== "nada"}>
              <Toggle label="Un color por grupo" field="porTema" />
              <Slider label="Qué tan juntos" field="fuerzaGrupo" min={0} max={0.6} step={0.02} />
            </Show>
          </Section>
          <Section title="Visualización">
            <Toggle label="Flechas" field="flechas" />
            <Slider label="Nombres a partir de" field="umbralTexto" min={0.4} max={4} step={0.1} />
            <Slider label="Tamaño de los nodos" field="tamano" min={0.4} max={3} step={0.1} />
            <Slider label="Grosor de los enlaces" field="grosor" min={0.3} max={3} step={0.1} />
            <Toggle label="Respirar" field="respirar" />
          </Section>
          <Section title="Fuerzas">
            <Slider label="Centro" field="centro" min={0} max={1} step={0.02} />
            <Slider label="Repulsión" field="repulsion" min={0} max={200} step={1} />
            <Slider label="Enlace" field="enlace" min={0} max={1} step={0.02} />
            <Slider label="Distancia" field="distancia" min={5} max={250} step={1} />
          </Section>
          <button type="button" class="syka-graph-reset" onClick={() => { setSettings(DEFAULT_GRAPH); localStorage.setItem(KEY, JSON.stringify(DEFAULT_GRAPH)); }}>Restaurar valores</button>
        </aside>
      </Show>
      <Show when={!(settings().porTema && settings().agrupar !== "nada")}>
        <p class="syka-memoria-graph-hint">Cada punto es una nota y cada línea, una nota que nombra a otra. Más grande = más notas la nombran. Tocá un punto para abrirla.</p>
      </Show>
      <Show when={settings().porTema && settings().agrupar !== "nada" && groups().list.length > 1}>
        <ul class="syka-memoria-legend">
          <For each={groups().list.slice(0, 12)}>{group => <li><span style={{ background: groupColor(group.index) ?? "" }} />{group.name} · {group.notas}</li>}</For>
        </ul>
      </Show>
    </div>
  );
}

const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
const nameOf = (ruta: string) => ruta.split("/").pop()!.replace(/\.md$/, "");

/**
 * A check-up of the memory in plain words: how big it is, and what could be tidied (links to notes that do not
 * exist, notes nothing points to, a rule written in two places), each with why it matters and a way to fix it.
 */
export function MemoriaHealthView(props: { salud: MemoriaSalud; onOpen: (ruta: string) => void; onCreate: (titulo: string) => void }) {
  const salud = () => props.salud;
  const issues = () => salud().rotos.total + salud().huerfanas.total + salud().duplicados.total;
  const Open = (link: { ruta: string }) => <button type="button" class="syka-memoria-link" onClick={() => props.onOpen(link.ruta)}>{nameOf(link.ruta)}</button>;
  const Check = (check: { title: string; total: number; why: string; ok: string; children: JSX.Element }) => (
    <section class="syka-memoria-check" classList={{ "is-ok": !check.total }}>
      <header><span class="syka-memoria-check-mark" aria-hidden="true">{check.total ? check.total : "✓"}</span><h3>{check.title}</h3></header>
      <p class="syka-memoria-card-meta">{check.total ? check.why : check.ok}</p>
      <Show when={check.total}>{check.children}</Show>
    </section>
  );
  return (
    <section class="syka-memoria-health">
      <h2>Salud de la memoria</h2>
      <p class="syka-memoria-health-lead">
        Tenés {count(salud().notas, "nota", "notas")} unidas por {count(salud().enlaces, "enlace", "enlaces")}.{" "}
        {issues() ? `Hay ${count(issues(), "cosa", "cosas")} para ordenar. Nada de esto rompe tus videos: es para que el agente encuentre todo más fácil.` : "Está todo en orden: el agente puede llegar a cada nota."}
      </p>
      <Show when={salud().degradado}><p class="syka-memoria-card-meta">El mapa de conexiones se armó con lo básico ({salud().degradado}). La búsqueda funciona igual.</p></Show>
      <Check title="Enlaces a notas que no existen" total={salud().rotos.total}
        why="Una nota nombra a otra entre [[corchetes]], pero esa nota no está. El agente no puede seguir esos enlaces. Creá la nota o corregí el nombre."
        ok="Todos los enlaces llevan a una nota que existe.">
        <ul><For each={salud().rotos.lista}>{item => (
          <li><span>En <Open ruta={item.nota} />: «{item.enlace}»</span>
            <button type="button" class="syka-memoria-chip" onClick={() => props.onCreate(item.enlace)}>Crear «{item.enlace}»</button></li>
        )}</For></ul>
      </Check>
      <Check title="Notas sueltas" total={salud().huerfanas.total}
        why="Ninguna otra nota las nombra, así que el agente solo llega a ellas si las busca. Nombralas desde el Mapa o desde una nota del mismo tema."
        ok="Cada nota está nombrada desde alguna otra.">
        <ul><For each={salud().huerfanas.lista}>{item => <li><Open ruta={item.path} /><Show when={item.isolated}><span class="syka-memoria-card-meta"> · tampoco nombra a ninguna</span></Show></li>}</For></ul>
      </Check>
      <Check title="Reglas escritas dos veces" total={salud().duplicados.total}
        why="La misma regla está en más de una nota. Si un día la cambiás en una, van a quedar distintas: dejala en un solo lugar."
        ok="Cada regla está escrita en un solo lugar.">
        <ul><For each={salud().duplicados.lista}>{item => <li>«{item.texto}» en <For each={item.notas}>{([ruta], index) => <>{index() ? ", " : ""}<Open ruta={ruta} /></>}</For></li>}</For></ul>
      </Check>
    </section>
  );
}
