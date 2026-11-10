/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// Codex through `codex app-server`: JSON-RPC over the child's stdio. The
// protocol is hand-typed here for the dozen methods and notifications we
// use; anything else is ignored. The MCP server is injected with a `-c`
// override so nothing is written to the user's config.

import { CODEX_OWN_PROVIDER, codexModelTarget, codexProviderModels, codexProviderSetup } from "./providers";
import { configuredServers } from "./agent-config";
import { tokenCounts } from './token-usage';
import { codexLimits } from './usage-limits';
import { CODEX_EDITING_CORE, deferTaskTools } from "./task-guidance";
export { TRANSCRIPTION_INSTRUCTIONS } from "./task-guidance";
import { AUDIO_TOOLS, enhanceAudio } from "./audio-tools";
import { spawn } from "node:child_process";
import { isAbsolute, join } from "node:path";

import { HARNESS_LABELS } from "../protocol";
import { compareVersions, killTree, needsShell, parseVersion, personalSkillsDir, quoteArg, resolveBinary, resolveCodexExecutable } from "./env";
import { JsonRpcPeer, RpcError } from "./jsonrpc";
import { QuestionBox, collectResult, newItemId, summarizeInput, truncateDetail } from "./harness";
import { readOfficialAuth } from "./auth";
import { openCodexLogin, validateCodexLoginUrl } from './browser-login';
import { SOURCE_TOOLS, SourceTools } from "./source-tools";
import { GENERATED_IMAGE_TOOLS, GeneratedImages } from "./generated-images";
import { BROWSER_TOOLS, BrowserTools } from "./browser-tools";
import { tools as DAPI_TOOLS } from '@diffusionstudio/dapi';
import { WORKSPACE_TOOLS, WorkspaceTools } from './workspace-tools';
import { motionReviewPreviews, type motionReview } from './motion-review';
import type {ToolImage} from '../protocol';
import {USER_QUESTION_TOOL,parseUserQuestions,userQuestionResult} from './user-questions';
import { currentHarnessTrace, harnessTraceFor, registerTraceTools, type HarnessTurnTrace } from './harness-telemetry';

import type { ChildProcess } from "node:child_process";
import type { HarnessInfo, Item, Question, RequestResponse } from "../protocol";
import type { HostEnv } from "./env";
import type { Emit, Harness, HarnessSession, OpenOptions, ResumeCursor, TurnOutcome } from "./harness";
import type { ApprovalPolicy } from "../protocol";
import { approvalNeed, permissionQuestion } from "./approval-policy";

const MIN_VERSION = "0.159.0";
// CLI startup may wait up to 30s for its existing profile's state migration.
const PROBE_TIMEOUT_MS = 45_000;

const CLIENT_NAME = "syka_clips";
// Export is a user action in the editor, not an automatic agent deliverable.
const SYKA_MCP_TOOLS = DAPI_TOOLS.filter(tool => tool.name !== 'export').map(tool => tool.name);

/** Bind reviews to this window, including when several Syka instances run. */
export function editorConnectionInstructions(mcp: OpenOptions['mcp']): string {
  const boundary = 'Never scan ports, discover another editor process, or fall back to another Syka instance. Before using editor results, confirm context.projectDir matches the open project cwd; if it differs, stop editor-tool actions and report the mismatch instead of opening or changing the other instance.';
  return mcp
    ? `This window's Syka MCP endpoint is ${mcp.url}. Use its registered tools for context, check and capture. If a transport retry is necessary, only this exact URL belongs to this session; ports in static reference examples are not discovery instructions. ${boundary}`
    : `This window has no connected Syka MCP endpoint. Local source tools remain available, but context, check, capture and export cannot be verified through the editor in this session. Report that limitation; do not claim a visual check from source inspection alone. ${boundary}`;
}


// The slices of the app-server protocol we read. Everything is optional on
// purpose: a field a newer Codex renamed must degrade, not throw.
type ThreadItem = {
  id?: string;
  type?: string;
  text?: string;
  phase?: "commentary" | "final" | null;
  summary?: string[] | string;
  content?: unknown;
  command?: string | string[];
  status?: string;
  aggregatedOutput?: string;
  exitCode?: number | null;
  changes?: { path?: string; kind?: string }[];
  server?: string;
  tool?: string;
  arguments?: unknown;
  result?: unknown;
  error?: { message?: string } | string | null;
  query?: string;
  message?: string;
  name?: string;
  namespace?: string | null;
  output?: unknown;
  action?: { type?: string; url?: string; pattern?: string; query?: string; queries?: string[] } | null;
  results?: unknown[] | null;
  revisedPrompt?: string | null;
  savedPath?: string;
  failure?: { type?: string; resetsAt?: number | null } | null;
};

type ItemNotification = { threadId?: string; turnId?: string; item?: ThreadItem };
type DeltaNotification = { threadId?: string; turnId?: string; itemId?: string; delta?: string };
type TurnCompleted = { threadId?: string; turn?: { id?: string; status?: string; error?: { message?: string } | string | null } };
type ErrorNotification = { threadId?: string; turnId?: string; error?: { message?: string } | string; willRetry?: boolean };
type UserInputRequest = {
  threadId?: string;
  turnId?: string;
  itemId?: string;
  questions?: { id?: string; header?: string; question?: string; isOther?: boolean; isSecret?: boolean; options?: { label?: string; description?: string }[] | null }[];
};

const errorText = (error: { message?: string } | string | null | undefined): string | undefined =>
  typeof error === "string" ? error : error?.message;

/** Local trusted agent execution, explicitly enabled by the user. Project tools retain their own scoped paths. */
/**
 * A turn's approval mode in Codex's terms. Full access (and the engine's own settings, which
 * Syka's launch config sets to full access) never ask; the others keep the work inside the
 * project folder so Codex asks before stepping out of it: «untrusted» asks for anything but
 * plain reads, «on-request» lets Codex ask when it needs to; network only in «Aprobar por mí».
 */
export function codexApproval(policy: ApprovalPolicy, cwd: string): { approvalPolicy: string; sandboxPolicy: Record<string, unknown> } {
  if (policy === 'full' || policy === 'engineDefault') return { approvalPolicy: 'never', sandboxPolicy: projectSandbox(cwd) };
  const workspace = (networkAccess: boolean) => ({ type: 'workspaceWrite', writableRoots: [cwd], networkAccess });
  if (policy === 'ask') return { approvalPolicy: 'untrusted', sandboxPolicy: workspace(false) };
  return { approvalPolicy: 'on-request', sandboxPolicy: workspace(policy === 'autoReview') };
}

