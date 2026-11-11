/** Marks for the «Voz, visión y transcripción» page, and the group wrapper the local engines share. */
import type { JSX, ParentProps } from 'solid-js';
import { Show } from 'solid-js';
import OpenAiMark from '@/assets/icons/large-openai.svg';
import GeminiMark from '@/assets/icons/provider.gemini.svg';
import { SettingsGroup } from './kit';

const Tile = (props: { children: JSX.Element; background?: string }) =>
  <span class="syka-voice-logo" aria-hidden="true" style={props.background ? { background: props.background, color: '#fff', 'border-color': 'transparent' } : undefined}>{props.children}</span>;

/** Whisper is OpenAI's model. */
export const WhisperLogo = () => <Tile><OpenAiMark /></Tile>;
export const GeminiLogo = () => <Tile><GeminiMark /></Tile>;
/** Parakeet is NVIDIA's model: its green, with a small bird. */
export const ParakeetLogo = () => <Tile background="#76B900">
  <svg viewBox="0 0 24 24" fill="currentColor"><path d="M14.5 4C11 4 8.5 6.6 8.5 10c0 1.2.3 2.2.8 3.1L6 18.5l3.2-1.1c.8.9 2 1.4 3.3 1.4 3.4 0 6-2.7 6-6.3V8.6L21 7.2l-2.5-.8C17.8 4.9 16.3 4 14.5 4Zm.6 4.3a.9.9 0 1 1 0 1.8.9.9 0 0 1 0-1.8Z" /></svg>
</Tile>;

/** Alone it is a group; inside another group («En este equipo») it only brings its rows. */
export function MaybeGroup(props: ParentProps<{ bare?: boolean | undefined; title?: JSX.Element; footnote?: JSX.Element }>) {
  return <Show when={!props.bare} fallback={props.children}>
    <SettingsGroup title={props.title} footnote={props.footnote}>{props.children}</SettingsGroup>
  </Show>;
}
