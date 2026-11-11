import { createEffect, createSignal, For, onCleanup, onMount, Show } from 'solid-js';
import { DropdownMenu as MenuPrimitive } from '@kobalte/core/dropdown-menu';
import { HARNESS_IDS, type AccountHarness, type AgentAccountsView, type HarnessId, type ProviderAuthFlow } from '@diffusionstudio/agent-chat';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogPortal, DialogTitle } from '@/components/ui/dialog';
import { SettingsSwitch } from '@/components/settings/kit';
import { addAccount, authenticateHarness, cancelProviderAuth, chatState, listAccounts, onAccountsChanged, providerAuthMethods, refreshHarnesses, removeAccount, renameAccount, reorderAccounts, setAccountAutoSwitch, submitProviderAuthCode, useAccount } from '@/agent-chat/store';
import { PROVIDER_GUIDES, PROVIDER_LOGOS, PROVIDER_NAMES } from '@/agent-chat/provider-catalog';
import { DashboardSurfaceSection } from './shared';
import { OfficialLink } from './syka-onboarding-settings';
import { NativeAgentSummary } from './native-agent-config';
import './provider-settings.css';

const MULTI: readonly HarnessId[] = ['antigravity', 'opencode'];
const isMulti = (id: HarnessId): id is AccountHarness => MULTI.includes(id);
const INSTALLED_LABEL: Record<AccountHarness, string> = { antigravity: 'Cuenta de Google del equipo', opencode: 'Configuración de OpenCode del equipo' };
const time = (at: number) => new Date(at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
const STATUS_TEXT = { ready: 'Conectado', 'signed-out': 'Sin sesión', 'not-installed': 'Sin conectar', checking: 'Comprobando…', error: 'Conexión pendiente' } as const;
const ACTIVE_PHASES = ['preparing', 'waiting', 'verifying'];

type Row = { id: string | null; label: string; status: string; resting: boolean };

/** «Cuentas»: one row per assistant, like «Modelos visibles»; the row opens its accounts, «+» adds one. */
export function ProviderAccountsSettings() {
  const [view, setView] = createSignal<AgentAccountsView>();
  const [selected, setSelected] = createSignal<HarnessId>();
  const [pendingAdd, setPendingAdd] = createSignal(false);
  onMount(() => { void listAccounts().then(setView).catch(() => undefined); });
  onCleanup(onAccountsChanged(next => setView(next)));
  const info = (id: HarnessId) => chatState.harnesses.find(h => h.id === id);
  const accountCount = (id: HarnessId) => isMulti(id) ? view()?.harnesses.find(item => item.harness === id)?.order.length ?? 0 : 0;
  const open = (id: HarnessId, add = false) => { setPendingAdd(add); setSelected(id); };
  const summary = (id: HarnessId) => {
    const status = info(id)?.status ?? 'not-installed';
    if (status !== 'ready') return STATUS_TEXT[status];
    const n = accountCount(id);
    return n > 1 ? `${n} cuentas` : STATUS_TEXT.ready;
  };
  return <DashboardSurfaceSection title="¿Con qué asistente querés editar?" description="Conectá tu cuenta una vez y elegí el modelo desde el chat.">
    <div class="syka-model-visibility-grid syka-account-grid"><For each={HARNESS_IDS.filter(id => id !== 'muse')}>{id => {
      const ready = () => info(id)?.status === 'ready';
      return <div class="syka-model-visibility-row" data-harness={id}>
        <button type="button" class="syka-model-visibility-open" aria-label={`Abrir ${PROVIDER_NAMES[id]}`} aria-haspopup="dialog" onClick={() => open(id)}>
          <span class="syka-model-visibility-logo" aria-hidden="true" innerHTML={PROVIDER_LOGOS[id]} />
          <span>{PROVIDER_NAMES[id]}</span>
          <span class="syka-account-state" data-ready={ready()} data-status={info(id)?.status}>{summary(id)} ›</span>
        </button>
        <Show when={ready()} fallback={<Button variant="secondary" onClick={() => open(id)}>Conectar</Button>}>
          <button type="button" class="syka-account-add" aria-label={`Agregar cuenta de ${PROVIDER_NAMES[id]}`} title="Agregar cuenta" disabled={id === 'gemini-web'} onClick={() => open(id, true)}>+</button>
        </Show>
      </div>;
    }}</For></div>
    <Button variant="ghost" class="self-start" onClick={() => refreshHarnesses(true)}>Volver a comprobar conexiones</Button>
    <Dialog open={!!selected()} onOpenChange={value => { if (!value) setSelected(undefined); }}><DialogPortal><DialogContent class="syka-model-visibility-dialog syka-account-dialog" onEscapeKeyDown={event => event.stopPropagation()}>
      <Show when={selected()}>{id => <AccountsDialog id={id()} view={view()} setView={setView} startAdding={pendingAdd()} />}</Show>
    </DialogContent></DialogPortal></Dialog>
  </DashboardSurfaceSection>;
}

function AccountsDialog(props: { id: HarnessId; view: AgentAccountsView | undefined; setView(next: AgentAccountsView): void; startAdding: boolean }) {
  const id = props.id;
  const info = () => chatState.harnesses.find(h => h.id === id);
  const flow = () => info()?.authFlow;
  const [error, setError] = createSignal(''), [busy, setBusy] = createSignal(false);
  const [adding, setAdding] = createSignal(props.startAdding && isMulti(id)), [name, setName] = createSignal('');
  const [editing, setEditing] = createSignal<string | null | undefined>(undefined), [draft, setDraft] = createSignal('');
  const [confirmRemove, setConfirmRemove] = createSignal<string>();
  const [methods, setMethods] = createSignal(false);
  const connecting = () => busy() || !!flow() && ACTIVE_PHASES.includes(flow()!.phase);
  const entry = () => isMulti(id) ? props.view?.harnesses.find(item => item.harness === id) : undefined;
  const rows = (): Row[] => {
    const current = entry();
    if (!current) return [];
    return current.order.map((accountId): Row => {
      if (accountId === null) return { id: null, label: current.installedLabel ?? INSTALLED_LABEL[id as AccountHarness], status: 'La que ya usa el asistente en este equipo', resting: false };
      const account = current.accounts.find(item => item.id === accountId);
      if (!account) return { id: accountId, label: 'Cuenta', status: '', resting: false };
      const resting = !!account.restingUntil;
      const status = resting ? `Sin cuota hasta las ${time(account.restingUntil!)}` : account.signedIn ? (account.detail ?? 'Sesión iniciada') : 'Falta iniciar sesión';
      return { id: accountId, label: account.label, status, resting };
    });
  };
  const run = async (action: () => Promise<AgentAccountsView>) => {
    setError(''); setBusy(true);
    try { props.setView(await action()); return true; }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'No se pudo completar el cambio de cuenta.'); return false; }
    finally { setBusy(false); }
  };
  const connect = async (methodId = 'connect') => {
    setError(''); setBusy(true);
    try { await authenticateHarness(id, methodId); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'No se pudo iniciar la conexión. Reintentá.'); }
    finally { setBusy(false); }
  };
  createEffect(() => { if (flow()?.phase === 'connected') setMethods(false); });
  const move = (index: number, by: number) => {
    const order = [...(entry()?.order ?? [])];
    const target = index + by;
    if (target < 0 || target >= order.length) return;
    [order[index], order[target]] = [order[target]!, order[index]!];
    void run(() => reorderAccounts(id as AccountHarness, order));
  };
  const add = async (event: SubmitEvent) => {
    event.preventDefault();
    const label = name().trim();
    if (!label || !await run(() => addAccount(id as AccountHarness, label))) return;
    setName(''); setAdding(false);
    // The new account is in use: its sign-in is the assistant's usual Connect.
    try { await authenticateHarness(id); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Agregada. Tocá Conectar para iniciar sesión en esta cuenta.'); }
  };
  const saveName = async (event: SubmitEvent, accountId: string | null) => {
    event.preventDefault();
    if (await run(() => renameAccount(id as AccountHarness, accountId, draft()))) setEditing(undefined);
  };
  /** «+» for assistants with a single session: offer their browser sign-ins. */
  const addOther = async () => {
    if (methods()) { setMethods(false); return; }
    setMethods(true); setError(''); setBusy(true);
    try { const found = await providerAuthMethods(id); if (!found.length) setError('Este proveedor no anunció un login de navegador para agregar otra cuenta.'); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'No se pudieron comprobar los métodos de conexión.'); }
    finally { setBusy(false); }
  };
  const guide = () => PROVIDER_GUIDES[id];
  const ready = () => info()?.status === 'ready';
  return <div class="syka-provider-model-content syka-account-content" data-provider={id}>
    <div class="syka-account-head">
      <span class="syka-model-visibility-logo" aria-hidden="true" innerHTML={PROVIDER_LOGOS[id]} />
      <div><DialogTitle>{PROVIDER_NAMES[id]}</DialogTitle><DialogDescription>{ready() ? 'Cuentas conectadas. La primera es la que usan los mensajes.' : STATUS_TEXT[info()?.status ?? 'not-installed']}</DialogDescription></div>
      <Show when={ready() && id !== 'gemini-web'}><button type="button" class="syka-account-add" aria-label={`Agregar cuenta de ${PROVIDER_NAMES[id]}`} title="Agregar cuenta" disabled={connecting()} onClick={() => isMulti(id) ? setAdding(!adding()) : void addOther()}>+</button></Show>
    </div>
    <Show when={!ready()}>
      <div class="syka-account-connect">
        <Button variant="secondary" disabled={connecting() || info()?.status === 'checking'} onClick={() => void connect()}>{connecting() ? 'Conectando…' : info()?.status === 'checking' ? 'Comprobando…' : `Conectar ${PROVIDER_NAMES[id]}`}</Button>
        <Show when={id === 'codex'}><button type="button" class="syka-model-help" disabled={connecting()} onClick={() => void connect('chatgpt-device')}>Vincular con un código de ChatGPT</button></Show>
        <Show when={info()?.detail && !flow()}><p class="syka-model-footnote" role="status">{info()!.detail}</p></Show>
      </div>
    </Show>
    <Show when={ready() && isMulti(id)}>
      <div class="syka-individual-model-list syka-account-list">
        <For each={rows()}>{(row, index) => <div class="syka-account-row" data-active={index() === 0} data-resting={row.resting}>
          <span class="syka-account-avatar" aria-hidden="true" innerHTML={row.id === null ? PROVIDER_LOGOS[id] : undefined}>{row.id === null ? undefined : (row.label.trim()[0] ?? '?').toUpperCase()}</span>
          <Show when={editing() === row.id} fallback={<span class="syka-account-name"><strong>{row.label}</strong><small>{index() === 0 ? <><b>En uso</b> · {row.status}</> : row.status}</small></span>}>
            <form class="syka-provider-account-rename" onSubmit={event => void saveName(event, row.id)}>
              <input class="syka-settings-input" aria-label="Nombre de la cuenta" maxLength={80} value={draft()} onInput={event => setDraft(event.currentTarget.value)} autofocus />
              <Button type="submit" variant="secondary" disabled={busy() || !draft().trim()}>Guardar</Button>
              <Button type="button" variant="ghost" onClick={() => setEditing(undefined)}>Cancelar</Button>
            </form>
          </Show>
          <Show when={confirmRemove() === row.id && row.id !== null} fallback={
            <MenuPrimitive gutter={6} placement="bottom-end">
              <MenuPrimitive.Trigger class="syka-account-more" aria-label={`Acciones de ${row.label}`} disabled={busy()}>⋯</MenuPrimitive.Trigger>
              <MenuPrimitive.Portal><MenuPrimitive.Content class="syka-settings-menu z-[120] outline-none">
                <Show when={index() > 0}><MenuPrimitive.Item class="syka-account-menu-item" onSelect={() => void run(() => useAccount(id as AccountHarness, row.id))}>Usar esta cuenta</MenuPrimitive.Item></Show>
                <MenuPrimitive.Item class="syka-account-menu-item" onSelect={() => { setDraft(row.label); setEditing(row.id); }}>Renombrar</MenuPrimitive.Item>
                <MenuPrimitive.Item class="syka-account-menu-item" disabled={index() === 0} onSelect={() => move(index(), -1)}>Subir</MenuPrimitive.Item>
                <MenuPrimitive.Item class="syka-account-menu-item" disabled={index() === rows().length - 1} onSelect={() => move(index(), 1)}>Bajar</MenuPrimitive.Item>
                <Show when={row.id !== null}><MenuPrimitive.Item class="syka-account-menu-item" data-danger onSelect={() => setConfirmRemove(row.id!)}>Eliminar</MenuPrimitive.Item></Show>
              </MenuPrimitive.Content></MenuPrimitive.Portal>
            </MenuPrimitive>
          }>
            <span class="syka-account-confirm"><Button variant="destructive" disabled={busy()} onClick={() => { setConfirmRemove(undefined); void run(() => removeAccount(row.id!)); }}>Eliminar y cerrar sesión</Button><Button variant="ghost" onClick={() => setConfirmRemove(undefined)}>Cancelar</Button></span>
          </Show>
        </div>}</For>
      </div>
      <Show when={adding()}>
        <form class="syka-provider-account-rename syka-account-add-form" onSubmit={event => void add(event)}>
          <input class="syka-settings-input" aria-label="Nombre de la cuenta nueva" placeholder="Nombre, por ejemplo Trabajo" maxLength={80} value={name()} onInput={event => setName(event.currentTarget.value)} autofocus />
          <Button type="submit" variant="secondary" disabled={busy() || !name().trim()}>Agregar e iniciar sesión</Button>
          <Button type="button" variant="ghost" onClick={() => setAdding(false)}>Cancelar</Button>
        </form>
      </Show>
      <Show when={id === 'antigravity' && props.view}>
        <div class="syka-model-visibility-row"><span>Pasar a la siguiente al agotarse la cuota<small>La cuenta agotada descansa una hora.</small></span><SettingsSwitch label="Cambiar de cuenta al agotarse la cuota" checked={props.view!.autoSwitch} onChange={value => void run(() => setAccountAutoSwitch(value))} /></div>
      </Show>
    </Show>
    <Show when={ready() && !isMulti(id)}>
      <div class="syka-account-row" data-active="true"><span class="syka-account-avatar" aria-hidden="true" innerHTML={PROVIDER_LOGOS[id]} /><span class="syka-account-name"><strong>{PROVIDER_NAMES[id]}</strong><small><b>En uso</b> · {info()?.version ? `Versión ${info()!.version}` : 'Sesión iniciada'}</small></span></div>
      <Show when={methods()}><div class="syka-provider-auth-methods" aria-label={`Otra cuenta de ${PROVIDER_NAMES[id]}`}><For each={info()?.authMethods}>{method => <Button variant="secondary" disabled={connecting()} onClick={() => void connect(method.id)}>{method.label}</Button>}</For></div></Show>
    </Show>
    <Show when={id === 'opencode' || id === 'hermes'}><NativeAgentSummary harness={id as 'opencode' | 'hermes'} /></Show>
    <Show when={flow() && flow()?.phase !== 'connected' ? flow() : undefined}>{value => <ProviderLoginPanel id={id} flow={value()} />}</Show>
    <Show when={error()}><p role="alert" class="text-destructive">{error()}</p></Show>
    <details class="syka-provider-guide"><summary>Cómo conectar {PROVIDER_NAMES[id]}</summary><ol><For each={guide().steps}>{step => <li>{step}</li>}</For></ol><Show when={guide().limitation}><p>{guide().limitation}</p></Show><OfficialLink href={guide().url}>{guide().linkLabel}</OfficialLink></details>
  </div>;
}