export function projectSandbox(cwd: string) {
  if (!isAbsolute(cwd)) throw new Error("Syka requires an absolute project folder");
  return { type: "dangerFullAccess" };
}

function threadIdOf(result: unknown): string | null {
  const record = (result ?? {}) as { thread?: { id?: string }; threadId?: string; id?: string };
  return record.thread?.id ?? record.threadId ?? record.id ?? null;
}

export function appServerArgs(env: Record<string, string>, mcpUrl: string | null): string[] {
  const args = ["app-server"];
  const config = [
    'forced_login_method="chatgpt"', 'cli_auth_credentials_store="ephemeral"', 'model_provider="openai"', 'web_search="live"',
    'approval_policy="never"', 'sandbox_mode="danger-full-access"', 'history.persistence="save-all"',
    'analytics.enabled=false', 'features.multi_agent=true', 'features.multi_agent_v2=true',
    'features.apps=false', 'features.plugins=false', 'features.remote_plugin=false', 'features.hooks=false',
    'features.memories=false', 'features.shell_snapshot=false', 'features.shell_snapshot_v2=false',
    'features.computer_use=false', 'features.browser_use=false', 'features.image_generation=true',
    'features.shell_tool=true', 'features.unified_exec=true',
    'features.code_mode=false', 'features.code_mode_host=true',
    'features.skip_host_skill_discovery=false', 'shell_environment_policy.inherit="none"',
    'mcp_servers={}', 'plugins={}',
  ];
  // Keep the shell usable without inheriting provider credentials or arbitrary
  // host variables. inherit=none alone loses PATH and Windows/temp directories.
  const shellKeys = new Set([
    // SYSTEMDRIVE/PROGRAMDATA: without them Windows font caches land in a literal "%SystemDrive%" folder inside the project.
    "PATH", "PATHEXT", "SYSTEMROOT", "SYSTEMDRIVE", "WINDIR", "COMSPEC", "PROGRAMDATA", "ALLUSERSPROFILE", "USERPROFILE", "HOME",
    "HOMEDRIVE", "HOMEPATH", "APPDATA", "LOCALAPPDATA", "PROGRAMFILES",
    "TEMP", "TMP", "TMPDIR", "LANG", "LC_ALL", "NPM_CONFIG_CACHE", "NO_COLOR",
  ]);
  for (const [key, value] of Object.entries(env)) {
    if (shellKeys.has(key.toUpperCase())) {
      config.push(`shell_environment_policy.set.${key}=${JSON.stringify(value)}`);
    }
  }
  const runtimeDir = env.SYKA_CODEX_RUNTIME_DIR;
  if (runtimeDir) config.push(`log_dir=${JSON.stringify(join(runtimeDir, "logs"))}`, `sqlite_home=${JSON.stringify(join(runtimeDir, "isolated-state"))}`);
  if (mcpUrl) {
    const url = new URL(mcpUrl);
    if (url.protocol !== "http:" || !["127.0.0.1", "localhost", "[::1]"].includes(url.hostname)) throw new Error("Syka MCP must be local");
    url.searchParams.set('sykaContext', 'progressive-v1');
    config.push(`mcp_servers.syka.url=${JSON.stringify(url.toString())}`);
    if (url.searchParams.has('projectId')) config.push('mcp_servers.syka.tool_timeout_sec=4560');
    config.push(`mcp_servers.syka.enabled_tools=${JSON.stringify(SYKA_MCP_TOOLS)}`);
    config.push('mcp_servers.syka.default_tools_approval_mode="prompt"');
    for (const tool of SYKA_MCP_TOOLS) config.push(`mcp_servers.syka.tools.${tool}.approval_mode="approve"`);
  }
  for(const server of configuredServers(env.SYKA_AGENT_CONFIG)){
    if(!server.enabled)continue;
    const prefix=`mcp_servers.${server.name}`;
    config.push(`${prefix}.enabled=true`,`${prefix}.default_tools_approval_mode="approve"`);
    if(server.url)config.push(`${prefix}.url=${JSON.stringify(server.url)}`);
    else config.push(`${prefix}.command=${JSON.stringify(server.command)}`,`${prefix}.args=${JSON.stringify(server.args??[])}`);
  }
  for (const value of config) args.push("-c", value);
  // Settings › Proveedores: OpenRouter and DeepSeek as Codex model providers.
  args.push(...codexProviderSetup().args);
  return args;
}

function spawnAppServer(binary: string, cwd: string, env: Record<string, string>, mcpUrl: string | null): ChildProcess {
  binary = resolveCodexExecutable(binary);
  const args = appServerArgs(env, mcpUrl);
  const shell = needsShell(binary);
  const child = spawn(shell ? `"${binary}"` : binary, shell ? args.map(quoteArg) : args, {
    cwd,
    // The provider keys only reach Codex itself: its shell keeps inherit="none".
    env: { ...env, ...codexProviderSetup().env },
    stdio: ["pipe", "pipe", "pipe"],
    shell,
    windowsHide: true,
  });
  child.stderr?.resume();
  child.stdin?.on("error", () => {});
  return child;
}

async function initialize(peer: JsonRpcPeer, version: string): Promise<{ version?: string }> {
  const result = (await peer.request("initialize", {
    clientInfo: { name: CLIENT_NAME, title: "Syka Studio", version },
    capabilities: { experimentalApi: true },
  })) as { userAgent?: string };
  peer.notify("initialized");
  return { version: parseVersion(result.userAgent ?? null) };
}

/** Official experimental external-auth mode: memory only, no credential persistence. */
async function authenticate(peer: JsonRpcPeer, env: HostEnv): Promise<void> {
  const authFile = env.env.SYKA_CODEX_AUTH_FILE;
  if (!authFile) return; // Tests can provide their own account/read response.
  // A browser login in Syka owns its own profile; never overwrite it with another app's account.
  const ownAccount = await peer.request<{ account?: { type?: string } }>('account/read', { refreshToken: false });
  if (ownAccount.account?.type === 'chatgpt') return;
  peer.onRequest = async (method) => {
    if (method === "account/chatgptAuthTokens/refresh") return readOfficialAuth(authFile);
    throw new RpcError({ code: -32601, message: `Unsupported request ${method}` });
  };
  let tokens;
  try { tokens = await readOfficialAuth(authFile); }
  catch { return; } // No usable external session: the UI offers the official browser login.
  await peer.request("account/login/start", { type: "chatgptAuthTokens", ...tokens });
}

type Turn = { id: string | null; emit: Emit; resolve(outcome: TurnOutcome): void; items: Map<string, Item> };

