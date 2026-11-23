import { createHash } from 'node:crypto';
import { realpath, stat } from 'node:fs/promises';
import { extname, isAbsolute, relative, resolve, sep } from 'node:path';
import type { NoticeReport } from '../notifications';
import { deliveryBlocker } from './plan/gate-receipt';

export const DELIVERY_TOOL = {
  type: 'function', name: 'syka_delivery',
  description: 'Publish a notice for an audiovisual project delivery or blocker. artifact must be the native editable entry index.tsx for an edit/motion, a supporting plan/document for review, or existing audiovisual media. Standalone HTML/apps/games/URLs cannot be delivered. A preview failure leaves the same native source in review, never changes the deliverable. Ready requires real review evidence; file checks do not certify aesthetics, animation or user approval. Ready on index.tsx is refused while the last gate failed or the code changed after it. Do not notify ordinary messages.',
  inputSchema: { type: 'object', additionalProperties: false, properties: {
    status: { type: 'string', enum: ['ready', 'review', 'blocked'] },
    message: { type: 'string', maxLength: 600 }, artifact: { type: 'string' },
    evidence: { type: 'array', maxItems: 8, items: { type: 'string' } },
    correccion: { type: 'boolean', description: 'true for a small correction of an existing piece: a gate whose only error is the missing plan does not hold it back.' },
  }, required: ['status', 'message'] },
};

export async function projectDelivery(cwd: string, raw: unknown): Promise<NoticeReport> {
  const args = raw as { status?: string; message?: string; artifact?: string; evidence?: string[]; correccion?: boolean };
  if (!args || !['ready', 'review', 'blocked'].includes(args.status ?? '') || typeof args.message !== 'string' || !args.message.trim() || args.message.length > 600) throw Error('Entrega inválida.');
  const root = await realpath(cwd);
  const file = async (value: unknown) => {
    if (typeof value !== 'string' || !value) throw Error('Indicá un archivo existente del proyecto.');
    const path = await realpath(resolve(root, value)), rel = relative(root, path);
    if (!rel || isAbsolute(rel) || rel === '..' || rel.startsWith('..' + sep)) throw Error('La entrega debe pertenecer al proyecto.');
    const info = await stat(path);
    if (!info.isFile() || !info.size) throw Error('El archivo de entrega está vacío.');
    return { path, info };
  };
  const artifact = args.status === 'blocked' ? undefined : await file(args.artifact);
  if (artifact) {
    const extension = extname(artifact.path).toLowerCase();
    const native = artifact.path === await realpath(resolve(root, 'index.tsx')).catch(() => '');
    const media = new Set(['.mp4', '.mov', '.webm', '.mkv', '.mp3', '.wav', '.flac', '.ogg', '.m4a', '.png', '.jpg', '.jpeg', '.webp', '.gif', '.svg', '.srt', '.vtt']);
    const plan = new Set(['.md', '.txt', '.json', '.pdf']);
    if (!native && !media.has(extension) && !(args.status === 'review' && plan.has(extension))) {
      throw Error('Syka entrega contenido audiovisual. Para una edición o motion indicá index.tsx, la composición nativa editable; no una web, juego, servidor ni componente aislado. Si falla la preview, conservá esa entrega y usá review con la comprobación pendiente.');
    }
  }
  if (args.status === 'ready') {
    if (!Array.isArray(args.evidence) || !args.evidence.length || args.evidence.length > 8) throw Error('Falta la evidencia de revisión; usá review si hay comprobaciones pendientes.');
    for (const path of args.evidence) await file(path);
    // A composition is not ready while its last gate failed or its code changed after the gate. A piece never gated
    // is not held: the agent's review and syka-oficio decide, as before.
    if (artifact && artifact.path === await realpath(resolve(root, 'index.tsx')).catch(() => '')) {
      const blocker = await deliveryBlocker(root, args.correccion === true);
      if (blocker) throw Error(`Todavía no está lista: ${blocker} Si querés mostrar el avance, entregá con status review.`);
    }
  }
  // Same file revision is one delivery, even if the provider retries the tool.
  const revision = createHash('sha256').update(JSON.stringify([args.status, args.message.trim(), artifact?.path, artifact?.info.size, artifact?.info.mtimeMs])).digest('hex');
  return { kind: args.status === 'ready' ? 'complete' : args.status === 'review' ? 'review' : 'blocked', operationId: revision, message: args.message.trim(), ...(artifact ? { artifact: artifact.path } : {}) };
}
