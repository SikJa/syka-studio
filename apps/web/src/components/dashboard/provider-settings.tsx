import { batch, createSignal, For, Show } from 'solid-js';
import { HARNESS_IDS, type HarnessId, type HarnessInfo } from '@diffusionstudio/agent-chat';
import { DashboardSurfaceSection } from './shared';
import { PROVIDER_LOGOS, PROVIDER_NAMES } from '@/agent-chat/provider-catalog';
import { Dialog, DialogContent, DialogDescription, DialogPortal, DialogTitle } from '@/components/ui/dialog';
import { SettingsSwitch } from '@/components/settings/kit';
import { ensureConnected } from '@/agent-chat/store';
import { chatState, modelVisibility, pickerHarnesses, setHarnessVisible, setHermesProviderVisible, setOpenCodeProviderVisible, setModelsVisible } from '@/agent-chat/store';
import { harnessVisible, hermesProvider, routedProviderGroups } from '@/agent-chat/model-visibility';
import { ProviderAccountsSettings } from './provider-accounts-settings';
import './provider-settings.css';

/** A deliberate Show/Choose action must reveal its route, including parent filters. */
function revealModels(id: HarnessId, models: HarnessInfo['models']) {
  if (!models.length) return;
  batch(() => {
    setHarnessVisible(id, true);
    for (const group of routedProviderGroups(id, models)) {
      if (id === 'hermes') setHermesProviderVisible(group.id, true);
      else if (id === 'opencode') setOpenCodeProviderVisible(group.id, true);
    }
    setModelsVisible(id, models.map(model => model.id), true);
  });
}
export function ProviderSettings() {
  ensureConnected();
  return <>
    <ModelVisibilitySettings />
    <ProviderAccountsSettings />
  </>;
}
/** The settings kit's switch, the same as every other page of Configuración. */
function VisibilitySwitch(props: { label: string; checked: boolean; onChange(value: boolean): void }) {
  return <SettingsSwitch label={props.label} checked={props.checked} onChange={props.onChange} />;
}
function ModelVisibilitySettings() {
  const count = () => pickerHarnesses().filter(h => h.status === 'ready').reduce((n, h) => n + h.models.length, 0);
  const [selected, setSelected] = createSignal<HarnessId>();
  const selectedInfo = () => chatState.harnesses.find(h => h.id === selected());
  return <DashboardSurfaceSection title="Modelos visibles" description="Elegí qué querés ver en el selector del chat. Se guarda en este equipo; no desconecta cuentas ni cambia los chats existentes.">
    <div class="syka-model-visibility-grid"><For each={HARNESS_IDS.filter(id => id !== 'muse')}>{id =>
      <div class="syka-model-visibility-row" data-harness={id}>
        <button type="button" class="syka-model-visibility-open" aria-label={`Elegir modelos visibles de ${PROVIDER_NAMES[id]}`} aria-haspopup="dialog" disabled={!chatState.harnesses.find(h => h.id === id)?.models.length} onClick={() => setSelected(id)}>
          <span class="syka-model-visibility-logo" aria-hidden="true" innerHTML={PROVIDER_LOGOS[id]} /><span>{PROVIDER_NAMES[id]}</span>{(() => { const n = chatState.harnesses.find(h => h.id === id)?.models.length ?? 0; return n ? <span class="syka-model-visibility-count">{n === 1 ? '1 modelo' : `${n} modelos`} ›</span> : null; })()}
        </button>
        <VisibilitySwitch label={`Mostrar ${PROVIDER_NAMES[id]} en el selector`} checked={harnessVisible(id, modelVisibility())} onChange={value => setHarnessVisible(id, value)} />
      </div>
    }</For></div>
    <Show when={count() === 0}><p class="syka-model-footnote">Para iniciar un chat nuevo, mostrale al menos un proveedor conectado al selector.</p></Show>
    <Dialog open={!!selectedInfo()} onOpenChange={open => { if (!open) setSelected(undefined); }}><DialogPortal><DialogContent class="syka-model-visibility-dialog" onEscapeKeyDown={event => event.stopPropagation()}>
      <Show when={selectedInfo()}>{info => <><DialogTitle>Modelos visibles de {PROVIDER_NAMES[info().id]}</DialogTitle><DialogDescription>Elegí qué aparece en el selector del chat. Tus conversaciones actuales conservan su modelo.</DialogDescription><ProviderModelVisibility info={info()} /></>}</Show>
    </DialogContent></DialogPortal></Dialog>
  </DashboardSurfaceSection>;
}
function ProviderModelVisibility(props:{info:HarnessInfo}){
  const [query,setQuery]=createSignal('');
  const groups = () => routedProviderGroups(props.info.id, props.info.models);
  const name=()=>PROVIDER_NAMES[props.info.id];
  const enabled=(id:string)=>modelVisibility().models?.[props.info.id]?.[id]!==false;
  const matching=()=>props.info.models.filter(m=>(m.label+' '+m.id).toLocaleLowerCase().includes(query().trim().toLocaleLowerCase()));
  return <div class="syka-provider-model-content" data-model-catalog={props.info.id}>
      <Show when={groups().length > 0}><section class="syka-hermes-provider-visibility" aria-label={`Proveedores de ${name()}`}>
        <p>Podés ocultar proveedores completos de {name()} sin desconectar sus cuentas.</p>
        <div class="syka-model-visibility-grid"><For each={groups()}>{group =>
          <div class="syka-model-visibility-row" data-route-provider={group.id}>
            <span>{group.label}<small>{group.count} {group.count === 1 ? 'modelo' : 'modelos'}</small></span>
            <VisibilitySwitch label={`Mostrar ${group.label} en ${name()}`} checked={(props.info.id === 'hermes' ? modelVisibility().hermesProviders : modelVisibility().opencodeProviders)?.[group.id] !== false} onChange={value => props.info.id === 'hermes' ? setHermesProviderVisible(group.id, value) : setOpenCodeProviderVisible(group.id, value)} />
          </div>
        }</For></div>
      </section></Show>
      <Show when={props.info.catalogSource === 'cache'}><p role="status">Último catálogo conocido. La conexión está pendiente de comprobación; estos modelos todavía no están disponibles para iniciar un chat.</p></Show>
      <p>Elegí los modelos que querés ver en el chat. Los que ocultes siguen disponibles en sus conversaciones actuales.</p>
      <Show when={!harnessVisible(props.info.id,modelVisibility())}><p>Este proveedor está oculto. Podés preparar su lista antes de volver a mostrarlo.</p></Show>
      <div class="syka-model-list-controls"><input type="search" placeholder="Buscar un modelo…" aria-label={`Buscar modelos en ${name()}`} value={query()} onInput={event=>setQuery(event.currentTarget.value)}/><button type="button" disabled={!matching().length} aria-label={`Mostrar ${query().trim() ? 'coincidencias' : 'todos los modelos'} de ${name()}`} onClick={()=>revealModels(props.info.id,matching())}>{query().trim() ? 'Mostrar coincidencias' : 'Mostrar todos'}</button><button type="button" disabled={!matching().length} aria-label={`Ocultar ${query().trim() ? 'coincidencias' : 'todos los modelos'} de ${name()}`} onClick={()=>setModelsVisible(props.info.id,matching().map(m=>m.id),false)}>{query().trim() ? 'Ocultar coincidencias' : 'Ocultar todos'}</button></div>
      <div class="syka-individual-model-list"><For each={matching()}>{model=><div class="syka-individual-model-row" data-model-id={model.id}><span><strong>{model.label}</strong><Show when={props.info.id==='antigravity'||props.info.id==='hermes'}><small>Vía {props.info.id==='antigravity'?'Antigravity':hermesProvider(model).label}</small></Show></span><VisibilitySwitch label={`Mostrar ${model.label} en ${name()}`} checked={enabled(model.id)} onChange={value=>setModelsVisible(props.info.id,[model.id],value)}/></div>}</For><Show when={matching().length===0}><p>No hay modelos que coincidan con la búsqueda.</p></Show></div>
    </div>;
}
