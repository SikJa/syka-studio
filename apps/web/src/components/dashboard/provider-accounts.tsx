import { createSignal, For, onCleanup, onMount, Show } from 'solid-js';
import type { AccountHarness, AgentAccountsView } from '@diffusionstudio/agent-chat';
import { Button } from '@/components/ui/button';
import { SettingsSwitch } from '@/components/settings/kit';
import { addAccount, authenticateHarness, listAccounts, onAccountsChanged, removeAccount, renameAccount, reorderAccounts, setAccountAutoSwitch, useAccount } from '@/agent-chat/store';
import { PROVIDER_NAMES } from '@/agent-chat/provider-catalog';

type Row = { id: string | null; label: string; status: string; resting: boolean };

const INSTALLED_LABEL: Record<AccountHarness, string> = { antigravity: 'Cuenta de Google del equipo (CLI de Antigravity)', opencode: 'Configuración de OpenCode del equipo' };
const time = (at: number) => new Date(at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

/** Several accounts of one assistant: the first of the list is the one in use; the rest wait their turn. */
export function ProviderAccounts(props: { harness: AccountHarness }) {
  const [view, setView] = createSignal<AgentAccountsView>();
  const [error, setError] = createSignal(''), [busy, setBusy] = createSignal(false);
  const [adding, setAdding] = createSignal(false), [name, setName] = createSignal('');
  const [editing, setEditing] = createSignal<string | null | undefined>(undefined), [draft, setDraft] = createSignal('');
  const [confirmRemove, setConfirmRemove] = createSignal<string>();
  const name_ = () => PROVIDER_NAMES[props.harness];
  const entry = () => view()?.harnesses.find(item => item.harness === props.harness);
  const rows = (): Row[] => {
    const current = entry();
    if (!current) return [];
    return current.order.map((id): Row => {
      if (id === null) return { id: null, label: current.installedLabel ?? INSTALLED_LABEL[props.harness], status: 'La que ya usa el asistente en este equipo', resting: false };
      const account = current.accounts.find(item => item.id === id);
      if (!account) return { id, label: 'Cuenta', status: '', resting: false };
      const resting = !!account.restingUntil;
      const status = resting ? `Sin cuota: descansa hasta las ${time(account.restingUntil!)}` : account.signedIn ? (account.detail ? `Sesión iniciada · ${account.detail}` : 'Sesión iniciada') : 'Falta iniciar sesión';
      return { id, label: account.label, status, resting };
    });
  };
  const run = async (action: () => Promise<AgentAccountsView>) => {
    setError(''); setBusy(true);
    try { setView(await action()); return true; }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'No se pudo completar el cambio de cuenta.'); return false; }
    finally { setBusy(false); }
  };
  onMount(() => { void run(listAccounts); });
  onCleanup(onAccountsChanged(next => setView(next)));
  const move = (index: number, by: number) => {
    const order = [...(entry()?.order ?? [])];
    const target = index + by;
    if (target < 0 || target >= order.length) return;
    [order[index], order[target]] = [order[target]!, order[index]!];
    void run(() => reorderAccounts(props.harness, order));
  };
  const add = async (event: SubmitEvent) => {
    event.preventDefault();
    const label = name().trim();
    if (!label || !await run(() => addAccount(props.harness, label))) return;
    setName(''); setAdding(false);
    // The new account is in use: its sign-in is the assistant's usual Connect.
    try { await authenticateHarness(props.harness); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Agregada. Tocá Conectar para iniciar sesión en esta cuenta.'); }
  };
  const saveName = async (event: SubmitEvent, id: string | null) => {
    event.preventDefault();
    if (await run(() => renameAccount(props.harness, id, draft()))) setEditing(undefined);
  };
  return <section class="syka-provider-accounts" aria-label={`Cuentas de ${name_()}`}>
    <div class="syka-provider-accounts-head"><strong>Cuentas</strong><span>La primera es la que usan los mensajes. {props.harness === 'antigravity' ? 'Las que agregues usan el servidor oficial de Antigravity, cada una con su sesión de Google.' : 'Cada cuenta guarda sus propios proveedores de OpenCode.'}</span></div>
    <ol class="syka-provider-account-list">
      <For each={rows()}>{(row, index) => <li class="syka-provider-account" data-active={index() === 0} data-resting={row.resting}>
        <Show when={editing() === row.id} fallback={<span class="syka-provider-account-name"><strong>{row.label}</strong><small>{index() === 0 ? `En uso · ${row.status}` : row.status}</small></span>}>
          <form class="syka-provider-account-rename" onSubmit={event => void saveName(event, row.id)}>
            <input class="syka-settings-input" aria-label="Nombre de la cuenta" maxLength={80} value={draft()} onInput={event => setDraft(event.currentTarget.value)} />
            <Button type="submit" variant="secondary" disabled={busy() || !draft().trim()}>Guardar</Button>
            <Button type="button" variant="ghost" onClick={() => setEditing(undefined)}>Cancelar</Button>
          </form>
        </Show>
        <span class="syka-provider-account-actions">
          <Show when={index() > 0}><Button variant="secondary" disabled={busy()} onClick={() => void run(() => useAccount(props.harness, row.id))}>Usar</Button></Show>
          <button type="button" class="syka-provider-account-icon" aria-label={`Subir ${row.label}`} disabled={busy() || index() === 0} onClick={() => move(index(), -1)}>↑</button>
          <button type="button" class="syka-provider-account-icon" aria-label={`Bajar ${row.label}`} disabled={busy() || index() === rows().length - 1} onClick={() => move(index(), 1)}>↓</button>
          <button type="button" class="syka-model-help" disabled={busy()} onClick={() => { setDraft(row.label); setEditing(row.id); }}>Renombrar</button>
          <Show when={row.id !== null}>
            <Show when={confirmRemove() === row.id} fallback={<Button variant="outline" disabled={busy()} aria-label={`Eliminar la cuenta ${row.label}`} onClick={() => setConfirmRemove(row.id!)}>Eliminar</Button>}>
              <Button variant="destructive" disabled={busy()} onClick={() => { setConfirmRemove(undefined); void run(() => removeAccount(row.id!)); }}>Eliminar y cerrar su sesión</Button>
              <Button variant="ghost" onClick={() => setConfirmRemove(undefined)}>Cancelar</Button>
            </Show>
          </Show>
        </span>
      </li>}</For>
    </ol>
    <Show when={adding()} fallback={<Button variant="ghost" disabled={busy()} onClick={() => setAdding(true)}>Agregar cuenta de {name_()}</Button>}>
      <form class="syka-provider-account-rename" onSubmit={event => void add(event)}>
        <input class="syka-settings-input" aria-label="Nombre de la cuenta nueva" placeholder="Ej.: Trabajo" maxLength={80} value={name()} onInput={event => setName(event.currentTarget.value)} />
        <Button type="submit" variant="secondary" disabled={busy() || !name().trim()}>Agregar e iniciar sesión</Button>
        <Button type="button" variant="ghost" onClick={() => setAdding(false)}>Cancelar</Button>
      </form>
    </Show>
    <Show when={props.harness === 'antigravity' && view()}>
      <SettingsSwitch label="Cambiar de cuenta al agotarse la cuota" checked={view()!.autoSwitch} onChange={value => void run(() => setAccountAutoSwitch(value))} />
      <p class="syka-model-footnote">Cuando Google avisa que se acabó la cuota, Antigravity pasa a la siguiente cuenta de la lista con sesión iniciada y el chat lo avisa. La cuenta agotada descansa una hora.</p>
    </Show>
    <Show when={error()}><p role="alert" class="text-destructive">{error()}</p></Show>
  </section>;
}