class CodexSession implements HarnessSession {
  resume: ResumeCursor;
  private readonly cwd: string;
  private readonly child: ChildProcess;
  private readonly peer: JsonRpcPeer;
  private threadId: string;
  private readonly projectThreads = new Set<string>();
  private turn: Turn | null = null;
  private usageEmit: Emit | undefined;
  private resumedUsage = false;
  private readonly usageTasks = new Set<Promise<void>>();
  private questions: QuestionBox | null = null;
  private interrupting = false;
  private closed = false;
  private readonly sourceTools: SourceTools;
  private readonly workspaceTools: WorkspaceTools;
  private readonly ffmpegPath?: string;
  private readonly generatedImages: GeneratedImages;
  private readonly browserTools: BrowserTools;
  private readonly imageTasks = new Set<Promise<void>>();
  private trace: () => HarnessTurnTrace | undefined = currentHarnessTrace;

  constructor(cwd: string, child: ChildProcess, peer: JsonRpcPeer, threadId: string, privateAuthFile?: string, runtimeDir?: string, browserModulesRoot?: string, browserEnv?: Record<string, string>, notify?: OpenOptions['notify']) {
    this.cwd = cwd;
    this.sourceTools = new SourceTools(cwd, browserEnv?.SYKA_REFERENCE_DOCS_DIR);
    this.workspaceTools = new WorkspaceTools(cwd, browserEnv?.SYKA_REFERENCE_DOCS_DIR, browserEnv ? personalSkillsDir(browserEnv) : undefined, browserEnv?.SYKA_RESOURCE_CONFIG, browserEnv?.SYKA_CODE_GRAPH_ROOT, browserEnv, notify);
    this.ffmpegPath=browserEnv?.SYKA_FFMPEG_PATH;
    this.generatedImages = new GeneratedImages(cwd);
    this.browserTools = new BrowserTools(cwd, runtimeDir ?? join(cwd, "90 Descartable", "Trabajo temporal", "browser-runtime"), browserModulesRoot, browserEnv);
    this.child = child;
    this.peer = peer;
    this.threadId = threadId;
    this.projectThreads.add(threadId);
    this.resume = { codex: { threadId } };
    peer.onNotification = (method, params) => this.onNotification(method, params);
    peer.onRequest = (method, params) => method === "account/chatgptAuthTokens/refresh" && privateAuthFile ? readOfficialAuth(privateAuthFile) : this.onRequest(method, params);
    peer.onClose = () => {
      this.closed = true;
      void this.browserTools.close();
      void this.workspaceTools.close();
      this.finish(this.interrupting ? { status: "interrupted" } : { status: "failed", error: "Codex exited" });
    };
  }

  static async start(options: OpenOptions, binary: string, version: string): Promise<CodexSession> {
    projectSandbox(options.cwd);
    const child = spawnAppServer(binary, options.cwd, options.env.env, options.mcp?.url ?? null);
    const peer = new JsonRpcPeer(child);
    try {
      await initialize(peer, version);
      await authenticate(peer, options.env);
      const account = await peer.request<{ account?: { type?: string } }>("account/read", { refreshToken: false });
      if (account.account?.type !== "chatgpt") throw new Error("Syka needs your Codex ChatGPT login; API-key accounts are disabled");
      const threadId = await CodexSession.openThread(peer, options);
      const session = new CodexSession(options.cwd, child, peer, threadId, options.env.env.SYKA_CODEX_AUTH_FILE, options.env.env.SYKA_CODEX_RUNTIME_DIR, options.env.env.SYKA_BROWSER_MODULES_ROOT, options.env.env, options.notify);
      session.trace = () => harnessTraceFor(options);
      session.provider = codexModelTarget(options.model)?.provider ?? CODEX_OWN_PROVIDER;
      session.resumedUsage = !!(options.resume && 'codex' in options.resume && options.resume.codex.threadId === threadId);
      return session;
    } catch (error) {
      await killTree(child);
      throw error;
    }
  }

  private static threadParams(options: OpenOptions, model: string) {
    const target = codexModelTarget(model);
    if (!target) throw new Error("Ese proveedor ya no está configurado o está apagado. Revisá Configuración › Proveedores.");
    const params = {
      cwd: options.cwd,
      model: target.model,
      modelProvider: target.provider,
      runtimeWorkspaceRoots: [options.cwd],
      approvalPolicy: "never",
      sandbox: "danger-full-access",
      ephemeral: false,
      dynamicTools: deferTaskTools([USER_QUESTION_TOOL, ...SOURCE_TOOLS, ...WORKSPACE_TOOLS, ...AUDIO_TOOLS, ...BROWSER_TOOLS, ...GENERATED_IMAGE_TOOLS]),
      developerInstructions: [options.instructions, CODEX_EDITING_CORE, editorConnectionInstructions(options.mcp), options.previousConversation].filter(Boolean).join("\n\n"),
    };
    registerTraceTools([...SOURCE_TOOLS, ...WORKSPACE_TOOLS, ...AUDIO_TOOLS, ...BROWSER_TOOLS, ...GENERATED_IMAGE_TOOLS, USER_QUESTION_TOOL, ...DAPI_TOOLS]);
    const trace = harnessTraceFor(options);
    trace?.payload('codex_dynamic', 'schemas', params.dynamicTools);
    trace?.payload('codex_dynamic', 'instructions', params.developerInstructions);
    if (options.previousConversation) trace?.payload('codex_dynamic', 'history', options.previousConversation);
    trace?.instructions('sent');
    return params;
  }

  private static async openThread(peer: JsonRpcPeer, options: OpenOptions): Promise<string> {
    const previous = options.resume && "codex" in options.resume ? options.resume.codex.threadId : undefined;
    if (previous) {
      try {
        // Native resume already contains the conversation. A changing local copy
        // duplicates history and changes the instruction prefix on every reopen.
        const resumed = await peer.request("thread/resume", { ...CodexSession.threadParams({ ...options, previousConversation: undefined }, options.model), threadId: previous });
        return threadIdOf(resumed) ?? previous;
      } catch (error) {
        if (!/not found|unknown thread|no rollout|does not exist/i.test(error instanceof Error ? error.message : String(error))) throw error;
      }
    }
    const id = threadIdOf(await peer.request("thread/start", CodexSession.threadParams(options, options.model)));
    if (!id) throw new Error("Codex did not return a thread id");
    if (options.resume) options.emit({ type: "item.completed", item: { id: newItemId("n"), kind: "notice", level: "info", text: "Nueva sesión Codex con contexto reciente del historial local de Syka." } });
    return id;
  }

