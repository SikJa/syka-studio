/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// The Styles section: what a video can look like, in one place. Templates to brand, named styles, the recipes the
// agent follows for each kind of video, and every video reference the agent analysed, from all projects.
// The section only reads: references stay in their project's folder, recipes where Syka keeps them.
// Motion after Transitions.dev by Jakub Antalik (sliding tabs, panel reveal, skeleton reveal, staggered reveal).

import { For, Match, Show, Switch, createEffect, createMemo, createResource, createSignal, on, onCleanup, onMount, type JSX } from "solid-js";
import { toast } from "somoto";
import { MAIN_CHANNELS } from "@desktop/main-channels";
import type { EstilosRequest, EstilosResponse, RecetaResumen, ReferenciaDetalle, ReferenciaResumen } from "@desktop/syka-estilos-contract";
import { mainBridge } from "@/lib/ipc";
import { getProjectsRoot, isDesktop, listProjects } from "@/projects";
import type { StyleKit } from "@/components/sidebar-right/style-kits";
import "./estilos.css";

const call = (request: EstilosRequest) => mainBridge.call(MAIN_CHANNELS.SYKA_ESTILOS, request) as Promise<EstilosResponse>;

type Tab = "plantillas" | "estilos" | "recetas" | "referencias";
const TABS: { id: Tab; label: string }[] = [
  { id: "plantillas", label: "Plantillas" },
  { id: "estilos", label: "Estilos" },
  { id: "recetas", label: "Recetas" },
  { id: "referencias", label: "Referencias" },
];
const TAB_KEY = "syka.estilos.tab";
/** Matches --estilos-panel-close in estilos.css: the drawer unmounts once its exit has played. */
const PANEL_CLOSE_MS = 350;
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const fold = (text: string) => text.normalize("NFD").replaceAll(/\p{Diacritic}/gu, "").toLowerCase();
const seconds = (value: number) => value >= 60 ? `${Math.floor(value / 60)}:${String(Math.round(value % 60)).padStart(2, "0")}` : `${Math.round(value)} s`;
const date = (iso: string) => iso ? new Date(iso).toLocaleDateString("es", { day: "numeric", month: "short" }) : "";
/** The entrance delay of the n-th card: the first six step in, the rest arrive with the sixth. */
const enter = (index: number) => ({ "--i": Math.min(index, 5) });

/** Where a reference came from, in a word the person recognises. */
function origin(source: string): string {
  try {
    const host = new URL(source).hostname.replace(/^www\.|^m\./, "");
    if (host.includes("youtu")) return source.includes("/shorts/") ? "YouTube Shorts" : "YouTube";
    if (host.includes("instagram")) return "Instagram";
    if (host.includes("tiktok")) return "TikTok";
    if (host === "x.com" || host.includes("twitter")) return "X";
    return host;
  } catch { return "Archivo"; }
}
const isLink = (source: string) => /^https?:\/\//.test(source);
const openExternal = (url: string) => void mainBridge.call(MAIN_CHANNELS.APP_OPEN_EXTERNAL, { url });

function Glyph(props: { d: string; class?: string }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class={props.class ?? "size-4"}><path d={props.d} /></svg>;
}
const ICON = {
  search: "M21 21l-4.3-4.3M11 18a7 7 0 1 1 0-14 7 7 0 0 1 0 14z",
  close: "M18 6 6 18M6 6l12 12",
  folder: "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",
  link: "M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6",
  film: "M4 4h16v16H4zM8 4v16M16 4v16M4 9h4M4 15h4M16 9h4M16 15h4",
};

/** The section's views as a segmented control whose pill slides to the chosen tab and takes its width. */
function Tabs(props: { value: Tab; counts: Partial<Record<Tab, number>>; onChange: (tab: Tab) => void }) {
  let bar!: HTMLDivElement, pill!: HTMLSpanElement;
  const buttons = new Map<Tab, HTMLButtonElement>();
  const place = (animate: boolean) => {
    const button = buttons.get(props.value);
    if (!button) return;
    if (!animate) pill.style.transition = "none";
    pill.style.width = `${button.offsetWidth}px`;
    pill.style.transform = `translateX(${button.offsetLeft}px)`;
    if (!animate) { void pill.offsetWidth; pill.style.transition = ""; }
  };
  // First paint and resizes place the pill without motion; a change of tab slides it.
  onMount(() => {
    place(false);
    const observer = new ResizeObserver(() => place(false));
    observer.observe(bar);
    onCleanup(() => observer.disconnect());
  });
  createEffect(on(() => [props.value, props.counts[props.value]], () => place(true), { defer: true }));
  return (
    <div ref={bar} role="tablist" aria-label="Estilos" class="syka-estilos-tabs">
      <span ref={pill} aria-hidden="true" class="syka-estilos-tabs-pill" />
      <For each={TABS}>{tab => (
        <button ref={element => buttons.set(tab.id, element)} type="button" role="tab" aria-selected={props.value === tab.id} onClick={() => props.onChange(tab.id)}>
          {tab.label}
          <Show when={props.counts[tab.id]}>{count => <span class="syka-estilos-tabs-count">{count()}</span>}</Show>
        </button>
      )}</For>
    </div>
  );
}

