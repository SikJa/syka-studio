/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// The dashboard sidebar, after BoardUI's sidebar (https://www.boardui.com/components/sidebar,
// MIT, Copyright (c) 2026 Mertcan Dundar Esmergul): a floating panel that collapses into a
// 60px rail, a quick search on Ctrl+L, the theme switch and the profile card with its menu.
// Rewritten for Solid and Syka's tokens; see CREDITS.md.

import './sidebar.css';
import { ProfileAvatar } from '@/components/profile/dither-avatar-picker';
import { For, Show, createEffect, createSignal, onCleanup, onMount, type JSX } from "solid-js";
import { Dynamic } from 'solid-js/web';
import { useColorMode } from '@kobalte/core';
import { __iconNode as House } from 'lucide-react/dist/esm/icons/house.js';
import { __iconNode as Folder } from 'lucide-react/dist/esm/icons/folder.js';
import { __iconNode as Instagram } from 'lucide-react/dist/esm/icons/instagram.js';
import { __iconNode as Brain } from 'lucide-react/dist/esm/icons/brain.js';
import { __iconNode as SwatchBook } from 'lucide-react/dist/esm/icons/swatch-book.js';
import { __iconNode as Settings } from 'lucide-react/dist/esm/icons/settings.js';
import { __iconNode as Search } from 'lucide-react/dist/esm/icons/search.js';
import { __iconNode as PanelLeft } from 'lucide-react/dist/esm/icons/panel-left.js';
import { __iconNode as Sun } from 'lucide-react/dist/esm/icons/sun.js';
import { __iconNode as Moon } from 'lucide-react/dist/esm/icons/moon.js';
import { __iconNode as ChevronDown } from 'lucide-react/dist/esm/icons/chevron-down.js';
import { __iconNode as X } from 'lucide-react/dist/esm/icons/x.js';
import { __iconNode as Plug } from 'lucide-react/dist/esm/icons/plug.js';
import { __iconNode as ExternalLink } from 'lucide-react/dist/esm/icons/external-link.js';
import { __iconNode as AudioLines } from 'lucide-react/dist/esm/icons/audio-lines.js';
import { TESTING_INSTANCE } from "@/lib/instance";
import { Popover, PopoverContent, PopoverPortal, PopoverTrigger } from '@/components/ui/popover';
import { SykaBrandOrb } from "@/components/ui/syka-brand-orb";
import { SettingsNavIcon } from '@/components/settings/nav-icon';
import { SETTINGS_GROUPS, filterSettings } from '@/components/settings/sections';
import { openSettings, type SettingsPage } from '@/components/settings/state';
import { useAuth } from "@/context/auth";
import { cx } from "@/lib/cva";
import { revealTheme } from '@/lib/appearance/theme-reveal';
import { mainBridge } from '@/lib/ipc';
import { isInputTarget } from '@/utils';
import { MAIN_CHANNELS } from '@desktop/main-channels';
import { UpdateMenu, connectUpdates, updateState } from './update-menu';
import { DependencySetupNotice } from './syka-dependencies';

type IconNode = readonly (readonly [string, Record<string, string>])[];

function RailIcon(props: { icon: IconNode; class?: string }) {
  return <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class={cx("size-5 shrink-0", props.class)}>
    <For each={props.icon}>{([tag, attrs]) => {
      const { key: _key, ...rest } = attrs;
      return <Dynamic component={tag} {...rest} />;
    }}</For>
  </svg>;
}

/**
 * A label or badge slot that blurs, fades and shrinks away as the rail closes.
 * Only these slots animate, so the icons stay where they are.
 */
function Collapsible(props: { collapsed: boolean; children: JSX.Element; class?: string }) {
  return <span class={cx(
    "flex min-w-0 items-center overflow-hidden transition-[max-width,opacity,filter] duration-300 ease-in-out",
    props.collapsed ? "max-w-0 opacity-0 blur-[3px]" : "max-w-full opacity-100 blur-0",
    props.class,
  )}>{props.children}</span>;
}

