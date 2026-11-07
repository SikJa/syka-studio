import { describe, expect, it } from 'vitest';
import { claudeLimits, codexLimits } from '../src/host/usage-limits';
import { reduce, type Transcript } from '../src/reduce';

// A rate_limit_event as Claude Code 2.1.314 prints it with --output-format stream-json.
const claudeEvent = { status: 'allowed', resetsAt: 1793952000, rateLimitType: 'five_hour', overageStatus: 'rejected', isUsingOverage: false,
  unifiedWindows: { five_hour: { utilization: 0.23, resetsAt: 1793952000, status: 'allowed' }, seven_day: { utilization: 0.73, resetsAt: 1794045600, status: 'allowed' } } };

describe('plan usage from the providers', () => {
  it('reads both windows of a Claude rate_limit_event', () => {
    expect(claudeLimits(claudeEvent)).toEqual({ windows: [{ id: 'five_hour', usedPercent: 23, resetsAt: 1793952000 }, { id: 'seven_day', usedPercent: 73, resetsAt: 1794045600 }] });
  });
  it('falls back to the single window of an older event and keeps percentages inside 0 to 100', () => {
    expect(claudeLimits({ rateLimitType: 'five_hour', utilization: 1.4, resetsAt: 5 })).toEqual({ windows: [{ id: 'five_hour', usedPercent: 100, resetsAt: 5 }] });
    expect(claudeLimits({ rateLimitType: 'five_hour', utilization: -1 })).toEqual({ windows: [{ id: 'five_hour', usedPercent: 0 }] });
  });
  it('says nothing when there is no number to trust', () => {
    for (const info of [null, undefined, 'x', {}, { status: 'allowed' }, { unifiedWindows: { five_hour: { status: 'allowed' } } }, { unifiedWindows: { five_hour: { utilization: 'high' } } }]) expect(claudeLimits(info)).toBeNull();
  });
  it('reads the primary and secondary windows of Codex', () => {
    expect(codexLimits({ primary: { usedPercent: 42, windowDurationMins: 300, resetsAt: 1793952000 }, secondary: { usedPercent: 91, windowDurationMins: 10080, resetsAt: null }, credits: null }))
      .toEqual({ windows: [{ id: 'primary', usedPercent: 42, resetsAt: 1793952000 }, { id: 'secondary', usedPercent: 91 }] });
    expect(codexLimits({ primary: null, secondary: null })).toBeNull();
    expect(codexLimits(undefined)).toBeNull();
  });
  it('keeps the last usage in the transcript across turns', () => {
    const empty: Transcript = { items: [], pending: null, turnId: null, chat: null };
    const limits = claudeLimits(claudeEvent)!;
    const next = reduce(empty, { type: 'limits.updated', limits });
    expect(next.usageLimits).toEqual(limits);
    const turn = reduce(next, { type: 'turn.started', turnId: 't', model: 'm', user: { kind: 'user', id: 'u', text: 'hola' } });
    expect(turn.usageLimits).toEqual(limits);
  });
});
