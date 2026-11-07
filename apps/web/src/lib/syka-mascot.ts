import type { MascotState } from './mascot/types';

export { drawSykaOrbBody } from './mascot/body';
export type MascotPointer = { x: number; y: number } | null;

/**
 * What the agent is doing, as the chat sees it. Each one has a face in `lib/mascot`:
 * `mascotState` is the bridge. `question` and `notification` are the older names for waiting
 * for an answer and a notice; `ready` is a finished turn.
 */
export type MascotActivity =
  | 'idle' | 'thinking' | 'editing' | 'captions' | 'audio' | 'review' | 'question' | 'notification' | 'reference' | 'ready' | 'error'
  | 'searching' | 'listening' | 'usage' | 'waiting' | 'impatient' | 'blocked' | 'frustrated' | 'sleeping' | 'confused' | 'surprised';

export const MASCOT_LABELS: Record<MascotActivity, string> = {
  idle: 'Syka está disponible', thinking: 'Syka está trabajando', editing: 'Editando el proyecto',
  captions: 'Trabajando con la transcripción', audio: 'Trabajando con el audio', review: 'Revisando el proyecto',
  question: 'Syka tiene una pregunta', notification: 'Syka tiene un aviso', reference: 'Tomando una referencia', ready: 'Respuesta lista', error: 'La tarea necesita atención',
  searching: 'Buscando en la web', listening: 'Syka te está escuchando', usage: 'Se acabó el uso disponible', waiting: 'Syka espera que termines de escribir',
  impatient: 'La tarea está tardando', blocked: 'Syka no puede seguir sin tu ayuda', frustrated: 'Syka se frustró: varias herramientas fallaron', sleeping: 'Syka descansa', confused: 'Syka no entendió el pedido', surprised: 'Syka se sorprendió',
};

const STATES: Record<MascotActivity, MascotState> = {
  idle: 'idle', thinking: 'thinking', editing: 'track', captions: 'captions', audio: 'audio', review: 'review', question: 'waiting',
  notification: 'notify', reference: 'reference', ready: 'happy', error: 'error', searching: 'searching', listening: 'listening',
  usage: 'usage', waiting: 'waiting', impatient: 'impatient', blocked: 'angry', frustrated: 'furious', sleeping: 'sleeping', confused: 'confused', surprised: 'surprised',
};

/** The face the mascot wears for an activity. */
export const mascotState = (activity: MascotActivity): MascotState => STATES[activity];
