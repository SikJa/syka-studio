/** @jsxImportSource react */
/**
 * Copiado de Syka Code (src/renderer/src/features/composer/PermissionPicker.tsx)
 * el 2026-11-07, con sus textos (i18n es.policies) e íconos. Cambios para Syka Studio:
 *  - El menú es propio (Studio no tiene el DropdownMenu de Syka Code): se abre hacia
 *    arriba desde la píldora y se cierra con Escape o tocando afuera.
 *  - El modo se guarda en las preferencias de Studio (agent-chat/store).
 *  - Claude, Codex y los motores ACP piden aprobación; con un motor sin ese canal
 *    (Pi, Antigravity por CLI, Gemini Web) la píldora queda en «Acceso completo» y lo dice.
 */
import { useEffect, useRef, useState, type JSX } from "react";
import { createPortal } from "react-dom";
import { createRoot as createSolidRoot, createEffect } from "solid-js";
import { Check, FilePen, Hand, ScanFace, ShieldAlert, SlidersHorizontal, type LucideIcon } from "lucide-react";
import type { ApprovalPolicy } from "@diffusionstudio/agent-chat";
import { approvalPolicy, setApprovalPolicy } from "@/agent-chat/store";

const POLICIES: readonly ApprovalPolicy[] = ["ask", "autoReview", "acceptEdits", "full", "engineDefault"];

export const POLICY_ICONS: Readonly<Record<ApprovalPolicy, LucideIcon>> = {
  ask: Hand,
  autoReview: ScanFace,
  acceptEdits: FilePen,
  full: ShieldAlert,
  engineDefault: SlidersHorizontal,
};

/** Syka Code's es.policies. */
const POLICY_TEXT: Readonly<Record<ApprovalPolicy, { label: string; description: string }>> = {
  ask: { label: "Solicitar aprobación", description: "Pedir siempre confirmación antes de editar archivos externos y usar internet" },
  autoReview: { label: "Aprobar por mí", description: "Solicita aprobación solo para las acciones detectadas como potencialmente inseguras" },
  acceptEdits: { label: "Aceptar ediciones", description: "Edita archivos del proyecto sin preguntar; pregunta antes de ejecutar comandos" },
  full: { label: "Acceso completo", description: "Acceso sin restricciones a internet y a cualquier archivo de tu ordenador" },
  engineDefault: { label: "Personalizado", description: "Usa los permisos definidos en la configuración del motor" },
};

/** The Solid preference, read from React. */
function useApprovalPolicy(): ApprovalPolicy {
  const [value, setValue] = useState<ApprovalPolicy>(() => approvalPolicy());
  useEffect(() => createSolidRoot(dispose => { createEffect(() => setValue(approvalPolicy())); return dispose; }), []);
  return value;
}

export function PermissionPicker({ supported, disabled = false }: {
  /** The selected engine can ask before acting (Claude, Codex and the ACP engines). */
  supported: boolean;
  disabled?: boolean;
}): JSX.Element {
  const stored = useApprovalPolicy();
  const value: ApprovalPolicy = supported ? stored : "full";
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLSpanElement | null>(null);
  const menu = useRef<HTMLDivElement | null>(null);
  // The menu lives on the page (a portal): inside the composer's own stacking context the chat
  // drew over it. It opens upward from the pill, as in Syka Code.
  const [at, setAt] = useState<{ left: number; bottom?: number; top?: number; room?: number }>({ left: 0, bottom: 0 });
  const Icon = POLICY_ICONS[value];
  const risky = value === "full";

  useEffect(() => {
    if (!open) return undefined;
    const close = (event: PointerEvent | KeyboardEvent) => {
      if (event instanceof KeyboardEvent ? event.key === "Escape" : !root.current?.contains(event.target as Node) && !menu.current?.contains(event.target as Node)) {
        if (event instanceof KeyboardEvent) event.stopPropagation();
        setOpen(false);
      }
    };
    window.addEventListener("pointerdown", close, true);
    window.addEventListener("keydown", close, true);
    return () => { window.removeEventListener("pointerdown", close, true); window.removeEventListener("keydown", close, true); };
  }, [open]);

  return (
    <span ref={root} className="agent-permission-picker">
      <button
        type="button"
        className="agent-composer-access"
        data-risky={risky}
        disabled={disabled}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Cambiar permisos: ${POLICY_TEXT[value].label}`}
        title={supported ? "Cambiar permisos" : "Este proveedor no puede pedir aprobación: trabaja con acceso completo."}
        onClick={() => {
          const rect = root.current?.getBoundingClientRect();
          // Above the pill when the menu fits there, else on the roomier side; it never runs past the window and
          // scrolls inside what is left.
          if (rect) {
            const above = rect.top - 22, below = window.innerHeight - rect.bottom - 22, left = Math.max(8, rect.left - 6);
            setAt(above >= 380 || above >= below ? { left, bottom: window.innerHeight - rect.top + 10, room: above } : { left, top: rect.bottom + 10, room: below });
          }
          setOpen(current => !current);
        }}
      >
        <Icon size={14} aria-hidden="true" />
        <span>{POLICY_TEXT[value].label}</span>
      </button>
      {open ? createPortal(
        <div ref={menu} role="menu" aria-label="¿Cómo deben aprobarse las acciones?" className="agent-permission-menu" data-side={at.top === undefined ? 'top' : 'bottom'} style={{ left: at.left, bottom: at.bottom, top: at.top, maxHeight: at.room }}>
          <p className="agent-permission-menu-title">¿Cómo deben aprobarse las acciones?</p>
          {!supported ? <p className="agent-permission-menu-note">Este proveedor no puede pedir aprobación: trabaja con acceso completo.</p> : null}
          {POLICIES.map(policy => {
            const ItemIcon = POLICY_ICONS[policy];
            const selected = policy === value;
            const available = supported || policy === "full";
            return (
              <button
                key={policy}
                type="button"
                role="menuitemradio"
                aria-checked={selected}
                disabled={!available}
                className="agent-permission-option"
                data-risky={policy === "full"}
                onClick={() => { setApprovalPolicy(policy); setOpen(false); }}
              >
                <ItemIcon aria-hidden="true" className="agent-permission-option-icon" />
                <span className="agent-permission-option-text">
                  <span>{POLICY_TEXT[policy].label}</span>
                  <small>{POLICY_TEXT[policy].description}</small>
                </span>
                <Check aria-hidden="true" className="agent-permission-option-check" style={{ visibility: selected ? "visible" : "hidden" }} />
              </button>
            );
          })}
        </div>,
        document.body,
      ) : null}
    </span>
  );
}
