/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { MCP_HOST, MCP_PATH, MCP_PORT, tools } from "@diffusionstudio/dapi";
import { mainHandlers } from "./handlers";
import { DapiHttpServer } from "./http";
import { instructions } from "./docs";
import { RendererCalls } from "./renderer-calls";
import { serveCatalog } from "./tools-session";
import { exportLoudness, exportSound } from "./export-loudness";
import { verifyExport } from "./export-verify";
import { compressToSize } from "./export-compress";
import { readdir, stat } from "node:fs/promises";
import { join } from "node:path";
import { projectTarget, canonicalPreviewJob } from './project-target';
import { ProjectPreviewQueue } from './preview-queue';
import { InternalPreviewWorker } from './preview-worker';
import { availableParallelism, totalmem } from 'node:os';
import { previewCapacity } from './preview-capacity';
import { planZone, planStillMax, withPlanIssue, writeGateReceipt } from '@diffusionstudio/agent-chat/host/gate-receipt';
import type { PreviewWorkerOptions } from './preview-worker';
import type { BrowserWindow } from 'electron';

import type { LogEntry } from "@diffusionstudio/dapi";
import type { MainContext, MainToolName } from "./handler";

/**
 * The name the server introduces itself with, and so the namespace an agent
 * shows the tools under: `mcp__diffusion__<tool>`. The same word as our URL
 * scheme and the CLI's primary name (`dapi` still works there too, as an
 * alias).
 */
const SERVER_NAME = "syka";

/** Opt-in isolation for a second worktree; the normal endpoint stays stable. */
function isolatedMcpPort(): number {
  const raw = process.env.SYKA_MCP_PORT;
  if (!raw) return MCP_PORT;
  const port = Number(raw);
  if (!Number.isInteger(port) || port < 1024 || port > 65535) throw Error('SYKA_MCP_PORT inválido.');
  return port;
}

export type DapiServerDeps = {
  version: string;
  /** The app's console buffer, for `logs` and `report`. */
  logs(): LogEntry[];
  /** Called once, on the first connection: an agent is driving, so the UI may step back. */
  onFirstConnection(): void;
  /** The staged docs: INSTRUCTIONS.md, their path, and the skill headers, all for every session. Null when not staged. */
  docsDir: string | null;
  editorWindow?(): BrowserWindow | null;
  /** FFmpeg, to measure and correct the loudness of an exported file. */
  ffmpeg?(): string | undefined;
  preview?: PreviewWorkerOptions;
};

/**
 * The app's MCP server: Streamable HTTP on a fixed loopback port, the URL
 * agents register and the `diffusion` CLI calls. Each client gets its own MCP
 * session over one catalog. Main-process tools run here; renderer tools are
 * forwarded over IPC and their results presented (files written, small
 * images inlined) before they go back out.
 */
/**
 * A piece built from a SPEC is not delivered until its review note exists: the agent kept skipping it, and the
 * next turn reads it before changing anything (syka-oficio, review).
 */
/** Whether the project's music was composed here (syka_music_create leaves its composition beside the WAV). */
async function composedMusic(dir: string): Promise<boolean> {
  const folder = join(dir, "03 Assets reutilizables", "Audio", "Musica creada");
  const names = await readdir(folder).catch(() => [] as string[]);
  return names.some(name => name.endsWith(".json"));
}

async function missingReview(dir: string): Promise<string | null> {
  const has = (name: string) => stat(join(dir, "00 Plan", name)).then(info => info.isFile(), () => false);
  if (!await has("SPEC.md") || await has("REVISION.md")) return null;
  return "Write 00 Plan/REVISION.md before you reply (syka-oficio, review): the creative calls you made, what you measured and what you only looked at, what nobody checked (the sound was measured, not heard), the weakest shot and what you would change, and the warnings you kept on purpose.";
}

