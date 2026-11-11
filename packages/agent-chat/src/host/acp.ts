/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */
import { spawn } from "node:child_process";
import { createHash } from 'node:crypto';
import { tokenCounts } from './token-usage';
import { mkdir } from "node:fs/promises";
import { isAbsolute, join, resolve } from "node:path";
import { HARNESS_LABELS, type ContextUsage, type HarnessId, type HarnessInfo, type Item, type RequestResponse } from "../protocol";
import { killTree, type HostEnv } from "./env";
import { JsonRpcPeer, RpcError } from "./jsonrpc";
import { geminiBridgeError } from './gemini-bridge-error';
import { startEditorToolBridge } from "./editor-tool-bridge";
import { profileScope, advanceProfileScope } from "./harness-profile";
import { acpMcpServers } from "./acp-mcp";
import { installedOpenCodeEnvironment } from './opencode';
import { acpConfig, acpConfigValues, acpModels } from './acp-models';
import { hermesAcpLaunch } from './hermes-acp-bridge';
import { providerProbeFailure } from './provider-probe';
import { authenticateHermes, hermesAuthMethods, HERMES_LOGIN_METHODS } from './hermes-login';
import { newItemId, QuestionBox, truncateDetail, type AuthHooks, type Emit, type Harness, type HarnessSession, type OpenOptions, type ResumeCursor, type TurnOutcome } from "./harness";
import { harnessTraceFor, traceFailure, type HarnessTurnTrace } from './harness-telemetry';
import { approvalNeed, permissionQuestion } from './approval-policy';
import type { ApprovalPolicy } from '../protocol';

export type AcpHarnessConfig = {
  id: Exclude<HarnessId, "codex" | "claude">;
  /** Absolute executable; use node + absolute JS entry point instead of a cmd shim. */
  command: string;
  args?: string[];
  /** Dedicated login/config/history profile. Never copy credentials into it. */
  profileDir: string;
  openCodeAccount?: 'installed' | 'syka';
  openCodeConfigDir?: string;
  /** Modern Hermes owns a shared gateway; closing a viewer must not kill its descendants. */
  sharedRuntime?: boolean;
  /** Explicitly discovered existing account. Paths only; never copied tokens. */
  installedSession?: { userHome: string; appData?: string; localAppData?: string; hermesHome?: string };
  /** Paths an account folder adds to the child (Antigravity: GEMINI_HOME). Never credentials. */
  extraEnv?: Record<string, string>;
};

/** Fixed user-facing diagnosis; never echo a provider's prompt, auth data or stderr. */
export function acpFailureMessage(error: unknown): string {
  const suffix = ' No se cambió de proveedor ni se reintentó automáticamente.';
  switch (traceFailure(error)) {
    case 'quota': return 'El proveedor informó que se agotó la cuota para esta solicitud.' + suffix;
    case 'rate_limit': return 'El proveedor limitó esta solicitud; no informó si se agotó la cuota.' + suffix;
    case 'auth': return 'El proveedor no pudo recuperar la sesión. Revisá su conexión.' + suffix;
    case 'permission': return 'La herramienta fue rechazada por los permisos del agente.' + suffix;
    case 'tool_schema': return 'El agente rechazó los argumentos o el esquema de una herramienta.' + suffix;
    case 'timeout': return 'El proveedor o una herramienta superó el tiempo de espera.' + suffix;
    case 'model': return 'El proveedor no confirmó acceso al modelo seleccionado.' + suffix;
    case 'transport': return 'Se interrumpió la conexión con el agente antes de confirmar el resultado.' + suffix;
    default: return 'El turno ACP falló sin un diagnóstico específico confirmado. Revisá conexión, modelo y configuración.' + suffix;
  }
}
type ObjectValue = Record<string, any>;
const object = (v: unknown): ObjectValue => v && typeof v === "object" && !Array.isArray(v) ? v as ObjectValue : {};
const text = (v: unknown): string => typeof v === "string" ? v : "";

