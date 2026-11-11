import { createResource, createSignal, For, Show } from 'solid-js';
import { McpServersSection } from './mcp-servers-section';
import { NativeConnectorsImport } from './native-agent-config';
import { toast } from 'somoto';
import { MAIN_CHANNELS } from '@desktop/main-channels';
import { mainBridge } from '@/lib/ipc';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Dialog, DialogContent, DialogPortal, DialogTitle } from '@/components/ui/dialog';
import { DashboardScrollView, DashboardSurfaceSection } from './shared';
import type { AgentServer } from '../../../../../packages/agent-chat/src/host/agent-config';
import { t } from '@/i18n';

type Request = Parameters<typeof mainBridge.call<typeof MAIN_CHANNELS.SYKA_AGENT_SETTINGS>>[1];
function description(text: string) {
  const line = text.match(/^description:\s*(.+)$/m)?.[1];
  if (!line) return 'Flujo reutilizable guardado en tu perfil.';
  if (line.startsWith('"')) { try { return JSON.parse(line) as string; } catch { /* Keep the readable line. */ } }
  return line.replace(/^'|'$/g, '');
}

export function AgentSettings(props: { section?: 'skills' | 'plugins' } = {}) {
  const [state, { mutate, refetch }] = createResource(async () => window.desktop ? mainBridge.call(MAIN_CHANNELS.SYKA_AGENT_SETTINGS, { action: 'get' }) : null);
    const [skill, setSkill] = createSignal(''), [content, setContent] = createSignal(''), [revision, setRevision] = createSignal<string>();
  const [busy, setBusy] = createSignal(false), [editing, setEditing] = createSignal(false), [query, setQuery] = createSignal(''), [error, setError] = createSignal('');
  const [expandedSkill, setExpandedSkill] = createSignal<string>();
  const run = async (request: Request) => {
    if (busy()) return;
    setBusy(true); setError('');
    try {
      const result = await mainBridge.call(MAIN_CHANNELS.SYKA_AGENT_SETTINGS, request);
      if (request.action !== 'read-skill') { mutate(result); toast.success('Configuración guardada'); }
      return result;
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'No se pudo guardar.'); }
    finally { setBusy(false); }
  };
  const saveServers = (servers: AgentServer[]) => run({ action: 'save-mcp', servers });
  const importSkill = async () => {
    try { const source = await mainBridge.call(MAIN_CHANNELS.PROJECTS_PICK_FOLDER, undefined); if (source) await run({ action: 'import-skill', source }); }
    catch (failure) { setError(String(failure)); }
  };
  const showFolder = async (path: string) => {
    try { await mainBridge.call(MAIN_CHANNELS.APP_SHOW_IN_FOLDER, { path }); } catch { toast.error('No se pudo mostrar la carpeta.'); }
  };
  const visibleSkills = () => (state()?.skills ?? []).filter(item => `${item.name} ${item.description}`.toLocaleLowerCase().includes(query().toLocaleLowerCase()));
  return <DashboardScrollView>
    <Show when={window.desktop} fallback={<p class="text-xs text-muted-foreground">Disponible en la aplicación de escritorio.</p>}>
      <Show when={state.loading}><p class="text-xs text-muted-foreground" role="status">Leyendo configuración local…</p></Show>
      <Show when={state.error || error()}><p class="syka-settings-error" role="alert">{error() || String(state.error)} <Button variant="ghost" onClick={() => void refetch()}>Volver a cargar</Button></p></Show>
      <Show when={props.section !== 'skills'}>
        <McpServersSection servers={state()?.servers ?? []} busy={busy()} disabled={state.loading || !!state.error} save={saveServers} />
        <DashboardSurfaceSection title="Conectores de OpenCode y Hermes" description="Syka lee la configuración propia de cada asistente y te ofrece sumar sus conectores sin escribirlos de nuevo. No cambia sus archivos.">
          <NativeConnectorsImport onImported={() => void refetch()} />
        </DashboardSurfaceSection>
      </Show>
      <Show when={props.section !== 'plugins'}>
        <div class="syka-settings-toolbar"><input class="syka-settings-input" type="search" aria-label="Buscar skills" placeholder="Buscar en tu biblioteca…" value={query()} onInput={event => setQuery(event.currentTarget.value)} /><Button variant="secondary" disabled={busy() || state.loading || !!state.error} onClick={() => void importSkill()}>Importar skill</Button><Button variant="ghost" disabled={busy() || state.loading || !!state.error} onClick={() => { setSkill(''); setContent(''); setRevision(undefined); setEditing(true); }}>Crear skill</Button></div>
        <For each={[{ name: 'Mis skills', bundled: false }, { name: 'Incluidas con Syka', bundled: true }]}>{group => <DashboardSurfaceSection title={t(group.name)}>
          <Show when={visibleSkills().some(item => !!item.bundled === group.bundled)} fallback={<p class="text-xs text-muted-foreground">{query() ? 'No hay resultados para esta búsqueda.' : group.bundled ? 'No se encontraron skills incluidas.' : 'Importá o creá tu primer flujo reutilizable.'}</p>}>
            <For each={visibleSkills().filter(item => !!item.bundled === group.bundled)}>{item => <article class="syka-skill-settings-card">
              <div class="syka-skill-settings-info"><button type="button" class="syka-skill-settings-summary" aria-expanded={expandedSkill() === item.path} onClick={() => setExpandedSkill(expandedSkill() === item.path ? undefined : item.path)}>
                <Show when={item.bundled || item.name.startsWith('syka-')}><Icon name="syka-logo" class="syka-skill-static-logo" /></Show><strong>{item.name}</strong><Icon name="chevron-down" class="size-4" />
              </button><Show when={expandedSkill() === item.path}><small>{description(item.description)}</small></Show><span class="syka-settings-badge">{item.format === 'youtube' ? 'YouTube' : item.format === 'reels' ? 'Reels' : 'General'}{item.bundled ? ' · Base de Syka' : ' · Personal'}</span></div>
              <div class="flex shrink-0 items-center gap-1"><Show when={!item.bundled}><Button variant="ghost" disabled={busy()} onClick={async () => { const result = await run({ action: 'read-skill', name: item.name }); if (result?.content) { setSkill(item.name); setContent(result.content); setRevision(result.revision); setEditing(true); } }}>Editar</Button></Show><Button variant="ghost" disabled={busy()} onClick={() => void showFolder(item.path)}>Carpeta</Button></div>
            </article>}</For>
          </Show>
        </DashboardSurfaceSection>}</For>
        <Dialog open={editing()} onOpenChange={open => { if (!busy()) setEditing(open); }}><DialogPortal><DialogContent class="syka-skill-editor-dialog" onEscapeKeyDown={event => event.stopPropagation()}>
          <DialogTitle>{revision() ? 'Editar skill' : 'Nueva skill'}</DialogTitle>
          <Show when={error()}><p role="alert" class="syka-settings-error">{error()}</p></Show>
          <form class="syka-settings-form" onSubmit={async event => { event.preventDefault(); const result = await run({ action: revision() ? 'save-skill' : 'create-skill', name: skill(), content: content(), revision: revision() }); if (result) { setRevision(result.revision); setEditing(false); } }}>
            <label>Nombre de la skill<input class="syka-settings-input" value={skill()} onInput={event => { setSkill(event.currentTarget.value); setRevision(undefined); }} disabled={busy() || !!revision()} placeholder="mi-flujo-reels" maxlength={80} required /></label>
            <label>Instrucciones · SKILL.md<textarea class="syka-settings-input" rows={8} value={content()} onInput={event => setContent(event.currentTarget.value)} disabled={busy()} placeholder="Describí el flujo que debe seguir el agente…" required /></label>
            <div class="flex gap-2"><Button type="submit" variant="secondary" disabled={busy() || !skill().trim() || !content().trim()}>{revision() ? 'Guardar cambios' : 'Guardar skill'}</Button><Button variant="ghost" disabled={busy()} onClick={() => setEditing(false)}>Cancelar</Button></div>
          </form>
        </DialogContent></DialogPortal></Dialog>
        <p class="text-xxs text-muted-foreground">Podés personalizar las bases y ejecutar tus skills desde Biblioteca → Skills, dentro de un proyecto.</p>
      </Show>
    </Show>
  </DashboardScrollView>;
}
