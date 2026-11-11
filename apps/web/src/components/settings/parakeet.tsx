/**
 * Settings › Voz y transcripción › Parakeet v3: NVIDIA's model on this
 * computer, through Syka's own engine (syka-asr, transcribe.cpp). Its own
 * section, apart from Whisper: it uses the graphics card where it can and is
 * the recommended way to caption videos. Short texts: what it is, whether this
 * PC can run it, and the download.
 */
import { createResource, createSignal, onCleanup, Show } from 'solid-js';
import { toast } from 'somoto';
import { MAIN_CHANNELS } from '@desktop/main-channels';
import type { ParakeetStatus } from '@desktop/local-voice/parakeet';
import { mainBridge } from '@/lib/ipc';
import { SettingsButton, SettingsRow } from './kit';
import { MaybeGroup, ParakeetLogo } from './voice-logos';

const SIZE_MB = 741;

/** Settings sections that show who transcribes captions listen to this. */
export const CAPTIONS_CHANGED = 'syka:captions-provider';

/** «Whispera» for its folders, otherwise the folder itself. */
const appName = (location: string | null) => location && /whispera/i.test(location) ? 'Whispera' : location && /atelier/i.test(location) ? 'Syka Code' : location ?? 'otra app';

export function ParakeetSettings(props: { bare?: boolean } = {}) {
  const call = (action: 'status' | 'download' | 'cancel' | 'delete' | 'warmup' | 'scan' | 'pickFolder') => mainBridge.call(MAIN_CHANNELS.SYKA_PARAKEET, { action });
  const [status, { mutate }] = createResource(async () => {
    if (!window.desktop) return null;
    const first = await call('status');
    // Syka is still checking copies other apps downloaded (Whispera): follow until it knows.
    if (first.scanning) queueMicrotask(() => follow(value => !value.scanning));
    return first;
  });
  const [confirming, setConfirming] = createSignal(false);
  const [captions, { refetch: refetchCaptions }] = createResource(async () => window.desktop ? mainBridge.call(MAIN_CHANNELS.SYKA_GROQ_STATUS, undefined) : null);
  const useForCaptions = async () => {
    try {
      await mainBridge.call(MAIN_CHANNELS.SYKA_TRANSCRIPTION_CONFIGURE, { active: 'parakeet' });
      await refetchCaptions();
      window.dispatchEvent(new CustomEvent(CAPTIONS_CHANGED));
      toast.success('Parakeet v3 transcribe tus videos', { description: 'Lo cambiás cuando quieras en «Subtítulos de videos».' });
    } catch (error) { toast.error('No se pudo elegir Parakeet', { description: error instanceof Error ? error.message : 'Error inesperado.' }); }
  };
  let poll: ReturnType<typeof setInterval> | undefined;
  const follow = (until: (next: ParakeetStatus) => boolean, done?: (next: ParakeetStatus) => void) => {
    clearInterval(poll);
    poll = setInterval(async () => {
      const next = await call('status').catch(() => null);
      if (!next) return;
      mutate(next);
      if (!until(next)) return;
      clearInterval(poll);
      done?.(next);
    }, 400);
  };
  onCleanup(() => clearInterval(poll));
  const act = async (action: 'download' | 'cancel' | 'delete' | 'warmup' | 'pickFolder') => {
    try {
      const next = await call(action);
      mutate(next);
      if (action === 'download' && next.download) follow(value => !value.download, value => value.error
        ? toast.error('No se pudo descargar Parakeet', { description: value.error })
        : (toast.success('Parakeet v3 listo', { description: 'Probando tu placa de video…' }), void act('warmup')));
      if (action === 'warmup') follow(value => value.state !== 'starting');
      if (action === 'pickFolder' && !next.installed) toast.error('No encontré Parakeet en esa carpeta', { description: 'Tiene que estar el archivo parakeet-tdt-0.6b-v3-Q8_0.gguf original, junto con el de Silero.' });
    } catch (error) { toast.error('No se pudo completar', { description: error instanceof Error ? error.message : 'Error inesperado.' }); }
  };
  const percent = (current: ParakeetStatus) => current.download?.totalBytes ? Math.min(100, Math.round(current.download.receivedBytes / current.download.totalBytes * 100)) : 0;
  const modelText = (current: ParakeetStatus) => {
    if (current.download) return current.download.phase === 'verifying' ? 'Verificando…' : `Descargando · ${percent(current)}%`;
    if (current.scanning) return 'Buscando si ya lo tenés instalado…';
    if (!current.installed) return `Descargalo una vez (${SIZE_MB} MB). Después funciona sin internet.`;
    const where = current.source === 'external' ? ` · usa el de ${appName(current.location)}` : '';
    if (current.device) return (current.cpuFallback ? `Con el procesador (la placa no se pudo usar) · ${current.device}` : `Listo · ${current.device}`) + where;
    if (current.source === 'external') return `Encontrado en ${appName(current.location)}: se usa ahí mismo, sin descargarlo.`;
    if (current.state === 'starting') return 'Cargando el modelo…';
    if (current.device) return current.cpuFallback ? `Con el procesador (la placa no se pudo usar) · ${current.device}` : `Listo · ${current.device}`;
    return current.error ?? 'Descargado. Tocá «Probar» para ver en qué corre.';
  };

  return <Show when={status()}>{current =>
    <MaybeGroup bare={props.bare} title="Parakeet v3" footnote="Parakeet TDT 0.6B v3 de NVIDIA (CC-BY-4.0) · transcribe.cpp y Silero VAD (MIT).">
      <Show when={current().engineReady} fallback={<SettingsRow title="No disponible en esta instalación" description="Usá Groq o Whisper en este equipo." />}>
        <SettingsRow icon={<ParakeetLogo />} title={<span class="inline-flex items-center gap-2">Parakeet v3 <span class="syka-settings-badge">Recomendado</span></span>} description={modelText(current())}>
          <div class="flex items-center gap-2">
            <Show when={current().download}><SettingsButton tone="quiet" onClick={() => void act('cancel')}>Cancelar</SettingsButton></Show>
            <Show when={!current().download && !current().installed && !current().scanning}>
              <SettingsButton tone="quiet" onClick={() => void act('pickFolder')}>Ya lo tengo</SettingsButton>
              <SettingsButton onClick={() => void act('download')}>Descargar</SettingsButton>
            </Show>
            <Show when={current().installed}>
              <Show when={!current().device && current().state !== 'starting'}><SettingsButton tone="quiet" onClick={() => void act('warmup')}>Probar</SettingsButton></Show>
              <Show when={current().source === 'syka'}><Show when={confirming()} fallback={<SettingsButton tone="quiet" onClick={() => setConfirming(true)}>Borrar</SettingsButton>}>
                <SettingsButton tone="quiet" onClick={() => setConfirming(false)}>No</SettingsButton>
                <SettingsButton onClick={() => { setConfirming(false); void act('delete'); }}>Sí, borrar</SettingsButton>
              </Show></Show>
            </Show>
          </div>
        </SettingsRow>
      </Show>
      <Show when={current().installed && current().engineReady}>
        <SettingsRow title="Usarlo" description={captions()?.active === 'parakeet' ? 'Transcribe tus videos.' : 'Todavía no transcribe tus videos.'}>
          <Show when={captions()?.active !== 'parakeet'} fallback={<span class="syka-settings-badge">En uso para subtítulos</span>}>
            <SettingsButton onClick={() => void useForCaptions()}>Usar para subtítulos</SettingsButton>
          </Show>
        </SettingsRow>
      </Show>
      <SettingsRow title="En tu PC" description="Video de 10 min: ~15 s con placa de video · ~1 min sin placa." />
    </MaybeGroup>}
  </Show>;
}
