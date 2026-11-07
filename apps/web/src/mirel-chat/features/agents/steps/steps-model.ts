/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// What the steps card says, after Syka Code's steps-card-model.ts
// (features/thread/steps), for Studio's simpler items: a tool has a name, a
// title, a detail and a status. Live, the last thing the agent said or is
// doing; done, what it did in one sentence; and the stream of public thought
// summaries, commentary and steps, each step with its icon. Studio adds two
// icons Syka Code does not have: skills and MCP tools.

import type { Item } from "@diffusionstudio/agent-chat";
import { isPlumbingTool, toolSubject, toolVerb } from "@/agent-chat/thinking-entries";

type Tool = Extract<Item, { kind: "tool" }>;

export type StepIcon = "terminal" | "file" | "search" | "folder" | "globe" | "edit" | "tool" | "skill" | "mcp" | "create";

export interface StreamLine {
  readonly id: string;
  readonly kind: "thought" | "said" | "step";
  readonly text: string;
  readonly icon: StepIcon | null;
  readonly running: boolean;
}

const LABEL_MAX = 90;
const STREAM_MAX = 80;

const isRunning = (item: Tool) => item.status === "running";

/** Which icon a tool gets: web, skill and other MCP servers first, then by what it does. */
export function stepIcon(item: Tool): StepIcon {
  const name = item.name, haystack = `${name} ${item.title}`;
  if (/web.?search|websearch|browse|fetch|url/i.test(haystack)) return "globe";
  if (/^skill$|skills?\b|syka_skill/i.test(name)) return "skill";
  // A tool from another MCP server (Blender, Playwright…): seeing that an MCP was used matters
  // more than its verb. Syka's own read, edit and render tools fall through to their verb.
  if (/^mcp__/.test(name) && !/^mcp__syka/.test(name)) return "mcp";
  if (generated(item)) return "create";
  if (/\b(grep|glob|search|find|buscar)\b/i.test(haystack)) return "search";
  if (/\b(ls|list_dir|directory|folder|carpeta)\b/i.test(haystack)) return "folder";
  if (/write|edit|patch|apply|create|update|source_/i.test(haystack)) return "edit";
  if (/read|inspect|capture|leer|resources|reference/i.test(haystack)) return "file";
  if (/shell|command|bash|exec|powershell|run\b/i.test(haystack)) return "terminal";
  return "tool";
}

/** What a media tool makes: music, sound effects, a voice, an image, a video or captions. */
const MEDIA: [RegExp, string][] = [
  [/music|song|musica/i, "música"], [/sfx|sound|efecto/i, "efectos de sonido"], [/voice|tts|speech|voz/i, "una voz"],
  [/image|imagen|picture/i, "una imagen"], [/video/i, "un video"], [/caption|subtit/i, "subtítulos"],
];
function generated(item: Tool): string | null {
  const bare = item.name.replace(/^mcp__[^_]+(?:_[^_]+)*?__/, "").replace(/^syka_/, "");
  if (!/(create|generate|make|compose|synth)/i.test(bare)) return null;
  return MEDIA.find(([pattern]) => pattern.test(bare))?.[1] ?? null;
}

/** A step in words: «Leyó index.tsx», «Buscando referencias de Golden River», «Creó música». */
export function stepText(item: Tool): string {
  const made = generated(item);
  if (made) return `${item.status === "running" ? "Creando" : item.status === "failed" ? "No pudo crear" : "Creó"} ${made}`;
  return `${toolVerb(item)} ${toolSubject(item)}`;
}

/** Steps that belong in the card: tools, except image generation (it has its own card). */
export function isStep(item: Item): item is Tool {
  return item.kind === "tool" && item.name !== "imageGeneration" && !isPlumbingTool(item);
}

