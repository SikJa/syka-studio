import { describe, expect, it } from "vitest";
import type { Item } from "@diffusionstudio/agent-chat";
import { liveLabel, reasoningStream, stepIcon, stepText, summaryLabel, turnDuration } from "./steps-model";

type Tool = Extract<Item, { kind: "tool" }>;
const tool = (id: string, name: string, title: string, status: Tool["status"] = "done", extra: Partial<Tool> = {}): Tool =>
  ({ id, kind: "tool", name, title, status, ...extra }) as Tool;

describe("steps model", () => {
  it("gives skills, MCP tools, web searches, reads, edits and commands their own icon", () => {
    expect(stepIcon(tool("a", "WebSearch", "Buscar referencias"))).toBe("globe");
    expect(stepIcon(tool("b", "Skill", "hyperframes"))).toBe("skill");
    expect(stepIcon(tool("c", "mcp__blender__execute_blender_code", "execute_blender_code"))).toBe("mcp");
    expect(stepIcon(tool("d", "mcp__syka__syka_read_reference", "syka_read_reference"))).toBe("file");
    expect(stepIcon(tool("e", "Edit", "index.tsx"))).toBe("edit");
    expect(stepIcon(tool("f", "Bash", "npm run build"))).toBe("terminal");
    expect(stepIcon(tool("g", "mcp__syka__syka_music_create", "syka_music_create"))).toBe("create");
  });

  it("says what it is doing while it works and what it did when it is done", () => {
    const items: Item[] = [
      tool("r", "Read", "Read", "done", { detail: "E:/p/index.tsx" }),
      tool("e1", "Edit", "Edit", "done", { detail: "E:/p/a.tsx" }),
      tool("e2", "Edit", "Edit", "done", { detail: "E:/p/b.tsx" }),
      tool("w", "WebSearch", "Buscar referencias", "running"),
    ];
    expect(liveLabel(items)).toBe("Buscando Buscar referencias");
    expect(summaryLabel(items.slice(0, 3))).toBe("Editó 2 archivos y leyó un archivo");
    expect(summaryLabel([])).toBe("Pensó");
    const music = tool("m", "mcp__syka__syka_music_create", "syka_music_create");
    expect(stepText(music)).toBe("Creó música");
    expect(summaryLabel([music, items[1]!])).toBe("Creó música y editó un archivo");
  });

  it("shows only public reasoning summaries, never private thought", () => {
    const lines = reasoningStream([
      { id: "p", kind: "reasoning", text: "Texto privado del modelo." },
      { id: "s", kind: "reasoning", text: "Reviso el proyecto. Después edito la escena.", summary: true },
      { id: "c", kind: "assistant", text: "Voy a leer el README.", phase: "commentary" },
      tool("t", "Read", "Read", "running", { detail: "README.md" }),
    ]);
    expect(lines.map(line => line.text)).toEqual(["Reviso el proyecto.", "Después edito la escena.", "Voy a leer el README.", "Leyendo README.md"]);
    expect(lines.at(-1)).toMatchObject({ kind: "step", icon: "file", running: true });
  });

  it("measures the turn from its first start to its last end", () => {
    expect(turnDuration([tool("a", "Read", "x", "done", { createdAt: 1000, completedAt: 4000 }), tool("b", "Edit", "y", "done", { createdAt: 2000, completedAt: 95_000 })])).toBe("2 min");
    expect(turnDuration([tool("a", "Read", "x")])).toBeNull();
  });
});

describe("plumbing", () => {
  it("leaves Claude's tool loading out of the steps", async () => {
    const { isStep } = await import("./steps-model");
    expect(isStep(tool("ts", "ToolSearch", "ToolSearch", "done", { detail: "select:WebSearch" }))).toBe(false);
    expect(isStep(tool("w", "WebSearch", "Buscar referencias"))).toBe(true);
  });
});