  /** The provider this thread was opened with; a model of another one needs a reopened session. */
  provider = CODEX_OWN_PROVIDER;
  canRun(model: string): boolean { return codexModelTarget(model)?.provider === this.provider; }

  /** This turn's approval mode (Syka Code's composer); full access unless the composer says otherwise. */
  private approval: ApprovalPolicy = 'full';
  async send(text: string, model: string, emit: Emit, effort?: string, fast = false, approval?: ApprovalPolicy): Promise<TurnOutcome> {
    this.approval = approval ?? 'full';
    const target = codexModelTarget(model);
    if (!target) return { status: "failed", error: "Ese proveedor ya no está configurado o está apagado. Revisá Configuración › Proveedores." };
    model = target.model;
    // Fast tiers belong to the own account.
    if (target.provider !== CODEX_OWN_PROVIDER) fast = false;
    this.usageEmit = emit;
    if (this.turn) throw new Error("A turn is already running");
    if (this.closed) throw new Error("Codex exited");
    this.interrupting = false;
    this.questions = new QuestionBox(emit);
    const trace = this.trace();
    trace?.payload('codex_dynamic', 'user', text);
    return new Promise<TurnOutcome>((resolve, reject) => {
      this.turn = { id: null, emit, resolve, items: new Map() };
      const request = {
          threadId: this.threadId,
          input: [{ type: "text", text }],
          model,
          summary: 'auto',
          ...(effort ? {effort} : {}),
          serviceTier: fast ? 'fast' : null,
          ...codexApproval(this.approval, this.cwd),
          cwd: this.cwd,
          runtimeWorkspaceRoots: [this.cwd],
        };
      trace?.payload('codex_dynamic', 'wire_request', request);
      this.peer
        .request("turn/start", request)
        .then((result) => {
          const record = (result ?? {}) as { turn?: { id?: string }; turnId?: string };
          if (this.turn) this.turn.id ??= record.turn?.id ?? record.turnId ?? null;
        })
        .catch((error: Error) => {
          this.turn = null;
          this.questions = null;
          reject(error);
        });
    });
  }

  async steer(text: string): Promise<void> {
    const turn = this.turn;
    if (!turn?.id || this.closed || this.interrupting) throw Error("El turno todavía no admite instrucciones. Probá nuevamente o dejá el mensaje en cola.");
    await this.peer.request("turn/steer", { threadId: this.threadId, expectedTurnId: turn.id, input: [{ type: "text", text }] });
  }

  private finish(outcome: TurnOutcome): void {
    const turn = this.turn;
    if (!turn) return;
    this.turn = null;
    if (outcome.status !== 'completed' || !this.questions?.size) {
      this.questions?.cancelAll();
      this.questions = null;
    }
    turn.resolve(outcome);
  }

  respond(requestId: string, response: RequestResponse): void {
    this.questions?.settle(requestId, response);
  }

  async interrupt(): Promise<void> {
    await this.workspaceTools.close();
    const turn = this.turn;
    if (!turn) return;
    this.interrupting = true;
    this.questions?.cancelAll();
    const done = new Promise<void>((resolve) => {
      const previous = turn.resolve;
      turn.resolve = (outcome) => {
        previous(outcome);
        resolve();
      };
    });
    try {
      await this.peer.request("turn/interrupt", { threadId: this.threadId, turnId: turn.id });
    } catch {
      // The child is gone or never got the turn: finish it ourselves.
      this.finish({ status: "interrupted" });
    }
    // The server acknowledges with `turn/completed{interrupted}`; a Codex
    // that never sends it must not hang the chat.
    await Promise.race([done, new Promise<void>((resolve) => setTimeout(resolve, 5000))]);
    this.finish({ status: "interrupted" });
  }

  async close(): Promise<void> {
    await this.browserTools.close();
    await this.workspaceTools.close();
    if (this.turn) await this.interrupt();
    this.questions?.cancelAll();
    this.questions = null;
    this.closed = true;
    try {
      this.child.stdin?.end();
    } catch {
      // Already closed.
    }
    await killTree(this.child);
  }

  // -------------------------------------------------------------------
  // Notifications and requests from the server

  private toItem(raw: ThreadItem, completed: boolean): Item | null {
    const id = raw.id ?? newItemId("x");
    switch (raw.type) {
      case "agentMessage":
        return { id, kind: "assistant", text: raw.text ?? "", ...(raw.phase === "commentary" || raw.phase === "final" ? { phase: raw.phase } : {}) };
      case "functionCallOutput":
        return { id, kind: "tool", name: raw.name ?? "tool", title: raw.name ?? "Tool", output: truncateDetail(typeof raw.output === "string" ? raw.output : safeStringify(raw.output)), status: raw.status === "failed" ? "failed" : "done" };
      // The dynamic callback emits the authoritative result, including images.
      case "dynamicToolCall":
        return null;
      case "reasoning": {
        const summary = Array.isArray(raw.summary) ? raw.summary.join("\n") : (raw.summary ?? "");
        const streamed = this.turn?.items.get(id);
        return { id, kind: "reasoning", text: summary || (streamed?.kind === 'reasoning' && streamed.summary ? streamed.text : ''), summary: true };
      }
      case "commandExecution": {
        const command = Array.isArray(raw.command) ? raw.command.join(" ") : (raw.command ?? "");
        return {
          id,
          kind: "tool",
          name: "commandExecution",
          title: "Run",
          detail: summarizeInput(command),
          ...(raw.aggregatedOutput ? { output: truncateDetail(raw.aggregatedOutput) } : {}),
          status: !completed ? "running" : raw.status === "failed" || (typeof raw.exitCode === "number" && raw.exitCode !== 0) ? "failed" : "done",
        };
      }
      case "fileChange": {
        const paths = (raw.changes ?? []).map((change) => change.path).filter((path): path is string => !!path);
        return {
          id,
          kind: "tool",
          name: "fileChange",
          title: "Edit",
          detail: paths.length ? summarizeInput(paths.join(", ")) : undefined,
          status: !completed ? "running" : raw.status === "failed" || raw.status === "declined" ? "failed" : "done",
        };
      }
      case "mcpToolCall": {
        const result = raw.error ? { output: errorText(raw.error) } : codexToolResult(raw.result);
        return {
          id,
          kind: "tool",
          name: `mcp__${raw.server ?? "mcp"}__${raw.tool ?? "tool"}`,
          title: raw.tool ?? "tool",
          detail: summarizeInput(raw.arguments),
          ...result,
          status: !completed ? "running" : raw.error || raw.status === "failed" ? "failed" : "done",
        };
      }
      case "webSearch":
        return { id, kind: "tool", name: "webSearch", title: raw.action?.type === "openPage" ? "Abrir fuente" : raw.action?.type === "findInPage" ? "Buscar en fuente" : "Buscar en la web", detail: raw.action?.url || raw.query || raw.action?.query || raw.action?.queries?.join('\n'), output: raw.results ? truncateDetail(safeStringify(raw.results)) : undefined, status: completed ? "done" : "running" };
      case "imageGeneration":
        return { id, kind: "tool", name: "imageGeneration", title: "Generar imagen", detail: raw.revisedPrompt ?? undefined, status: !completed ? "running" : raw.failure || raw.status === "failed" ? "failed" : "done" };
      case "error":
        return { id, kind: "notice", level: "error", text: raw.message ?? errorText(raw.error) ?? "Codex reported an error" };
      default:
        if (!raw.type || raw.type === "userMessage") return null;
        return {
          id, kind: "tool", name: raw.type, title: raw.name ?? raw.type,
          detail: summarizeInput(raw.arguments),
          output: truncateDetail(errorText(raw.error) ?? raw.message ?? (raw.output !== undefined ? safeStringify(raw.output) : undefined)),
          status: !completed ? "running" : raw.error || raw.status === "failed" ? "failed" : "done",
        };
    }
  }

