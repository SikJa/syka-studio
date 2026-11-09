/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// The wire between the chat UI and the agent host: JSON text frames over a
// WebSocket. Browser-safe — nothing here knows about Node, Electron or where
// a project lives. The host owns all state; the UI is a view over a snapshot
// (`chats.open`) plus the events that follow it.

export type HarnessId = "claude" | "codex" | "antigravity" | "hermes" | "cursor" | "grok" | "muse" | "opencode" | "gemini-web" | "deepseek" | "pi";
export type HarnessPathConfig = { id: Exclude<HarnessId, "codex" | "gemini-web">; command: string; args?: string[] };
export type HarnessSettings = { configFile: string; profilesRoot: string; entries: HarnessPathConfig[] };

/** The single dropdown's value: which harness, and which of its models. */
/** How tool calls are approved, as Syka Code's composer: ask, approve the safe ones, accept edits, full access, the engine's own settings. */
export type ApprovalPolicy = 'ask' | 'autoReview' | 'acceptEdits' | 'full' | 'engineDefault';
/** Engines that can ask before acting: Claude's permission tool, Codex's approval requests, ACP's request_permission. */
export const APPROVAL_HARNESSES: readonly string[] = ['claude', 'codex', 'opencode', 'hermes', 'cursor', 'grok', 'deepseek'];

export type ModelRef = { harness: HarnessId; model: string; effort?: string; fast?: boolean; approval?: ApprovalPolicy };

export type HarnessStatus = "ready" | "not-installed" | "signed-out" | "error" | "checking";

/** Ephemeral login state. Never stored with chats, credentials or account tokens. */
export type ProviderAuthFlow = {
  id: string;
  phase: "preparing" | "waiting" | "verifying" | "connected" | "failed" | "cancelled";
  message: string;
  url?: string;
  userCode?: string;
  inputPrompt?: string;
  options?: { id: string; label: string }[];
  expiresAt?: number;
};

export type HarnessInfo = {
  supportsSteering?: boolean;
  id: HarnessId;
  /** "Claude Code" | "Codex" */
  label: string;
  status: HarnessStatus;
  /** e.g. "Run `codex login` in a terminal" */
  detail?: string;
  version?: string;
  models: { id: string; label: string; efforts?: string[]; defaultEffort?: string; supportsFast?: boolean }[];
  /** Display-only prior catalog after a transient probe failure; never implies readiness. */
  catalogSource?: "cache";
  probeFailure?: "transient";
  defaultModel?: string;
  /** Official login methods advertised by the configured program; no tokens. */
  authMethods?: { id: string; label: string }[];
  authFlow?: ProviderAuthFlow;
};

export type ChatStatus = "idle" | "running" | "waiting";

/** Native provider counters; cache/reasoning are breakdowns, never added to total. */
export type TokenCounts = {
  totalTokens: number;
  inputTokens?: number;
  outputTokens?: number;
  cachedInputTokens?: number;
  cacheWriteInputTokens?: number;
  reasoningOutputTokens?: number;
};
export type TokenUsageReport = {
  sessionId: string;
  kind: "cumulative" | "turn";
  /** Stable within a session, required for per-turn measurements. */
  measurementId?: string;
  tokens: TokenCounts;
  model?: string;
  /** A resumed conversation can contain previously untracked history. */
  historical?: boolean;
};
export type ProjectTokenUsage = {
  activity?: { chats: number; harnesses: HarnessId[] };
  projectId: string;
  tokens: TokenCounts;
  models: { harness: HarnessId; model: string; tokens: TokenCounts }[];
  trackedSince: number;
  updatedAt: number;
  /** Old chats and providers without counters are not represented as zero use. */
  coverage: "partial";
};

/** How much of the plan's usage is spent, per window (a 5-hour and a 7-day window for Claude). `resetsAt` is in seconds since the epoch. */
export type UsageLimits = { windows: { id: string; usedPercent: number; resetsAt?: number }[] };

/** Current context occupancy, separate from cumulative token accounting. */
export type ContextUsage = {
  usedTokens: number;
  maxTokens: number;
  /** Some runtimes estimate occupancy from history, prompts and tool schemas. */
  approximate?: boolean;
};

export type ChatSummary = {
  /** Last accepted selection for this chat, never the user's global draft default. */
  modelRef?: ModelRef;
  id: string;
  projectId: string;
  title: string;
  harness: HarnessId;
  model: string;
  /** `waiting` = a question needs the user. */
  status: ChatStatus;
  createdAt: number;
  updatedAt: number;
};