function plainText(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]*)`/g, "$1")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[*_#>]+/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** The sentences of a text, without Markdown; «a.ts» or «v1.2» do not split one. */
export function sentencesOf(text: string): string[] {
  const plain = plainText(text);
  if (plain === "") return [];
  return plain.split(/(?<=[.!?…])\s+/).map(part => part.trim()).filter(part => part.length > 1);
}

function firstSentence(text: string): string {
  const plain = plainText(text);
  const end = plain.search(/[.!?…](\s|$)/);
  const sentence = end > 0 && end < LABEL_MAX ? plain.slice(0, end + 1) : plain;
  return sentence.length > LABEL_MAX ? `${sentence.slice(0, LABEL_MAX - 1).trimEnd()}…` : sentence;
}

/** Live: the last thing the agent said between tools, or what it is doing; null while it only thinks. */
export function liveLabel(items: readonly Item[]): string | null {
  for (let index = items.length - 1; index >= 0; index -= 1) {
    const item = items[index];
    if (!item) continue;
    if (item.kind === "assistant" && item.phase === "commentary") {
      if (item.text.trim() !== "") return firstSentence(item.text);
      continue;
    }
    if (item.kind === "reasoning") return null;
    if (isStep(item)) return stepText(item);
  }
  return null;
}

function counted(count: number, one: string, many: string): string {
  return count === 1 ? one : many.replace("{n}", String(count));
}

/**
 * Done: what it did in one sentence, the most important first: «Editó 2
 * archivos, leyó 3 y buscó en la web».
 */
export function summaryLabel(items: readonly Item[]): string {
  let edits = 0, reads = 0, commands = 0, searches = 0, skills = 0, mcp = 0, other = 0, failed = 0;
  const made: string[] = [];
  for (const item of items) {
    if (!isStep(item)) continue;
    if (item.status === "failed") { failed += 1; continue; }
    const icon = stepIcon(item);
    if (icon === "create") { const what = generated(item); if (what && !made.includes(what)) made.push(what); continue; }
    if (icon === "edit") edits += 1;
    else if (icon === "file" || icon === "folder" || icon === "search") reads += 1;
    else if (icon === "terminal") commands += 1;
    else if (icon === "globe") searches += 1;
    else if (icon === "skill") skills += 1;
    else if (icon === "mcp") mcp += 1;
    else other += 1;
  }
  const parts: string[] = [];
  if (made.length) parts.push(`creó ${made.length === 1 ? made[0] : `${made.slice(0, -1).join(", ")} y ${made.at(-1)}`}`);
  if (edits) parts.push(counted(edits, "editó un archivo", "editó {n} archivos"));
  if (reads) parts.push(counted(reads, "leyó un archivo", "leyó {n} archivos"));
  if (commands) parts.push(counted(commands, "corrió un comando", "corrió {n} comandos"));
  if (searches) parts.push("buscó en la web");
  if (skills) parts.push(counted(skills, "usó una skill", "usó {n} skills"));
  if (mcp) parts.push(counted(mcp, "usó una herramienta MCP", "usó {n} herramientas MCP"));
  if (other) parts.push(counted(other, "usó una herramienta", "usó {n} herramientas"));
  if (failed) parts.push(counted(failed, "un paso falló", "{n} pasos fallaron"));
  if (parts.length === 0) return "Pensó";
  const text = parts.length === 1 ? parts[0]! : `${parts.slice(0, -1).join(", ")} y ${parts.at(-1)}`;
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** How long the turn worked: «12 s», «3 min»; null when the items carry no times. */
export function turnDuration(items: readonly Item[]): string | null {
  const starts = items.map(item => item.createdAt).filter((at): at is number => typeof at === "number");
  const ends = items.map(item => item.completedAt ?? item.createdAt).filter((at): at is number => typeof at === "number");
  if (!starts.length || !ends.length) return null;
  const seconds = Math.max(1, Math.round((Math.max(...ends) - Math.min(...starts)) / 1000));
  if (seconds < 60) return `${seconds} s`;
  const minutes = Math.round(seconds / 60);
  return minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h ${minutes % 60} min`;
}

/**
 * The turn as one stream of lines, like Syka Code: the public thought
 * summaries, what the agent said between tools, and each step with its icon.
 * Private reasoning is never shown: only items the engine marked as a summary.
 */
export function reasoningStream(items: readonly Item[]): StreamLine[] {
  const lines: StreamLine[] = [];
  for (const item of items) {
    if (item.kind === "reasoning") {
      if (item.summary !== true) continue;
      sentencesOf(item.text).forEach((text, index) => lines.push({ id: `${item.id}:${index}`, kind: "thought", text, icon: null, running: false }));
    } else if (item.kind === "assistant" && item.phase === "commentary") {
      sentencesOf(item.text).slice(0, 3).forEach((text, index) => lines.push({ id: `${item.id}:${index}`, kind: "said", text, icon: null, running: false }));
    } else if (isStep(item)) {
      lines.push({ id: item.id, kind: "step", text: stepText(item), icon: stepIcon(item), running: isRunning(item) });
    }
  }
  return lines.slice(-STREAM_MAX);
}
