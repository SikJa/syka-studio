/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { app, shell } from "electron";
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, stat } from "node:fs/promises";
import { localToolPath } from "./syka-dependencies";
import { basename, extname, join, relative, isAbsolute } from "node:path";
import { MAIN_CHANNELS } from "./main-channels";
import { scanProjects } from "./projects";
import { todasLasRecetas } from "../../../packages/agent-chat/src/host/plan/receta";
import type { mainBridge } from "./main-manager";
import type { EstilosRequest, EstilosResponse, RecetaResumen, ReferenciaDetalle, ReferenciaResumen } from "./syka-estilos-contract";

const REFERENCIAS = join("03 Assets reutilizables", "Referencias");
const REF_ID = /^ref-[A-Za-z0-9-]+$/;
const MIME: Record<string, string> = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp" };

type Manifest = {
  id?: string; source?: string; focus?: string; createdAt?: string; duration?: number;
  frames?: { path: string; time: number; shot?: number }[];
  shots?: { start: number; end: number; transition?: string }[];
  sheets?: string[]; sourcePath?: string | null;
};

const inside = (root: string, path: string) => { const rel = relative(root, path); return !!rel && !rel.startsWith("..") && !isAbsolute(rel); };

/** Width over height of a JPEG or PNG, from its header; undefined when it cannot tell. */
function aspectOf(bytes: Buffer): number | undefined {
  if (bytes[0] === 0x89 && bytes.toString("ascii", 1, 4) === "PNG") return bytes.readUInt32BE(16) / bytes.readUInt32BE(20);
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return undefined;
  for (let at = 2; at + 9 < bytes.length;) {
    if (bytes[at] !== 0xff) return undefined;
    const marker = bytes[at + 1]!;
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      const height = bytes.readUInt16BE(at + 5), width = bytes.readUInt16BE(at + 7);
      return height ? width / height : undefined;
    }
    at += 2 + bytes.readUInt16BE(at + 2);
  }
  return undefined;
}

async function dataUrl(path: string): Promise<{ src: string; aspect?: number } | undefined> {
  const mime = MIME[extname(path).toLowerCase()];
  if (!mime) return undefined;
  try {
    const bytes = await readFile(path);
    return { src: `data:${mime};base64,${bytes.toString("base64")}`, aspect: aspectOf(bytes) };
  } catch { return undefined; }
}

/** A frame listed in the manifest, found in the reference's own folder even when the project moved. */
const framePath = (folder: string, listed: string) => join(folder, basename(listed.replaceAll("\\", "/")));

async function readManifest(folder: string): Promise<Manifest | null> {
  try { return JSON.parse(await readFile(join(folder, "reference.json"), "utf8")) as Manifest; } catch { return null; }
}

async function resumen(dir: string, proyecto: string, folder: string, manifest: Manifest): Promise<ReferenciaResumen> {
  const first = manifest.frames?.[0];
  const poster = first ? await dataUrl(framePath(folder, first.path)) : undefined;
  const desglose = await stat(join(folder, "rea", "breakdown.json")).then(() => true, () => false);
  // Shot times are in the original video, which may start minutes in: the strip runs from the first shot.
  const shots = manifest.shots ?? [];
  const from = shots.length ? Math.min(...shots.map(shot => shot.start)) : 0;
  const span = Math.max(manifest.duration ?? 0, ...shots.map(shot => shot.end - from)) || 1;
  const cortes = shots.map(shot => Math.min(1, Math.max(0, (shot.start - from) / span)));
  return {
    id: basename(folder), dir, proyecto,
    source: manifest.source ?? "", focus: manifest.focus ?? "", createdAt: manifest.createdAt ?? "",
    duration: manifest.duration ?? 0, frames: manifest.frames?.length ?? 0, shots: shots.length, cortes,
    ...(poster ? { poster: poster.src, ...(poster.aspect ? { aspect: poster.aspect } : {}) } : {}),
    conVideo: !!manifest.sourcePath, desglose,
  };
}

