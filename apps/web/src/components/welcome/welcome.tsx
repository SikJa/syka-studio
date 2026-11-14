/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/. */

import { createElement } from 'react';
import { createRoot as createReactRoot } from '@/lib/react-root';
import { createEffect, createSignal, For, onCleanup, onMount, Show, type JSX } from 'solid-js';
import { Portal } from 'solid-js/web';
import { MAIN_CHANNELS } from '@desktop/main-channels';
import type { DependencyStatus } from '@desktop/dependency-types';
import { mainBridge } from '@/lib/ipc';
import { t, locale, setLocale, type Locale } from '@/i18n';
import { chatState, ensureConnected, refreshHarnesses } from '@/agent-chat/store';
import { PROVIDER_LOGOS, PROVIDER_NAMES } from '@/agent-chat/provider-catalog';
import { SykaOrganicMascot } from '@/mirel-chat/features/agents/syka-organic-mascot';
import { SykaBrandOrb } from '@/components/ui/syka-brand-orb';
import type { MascotActivity } from '@/lib/syka-mascot';
import { closeWelcome, requestWelcome, shouldOpenWelcome, welcomeOpen, WELCOME_KEY } from './welcome-state';
import { renderToStaticMarkup } from 'react-dom/server';
import { RiCheckLine, RiFilmLine, RiEyeLine, RiVoiceprintLine } from '@remixicon/react';
import youtubeIcon from '@/assets/icons/tool.youtube.svg?raw';
import nvidiaIcon from '@/assets/icons/tool.nvidia.svg?raw';
import pythonIcon from '@/assets/icons/tool.python.svg?raw';

// Remix Icon (Apache 2.0, already in the app) for the tools without a brand mark; brand logos where there is one.
const icon = (component: typeof RiFilmLine) => renderToStaticMarkup(createElement(component, { size: 22 }));
const ffmpegIcon = icon(RiFilmLine), listenIcon = icon(RiVoiceprintLine), visionIcon = icon(RiEyeLine), checkIcon = icon(RiCheckLine);
import './welcome.css';

/** A trusted bundled SVG, drawn as markup (the provider logos are raw SVG text too). */
function Svg(props: { svg: string; class?: string }) { return <span class={props.class} aria-hidden="true" innerHTML={props.svg} />; }

/** One tool: its logo, what it does, and how it stands (a check when it is ready). */
function ToolRow(props: { icon: string; title: string; what: string; ready: boolean; status: string; action?: JSX.Element }) {
  return (
    <div class="syka-welcome-tool">
      <Svg class="syka-welcome-icon" svg={props.icon} />
      <div><strong>{props.title}</strong><small>{props.what}</small></div>
      {props.action ?? <span class="syka-welcome-status" data-ready={props.ready}><Show when={props.ready}><Svg class="syka-welcome-tick" svg={checkIcon} /></Show>{props.status}</span>}
    </div>
  );
}

type Parakeet = { installed: boolean; engineReady: boolean; download: { phase: string; receivedBytes: number; totalBytes: number | null } | null; error: string | null };

const GREETING: Record<Locale, { hello: string; line: string }> = {
  es: { hello: '¡Hola! Bienvenido a Syka Studio', line: 'Soy Syka. En un minuto dejamos todo listo para editar.' },
  en: { hello: 'Hi! Welcome to Syka Studio', line: "I'm Syka. In a minute everything will be ready to edit." },
  'pt-BR': { hello: 'Olá! Boas-vindas ao Syka Studio', line: 'Eu sou o Syka. Em um minuto deixamos tudo pronto para editar.' },
};
const LANGUAGES: { id: Locale; label: string }[] = [{ id: 'es', label: 'Español' }, { id: 'en', label: 'English' }, { id: 'pt-BR', label: 'Português' }];

/** The real mascot, the same canvas the chat and the settings draw, as a React island. */
function Mascot(props: { activity: MascotActivity; size: number }) {
  let host!: HTMLDivElement;
  let root: ReturnType<typeof createReactRoot> | undefined;
  onMount(() => { root = createReactRoot(host); });
  createEffect(() => root?.render(createElement(SykaOrganicMascot, { activity: props.activity, size: props.size, interactive: true })));
  onCleanup(() => root?.unmount());
  return <div class="syka-welcome-mascot" style={{ width: `${props.size}px`, height: `${props.size}px` }} ref={host} />;
}

/** Words the mascot says appear letter by letter, as if it were talking. */
function Typed(props: { text: string }) {
  const [shown, setShown] = createSignal('');
  createEffect(() => {
    const text = props.text;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setShown(text); return; }
    let i = 0; setShown('');
    const timer = setInterval(() => { i++; setShown(text.slice(0, i)); if (i >= text.length) clearInterval(timer); }, 34);
    onCleanup(() => clearInterval(timer));
  });
  return <span aria-label={props.text}>{shown()}<span class="syka-welcome-caret" aria-hidden="true" /></span>;
}

function megabytes(bytes: number) { return `${Math.round(bytes / 1_000_000)} MB`; }