export type ToolStatus = "running" | "done" | "failed";

/** Inline base64 while a tool runs; in chat history `data` is empty and `ref` names the file in the chat's images folder. */
export type ToolImage = { mediaType: string; data: string; ref?: string };

export type Item = { createdAt?:number; completedAt?:number } & (
  | { id: string; kind: "user"; text: string; attachments?: string[] }
  | { id: string; kind: "assistant"; text: string; phase?: "commentary" | "final" }
  | { id: string; kind: "reasoning"; text: string; summary?: boolean }
  | { id: string; kind: "tool"; name: string; title: string; detail?: string; output?: string; images?: ToolImage[]; status: ToolStatus }
  | { id: string; kind: "question"; questions: Question[]; answers: Record<string, string[]> | null }
  | { id: string; kind: "notice"; level: "info" | "error"; text: string }
  /** The app's own offer, after a delivered video, to turn it into a recipe or feed its corrections back. */
  | { id: string; kind: "recipe"; mode: "crear" | "mejorar"; receta: { slug: string; nombre: string }; mejoras: string[]; ambitos?: ("formato" | "estilo" | "global" | null)[] });

export type ItemKind = Item["kind"];

export type TurnStatus = "completed" | "interrupted" | "failed";

export type QueuedMessage = { id: string; text: string; attachments: string[]; model: ModelRef };
export type MessageQueue = { messages: QueuedMessage[]; paused: boolean };

export type ChatEvent =
  | { type: "usage.reported"; usage: TokenUsageReport }
  | { type: "queue.updated"; queue: MessageQueue }
  | { type: "context.updated"; usage: ContextUsage }
  /** The provider says how much of the plan is spent; it arrives while a turn runs. */
  | { type: "limits.updated"; limits: UsageLimits }
  | { type: "turn.started"; turnId: string; model: string; user: Item }
  | { type: "item.started"; item: Item }
  /** Appends to an open assistant / reasoning item. */
  | { type: "item.delta"; itemId: string; text: string }
  /** The full, final item; replaces whatever was started under that id. */
  | { type: "item.completed"; item: Item }
  | { type: "turn.completed"; turnId: string; status: TurnStatus; error?: string }
  | { type: "request.opened"; request: PendingRequest }
  | { type: "request.resolved"; requestId: string; outcome: "answered" | "skipped" | "cancel" }
  | { type: "chat.updated"; chat: ChatSummary };

/** The only kind of request in v1. Tagged, so approvals can be added later without a protocol change. */
export type PendingRequest = { id: string; type: "question"; questions: Question[] };

export type Question = {
  /** Claude: the full question text (the SDK looks answers up by it); Codex: its id. */
  id: string;
  /** Short chip label, ≤ 12 chars. */
  header: string;
  question: string;
  /** Brief observed facts that frame this decision; not unverified claims. */
  context?: string;
  /** Suggested direction and evidence-based reason; never an automatic selection. */
  recommendation?: { label: string; reason: string };
  /** Empty = free text only. */
  options: { label: string; description: string }[];
  multiSelect: boolean;
  /** Claude: always; Codex: isOther. */
  allowOther: boolean;
  /** Codex isSecret → password field. */
  secret: boolean;
};

export type RequestResponse = { answers: Record<string, string[]>; attachments?: string[] } | "skip" | "cancel";

// ---------------------------------------------------------------------------
// Methods

/** Timings and sizes only: no prompts, transcripts, accounts or credentials. */
export type HostDiagnostics = {
  providers: { id: HarnessId; label: string; status: HarnessInfo['status']; models: number; checkedAt?: number; durationMs?: number; cached: boolean }[];
  chats: { count: number; historyBytes: number; imageBytes: number; inlineImageChats: number; largest: { title: string; historyBytes: number; imageBytes: number }[] };
};

export type ChatSnapshot = {
  queue?: MessageQueue;
  contextUsage?: ContextUsage;
  usageLimits?: UsageLimits;
  chat: ChatSummary;
  items: Item[];
  /** Events with `seq` at or below this are already in `items`. */
  seq: number;
  /** A question the harness is waiting on, so a late client can still answer it. */
  pending: PendingRequest | null;
};

