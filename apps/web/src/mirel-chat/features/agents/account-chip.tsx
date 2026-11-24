/** @jsxImportSource react */
/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/. */

// The account chip in the model picker's header, after Syka Code's AccountBar: which of the engine's accounts is in
// use, a card to change it, and whether Syka moves to the next one when the provider says the quota is used up.
// The accounts are the ones kept in Settings; nothing here signs in or reads a credential.

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, Moon, Plus } from 'lucide-react';
import type { AccountHarness, AgentAccountsView } from '@diffusionstudio/agent-chat';
import { listAccounts, onAccountsChanged, setAccountAutoSwitch, useAccount as switchAccount } from '@/agent-chat/store';
import { avatarColor, avatarFace } from '@/components/profile/dither-avatar';
import { openSettings } from '@/components/settings/state';
import { cssColor } from '@/lib/dither';
import './account-chip.css';

type Row = { id: string | null; label: string; note: string; resting: boolean; signedIn: boolean };

/** The face Settings and the profile use, drawn as plain blocks. */
function Face({ seed }: { seed: string }) {
  const face = avatarFace(seed), ink = cssColor(avatarColor(seed));
  return (
    <span className="syka-account-chip-face" style={{ background: `color-mix(in oklab, ${ink} 16%, transparent)` }} aria-hidden="true">
      <svg viewBox="0 0 5 5">{face.flatMap((row, y) => row.map((tone, x) => tone ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={ink} opacity={tone} /> : null))}</svg>
    </span>
  );
}

const shortLabel = (label: string) => label.length > 14 ? `${label.slice(0, 13)}…` : label;

export function AccountChip({ harness }: { harness: AccountHarness }) {
  const [view, setView] = useState<AgentAccountsView | null>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [at, setAt] = useState<{ left: number; top: number } | null>(null);
  const chip = useRef<HTMLButtonElement>(null), card = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let live = true;
    listAccounts().then(next => { if (live) setView(next); }).catch(() => {});
    const off = onAccountsChanged(next => setView(next));
    return () => { live = false; off(); };
  }, []);

  // The card opens beside the whole picker, not inside it, so the list keeps its room (Syka Code's outside menu).
  useLayoutEffect(() => {
    if (!open) return;
    const picker = chip.current?.closest('.syka-studio-model-picker')?.getBoundingClientRect(), width = card.current?.offsetWidth ?? 280;
    if (!picker) return;
    const left = picker.left - width - 10 >= 8 ? picker.left - width - 10 : Math.min(picker.right + 10, window.innerWidth - width - 8);
    setAt({ left, top: Math.max(8, Math.min(picker.top, window.innerHeight - (card.current?.offsetHeight ?? 0) - 8)) });
  }, [open, view]);

  useEffect(() => {
    if (!open) return;
    const away = (event: PointerEvent) => { const target = event.target as Node; if (!card.current?.contains(target) && !chip.current?.contains(target)) setOpen(false); };
    const key = (event: KeyboardEvent) => { if (event.key === 'Escape') { event.stopPropagation(); setOpen(false); chip.current?.focus(); } };
    document.addEventListener('pointerdown', away, true);
    window.addEventListener('keydown', key, true);
    return () => { document.removeEventListener('pointerdown', away, true); window.removeEventListener('keydown', key, true); };
  }, [open]);

  const entry = view?.harnesses.find(item => item.harness === harness);
  if (!entry) return null;

  const now = Date.now();
  const rows: Row[] = entry.order.map(id => {
    if (id === null) return { id, label: entry.installedLabel ?? 'Principal', note: 'Cuenta de este equipo', resting: false, signedIn: true };
    const account = entry.accounts.find(item => item.id === id);
    if (!account) return null;
    const resting = !!account.restingUntil && account.restingUntil > now;
    return { id, label: account.label, note: !account.signedIn ? 'Falta iniciar sesión' : resting ? `Cuota agotada · vuelve ${new Date(account.restingUntil!).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : 'Perfil de Syka', resting, signedIn: account.signedIn };
  }).filter((row): row is Row => !!row);
  const active = rows.find(row => row.id === entry.activeId) ?? rows[0]!;

  const choose = async (row: Row) => {
    if (busy || row.id === entry.activeId || !row.signedIn) return;
    setBusy(true);
    try { setView(await switchAccount(harness, row.id)); setOpen(false); } catch { /* The card stays open; the row did not change. */ }
    finally { setBusy(false); }
  };
  const toggleAuto = async () => { try { setView(await setAccountAutoSwitch(!view!.autoSwitch)); } catch { /* Unchanged. */ } };

  return (
    <>
      <button ref={chip} type="button" className="syka-account-chip" aria-haspopup="dialog" aria-expanded={open} aria-busy={busy}
        aria-label={`Cuenta en uso: ${active.label}. Cambiar de cuenta`} onClick={() => setOpen(value => !value)}>
        <Face seed={active.id ?? `${harness}:principal`} />
        <span>{shortLabel(active.label)}</span>
        <ChevronDown size={12} aria-hidden="true" />
      </button>
      {open ? createPortal(
        <div ref={card} role="dialog" aria-label="Cuenta" className="syka-account-card" data-picker-satellite="" style={{ left: at?.left ?? -9999, top: at?.top ?? -9999 }}>
          <p className="syka-account-card-title">Cuenta</p>
          <div className="syka-account-card-list">
            {rows.map(row => (
              <button key={row.id ?? 'principal'} type="button" className="syka-account-card-row" aria-pressed={row === active} data-resting={row.resting} disabled={busy || !row.signedIn} onClick={() => void choose(row)}>
                <Face seed={row.id ?? `${harness}:principal`} />
                <span className="syka-account-card-text"><b>{row.label}{row.id === null && row.label !== 'Principal' ? <small> Principal</small> : null}</b><small>{row.note}</small></span>
                {row === active ? <Check size={14} aria-hidden="true" /> : row.resting ? <Moon size={13} aria-hidden="true" /> : null}
              </button>
            ))}
          </div>
          <button type="button" className="syka-account-card-add" onClick={() => { setOpen(false); openSettings('providers'); }}>
            <Plus size={14} aria-hidden="true" /><span>{entry.accounts.length ? 'Agregar o administrar cuentas' : 'Agregar otra cuenta'}</span>
          </button>
          <label className="syka-account-card-auto">
            <span>Cambiar sola al agotarse</span>
            <button type="button" role="switch" aria-checked={view!.autoSwitch} aria-label="Cambiar sola al agotarse" onClick={() => void toggleAuto()}><i /></button>
          </label>
        </div>,
        document.body,
      ) : null}
    </>
  );
}
