/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */
import { createServer } from "node:http";
import { randomBytes } from "node:crypto";
import { SOURCE_TOOLS, SourceTools } from "./source-tools";
import { WORKSPACE_TOOLS, WorkspaceTools } from "./workspace-tools";
import { motionReviewPreviews, type motionReview } from './motion-review';
import type {ToolImage} from '../protocol';
import type { OpenOptions } from "./harness";
import { personalSkillsDir } from "./env";
import {USER_QUESTION_TOOL,parseUserQuestions,userQuestionResult} from './user-questions';
import { harnessTraceFor, registerTraceTools } from './harness-telemetry';

/**
 * Claude Code defers MCP tools behind its tool search; a deferred ask-user
 * tool is one the model forgets it has, so it stops consulting. These stay
 * loaded, as the core Codex keeps in deferTaskTools. Reading and editing files is not here: the
 * assistant does that with its own tools, and those edits enter the editor's shared Undo as well.
 */
export const ALWAYS_LOADED = new Set(['syka_ask_user', 'syka_task_guidance', 'syka_receta', 'syka_plan', 'syka_delivery']);

/** Reads a tool's full description and parameters when a brief listing left them out. */
export const TOOL_HELP_TOOL = {
  name: 'syka_tool_help',
  description: 'Full description and parameters of one Syka tool listed here in brief. Call it when a brief description or bare parameter names are not enough to use that tool well.',
  inputSchema: { type: 'object', properties: { name: { type: 'string' } }, required: ['name'], additionalProperties: false },
};

/** What a brief listing keeps of a description: its first sentence, which says what the tool is for. */
export function briefDescription(description: string): string {
  const first = /^.*?\.(?=\s|$)/s.exec(description)?.[0] ?? description;
  return `${first.length > 200 ? `${first.slice(0, 199)}…` : first} Details: syka_tool_help.`;
}

/** The same parameters, names, types and choices, without the prose that explains each one. */
export function leanSchema(schema: unknown): unknown {
  if (Array.isArray(schema)) return schema.map(leanSchema);
  if (!schema || typeof schema !== 'object') return schema;
  const lean: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(schema)) {
    // A property may itself be called "description": only a string under that key is prose.
    if (key === 'description' && typeof value === 'string') continue;
    lean[key] = leanSchema(value);
  }
  return lean;
}

/**
 * Listed complete even in a brief listing: measured with small free models, its first call failed every
 * time without the rule for the first look at a reference, which only its full description gives.
 */
const COMPLETE_IN_BRIEF = new Set(['syka_reference_video']);

/** Parameters this large are a document of their own: the brief listing leaves them to syka_tool_help. */
const LARGE_SCHEMA = 2000;

export function briefTool(tool: { name: string; description: string; inputSchema: unknown }) {
  const schema = leanSchema(tool.inputSchema);
  return JSON.stringify(schema).length > LARGE_SCHEMA
    ? { name: tool.name, description: `${briefDescription(tool.description)} Read its parameters there before calling.`, inputSchema: { type: 'object', additionalProperties: true } }
    : { name: tool.name, description: briefDescription(tool.description), inputSchema: schema };
}

/** Per-session MCP bridge for the same reversible source/workspace tools Codex uses.
 * The listing is brief for every assistant. Measured on 2026-11-11: no loss of accuracy, and less time even
 * where the assistant defers tools on its own; offering the tools as six families instead (one tool each,
 * the member chosen by a parameter) doubled the calls and was dropped. Every tool stays visible by
 * name and purpose, the core ones complete, and the rest with a one-sentence description and bare parameters, their details through syka_tool_help or
 * with the error of a wrong call. It works with any client, since it is only what tools/list returns.
 * Random loopback port and unguessable URL; never starts or contacts DAPI 3275.
 */