type RailItemProps = {
  icon?: IconNode;
  page?: SettingsPage;
  label: string;
  badge?: number;
  hint?: string;
  selected?: boolean;
  collapsed: boolean;
  onClick(): void;
};

function RailItem(props: RailItemProps) {
  return (
    <button
      type="button"
      onClick={props.onClick}
      aria-current={props.selected ? "page" : undefined}
      aria-label={props.label}
      title={props.collapsed ? props.label : undefined}
      class={cx(
        "syka-rail-item flex shrink-0 items-center justify-between overflow-hidden rounded-[10px] p-2 focus-ring",
        "transition-[width,background-color] duration-300 ease-in-out",
        props.collapsed ? "w-9" : "w-full",
        props.selected && "is-selected",
      )}
    >
      <span class="flex min-w-0 items-center gap-2">
        <Show when={props.icon} fallback={<span class="syka-rail-item-icon size-5 shrink-0 [&>svg]:size-5"><SettingsNavIcon page={props.page!} /></span>}>
          {icon => <RailIcon icon={icon()} class="syka-rail-item-icon" />}
        </Show>
        <Collapsible collapsed={props.collapsed}>
          <span class="syka-rail-item-label whitespace-nowrap text-[13px]">{props.label}</span>
        </Collapsible>
      </span>
      <Show when={props.badge}>{count => (
        <Collapsible collapsed={props.collapsed}><span class="syka-rail-count">{count()}</span></Collapsible>
      )}</Show>
      <Show when={props.hint}>{hint => (
        <Collapsible collapsed={props.collapsed}><span class="ml-2 whitespace-nowrap text-xxs text-muted-foreground">{hint()}</span></Collapsible>
      )}</Show>
    </button>
  );
}

export type DashboardView = 'home' | 'projects' | 'publication' | 'memory' | 'styles';

type NavEntry = { key: DashboardView; label: string; icon: IconNode; keywords: string[] };
const NAV: NavEntry[] = [
  { key: 'home', label: 'Inicio', icon: House, keywords: ['chat', 'agente', 'empezar'] },
  { key: 'projects', label: 'Proyectos', icon: Folder, keywords: ['videos', 'carpetas', 'editar'] },
  { key: 'publication', label: 'Publicaciones', icon: Instagram, keywords: ['redes', 'borradores', 'publicar', 'zernio'] },
  { key: 'memory', label: 'Memoria', icon: Brain, keywords: ['notas', 'reglas', 'bandeja', 'grafo', 'obsidian'] },
  { key: 'styles', label: 'Estilos', icon: SwatchBook, keywords: ['referencias', 'plantillas', 'recetas', 'looks', 'formatos'] },
];

const normalize = (text: string) => text.normalize('NFD').replaceAll(/\p{Diacritic}/gu, '').toLowerCase();
const COLLAPSED_KEY = 'syka.sidebar.collapsed';

