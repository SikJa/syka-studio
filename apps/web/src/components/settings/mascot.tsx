import { createSignal, onCleanup, onMount, Show } from 'solid-js';
import { createElement } from 'react';
import { createRoot } from '@/lib/react-root';
import { SykaOrganicMascot } from '@/mirel-chat/features/agents/syka-organic-mascot';
import { SykaMascotFaces } from '@/mirel-chat/features/agents/syka-mascot-faces';
import { mascotPrefs, onMascotPrefsChange, updateMascotPrefs, type MascotPrefs } from '@/lib/mascot/prefs';
import type { MascotEyeColor, MascotFaceStyle, MascotMovement, MascotTrail } from '@/lib/mascot/types';
import { SettingsButton, SettingsGroup, SettingsRange, SettingsRow, SettingsSelect, SettingsSwitch } from './kit';

const FACE_STYLES: readonly { value: MascotFaceStyle; label: string }[] = [
  { value: 'led-fino', label: 'LED fino' }, { value: 'led-redondo', label: 'LED redondo' }, { value: 'pixelada', label: 'Pixelada' },
  { value: 'ascii', label: 'ASCII' }, { value: 'pildora', label: 'Rectángulo píldora' }, { value: 'dither', label: 'Dither Bayer' }, { value: 'halftone', label: 'Halftone' },
];
const EYE_COLORS: readonly { value: MascotEyeColor; label: string }[] = [{ value: 'accent', label: 'Color de acento' }, { value: 'white', label: 'Blancos' }];
const MOVEMENTS: readonly { value: MascotMovement; label: string }[] = [
  { value: 'resorte', label: 'Resorte' }, { value: 'planeo', label: 'Planeo' }, { value: 'portal', label: 'Portal' }, { value: 'espiral', label: 'Espiral' }, { value: 'rayo', label: 'Rayo' },
];
const TRAILS: readonly { value: MascotTrail; label: string }[] = [
  { value: 'ecos', label: 'Ecos' }, { value: 'cometa', label: 'Cometa' }, { value: 'particulas', label: 'Partículas' }, { value: 'ninguna', label: 'Ninguna' },
];
const TRAVEL: readonly { value: MascotPrefs['travel']; label: string }[] = [{ value: 'always', label: 'Por toda la pantalla' }, { value: 'home', label: 'Solo en su casa' }];

/** The mascot as it looks with the chosen options: the same canvas the chat draws. */
function MascotPreview() {
  let host!: HTMLDivElement;
  let root: ReturnType<typeof createRoot> | undefined;
  onMount(() => { root = createRoot(host); root.render(createElement(SykaOrganicMascot, { activity: 'idle', size: 176, interactive: true })); });
  onCleanup(() => root?.unmount());
  return <div class="syka-mascot-preview" ref={host} />;
}

/** Every face, still, in the chosen style. */
function MascotFaces() {
  let host!: HTMLDivElement;
  let root: ReturnType<typeof createRoot> | undefined;
  onMount(() => { root = createRoot(host); root.render(createElement(SykaMascotFaces)); });
  onCleanup(() => root?.unmount());
  return <div ref={host} />;
}

