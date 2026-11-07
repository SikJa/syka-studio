import { describe, expect, it } from "vitest";
import type { Item } from "@diffusionstudio/agent-chat";
import { messageAnchorId, railMessages } from "./MessageRail";

describe("message rail", () => {
  it("has one entry per message of yours and per answer, without commentary or steps", () => {
    const items: Item[] = [
      { id: "u1", kind: "user", text: "Hacé una dona\nen Blender" },
      { id: "c1", kind: "assistant", text: "Voy a abrir Blender.", phase: "commentary" },
      { id: "t1", kind: "tool", name: "Bash", title: "Bash", status: "done" },
      { id: "a1", kind: "assistant", text: "## Listo\nLa **dona** tiene `glaseado` rosa.", phase: "final" },
    ];
    expect(railMessages(items)).toEqual([
      { id: "u1", role: "user", title: "Hacé una dona", excerpt: "en Blender" },
      { id: "a1", role: "agent", title: "Listo", excerpt: "La dona tiene glaseado rosa." },
    ]);
    expect(messageAnchorId("a1")).toBe("syka-msg-a1");
  });
});