export type MethodMap = {
  "projects.usage": { params: { projectIds: string[] }; result: ProjectTokenUsage[] };
  "queue.add": { params: { chatId: string; text: string; attachments?: string[]; model: ModelRef }; result: MessageQueue };
  "queue.remove": { params: { chatId: string; messageId: string }; result: MessageQueue };
  "queue.resume": { params: { chatId: string }; result: MessageQueue };
  "queue.redirect": { params: { chatId: string; messageId: string }; result: void };
  "turn.steer": { params: { chatId: string; text: string; attachments?: string[] }; result: void };
  "harnesses.list": { params: { refresh?: boolean; force?: boolean }; result: HarnessInfo[] };
  "harnesses.authenticate": { params: { harness: HarnessId; methodId: string }; result: void };
  "harnesses.auth.respond": { params: { harness: HarnessId; flowId: string; code: string }; result: void };
  "harnesses.auth.cancel": { params: { harness: HarnessId; flowId: string }; result: void };
  "harnesses.auth.methods": { params: { harness: HarnessId }; result: NonNullable<HarnessInfo['authMethods']> };
  "harnesses.settings": { params: Record<string, never>; result: HarnessSettings };
  "diagnostics": { params: Record<string, never>; result: HostDiagnostics };
  /** A short title from the provider's small model (Haiku, Luna…); null when none is available. */
  "titles.suggest": { params: { harness: HarnessId; text: string }; result: { title: string | null; model?: string } };
  "harnesses.configure": { params: HarnessPathConfig; result: HarnessSettings };
  "chats.create": {params:{projectId:string;cwd:string;model:ModelRef;title?:string};result:ChatSummary};
  "chats.list": { params: { projectId: string }; result: ChatSummary[] };
  "chats.open": { params: { chatId: string }; result: ChatSnapshot };
  "chats.close": { params: { chatId: string }; result: void };
  "chats.delete": { params: { chatId: string }; result: void };
  "turn.send": {
    params: {
      chatId?: string;
      projectId: string;
      cwd: string;
      text: string;
      attachments?: string[];
      model: ModelRef;
      /** Settings › General › Generación de títulos: false keeps the chat's name. */
      autoTitle?: boolean;
    };
    result: { chatId: string };
  };
  "turn.interrupt": { params: { chatId: string }; result: void };
  "request.respond": {
    params: { chatId: string; requestId: string; response: RequestResponse };
    result: void;
  };
};

export type Method = keyof MethodMap;
export type MethodParams<M extends Method> = MethodMap[M]["params"];
export type MethodResult<M extends Method> = MethodMap[M]["result"];

export type ErrorCode =
  | "bad-request"
  | "not-found"
  | "busy"
  | "harness-mismatch"
  | "harness-unavailable"
  | "no-request"
  | "internal";

export type HostError = { code: ErrorCode; message: string };

// ---------------------------------------------------------------------------
// Envelopes

export type ClientMsg = { t: "req"; id: string; method: Method; params: unknown };

export type HostMsg =
  | { t: "usage"; usage: ProjectTokenUsage }
  | { t: "res"; id: string; ok: true; data: unknown }
  | { t: "res"; id: string; ok: false; error: HostError }
  | { t: "event"; chatId: string; seq: number; event: ChatEvent }
  /** Pushed whenever the probes change. */
  | { t: "harnesses"; harnesses: HarnessInfo[] };

/** Title = first user message, whitespace-collapsed, truncated to 60 chars. */
export const TITLE_MAX = 60;

export function titleFor(text: string): string {
  // Pasted prompts often open with markup like <inputs>; it is not a name.
  const collapsed = text.replace(/<\/?[a-z][\w-]*[^>]*>/gi, " ").replace(/\s+/g, " ").trim();
  if (collapsed.length <= TITLE_MAX) return collapsed || "New chat";
  return collapsed.slice(0, TITLE_MAX - 1).trimEnd() + "…";
}

export const HARNESS_LABELS: Record<HarnessId, string> = {
  claude: "Claude Code",
  codex: "Codex",
  antigravity: "Gemini · Antigravity",
  hermes: "Hermes",
  deepseek: "DeepSeek Harness",
  pi: "Pi",
  cursor: "Cursor",
  grok: "Grok Build",
  muse: "Muse Code",
  opencode: "OpenCode",
  'gemini-web': "Gemini Web · Experimental",
};

// Only configured adapters are exposed by the host. Historical IDs remain readable.
// deepseek was missing here: its chats failed validation and Settings › Cuentas never listed it.
export const HARNESS_IDS: readonly HarnessId[] = ["codex", "antigravity", "claude", "hermes", "cursor", "grok", "muse", "opencode", "gemini-web", "deepseek", "pi"];

export function isHarnessId(value: unknown): value is HarnessId {
  return typeof value === "string" && HARNESS_IDS.includes(value as HarnessId);
}
