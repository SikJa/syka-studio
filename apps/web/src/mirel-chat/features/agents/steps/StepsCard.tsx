/** @jsxImportSource react */
/**
 * Copiado de Syka Code (src/renderer/src/features/thread/steps/StepsCard.tsx)
 * el 2026-11-06. Cambios para Syka Studio:
 *  - Los datos salen de ./steps-model (los items de Studio son más simples).
 *  - El orbe es el de Syka Studio (AgentIdentityOrb) en lugar de SykaOrb.
 *  - Tres íconos más: skills (Sparkles), herramientas MCP (Plug) y lo que genera
 *    medios: música, efectos, voz, imagen, video o subtítulos (WandSparkles).
 *  - Las líneas no abren archivos: Studio no tiene el navegador de Syka Code.
 *
 * Los pasos de un turno como el «Thinking + Reasoning» de aicss.dev: el orbe
 * (compone mientras trabaja) con lo que hace ahora y, debajo, una corriente de
 * frases que sube sola detrás de un fundido: lo que va pensando, lo que cuenta
 * entre herramientas y cada paso en una línea con su ícono. Al terminar se
 * pliega en una frase y se vuelve a abrir con un toque, ya desplazable.
 */
import { useEffect, useMemo, useRef, useState, type JSX } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { FilePen, FileText, Folder, Globe, Plug, Search, Sparkles, SquareTerminal, WandSparkles, Wrench, type LucideIcon } from "lucide-react";
import type { Item } from "@diffusionstudio/agent-chat";
import { cn } from "../web-search/deps";
import { INSTANT, Shimmer, SWAP, swapVariants, useSize } from "../web-search/WebSearch";
import { AgentIdentityOrb } from "../agent-identity-orb";
import { SYKA_ORB_STATE } from "@/lib/syka-brand";
import { liveLabel, reasoningStream, summaryLabel, turnDuration, type StepIcon, type StreamLine } from "./steps-model";

const THINKING = "Pensando…";
/** El alto máximo de la corriente; con más, sube detrás de un fundido (y al abrirla, se desplaza). */
const MAX_H = 180;
const OPEN_MAX_H = 280;
const FADE = 18;
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const SYKA = { key: "codex", name: "Syka", orbState: SYKA_ORB_STATE, accent: "#a6b4c2" } as const;

const ICONS: Readonly<Record<StepIcon, LucideIcon>> = {
  terminal: SquareTerminal,
  file: FileText,
  search: Search,
  folder: Folder,
  globe: Globe,
  edit: FilePen,
  tool: Wrench,
  skill: Sparkles,
  mcp: Plug,
  create: WandSparkles,
};

function Line({ line, reduced }: { line: StreamLine; reduced: boolean }): JSX.Element {
  if (line.kind !== "step") {
    return <p className={cn("steps-line m-0 line-clamp-2 text-[11.5px] leading-[18px]", line.kind === "said" ? "text-fg-secondary" : "text-fg-tertiary")}>{line.text}</p>;
  }
  const Icon = line.icon === null ? Wrench : ICONS[line.icon];
  return (
    <p className="steps-line m-0 flex h-[18px] items-center gap-1.5 text-[11.5px] text-fg-secondary">
      <Icon aria-hidden="true" className="size-3 shrink-0 text-icon-secondary" strokeWidth={1.75} />
      <span className="min-w-0 truncate">{line.running ? <Shimmer reduced={reduced}>{line.text}</Shimmer> : line.text}</span>
    </p>
  );
}