/** Settings › Mascota: how the mascot looks, moves and travels. Its animations and emotions come ready-made. */
export function MascotSettings() {
  const [prefs, setPrefs] = createSignal<MascotPrefs>(mascotPrefs());
  onCleanup(onMascotPrefsChange(() => setPrefs(mascotPrefs())));
  const set = (patch: Partial<MascotPrefs>) => setPrefs(updateMascotPrefs(patch));
  const alive = () => prefs().enabled;
  return <>
    <SettingsGroup title="Mascota" description="Syka puede mostrarse con cara y moverse, o ser solo su orbe.">
      <div class="syka-mascot-stage" data-alive={alive()}>
        <MascotPreview />
        <p>{alive() ? 'Pasá el mouse por encima: te sigue con la mirada.' : 'Solo queda el orbe de Syka. La mascota descansa.'}</p>
        <Show when={alive()}><MascotFaces /></Show>
      </div>
      <SettingsRow title={alive() ? 'La mascota está viva' : 'La mascota está muerta'}
        description={alive() ? 'Si la matás, Syka vuelve a ser solo su orbe, sin cara. Se puede revivir cuando quieras.' : 'No hay cara ni viajes. Revivila y vuelve con sus expresiones.'}>
        <SettingsButton tone={alive() ? 'danger' : 'solid'} onClick={() => set({ enabled: !alive() })}>{alive() ? 'Matar a la mascota' : 'Revivir'}</SettingsButton>
      </SettingsRow>
    </SettingsGroup>
    <Show when={alive()}>
      <SettingsGroup title="Cara" description="Cómo se dibujan los ojos y la boca.">
        <SettingsRow title="Estilo" description="Las expresiones cambian con lo que hace el agente: razonar, buscar, escuchar, esperar y más.">
          <SettingsSelect label="Estilo de la cara" value={prefs().faceStyle} options={FACE_STYLES} onChange={faceStyle => set({ faceStyle })} />
        </SettingsRow>
        <SettingsRow title="Tamaño de los puntos" description="Más finos se ven más suaves; más grandes, más pixelados. En tamaños chicos se agrandan solos.">
          <SettingsRange label="Tamaño de los puntos" value={prefs().dotSize} min={1.1} max={3.4} step={.1} format={value => value.toFixed(1)} onChange={dotSize => set({ dotSize })} />
        </SettingsRow>
        <SettingsRow title="Color de los ojos" description="Usa el color de acento de Syka o blanco.">
          <SettingsSelect label="Color de los ojos" value={prefs().eyeColor} options={EYE_COLORS} onChange={eyeColor => set({ eyeColor })} />
        </SettingsRow>
      </SettingsGroup>
      <SettingsGroup title="Viajes" description="Si la mascota recorre la pantalla cuando el agente trabaja en el proyecto.">
        <SettingsRow title="Viajes" description="Podés dejarla en su casa: hace sus gestos desde ahí, sin recorrer la pantalla.">
          <SettingsSelect label="Viajes" value={prefs().travel} options={TRAVEL} onChange={travel => set({ travel })} />
        </SettingsRow>
        <SettingsRow title="Movimiento" description="Cómo se desplaza de un lugar a otro.">
          <SettingsSelect label="Movimiento" value={prefs().movement} options={MOVEMENTS} onChange={movement => set({ movement })} />
        </SettingsRow>
        <SettingsRow title="Estela" description="Lo que deja detrás mientras viaja. Solo existe durante el viaje.">
          <SettingsSelect label="Estela" value={prefs().trail} options={TRAILS} onChange={trail => set({ trail })} />
        </SettingsRow>
        <SettingsRow title="Intensidad de la estela" description="Cuánto se ve la estela.">
          <SettingsRange label="Intensidad de la estela" value={prefs().trailIntensity} min={.5} max={3.5} step={.1} format={value => value.toFixed(1)}
            disabled={prefs().travel === 'home' || prefs().trail === 'ninguna'} onChange={trailIntensity => set({ trailIntensity })} />
        </SettingsRow>
      </SettingsGroup>
      <SettingsGroup title="Sonidos" description="Dos sonidos suaves, apagados por defecto.">
        <SettingsRow title="Activar sonidos" description="Un soplido al viajar y un pitido corto cuando algo falla.">
          <SettingsSwitch label="Activar sonidos" checked={prefs().sounds} onChange={sounds => set({ sounds })} />
        </SettingsRow>
        <SettingsRow title="Volumen" description="Qué tan fuertes suenan.">
          <SettingsRange label="Volumen de los sonidos" value={Math.round(prefs().soundVolume * 100)} disabled={!prefs().sounds} onChange={value => set({ soundVolume: value / 100 })} />
        </SettingsRow>
      </SettingsGroup>
    </Show>
  </>;
}