function Tools() {
  const [deps, setDeps] = createSignal<DependencyStatus | null>(null);
  const [parakeet, setParakeet] = createSignal<Parakeet | null>(null);
  const [busy, setBusy] = createSignal<string | null>(null);
  const refresh = async () => {
    if (!window.desktop) return;
    setDeps(await mainBridge.call(MAIN_CHANNELS.SYKA_DEPENDENCIES, { action: 'status' }).catch(() => null));
    setParakeet(await mainBridge.call(MAIN_CHANNELS.SYKA_PARAKEET, { action: 'status' }).catch(() => null) as Parakeet | null);
  };
  onMount(() => {
    void refresh();
    // The tools that always come with Syka get ready by themselves; this only shows how it goes.
    if (window.desktop) void mainBridge.call(MAIN_CHANNELS.SYKA_DEPENDENCIES, { action: 'install' }).then(setDeps).catch(() => undefined);
    const timer = setInterval(() => void refresh(), 1200);
    onCleanup(() => clearInterval(timer));
  });
  const tool = (name: string) => deps()?.tools.find(item => item.name === name);
  const preparing = (id: string) => deps()?.setup.phase === 'installing' && deps()?.setup.tool === id;
  const fixedState = (id: string, names: string[]) => {
    if (preparing(id)) return { ready: false, text: deps()?.setup.percent !== undefined ? `${t('Preparando…')} ${deps()!.setup.percent} %` : t('Preparando…') };
    if (names.every(name => tool(name)?.path)) return { ready: true, text: t('Instalada') };
    return { ready: false, text: deps()?.packaged === false ? t('Se instala con Syka') : t('Instalando…') };
  };
  const python = () => tool('python');
  const installPython = async () => {
    setBusy('python');
    try { setDeps(await mainBridge.call(MAIN_CHANNELS.SYKA_DEPENDENCIES, { action: 'install', tool: 'python' })); } catch { /* The row keeps showing it as missing. */ }
    finally { setBusy(null); }
  };
  const parakeetState = () => {
    const status = parakeet();
    if (!status) return { ready: false, text: t('Comprobando…') };
    if (status.installed) return { ready: true, text: t('Instalada') };
    if (status.download && status.download.phase !== 'done') return { ready: false, text: status.download.totalBytes ? `${t('Descargando…')} ${Math.floor(status.download.receivedBytes * 100 / status.download.totalBytes)} %` : t('Descargando…') };
    return null;
  };
  const fixed = [
    { id: 'ffmpeg', names: ['ffmpeg', 'ffprobe'], icon: ffmpegIcon, title: 'FFmpeg', what: t('Exporta, mide el volumen y corta el video.') },
    { id: 'yt-dlp', names: ['yt-dlp'], icon: youtubeIcon, title: 'yt-dlp', what: t('Trae videos y subtítulos de YouTube.') },
  ];
  return (
    <div class="syka-welcome-tools">
      <p class="syka-welcome-group">{t('Vienen con Syka')}</p>
      <For each={fixed}>{item => {
        const state = () => fixedState(item.id, item.names);
        return <ToolRow icon={item.icon} title={item.title} what={item.what} ready={state().ready} status={state().text} />;
      }}</For>
      <ToolRow icon={listenIcon} title={t('Escucha de Syka')} what={t('Elige sonidos por oído y critica la mezcla de cada video.')} ready status={t('Instalada')} />
      <ToolRow icon={visionIcon} title={t('Visión')} what={t('Mira capturas del video para revisarlo antes de entregar.')} ready status={t('Instalada')} />

      <p class="syka-welcome-group">{t('Opcionales')}</p>
      <ToolRow icon={nvidiaIcon} title="Parakeet" what={`${t('Subtítulos sin internet, en tu computadora.')} · 600 MB`} ready={parakeetState()?.ready ?? false} status={parakeetState()?.text ?? ''}
        action={parakeetState() ? undefined : <button type="button" class="syka-welcome-button" disabled={!window.desktop} onClick={() => void mainBridge.call(MAIN_CHANNELS.SYKA_PARAKEET, { action: 'download' }).then(value => setParakeet(value as Parakeet))}>{t('Descargar')}</button>} />
      <ToolRow icon={pythonIcon} title="Python" what={python()?.path ? t('Ya estaba en tu computadora: Syka usa ese.') : t('Para efectos de fondo y algunas skills. No lo encontramos en tu computadora.')} ready={!!python()?.path} status={t('Instalada')}
        action={python()?.path ? undefined : <button type="button" class="syka-welcome-button" disabled={busy() === 'python' || !window.desktop} onClick={() => void installPython()}>{busy() === 'python' ? t('Instalando…') : t('Instalar')}</button>} />
      <Show when={deps()?.setup.phase === 'error'}><p class="syka-welcome-error" role="alert">{deps()!.setup.message}</p></Show>
      <Show when={parakeet()?.download?.totalBytes}><span class="sr-only">{megabytes(parakeet()!.download!.totalBytes!)}</span></Show>
    </div>
  );
}