function SearchField(props: { value: string; placeholder: string; onInput: (value: string) => void }) {
  return (
    <label class="syka-estilos-search">
      <Glyph d={ICON.search} />
      <input type="search" value={props.value} placeholder={props.placeholder} aria-label={props.placeholder} onInput={event => props.onInput(event.currentTarget.value)}
        onKeyDown={event => { if (event.key === "Escape") props.onInput(""); }} />
    </label>
  );
}

function Empty(props: { title: string; children: JSX.Element }) {
  return <div class="syka-estilos-empty syka-estilos-enter"><p class="syka-estilos-empty-title">{props.title}</p><div class="syka-estilos-empty-text">{props.children}</div></div>;
}

/**
 * A panel that slides in from the right with the detail of a card, and slides out before it unmounts.
 * Escape, the backdrop and the close button all play the exit.
 */
function Drawer(props: { title: string; kicker?: string; onClose: () => void; actions?: JSX.Element; children: JSX.Element }) {
  const [open, setOpen] = createSignal(false);
  let timer: number | undefined;
  const close = () => {
    if (timer !== undefined) return;
    setOpen(false);
    timer = window.setTimeout(() => props.onClose(), reducedMotion() ? 0 : PANEL_CLOSE_MS);
  };
  const key = (event: KeyboardEvent) => { if (event.key === "Escape") close(); };
  onMount(() => {
    // One frame closed first, so the open state has something to transition from.
    const frame = requestAnimationFrame(() => setOpen(true));
    window.addEventListener("keydown", key);
    onCleanup(() => { cancelAnimationFrame(frame); clearTimeout(timer); window.removeEventListener("keydown", key); });
  });
  return (
    <div class="syka-estilos-drawer-layer" data-open={open()}>
      <div class="syka-estilos-drawer-backdrop" onClick={close} />
      <aside class="syka-estilos-drawer" role="dialog" aria-label={props.title}>
        <header class="syka-estilos-drawer-head">
          <div class="min-w-0">
            <Show when={props.kicker}><p class="syka-estilos-kicker">{props.kicker}</p></Show>
            <h2>{props.title}</h2>
          </div>
          <button type="button" class="syka-estilos-icon-button" aria-label="Cerrar" onClick={close}><Glyph d={ICON.close} /></button>
        </header>
        <div class="syka-estilos-drawer-body">{props.children}</div>
        <Show when={props.actions}><footer class="syka-estilos-drawer-foot">{props.actions}</footer></Show>
      </aside>
    </div>
  );
}

/** Grey blocks shaped like the cards that are coming; they pulse until the data is there. */
function Placeholder(props: { count: number; shape: "reference" | "recipe" }) {
  return (
    <div class="syka-estilos-grid" classList={{ "is-wide": props.shape === "recipe" }} aria-hidden="true">
      <For each={Array.from({ length: props.count })}>{() => (
        <Show when={props.shape === "reference"} fallback={<div class="syka-estilos-skeleton h-44" />}>
          <div class="flex flex-col gap-2"><div class="syka-estilos-skeleton aspect-[4/3]" /><div class="syka-estilos-skeleton h-3 w-2/3" /><div class="syka-estilos-skeleton h-3 w-1/3" /></div>
        </Show>
      )}</For>
    </div>
  );
}

/* ---------- Referencias ---------- */

/** The references of every project the app knows plus those under the projects folder, newest first. */
async function loadReferencias(): Promise<ReferenciaResumen[]> {
  if (!isDesktop()) return [];
  const proyectos = (await listProjects()).map(entry => ({ dir: entry.dir, nombre: entry.displayName || entry.name }));
  return (await call({ action: "referencias", proyectos, raiz: await getProjectsRoot() })).referencias ?? [];
}


/** A frame shown whole whatever its shape: a vertical short sits on a blurred copy of itself. */
function Poster(props: { src?: string; aspect?: number }) {
  return (
    <div class="syka-estilos-poster">
      <Show when={props.src} fallback={<Glyph d={ICON.film} class="size-6 text-muted-foreground" />}>{src => (
        <>
          <img src={src()} alt="" aria-hidden="true" class="syka-estilos-poster-blur" />
          <img src={src()} alt="" class="syka-estilos-poster-img" classList={{ "is-tall": (props.aspect ?? 1.7) < 1 }} />
        </>
      )}</Show>
    </div>
  );
}

/** The section's signature: a reference's cuts as thin ticks across the stretch the agent analysed. */
function CutStrip(props: { cortes: number[] }) {
  return (
    <span class="syka-estilos-cuts" aria-label={`${props.cortes.length} planos`}>
      <For each={props.cortes}>{(at, i) => <span classList={{ "is-first": i() === 0 }} style={{ left: `${at * 100}%` }} />}</For>
    </span>
  );
}