/** The theme as a two-segment switch, or a single sun/moon button on the closed rail. */
function ThemeToggle(props: { collapsed: boolean }) {
  const { colorMode, setColorMode } = useColorMode();
  const dark = () => colorMode() === 'dark';
  return (
    <Show when={!props.collapsed} fallback={
      <button type="button" class="syka-rail-pill grid size-9 shrink-0 place-items-center rounded-full focus-ring"
        aria-label={dark() ? 'Usar el tema claro' : 'Usar el tema oscuro'} title={dark() ? 'Tema claro' : 'Tema oscuro'}
        onClick={event => void revealTheme(() => setColorMode(dark() ? 'light' : 'dark'), event)}>
        <RailIcon icon={dark() ? Sun : Moon} class="size-4 syka-rail-item-icon" />
      </button>
    }>
      <div role="group" aria-label="Tema" class="syka-rail-theme relative inline-flex w-fit shrink-0 items-center gap-1 rounded-full p-1">
        <span aria-hidden="true" class="syka-rail-theme-thumb pointer-events-none absolute left-1 top-1 size-8 rounded-full transition-transform duration-200"
          classList={{ "translate-x-9": dark() }} />
        <For each={[{ mode: 'light' as const, label: 'Tema claro', icon: Sun }, { mode: 'dark' as const, label: 'Tema oscuro', icon: Moon }]}>{option => (
          <button type="button" aria-label={option.label} title={option.label} aria-pressed={colorMode() === option.mode}
            class="relative z-10 grid size-8 place-items-center rounded-full focus-ring transition-colors duration-150"
            classList={{ "is-on": colorMode() === option.mode }}
            onClick={event => { if (colorMode() !== option.mode) void revealTheme(() => setColorMode(option.mode), event); }}>
            <RailIcon icon={option.icon} class="size-4" />
          </button>
        )}</For>
      </div>
    </Show>
  );
}

const PROFILE_MENU: { label?: string; pages: SettingsPage[] }[] = [
  { pages: ['profile', 'appearance', 'mascot', 'notifications'] },
  { label: 'Agentes', pages: ['codex', 'providers', 'plugins', 'skills'] },
  { label: 'Trabajo', pages: ['brand-kit', 'glossary', 'zernio'] },
];
const pageLabel = (page: SettingsPage) => SETTINGS_GROUPS.flatMap(group => group.sections).find(section => section.id === page)?.label ?? page;

/** The profile card at the bottom; it opens a menu of the settings that belong to the person. */
function ProfileCard(props: { collapsed: boolean }) {
  const auth = useAuth();
  const [open, setOpen] = createSignal(false);
  const [failedAvatar, setFailedAvatar] = createSignal<string | undefined>();
  const displayName = () => auth.localProfile().displayName;
  const avatar = () => {
    const value = auth.localProfile().avatarDataUrl;
    return value !== failedAvatar() ? value : undefined;
  };
  const Picture = () => (
    <Show when={avatar()} fallback={<ProfileAvatar name={displayName() || 'Syka'} size={32} />}>
      {url => <img src={url()} alt="" class="size-8 shrink-0 rounded-full object-cover" onError={() => setFailedAvatar(url())} />}
    </Show>
  );
  const go = (page: SettingsPage) => { setOpen(false); openSettings(page); };
  return (
    <Popover open={open()} onOpenChange={setOpen} placement="right-end" gutter={30}>
      <PopoverTrigger
        type="button"
        aria-label={displayName() || 'Perfil'}
        class={cx(
          "syka-rail-card flex shrink-0 items-center overflow-hidden border-2 border-transparent focus-ring",
          "transition-[width,background-color,border-color,padding] duration-300 ease-in-out",
          props.collapsed ? "size-9 justify-start rounded-full !bg-transparent p-0" : "w-full justify-between rounded-xl py-2 pl-2.5 pr-3",
        )}
      >
        <span class="flex min-w-0 items-center gap-2">
          <Picture />
          <Collapsible collapsed={props.collapsed}>
            <span class="flex min-w-0 flex-col items-start justify-center text-left">
              <span class="max-w-36 truncate text-[13px] text-foreground">{displayName()}</span>
              <span class="whitespace-nowrap text-[11px] text-muted-foreground">Espacio de trabajo local</span>
            </span>
          </Collapsible>
        </span>
        <Collapsible collapsed={props.collapsed}>
          <span class="syka-rail-chevron grid size-4 shrink-0 place-items-center rounded-[3px]">
            <RailIcon icon={ChevronDown} class={cx("size-3.5 transition-transform duration-200", open() && "rotate-180")} />
          </span>
        </Collapsible>
      </PopoverTrigger>
      <PopoverPortal>
        <PopoverContent class="syka-rail-menu w-[265px] rounded-2xl p-2.5">
          <div class="syka-rail-menu-head flex items-center gap-2">
            <Picture />
            <div class="flex min-w-0 flex-col">
              <span class="truncate text-[13px] text-foreground">{displayName()}</span>
              <span class="text-[11px] text-muted-foreground">Espacio de trabajo local</span>
            </div>
          </div>
          <For each={PROFILE_MENU}>{group => (
            <div class="flex flex-col border-t border-border py-1.5 first-of-type:border-t-0">
              <Show when={group.label}><span class="px-2 pb-1 pt-0.5 text-[11px] text-muted-foreground">{group.label}</span></Show>
              <For each={group.pages}>{page => (
                <button type="button" class="syka-rail-menu-row flex w-full items-center gap-2 rounded-[10px] p-2 text-left focus-ring" onClick={() => go(page)}>
                  <span class="syka-rail-item-icon size-5 shrink-0 [&>svg]:size-5"><SettingsNavIcon page={page} /></span>
                  <span class="truncate text-[13px] text-foreground">{pageLabel(page)}</span>
                </button>
              )}</For>
            </div>
          )}</For>
          <div class="flex items-center justify-between border-t border-border px-2 pb-1 pt-2.5">
            <span class="text-[11px] text-muted-foreground">Syka Studio</span>
            <span class="syka-rail-pill rounded px-1 py-px text-xxs text-muted-foreground">v{APP_VERSION}</span>
          </div>
        </PopoverContent>
      </PopoverPortal>
    </Popover>
  );
}

