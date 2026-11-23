/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { app, shell } from "electron";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { MAIN_CHANNELS } from "./main-channels";
import { MemoriaIndex } from "../../../packages/agent-chat/src/memoria/indice";
import { cleanTitle, createFolder, createNoteIfMissing, listFolders, listNotes, notePath, readNote, renameNote, writeNote } from "../../../packages/agent-chat/src/memoria/vault";
import { ensureVault, recipesIn } from "../../../packages/agent-chat/src/memoria/starter";
import { aprobar, descartar, pendientes } from "../../../packages/agent-chat/src/memoria/bandeja";
import { saludDeMemoria, vistaDeMemoria } from "../../../packages/agent-chat/src/memoria/grafo";
import type { mainBridge } from "./main-manager";
import type { MemoriaCorreccion, MemoriaRequest, MemoriaResponse } from "./syka-memoria-contract";

/**
 * Where the person's memory vault lives. A person's install keeps it in Documents, where they can find it and open
 * it with Obsidian; an instance with its own data root (a test instance, a portable copy) keeps it inside that root,
 * so it never writes into the person's real Documents.
 */
export function memoriaDir(): string {
  if (process.env.SYKA_MEMORIA_DIR) return process.env.SYKA_MEMORIA_DIR;
  if (process.env.SYKA_RUNTIME_ROOT) return join(process.env.SYKA_RUNTIME_ROOT, "Memoria");
  return join(app.getPath("documents"), "Syka Studio", "Memoria");
}

/** The last corrections the person asked, read from the memory's log (one JSON line each); torn lines are skipped. */
async function historial(vault: string, limit = 40): Promise<MemoriaCorreccion[]> {
  const text = await readFile(join(vault, ".syka-memoria", "correcciones.jsonl"), "utf8").catch(() => "");
  const rows: MemoriaCorreccion[] = [];
  for (const line of text.split("\n").reverse()) {
    if (rows.length >= limit) break;
    try {
      const row = JSON.parse(line) as { at?: string; proyecto?: string; pedido?: string; cambio?: string; ambito?: string };
      if (typeof row.pedido !== "string" || !row.pedido.trim()) continue;
      rows.push({ fecha: (row.at ?? "").slice(0, 10), proyecto: (row.proyecto ?? "").split(/[\\/]/).pop() ?? "", pedido: row.pedido.trim(), cambio: (row.cambio ?? "").trim(), ...(row.ambito ? { ambito: row.ambito } : {}) });
    } catch { /* not a full line */ }
  }
  return rows;
}

/** Where the agent host's Graphify worker publishes the memory graph (its data root, beside the chats). */
export function memoriaGrafoDir(): string {
  return join(process.env.SYKA_RUNTIME_ROOT || join(app.getPath("userData"), "agent-chat"), "memoria-index", "grafo");
}

/** The Memory section of the app: the person's vault, read and edited here or in any Markdown editor. */
export function registerSykaMemoria(bridge: typeof mainBridge, docsDir: string | null): void {
  let index: MemoriaIndex | undefined;
  const root = () => memoriaDir();
  // The section keeps its own index file: the agent's host indexes the same vault in another process.
  const search = () => index ??= new MemoriaIndex(root(), join(process.env.SYKA_RUNTIME_ROOT || app.getPath("userData"), "memoria-index", "ui"));
  bridge.handle(MAIN_CHANNELS.SYKA_MEMORIA, async (request: MemoriaRequest): Promise<MemoriaResponse> => {
    const vault = root();
    if (request.action === "estado") {
      // Creates what is missing for a person opening the section before any chat; the copy of older memory is
      // left to the agent's host so it happens once.
      await ensureVault(vault, await recipesIn(docsDir ? join(docsDir, "recetas") : undefined));
      return { ruta: vault, notas: await listNotes(vault), carpetas: await listFolders(vault), pendientes: await pendientes(vault), historial: await historial(vault), obsidian: !!app.getApplicationNameForProtocol("obsidian://") };
    }
    if (request.action === "leer") return { nota: await readNote(vault, request.ruta) };
    if (request.action === "guardar") return { hash: (await writeNote(vault, request.ruta, { body: request.cuerpo }, request.hash)).hash };
    if (request.action === "crear") {
      const ruta = `${request.carpeta.replace(/[\/]+$/, "")}/${cleanTitle(request.titulo)}.md`.replace(/^\//, "");
      const title = ruta.split("/").pop()!.replace(/\.md$/, "");
      if (!await createNoteIfMissing(vault, ruta, { type: request.tipo, summary: request.resumen ?? "" , updated: new Date().toISOString().slice(0, 10) }, `# ${title}\n\nParte de [[Mapa]].\n\n## Reglas\n\n`)) throw Error("Ya existe una nota con ese nombre.");
      return { creada: ruta };
    }
    if (request.action === "buscar") return { resultado: await search().buscar(request.q) };
    if (request.action === "lista") return { lista: (await search().lista(request.q)).map(({ rank: _rank, ...row }) => row) };
    if (request.action === "enlaces") return { enlaces: await search().enlaces(request.ruta) };
    if (request.action === "aprobar") return { aprobacion: await aprobar(vault, request.id, request), pendientes: await pendientes(vault) };
    if (request.action === "descartar") { await descartar(vault, request.id); return { pendientes: await pendientes(vault) }; }
    if (request.action === "crear-carpeta") return { creada: await createFolder(vault, request.padre, request.nombre) };
    if (request.action === "renombrar") return { renombrada: await renameNote(vault, request.ruta, request.titulo) };
    // Deleting goes to the system Recycle Bin, never removes for good.
    if (request.action === "papelera") { await shell.trashItem(await notePath(vault, request.ruta)); return {}; }
    if (request.action === "mostrar") { shell.showItemInFolder(await notePath(vault, request.ruta)); return {}; }
    if (request.action === "grafo") return { grafo: vistaDeMemoria(memoriaGrafoDir()) };
    if (request.action === "salud") return { salud: saludDeMemoria(memoriaGrafoDir()) };
    if (request.action === "abrir-carpeta") { await shell.openPath(vault); return {}; }
    if (request.action === "abrir-obsidian") {
      const target = request.ruta ? await notePath(vault, request.ruta) : vault;
      await shell.openExternal(`obsidian://open?path=${encodeURIComponent(target)}`);
      return {};
    }
    throw Error("Acción de memoria desconocida.");
  });
  app.once("will-quit", () => index?.close());
}