/** The references of every project the app knows, newest first. Reads only; a folder that is gone is skipped. */
async function referencias(proyectos: { dir: string; nombre: string }[]): Promise<ReferenciaResumen[]> {
  const all = await Promise.all(proyectos.map(async ({ dir, nombre }) => {
    const root = join(dir, REFERENCIAS);
    const entries = await readdir(root, { withFileTypes: true }).catch(() => []);
    const rows = await Promise.all(entries.filter(entry => entry.isDirectory() && REF_ID.test(entry.name)).map(async entry => {
      const folder = join(root, entry.name);
      const manifest = await readManifest(folder);
      return manifest ? resumen(dir, nombre, folder, manifest) : null;
    }));
    return rows.filter((row): row is ReferenciaResumen => row !== null);
  }));
  return all.flat().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

function carpetaDe(dir: string, id: string): string {
  if (!REF_ID.test(id)) throw Error("Referencia no válida.");
  const root = join(dir, REFERENCIAS), folder = join(root, id);
  if (!inside(root, folder)) throw Error("Referencia no válida.");
  return folder;
}

async function referencia(dir: string, id: string): Promise<ReferenciaDetalle> {
  const folder = carpetaDe(dir, id);
  const manifest = await readManifest(folder);
  if (!manifest) throw Error("La referencia ya no está en su carpeta.");
  const base = await resumen(dir, basename(dir), folder, manifest);
  const frameList = (await Promise.all((manifest.frames ?? []).map(async frame => {
    const image = await dataUrl(framePath(folder, frame.path));
    return image ? { src: image.src, time: frame.time, ...(frame.shot !== undefined ? { shot: frame.shot } : {}) } : null;
  }))).filter((frame): frame is ReferenciaDetalle["frameList"][number] => frame !== null);
  const sheets = (await Promise.all((manifest.sheets ?? []).map(sheet => dataUrl(framePath(folder, sheet))))).flatMap(image => image ? [image.src] : []);
  return { ...base, frameList, shotList: manifest.shots ?? [], sheets, carpeta: folder };
}

async function recetas(docsDir: string | null): Promise<RecetaResumen[]> {
  const personalDir = join(process.env.SYKA_RUNTIME_ROOT || app.getPath("userData"), "codex-runtime", "profile", "skills");
  return (await todasLasRecetas(docsDir ?? undefined, personalDir)).map(({ receta, fabrica }) => ({
    slug: receta.slug, nombre: receta.nombre, tipo: receta.tipo, descripcion: receta.descripcion, cuandoUsar: receta.cuandoUsar,
    fabrica, revision: receta.revision,
    formato: { ancho: receta.formato.ancho, alto: receta.formato.alto, fps: receta.formato.fps, duracion: receta.formato.duracion },
    estructura: receta.estructura.map(({ nombre, proposito, duracion }) => ({ nombre, proposito, duracion })),
    estilo: receta.estilo.map(rule => rule.texto), sonido: receta.sonido.map(rule => rule.texto), ritmo: receta.ritmo.map(rule => rule.texto),
    controles: receta.controles.map(control => control.regla),
  }));
}

const VIDEO = /\.(mp4|mov|m4v|webm|mkv)$/i;
const IMAGE = /\.(jpe?g|png|webp)$/i;

/** The files of a folder, newest first; nothing when it is missing. */
async function newest(folder: string, pattern: RegExp): Promise<string[]> {
  const entries = await readdir(folder, { withFileTypes: true }).catch(() => []);
  const files = await Promise.all(entries.filter(entry => entry.isFile() && pattern.test(entry.name)).map(async entry => {
    const path = join(folder, entry.name);
    return { path, time: (await stat(path).catch(() => null))?.mtimeMs ?? 0 };
  }));
  return files.sort((a, b) => b.time - a.time).map(file => file.path);
}

/** A 480px frame from a third into `video`, cached by path and modification time outside the project. */
async function frameOf(video: string): Promise<string | undefined> {
  // Syka's own ffmpeg first, then the system's: a managed copy can be broken (a missing DLL) and still be found.
  const binaries = [...new Set([localToolPath("ffmpeg"), "ffmpeg"].filter((path): path is string => !!path))];
  const info = await stat(video).catch(() => null);
  if (!info) return undefined;
  const cache = join(process.env.SYKA_RUNTIME_ROOT || app.getPath("userData"), "portadas");
  const out = join(cache, `${createHash("sha1").update(`${video}|${info.mtimeMs}`).digest("hex").slice(0, 20)}.jpg`);
  if (!await stat(out).then(() => true, () => false)) {
    await mkdir(cache, { recursive: true });
    // A fixed 3 s in, or the first frame of a shorter clip: no probe needed, and past most fades from black.
    const exists = () => stat(out).then(() => true, () => false);
    const run = (ffmpeg: string, seek: string[]) => new Promise<boolean>(resolve => execFile(ffmpeg, ["-v", "error", "-y", ...seek, "-i", video, "-frames:v", "1", "-vf", "scale=480:-2", "-q:v", "4", out],
      { windowsHide: true, timeout: 30000 }, error => resolve(!error)));
    for (const ffmpeg of binaries) {
      if (await run(ffmpeg, ["-ss", "3"]) && await exists()) break;
      if (await run(ffmpeg, []) && await exists()) break;
    }
  }
  return (await dataUrl(out))?.src;
}

/** The cover of a project without one on record: its newest final, else an image or a clip from its raw material. */
async function portada(dir: string): Promise<string | undefined> {
  const finals = await newest(join(dir, "02 Finales"), VIDEO);
  for (const video of finals.slice(0, 2)) { const frame = await frameOf(video); if (frame) return frame; }
  const raw = join(dir, "01 Crudos");
  const image = (await newest(raw, IMAGE))[0];
  if (image && (await stat(image)).size < 4_000_000) { const found = await dataUrl(image); if (found) return found.src; }
  const clip = (await newest(raw, VIDEO))[0];
  return clip ? frameOf(clip) : undefined;
}

/** The Styles section: video references from every project, recipes and the editor's style kits (those live in the web app). */
export function registerSykaEstilos(bridge: typeof mainBridge, docsDir: string | null): void {
  bridge.handle(MAIN_CHANNELS.SYKA_ESTILOS, async (request: EstilosRequest): Promise<EstilosResponse> => {
    if (request.action === "referencias") {
      const known = new Map(request.proyectos.map(project => [project.dir, project.nombre]));
      const scanned = request.raiz ? await scanProjects(request.raiz).catch(() => []) : [];
      for (const project of scanned) if (!known.has(project.dir)) known.set(project.dir, project.displayName || project.name);
      return { referencias: await referencias([...known].map(([dir, nombre]) => ({ dir, nombre }))) };
    }
    if (request.action === "referencia") return { referencia: await referencia(request.dir, request.id) };
    if (request.action === "recetas") return { recetas: await recetas(docsDir) };
    if (request.action === "portadas") {
      const found = await Promise.all(request.dirs.slice(0, 24).map(async dir => [dir, await portada(dir).catch(() => undefined)] as const));
      return { portadas: Object.fromEntries(found.filter((entry): entry is readonly [string, string] => !!entry[1])) };
    }
    if (request.action === "mostrar") { shell.showItemInFolder(join(carpetaDe(request.dir, request.id), "reference.json")); return {}; }
    throw Error("Acción desconocida.");
  });
}