type DashboardSidebarConnectCardProps = {
  agentMissing: boolean;
  groqMissing: boolean;
  zernioMissing: boolean;
  onConfigure: (page: 'codex' | 'groq' | 'zernio') => void;
};

/** Zernio's mark from assets/providers/zernio.svg, drawn alone in the brand red for a white plate. */
const ZernioMark = () => <svg viewBox="240 240 520 520" aria-hidden="true"><path fill="#EB3514" d="M253.803 294.019L253.803 478.63L540.935 403.248C576.717 393.854 609.198 426.823 599.272 462.46L519.204 749.918L702.287 749.918L740.228 563.688C743.395 548.144 738.664 532.039 727.593 520.677L483.105 269.754C471.726 258.076 455.189 252.984 439.212 256.24L253.803 294.019Z" /></svg>;

const CONNECT_DISMISSED_KEY = 'syka.sidebar.connect.dismissed';

/** A newer version is there, downloading or ready to install. */
const updatePending = () => { const { phase, availableVersion } = updateState(); return ['available', 'downloading', 'ready'].includes(phase) || phase === 'error' && !!availableVersion; };

/** One tool to connect: its own logo, what it is for, and a link to create its key. */
function ConnectRow(props: { logo: JSX.Element; name: string; use: string; keysUrl?: string; keysLabel?: string; onConfigure(): void }) {
  return (
    <div class="syka-connect-row group">
      <button type="button" class="syka-connect-main focus-ring" onClick={() => props.onConfigure()}>
        <span class="syka-connect-logo" aria-hidden="true">{props.logo}</span>
        <span class="flex min-w-0 flex-col items-start">
          <span class="truncate text-[13px] leading-4 text-foreground">{props.name}</span>
          <span class="truncate text-[11px] leading-4 text-muted-foreground">{props.use}</span>
        </span>
      </button>
      <Show when={props.keysUrl}>{url => (
        <button type="button" class="syka-connect-key focus-ring" title={props.keysLabel} aria-label={props.keysLabel}
          onClick={() => void mainBridge.call(MAIN_CHANNELS.APP_OPEN_EXTERNAL, { url: url() })}>
          <RailIcon icon={ExternalLink} class="size-3.5" />
        </button>
      )}</Show>
    </div>
  );
}

/**
 * The nudge towards the tools Syka works with, shown while one is missing. It lives in the scrolling part of the
 * sidebar, under the navigation, so it never covers it; closing it hides it until a different tool goes missing.
 */