/** No inherited provider keys, personal MCP config or app-server credentials. */
export function acpEnvironment(profile: string, source: Record<string, string>, installed?: AcpHarnessConfig['installedSession']): Record<string, string> {
  const env: Record<string, string> = {};
  const allowed = new Set(["PATH", "PATHEXT", "SYSTEMROOT", "SYSTEMDRIVE", "WINDIR", "COMSPEC", "PROGRAMFILES", "PROGRAMFILES(X86)", "PROGRAMDATA", "ALLUSERSPROFILE", "LANG", "LC_ALL"]);
  for (const [key, value] of Object.entries(source)) if (allowed.has(key.toUpperCase())) env[key.toUpperCase()] = value;
  const isolated = { ...env, HOME: profile, USERPROFILE: profile, APPDATA: join(profile, "AppData", "Roaming"), LOCALAPPDATA: join(profile, "AppData", "Local"),
    TEMP: join(profile, "tmp"), TMP: join(profile, "tmp"), TMPDIR: join(profile, "tmp"), XDG_CONFIG_HOME: join(profile, "config"), XDG_CACHE_HOME: join(profile, "cache"),
    HERMES_HOME: join(profile, "hermes"), HERMES_ACP_SKIP_CONFIGURED_MCP: "1", SETTINGS_DIR: join(profile, "settings"), NO_COLOR: "1" };
  if (!installed) return isolated;
  if (!isAbsolute(installed.userHome) || installed.hermesHome && !isAbsolute(installed.hermesHome)) throw Error('Perfil instalado inválido.');
  const reused = { ...isolated, HOME: installed.userHome, USERPROFILE: installed.userHome,
    XDG_CONFIG_HOME: join(installed.userHome, '.config'), XDG_CACHE_HOME: join(installed.userHome, '.cache'),
    ...(installed.appData ? { APPDATA: installed.appData } : {}), ...(installed.localAppData ? { LOCALAPPDATA: installed.localAppData } : {}),
    ...(installed.hermesHome ? { HERMES_HOME: installed.hermesHome } : {}) };
  // Installed agents own their existing preferences/authentication directories.
  // Keep Syka temp/session identity and the configured-MCP exclusion separate.
  delete (reused as Record<string, string>).SETTINGS_DIR;
  return reused;
}

class AcpProcess {
  readonly peer: JsonRpcPeer;
  private readonly child;
  private closed = false;
  private exited = false;
  private readonly sharedRuntime: boolean;
  get isClosed() { return this.closed || this.exited; }
  onDispose: () => void = () => {};
  constructor(config: AcpHarnessConfig, env: HostEnv, cwd: string) {
    this.sharedRuntime = config.sharedRuntime === true;
    if (!isAbsolute(config.command) || !isAbsolute(config.profileDir) || /\.(cmd|bat)$/i.test(config.command)) throw Error("Configurá un ejecutable absoluto; para Node usá node.exe y el entrypoint JS, sin shell.");
    const childEnv = config.id === 'opencode' || config.id === 'gemini-web' ? { ...installedOpenCodeEnvironment(config.profileDir, env.env, config.openCodeAccount), ...(config.openCodeConfigDir ? { OPENCODE_CONFIG_DIR: config.openCodeConfigDir } : {}) } : acpEnvironment(config.profileDir, env.env, config.installedSession);
    // Syka's local OpenCode agent has the same full-access contract as Codex
    // and Claude. Keep the policy on this subprocess; never rewrite the user's
    // OpenCode configuration or inherit a permission policy from another app.
    if (config.id === 'opencode') childEnv.OPENCODE_PERMISSION = JSON.stringify({ '*': 'allow' });
    if (config.id === 'hermes') childEnv.PYTHONDONTWRITEBYTECODE = '1';
    if (config.extraEnv) Object.assign(childEnv, config.extraEnv);
    this.child = spawn(config.command, config.args ?? [], { cwd, env: childEnv, windowsHide: true, stdio: "pipe", shell: false });
    this.peer = new JsonRpcPeer(this.child);
    this.peer.onClose = () => { this.exited = true; };
    this.child.stdin.on("error", () => { void this.close(); });
  }
  async request<T = ObjectValue>(method: string, params: unknown, timeout = 30_000, signal?: AbortSignal): Promise<T> {
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      return await Promise.race([this.peer.request<T>(method, params, signal), new Promise<never>((_, reject) => {
        timer = setTimeout(() => { void this.close(); reject(Error(`ACP: tiempo agotado en ${method}.`)); }, this.sharedRuntime ? Math.max(timeout, 75_000) : timeout);
      })]);
    } finally { clearTimeout(timer); }
  }
  async close(): Promise<void> {
    if (this.closed) return;
    this.closed = true; this.onDispose();
    if (!this.sharedRuntime) { await killTree(this.child); return; }
    // EOF detaches the ACP viewer. The gateway manages its own idle lifetime.
    if (this.exited) return;
    await new Promise<void>(resolve => {
      const timer = setTimeout(() => { this.child.kill(); resolve(); }, 1500);
      this.child.once('exit', () => { clearTimeout(timer); resolve(); });
      this.child.stdin?.end();
    });
  }
}