export class DapiServer {
  /** The exported file measured and, unless asked to keep the mix, brought into the web range. */
  private async withLoudness(result: unknown, args: unknown, projectDir?: string): Promise<unknown> {
    const path = (result as { path?: unknown } | null)?.path;
    if (typeof path !== "string") return result;
    const mode = (args as { loudness?: unknown } | null)?.loudness === "keep" ? "keep" : "web";
    const loudness = await exportLoudness(this.deps.ffmpeg?.(), path, mode);
    const size = loudness.status === "normalized" ? await stat(path).then(info => info.size, () => undefined) : undefined;
    const composed = projectDir ? await composedMusic(projectDir) : false;
    const sound = loudness.status === "kept" || loudness.status === "normalized" ? await exportSound(this.deps.ffmpeg?.(), path, process.env, composed) : null;
    const revision = projectDir ? await missingReview(projectDir) : null;
    // Read back last, after the level correction may have rewritten the file.
    const asked = result as { width?: unknown; height?: unknown; duration?: unknown };
    const check = await verifyExport(this.deps.ffmpeg?.(), path, { width: Number(asked.width) || 0, height: Number(asked.height) || 0, duration: Number(asked.duration) || 0 });
    const maxMB = Number((args as { maxMB?: unknown } | null)?.maxMB);
    const compressed = maxMB > 0 && check?.ok ? await compressToSize(this.deps.ffmpeg?.(), path, maxMB, check) : null;
    return { ...(result as object), ...(size ? { size } : {}), loudness, ...(sound ? { sound } : {}), ...(check ? { check } : {}), ...(compressed ? { compressed } : {}), ...(revision ? { revision } : {}) };
  }
  private readonly deps: DapiServerDeps;
  private readonly renderer: RendererCalls;
  private readonly previewWorkers: InternalPreviewWorker[];
  private readonly previewQueue: ProjectPreviewQueue | null;
  private readonly http: DapiHttpServer;
  private instructionsText: string | null = null;
  private httpReady: Promise<boolean> = Promise.resolve(false);
  private connectionError: string | null = null;

  constructor(deps: DapiServerDeps) {
    this.deps = deps;
    this.renderer = new RendererCalls(deps.editorWindow);
    const capacity = deps.preview ? previewCapacity(totalmem(), availableParallelism(), process.env.SYKA_PREVIEW_CONCURRENCY) : 0;
    this.previewWorkers = Array.from({ length: capacity }, () => new InternalPreviewWorker(this.renderer, deps.preview!));
    this.previewQueue = capacity ? new ProjectPreviewQueue(
      (job, signal, slot) => this.previewWorkers[slot]!.run(job, signal),
      slot => this.previewWorkers[slot]!.reset(), { concurrency: capacity }) : null;
    for (const tool of tools) {
      if (tool.environment === "main" && !(tool.name in mainHandlers)) {
        throw new Error(`Main-process tool "${tool.name}" has no handler`);
      }
    }
    this.http = new DapiHttpServer({
      host: MCP_HOST,
      port: isolatedMcpPort(),
      path: MCP_PATH,
      createSession: url => this.createSession(url),
      onFirstConnection: () => deps.onFirstConnection(),
    });
  }

  /** The URL agents register. */
  get url(): string {
    return this.http.url;
  }

  start(): void {
    this.renderer.start();
    this.connectionError = null;
    // A taken port is the one way this fails. The app is still usable
    // without agents, so it is logged, not fatal; `mcpUrl()` says so.
    this.httpReady = this.http.start().then(
      () => true,
      (error: Error) => {
        this.connectionError = (error as NodeJS.ErrnoException).code === 'EADDRINUSE'
          ? `El puerto ${new URL(this.url).port} ya está ocupado. Las herramientas de esta ventana no se conectaron. Cerrá la instancia duplicada o asignale otro puerto a la prueba y reiniciala; no se usará otra ventana automáticamente.`
          : `No se pudieron iniciar las herramientas de esta ventana en ${this.url}: ${error.message}`;
        console.error(`[dapi] cannot serve MCP at ${this.url}: ${error.message}`);
        return false;
      },
    );
  }

  /** The HTTP URL once it is being served; null when the port could not be bound. */
  async mcpUrl(): Promise<string | null> {
    return (await this.httpReady) ? this.url : null;
  }

  /** This instance's endpoint, never the endpoint of a process that owns its port. */
  async status(): Promise<{ url: string; available: boolean; error: string | null }> {
    return { url: this.url, available: await this.httpReady, error: this.connectionError };
  }

  stop(): void {
    this.previewQueue?.stop();
    for (const worker of this.previewWorkers) worker.reset();
    this.renderer.stop?.();
    this.http.stop();
    this.httpReady = Promise.resolve(false);
  }