export function ProviderLoginPanel(props: { id: HarnessId; flow: ProviderAuthFlow }) {
  const [code, setCode] = createSignal(''), [error, setError] = createSignal(''), [sending, setSending] = createSignal(false);
  const active = () => ACTIVE_PHASES.includes(props.flow.phase);
  let lastFlow: string | undefined;
  createEffect(() => {
    if (lastFlow !== props.flow.id || !props.flow.inputPrompt) setCode('');
    lastFlow = props.flow.id;
  });
  const respond = async (event: SubmitEvent) => {
    event.preventDefault(); setSending(true); setError('');
    try { await submitProviderAuthCode(props.id, props.flow.id, code()); setCode(''); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'No se pudo enviar el código.'); }
    finally { setSending(false); }
  };
  return <div class="syka-provider-login" data-auth-phase={props.flow.phase}>
    <p role={props.flow.phase === 'failed' ? 'alert' : 'status'}>{props.flow.message}</p>
    <Show when={active() && props.flow.url}><OfficialLink href={props.flow.url!}>Abrir inicio de sesión oficial</OfficialLink></Show>
    <Show when={active() && props.flow.userCode}><div class="syka-provider-device-code"><span>Código de vinculación</span><strong>{props.flow.userCode}</strong><button type="button" onClick={() => void navigator.clipboard.writeText(props.flow.userCode!).catch(() => setError('No se pudo copiar. Seleccioná el código para copiarlo.'))}>Copiar código</button></div></Show>
    <Show when={active() && props.flow.inputPrompt && props.flow.options?.length}><div class="syka-provider-auth-methods" aria-label={props.flow.inputPrompt}><For each={props.flow.options}>{option => <Button variant="secondary" disabled={sending()} onClick={() => { setSending(true); void submitProviderAuthCode(props.id, props.flow.id, option.id).catch(cause => setError(cause instanceof Error ? cause.message : 'No se pudo elegir la cuenta.')).finally(() => setSending(false)); }}>{option.label}</Button>}</For></div></Show>
    <Show when={active() && props.flow.inputPrompt && !props.flow.options?.length}><form onSubmit={event => void respond(event)}><label>{props.flow.inputPrompt}<input autocomplete="off" spellcheck={false} aria-label="Código de autorización" value={code()} onInput={event => setCode(event.currentTarget.value)} /></label><Button type="submit" variant="secondary" disabled={sending() || !code().trim()}>Verificar código</Button></form></Show>
    <Show when={active()}><Button variant="ghost" onClick={() => void cancelProviderAuth(props.id, props.flow.id).catch(cause => setError(cause instanceof Error ? cause.message : 'No se pudo cancelar.'))}>Cancelar conexión</Button></Show>
    <Show when={error()}><p role="alert">{error()}</p></Show>
  </div>;
}