export function DashboardSidebarConnectCard(props: DashboardSidebarConnectCardProps) {
  const missing = () => [props.agentMissing && 'agent', props.groqMissing && 'groq', props.zernioMissing && 'zernio'].filter(Boolean).join(',');
  const [dismissed, setDismissed] = createSignal((() => { try { return localStorage.getItem(CONNECT_DISMISSED_KEY); } catch { return null; } })());
  const dismiss = () => { setDismissed(missing()); try { localStorage.setItem(CONNECT_DISMISSED_KEY, missing()); } catch { /* Hidden for this session only. */ } };
  return (
    <Show when={dismissed() !== missing()}>
      <section class="syka-connect-card" aria-label="Conectá tus herramientas">
        <header class="flex items-start justify-between gap-2 px-1">
          <div class="min-w-0">
            <p class="text-[13px] leading-5 text-foreground">Conectá tus herramientas</p>
            <p class="text-[11px] leading-4 text-muted-foreground">Para transcribir, dictar y publicar</p>
          </div>
          <button type="button" class="syka-connect-close focus-ring" aria-label="Ocultar" title="Ocultar" onClick={dismiss}>
            <RailIcon icon={X} class="size-3.5" />
          </button>
        </header>
        <div class="flex flex-col gap-1">
          <Show when={props.agentMissing}>
            <ConnectRow logo={<RailIcon icon={Plug} class="size-4" />} name="Un modelo" use="El agente que edita" onConfigure={() => props.onConfigure('codex')} />
          </Show>
          <Show when={props.groqMissing}>
            <ConnectRow logo={<span class="syka-connect-logo-groq"><RailIcon icon={AudioLines} class="size-4" /></span>} name="Groq" use="Transcripción y dictado"
              keysUrl="https://console.groq.com/keys" keysLabel="Crear tu API key de Groq" onConfigure={() => props.onConfigure('groq')} />
          </Show>
          <Show when={props.zernioMissing}>
            <ConnectRow logo={<span class="syka-connect-logo-zernio"><ZernioMark /></span>} name="Zernio" use="Publicar en redes"
              keysUrl="https://zernio.com/dashboard/api-keys" keysLabel="Crear tu API key de Zernio" onConfigure={() => props.onConfigure('zernio')} />
          </Show>
        </div>
      </section>
    </Show>
  );
}

type DashboardSidebarProps = {
  view: DashboardView;
  onNavigate(view: DashboardView): void;
  badges?: Partial<Record<DashboardView, number>>;
  /** The connect card, when something is missing; hidden on the closed rail. */
  connect?: JSX.Element;
};