export function StepsCard({ items, running, orb = true }: {
  /** Los pasos del turno (herramientas, resúmenes públicos y lo que dijo entre medio). */
  items: readonly Item[];
  running: boolean;
  /** Sin orbe propio: en vivo lo pone la mascota de Syka, que viaja a esa fila. */
  orb?: boolean;
}): JSX.Element {
  const reduced = useReducedMotion() === true;
  const [open, setOpen] = useState(false);
  const [fade, setFade] = useState({ top: false, bottom: true });
  const viewport = useRef<HTMLDivElement | null>(null);
  const [measureRef, labelWidth] = useSize<HTMLSpanElement>("width");
  const [streamRef, streamHeight] = useSize<HTMLDivElement>("height");
  // Mientras llega la respuesta los items cambian con cada palabra: solo se recalcula si cambió algún paso.
  const key = items.map(item => `${item.id}:${item.kind === "tool" ? item.status : ""}`).join("|");
  const last = items.at(-1);
  const liveKey = last === undefined ? "" : `${last.id}:${last.kind === "tool" ? last.status : "text" in last ? String(Math.min(400, last.text.length)) : ""}`;
  // eslint-disable-next-line react-hooks/exhaustive-deps -- las claves resumen `items`
  const text = useMemo(() => (running ? (liveLabel(items) ?? THINKING) : summaryLabel(items)), [running, liveKey, key]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const lines = useMemo(() => reasoningStream(items), [liveKey, key]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const took = useMemo(() => (running ? null : turnDuration(items)), [running, key]);

  // En marcha está siempre abierta; al terminar se pliega y se abre con un toque.
  const expanded = running || open;
  const scrollable = !running && open;
  const contentH = streamHeight ?? 0;
  const maxH = scrollable ? OPEN_MAX_H : MAX_H;
  const capped = contentH > maxH;
  const viewH = lines.length === 0 ? 0 : Math.min(contentH, maxH);
  // En marcha la corriente sube sola: se ve lo último, con el fundido arriba.
  const translate = !scrollable && capped ? maxH - contentH : 0;
  const showTop = scrollable ? fade.top : capped;
  const showBottom = scrollable && capped && fade.bottom;
  const mask = capped ? `linear-gradient(to bottom, transparent 0, #000 ${String(showTop ? FADE : 0)}px, #000 calc(100% - ${String(showBottom ? FADE : 0)}px), transparent 100%)` : "none";

  useEffect(() => {
    if (!scrollable || viewport.current === null) return;
    viewport.current.scrollTop = 0;
    setFade({ top: false, bottom: true });
  }, [scrollable]);

  const swap = reduced ? INSTANT : SWAP;
  const still = reduced ? "none" : null;

  return (
    <div data-slot="steps-card" data-status={running ? "working" : "done"} className="flex w-full max-w-full flex-col text-fg">
      <button
        type="button"
        onClick={running ? undefined : () => setOpen(value => !value)}
        aria-expanded={expanded}
        className={cn(
          "group flex h-7 w-fit max-w-full items-center gap-2 rounded-lg bg-transparent pr-1 pl-0 text-left text-fg-secondary outline-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg-tertiary",
          running ? "cursor-default" : "cursor-pointer hover:text-fg",
        )}
      >
        {/* El orbe compone mientras trabaja y queda quieto al terminar. */}
        {orb ? (
          <span className="flex size-7 shrink-0 items-center justify-center">
            <AgentIdentityOrb agent={SYKA} variant="message" state={SYKA_ORB_STATE} working={running} paused={!running || reduced} />
          </span>
        ) : null}
        <motion.span aria-live="polite" className="relative grid min-w-0 overflow-x-clip" initial={false} animate={{ width: labelWidth ?? "auto" }} transition={swap}>
          <span ref={measureRef} aria-hidden="true" className="pointer-events-none invisible absolute top-0 left-0 max-w-[min(520px,60vw)] truncate text-[12px] font-medium whitespace-nowrap">
            {text}
          </span>
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span key={text} variants={swapVariants} initial="enter" animate="center" exit="exit" transition={swap} className="max-w-[min(520px,60vw)] truncate text-[12px] font-medium whitespace-nowrap">
              {running ? <Shimmer reduced={reduced}>{text}</Shimmer> : text}
            </motion.span>
          </AnimatePresence>
        </motion.span>
        {took === null ? null : <span className="shrink-0 text-[11.5px] whitespace-nowrap text-fg-tertiary">· {took}</span>}
      </button>

      {/* Se pliega con grid-rows (0fr ↔ 1fr), como la referencia. */}
      <div
        className={cn("grid", orb ? "pl-9" : "pl-0")}
        style={{
          gridTemplateRows: expanded ? "1fr" : "0fr",
          opacity: expanded ? 1 : 0,
          pointerEvents: expanded ? undefined : "none",
          transition: still ?? `grid-template-rows 320ms ${EASE}, opacity 220ms ease`,
        }}
      >
        <div className="min-h-0 overflow-hidden">
          {lines.length === 0 ? null : (
            <div
              ref={viewport}
              className={cn("mt-1", scrollable ? "overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" : "overflow-hidden")}
              style={{ height: viewH, maskImage: mask, WebkitMaskImage: mask, transition: still ?? `height 360ms ${EASE}` }}
              onScroll={
                scrollable
                  ? event => {
                      const node = event.currentTarget;
                      setFade({ top: node.scrollTop > 1, bottom: node.scrollTop + node.clientHeight < node.scrollHeight - 1 });
                    }
                  : undefined
              }
            >
              <div ref={streamRef} className="flex flex-col gap-1.5 will-change-transform" style={{ transform: `translateY(${String(translate)}px)`, transition: still ?? `transform 560ms ${EASE}` }}>
                {lines.map(line => (
                  <Line key={line.id} line={line} reduced={reduced} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
