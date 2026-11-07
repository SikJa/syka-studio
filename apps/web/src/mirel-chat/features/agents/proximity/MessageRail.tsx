/** @jsxImportSource react */
/**
 * Copiado de Syka Code (src/renderer/src/features/thread/proximity/MessageRail.tsx)
 * el 2026-11-07. Cambios para Syka Studio:
 *  - Los mensajes salen de los items de Studio (usuario y respuestas, sin los
 *    comentarios entre herramientas).
 *  - La lista de marcados es un panel propio anclado al botón (Studio no tiene el
 *    Popover ni el Tooltip de Syka Code); se cierra con Escape o tocando afuera.
 *  - Los textos van en ./strings y el color de los marcados es el acento de Studio.
 *
 * Riel de mensajes a la izquierda del chat: la Proximity Sidebar de Rare UI con un
 * guion por mensaje (los tuyos, más fuertes) y, al pasar por uno, su vista previa
 * con el marcador, como en Codex. Pulsar un guion lleva a ese mensaje.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type JSX } from "react";
import { createPortal } from "react-dom";
import { Bookmark, MessageCircle, Sparkle } from "lucide-react";
import type { Item } from "@diffusionstudio/agent-chat";
import { cn } from "../web-search/deps";
import ProximitySidebar, { type ProximitySection } from "./ProximitySidebar";
import { useThreadBookmarks } from "./bookmarks";
import { fmt, rail } from "./strings";
import "./rail.css";

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-tertiary";

/** Id del contenedor de cada mensaje en el chat: el riel salta a él. */
export function messageAnchorId(itemId: string): string {
  return `syka-msg-${itemId}`;
}

interface RailMessage {
  readonly id: string;
  readonly role: "user" | "agent";
  readonly title: string;
  readonly excerpt: string;
}

