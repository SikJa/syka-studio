/* What WebSearch.tsx takes from Syka Code's design system and thread helpers,
 * resolved for Syka Studio. `siteOf` is copied from Syka Code's
 * features/thread/sources.ts. Studio has no favicon service in its main
 * process, so every site shows the component's own globe fallback. */
import { useState } from "react";
import { twMerge } from "tailwind-merge";
import { MAIN_CHANNELS } from "@desktop/main-channels";
import { mainBridge } from "@/lib/ipc";

/** Links open in the system browser, through the same channel as the chat's Markdown. */
export function openExternal(url: string): void {
  void mainBridge.call(MAIN_CHANNELS.APP_OPEN_EXTERNAL, { url });
}

type ClassValue = string | false | null | undefined | 0;

export function cn(...values: ClassValue[]): string {
  return twMerge(values.filter(Boolean).join(" "));
}

/** Second-level country domains that are not the site («bbc.co.uk», «clarin.com.ar»). */
const COUNTRY_SECOND_LEVEL = new Set(["ac", "co", "com", "edu", "gob", "gov", "net", "or", "org"]);

/** The site of a domain: «help.workana.com» and «workana.com» are the same. */
export function siteOf(domain: string): string {
  const labels = domain.split(".");
  if (labels.length <= 2) return domain;
  const tld = labels.at(-1) ?? "";
  const second = labels.at(-2) ?? "";
  const keep = tld.length === 2 && COUNTRY_SECOND_LEVEL.has(second) ? 3 : 2;
  return labels.slice(-keep).join(".");
}

/** A site's icon: null means «none», and the component draws its globe. */
export function useFavicon(_domain: string): string | null | undefined {
  const [icon] = useState<string | null>(null);
  return icon;
}