/** The frames of each reference, read once on the first hover and kept for the session. */
const hoverFrames = new Map<string, Promise<string[]>>();
const framesOf = (item: ReferenciaResumen) => {
  const key = `${item.dir}|${item.id}`;
  let found = hoverFrames.get(key);
  if (!found) { found = call({ action: "referencia", dir: item.dir, id: item.id }).then(result => result.referencia?.frameList.map(frame => frame.src) ?? [], () => []); hoverFrames.set(key, found); }
  return found;
};

function ReferenceCard(props: { item: ReferenciaResumen; index: number; onOpen: () => void }) {
  // Hovering plays the reference as its frames, one every 600 ms, from the poster on; leaving goes back to it.
  const [frames, setFrames] = createSignal<string[]>([]);
  const [step, setStep] = createSignal(0);
  let timer: number | undefined;
  const play = () => {
    if (reducedMotion() || timer !== undefined) return;
    void framesOf(props.item).then(list => { setFrames(list); });
    timer = window.setInterval(() => setStep(value => value + 1), 600);
  };
  const stop = () => { clearInterval(timer); timer = undefined; setStep(0); };
  onCleanup(stop);
  const shown = () => frames().length > 1 && step() > 0 ? frames()[step() % frames().length] : props.item.poster;
  return (
    <button type="button" class="syka-estilos-card is-reference syka-estilos-enter" style={enter(props.index)} onClick={() => props.onOpen()}
      onPointerEnter={play} onPointerLeave={stop} onFocus={play} onBlur={stop}>
      <div class="relative">
        <Poster src={shown()} aspect={props.item.aspect} />
        <span class="syka-estilos-chip is-top">{origin(props.item.source)}</span>
        <Show when={props.item.duration}><span class="syka-estilos-chip is-bottom">{seconds(props.item.duration)}</span></Show>
      </div>
      <Show when={props.item.cortes.length > 1}><CutStrip cortes={props.item.cortes} /></Show>
      <div class="syka-estilos-card-meta">
        <p class="syka-estilos-card-title">{props.item.focus || "Referencia sin foco"}</p>
        <p class="syka-estilos-card-sub">{props.item.proyecto} · {date(props.item.createdAt)}</p>
      </div>
    </button>
  );
}

/** The shots of a reference as blocks over its length, each where the agent found the cut. */
function ShotStrip(props: { shots: ReferenciaDetalle["shotList"]; duration: number }) {
  // Shot times are in the original video, which may have been cut from a later minute: the strip starts at the first.
  const start = () => Math.min(...props.shots.map(shot => shot.start));
  const total = () => Math.max(props.duration, Math.max(...props.shots.map(shot => shot.end)) - start()) || 1;
  return (
    <div class="syka-estilos-shotstrip" aria-label={`${props.shots.length} planos`}>
      <For each={props.shots}>{(shot, i) => (
        <span title={`Plano ${i() + 1}: ${seconds(shot.start)} – ${seconds(shot.end)}${shot.transition ? ` · ${shot.transition}` : ""}`} classList={{ "is-first": i() === 0 }}
          style={{ left: `${((shot.start - start()) / total()) * 100}%`, width: `${Math.max(((shot.end - shot.start) / total()) * 100, 0.6)}%` }} />
      )}</For>
    </div>
  );
}

function ReferenceDetail(props: { item: ReferenciaResumen; onClose: () => void }) {
  const [detail] = createResource(() => props.item, item => call({ action: "referencia", dir: item.dir, id: item.id }).then(result => result.referencia!));
  const reveal = () => void call({ action: "mostrar", dir: props.item.dir, id: props.item.id }).catch(error => toast.error("No se pudo abrir la carpeta", { description: (error as Error).message }));
  return (
    <Drawer kicker={`${origin(props.item.source)} · ${props.item.proyecto}`} title={props.item.focus || "Referencia"} onClose={props.onClose}
      actions={<>
        <button type="button" class="syka-estilos-button" onClick={reveal}><Glyph d={ICON.folder} />Abrir carpeta</button>
        <Show when={isLink(props.item.source)}><button type="button" class="syka-estilos-button" onClick={() => openExternal(props.item.source)}><Glyph d={ICON.link} />Ver el original</button></Show>
      </>}>
      <dl class="syka-estilos-facts">
        <div><dt>Duración</dt><dd>{props.item.duration ? seconds(props.item.duration) : "—"}</dd></div>
        <div><dt>Cuadros</dt><dd>{props.item.frames}</dd></div>
        <div><dt>Planos</dt><dd>{props.item.shots || "—"}</dd></div>
        <div><dt>Analizada</dt><dd>{date(props.item.createdAt)}</dd></div>
      </dl>
      <Show when={detail.error}><p class="syka-estilos-error">{(detail.error as Error).message}</p></Show>
      <Show when={detail()} fallback={<Show when={!detail.error}><div class="syka-estilos-frames" aria-hidden="true"><For each={Array.from({ length: Math.min(props.item.frames || 6, 9) })}>{() => <div class="syka-estilos-skeleton aspect-video" />}</For></div></Show>}>{data => (
        <div class="syka-estilos-reveal">
          <Show when={data().shotList.length}>
            <section class="syka-estilos-block">
              <h3>Planos</h3>
              <ShotStrip shots={data().shotList} duration={data().duration} />
            </section>
          </Show>
          <section class="syka-estilos-block">
            <h3>Cuadros</h3>
            <div class="syka-estilos-frames" classList={{ "is-tall": (data().aspect ?? 1.7) < 1 }}>
              <For each={data().frameList}>{frame => (
                <figure>
                  <img src={frame.src} alt={`Cuadro en ${seconds(frame.time)}`} loading="lazy" />
                  <figcaption>{seconds(frame.time)}</figcaption>
                </figure>
              )}</For>
            </div>
          </section>
          <Show when={data().sheets.length}>
            <section class="syka-estilos-block">
              <h3>Hojas de contacto</h3>
              <div class="flex flex-col gap-2"><For each={data().sheets}>{sheet => <img src={sheet} alt="Hoja de contacto" class="syka-estilos-sheet" loading="lazy" />}</For></div>
            </section>
          </Show>
          <Show when={data().desglose}><p class="syka-estilos-note">Tiene un desglose plano por plano en la carpeta <code>rea/</code></p></Show>
        </div>
      )}</Show>
    </Drawer>
  );
}

