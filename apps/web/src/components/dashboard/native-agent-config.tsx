import { createSignal, For, onMount, Show } from 'solid-js';
import type { NativeAgentConfig } from '@diffusionstudio/agent-chat';
import { Button } from '@/components/ui/button';
import { importNativeConnector, nativeAgentConfig } from '@/agent-chat/store';

type NativeHarness = 'opencode' | 'hermes';
const NAMES: Record<NativeHarness, string> = { opencode: 'OpenCode', hermes: 'Hermes' };

function useNativeConfig(harness: NativeHarness) {
  const [config, setConfig] = createSignal<NativeAgentConfig>();
  const [error, setError] = createSignal('');
  const load = async () => {
    setError('');
    try { setConfig(await nativeAgentConfig(harness)); }
    catch (cause) { setError(cause instanceof Error ? cause.message : `No se pudo leer la configuración de ${NAMES[harness]}.`); }
  };
  onMount(() => void load());
  return { config, setConfig, error, setError, load };
}

/** The model, providers and connectors the assistant already has, on its card. Read-only. */
export function NativeAgentSummary(props: { harness: NativeHarness }) {
  const { config, error } = useNativeConfig(props.harness);
  const connectors = () => config()?.mcpServers.filter(server => server.enabled).length ?? 0;
  return <Show when={config()?.configFile || config()?.providers.length || error()}>
    <div class="syka-native-config" aria-label={`Configuración propia de ${NAMES[props.harness]}`}>
      <strong>Ya configurado en {NAMES[props.harness]}</strong>
      <Show when={config()?.model}><span>Modelo: {config()!.model}{config()?.smallModel ? ` · rápido: ${config()!.smallModel}` : ''}</span></Show>
      <Show when={config()?.providers.length}><span>Proveedores: {config()!.providers.join(', ')}</span></Show>
      <Show when={config()?.mcpServers.length}><span>Conectores: {connectors()} activos de {config()!.mcpServers.length}. Podés sumarlos a Syka desde Configuración → MCP.</span></Show>
      <Show when={config()?.error ?? error()}><span role="alert">{config()?.error ?? error()}</span></Show>
    </div>
  </Show>;
}

/** Connectors found in OpenCode and Hermes, ready to add to Syka's own list without typing them again. */
export function NativeConnectorsImport(props: { onImported?: () => void }) {
  return <div class="syka-native-connectors">
    <For each={['opencode', 'hermes'] as NativeHarness[]}>{harness => <NativeConnectorList harness={harness} onImported={props.onImported} />}</For>
  </div>;
}

function NativeConnectorList(props: { harness: NativeHarness; onImported?: () => void }) {
  const { config, setConfig, error, setError } = useNativeConfig(props.harness);
  const [busy, setBusy] = createSignal<string>();
  const add = async (name: string) => {
    setBusy(name); setError('');
    try { setConfig(await importNativeConnector(props.harness, name)); props.onImported?.(); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'No se pudo agregar el conector.'); }
    finally { setBusy(undefined); }
  };
  return <Show when={config()?.mcpServers.length || error() || config()?.error}>
    <section aria-label={`Conectores de ${NAMES[props.harness]}`}>
      <p class="text-xs text-muted-foreground">En {NAMES[props.harness]}{config()?.configFile ? ` (${config()!.configFile})` : ''}:</p>
      <For each={config()?.mcpServers}>{server => <div class="syka-settings-row">
        <span><strong>{server.name}</strong><small class="block text-muted-foreground">{server.url ?? [server.command, ...(server.args ?? [])].filter(Boolean).join(' ')}{server.enabled ? '' : ' · desactivado'}</small>
          <Show when={server.note}><small class="block text-muted-foreground">{server.note}</small></Show></span>
        <Show when={!server.inSyka} fallback={<small class="text-muted-foreground">Ya está en Syka</small>}>
          <Button variant="secondary" disabled={!server.importable || !!busy()} onClick={() => void add(server.name)}>{busy() === server.name ? 'Agregando…' : 'Agregar a Syka'}</Button>
        </Show>
      </div>}</For>
      <Show when={config()?.error ?? error()}><p role="alert" class="text-destructive">{config()?.error ?? error()}</p></Show>
    </section>
  </Show>;
}
