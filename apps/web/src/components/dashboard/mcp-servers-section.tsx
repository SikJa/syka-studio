import { createSignal, For, Show } from 'solid-js';
import { DropdownMenu as MenuPrimitive } from '@kobalte/core/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogPortal, DialogTitle } from '@/components/ui/dialog';
import { SettingsSwitch } from '@/components/settings/kit';
import type { AgentServer } from '../../../../../packages/agent-chat/src/host/agent-config';
import { DashboardSurfaceSection } from './shared';
import { mcpLogoFor } from './mcp-logos';
import './provider-settings.css';
import './mcp-servers.css';

const NAME_RULE = /^[a-z][a-z0-9_-]{0,63}$/;
const initials = (name: string) => (name.replace(/[^\p{L}\p{N}]+/gu, ' ').trim().split(' ').slice(0, 2).map(word => word[0]).join('') || '?').toUpperCase();
const target = (server: AgentServer) => server.url ? server.url.split('?')[0]! : [server.command, ...(server.args ?? [])].join(' ');

/** The brand's mark on its color, or the server's initials when no brand is known. */
export function McpLogo(props: { name: string; url?: string | undefined }) {
  const logo = () => mcpLogoFor(props.name, props.url);
  return <span class="syka-mcp-logo" aria-hidden="true" style={logo() ? { background: logo()!.color } : undefined} data-known={!!logo()}>
    <Show when={logo()?.path} fallback={<span>{logo()?.letter ?? initials(props.name)}</span>}><svg viewBox="0 0 24 24" fill="currentColor"><path d={logo()!.path!} /></svg></Show>
  </span>;
}