function ReferenciasTab(props: { query: string; onCount: (count: number) => void }) {
  const [project, setProject] = createSignal("");
  const [open, setOpen] = createSignal<ReferenciaResumen | null>(null);
  const [items, { refetch }] = createResource(async () => {
    const list = await loadReferencias();
    props.onCount(list.length);
    return list;
  });
  onMount(() => { window.addEventListener("focus", refetch); onCleanup(() => window.removeEventListener("focus", refetch)); });
  const projects = createMemo(() => [...new Map((items() ?? []).map(item => [item.dir, item.proyecto])).entries()]);
  const visible = createMemo(() => {
    const q = fold(props.query.trim());
    return (items() ?? []).filter(item => (!project() || item.dir === project()) && (!q || fold(`${item.focus} ${item.source} ${item.proyecto} ${origin(item.source)}`).includes(q)));
  });
  return (
    <>
      <Show when={projects().length > 1}>
        <div class="syka-estilos-filters" role="group" aria-label="Filtrar por proyecto">
          <button type="button" aria-pressed={!project()} onClick={() => setProject("")}>Todos los proyectos</button>
          <For each={projects()}>{([dir, name]) => <button type="button" aria-pressed={project() === dir} onClick={() => setProject(project() === dir ? "" : dir)}>{name}</button>}</For>
        </div>
      </Show>
      <Switch>
        <Match when={items.loading && !items()}><Placeholder count={6} shape="reference" /></Match>
        <Match when={items.error}><p class="syka-estilos-error">No se pudieron leer las referencias: {(items.error as Error).message}</p></Match>
        <Match when={!(items() ?? []).length}>
          <Empty title="Todavía no hay referencias">
            Pasale al agente un link de Instagram, TikTok, YouTube o X, o un video tuyo, y pedile que lo analice. Cada análisis queda en la carpeta del proyecto y aparece acá, junto con los de los demás proyectos.
          </Empty>
        </Match>
        <Match when={!visible().length}><Empty title="Nada coincide">Probá con otra palabra o mirá todos los proyectos</Empty></Match>
        <Match when={true}>
          <div class="syka-estilos-grid is-references"><For each={visible()}>{(item, i) => <ReferenceCard item={item} index={i()} onOpen={() => setOpen(item)} />}</For></div>
        </Match>
      </Switch>
      <Show when={open()}>{item => <ReferenceDetail item={item()} onClose={() => setOpen(null)} />}</Show>
    </>
  );
}

/* ---------- Plantillas ---------- */

function KitCard(props: { kit: StyleKit; index: number }) {
  return (
    <article class="syka-estilos-card is-surface syka-estilos-enter" style={enter(props.index)}>
      <div class="syka-estilos-kit" style={{ background: props.kit.background, color: props.kit.text }}>
        <span class="syka-estilos-kit-title" style={{ "font-family": `'${props.kit.font}', var(--font-sans)`, "font-weight": props.kit.weight, "font-style": props.kit.italic ? "italic" : "normal" }}>
          Tu próximo <span style={{ color: props.kit.accent }}>video</span>
        </span>
        <span class="syka-estilos-kit-caption">así se ven los <b style={{ color: props.kit.accent }}>subtítulos</b></span>
      </div>
      <div class="syka-estilos-card-meta">
        <div class="flex items-center justify-between gap-2">
          <p class="syka-estilos-card-title">{props.kit.label}</p>
          <span class="syka-estilos-swatches">
            <For each={[props.kit.background, props.kit.text, props.kit.accent]}>{color => <span style={{ background: color }} title={color} />}</For>
          </span>
        </div>
        <p class="syka-estilos-card-sub is-wrap">{props.kit.description}</p>
      </div>
    </article>
  );
}