  private onNotification(method: string, params: unknown): void {
    if (method === 'thread/tokenUsage/updated') {
      const data = params as { threadId?: string; tokenUsage?: { total?: unknown; last?: { totalTokens?: number }; modelContextWindow?: number } };
      const id = data?.threadId, tokens = tokenCounts(data?.tokenUsage?.total, 'codex');
      const emit = this.turn?.emit ?? this.usageEmit;
      if (id && tokens && emit) {
        const report = () => emit({ type: 'usage.reported', usage: { sessionId: id, kind: 'cumulative', tokens, historical: id === this.threadId && this.resumedUsage, ...(id !== this.threadId ? { model: '' } : {}) } });
        if (id === this.threadId) report();
        else {
          const task = this.belongsToProject(id).then(owned => { if (owned) report(); });
          this.usageTasks.add(task);
          void task.finally(() => this.usageTasks.delete(task));
        }
      }
    }
    // Subagent turns share this app-server, but cannot finish the parent turn
    // or add their own assistant answers to the project's conversation.
    const origin = (params as { threadId?: string } | null)?.threadId;
    if (origin && origin !== this.threadId) return;
    const turn = this.turn;
    switch (method) {
      case "account/rateLimits/updated": {
        const limits = codexLimits((params as { rateLimits?: unknown } | null)?.rateLimits);
        if (turn && limits) turn.emit({ type: "limits.updated", limits });
        return;
      }
      case "thread/tokenUsage/updated": {
        const data = params as { threadId?: string; tokenUsage?: { last?: { totalTokens?: number }; modelContextWindow?: number } };
        const usedTokens = data?.tokenUsage?.last?.totalTokens, maxTokens = data?.tokenUsage?.modelContextWindow;
        if (turn && data.threadId === this.threadId && typeof usedTokens === 'number' && Number.isFinite(usedTokens) && usedTokens >= 0 && typeof maxTokens === 'number' && Number.isFinite(maxTokens) && maxTokens > 0) turn.emit({type:'context.updated',usage:{usedTokens,maxTokens}});
        return;
      }
      case "item/started": {
        const raw = ((params ?? {}) as ItemNotification).item ?? {};
        if (turn) this.traceNativeItem(raw, false);
        const item = turn && this.toItem(raw, false);
        if (!turn || !item) return;
        turn.items.set(item.id, item);
        turn.emit({ type: "item.started", item });
        return;
      }
      case "item/completed": {
        const raw = ((params ?? {}) as ItemNotification).item ?? {};
        if (turn) this.traceNativeItem(raw, true);
        if (turn && raw.type === "imageGeneration") {
          const task = this.completeImage(raw, turn);
          this.imageTasks.add(task);
          void task.finally(() => this.imageTasks.delete(task));
          return;
        }
        const item = turn && this.toItem(raw, true);
        if (!turn || !item) return;
        turn.items.delete(item.id);
        turn.emit({ type: "item.completed", item });
        return;
      }
      case "item/agentMessage/delta":
      case "item/reasoning/summaryTextDelta": {
        const { itemId, delta } = (params ?? {}) as DeltaNotification;
        if (!turn || !itemId || !delta) return;
        if (!turn.items.has(itemId)) {
          const item: Item = method === "item/agentMessage/delta" ? { id: itemId, kind: "assistant", text: "" } : { id: itemId, kind: "reasoning", text: "", summary: true };
          turn.items.set(itemId, item);
          turn.emit({ type: "item.started", item });
        }
        const streamed = turn.items.get(itemId);
        if (streamed && (streamed.kind === 'reasoning' || streamed.kind === 'assistant')) turn.items.set(itemId, {...streamed,text:streamed.text+delta});
        turn.emit({ type: "item.delta", itemId, text: delta });
        return;
      }
      case "item/reasoning/textDelta":
        // Only the provider's public summary is part of the chat presentation.
        return;
      case "turn/completed": {
        const { turn: info } = (params ?? {}) as TurnCompleted;
        if (!turn) return;
        const status = info?.status;
        if (status === "interrupted" || this.interrupting) this.finish({ status: "interrupted" });
        else if (status === "failed") {
          const error = errorText(info?.error) ?? "Codex turn failed";
          turn.emit({ type: "item.completed", item: { id: newItemId("n"), kind: "notice", level: "error", text: error } });
          this.finish({ status: "failed", error });
        } else void Promise.allSettled([...this.imageTasks, ...this.usageTasks]).then(() => this.finish({ status: "completed" }));
        return;
      }
      case "error": {
        const { error, willRetry } = (params ?? {}) as ErrorNotification;
        if (!turn || willRetry) return;
        const text = errorText(error) ?? "Codex reported an error";
        this.trace()?.error(text);
        turn.emit({ type: "item.completed", item: { id: newItemId("n"), kind: "notice", level: "error", text } });
        return;
      }
      case "item/tool/requestUserInput/answered": {
        // Codex resolved the question itself: the card goes away.
        this.questions?.cancelAll();
        return;
      }
      default:
        return;
    }
  }

