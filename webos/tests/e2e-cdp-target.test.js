import { describe, it, expect, vi } from 'vitest';
import { waitForPageTarget } from '../../packaging/e2e/targets.js';

describe('waitForPageTarget', () => {
  it('waits for Chromium to publish its page target', async () => {
    const target = { type: 'page', webSocketDebuggerUrl: 'ws://127.0.0.1/devtools/page/1' };
    const readTargets = vi.fn().mockResolvedValueOnce([]).mockResolvedValueOnce([target]);
    const wait = vi.fn().mockResolvedValue(undefined);

    await expect(waitForPageTarget(readTargets, { wait })).resolves.toBe(target);
    expect(readTargets).toHaveBeenCalledTimes(2);
    expect(wait).toHaveBeenCalledTimes(1);
  });
});