function PlantillasTab(props: { query: string }) {
  // The kits and their bundled fonts live with the editor; loaded on demand so the dashboard does not carry the
  // editor's runtime until this tab opens. Declaring the faces lets each card draw in its kit's own type.
  const [kits] = createResource(async () => {
    const [module, runtime] = await Promise.all([import("@/components/sidebar-right/style-kits"), import("@diffusionstudio/runtime")]);
    runtime.declareFontFaces();
    await Promise.all(module.STYLE_KITS.map(kit => document.fonts.load(`${kit.italic ? "italic " : ""}${kit.weight} 28px '${kit.font}'`).catch(() => [])));
    return module.STYLE_KITS;
  });
  const visible = () => (kits() ?? []).filter(kit => !props.query.trim() || fold(`${kit.label} ${kit.description} ${kit.font}`).includes(fold(props.query.trim())));
  return (
    <>
      <p class="syka-estilos-lead">Puntos de partida con tipografía, colores y subtítulos. Se aplican en el editor, desde el panel <b>Recursos</b>, a la selección, la escena o todo el proyecto.</p>
      <Switch>
        <Match when={kits.loading}><Placeholder count={3} shape="recipe" /></Match>
        <Match when={!visible().length}><Empty title="Nada coincide">Probá con otra palabra</Empty></Match>
        <Match when={true}><div class="syka-estilos-grid is-wide"><For each={visible()}>{(kit, i) => <KitCard kit={kit} index={i()} />}</For></div></Match>
      </Switch>
    </>
  );
}

/* ---------- Estilos ---------- */

/** What a reference looks like, measured from its frames: the colours that dominate, its light and how saturated it is. */
type Look = { colors: string[]; light: number; saturation: number };
type Estilo = { ref: ReferenciaResumen; frames: string[]; look: Look; name: string; traits: string[] };

const hex = (r: number, g: number, b: number) => `#${[r, g, b].map(v => Math.round(v).toString(16).padStart(2, "0")).join("")}`.toUpperCase();

/**
 * Reads the frames small, groups their pixels into 512 colour buckets and keeps the five most present that differ
 * from each other, plus the most saturated colour with real presence: a reference's accent is often a small area.
 */
async function lookOf(frames: string[]): Promise<Look> {
  const size = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  const buckets = new Map<number, { n: number; r: number; g: number; b: number }>();
  let light = 0, saturation = 0, pixels = 0;
  for (const src of frames) {
    const image = new Image();
    image.src = src;
    if (!await image.decode().then(() => true, () => false)) continue;
    context.drawImage(image, 0, 0, size, size);
    const data = context.getImageData(0, 0, size, size).data;
    for (let at = 0; at < data.length; at += 4) {
      const r = data[at]!, g = data[at + 1]!, b = data[at + 2]!;
      const max = Math.max(r, g, b), min = Math.min(r, g, b);
      light += (max + min) / 510;
      // Chroma, not HSL saturation: near-black pixels with tiny differences would read as fully saturated.
      saturation += (max - min) / 255;
      pixels++;
      const key = (r >> 5) << 6 | (g >> 5) << 3 | b >> 5;
      const bucket = buckets.get(key) ?? { n: 0, r: 0, g: 0, b: 0 };
      bucket.n++; bucket.r += r; bucket.g += g; bucket.b += b;
      buckets.set(key, bucket);
    }
  }
  const averaged = [...buckets.values()].map(({ n, r, g, b }) => ({ n, r: r / n, g: g / n, b: b / n })).sort((x, y) => y.n - x.n);
  const far = (a: { r: number; g: number; b: number }, list: typeof averaged) => list.every(c => Math.hypot(a.r - c.r, a.g - c.g, a.b - c.b) > 56);
  const chosen: typeof averaged = [];
  for (const color of averaged) { if (chosen.length >= 4) break; if (far(color, chosen)) chosen.push(color); }
  const vivid = (c: { r: number; g: number; b: number }) => Math.max(c.r, c.g, c.b) - Math.min(c.r, c.g, c.b);
  const accent = averaged.filter(c => c.n > pixels * 0.004).sort((x, y) => vivid(y) - vivid(x))[0];
  if (accent && vivid(accent) > 80 && far(accent, chosen)) chosen.push(accent);
  else { const next = averaged.find(c => !chosen.includes(c) && far(c, chosen)); if (next) chosen.push(next); }
  return { colors: chosen.map(c => hex(c.r, c.g, c.b)), light: pixels ? light / pixels : 0, saturation: pixels ? saturation / pixels : 0 };
}

/** The look in words a person uses: its light, its colour, its cutting rhythm and its frame. */
function describe(ref: ReferenciaResumen, look: Look): { name: string; traits: string[] } {
  const light = look.light < 0.3 ? "Oscuro" : look.light > 0.6 ? "Claro" : "Tonos medios";
  const color = look.saturation < 0.08 ? "sobrio" : look.saturation > 0.3 ? "saturado" : "con color";
  const span = ref.duration || 0;
  const every = ref.shots > 1 && span ? span / ref.shots : 0;
  // Without shots on record the cutting is unknown, not continuous: it is left out.
  const rhythm = !ref.shots ? "" : ref.shots === 1 ? "Plano continuo" : every < 1.2 ? "Cortes rápidos" : every < 3 ? "Ritmo medio" : "Planos largos";
  const frame = (ref.aspect ?? 1.7) < 0.9 ? "Vertical" : (ref.aspect ?? 1.7) > 1.2 ? "Horizontal" : "Cuadrado";
  const cuts = rhythm && every ? `${rhythm} · un corte cada ${every.toFixed(1).replace(".", ",")} s` : rhythm;
  return { name: `${light} y ${color}`, traits: [cuts, frame, origin(ref.source)].filter(Boolean) };
}