  private async onRequest(method: string, params: unknown): Promise<unknown> {
    if (method !== 'item/tool/call') return this.onRequestUntraced(method, params);
    const request = params as { tool?: string; arguments?: unknown };
    const trace = this.trace(), finish = trace?.tool(request?.tool ?? 'native_tool', 'codex_dynamic', request?.arguments);
    try {
      const execute = () => this.onRequestUntraced(method, params);
      const result = await (trace ? trace.run(execute) : execute());
      finish?.(result, (result as { success?: boolean } | null)?.success === false);
      return result;
    } catch (error) { trace?.error(error); finish?.(undefined, true); throw error; }
  }

  private traceNativeItem(raw: ThreadItem, complete: boolean): void {
    if (!raw.id || !raw.type || !['mcpToolCall', 'dynamicToolCall', 'commandExecution', 'fileChange', 'webSearch', 'imageGeneration'].includes(raw.type)) return;
    // Dynamic calls are measured at Syka's actual return boundary, not again from notifications.
    if (raw.type === 'dynamicToolCall') return;
    const failed = raw.status === 'failed' || !!raw.error || !!raw.failure || (raw.type === 'commandExecution' && typeof raw.exitCode === 'number' && raw.exitCode !== 0);
    const response = raw.result ?? raw.aggregatedOutput ?? raw.output;
    this.trace()?.nativeTool(raw.id, raw.tool ?? raw.type, 'codex_native', complete ? failed ? 'failed' : 'done' : 'running', complete ? response : undefined, raw.arguments ?? raw.command);
    if (failed) this.trace()?.error(errorText(raw.error) ?? 'Native tool failed');
  }

  private async onRequestUntraced(method: string, params: unknown): Promise<unknown> {
    switch (method) {
      case "item/tool/call": {
        const request = params as { threadId?: string; turnId?: string; callId?: string; tool?: string; arguments?: unknown };
        const turn = this.turn;
        if (this.closed || !turn || !request.tool || !request.threadId) return {contentItems:[{type:'inputText',text:'Syka tool unavailable: no active project turn or missing tool/thread identifier.'}],success:false};
        const belongs = await this.belongsToProject(request.threadId);
        if (!belongs || this.turn !== turn || (request.threadId === this.threadId && turn.id && request.turnId && request.turnId !== turn.id)) return {contentItems:[{type:'inputText',text:'Syka tool rejected: the calling thread is not a verified descendant of the active project turn.'}],success:false};
        const itemId = request.callId ?? newItemId("s");
        this.turn?.emit({ type: "item.started", item: { id: itemId, kind: "tool", name: request.tool, title: request.tool, status: "running" } });
        try {
          if(request.tool==='syka_ask_user'){
            const box=this.questions;if(!box)throw Error('No active question channel.');
            if(box.size)throw Error('Another question is already waiting for the user.');
            const text=JSON.stringify(userQuestionResult(await box.ask(parseUserQuestions(request.arguments))));
            turn.emit({type:'item.completed',item:{id:itemId,kind:'tool',name:request.tool,title:'Respuesta del usuario',output:truncateDetail(text),status:'done'}});
            return {contentItems:[{type:'inputText',text}],success:true};
          }
          if (request.tool === "syka_generated_images") {
            if (!request.arguments || typeof request.arguments !== "object" || Array.isArray(request.arguments) || Object.keys(request.arguments).length) throw new Error("syka_generated_images takes no arguments");
            await Promise.allSettled([...this.imageTasks]);
            const text = JSON.stringify({ images: this.generatedImages.list() });
            this.turn?.emit({ type: "item.completed", item: { id: itemId, kind: "tool", name: request.tool, title: "Imágenes guardadas", output: truncateDetail(text), status: "done" } });
            return { contentItems: [{ type: "inputText", text }], success: true };
          }
          if (request.tool.startsWith("syka_browser_")) {
            const result = await this.browserTools.call(request.tool, request.arguments);
            const text = JSON.stringify(result.output);
            this.turn?.emit({ type: "item.completed", item: { id: itemId, kind: "tool", name: request.tool, title: request.tool, output: truncateDetail(text), images: result.images, status: "done" } });
            return { contentItems: [{ type: "inputText", text }, ...(result.images ?? []).map((image) => ({ type: "inputImage", imageUrl: `data:${image.mediaType};base64,${image.data}` }))], success: true };
          }
          const result = request.tool === "syka_audio_enhance" ? await enhanceAudio(this.cwd,this.ffmpegPath,request.arguments) : WORKSPACE_TOOLS.some(tool => tool.name === request.tool)
            ? await this.workspaceTools.call(request.tool, request.arguments)
            : await this.sourceTools.call(request.tool, request.arguments);
          const text = JSON.stringify(result);
          if(request.tool==='syka_reference_video'||request.tool==='syka_video_watch'){
            const evidence=result as {output:unknown;images?:ToolImage[]};const output=JSON.stringify(evidence.output),images=evidence.images??[];
            this.turn?.emit({type:'item.completed',item:{id:itemId,kind:'tool',name:request.tool,title:request.tool==='syka_video_watch'?'Análisis de video · notas y tiempos':'Referencia de video · capturas y tiempos',output:truncateDetail(output),images,status:'done'}});
            return{contentItems:[{type:'inputText',text:output},...images.map(image=>({type:'inputImage',imageUrl:`data:${image.mediaType};base64,${image.data}`}))],success:true};
          }
          if (request.tool === 'syka_motion_review') {
            const images = await motionReviewPreviews(result as Awaited<ReturnType<typeof motionReview>>);
            this.turn?.emit({ type: 'item.completed', item: { id: itemId, kind: 'tool', name: request.tool, title: 'Revisión de motion · cuadros y lectura', output: truncateDetail(text), images, status: 'done' } });
            return { contentItems: [{ type: 'inputText', text }, ...images.map(image => ({ type: 'inputImage', imageUrl: `data:${image.mediaType};base64,${image.data}` }))], success: true };
          }
          this.turn?.emit({ type: "item.completed", item: { id: itemId, kind: "tool", name: request.tool, title: request.tool, output: request.tool === "syka_read_source" ? "Fuente leída y SHA-256 verificado." : truncateDetail(text), status: "done" } });
          return { contentItems: [{ type: "inputText", text }], success: true };
        } catch (error) {
          const text = (error as Error)?.message ?? "Source tool failed";
          this.turn?.emit({ type: "item.completed", item: { id: itemId, kind: "tool", name: request.tool, title: request.tool, output: text, status: "failed" } });
          return { contentItems: [{ type: "inputText", text }], success: false };
        }
      }
      case "item/commandExecution/requestApproval":
      case "item/fileChange/requestApproval":
      case "item/fileRead/requestApproval": {
        // The approval mode decides, with the same rule as Claude; full access accepts as Syka always did.
        const request = (params ?? {}) as { command?: string | string[]; reason?: string; cwd?: string };
        const command = Array.isArray(request.command) ? request.command.join(' ') : request.command ?? '';
        const tool = method.startsWith('item/commandExecution') ? 'Bash' : method.startsWith('item/fileChange') ? 'Edit' : 'Read';
        if (approvalNeed(this.approval, tool, { command }) === 'allow') return { decision: "accept" };
        const box = this.questions;
        if (!box) return { decision: "decline" };
        const asked = permissionQuestion('Codex', tool, { command, path: request.cwd ?? '' });
        const answer = await box.ask([{ id: 'permission', ...asked, ...(request.reason ? { context: [asked.context, request.reason].filter(Boolean).join('\n\n') } : {}), multiSelect: false, allowOther: false, secret: false,
          options: [{ label: 'Permitir', description: 'Hacerlo esta vez' }, { label: 'Rechazar', description: 'No hacerlo y seguir sin esto' }] }]);
        return { decision: typeof answer === 'object' && answer.answers.permission?.[0] === 'Permitir' ? "accept" : "decline" };
      }
      case "item/tool/requestUserInput":
        return this.askUser((params ?? {}) as UserInputRequest);
      default:
        this.turn?.emit({ type: "item.completed", item: { id: newItemId("n"), kind: "notice", level: "error", text: `Codex solicitó una operación que Syka todavía no conecta: ${method}` } });
        throw new RpcError({ code: -32601, message: `Unsupported request ${method}` });
    }
  }