export function DashboardSidebar(props: DashboardSidebarProps) {
  const [collapsed, setCollapsed] = createSignal((() => { try { return localStorage.getItem(COLLAPSED_KEY) === '1'; } catch { return false; } })());
  const [searching, setSearching] = createSignal(false);
  const [query, setQuery] = createSignal('');
  let trigger: HTMLButtonElement | undefined;
  let field: HTMLDivElement | undefined;
  let input: HTMLInputElement | undefined;

  const needle = () => normalize(query().trim());
  const matches = (...texts: string[]) => texts.some(text => normalize(text).includes(needle()));
  const shown = () => NAV.filter(item => matches(item.label, ...item.keywords));
  // Typing also finds the settings pages, by name or by the options inside them.
  const pages = () => needle() ? filterSettings(SETTINGS_GROUPS, query()).flatMap(group => group.sections.map(section => ({ ...section, group: group.label }))).slice(0, 6) : [];
  const secondary = () => [
    { page: 'general' as const, label: 'Configuración', icon: Settings },
  ].filter(item => !searching() || matches(item.label));

  const toggleCollapsed = () => {
    const next = !collapsed();
    if (next) closeSearch(false);
    setCollapsed(next);
    try { localStorage.setItem(COLLAPSED_KEY, next ? '1' : '0'); } catch { /* The rail still toggles without storage. */ }
  };
  const openSearch = () => { setCollapsed(false); setSearching(true); };
  const closeSearch = (restoreFocus: boolean) => {
    setQuery('');
    setSearching(false);
    if (restoreFocus) requestAnimationFrame(() => trigger?.focus());
  };
  const go = (view: DashboardView) => { closeSearch(false); props.onNavigate(view); };
  const openPage = (page: SettingsPage) => { closeSearch(false); openSettings(page); };
  const first = () => {
    const item = shown()[0];
    if (item) return go(item.key);
    const page = pages()[0]?.id ?? secondary()[0]?.page;
    if (page) openPage(page);
  };

  createEffect(() => { if (searching()) requestAnimationFrame(() => input?.focus()); });
  createEffect(() => {
    if (!searching()) return;
    const outside = (event: MouseEvent) => { if (event.target instanceof Node && field?.contains(event.target)) return; closeSearch(false); };
    // The click that opened the search must not close it.
    const timer = setTimeout(() => document.addEventListener('click', outside));
    onCleanup(() => { clearTimeout(timer); document.removeEventListener('click', outside); });
  });
  // The sidebar shows the update button only when one is pending, so it has to hear about updates itself.
  onMount(connectUpdates);
  onMount(() => {
    // Ctrl+L, as in BoardUI; inside a text field it keeps its own meaning (select the line).
    const shortcut = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.shiftKey || event.altKey || event.key.toLowerCase() !== 'l' || isInputTarget(event)) return;
      event.preventDefault();
      openSearch();
    };
    window.addEventListener('keydown', shortcut);
    onCleanup(() => window.removeEventListener('keydown', shortcut));
  });

  return (
    <div class="flex min-h-0 shrink-0 p-2 [[data-platform=darwin]:not([data-fullscreen=true])_&]:pt-11">
      <aside
        class={cx(
          "syka-rail flex h-full shrink-0 flex-col justify-between overflow-hidden rounded-3xl",
          "transition-[width] duration-300 ease-in-out",
          collapsed() ? "w-[60px] px-[11px] py-3" : "w-[260px] p-3",
        )}
      >
        <div class="-m-2 flex min-h-0 w-[calc(100%+16px)] flex-1 flex-col gap-3 overflow-y-auto p-2 [scrollbar-width:none]">
          <div
            class={cx(
              "syka-rail-drag flex w-full transition-[gap] duration-300 ease-in-out",
              collapsed() ? "flex-col-reverse items-start justify-center gap-2.5" : "flex-row items-center justify-between",
            )}
          >
            <div class={cx("flex min-w-0 items-center transition-[gap] duration-300 ease-in-out", collapsed() ? "w-9 justify-center gap-0" : "gap-2")}>
              <SykaBrandOrb />
              <Collapsible collapsed={collapsed()}>
                <span class="whitespace-nowrap text-[13px] font-450 text-foreground">Syka Studio</span>
                <Show when={TESTING_INSTANCE}><span class="syka-instance-badge">Pruebas</span></Show>
              </Collapsible>
            </div>
            <button
              type="button"
              aria-label={collapsed() ? 'Expandir la barra lateral' : 'Colapsar la barra lateral'}
              aria-expanded={!collapsed()}
              title={collapsed() ? 'Expandir' : 'Colapsar'}
              onClick={toggleCollapsed}
              class={cx("syka-rail-no-drag syka-rail-item-icon grid shrink-0 place-items-center rounded-md focus-ring", collapsed() ? "size-9" : "size-7")}
            >
              <RailIcon icon={PanelLeft} />
            </button>
          </div>

          <div class="flex w-full flex-col gap-3">
            <Show when={searching() && !collapsed()} fallback={
              <button
                ref={trigger}
                type="button"
                aria-label="Búsqueda rápida"
                onClick={openSearch}
                class={cx(
                  "syka-rail-pill flex items-center gap-2 rounded-full p-2 focus-ring",
                  "transition-[width,background-color] duration-300 ease-in-out",
                  collapsed() ? "w-9" : "w-full",
                )}
              >
                <span class={cx("flex min-w-0 items-center gap-2", !collapsed() && "flex-1")}>
                  <RailIcon icon={Search} class="syka-rail-item-icon" />
                  <Collapsible collapsed={collapsed()}>
                    <span class="whitespace-nowrap text-[13px] text-muted-foreground">Búsqueda rápida</span>
                  </Collapsible>
                </span>
                <Collapsible collapsed={collapsed()}>
                  <kbd class="syka-rail-kbd">Ctrl L</kbd>
                </Collapsible>
              </button>
            }>
              <div ref={field} class="syka-rail-pill syka-rail-search flex w-full items-center gap-2 rounded-full py-2 pl-2 pr-2.5">
                <RailIcon icon={Search} class="syka-rail-item-icon" />
                <input
                  ref={input}
                  type="search"
                  aria-label="Buscar en Syka"
                  value={query()}
                  onInput={event => setQuery(event.currentTarget.value)}
                  onKeyDown={event => {
                    if (event.key === 'Escape') { event.preventDefault(); closeSearch(true); }
                    if (event.key === 'Enter') { event.preventDefault(); first(); }
                  }}
                  placeholder="Buscar secciones…"
                  class="min-w-0 flex-1 bg-transparent text-[13px] text-foreground outline-none placeholder:text-muted-foreground"
                />
                <button type="button" aria-label="Cerrar la búsqueda" onClick={() => closeSearch(true)}
                  class="syka-rail-close grid size-5 shrink-0 place-items-center rounded-full">
                  <RailIcon icon={X} class="size-3" />
                </button>
              </div>
            </Show>

            <nav class={cx("flex w-full flex-col gap-1", !collapsed() && "px-0.5")}>
              <For each={shown()}>{item => (
                <RailItem icon={item.icon} label={item.label} badge={props.badges?.[item.key]} selected={props.view === item.key} collapsed={collapsed()} onClick={() => go(item.key)} />
              )}</For>
              <Show when={pages().length > 0}>
                <span class="px-2 pb-0.5 pt-2 text-[11px] text-muted-foreground">Configuración</span>
                <For each={pages()}>{page => (
                  <RailItem page={page.id} label={page.label} hint={page.group} collapsed={collapsed()} onClick={() => openPage(page.id)} />
                )}</For>
              </Show>
              <Show when={searching() && shown().length === 0 && pages().length === 0 && secondary().length === 0}>
                <p class="px-2 py-3 text-[13px] text-muted-foreground">Sin resultados</p>
              </Show>
            </nav>
          </div>

          {/* Notices sit under the navigation and scroll with it, so a short window never hides the menu behind them. */}
          <Show when={!collapsed() && !searching()}>
            <div class="mt-auto flex w-full flex-col gap-3 empty:hidden">
              <Show when={!!window.desktop}><DependencySetupNotice /></Show>
              {props.connect}
            </div>
          </Show>
        </div>

        <div class="flex w-full shrink-0 flex-col gap-3 pt-3">
          {/* The update button only shows when there is one to get, coloured; otherwise it lives in Settings. */}
          <div class={cx("flex items-center justify-between", collapsed() && "flex-col gap-2")}>
            <ThemeToggle collapsed={collapsed()} />
            <Show when={!!window.desktop && updatePending()}><UpdateMenu /></Show>
          </div>
          <nav class="flex w-full flex-col gap-1">
            <For each={secondary()}>{item => (
              <RailItem icon={item.icon} label={item.label} collapsed={collapsed()} onClick={() => openPage(item.page)} />
            )}</For>
          </nav>
          <ProfileCard collapsed={collapsed()} />
        </div>
      </aside>
    </div>
  );
}