/** Up to three references with enough frames, measured; when two read alike, the next one takes the place. */
async function ejemplos(): Promise<Estilo[]> {
  const candidates = (await loadReferencias()).filter(ref => ref.poster && ref.frames >= 3).slice(0, 8);
  const measured = await Promise.all(candidates.map(async ref => {
    const frames = await framesOf(ref);
    const look = await lookOf(frames);
    return { ref, frames, look, ...describe(ref, look) };
  }));
  const picked: Estilo[] = [];
  for (const estilo of measured) if (picked.length < 3 && !picked.some(other => other.name === estilo.name)) picked.push(estilo);
  for (const estilo of measured) if (picked.length < 3 && !picked.includes(estilo)) picked.push(estilo);
  return picked;
}

function Palette(props: { colors: string[]; large?: boolean }) {
  return (
    <span class="syka-estilos-palette" classList={{ "is-large": props.large }}>
      <For each={props.colors}>{color => <span style={{ background: color }} title={color} />}</For>
    </span>
  );
}

function EstiloCard(props: { item: Estilo; index: number; onOpen: () => void }) {
  const tall = () => (props.item.ref.aspect ?? 1.7) < 1;
  return (
    <button type="button" class="syka-estilos-card is-surface is-style syka-estilos-enter" style={enter(props.index)} onClick={() => props.onOpen()}>
      <div class="syka-estilos-mosaic" classList={{ "is-tall": tall() }}>
        <For each={props.item.frames.slice(0, tall() ? 3 : 2)}>{src => <img src={src} alt="" loading="lazy" />}</For>
        <span class="syka-estilos-badge">Ejemplo</span>
      </div>
      <Palette colors={props.item.look.colors} />
      <div class="syka-estilos-card-meta">
        <p class="syka-estilos-card-title">{props.item.name}</p>
        <div class="syka-estilos-chips"><For each={props.item.traits.slice(0, 2)}>{trait => <span>{trait}</span>}</For></div>
        <p class="syka-estilos-card-sub">De {props.item.ref.proyecto}</p>
      </div>
    </button>
  );
}

function EstiloDetail(props: { item: Estilo; onClose: () => void }) {
  const copy = (text: string, label: string) => void navigator.clipboard.writeText(text).then(() => toast.success(label), () => toast.error("No se pudo copiar"));
  const instruction = () => `Editá el video con el estilo «${props.item.name}»: paleta ${props.item.look.colors.join(", ")}; ${props.item.traits.slice(0, 2).join("; ").toLowerCase()}. Tomalo de la referencia ${props.item.ref.id} del proyecto ${props.item.ref.proyecto}.`;
  return (
    <Drawer kicker={`Ejemplo · medido de una referencia de ${props.item.ref.proyecto}`} title={props.item.name} onClose={props.onClose}
      actions={<>
        <button type="button" class="syka-estilos-button is-primary" onClick={() => copy(instruction(), "Instrucción copiada: pegásela al agente")}>Copiar instrucción para el agente</button>
        <Show when={isLink(props.item.ref.source)}><button type="button" class="syka-estilos-button" onClick={() => openExternal(props.item.ref.source)}><Glyph d={ICON.link} />Ver el original</button></Show>
      </>}>
      <section class="syka-estilos-block">
        <h3>Paleta</h3>
        <div class="syka-estilos-swatch-list">
          <For each={props.item.look.colors}>{color => (
            <button type="button" onClick={() => copy(color, `${color} copiado`)} title="Copiar">
              <span style={{ background: color }} /><code>{color}</code>
            </button>
          )}</For>
        </div>
      </section>
      <dl class="syka-estilos-facts">
        <div><dt>Luz</dt><dd>{Math.round(props.item.look.light * 100)}%</dd></div>
        <div><dt>Color</dt><dd>{Math.round(props.item.look.saturation * 100)}%</dd></div>
        <div><dt>Planos</dt><dd>{props.item.ref.shots || "—"}</dd></div>
        <div><dt>Duración</dt><dd>{props.item.ref.duration ? seconds(props.item.ref.duration) : "—"}</dd></div>
      </dl>
      <section class="syka-estilos-block">
        <h3>Ritmo y formato</h3>
        <div class="syka-estilos-chips is-large"><For each={props.item.traits}>{trait => <span>{trait}</span>}</For></div>
        <Show when={props.item.ref.cortes.length > 1}><div class="mt-3"><CutStrip cortes={props.item.ref.cortes} /></div></Show>
      </section>
      <section class="syka-estilos-block">
        <h3>De dónde sale</h3>
        <p class="syka-estilos-note">{props.item.ref.focus || "Referencia sin nota"}</p>
        <div class="syka-estilos-frames mt-3" classList={{ "is-tall": (props.item.ref.aspect ?? 1.7) < 1 }}>
          <For each={props.item.frames}>{src => <figure><img src={src} alt="" loading="lazy" /></figure>}</For>
        </div>
      </section>
    </Drawer>
  );
}