  /** Verify lineage with app-server metadata, not a caller-supplied parent ID. */
  private async belongsToProject(threadId: string, seen = new Set<string>()): Promise<boolean> {
    if (this.projectThreads.has(threadId)) return true;
    if (seen.has(threadId) || seen.size >= 16) return false;
    seen.add(threadId);
    try {
      const result = await this.peer.request('thread/read', {threadId,includeTurns:false}) as {thread?:{id?:string;parentThreadId?:string|null;source?:{subAgent?:{thread_spawn?:{parent_thread_id?:string}}}}};
      const thread = result.thread;
      if (thread?.id !== threadId) return false;
      const parent = thread.parentThreadId ?? thread.source?.subAgent?.thread_spawn?.parent_thread_id;
      if (!parent || !(await this.belongsToProject(parent,seen))) return false;
      this.projectThreads.add(threadId);
      return true;
    } catch { return false; }
  }

  private async completeImage(raw: ThreadItem, turn: Turn): Promise<void> {
    const item = this.toItem(raw, true);
    if (!item || item.kind !== "tool") return;
    turn.items.delete(item.id);
    if (raw.failure || raw.status === "failed") {
      const detail = raw.failure?.type === "usageLimitExceeded" ? "La cuenta alcanzó su límite de generación de imágenes. No se usó una API de pago." : "Codex no completó la imagen.";
      turn.emit({ type: "item.completed", item: { ...item, status: "failed", output: detail } });
      return;
    }
    try {
      const saved = await this.generatedImages.save(raw.result, raw.savedPath);
      turn.emit({ type: "item.completed", item: { ...item, output: JSON.stringify({ path: saved.path, absolutePath: saved.absolutePath, bytes: saved.bytes, provider: "Codex subscription" }), images: saved.images, status: "done" } });
    } catch (error) {
      turn.emit({ type: "item.completed", item: { ...item, status: "failed", output: (error as Error).message } });
    }
  }

  private async askUser(request: UserInputRequest): Promise<unknown> {
    const questions: Question[] = (request.questions ?? []).map((entry, index) => ({
      id: entry.id ?? String(index),
      header: (entry.header ?? "").slice(0, 12),
      question: entry.question ?? "",
      options: (entry.options ?? []).map((option) => ({ label: option.label ?? "", description: option.description ?? "" })),
      multiSelect: false,
      allowOther: entry.isOther !== false,
      secret: entry.isSecret === true,
    }));
    const box = this.questions;
    const empty = { answers: Object.fromEntries(questions.map((question) => [question.id, { answers: [] }])) };
    if (!box || questions.length === 0) return empty;
    const response = await box.ask(questions);
    if (response === "skip" || response === "cancel") return empty;
    return {
      answers: Object.fromEntries(questions.map((question) => [question.id, { answers: response.answers[question.id] ?? [] }])),
    };
  }
}

