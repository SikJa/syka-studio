/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";
import { toolJsonSchemas, tools } from "@diffusionstudio/dapi";
import { present, toCallToolResult, toErrorResult } from "./present";

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { GenericTool, ToolName } from "@diffusionstudio/dapi";

/** Runs one tool wherever it lives (main or renderer) and returns the handler's raw result. */
export type ToolRunner = (tool: GenericTool, args: unknown, signal: AbortSignal) => Promise<unknown>;

/**
 * Serves the whole catalog on an MCP session: every tool registered with the
 * SDK, which validates arguments against the zod schema and structured
 * content against the output schema, and a `tools/list` of our own.
 *
 * The list is ours because the SDK's converts the zod schemas to JSON Schema
 * draft-07, and the validators clients run reject that dialect — Claude Code
 * fails every call on the `outputSchema` before it reaches the app. What
 * clients get instead is the same schema in 2020-12 (see `toolJsonSchemas`);
 * `tools/call` and the validation behind it stay the SDK's.
 */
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
 * `lean` is the listing for the in-app chat: each tool with its whole description and bare parameters, and
 * without the shape of its answer, which a model does not need to call it and was two fifths of the listing.
 * Calls, validation and results are the same.
 */
export function serveCatalog(session: McpServer, run: ToolRunner, options: { inlineImages?: boolean; lean?: boolean } = {}): void {
  for (const tool of tools) {
    session.registerTool(
      tool.name,
      { title: tool.title, description: tool.description, inputSchema: tool.input, outputSchema: tool.output },
      async (args, extra) => {
        try {
          // Export is an agent tool too since 2026-11-10 (Sikora): the person asks in the chat and the
          // agent writes the file. Its description and the chat rules keep it to explicit requests.
          const result = await run(tool, args, extra.signal);
          return toCallToolResult(await present(tool.name as ToolName, args, result), options.inlineImages);
        } catch (error) {
          return toErrorResult(error);
        }
      },
    );
  }
  session.server.setRequestHandler(ListToolsRequestSchema, () => ({
    tools: tools.map((tool) => ({ name: tool.name, title: tool.title, description: tool.description,
      ...(options.lean ? { inputSchema: leanSchema(toolJsonSchemas(tool).inputSchema) } : toolJsonSchemas(tool)),
      ...(ALWAYS_LOADED.has(tool.name) ? { _meta: { 'anthropic/alwaysLoad': true } } : {}) })),
  }));
}

/** The verification loop every edit ends with; Claude Code would otherwise defer them behind its tool search. */
const ALWAYS_LOADED = new Set(['context', 'check', 'capture', 'gate']);