function EstilosTab(props: { query: string; onCount: (count: number) => void }) {
  const [open, setOpen] = createSignal<Estilo | null>(null);
  const [items] = createResource(async () => { const list = await ejemplos(); props.onCount(list.length); return list; });
  const visible = () => (items() ?? []).filter(item => !props.query.trim() || fold(`${item.name} ${item.traits.join(" ")} ${item.ref.proyecto} ${item.ref.focus}`).includes(fold(props.query.trim())));
  return (
    <>
      <p class="syka-estilos-lead">Un estilo es un look con nombre: paleta, luz, ritmo de cortes y formato. Estos ejemplos los midió Syka de tus referencias; copiá la instrucción y pedile al agente que edite con ese look.</p>
      <Switch>
        <Match when={items.loading && !items()}><Placeholder count={3} shape="recipe" /></Match>
        <Match when={items.error}><p class="syka-estilos-error">No se pudieron medir las referencias: {(items.error as Error).message}</p></Match>
        <Match when={!(items() ?? []).length}>
          <Empty title="Todavía no hay de dónde sacar estilos">
            Los estilos se miden de las referencias que analizó el agente. Pasale un link de Instagram, TikTok, YouTube o X y pedile que lo analice: vuelve acá como estilo.
          </Empty>
        </Match>
        <Match when={!visible().length}><Empty title="Nada coincide">Probá con otra palabra</Empty></Match>
        <Match when={true}><div class="syka-estilos-grid is-wide"><For each={visible()}>{(item, i) => <EstiloCard item={item} index={i()} onOpen={() => setOpen(item)} />}</For></div></Match>
      </Switch>
      <Show when={open()}>{item => <EstiloDetail item={item()} onClose={() => setOpen(null)} />}</Show>
    </>
  );
}

/* ---------- Recetas ---------- */

/** The frame of a recipe drawn to its proportions, so a vertical and a horizontal read at a glance. */
function FrameShape(props: { width: number; height: number }) {
  const tall = () => props.height > props.width;
  const w = () => tall() ? 20 * (props.width / props.height) : 28, h = () => tall() ? 20 : 28 * (props.height / props.width);
  return <span class="syka-estilos-frameshape" style={{ width: `${w()}px`, height: `${h()}px` }} aria-hidden="true" />;
}

/** A recipe's parts as one strip, each as long as its longest allowed time; the opening part carries the accent. */
function Structure(props: { sections: RecetaResumen["estructura"]; detailed?: boolean }) {
  const total = () => props.sections.reduce((sum, section) => sum + section.duracion.max, 0) || 1;
  return (
    <div class="syka-estilos-structure" classList={{ "is-detailed": props.detailed }}>
      <For each={props.sections}>{(section, i) => (
        <span style={{ "flex-grow": section.duracion.max / total() }} classList={{ "is-first": i() === 0 }} title={`${section.nombre} · ${section.duracion.min}–${section.duracion.max} s`}>
          <Show when={props.detailed}><b>{section.nombre}</b></Show>
        </span>
      )}</For>
    </div>
  );
}

function RecipeCard(props: { item: RecetaResumen; index: number; onOpen: () => void }) {
  const rules = () => props.item.estilo.length + props.item.sonido.length + props.item.ritmo.length;
  return (
    <button type="button" class="syka-estilos-card is-surface is-recipe syka-estilos-enter" style={enter(props.index)} onClick={() => props.onOpen()}>
      <div class="flex items-start justify-between gap-3">
        <div class="min-w-0">
          <p class="syka-estilos-card-title is-big">{props.item.nombre}</p>
          <p class="syka-estilos-card-sub is-mono">{props.item.formato.ancho}×{props.item.formato.alto} · {props.item.formato.fps} fps · {props.item.formato.duracion.min}–{props.item.formato.duracion.max} s</p>
        </div>
        <FrameShape width={props.item.formato.ancho} height={props.item.formato.alto} />
      </div>
      <p class="syka-estilos-card-desc">{props.item.descripcion}</p>
      <Structure sections={props.item.estructura} />
      <div class="syka-estilos-badges">
        <span class="syka-estilos-badge" classList={{ "is-mine": !props.item.fabrica }}>{props.item.fabrica ? "De fábrica" : "Tuya"}</span>
        <span class="syka-estilos-meta">Revisión {props.item.revision}</span>
        <Show when={rules()}><span class="syka-estilos-meta">{rules()} reglas</span></Show>
        <Show when={props.item.controles.length}><span class="syka-estilos-meta">{props.item.controles.length} controles</span></Show>
      </div>
    </button>
  );
}

function RuleList(props: { title: string; rules: string[] }) {
  return <Show when={props.rules.length}><section class="syka-estilos-block"><h3>{props.title}</h3><ul class="syka-estilos-rules"><For each={props.rules}>{rule => <li>{rule}</li>}</For></ul></section></Show>;
}

