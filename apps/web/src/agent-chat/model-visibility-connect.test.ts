import { describe, expect, it } from 'vitest';
import type { HarnessInfo } from '@diffusionstudio/agent-chat';
import { newlyConnected } from './model-visibility';

const info = (id: HarnessInfo['id'], status: HarnessInfo['status']) => ({ id, label: id, status, models: [] }) as HarnessInfo;

describe('providers that get connected', () => {
  it('are noticed across «Comprobando…», but not on startup nor after a passing error', () => {
    const settled = new Map<HarnessInfo['id'], HarnessInfo['status']>();
    expect(newlyConnected(settled, [info('opencode', 'checking'), info('claude', 'ready'), info('cursor', 'error')])).toEqual([]);
    expect(newlyConnected(settled, [info('opencode', 'not-installed'), info('claude', 'ready'), info('cursor', 'error')])).toEqual([]);
    expect(newlyConnected(settled, [info('opencode', 'checking'), info('claude', 'ready'), info('cursor', 'checking')])).toEqual([]);
    expect(newlyConnected(settled, [info('opencode', 'ready'), info('claude', 'ready'), info('cursor', 'ready')]).map(i => i.id)).toEqual(['opencode']);
    expect(newlyConnected(settled, [info('opencode', 'ready')])).toEqual([]);
  });
});
