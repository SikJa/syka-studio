/* MPL-2.0. Which tool calls need the person's OK, by approval mode (Syka Code's five modes). */
import type { ApprovalPolicy } from '../protocol';

export const APPROVAL_POLICIES: readonly ApprovalPolicy[] = ['ask', 'autoReview', 'acceptEdits', 'full', 'engineDefault'];

export function isApprovalPolicy(value: unknown): value is ApprovalPolicy {
  return typeof value === 'string' && (APPROVAL_POLICIES as readonly string[]).includes(value);
}

const READS = /^(Read|Glob|Grep|LS|TodoWrite|TodoRead|Task|ExitPlanMode|AskUserQuestion|ToolSearch)$/;
const EDITS = /^(Edit|MultiEdit|Write|NotebookEdit)$/;
const COMMANDS = /^(Bash|PowerShell|BashOutput|KillShell|KillBash)$/;
const WEB = /^(WebFetch|WebSearch)$/;
/** Syka's own tools: the editor's sources, renders and media, already scoped to the project. */
const SYKA = /^mcp__syka(_workspace)?__/;

/** Commands that delete, publish, rewrite history or pipe the network into a shell. */
const RISKY_COMMAND = /\b(rm|rmdir|del|erase|rd|Remove-Item|format|mkfs|shutdown|Restart-Computer|Stop-Computer|reg\s+delete|takeown|icacls|chmod\s+-R|chown\s+-R|git\s+(push|reset\s+--hard|clean\s+-[a-z]*f|checkout\s+--|rebase)|npm\s+publish|cargo\s+publish|Invoke-Expression|iex)\b|curl[^|\n]*\|\s*(sh|bash|pwsh|powershell)|wget[^|\n]*\|\s*(sh|bash)|>\s*\/dev\/sd|--force\b/i;

/** What a mode does with one tool call: run it, or ask the person first. */
export function approvalNeed(policy: ApprovalPolicy, toolName: string, input: Record<string, unknown> = {}): 'allow' | 'ask' {
  if (policy === 'full') return 'allow';
  if (READS.test(toolName) || SYKA.test(toolName)) return 'allow';
  // The engine's own settings already decided this call needs a decision.
  if (policy === 'engineDefault') return 'ask';
  const command = typeof input.command === 'string' ? input.command : '';
  if (policy === 'autoReview') {
    if (COMMANDS.test(toolName)) return RISKY_COMMAND.test(command) ? 'ask' : 'allow';
    // Another app's MCP tool can act outside the project.
    return /^mcp__/.test(toolName) ? 'ask' : 'allow';
  }
  if (policy === 'acceptEdits' && EDITS.test(toolName)) return 'allow';
  if (EDITS.test(toolName) || COMMANDS.test(toolName) || WEB.test(toolName) || /^mcp__/.test(toolName)) return 'ask';
  return 'ask';
}

/** One readable line for the card: what it wants to do and on what. */
export function approvalSummary(toolName: string, input: Record<string, unknown> = {}): string {
  const text = (key: string) => (typeof input[key] === 'string' ? (input[key] as string) : '');
  const detail = text('command') || text('file_path') || text('notebook_path') || text('url') || text('query') || text('path');
  const name = toolName.replace(/^mcp__([^_]+(?:_[^_]+)*?)__/, '$1 · ');
  const clipped = detail.length > 220 ? `${detail.slice(0, 219)}…` : detail;
  return clipped ? `${name}: ${clipped}` : name;
}