async function connect(config: AcpHarnessConfig, env: HostEnv, cwd: string, signal?: AbortSignal) {
  if (signal?.aborted) throw Error("ACP cancelado");
  await Promise.all([config.profileDir, join(config.profileDir, "tmp")].map(path => mkdir(path, { recursive: true })));
  const launch = config.id === 'hermes' ? await hermesAcpLaunch(config.command, config.args ?? [], config.profileDir, config.sharedRuntime) : undefined;
  if (signal?.aborted) throw Error("ACP cancelado");
  const process = new AcpProcess(launch ? { ...config, ...launch } : config, env, cwd);
  const abort = () => { void process.close(); };
  signal?.addEventListener("abort", abort, { once: true });
  process.onDispose = () => signal?.removeEventListener("abort", abort);
  if (signal?.aborted) { await process.close(); throw Error("ACP cancelado"); }
  try {
    const initialized = await process.request("initialize", { protocolVersion: 1, clientCapabilities: {}, clientInfo: { name: "syka-clips", version: "0.1.0" } });
    if (initialized.protocolVersion !== 1) throw Error("Versión ACP no compatible; se requiere v1.");
    const expected = { antigravity: /antigravity/i, hermes: /hermes/i, cursor: /cursor/i, grok: /grok/i, muse: /muse/i, opencode: /opencode/i, 'gemini-web': /opencode/i, deepseek: /deepseek|dsh/i, pi: /pi/i }[config.id] ?? /./;
    // ACP v1 makes agentInfo optional; the official Cursor CLI omits it.
    // The selected executable already establishes the route. If metadata is
    // supplied, still reject a different provider or malformed identity.
    if (initialized.agentInfo !== undefined && !expected.test(text(initialized.agentInfo?.name))) throw Error("El ejecutable ACP no se identifica como el proveedor configurado.");
    return { process, initialized };
  } catch (error) { await process.close(); throw error; }
}

class AcpConfigurationError extends Error {}
function loginMethods(init: ObjectValue): NonNullable<HarnessInfo["authMethods"]> {
  // Terminal-based authentication requires a terminal UI; do not pretend to support it.
  return (Array.isArray(init.authMethods) ? init.authMethods : []).filter(m => typeof m?.id === "string" && m.type !== "terminal" && !m._meta?.['terminal-auth'] && !/terminal/i.test(text(m.description)) && !/api[-_]?key|agent-platform/i.test(m.id) && !m._meta?.['api-key'])
    .map(m => ({ id: m.id, label: text(m.name) || m.id }));
}
function authError(error: unknown): boolean { return error instanceof RpcError && error.code === -32000 || /auth|sign.in|login|credential/i.test(String(error)); }

/**
 * Credentials the agent already saved, tried once when `session/new` asks for sign-in, as Syka
 * Code's ACP engine does: Grok and Cursor answer -32000 on every new process until their cached
 * token is presented. Never an interactive login: terminal methods are skipped and the call is headless.
 */
const CACHED_AUTH_METHODS: Partial<Record<HarnessId, readonly string[]>> = { cursor: ['cursor_login'], grok: ['cached_token'], antigravity: ['oauth-personal'] };
async function newSession(process: AcpProcess, initialized: ObjectValue, id: HarnessId, params: ObjectValue): Promise<ObjectValue> {
  try { return await process.request("session/new", params); }
  catch (error) {
    if (!authError(error) || process.isClosed) throw error;
    const offered = new Set<string>((Array.isArray(initialized.authMethods) ? initialized.authMethods : []).filter((m: ObjectValue) => typeof m?.id === 'string' && m.type !== 'terminal' && !m._meta?.['terminal-auth']).map((m: ObjectValue) => m.id));
    const methodId = CACHED_AUTH_METHODS[id]?.find(method => offered.has(method));
    if (!methodId) throw error;
    // A refused or unanswered cached login is still «signed out»: report the original answer.
    try { await process.request("authenticate", { methodId, _meta: { headless: true } }, 30_000); } catch { throw error; }
    return process.request("session/new", params);
  }
}

/** What a tool printed when the agent sends it only as raw output (stdout and stderr), not as content. */
function rawOutputText(raw: unknown): string {
  if (typeof raw === 'string') return raw;
  const output = object(raw);
  return [text(output.output) || text(output.stdout), text(output.stderr)].filter(Boolean).join('\n');
}

