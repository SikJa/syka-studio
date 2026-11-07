/* What WebSearch.tsx takes from Syka Code's design system and thread helpers,
 * resolved for Syka Studio. `siteOf` is copied from Syka Code's
 * features/thread/sources.ts. Studio has no favicon service in its main
 * process: each site's own /favicon.ico is asked to that same site (no third
 * party in between); if it does not load, the card shows its lettered circle. */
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

/** A site's own icon; null for anything that is not a plain host name. */
export function faviconUrl(domain: string): string | null {
  return /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(domain) ? `https://${domain}/favicon.ico` : null;
}

export function useFavicon(domain: string): string | null | undefined {
  const [icon] = useState<string | null>(() => faviconUrl(domain));
  return icon;
}
