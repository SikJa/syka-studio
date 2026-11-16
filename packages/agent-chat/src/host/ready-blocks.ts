import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

/**
 * Ready-made HTML motion blocks (syka-html-motion/blocks/catalog.json, `isla: true`) that fit a motion query.
 * syka_motion_knowledge returns techniques to build by hand; an agent that only searches there never learns that a
 * whole AI-agent run, chat, terminal, UI or abstract motion scene already exists as a tested block. This adds the
 * best few, so the choice between a ready block and a hand-made scene is made with both on the table.
 */
type Block = { id: string; file: string; isla?: boolean; title: string; category: string; minDuration?: number; usarCuando?: string[]; formatos?: string[] };

/** Words that point at a category even when the query shares no word with a block's own text. */
const CATEGORY_WORDS: Record<string, string[]> = {
  ia: ['ai', 'ia', 'agent', 'agente', 'agents', 'agentes', 'llm', 'chat', 'chatbot', 'prompt', 'terminal', 'assistant', 'asistente', 'copilot', 'gpt', 'claude', 'modelo'],
  interfaz: ['ui', 'interfaz', 'interface', 'cursor', 'click', 'clic', 'menu', 'menú', 'app', 'dashboard', 'boton', 'botón', 'button', 'notificacion', 'notificación', 'formulario', 'form'],
  motion: ['abstract', 'abstracto', 'abstracta', 'geometric', 'geometrico', 'geométrico', 'geometrica', 'geométrica', 'shapes', 'formas', 'figuras', 'loop', 'patron', 'patrón', 'pattern'],
  transicion: ['transition', 'transicion', 'transición', 'wipe', 'cortina'],
  producto: ['product', 'producto', 'demo', 'feature', 'launch', 'lanzamiento'],
  datos: ['number', 'numbers', 'cifra', 'cifras', 'counter', 'contador', 'chart', 'grafico', 'gráfico', 'stats', 'datos'],
  texto: ['typography', 'tipografia', 'tipografía', 'kinetic', 'cinetica', 'cinética', 'title', 'titulo', 'título'],
  marca: ['logo', 'logos', 'brand', 'marca', 'sting'],
  subtitulos: ['caption', 'captions', 'subtitle', 'subtitles', 'subtitulo', 'subtítulo', 'subtitulos', 'subtítulos', 'karaoke', 'transcript', 'transcripcion', 'transcripción'],
};

const words = (text: string) => text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').split(/[^a-z0-9]+/).filter(word => word.length >= 2);

let cache: { dir: string; blocks: Block[] } | undefined;

async function islandBlocks(docsDir: string): Promise<Block[]> {
  if (cache?.dir === docsDir) return cache.blocks;
  const catalog = JSON.parse(await readFile(join(docsDir, 'skills/syka-html-motion/blocks/catalog.json'), 'utf8')) as { blocks?: Block[] };
  const blocks = (catalog.blocks ?? []).filter(block => block.isla === true);
  cache = { dir: docsDir, blocks };
  return blocks;
}

export async function readyBlocks(docsDir: string | undefined, query: unknown, limit = 3) {
  if (!docsDir || typeof query !== 'string' || !query.trim()) return undefined;
  const blocks = await islandBlocks(docsDir).catch(() => []);
  if (!blocks.length) return undefined;
  const asked = new Set(words(query));
  const categories = new Set(Object.entries(CATEGORY_WORDS).filter(([, list]) => words(list.join(' ')).some(word => asked.has(word))).map(([category]) => category));
  const scored = blocks.map(block => {
    const own = new Set(words([block.id.replace(/^[^/]+\//, ''), block.title, ...(block.usarCuando ?? [])].join(' ')).filter(word => word.length >= 4));
    let score = categories.has(block.category) ? 3 : 0;
    for (const word of asked) if (word.length >= 4 && own.has(word)) score++;
    return { block, score };
  }).filter(row => row.score >= 3).sort((a, b) => b.score - a.score || a.block.id.localeCompare(b.block.id)).slice(0, limit);
  if (!scored.length) return undefined;
  return {
    note: 'Tested ready-made blocks for this kind of scene (syka-html-motion, section Blocks: copy its needs, mount with id/start/end/props, replace the English sample texts). See blocks/catalog.json, isla: true, for the rest of the category.',
    blocks: scored.map(({ block }) => ({ id: block.id, file: block.file, title: block.title, category: block.category, minDuration: block.minDuration, formatos: block.formatos, usarCuando: block.usarCuando?.[0] })),
  };
}
