/** @jsxImportSource react */
import { useEffect, useMemo, useState, type RefObject } from 'react';
import { Check, ChevronRight, Globe2, Search, Settings2, Star, Zap } from 'lucide-react';
import { ACCOUNT_HARNESSES, type AccountHarness } from '@diffusionstudio/agent-chat';
import { AccountChip } from './account-chip';
import { EffortSlider } from './effort-slider';
import { filterPickerModels, modelProviderId, splitDefaultLabel, splitModelGenerations } from './model-picker-options';
import { toggleModelFavorite, useModelPickerPreferences } from './model-picker-preferences';
import type { AgentComposerEffortOption, AgentComposerModelOption } from './agent-composer';
import './model-picker-menu.css';

export type AgentComposerProviderOption = { id: string; label: string; logoSvg?: string; detail?: string; ready: boolean };

/** The engines in the order the person dragged them into; kept apart from the presentation preferences. */
const isAccountHarness = (id: string): id is AccountHarness => (ACCOUNT_HARNESSES as readonly string[]).includes(id);
const PROVIDER_ORDER_KEY = 'syka.model-picker.provider-order';
const readProviderOrder = (): string[] => { try { const list = JSON.parse(localStorage.getItem(PROVIDER_ORDER_KEY) ?? '[]'); return Array.isArray(list) ? list.filter((x: unknown): x is string => typeof x === 'string') : []; } catch { return []; } };
const saveProviderOrder = (order: string[]) => { try { localStorage.setItem(PROVIDER_ORDER_KEY, JSON.stringify(order)); } catch { /* Kept for this session. */ } };
/** «vía Antigravity» says nothing inside Antigravity's own list; it only helps where engines mix. */
const routeIsProvider = (route: string, provider?: AgentComposerProviderOption) => !!provider && provider.label.toLowerCase().includes(route.replace(/^vía\s+/iu, '').toLowerCase());
export function StudioModelMenu({ id, panelRef, models, providers: suppliedProviders, selectedModel, selectedModelId, efforts, selectedEffortId, defaultEffortId,
  fast, fastAvailable, fastUnavailableReason, onFastChange, onModelChange, onEffortChange, onConfigureProviders, onClose }: {
  id: string; panelRef: RefObject<HTMLDivElement | null>; models: readonly AgentComposerModelOption[]; providers?: readonly AgentComposerProviderOption[];
  selectedModel?: AgentComposerModelOption; selectedModelId?: string; efforts: readonly AgentComposerEffortOption[]; selectedEffortId?: string; defaultEffortId?: string;
  fast: boolean; fastAvailable: boolean; fastUnavailableReason: string; onFastChange?: (value: boolean) => void;
  onModelChange?: (id: string) => void; onEffortChange?: (id: string) => void; onConfigureProviders?: () => void; onClose: () => void;
}) {
  const { orientation, favorites } = useModelPickerPreferences();
  const [order, setOrder] = useState(readProviderOrder);
  const providers = useMemo<readonly AgentComposerProviderOption[]>(() => {
    const list = suppliedProviders ?? [...new Map(models.map(m => [modelProviderId(m), { id: modelProviderId(m), label: m.providerLabel ?? modelProviderId(m), logoSvg: m.logoSvg, ready: true }])).values()];
    const rank = (id: string) => { const at = order.indexOf(id); return at === -1 ? order.length + list.findIndex(p => p.id === id) : at; };
    return [...list].sort((x, y) => rank(x.id) - rank(y.id));
  }, [models, suppliedProviders, order]);
  // Dragging an engine onto another puts it in that place; the order is the person's.
  const [dragging, setDragging] = useState<string | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const dropOn = (target: string) => {
    if (!dragging || dragging === target) return;
    const ids = providers.map(p => p.id).filter(id => id !== dragging);
    ids.splice(ids.indexOf(target), 0, dragging);
    setOrder(ids); saveProviderOrder(ids);
  };
  const [providerId, setProviderId] = useState(() => selectedModel ? modelProviderId(selectedModel) : providers[0]?.id ?? '');
  const [search, setSearch] = useState('');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  // Syka Code's «Gratis»: only the models without cost of this provider.
  const [freeOnly, setFreeOnly] = useState(false);
  useEffect(() => { if (!providers.some(p => p.id === providerId)) setProviderId(providers[0]?.id ?? ''); }, [providers, providerId]);
  const provider = providers.find(p => p.id === providerId);
  const hasFree = models.some(model => model.free === true && modelProviderId(model) === providerId);
  // Favourites gather every engine's starred models in one list.
  const visible = filterPickerModels(models, favoritesOnly ? '' : providerId, search, favoritesOnly, favorites, freeOnly && hasFree && !favoritesOnly);
  // Like Syka Code: the selected model's effort stays in its column whatever tab is open, and a
  // model without levels (Claude Code's Haiku 4.5) shows the control disabled, not nothing.
  const showEffort = selectedModel !== undefined;
  const effortLevels = efforts.length > 1;
  const showFast = selectedModel !== undefined && fastAvailable;
  const [moreOpen, setMoreOpen] = useState(false);
  const searching = search.trim() !== '' || favoritesOnly || (freeOnly && hasFree);
  const { latest, older } = searching ? { latest: visible, older: [] } : splitModelGenerations(visible);
  const rows = moreOpen || older.some(model => model.id === selectedModelId) ? [...latest, ...older] : latest;
  const hiddenOlder = rows.length < visible.length ? older : [];
  const chooseProvider = (id: string) => { setProviderId(id); setFavoritesOnly(false); setSearch(''); setFreeOnly(false); setMoreOpen(false); };
  const firstModel = () => panelRef.current?.querySelector<HTMLButtonElement>('[role="option"]:not(:disabled)')?.focus();
  return <div ref={panelRef} id={id} className="syka-studio-model-picker" data-effort-layout={orientation} role="dialog" aria-label="Ajustes de modelo"
    onKeyDown={event => { if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); onClose(); } }}>
    <div className="syka-studio-picker-body">
      <nav className="syka-studio-provider-rail" aria-label="Motores">
        <button type="button" aria-label="Favoritos de todos los motores" aria-pressed={favoritesOnly} onClick={() => setFavoritesOnly(value => !value)}><Star size={16}/></button>
        {providers.map(p => <button key={p.id} type="button" aria-label={p.label} aria-pressed={!favoritesOnly && p.id === providerId}
          data-ready={p.ready} data-dragging={dragging === p.id} data-over={over === p.id && dragging !== p.id} draggable
          onDragStart={event => { setDragging(p.id); event.dataTransfer.effectAllowed = 'move'; event.dataTransfer.setData('text/plain', p.id); }}
          onDragOver={event => { if (!dragging) return; event.preventDefault(); event.dataTransfer.dropEffect = 'move'; setOver(p.id); }}
          onDragLeave={() => setOver(value => value === p.id ? null : value)}
          onDrop={event => { event.preventDefault(); dropOn(p.id); setOver(null); }}
          onDragEnd={() => { setDragging(null); setOver(null); }}
          onClick={() => chooseProvider(p.id)} onKeyDown={event => { if (event.key === 'ArrowRight') { event.preventDefault(); firstModel(); } }}>
          {p.logoSvg ? <span className="syka-studio-provider-logo" aria-hidden="true" dangerouslySetInnerHTML={{ __html: p.logoSvg }}/> : <Globe2 size={19}/>}
        </button>)}
        {onConfigureProviders ? <button type="button" className="syka-studio-picker-configure" aria-label="Configurar agentes y modelos" title="Configurar agentes y modelos" onClick={() => { onClose(); onConfigureProviders(); }}><Settings2 size={16}/></button> : null}
      </nav>
      <div className="syka-studio-picker-main" data-has-controls={showEffort || showFast}>
        <div className="syka-studio-picker-center">
          <header><span>{favoritesOnly ? 'Favoritos' : provider?.label ?? 'Modelos'}</span>{!favoritesOnly && isAccountHarness(providerId) ? <AccountChip harness={providerId}/> : null}<label className="syka-studio-picker-search"><Search size={13} aria-hidden="true"/>
            <input autoFocus type="search" aria-label="Buscar modelo" placeholder="Buscar modelo" value={search} onChange={e => setSearch(e.currentTarget.value)} onKeyDown={e => { if (e.key === 'ArrowDown') { e.preventDefault(); firstModel(); } }}/></label>
            {hasFree && !favoritesOnly ? <button type="button" className="syka-studio-picker-free" aria-pressed={freeOnly} title="Solo los modelos gratis" onClick={() => setFreeOnly(value => !value)}>Gratis</button> : null}</header>
          <div className="syka-studio-picker-models" role="listbox" aria-label={`Modelos de ${provider?.label ?? 'Syka'}`}
            onKeyDown={event => {
              if (!['ArrowDown','ArrowUp','Home','End'].includes(event.key) || !(event.target instanceof HTMLElement) || event.target.getAttribute('role') !== 'option') return;
              const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="option"]:not(:disabled)'));
              if (!buttons.length) return;
              const current = buttons.indexOf(event.target as HTMLButtonElement), next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 : (current + (event.key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length;
              event.preventDefault();buttons[next]?.focus();
            }}>
            {rows.map(model => <div className="syka-studio-picker-row" key={model.id} data-selected={model.id === selectedModelId}>
              <button type="button" className="syka-studio-picker-favorite" aria-label={`Favorito: ${model.label}`} aria-pressed={favorites.includes(model.id)} onClick={() => toggleModelFavorite(model.id)}><Star size={14}/></button>
              <button type="button" role="option" aria-selected={model.id === selectedModelId} disabled={!onModelChange || model.disabled} title={model.disabledReason ?? model.description ?? model.label} onClick={() => onModelChange?.(model.id)}>
                {model.logoSvg ? <span className="syka-studio-model-logo" aria-hidden="true" dangerouslySetInnerHTML={{__html:model.logoSvg}}/> : null}
                <span className="syka-studio-model-name"><span>{splitDefaultLabel(model.label).name}</span>{splitDefaultLabel(model.label).detail ? <small>{splitDefaultLabel(model.label).detail}</small> : null}{model.routeLabel && (favoritesOnly || !routeIsProvider(model.routeLabel, provider)) ? <small>{model.routeLabel}</small> : null}</span>
                {model.id === selectedModelId ? <Check size={13} aria-hidden="true"/> : null}
              </button>
            </div>)}
            {hiddenOlder.length ? <button type="button" className="syka-studio-picker-more" onClick={() => setMoreOpen(true)}>Más modelos <ChevronRight size={13} aria-hidden="true"/></button> : null}
            {!visible.length ? <p className="syka-studio-picker-empty" role="status">{!favoritesOnly && !provider?.ready ? provider?.detail ?? 'Conectá un proveedor para ver sus modelos.' : search ? 'No hay modelos que coincidan.' : freeOnly && hasFree ? 'No hay modelos gratis que coincidan.' : favoritesOnly ? 'Todavía no marcaste favoritos: tocá la estrella de un modelo en cualquier motor.' : 'No hay modelos visibles. Revisá la configuración.'}</p> : null}
          </div>
        </div>
        {showEffort || showFast ? <div className="syka-studio-picker-effort">
          {effortLevels ? <EffortSlider efforts={efforts} value={selectedEffortId} defaultValue={defaultEffortId} orientation={orientation} fast={fast && fastAvailable} onChange={onEffortChange}/>
            : <div className="syka-studio-effort-none" role="note"><b>Sin niveles</b><span>{/\((high|medium|low|minimal)\)/iu.test(selectedModel?.label ?? '') ? 'En este motor el esfuerzo va en el modelo: elegí la versión High, Medium o Low.' : `${selectedModel?.label ?? 'Este modelo'} no tiene niveles de esfuerzo.`}</span></div>}
          {showFast ? <button type="button" className="syka-studio-picker-fast" role="switch" aria-label="Modo rápido" aria-checked={fast && fastAvailable} disabled={!onFastChange} title={fastAvailable ? 'Aplica al próximo envío y puede consumir más cuota del proveedor.' : fastUnavailableReason} onClick={() => onFastChange?.(!fast)}><Zap size={12}/>Fast</button> : null}
        </div> : null}
      </div>
    </div>
  </div>;
}