/**
 * Syka's welcome on the first start: the mascot says hello in the person's language, the tools that come with Syka get
 * ready while the optional ones are offered (Python only when the computer does not have it), and the assistants
 * Syka already found are shown. There is nothing to connect: Syka detects them by itself.
 */
export function SykaWelcome() {
  const [step, setStep] = createSignal(0);
  const ready = () => chatState.harnesses.filter(item => item.status === 'ready');
  const greeting = () => GREETING[locale()] ?? GREETING.es;
  const [searching, setSearching] = createSignal(false);
  // The assistants on this computer are looked up as the welcome opens, so the last step never shows an empty list too early.
  createEffect(() => {
    if (!welcomeOpen()) return;
    setStep(0); setSearching(true);
    // Right after the app opens the host connection may not be up yet, and a refresh asked then is dropped: ask again
    // until the assistants are there (a slow one, like OpenCode, takes over half a minute to answer).
    const started = Date.now();
    ensureConnected();
    refreshHarnesses();
    const timer = setInterval(() => {
      if (ready().length || Date.now() - started > 45_000) { setSearching(false); clearInterval(timer); return; }
      refreshHarnesses();
    }, 2000);
    onCleanup(() => clearInterval(timer));
  });
  return (
    <Show when={welcomeOpen()}>
      <Portal>
        <div class="syka-welcome" role="dialog" aria-modal="true" aria-label={t('Bienvenida a Syka Studio')}>
          <div class="syka-welcome-card">
            <header class="syka-welcome-head">
              <span class="syka-welcome-brand"><SykaBrandOrb /> Syka Studio</span>
              <ol class="syka-welcome-steps" aria-label={`${t('Paso')} ${step() + 1} / 3`}>
                <For each={[0, 1, 2]}>{index => <li data-on={index === step()} data-done={index < step()} />}</For>
              </ol>
              <button type="button" class="syka-welcome-skip" onClick={closeWelcome}>{t('Saltar')}</button>
            </header>

            <Show when={step() === 0}>
              <section class="syka-welcome-hello">
                <Mascot activity="ready" size={196} />
                <div class="syka-welcome-bubble"><p class="syka-welcome-hi"><Typed text={greeting().hello} /></p><p class="syka-welcome-line">{greeting().line}</p></div>
                <div class="syka-welcome-languages" role="group" aria-label={t('Idioma')}>
                  <For each={LANGUAGES}>{language => <button type="button" aria-pressed={locale() === language.id} onClick={() => setLocale(language.id)}>{language.label}</button>}</For>
                </div>
              </section>
            </Show>

            <Show when={step() === 1}>
              <section class="syka-welcome-section">
                <div class="syka-welcome-title"><div><h2>{t('Tus herramientas')}</h2><p>{t('Las que vienen con Syka se instalan solas; si falta alguna, se instala ahora y ves el avance acá. Las opcionales las sumás cuando quieras, también después desde Configuración › Herramientas.')}</p></div></div>
                <Tools />
              </section>
            </Show>

            <Show when={step() === 2}>
              <section class="syka-welcome-hello">
                <Mascot activity="ready" size={150} />
                <h2 class="syka-welcome-hi">{t('Todo listo')}</h2>
                <Show when={ready().length || !searching()} fallback={<p class="syka-welcome-line">{t('Buscando los asistentes de esta computadora…')}</p>}>
                <Show when={ready().length} fallback={<p class="syka-welcome-line">{t('Todavía no encontré asistentes en esta computadora. Cuando instales uno (Claude, Codex, Gemini…) aparece solo; también podés verlos en Configuración › Cuentas.')}</p>}>
                  <p class="syka-welcome-line">{t('Encontré estos asistentes en tu computadora. Ya están conectados:')}</p>
                  <div class="syka-welcome-agents"><For each={ready()}>{agent => <span class="syka-welcome-agent"><Svg class="syka-welcome-agent-logo" svg={PROVIDER_LOGOS[agent.id]} />{PROVIDER_NAMES[agent.id]}</span>}</For></div>
                </Show>
                </Show>
              </section>
            </Show>

            <footer class="syka-welcome-foot">
              <Show when={step() > 0}><button type="button" class="syka-welcome-button" onClick={() => setStep(step() - 1)}>{t('Atrás')}</button></Show>
              <button type="button" class="syka-welcome-button syka-welcome-primary" onClick={() => step() < 2 ? setStep(step() + 1) : closeWelcome()}>
                {step() === 2 ? t('Empezar a editar') : t('Continuar')}
              </button>
            </footer>
          </div>
        </div>
      </Portal>
    </Show>
  );
}

/** Opens the welcome on the first start and mounts it for the Help menu and previews. */
export function SykaWelcomeHost() {
  onMount(() => { if (shouldOpenWelcome(window.location, !!window.desktop, () => localStorage.getItem(WELCOME_KEY))) requestWelcome(); });
  return <SykaWelcome />;
}