export async function startEditorToolBridge(options: OpenOptions, permission?: (args: unknown) => Promise<unknown>, requested: 'full' | 'brief' = 'brief') {
  // SYKA_TOOL_LISTING=full restores the complete listing, to compare on any assistant without rebuilding.
  const forced = process.env.SYKA_TOOL_LISTING;
  const listing = forced === 'full' || forced === 'brief' ? forced : requested;
  if (options.mcp) {
    const url = new URL(options.mcp.url);
    if (url.protocol !== "http:" || !["127.0.0.1", "localhost", "[::1]"].includes(url.hostname) || url.username || url.password) throw Error("El MCP del editor debe ser local.");
  }
  const source = new SourceTools(options.cwd, options.env.env.SYKA_REFERENCE_DOCS_DIR);
  const workspace = new WorkspaceTools(options.cwd, options.env.env.SYKA_REFERENCE_DOCS_DIR, personalSkillsDir(options.env.env), options.env.env.SYKA_RESOURCE_CONFIG, options.env.env.SYKA_CODE_GRAPH_ROOT, options.env.env, options.notify);
  const definitions: { name: string; description: string; inputSchema: unknown; _meta?: Record<string, unknown> }[] = [...(options.askUser?[USER_QUESTION_TOOL]:[]), ...SOURCE_TOOLS, ...WORKSPACE_TOOLS]
    .map(({ name, description, inputSchema }) => ({ name, description, inputSchema, ...(ALWAYS_LOADED.has(name) ? { _meta: { 'anthropic/alwaysLoad': true } } : {}) }));
  if (permission) definitions.push({ name: "permission", description: "Ask the user for a native Claude Code permission decision.", inputSchema: { type: "object", properties: { tool_name: { type: "string" }, input: { type: "object" } }, required: ["tool_name", "input"], additionalProperties: true } });
  registerTraceTools(definitions);
  const brief = new Set(listing === 'brief' ? definitions.filter(tool => !ALWAYS_LOADED.has(tool.name) && !COMPLETE_IN_BRIEF.has(tool.name) && tool.name !== 'permission').map(tool => tool.name) : []);
  const listed = brief.size ? [...definitions.map(tool => brief.has(tool.name) ? briefTool(tool) : tool), TOOL_HELP_TOOL] : definitions;
  const help = (name: unknown) => { const tool = definitions.find(t => t.name === name); if (!tool) throw Error(`Unknown tool. Listed: ${definitions.map(t => t.name).join(', ')}`); return { name: tool.name, description: tool.description, parameters: tool.inputSchema }; };
  const secretPath = `/mcp/${randomBytes(24).toString("hex")}`;
  const server = createServer(async (req, res) => {
    const trace = harnessTraceFor(options);
    if (req.url !== secretPath || req.headers.origin) { res.writeHead(403).end(); return; }
    if (req.method !== "POST") { res.writeHead(405).end(); return; }
    let body = "";
    req.setEncoding("utf8");
    try {
      for await (const chunk of req) { body += chunk.toString(); if (Buffer.byteLength(body) > 2_000_000) { res.writeHead(413).end(); return; } }
      const message = JSON.parse(body);
      if (message.id === undefined) { res.writeHead(202).end(); return; }
      if (message.method === 'tools/list' || message.method === 'tools/call') trace?.payload('mcp_workspace', 'wire_request', body);
      let result: unknown;
      switch (message.method) {
        case "initialize": result = { protocolVersion: ["2024-11-05", "2025-03-26", "2025-06-18"].includes(message.params?.protocolVersion) ? message.params.protocolVersion : "2025-03-26", capabilities: { tools: {} }, serverInfo: { name: "syka-workspace", version: "1.0.0" } }; break;
        case "ping": result = {}; break;
        case "tools/list": result = { tools: listed }; trace?.payload('mcp_workspace', 'schemas', result); break;
        case "tools/call": {
          const name = message.params?.name;
          if (brief.size && name === TOOL_HELP_TOOL.name) {
            try { result = { content: [{ type: 'text', text: JSON.stringify(help(message.params?.arguments?.name ?? message.params?.arguments?.tool)) }] }; }
            catch (error) { result = { isError: true, content: [{ type: 'text', text: (error as Error).message }] }; }
            break;
          }
          if (!definitions.some(t => t.name === name)) throw Error("Unknown tool");
          const finish = trace?.tool(name, 'mcp_workspace', message.params.arguments);
          try {
            const abandoned = new AbortController();
            res.once('close', () => { if (!res.writableFinished) abandoned.abort(); });
            const execute = async () => name==='syka_ask_user' && options.askUser ? userQuestionResult(await options.askUser(parseUserQuestions(message.params.arguments), abandoned.signal))
              : name === "permission" && permission ? await permission(message.params.arguments)
              : SOURCE_TOOLS.some(t => t.name === name) ? await source.call(name, message.params.arguments)
              : await workspace.call(name, message.params.arguments);
            const value = await (trace ? trace.run(execute) : execute());
            const evidence=name==='syka_reference_video'||name==='syka_video_watch'?value as {output:unknown;images?:ToolImage[]}:null;
            const previews = evidence?.images??(name === 'syka_motion_review' ? await motionReviewPreviews(value as Awaited<ReturnType<typeof motionReview>>) : []);
            result = { content: [{ type: "text", text: JSON.stringify(evidence?.output??value) }, ...previews.map(i => ({ type: 'image', mimeType: i.mediaType, data: i.data }))] };
            finish?.(result);
          } catch (error) {
            // A wrong call to a briefly listed tool gets what it was missing, so the next call can be right.
            const parameters = brief.has(name) ? `
Parameters of ${name}: ${JSON.stringify(help(name))}` : '';
            result = { isError: true, content: [{ type: "text", text: (error as Error).message + parameters }] }; trace?.error(error); finish?.(result, true);
          }
          break;
        }
        default: res.writeHead(200, { "Content-Type": "application/json" }).end(JSON.stringify({ jsonrpc: "2.0", id: message.id, error: { code: -32601, message: "Method not found" } })); return;
      }
      const response = JSON.stringify({ jsonrpc: "2.0", id: message.id, result });
      if (message.method === 'tools/call') trace?.payload('mcp_workspace', 'wire_response', response);
      res.writeHead(200, { "Content-Type": "application/json" }).end(response);
    } catch { res.writeHead(400).end(); }
  });
  await new Promise<void>((resolve, reject) => { server.once("error", reject); server.listen(0, "127.0.0.1", resolve); });
  const address = server.address();
  if (!address || typeof address === "string") throw Error("MCP bridge did not bind");
  return { url: `http://127.0.0.1:${address.port}${secretPath}`, close: async () => {await workspace.close();await new Promise<void>(resolve => { server.closeAllConnections(); server.close(() => resolve()); });} };
}
