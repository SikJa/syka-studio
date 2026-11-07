/* MPL-2.0. How much of the plan's usage is left, as each provider reports it while a turn runs. */
import type { UsageLimits } from '../protocol';

const percent = (value: unknown, scale = 1) => (typeof value === 'number' && Number.isFinite(value) ? Math.min(100, Math.max(0, Math.round(value * scale))) : null);
const seconds = (value: unknown) => (typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : undefined);

/**
 * Claude Code's `rate_limit_event` carries `unifiedWindows` (`five_hour`, `seven_day`) with a
 * `utilization` between 0 and 1. Older builds give only the window that triggered the event.
 */
export function claudeLimits(info: unknown): UsageLimits | null {
  if (!info || typeof info !== 'object') return null;
  const value = info as Record<string, unknown>, windows: UsageLimits['windows'] = [];
  const unified = value.unifiedWindows;
  if (unified && typeof unified === 'object') {
    for (const [id, raw] of Object.entries(unified as Record<string, unknown>)) {
      if (!raw || typeof raw !== 'object') continue;
      const entry = raw as Record<string, unknown>, usedPercent = percent(entry.utilization, 100);
      if (usedPercent !== null) windows.push({ id, usedPercent, ...(seconds(entry.resetsAt) ? { resetsAt: seconds(entry.resetsAt) } : {}) });
    }
  }
  if (!windows.length && typeof value.rateLimitType === 'string') {
    const usedPercent = percent(value.utilization, 100);
    if (usedPercent !== null) windows.push({ id: value.rateLimitType, usedPercent, ...(seconds(value.resetsAt) ? { resetsAt: seconds(value.resetsAt) } : {}) });
  }
  return windows.length ? { windows } : null;
}

/** Codex's `account/rateLimits/updated`: `primary` and `secondary` windows with `usedPercent` from 0 to 100. */
export function codexLimits(rateLimits: unknown): UsageLimits | null {
  if (!rateLimits || typeof rateLimits !== 'object') return null;
  const value = rateLimits as Record<string, unknown>, windows: UsageLimits['windows'] = [];
  for (const id of ['primary', 'secondary'] as const) {
    const raw = value[id];
    if (!raw || typeof raw !== 'object') continue;
    const entry = raw as Record<string, unknown>, usedPercent = percent(entry.usedPercent);
    if (usedPercent !== null) windows.push({ id, usedPercent, ...(seconds(entry.resetsAt) ? { resetsAt: seconds(entry.resetsAt) } : {}) });
  }
  return windows.length ? { windows } : null;
}