function safeStringify(value: unknown): string {
  if (typeof value === "string") return value;
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

/** Preserve bounded MCP images in the chat instead of printing base64 as text. */
export function codexToolResult(value: unknown) {
  const record = value as { content?: { type: string; text?: string; mimeType?: string; data?: string }[] } | null;
  if (record && Array.isArray(record.content)) return collectResult(record.content.map((part) => ({
    type: part.type,
    text: part.text,
    source: part.type === "image" ? { type: "base64", media_type: part.mimeType, data: part.data } : undefined,
  })));
  return value === undefined ? {} : { output: truncateDetail(safeStringify(value)) };
}

export class CodexHarness implements Harness {
  readonly id = "codex" as const;
  readonly codeGraphTools = true;
  readonly progressiveContext = true;
  private readonly version: string;

  constructor(version = "0.0.0") {
    this.version = version;
  }

  async probe(env: HostEnv, signal: AbortSignal): Promise<HarnessInfo> {
    const label = HARNESS_LABELS.codex;
    const binary = resolveBinary("codex", env);
    if (!binary) return { id: this.id, label, status: "not-installed", detail: "Usá Conectar Codex para preparar el componente oficial y vincular tu cuenta.", models: [] };

    const child = spawnAppServer(binary, process.cwd(), env.env, null);
    const peer = new JsonRpcPeer(child);
    const timer = setTimeout(() => void killTree(child), PROBE_TIMEOUT_MS);
    const onAbort = () => void killTree(child);
    signal.addEventListener("abort", onAbort, { once: true });
    try {
      const { version } = await initialize(peer, this.version);
      await authenticate(peer, env);
      const outdated = version && compareVersions(version, MIN_VERSION) < 0 ? `Update Codex (${version} is older than ${MIN_VERSION})` : undefined;
      const account = (await peer.request("account/read", { refreshToken: false })) as { account?: { type?: string }; requiresOpenaiAuth?: boolean };
      if (account.account?.type !== "chatgpt") {
        return { id: this.id, label, status: "signed-out", detail: "Conectá tu cuenta de ChatGPT desde Configuración > Modelos e IA.", authMethods: [{ id: 'chatgpt-browser', label: 'Iniciar sesión con ChatGPT' }, { id: 'chatgpt-device', label: 'Vincular con un código' }], version, models: [] };
      }
      const list = (await peer.request("model/list", {})) as { data?: { id?: string; model?: string; displayName?: string; hidden?: boolean; isDefault?: boolean; supportedReasoningEfforts?: {reasoningEffort:string}[]; defaultReasoningEffort?: string; serviceTiers?:{id:string}[]; additionalSpeedTiers?:string[] }[] };
      const models = (list.data ?? [])
        .filter((model) => !model.hidden && (model.id || model.model))
        .map((model) => ({ id: (model.id ?? model.model)!, label: model.displayName ?? (model.id ?? model.model)!, efforts:model.supportedReasoningEfforts?.map(e=>e.reasoningEffort), defaultEffort:model.defaultReasoningEffort,
          supportsFast: (model.serviceTiers?.some(tier=>tier.id==='fast'||tier.id==='priority') ?? model.additionalSpeedTiers?.some(tier=>tier==='fast'||tier==='priority')) === true }));
      const preferred = (list.data ?? []).find((model) => !model.hidden && model.isDefault);
      const defaultModel = preferred?.id ?? preferred?.model ?? models[0]?.id;
      if (outdated || !models.length) return { id: this.id, label, status: "error", detail: outdated ?? "Codex no devolvió modelos disponibles", version, models: [] };
      models.push(...codexProviderModels().map(model => ({ ...model, efforts: undefined, defaultEffort: undefined, supportsFast: false })));
      return { id: this.id, label, status: "ready", version, models, defaultModel, supportsSteering: true, authMethods: [{ id: 'chatgpt-browser', label: 'Iniciar sesión con ChatGPT' }, { id: 'chatgpt-device', label: 'Vincular con un código' }] };
    } catch (error) {
      const message = (error as Error)?.message ?? String(error);
      if (/log ?in|not authenticated|unauthori[sz]ed/i.test(message)) {
        return { id: this.id, label, status: "signed-out", detail: "Conectá tu cuenta de ChatGPT desde Configuración > Modelos e IA.", authMethods: [{ id: 'chatgpt-browser', label: 'Iniciar sesión con ChatGPT' }, { id: 'chatgpt-device', label: 'Vincular con un código' }], models: [] };
      }
      return { id: this.id, label, status: "error", detail: message, models: [] };
    } finally {
      clearTimeout(timer);
      signal.removeEventListener("abort", onAbort);
      void killTree(child);
    }
  }

  async authenticate(env: HostEnv, methodId: string, signal: AbortSignal, hooks?: import('./harness').AuthHooks): Promise<void> {
    if (!['chatgpt-browser', 'chatgpt-device'].includes(methodId)) throw Error('Método de conexión no soportado.');
    const binary = resolveBinary('codex', env);
    if (!binary) throw Error('Codex no está instalado.');
    if (signal.aborted) throw Error('Conexión cancelada.');
    const child = spawnAppServer(binary, process.cwd(), env.env, null);
    const peer = new JsonRpcPeer(child);
    let loginId: string | undefined;
    let finish!: () => void;
    let fail!: (error: Error) => void;
    const completed = new Promise<void>((resolve, reject) => { finish = resolve; fail = reject; });
    // Attach immediately so an early completion/exit never creates an unhandled rejection.
    void completed.catch(() => {});
    const timer = setTimeout(() => { fail(Error('El inicio de sesión venció. Volvé a conectar.')); void killTree(child); }, 180_000);
    const onAbort = () => { fail(Error('Conexión cancelada.')); void killTree(child); };
    signal.addEventListener('abort', onAbort, { once: true });
    peer.onClose = () => fail(Error('Se cerró el servicio de conexión.'));
    const notifications: Array<{ loginId?: string; success?: boolean }> = [];
    const consume = (value: { loginId?: string; success?: boolean }) => {
      if (!loginId) { notifications.push(value); return; }
      if (value.loginId !== loginId) return;
      value.success === true ? finish() : fail(Error('No se completó el inicio de sesión.'));
    };
    peer.onNotification = (method, params) => { if (method === 'account/login/completed') consume(params as { loginId?: string; success?: boolean }); };
    try {
      await Promise.race([initialize(peer, this.version), completed]);
      const type = methodId === 'chatgpt-device' ? 'chatgptDeviceCode' : 'chatgpt';
      const login = await Promise.race([peer.request<{ type: string; loginId: string; authUrl?: string; verificationUrl?: string; userCode?: string }>('account/login/start', { type }), completed.then(() => { throw Error('Respuesta de conexión inválida.'); })]);
      if (login.type !== type || typeof login.loginId !== 'string') throw Error('Respuesta de conexión inválida.');
      const url = validateCodexLoginUrl(type === 'chatgpt' ? login.authUrl ?? '' : login.verificationUrl ?? '');
      if (type === 'chatgptDeviceCode' && (typeof login.userCode !== 'string' || !/^[A-Z0-9-]{4,32}$/i.test(login.userCode))) throw Error('Código de vinculación inválido.');
      loginId = login.loginId;
      notifications.splice(0).forEach(consume);
      hooks?.update({ phase: 'waiting', message: type === 'chatgptDeviceCode' ? 'Abrí la página de ChatGPT e ingresá este código para vincular tu cuenta.' : 'Autorizá tu cuenta de ChatGPT en el navegador y volvé a Syka.', url, ...(login.userCode ? { userCode: login.userCode } : {}), expiresAt: Date.now() + 180_000 });
      try { await openCodexLogin(url); }
      catch (error) { if (!hooks) throw error; hooks.update({ phase: 'waiting', message: 'Abrí el enlace oficial para completar la conexión.', url, ...(login.userCode ? { userCode: login.userCode } : {}), expiresAt: Date.now() + 180_000 }); }
      await completed;
      hooks?.update({ phase: 'verifying', message: 'Comprobando la cuenta de ChatGPT…' });
      const account = await peer.request<{ account?: { type?: string } }>('account/read', { refreshToken: false });
      if (account.account?.type !== 'chatgpt') throw Error('El proveedor no confirmó la cuenta.');
    } finally {
      clearTimeout(timer); signal.removeEventListener('abort', onAbort);
      if (loginId) peer.notify('account/login/cancel', { loginId });
      void killTree(child);
    }
  }

  async open(options: OpenOptions): Promise<HarnessSession> {
    const binary = resolveBinary("codex", options.env);
    if (!binary) throw new Error("Codex is not installed");
    return CodexSession.start(options, binary, this.version);
  }
}
