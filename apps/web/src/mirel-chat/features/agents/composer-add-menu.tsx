/** @jsxImportSource react */
import { createPortal } from 'react-dom';
import { Fragment, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { Paperclip, Sparkles } from 'lucide-react';
import type { AgentComposerMenuAction, AgentComposerMenuTone } from './agent-composer';
import './composer-add-menu.css';

/**
 * Syka Code's `TileIcon` (design-system/TileIcon.tsx): each action in a rounded
 * square of its own color with the symbol in white, like the app icons.
 */
const TONES: Readonly<Record<AgentComposerMenuTone, string>> = {
  blue: 'linear-gradient(145deg, #5AB2FF 0%, #2F6BF5 100%)',
  orange: 'linear-gradient(145deg, #FFA45C 0%, #F0508A 100%)',
  green: 'linear-gradient(145deg, #4FD98A 0%, #16A06A 100%)',
  amber: 'linear-gradient(145deg, #FFC94D 0%, #F08A1C 100%)',
  violet: 'linear-gradient(145deg, #38BDF8 0%, #6366F1 55%, #C026D3 100%)',
  slate: 'linear-gradient(145deg, #8A94A6 0%, #4B5563 100%)',
};
function TileIcon({ tone, children }: { tone: AgentComposerMenuTone; children: ReactNode }) {
  return <span aria-hidden="true" className="syka-composer-add-tile" style={{ backgroundImage: TONES[tone] }}>{children}</span>;
}

const ADD_HEADING = 'Agregar';
/** Nearest the menu gets to the window edge, and its gap above the composer card. */
const MARGIN = 8;
/** Narrowest the menu gets on a narrow composer, as Syka Code's `min-w-64`. */
const MIN_WIDTH = 248;

/**
 * The composer «+» menu, after Syka Code's `AddMenu.tsx`: a panel as wide as the
 * composer card, in its own glass, with what can be added and then the tools,
 * each under a grey heading. Only the actions that work here are listed: one the
 * caller marks disabled (no open project, for example) is left out, not greyed.
 */
export function ComposerAddMenu({ open, anchor, panelRef, id, actions, onFiles, onClose }: {
  open: boolean; anchor: RefObject<HTMLButtonElement | null>; panelRef: RefObject<HTMLDivElement | null>;
  id: string; actions: readonly AgentComposerMenuAction[]; onFiles?: () => void; onClose(): void;
}) {
  const [mounted, setMounted] = useState(open), [shown, setShown] = useState(false);
  const [style, setStyle] = useState<CSSProperties>({ left: MARGIN, top: MARGIN });
  const [origin, setOrigin] = useState('bottom-left');
  const close = useRef(onClose); close.current = onClose;
  useLayoutEffect(() => {
    if (open) { setMounted(true); return; }
    setShown(false);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.sykaMotion === 'reduced';
    const duration = Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--dropdown-close-dur')) || 150;
    const timer = setTimeout(() => setMounted(false), reduced ? 0 : duration); return () => clearTimeout(timer);
  }, [open]);
  useLayoutEffect(() => {
    if (!mounted || !open || !anchor.current || !panelRef.current) return;
    const trigger = anchor.current, panel = panelRef.current;
    const place = () => {
      // Out of the composer card, as in Syka Code: same width, same material.
      const owner = trigger.closest('.agent-composer');
      const card = (owner?.querySelector('.agent-composer-surface') ?? owner ?? trigger).getBoundingClientRect();
      const material = getComputedStyle(owner?.querySelector('.agent-composer-surface') ?? trigger);
      const fill = material.getPropertyValue('--agent-composer-fill').trim();
      const width = Math.min(Math.max(card.width, MIN_WIDTH), innerWidth - MARGIN * 2);
      const height = panel.offsetHeight;
      const above = card.top - height - MARGIN >= MARGIN || card.bottom + height + MARGIN > innerHeight;
      setOrigin(above ? 'bottom-left' : 'top-left');
      setStyle({
        width, left: Math.max(MARGIN, Math.min(card.left, innerWidth - width - MARGIN)),
        ...(above ? { bottom: Math.max(MARGIN, innerHeight - card.top + MARGIN) } : { top: Math.min(card.bottom + MARGIN, innerHeight - height - MARGIN) }),
        maxHeight: Math.max(120, (above ? card.top : innerHeight - card.bottom) - MARGIN * 2),
        fontFamily: material.fontFamily,
        '--syka-add-glass': fill ? `color-mix(in srgb, ${fill} 62%, transparent)` : material.backgroundColor,
        '--syka-add-edge': material.borderTopColor,
        '--syka-add-color': material.color,
      } as CSSProperties & Record<`--${string}`, string>);
    };
    place(); const frame = requestAnimationFrame(() => { setShown(true); panel.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus(); });
    const observer = new ResizeObserver(place); observer.observe(panel);
    const owner = trigger.closest('.agent-composer'); if (owner) observer.observe(owner);
    return () => { cancelAnimationFrame(frame); observer.disconnect(); };
  }, [mounted, open, anchor, panelRef]);
  useEffect(() => {
    if (!open) return;
    const outside = (event: Event) => { if (event.target instanceof Node && !panelRef.current?.contains(event.target) && !anchor.current?.contains(event.target)) close.current(); };
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') { event.preventDefault(); close.current(); anchor.current?.focus(); } };
    const scroll = (event: Event) => { if (!(event.target instanceof Node) || !panelRef.current?.contains(event.target)) close.current(); };
    document.addEventListener('pointerdown', outside); document.addEventListener('keydown', escape);
    window.addEventListener('resize', scroll); window.addEventListener('scroll', scroll, true);
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape); window.removeEventListener('resize', scroll); window.removeEventListener('scroll', scroll, true); };
  }, [open, anchor, panelRef]);
  const choose = (action: () => void) => { close.current(); action(); };
  if (!mounted) return null;
  const items: AgentComposerMenuAction[] = [
    ...(onFiles ? [{ id: 'files', label: 'Archivos', description: 'Adjuntá imágenes, videos, audio o documentos de tu computadora.', icon: <Paperclip strokeWidth={2.5}/>, tone: 'blue' as const, onSelect: onFiles }] : []),
    ...actions.filter(action => !action.disabled),
  ];
  return createPortal(<div ref={panelRef} id={id} role="menu" aria-label="Agregar al chat" data-origin={origin} className={`syka-composer-add-menu t-dropdown ${shown ? 'is-open' : open ? '' : 'is-closing'}`} style={style} onKeyDown={event => {
    if (event.key === 'Escape') { event.preventDefault(); close.current(); anchor.current?.focus(); }
    if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
      const buttons = Array.from(panelRef.current!.querySelectorAll<HTMLButtonElement>('button:not(:disabled)'));
      const current = buttons.indexOf(document.activeElement as HTMLButtonElement);
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 : (current + (event.key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length;
      event.preventDefault(); buttons[next]?.focus();
    }
    if (event.key === 'Tab') close.current();
    event.stopPropagation();
  }} onKeyUp={event => event.stopPropagation()}>
    {items.map((action, index) => {
      const section = action.section ?? ADD_HEADING, previous = index === 0 ? undefined : items[index - 1]!.section ?? ADD_HEADING;
      return <Fragment key={action.id}>
        {section !== previous ? <p className={`syka-composer-add-heading${index === 0 ? ' is-first' : ''}`}>{section}</p> : null}
        <button type="button" role="menuitem" title={action.hint ? `${action.description ?? action.label} · ${action.hint}` : action.description} onClick={() => choose(action.onSelect)}>
          {action.tone ? <TileIcon tone={action.tone}>{action.icon ?? <Sparkles/>}</TileIcon> : <span aria-hidden="true" className="syka-composer-add-icon">{action.icon ?? <Sparkles/>}</span>}
          <span className="syka-composer-add-label">{action.label}</span>
          {action.hint ? <kbd>{action.hint}</kbd> : null}
        </button>
      </Fragment>;
    })}
  </div>, document.fullscreenElement ?? document.body);
}
