import { describe, expect, it } from "vitest";
import type { Item } from "@diffusionstudio/agent-chat";
import { isWebItem, sourcesOf, webSearchState } from "./web-search-items";

const codex = JSON.stringify([
  { type: "text_result", domain: "planhidraulico.buenosaires.gob.ar", title: "Ríos, arroyos y cuencas | Plan Hidráulico", url: "https://planhidraulico.buenosaires.gob.ar/rios" },
  { type: "text_result", domain: "buenosaires.gob.ar", snippet: "x", url: "https://buenosaires.gob.ar/", title: "Buenos Aires Ciudad" },
]);

describe("web search items", () => {
  it("reads the sources of a Codex result list, with title before or after the url", () => {
    expect(sourcesOf(codex)).toEqual([
      { title: "Ríos, arroyos y cuencas | Plan Hidráulico", url: "https://planhidraulico.buenosaires.gob.ar/rios" },
      { title: "Buenos Aires Ciudad", url: "https://buenosaires.gob.ar/" },
    ]);
  });

  it("still reads the sources that fit when the output was trimmed", () => {
    expect(sourcesOf(codex.slice(0, codex.indexOf("Buenos Aires Ciudad") - 40)).map(source => source.url)).toEqual(["https://planhidraulico.buenosaires.gob.ar/rios"]);
  });

  it("reads Claude's links and keeps the query and the running state", () => {
    const items: Item[] = [
      { id: "w", kind: "tool", name: "WebSearch", title: "WebSearch", detail: "última versión de Node.js", status: "running",
        output: 'Links: [{"title":"Node.js — Download","url":"https://nodejs.org/en/download"}] y [Releases](https://github.com/nodejs/node/releases)' },
      { id: "r", kind: "tool", name: "Read", title: "Read", status: "done" },
    ];
    expect(items.map(isWebItem)).toEqual([true, false]);
    const state = webSearchState(items);
    expect(state).toMatchObject({ searching: true, query: "última versión de Node.js" });
    expect(state.sources.map(source => source.url)).toEqual(["https://nodejs.org/en/download", "https://github.com/nodejs/node/releases"]);
  });
});
