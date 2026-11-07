/** @jsxImportSource react */
/**
 * Tarjeta de permiso, adaptada de Syka Code (src/renderer/src/features/approvals/ApprovalCard.tsx,
 * 2026-11-07): ícono del tipo de acción, la pregunta, el comando o archivo exacto en un bloque
 * mono y los botones abajo. Cambios para Syka Studio:
 *  - Va pegada arriba del composer y el chat sigue visible detrás (Sikora, 2026-11-07).
 *  - Las opciones llegan como la pregunta «permission» del host; cada botón responde con un clic.
 *  - Intro elige la opción principal y Escape rechaza, salvo que se esté escribiendo.
 */
import { useEffect, type JSX } from "react";
import { FilePen, FileSearch, Globe, ShieldQuestion, SquareTerminal, Wrench, type LucideIcon } from "lucide-react";
import type { Question } from "@diffusionstudio/agent-chat";
import "./approval-card.css";

const ICONS: Readonly<Record<string, LucideIcon>> = {
  Comando: SquareTerminal,
  Edición: FilePen,
  Internet: Globe,
  Lectura: FileSearch,
  Herramienta: Wrench,
};

const DENIAL = /rechaz|deneg|deny|reject|no permitir/i;

/** Primary (allow) first, the denial last; the rest keep the engine's order. */
export function approvalChoices(question: Question): { primary?: string; denial?: string; others: string[] } {
  const labels = question.options.map(option => option.label);
  const denial = labels.find(label => DENIAL.test(label)) ?? (labels.length > 1 ? labels.at(-1) : undefined);
  const primary = labels.find(label => label !== denial);
  return { primary, denial, others: labels.filter(label => label !== primary && label !== denial) };
}

/** A file path as folder + name, so the name reads first. */
function PathDetail({ path }: { path: string }): JSX.Element {
  const cut = Math.max(path.lastIndexOf("\\"), path.lastIndexOf("/"));
  return <>{cut > 0 ? <span className="syka-approval-dim">{path.slice(0, cut + 1)}</span> : null}{path.slice(cut + 1)}</>;
}

export function ApprovalCard({ question, busy = false, onAnswer }: {
  question: Question;
  /** The answer is on its way: buttons wait. */
  busy?: boolean;
  onAnswer(label: string): void;
}): JSX.Element {
  const Icon = ICONS[question.header] ?? ShieldQuestion;
  const { primary, denial, others } = approvalChoices(question);
  const detail = question.context?.trim();
  const command = question.header === "Comando";
  const path = (question.header === "Edición" || question.header === "Lectura") && detail && !detail.includes("\n");

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (busy || event.defaultPrevented || event.isComposing) return;
      const target = event.target as HTMLElement | null;
      // Like Syka Code: never while writing in the composer or another field.
      if (target?.closest("textarea, input, [contenteditable=true]")) return;
      if (event.key === "Enter" && primary) { event.preventDefault(); onAnswer(primary); }
      else if (event.key === "Escape" && denial) { event.preventDefault(); onAnswer(denial); }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [busy, primary, denial, onAnswer]);

  const button = (label: string, tone: "primary" | "secondary" | "ghost") => (
    <button key={label} type="button" className="syka-approval-button" data-tone={tone} disabled={busy}
      title={question.options.find(option => option.label === label)?.description || undefined} onClick={() => onAnswer(label)}>
      <span>{label}</span>
      {tone === "primary" ? <kbd aria-hidden="true">↵</kbd> : label === denial ? <kbd aria-hidden="true">Esc</kbd> : null}
    </button>
  );

  return (
    <section className="syka-approval" role="group" aria-label={question.question} aria-busy={busy}>
      <header className="syka-approval-head">
        <span className="syka-approval-icon" aria-hidden="true"><Icon size={15} strokeWidth={1.75} /></span>
        <h4>{question.question}</h4>
      </header>
      {detail ? (
        <pre className="syka-approval-detail" title={detail} data-kind={command ? "command" : path ? "path" : "text"}>
          {command ? <span className="syka-approval-dim" aria-hidden="true">$ </span> : null}
          {path ? <PathDetail path={detail} /> : detail}
        </pre>
      ) : null}
      <footer className="syka-approval-actions">
        {primary ? button(primary, "primary") : null}
        {others.map(label => button(label, "secondary"))}
        {denial ? button(denial, "ghost") : null}
      </footer>
    </section>
  );
}