/** «Servidores MCP»: the rows of «Modelos visibles», each with its logo; «+» adds one and the menu edits or removes it. */
export function McpServersSection(props: { servers: AgentServer[]; busy: boolean; disabled: boolean; save: (servers: AgentServer[]) => Promise<unknown> }) {
  const [open, setOpen] = createSignal(false), [index, setIndex] = createSignal<number | null>(null);
  const [name, setName] = createSignal(''), [kind, setKind] = createSignal<'url' | 'stdio'>('url');
  const [endpoint, setEndpoint] = createSignal(''), [args, setArgs] = createSignal('');
  const [error, setError] = createSignal('');
  const begin = (position: number | null) => {
    const server = position === null ? undefined : props.servers[position];
    setIndex(position); setError('');
    setName(server?.name ?? ''); setKind(server?.url || !server ? 'url' : 'stdio');
    setEndpoint(server?.url ?? server?.command ?? ''); setArgs((server?.args ?? []).join('\n'));
    setOpen(true);
  };
  const submit = async (event: SubmitEvent) => {
    event.preventDefault();
    const clean = name().trim();
    if (!NAME_RULE.test(clean) || clean === 'syka') { setError('El nombre va en minúsculas: letras, números y guiones, y empieza con una letra.'); return; }
    if (props.servers.some((server, position) => server.name === clean && position !== index())) { setError('Ya hay un servidor con ese nombre.'); return; }
    if (kind() === 'url') { try { const url = new URL(endpoint().trim()); if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) throw Error(); } catch { setError('La URL tiene que ser http(s) y sin usuario ni clave.'); return; } }
    const previous = index() === null ? undefined : props.servers[index()!];
    const next: AgentServer = { name: clean, enabled: previous?.enabled ?? true, ...(kind() === 'url' ? { url: endpoint().trim() } : { command: endpoint().trim(), args: args().split('\n').map(line => line.trim()).filter(Boolean) }) };
    const list = index() === null ? [...props.servers, next] : props.servers.map((server, position) => position === index() ? next : server);
    if (await props.save(list)) setOpen(false);
  };
  return <DashboardSurfaceSection title="Servidores MCP" description="Herramientas extra para el agente. Se cargan al iniciar un chat nuevo.">
    <div class="syka-mcp-toolbar"><button type="button" class="syka-account-add" aria-label="Agregar servidor MCP" title="Agregar servidor" disabled={props.disabled || props.busy} onClick={() => begin(null)}>+</button></div>
    <Show when={props.servers.length} fallback={<p class="text-xs text-muted-foreground">Todavía no agregaste un servidor MCP.</p>}>
      <div class="syka-model-visibility-grid syka-account-grid"><For each={props.servers}>{(server, position) =>
        <div class="syka-model-visibility-row" data-mcp-server={server.name}>
          <McpLogo name={server.name} url={server.url} />
          <span><strong class="syka-mcp-name">{server.name}</strong><small class="select-text">{target(server)}</small></span>
          <SettingsSwitch label={`Habilitar ${server.name}`} checked={server.enabled} disabled={props.busy} onChange={enabled => void props.save(props.servers.map(item => item === server ? { ...item, enabled } : item))} />
          <MenuPrimitive gutter={6} placement="bottom-end">
            <MenuPrimitive.Trigger class="syka-account-more" aria-label={`Acciones de ${server.name}`} disabled={props.busy}>⋯</MenuPrimitive.Trigger>
            <MenuPrimitive.Portal><MenuPrimitive.Content class="syka-settings-menu z-[120] outline-none">
              <MenuPrimitive.Item class="syka-account-menu-item" onSelect={() => begin(position())}>Editar</MenuPrimitive.Item>
              <MenuPrimitive.Item class="syka-account-menu-item" data-danger onSelect={() => void props.save(props.servers.filter(item => item !== server))}>Quitar</MenuPrimitive.Item>
            </MenuPrimitive.Content></MenuPrimitive.Portal>
          </MenuPrimitive>
        </div>
      }</For></div>
    </Show>
    <Dialog open={open()} onOpenChange={value => { if (!props.busy) setOpen(value); }}><DialogPortal><DialogContent class="syka-model-visibility-dialog syka-mcp-dialog" onEscapeKeyDown={event => event.stopPropagation()}>
      <div class="syka-account-head"><McpLogo name={name() || '?'} url={kind() === 'url' ? endpoint() : undefined} /><div><DialogTitle>{index() === null ? 'Agregar servidor MCP' : `Editar ${props.servers[index()!]?.name ?? 'servidor'}`}</DialogTitle><DialogDescription>Se carga al iniciar un chat nuevo.</DialogDescription></div></div>
      <form class="syka-mcp-form" onSubmit={event => void submit(event)}>
        <label>Nombre<input class="syka-settings-input" value={name()} onInput={event => setName(event.currentTarget.value)} placeholder="github" maxLength={64} disabled={props.busy} autofocus required /></label>
        <div class="syka-mcp-kind" role="group" aria-label="Tipo de conexión">
          <button type="button" aria-pressed={kind() === 'url'} onClick={() => setKind('url')}>Servidor web</button>
          <button type="button" aria-pressed={kind() === 'stdio'} onClick={() => setKind('stdio')}>Comando local</button>
        </div>
        <label>{kind() === 'url' ? 'URL' : 'Comando'}<input class="syka-settings-input" value={endpoint()} onInput={event => setEndpoint(event.currentTarget.value)} placeholder={kind() === 'url' ? 'https://servidor.com/mcp' : 'npx'} disabled={props.busy} required /></label>
        <Show when={kind() === 'stdio'}><label>Argumentos<textarea class="syka-settings-input" rows={3} value={args()} onInput={event => setArgs(event.currentTarget.value)} placeholder={'-y\n@modelcontextprotocol/server-memory'} disabled={props.busy} /><small>Uno por línea.</small></label></Show>
        <Show when={error()}><p role="alert" class="text-destructive">{error()}</p></Show>
        <div class="syka-mcp-actions"><Button type="button" variant="ghost" disabled={props.busy} onClick={() => setOpen(false)}>Cancelar</Button><Button type="submit" variant="secondary" disabled={props.busy || !name().trim() || !endpoint().trim()}>{index() === null ? 'Agregar' : 'Guardar cambios'}</Button></div>
      </form>
    </DialogContent></DialogPortal></Dialog>
  </DashboardSurfaceSection>;
}