  /** One MCP server over the whole catalog. The docs and skills are plain files; the instructions say where. */
  previewStatus() {
    const workers = this.previewWorkers.map((worker, slot) => ({ slot, ...worker.status() }));
    return { queue: this.previewQueue?.status() ?? null, worker: workers[0] ?? null, workers };
  }
  isBusy(): boolean {
    const queue = this.previewQueue?.status();
    return this.renderer.isBusy() || !!queue?.active || !!queue?.waiting;
  }

  private createSession(url: URL): McpServer {
    const project = projectTarget(url);
    this.instructionsText ??= instructions(this.deps.docsDir);
    const progressive = url.searchParams.get('sykaContext') === 'progressive-v1';
    // The in-app chat carries the product rules itself and asks for the short introduction.
    const compact = url.searchParams.get('sykaInstructions') === 'compact';
    const sessionInstructions = progressive ? instructions(this.deps.docsDir, 'progressive')
      : compact ? instructions(this.deps.docsDir, 'compact') : this.instructionsText;
    // `name` is the machine identity, and matches the key we write into agent
    // configs; `title` is what a client shows a person.
    const session = new McpServer({ name: SERVER_NAME, title: "Syka Studio", version: this.deps.version }, { instructions: sessionInstructions });
    serveCatalog(session, async (tool, args, signal) => {
      if (tool.environment === "main") return this.runInMain(tool.name as MainToolName, args, signal);
      if (!project && tool.name === "export") return this.withLoudness(await this.renderer.call(tool.name, args, signal), args);
      if (!project) return this.renderer.call(tool.name, args, signal);
      // The file is rendered by the editor the person sees (its progress shows there); the editor refuses when it
      // is showing another project. A minimized editor paints about once a second, so a 6 s motion took 3 minutes
      // there (21/11/2026): then the hidden preview renders it, in seconds.
      if (tool.name === "export") {
        const rendered = this.previewQueue && this.editorHidden()
          ? await this.runInPreview({ project, tool: tool.name, args }, signal)
          : await this.renderer.call(tool.name, args, signal, project);
        return this.withLoudness(rendered, args, project.dir);
      }
      // The gate checks every text against the recipe's safe zone; the agent never has to pass it.
      if (tool.name === "gate") {
        const given = args as { safeZone?: unknown; stillMax?: unknown };
        const safeZone = given.safeZone ? undefined : await planZone(project.dir);
        const stillMax = given.stillMax === undefined ? await planStillMax(project.dir) : undefined;
        if (safeZone || stillMax !== undefined) args = { ...(args as object), ...(safeZone ? { safeZone } : {}), ...(stillMax !== undefined ? { stillMax } : {}) };
      }
      const rendered = await this.runInPreview({ project, tool: tool.name, args }, signal);
      // A new piece is judged against its plan, so a piece without one does not pass.
      const result = tool.name === "gate" ? await withPlanIssue(project.dir, rendered) : rendered;
      // The receipt is what lets a delivery be called ready: it names the exact source the gate judged.
      if (tool.name === "gate") await writeGateReceipt(project.dir, String((args as { id?: unknown }).id ?? ""), result)
        .catch(error => console.warn(`[syka] gate receipt not written: ${(error as Error).message}`));
      return result;
    },
      // Code-mode text(JSON.stringify(result)) must never ingest PNG base64.
      // Every presented image already has an actual local file receipt.
      { inlineImages: !progressive, lean: compact && !progressive },
    );
    return session;
  }

  /** Whether the editor window is minimized or hidden, where it cannot paint frames at speed. */
  private editorHidden(): boolean {
    const editor = this.deps.editorWindow?.();
    return !!editor && !editor.isDestroyed() && (editor.isMinimized() || !editor.isVisible());
  }

  private async runInPreview(job: import('./preview-queue').PreviewJob, signal: AbortSignal): Promise<unknown> {
    if (!this.previewQueue) return Promise.reject(new Error('Esta instancia no tiene preview interna; no se usará el proyecto visible como reemplazo.'));
    return this.previewQueue.call(await canonicalPreviewJob(job), signal);
  }

  private runInMain(name: MainToolName, args: unknown, signal: AbortSignal): Promise<unknown> {
    const ctx: MainContext = { signal, logs: this.deps.logs, version: this.deps.version };
    // Each handler takes its own parsed args; the map's union type cannot
    // express that pairing, so the call site widens.
    return (mainHandlers[name] as (args: unknown, ctx: MainContext) => Promise<unknown>)(args, ctx);
  }
}