function RecipeDetail(props: { item: RecetaResumen; onClose: () => void }) {
  return (
    <Drawer kicker={`${props.item.fabrica ? "Receta de fábrica" : "Tu receta"} · revisión ${props.item.revision}`} title={props.item.nombre} onClose={props.onClose}>
      <p class="syka-estilos-lead is-flush">{props.item.cuandoUsar}</p>
      <dl class="syka-estilos-facts">
        <div><dt>Cuadro</dt><dd>{props.item.formato.ancho}×{props.item.formato.alto}</dd></div>
        <div><dt>Fotogramas</dt><dd>{props.item.formato.fps} fps</dd></div>
        <div><dt>Duración</dt><dd>{props.item.formato.duracion.min}–{props.item.formato.duracion.max} s</dd></div>
        <div><dt>Partes</dt><dd>{props.item.estructura.length}</dd></div>
      </dl>
      <section class="syka-estilos-block">
        <h3>Estructura</h3>
        <Structure sections={props.item.estructura} detailed />
        <ol class="syka-estilos-sections">
          <For each={props.item.estructura}>{section => (
            <li><div class="flex items-baseline justify-between gap-3"><b>{section.nombre}</b><span>{section.duracion.min}–{section.duracion.max} s</span></div><p>{section.proposito}</p></li>
          )}</For>
        </ol>
      </section>
      <RuleList title="Estilo" rules={props.item.estilo} />
      <RuleList title="Ritmo" rules={props.item.ritmo} />
      <RuleList title="Sonido" rules={props.item.sonido} />
      <RuleList title="Lo que revisa antes de entregar" rules={props.item.controles} />
    </Drawer>
  );
}

function RecetasTab(props: { query: string; onCount: (count: number) => void }) {
  const [open, setOpen] = createSignal<RecetaResumen | null>(null);
  const [items] = createResource(async () => {
    if (!isDesktop()) return [];
    const list = (await call({ action: "recetas" })).recetas ?? [];
    props.onCount(list.length);
    return list;
  });
  const visible = createMemo(() => {
    const q = fold(props.query.trim());
    return (items() ?? []).filter(item => !q || fold(`${item.nombre} ${item.descripcion} ${item.tipo}`).includes(q));
  });
  return (
    <>
      <p class="syka-estilos-lead">Cómo se arma cada tipo de video: estructura, reglas y lo que el agente revisa antes de entregar. Las tuyas salen de las correcciones que le fuiste haciendo.</p>
      <Switch>
        <Match when={items.loading && !items()}><Placeholder count={4} shape="recipe" /></Match>
        <Match when={items.error}><p class="syka-estilos-error">No se pudieron leer las recetas: {(items.error as Error).message}</p></Match>
        <Match when={!visible().length}><Empty title="Nada coincide">Probá con otra palabra</Empty></Match>
        <Match when={true}><div class="syka-estilos-grid is-wide"><For each={visible()}>{(item, i) => <RecipeCard item={item} index={i()} onOpen={() => setOpen(item)} />}</For></div></Match>
      </Switch>
      <Show when={open()}>{item => <RecipeDetail item={item()} onClose={() => setOpen(null)} />}</Show>
    </>
  );
}

/* ---------- Section ---------- */

export function EstilosView() {
  const saved = localStorage.getItem(TAB_KEY) as Tab | null;
  const [tab, setTab] = createSignal<Tab>(TABS.some(entry => entry.id === saved) ? saved! : "plantillas");
  const [query, setQuery] = createSignal("");
  const [counts, setCounts] = createSignal<Partial<Record<Tab, number>>>({});
  const count = (key: Tab) => (value: number) => setCounts(previous => ({ ...previous, [key]: value }));
  const choose = (next: Tab) => { setTab(next); setQuery(""); localStorage.setItem(TAB_KEY, next); };
  const placeholder = () => ({ plantillas: "Buscar plantillas", estilos: "Buscar estilos", recetas: "Buscar recetas", referencias: "Buscar referencias" })[tab()];
  return (
    <div class="syka-estilos">
      <header class="syka-estilos-head">
        <h1>Estilos</h1>
        <p>Cómo pueden verse tus videos: plantillas, estilos, recetas y las referencias que analizó el agente</p>
      </header>
      <div class="syka-estilos-bar">
        <Tabs value={tab()} counts={counts()} onChange={choose} />
        <SearchField value={query()} placeholder={placeholder()} onInput={setQuery} />
      </div>
      <div class="syka-estilos-body">
        <Switch>
          <Match when={tab() === "plantillas"}><PlantillasTab query={query()} /></Match>
          <Match when={tab() === "estilos"}><EstilosTab query={query()} onCount={count("estilos")} /></Match>
          <Match when={tab() === "recetas"}><RecetasTab query={query()} onCount={count("recetas")} /></Match>
          <Match when={tab() === "referencias"}><ReferenciasTab query={query()} onCount={count("referencias")} /></Match>
        </Switch>
      </div>
    </div>
  );
}