export class AcpHarness implements Harness {
  readonly codeGraphTools = true;
  readonly id: AcpHarnessConfig["id"];
  private readonly config: AcpHarnessConfig;
  constructor(config: AcpHarnessConfig) { this.config = config; this.id = config.id; }
  async probe(env: HostEnv, signal: AbortSignal): Promise<HarnessInfo> {
    const base = { id: this.id, label: HARNESS_LABELS[this.id], models: [], supportsSteering: this.id === "hermes" };
    let process: AcpProcess | undefined;
    let authMethods: HarnessInfo["authMethods"];
    const abort = () => { void process?.close(); };
    signal.addEventListener("abort", abort, { once: true });
    try {
      if (signal.aborted) throw Error("Probe cancelado");
      const hermesMethods = this.id === 'hermes' ? await hermesAuthMethods(this.config, env, signal) : [];
      if (hermesMethods.length) authMethods = hermesMethods;
      const connection = await connect(this.config, env, this.config.profileDir, signal);
      process = connection.process;
      if (signal.aborted) throw Error("Probe cancelado");
      authMethods ??= loginMethods(connection.initialized);
      const session = await newSession(process, connection.initialized, this.id, { cwd: resolve(this.config.profileDir), mcpServers: [] });
      const models = acpModels(session, this.id);
      return { ...base, authMethods, version: text(connection.initialized.agentInfo?.version), models, defaultModel: text(acpConfig(session, 'model')?.currentValue) || text(session.models?.currentModelId) || models[0]?.id,
        status: models.length ? "ready" : "error", detail: models.length ? "Catálogo declarado por el agente; turno real y cuota aún no comprobados." : "El agente no devolvió un catálogo de modelos. No se inventaron opciones." };
    } catch (error) {
      if (this.config.sharedRuntime && (error instanceof RpcError && /gateway.*(?:starting|deadline)/i.test(String(object(error.data).details)) || /tiempo agotado/i.test(String(error)))) {
        return { ...base, authMethods, status: 'error', probeFailure: 'transient', detail: 'Hermes está instalado, pero su servicio local todavía no respondió. Volvé a comprobar la conexión cuando termine de iniciar Hermes.' };
      }
      if (providerProbeFailure(error)) return { ...base, authMethods, status: 'error', probeFailure: 'transient', detail: 'La comprobación de modelos no respondió a tiempo o perdió la conexión. Volvé a comprobar cuando el proveedor esté disponible.' };
      return { ...base, authMethods, status: authError(error) ? "signed-out" : "error", detail: authError(error) ? (authMethods?.length ? "Conectá la cuenta en el perfil de Syka mediante el login oficial." : `Configurá el login oficial del agente en el perfil ${this.config.profileDir}; esta ruta requiere su terminal.`) : "No se pudo negociar ACP o descubrir modelos. Revisá ejecutable, versión y perfil configurados." };
    } finally { signal.removeEventListener("abort", abort); await process?.close(); }
  }
  async authenticate(env: HostEnv, methodId: string, signal: AbortSignal, hooks?: AuthHooks): Promise<void> {
    if (this.id === 'hermes' && HERMES_LOGIN_METHODS.some(method => method.id === methodId)) {
      if (await authenticateHermes(this.config, env, methodId, signal, hooks)) await advanceProfileScope(this.config.profileDir);
      return;
    }
    const { process, initialized } = await connect(this.config, env, this.config.profileDir, signal);
    const abort = () => { void process.close(); };
    signal.addEventListener("abort", abort, { once: true });
    try {
      if (signal.aborted) throw Error("Login cancelado");
      if (!loginMethods(initialized).some(m => m.id === methodId)) throw Error("Método de login no anunciado por este agente.");
      await process.request("authenticate", { methodId }, 180_000);
      await advanceProfileScope(this.config.profileDir);
    } finally { signal.removeEventListener("abort", abort); await process.close(); }
  }
  async open(options: OpenOptions): Promise<HarnessSession> {
    const { process, initialized } = await connect(this.config, options.env, options.cwd);
    const capabilities = object(initialized.agentCapabilities);
    let bridge: Awaited<ReturnType<typeof startEditorToolBridge>> | undefined;
    try {
      bridge = await startEditorToolBridge(options, undefined, 'brief');
      const mcpServers = await acpMcpServers([...(options.mcp ? [options.mcp] : []), { name: "syka_workspace", url: bridge.url }], object(capabilities.mcpCapabilities).http === true, this.config.profileDir);
      const profile = await profileScope(this.config.profileDir);
      const resume = options.resume && "acp" in options.resume ? options.resume.acp : undefined;
      // A saved agent session that cannot continue (another account or profile, an agent without
      // resume, a session the agent no longer holds) used to fail every later message of that chat.
      // As in Syka Code, the chat goes on in a new session; its history stays in Syka and the recent
      // part of it travels as context.
      let stale = options.resume && (!resume || resume.harness !== this.id || resume.profile !== profile || resume.version !== 1) ? 'pertenece a otra cuenta o perfil'
        : resume && capabilities.loadSession !== true ? 'este agente no retoma sesiones' : undefined;
      const session = new AcpSession(process, this.id, profile, options.emit, options.instructions, bridge.close, () => harnessTraceFor(options));
      let response: ObjectValue | undefined;
      if (resume && !stale) {
        try { response = await process.request("session/load", { cwd: options.cwd, mcpServers, sessionId: resume.sessionId }); }
        catch (error) { if (authError(error) || process.isClosed) throw error; stale = 'el agente ya no la tiene'; }
      }
      response ??= await newSession(process, initialized, this.id, { cwd: options.cwd, mcpServers });
      const continued = resume && !stale ? resume : undefined;
      session.initialize(continued?.sessionId ?? text(response.sessionId), response, options.model, continued?.instructionsHash, stale ? options.previousConversation : undefined);
      if (stale) options.emit({ type: 'item.completed', item: { id: newItemId('acp-notice'), kind: 'notice', level: 'info', text: `No se pudo retomar la sesión anterior del agente (${stale}). El chat sigue en una sesión nueva, con el historial reciente como contexto.` } });
      return session;
    } catch (error) { await process.close(); await bridge?.close(); throw error; }
  }
}

