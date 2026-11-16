import { describe, expect, it } from 'vitest';
import { join } from 'node:path';
import { readyBlocks } from '../src/host/ready-blocks';

const docs = join(__dirname, '../../../docs');

describe('ready-made island blocks next to motion techniques', () => {
  it('offers a tested AI block for an AI agent scene and an abstract one for abstract motion', async () => {
    // Sikora, 2026-11-15: asked for an AI agent scene and an abstract one, the agent searched syka_motion_knowledge
    // only and built both by hand while tested remocn blocks for exactly that were in the catalog.
    const ia = await readyBlocks(docs, 'escena de un agente de IA que resuelve una tarea');
    expect(ia?.blocks.length).toBeGreaterThan(0);
    expect(ia!.blocks.every(block => block.category === 'ia')).toBe(true);
    const abstract = await readyBlocks(docs, 'abstract geometric shapes motion');
    expect(abstract?.blocks[0].category).toBe('motion');
    expect(JSON.stringify(ia).length).toBeLessThan(1500);
  });
  it('offers the island captions for a subtitles query', async () => {
    const captions = await readyBlocks(docs, 'subtítulos animados tipo karaoke para una entrevista');
    expect(captions?.blocks.length).toBeGreaterThan(0);
    expect(captions!.blocks.every(block => block.category === 'subtitulos')).toBe(true);
  });
  it('stays out of unrelated queries', async () => {
    expect(await readyBlocks(docs, 'bajar el ruido del audio de una entrevista')).toBeUndefined();
    expect(await readyBlocks(undefined, 'agente de IA')).toBeUndefined();
  });
});
