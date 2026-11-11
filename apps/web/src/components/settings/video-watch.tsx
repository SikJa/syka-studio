/**
 * Settings › Voz y transcripción › Análisis de video: how a model watches
 * videos for the agent. The key enters main once, encrypted, and never comes
 * back to this page.
 */
import { createResource, createSignal, Show } from 'solid-js';
import { toast } from 'somoto';
import { MAIN_CHANNELS, type SykaVideoWatchStatus } from '@desktop/main-channels';
import { mainBridge } from '@/lib/ipc';
import { SettingsButton, SettingsGroup, SettingsRow, SettingsSwitch } from './kit';
import { GeminiLogo } from './voice-logos';

const KEYS_URL = 'https://aistudio.google.com/apikey';

export function VideoWatchSettings() {
  const [status, { mutate }] = createResource(async () => window.desktop ? mainBridge.call(MAIN_CHANNELS.SYKA_VIDEO_WATCH, { action: 'status' }) : null);
  const [editing, setEditing] = createSignal(false);
  const [key, setKey] = createSignal('');
  const [saving, setSaving] = createSignal(false);

  const run = async (work: () => Promise<SykaVideoWatchStatus>, done?: string) => {
    setSaving(true);
    try { mutate(await work()); if (done) toast.success(done); return true; }
    catch (error) { toast.error('No se pudo guardar', { description: error instanceof Error ? error.message : 'Error de configuración.' }); return false; }
    finally { setSaving(false); }
  };
  const saveKey = async (value: string) => {
    if (await run(() => mainBridge.call(MAIN_CHANNELS.SYKA_VIDEO_WATCH, { action: 'set-key', key: value }), value ? 'Clave de Gemini guardada' : 'Clave de Gemini eliminada')) { setKey(''); setEditing(false); }
  };

  return <Show when={status()}>{current => (
    <SettingsGroup footnote="Un análisis tarda cerca de un minuto por cada tres de video, y más cuando Google tiene mucha demanda: Syka prueba otro modelo si el primero no responde. El plan gratuito de Google alcanza para unos veinte análisis por día con cada modelo. Se envía una copia liviana a Google. En el plan gratuito, Google puede usarla para mejorar sus productos.">
      <SettingsRow icon={<GeminiLogo />} title="Gemini" description={current().hasKey ? 'Clave guardada · imagen y sonido' : 'Imagen y sonido · gratis, con límite diario'}>
        <div class="flex items-center gap-2">
          <SettingsButton tone="quiet" onClick={() => window.open(KEYS_URL, '_blank')}>Obtener clave</SettingsButton>
          <Show when={current().hasKey} fallback={<SettingsButton disabled={!current().secureStorage} onClick={() => { setKey(''); setEditing(!editing()); }}>{editing() ? 'Cancelar' : 'Conectar'}</SettingsButton>}>
            <SettingsButton tone="quiet" disabled={saving()} onClick={() => { setKey(''); setEditing(!editing()); }}>{editing() ? 'Cancelar' : 'Cambiar'}</SettingsButton>
            <SettingsButton tone="quiet" disabled={saving()} onClick={() => void saveKey('')}>Quitar</SettingsButton>
          </Show>
        </div>
      </SettingsRow>
      <Show when={editing()}>
        <SettingsRow title="Clave de Gemini" description="Pegala solo acá, no en un chat.">
          <div class="flex items-center gap-2">
            <input class="syka-settings-input" type="password" autocomplete="off" placeholder="La clave de AI Studio" value={key()} autofocus
              onInput={event => setKey(event.currentTarget.value)} onKeyDown={event => { if (event.key === 'Enter' && key().trim()) void saveKey(key()); }} />
            <SettingsButton tone="solid" disabled={saving() || !key().trim()} onClick={() => void saveKey(key())}>Guardar</SettingsButton>
          </div>
        </SettingsRow>
      </Show>
      <SettingsRow title="Usar mi cuenta de Google sin clave" description="Con Antigravity: solo imagen, sin sonido.">
        <SettingsSwitch label="Usar mi cuenta de Google" checked={current().account} disabled={saving()} onChange={enabled => void run(() => mainBridge.call(MAIN_CHANNELS.SYKA_VIDEO_WATCH, { action: 'account', enabled }))} />
      </SettingsRow>
      <Show when={!current().secureStorage}>
        <SettingsRow title="El almacenamiento seguro de Windows no está disponible" description="No se pueden guardar claves en este equipo." />
      </Show>
    </SettingsGroup>
  )}</Show>;
}
