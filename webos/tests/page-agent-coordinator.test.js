import { describe, expect, it, vi } from 'vitest';
import { createRunCoordinator } from '../src/apps/chat/pageAgentCoordinator.js';

describe('Page Agent task coordinator', () => {
  it('publishes active events, ignores post-stop callbacks, and keeps late results stopped', async () => {
    let resolveTask;
    let callbacks;
    const execute = vi.fn((_task, options) => {
      callbacks = options;
      return new Promise((resolve) => { resolveTask = resolve; });
    });
    const stop = vi.fn();
    const onStatusChange = vi.fn();
    const onActivity = vi.fn();
    const coordinator = createRunCoordinator({ runTask: execute, stop });

    const pending = coordinator.run('read this page', { model: 'local' }, { onStatusChange, onActivity });
    await Promise.resolve();
    callbacks.onStatusChange('thinking');
    callbacks.onActivity({ type: 'thinking' });
    expect(onStatusChange).toHaveBeenCalledWith('thinking');
    expect(onActivity).toHaveBeenCalledWith({ type: 'thinking' });

    expect(coordinator.stop()).toBe(true);
    callbacks.onStatusChange('completed');
    callbacks.onActivity({ type: 'executed' });
    resolveTask({ success: true, data: 'late result' });

    await expect(pending).resolves.toEqual({ status: 'stopped' });
    expect(stop).toHaveBeenCalledOnce();
    expect(onStatusChange).toHaveBeenCalledTimes(1);
    expect(onActivity).toHaveBeenCalledTimes(1);
    expect(coordinator.stop()).toBe(false);
  });

  it('returns completed and error outcomes without leaking provider exceptions', async () => {
    const execute = vi.fn()
      .mockResolvedValueOnce({ success: true, data: 'finished' })
      .mockRejectedValueOnce(new Error('provider unavailable'))
      .mockResolvedValueOnce({ success: true })
      .mockResolvedValueOnce({ success: false })
      .mockRejectedValueOnce({});
    const coordinator = createRunCoordinator({ runTask: execute, stop: vi.fn() });

    await expect(coordinator.run('task', {})).resolves.toEqual({ status: 'completed', result: 'finished' });
    await expect(coordinator.run('task', {})).resolves.toEqual({ status: 'error', error: 'provider unavailable' });
    await expect(coordinator.run('task', {})).resolves.toEqual({
      status: 'completed', result: 'The agent returned no text result.',
    });
    await expect(coordinator.run('task', {})).resolves.toEqual({
      status: 'error', result: 'The agent returned no text result.',
    });
    await expect(coordinator.run('task', {})).resolves.toEqual({ status: 'error', error: 'The browser task failed.' });
  });

  it('ignores a provider rejection after stop', async () => {
    let rejectTask;
    const coordinator = createRunCoordinator({
      runTask: () => new Promise((_resolve, reject) => { rejectTask = reject; }),
      stop: vi.fn(),
    });
    const pending = coordinator.run('task', {});
    await Promise.resolve();

    coordinator.stop();
    rejectTask(new Error('late provider error'));

    await expect(pending).resolves.toEqual({ status: 'stopped' });
  });

  it('keeps controls locked until a stopped execution settles', async () => {
    let resolveTask;
    const execute = vi.fn()
      .mockImplementationOnce(() => new Promise((resolve) => { resolveTask = resolve; }))
      .mockResolvedValueOnce({ success: true, data: 'finished' });
    const coordinator = createRunCoordinator({ runTask: execute, stop: vi.fn() });
    const pending = coordinator.run('task', {});

    expect(coordinator.run('overlapping task', {})).toBeNull();
    await Promise.resolve();
    expect(execute).toHaveBeenCalledOnce();

    coordinator.stop();
    resolveTask({ success: true, data: 'ignored' });
    await expect(pending).resolves.toEqual({ status: 'stopped' });
    await expect(coordinator.run('next task', {})).resolves.toEqual({ status: 'completed', result: 'finished' });
  });
});