/** Texto plano de un mensaje: sin marcas de Markdown ni bloques de código. */
function plain(text: string): string[] {
  return text
    .replaceAll(/```[\s\S]*?```/g, " ")
    .replaceAll(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replaceAll(/[*_`#>~|]/g, "")
    .split("\n")
    .map(line => line.trim())
    .filter(line => line !== "");
}

/** Cada mensaje se resume una vez: los que no cambian conservan su objeto entre palabras. */
const summaries = new WeakMap<Item, RailMessage | null>();

export function railMessages(items: readonly Item[]): RailMessage[] {
  const messages: RailMessage[] = [];
  for (const item of items) {
    const cached = summaries.get(item);
    if (cached !== undefined) {
      if (cached !== null) messages.push(cached);
      continue;
    }
    const message = summarize(item);
    summaries.set(item, message);
    if (message !== null) messages.push(message);
  }
  return messages;
}

function summarize(item: Item): RailMessage | null {
  const text = item.kind === "user" ? item.text : item.kind === "assistant" && item.phase !== "commentary" ? item.text : null;
  if (text === null) return null;
  const [title, ...rest] = plain(text);
  if (title === undefined) return null;
  return { id: item.id, role: item.kind === "user" ? "user" : "agent", title, excerpt: rest.join(" ") };
}

const HIDE_DELAY = 160;

function RoleIcon({ role }: { role: RailMessage["role"] }): JSX.Element {
  return role === "user" ? <MessageCircle aria-hidden="true" className="size-3.5 shrink-0 text-icon-tertiary" /> : <Sparkle aria-hidden="true" className="size-3.5 shrink-0 text-icon-tertiary" />;
}

/** Encima del riel, si hay marcados en este chat: la lista de esos mensajes; elegir uno lleva a él. */
function MarkedList({ entries, onGo, onUnmark }: { entries: readonly RailMessage[]; onGo: (id: string) => void; onUnmark: (id: string) => void }): JSX.Element {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const panel = useRef<HTMLDivElement | null>(null);
  const [at, setAt] = useState({ top: 0, left: 0 });
  const label = fmt(rail.marked, { count: entries.length });
  useEffect(() => {
    if (!open) return undefined;
    const close = (event: PointerEvent | KeyboardEvent) => {
      if (event instanceof KeyboardEvent ? event.key === "Escape" : !panel.current?.contains(event.target as Node) && !trigger.current?.contains(event.target as Node)) setOpen(false);
    };
    window.addEventListener("pointerdown", close, true);
    window.addEventListener("keydown", close, true);
    return () => {
      window.removeEventListener("pointerdown", close, true);
      window.removeEventListener("keydown", close, true);
    };
  }, [open]);
  return (
    <>
      <button
        ref={trigger}
        type="button"
        title={label}
        aria-label={label}
        aria-expanded={open}
        className={cn("mb-2 -ml-1.5 flex h-6 items-center gap-1 rounded-md px-1.5 text-xs text-fg-tertiary tabular-nums hover:bg-ghost-hover hover:text-fg", focusRing)}
        onClick={() => {
          const rect = trigger.current?.getBoundingClientRect();
          if (rect) setAt({ top: rect.top, left: rect.right + 8 });
          setOpen(value => !value);
        }}
      >
        <Bookmark aria-hidden="true" className="size-3.5 fill-current text-syka-accent" />
        {entries.length}
      </button>
      {open
        ? createPortal(
            <div ref={panel} role="dialog" aria-label={rail.markedTitle} className="syka-rail-emerge fixed z-50 w-80 max-w-[calc(100vw-24px)] rounded-xl bg-raised-opaque p-1.5 shadow-prominent" style={{ top: at.top, left: at.left }}>
              <p className="px-2 pt-1 pb-1.5 text-xs font-medium text-fg-tertiary">{rail.markedTitle}</p>
              <ul className="m-0 flex max-h-80 list-none flex-col gap-px overflow-y-auto p-0">
                {entries.map(entry => (
                  <li key={entry.id} className="flex items-start gap-1 rounded-md hover:bg-row-hover">
                    <button
                      type="button"
                      className={cn("flex min-w-0 flex-1 items-start gap-2 rounded-md px-2 py-1.5 text-left", focusRing)}
                      onClick={() => {
                        setOpen(false);
                        onGo(entry.id);
                      }}
                    >
                      <span className="mt-0.5">
                        <RoleIcon role={entry.role} />
                      </span>
                      <span className="flex min-w-0 flex-col">
                        <span className="truncate text-sm text-fg">{entry.title}</span>
                        {entry.excerpt === "" ? null : <span className="truncate text-xs text-fg-tertiary">{entry.excerpt}</span>}
                      </span>
                    </button>
                    <button
                      type="button"
                      aria-label={rail.unmark}
                      title={rail.unmark}
                      className={cn("mt-1 mr-1 flex size-6 shrink-0 items-center justify-center rounded-md text-syka-accent hover:bg-ghost-hover", focusRing)}
                      onClick={() => onUnmark(entry.id)}
                    >
                      <Bookmark aria-hidden="true" className="size-3.5 fill-current" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}

export function MessageRail({
  threadId,
  items,
  reveal,
  className = "",
}: {
  threadId: string;
  items: readonly Item[];
  /** Pinta un mensaje que quedó fuera de la ventana del chat («Ver mensajes anteriores») y lo devuelve. */
  reveal?: (id: string) => HTMLElement | null;
  className?: string;
}): JSX.Element | null {
  const messages = useMemo(() => railMessages(items), [items]);
  const byId = useMemo(() => new Map(messages.map(message => [message.id, message])), [messages]);
  // Mientras llega la respuesta, la lista de items cambia con cada palabra: las secciones solo
  // cambian si cambia algún mensaje, así el riel no vuelve a medirlo todo ni a
  // reinstalar sus escuchas de scroll en cada palabra.
  const sectionsKey = JSON.stringify(messages.map((message): ProximitySection => ({ id: message.id, label: message.title, kind: message.role === "user" ? "title" : "body" })));
  const sections = useMemo(() => JSON.parse(sectionsKey) as ProximitySection[], [sectionsKey]);
  const { marked, toggle } = useThreadBookmarks(threadId);
  const [preview, setPreview] = useState<{ id: string; top: number; left: number } | null>(null);
  const hideTimer = useRef<number | null>(null);

  const keep = useCallback(() => {
    if (hideTimer.current !== null) window.clearTimeout(hideTimer.current);
    hideTimer.current = null;
  }, []);
  const hideSoon = useCallback(() => {
    keep();
    hideTimer.current = window.setTimeout(() => setPreview(null), HIDE_DELAY);
  }, [keep]);
  useEffect(() => keep, [keep]);

  const resolve = useCallback((id: string) => document.getElementById(messageAnchorId(id)), []);
  const onPreview = useCallback(
    (id: string | null, node: HTMLElement | null) => {
      if (id === null || node === null) {
        hideSoon();
        return;
      }
      keep();
      const rect = node.getBoundingClientRect();
      // A la derecha de donde llega el guion más largo, a la altura del que se apunta;
      // sin salirse de la ventana cuando el chat es angosto.
      setPreview({ id, top: rect.top + rect.height / 2, left: Math.min(rect.left + 120, window.innerWidth - 22 * 16 - 12) });
    },
    [hideSoon, keep],
  );

  const markedEntries = useMemo(() => messages.filter(message => marked.has(message.id)), [messages, marked]);
  const go = useCallback(
    (id: string) => {
      const reduce = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      (resolve(id) ?? reveal?.(id) ?? null)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    },
    [resolve, reveal],
  );

  if (messages.length < 2) return null;
  const shown = preview === null ? undefined : byId.get(preview.id);

  return (
    <>
      <ProximitySidebar
        className={className} sections={sections} navLabel={rail.label} dashLabel={rail.goTo} marked={marked} resolve={resolve} {...(reveal === undefined ? {} : { reveal })} onPreview={onPreview}
        header={markedEntries.length === 0 ? null : <MarkedList entries={markedEntries} onGo={go} onUnmark={toggle} />}
      />
      {preview === null || shown === undefined
        ? null
        : createPortal(
            <div
              role="tooltip"
              className="syka-rail-emerge fixed z-50 flex w-[22rem] max-w-[calc(100vw-24px)] -translate-y-1/2 flex-col gap-1.5 rounded-xl bg-raised-opaque px-3.5 py-3 shadow-prominent"
              style={{ top: preview.top, left: Math.max(12, preview.left) }}
              onPointerEnter={keep}
              onPointerLeave={hideSoon}
            >
              <div className="flex items-center gap-2">
                <RoleIcon role={shown.role} />
                <span className="min-w-0 flex-1 truncate text-sm font-semibold text-fg">{shown.title}</span>
                <button
                  type="button"
                  aria-pressed={marked.has(shown.id)}
                  aria-label={marked.has(shown.id) ? rail.unmark : rail.mark}
                  title={marked.has(shown.id) ? rail.unmark : rail.mark}
                  className={cn("-mr-1 flex size-6 shrink-0 items-center justify-center rounded-md text-icon-tertiary hover:bg-ghost-hover hover:text-fg", focusRing)}
                  onClick={() => toggle(shown.id)}
                >
                  <Bookmark aria-hidden="true" className={cn("size-3.5", marked.has(shown.id) ? "fill-current text-syka-accent" : null)} />
                </button>
              </div>
              {shown.excerpt === "" ? null : <p className="m-0 line-clamp-3 text-sm leading-snug text-fg-secondary">{shown.excerpt}</p>}
            </div>,
            document.body,
          )}
    </>
  );
}

/**
 * La ventana del riel: con muchos mensajes los guiones ya no ocupan todo el
 * alto. Se ve un tramo centrado, que gira como una rueda: sigue al mensaje en
 * pantalla (el guion activo queda en el medio) y arranca mostrando los últimos.
 * Los bordes se desvanecen para que no corte en seco.
 */
export function RailWindow({ children }: { children: JSX.Element }): JSX.Element {
  const box = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const element = box.current;
    if (element === null) return undefined;
    element.scrollTop = element.scrollHeight;
    const follow = (): void => {
      const active = element.querySelector<HTMLElement>('[aria-current="location"]');
      if (active === null) return;
      const target = active.offsetTop - element.clientHeight / 2 + active.offsetHeight / 2;
      if (typeof element.scrollTo === "function") element.scrollTo({ top: Math.max(0, target), behavior: "smooth" });
      else element.scrollTop = Math.max(0, target);
    };
    const observer = new MutationObserver(follow);
    observer.observe(element, { subtree: true, attributes: true, attributeFilter: ["aria-current"] });
    follow();
    return () => observer.disconnect();
  }, []);
  return (
    <div
      ref={box}
      className="pointer-events-none absolute top-1/2 left-0 z-10 max-h-[min(36vh,340px)] -translate-y-1/2 overflow-y-auto [scrollbar-width:none] [mask-image:linear-gradient(to_bottom,transparent,black_14%,black_86%,transparent)] [&_nav>div]:pointer-events-auto"
    >
      {children}
    </div>
  );
}