class AcpSession implements HarnessSession {
  get isClosed() { return this.closed || this.process.isClosed; }
  resume!: ResumeCursor;
  private sessionId = "";
  private metadata: ObjectValue = {};
  private emit: Emit;
  private box: QuestionBox;
  private active: Promise<TurnOutcome> | null = null;
  private promptActive = false;
  private promptCompletion?: { id: string; resolve(result: ObjectValue): void };
  private steeringAck: string | null = null;
  steer?: (text: string) => Promise<void>;
  private cancelled = false;
  private started = false;
  private closed = false;
  private chunks = new Map<string, Item>();
  private receivedOutput = false;
  private contextUsage?: ContextUsage;
  private selectedModel = '';
  // session/new and session/load may publish usage before their response is applied.
  private pendingContext = new Map<string, ContextUsage>();
  private process: AcpProcess;
  private harness: HarnessId;
  private profile: string;
  private instructions?: string;
  /** Recent local transcript for a session that replaced one the agent could not resume. */
  private history?: string;
  private closeBridge: () => Promise<void>;
  private trace: () => HarnessTurnTrace | undefined;
  constructor(process: AcpProcess, harness: HarnessId, profile: string, emit: Emit, instructions: string | undefined, closeBridge: () => Promise<void>, trace: () => HarnessTurnTrace | undefined) {
    this.process = process; this.harness = harness; this.profile = profile; this.instructions = instructions;
    if (harness === "hermes") this.steer = async guidance => {
      if (!this.active || !this.promptActive || this.cancelled || this.isClosed) throw Error("Hermes todavía no admite instrucciones en este turno.");
      this.steeringAck = "";
      try {
        await this.process.request("session/prompt", { sessionId: this.sessionId, prompt: [{ type: "text", text: `/steer ${guidance}` }] }, 30_000);
        if (!this.steeringAck.startsWith("⏩ Steer queued for the active turn:")) throw Error(this.steeringAck || "Hermes no confirmó la inserción en el turno activo.");
      } finally { this.steeringAck = null; }
    };
    this.closeBridge = closeBridge;
    this.trace = trace;
    this.emit = emit; this.box = new QuestionBox(e => this.emit(e));
    process.peer.onNotification = (method, params) => this.notification(method, object(params));
    process.peer.onRequest = (method, params) => this.request(method, object(params));
  }
  initialize(id: string, metadata: ObjectValue, model: string, previousInstructionsHash?: string, history?: string) {
    if (!id) throw Error("ACP no devolvió sessionId");
    this.sessionId = id; this.metadata = metadata; this.selectedModel = model; this.history = history;
    this.started = previousInstructionsHash === this.instructionsHash();
    this.resume = { acp: { version: 1, harness: this.harness, profile: this.profile, sessionId: id, ...(this.started ? {instructionsHash:previousInstructionsHash} : {}) } };
    const usage = this.pendingContext.get(id);
    this.pendingContext.clear();
    if (usage) this.publishContext(usage);
  }
  /** This turn's approval mode (Syka Code's composer); full access unless the composer says otherwise. */
  private approval: ApprovalPolicy = 'full';
  send(input: string, model: string, emit: Emit, effort?: string, fast?: boolean, approval?: ApprovalPolicy): Promise<TurnOutcome> {
    if (this.active || this.isClosed) return Promise.resolve({ status: "failed", error: "Sesión ocupada o cerrada." });
    if (fast) return Promise.resolve({ status: "failed", error: "Modo rápido no está negociado para esta ruta ACP." });
    this.emit = emit; this.cancelled = false; this.chunks.clear(); this.receivedOutput = false; this.approval = approval ?? 'full';
    this.active = this.run(input, model, effort).finally(() => { this.active = null; });
    return this.active;
  }
  private instructionsHash() { return createHash('sha256').update(this.instructions ?? '').digest('hex'); }
  private async setConfig(config: ObjectValue, value: string): Promise<void> {
    const response = await this.process.request('session/set_config_option', { sessionId: this.sessionId, configId: config.id, value });
    if (Array.isArray(response.configOptions)) this.metadata.configOptions = response.configOptions;
    const confirmed = Array.isArray(response.configOptions) ? response.configOptions.find(option => option?.id === config.id) : undefined;
    if (confirmed?.currentValue !== value) throw new AcpConfigurationError('El agente no confirmó la configuración solicitada. No se envió el turno.');
  }
  private async run(input: string, model: string, effort?: string): Promise<TurnOutcome> {
    try {
      if (!acpModels(this.metadata, this.harness).some(m => m.id === model)) throw new AcpConfigurationError("El modelo no está en el catálogo de esta sesión. Actualizá el selector.");
      const config = acpConfig(this.metadata, 'model');
      const currentModel = config?.currentValue ?? this.metadata.models?.currentModelId;
      this.selectedModel = model;
      if (currentModel !== model) this.contextUsage = undefined;
      if (config && config.currentValue !== model) await this.setConfig(config, model);
      else if (!config && this.metadata.models?.currentModelId !== model) {
        await this.process.request("session/set_model", { sessionId: this.sessionId, modelId: model });
        this.metadata.models.currentModelId = model;
      }
      if (this.cancelled) return { status: "interrupted" };
      if (effort) {
        // Re-read after switching model: ACP options may depend on that model.
        const thought = acpConfig(this.metadata, 'thought_level');
        if (!thought || !acpConfigValues(thought).some(option => option.value === effort)) throw new AcpConfigurationError('Ese nivel de razonamiento no está anunciado para el modelo seleccionado. No se envió el turno.');
        await this.setConfig(thought, effort);
      }
      if (this.cancelled) return { status: "interrupted" };
      // turn.started clears the previous snapshot. Restore only this model's
      // native window while waiting for the runtime's next occupancy update.
      if (this.contextUsage) this.publishContext(this.contextUsage);
      const preface = this.started ? '' : [this.instructions, this.history].filter(Boolean).join('\n\n');
      const prompt = preface ? `${preface}\n\nUser request:\n${input}` : input;
      const trace = this.trace();
      trace?.payload('acp', 'user', input);
      if (!this.started && this.instructions) trace?.payload('acp', 'instructions', this.instructions);
      trace?.instructions(!this.started && this.instructions ? 'sent' : 'confirmed_session');
      this.promptActive = true;
      const result = await this.prompt(prompt);
      trace?.payload('acp', 'wire_response', result);
      let tokens = tokenCounts(result.usage, 'acp');
      // Older Gemini ACP releases expose exact input/output under _meta.quota.
      if (!tokens) {
        const quota = object(object(result._meta).quota).token_count as { input_tokens?: number; output_tokens?: number } | undefined;
        if (Number.isSafeInteger(quota?.input_tokens) && Number.isSafeInteger(quota?.output_tokens) && quota!.input_tokens! >= 0 && quota!.output_tokens! >= 0) tokens = tokenCounts({ input_tokens: quota!.input_tokens, output_tokens: quota!.output_tokens, total_tokens: quota!.input_tokens! + quota!.output_tokens! }, 'agy');
      }
      if (tokens) this.emit({ type: 'usage.reported', usage: { sessionId: this.sessionId, kind: 'turn', measurementId: newItemId('acp-usage'), tokens, model } });
      const status = this.cancelled || result.stopReason === "cancelled" ? "interrupted" : result.stopReason === "end_turn" ? "completed" : "failed";
      if (status === 'completed' && !this.receivedOutput) return { status: 'failed', error: 'El agente terminó sin devolver texto ni herramientas. Revisá acceso al modelo, versión del CLI y conexión.' };
      if (status === 'completed') {
        this.started = true; this.history = undefined;
        if ('acp' in this.resume) this.resume.acp.instructionsHash = this.instructionsHash();
      }
      return { status, ...(status === "failed" ? { error: "El agente terminó sin completar el turno." } : {}) };
    } catch (error) {
      this.trace()?.error(error);
      const bridgeError = this.harness === 'gemini-web' ? geminiBridgeError(error) : undefined;
      return { status: this.cancelled ? "interrupted" : "failed", ...(!this.cancelled ? { error: bridgeError ?? (error instanceof AcpConfigurationError ? error.message : authError(error) ? "La cuenta requiere reconexión o no tiene acceso. No se cambió de proveedor." : acpFailureMessage(error)) } : {}) };
    } finally {
      this.promptActive = false;
      this.box.cancelAll();
      for (const item of this.chunks.values()) this.emit({ type: "item.completed", item });
      this.chunks.clear();
    }
  }
  private async prompt(text: string): Promise<ObjectValue> {
    const params: ObjectValue = { sessionId: this.sessionId, prompt: [{ type: 'text', text }] };
    this.trace()?.payload('acp', 'wire_request', params);
    if (this.harness !== 'grok') return this.process.request('session/prompt', params, 30 * 60_000);
    // Grok can finish through its native notification while leaving the RPC
    // open. Correlate the exact prompt so a late completion cannot end a new turn.
    const id = newItemId('grok-prompt'), abort = new AbortController();
    params._meta = { promptId: id, requestId: id };
    const completed = new Promise<ObjectValue>(resolve => { this.promptCompletion = { id, resolve }; });
    try { return await Promise.race([this.process.request('session/prompt', params, 30 * 60_000, abort.signal), completed]); }
    finally { this.promptCompletion = undefined; abort.abort(); }
  }
  private publishContext(usage: ContextUsage) {
    this.contextUsage = usage;
    const currentModel = acpConfig(this.metadata, 'model')?.currentValue ?? this.metadata.models?.currentModelId;
    if (currentModel === this.selectedModel) this.emit({ type: 'context.updated', usage });
  }
  private notification(method: string, params: ObjectValue) {
    if (method === '_x.ai/session/prompt_complete' && this.harness === 'grok' && this.promptActive && !this.cancelled && !this.isClosed
      && params.sessionId === this.sessionId && params.promptId === this.promptCompletion?.id && typeof params.promptId === 'string') {
      this.promptCompletion?.resolve({ stopReason: text(params.stopReason) || 'end_turn', ...(params.usage ? { usage: params.usage } : {}) });
      return;
    }
    if (method !== "session/update" || this.isClosed) return;
    const update = object(params.update);
    if (update.sessionUpdate === 'usage_update') {
      // ACP's used/size describe context occupancy, not billable totals or cost.
      if (!Number.isSafeInteger(update.used) || update.used < 0 || !Number.isSafeInteger(update.size) || update.size <= 0) return;
      const usage: ContextUsage = { usedTokens: update.used, maxTokens: update.size, ...(this.harness === 'hermes' ? { approximate: true } : {}) };
      const id = text(params.sessionId);
      if (!id) return;
      if (!this.sessionId) {
        if (!this.pendingContext.has(id) && this.pendingContext.size >= 8) this.pendingContext.delete(this.pendingContext.keys().next().value!);
        this.pendingContext.set(id, usage);
      } else if (id === this.sessionId) this.publishContext(usage);
      return;
    }
    if (params.sessionId !== this.sessionId) return;
    if (update.sessionUpdate === "config_option_update") { if (Array.isArray(update.configOptions)) this.metadata.configOptions = update.configOptions; return; }
    if (!this.active) return;
    if ((update.sessionUpdate === 'agent_message_chunk' && text(update.content?.text).trim()) || update.sessionUpdate === 'tool_call' || update.sessionUpdate === 'tool_call_update') this.receivedOutput = true;
    if (update.sessionUpdate === 'agent_thought_chunk') {
      // ACP thoughts are internal reasoning, not a provider-authored public
      // summary. Publish only activity, never the thought text or its deltas.
      if (!this.chunks.has('reasoning')) {
        const item: Item = { id: newItemId('acp'), kind: 'reasoning', text: '' };
        this.chunks.set('reasoning', item); this.emit({ type: 'item.started', item });
      }
      return;
    }
    if (update.sessionUpdate === "agent_message_chunk" || update.sessionUpdate === "agent_thought_chunk") {
      const delta = text(update.content?.text); if (!delta) return;
      if (this.steeringAck !== null && update.sessionUpdate === "agent_message_chunk" && /^(?:⏩ Steer queued for the active turn:|⚠️ Steer failed:|No active turn — queued for the next turn\.)/.test(delta)) {
        this.steeringAck = delta; return;
      }
      const kind: "assistant" | "reasoning" = update.sessionUpdate === "agent_message_chunk" ? "assistant" : "reasoning";
      const item: Item = this.chunks.get(kind) ?? { id: newItemId("acp"), kind, text: "" };
      if (!this.chunks.has(kind)) { this.chunks.set(kind, item); this.emit({ type: "item.started", item: { ...item } }); }
      if (item.kind === "assistant" || item.kind === "reasoning") { item.text += delta; this.emit({ type: "item.delta", itemId: item.id, text: delta }); }
    }
    if (update.sessionUpdate === "tool_call" || update.sessionUpdate === "tool_call_update") {
      const id = text(update.toolCallId); if (!id) return;
      const key = `tool:${id}`; const previous = this.chunks.get(key);
      const state = update.status === 'completed' ? 'done' : update.status === 'failed' ? 'failed' : 'running';
      this.trace()?.nativeTool(id, text(update.kind) || 'native_tool', 'acp', state, update.rawOutput ?? update.content, update.rawInput);
      if (state === 'failed') this.trace()?.error('Native tool failed');
      const item: Item = { id: previous?.id ?? newItemId("acp-tool"), kind: "tool", name: text(update.kind) || "tool", title: text(update.title) || (previous?.kind === "tool" ? previous.title : "Herramienta"),
        status: update.status === "completed" ? "done" : update.status === "failed" ? "failed" : "running",
        output: truncateDetail((Array.isArray(update.content) ? update.content : []).map(c => text(c.content?.text)).filter(Boolean).join("\n") || rawOutputText(update.rawOutput)) || (previous?.kind === "tool" ? previous.output : undefined) };
      this.chunks.set(key, item); this.emit({ type: previous ? "item.completed" : "item.started", item });
    }
  }
  private async request(method: string, params: ObjectValue): Promise<unknown> {
    if (method !== "session/request_permission") throw new RpcError({ code: -32601, message: "Client capability not advertised" });
    if (!this.active || this.cancelled || params.sessionId !== this.sessionId) return { outcome: { outcome: "cancelled" } };
    const options = (Array.isArray(params.options) ? params.options : []).filter(o => typeof o?.optionId === "string" && typeof o?.name === "string");
    if (!options.length) return { outcome: { outcome: "cancelled" } };
    // The approval mode decides, with the same rule as Claude and Codex: an allowed call takes the
    // agent's own allow option; one that needs the person shows the «Permiso» card with its options.
    const call = (params.toolCall ?? {}) as { kind?: unknown; title?: unknown; rawInput?: unknown; toolCallId?: unknown };
    const raw = (call.rawInput && typeof call.rawInput === 'object' ? call.rawInput : {}) as Record<string, unknown>;
    const kind = text(call.kind);
    const tool = kind === 'execute' ? 'Bash' : kind === 'edit' || kind === 'delete' || kind === 'move' ? 'Edit' : kind === 'fetch' ? 'WebFetch' : kind === 'read' || kind === 'search' || kind === 'think' ? 'Read' : `mcp__${this.harness}__${kind || 'tool'}`;
    // OpenCode keeps preferring «always» (its repeated requests then stop), as it did in full access.
    const allowOption = this.harness === 'opencode'
      ? options.find(option => option.kind === 'allow_always') ?? options.find(option => option.kind === 'allow_once')
      : options.find(option => option.kind === 'allow_once') ?? options.find(option => option.kind === 'allow_always');
    if (allowOption && approvalNeed(this.approval, tool, { command: typeof raw.command === 'string' ? raw.command : '' }) === 'allow') return { outcome: { outcome: 'selected', optionId: allowOption.optionId } };
    if (this.harness === 'opencode' && this.approval === 'full') {
      // ACP can still ask for an agent-specific permission (or a permission in
      // a resumed session). Select its protocol allow option, not its label.
      // Questions from Syka tools keep their separate interactive bridge.
      const allow = options.find(option => option.kind === 'allow_always') ?? options.find(option => option.kind === 'allow_once');
      return allow ? { outcome: { outcome: 'selected', optionId: allow.optionId } } : { outcome: { outcome: 'cancelled' } };
    }
    const asked = permissionQuestion(HARNESS_LABELS[this.harness], tool, raw);
    const answer = await this.box.ask([{ id: "permission", ...asked, context: asked.context ?? (text(call.title) || undefined), multiSelect: false, allowOther: false, secret: false,
      // The card shows the provider's own wording, allow options first; the answer maps back to its optionId.
      options: [...options].sort((a, b) => Number(!/^allow/.test(text(a.kind))) - Number(!/^allow/.test(text(b.kind)))).map(o => ({ label: o.name, description: o.optionId })) }]);
    const selected = typeof answer === "object" ? answer.answers.permission?.[0] : undefined;
    const chosen = options.find(o => o.optionId === selected) ?? options.find(o => o.name === selected);
    // Denied: the agent will not run it, so the step must not close as done with the turn.
    if (!chosen || /^reject/.test(text(chosen.kind))) this.denyTool(text(call.toolCallId), text(call.title));
    return chosen ? { outcome: { outcome: "selected", optionId: chosen.optionId } } : { outcome: { outcome: "cancelled" } };
  }
  private denyTool(toolCallId: string, title: string) {
    if (!toolCallId || this.isClosed) return;
    const key = `tool:${toolCallId}`, previous = this.chunks.get(key);
    const item: Item = { id: previous?.id ?? newItemId("acp-tool"), kind: "tool", name: previous?.kind === "tool" ? previous.name : "tool",
      title: (previous?.kind === "tool" ? previous.title : title) || "Herramienta", status: "failed", output: "Permiso denegado." };
    this.chunks.set(key, item); this.emit({ type: previous ? "item.completed" : "item.started", item });
  }
  respond(id: string, response: RequestResponse) { this.box.settle(id, response); }
  async interrupt() {
    this.cancelled = true; this.box.cancelAll();
    if (!this.active) return;
    this.process.peer.notify("session/cancel", { sessionId: this.sessionId });
    const timer = setTimeout(() => { this.closed = true; void this.process.close(); }, 3000);
    try { await this.active; } finally { clearTimeout(timer); }
  }
  async close() { this.closed = true; this.cancelled = true; this.box.cancelAll(); await this.process.close(); await this.closeBridge(); }
}
