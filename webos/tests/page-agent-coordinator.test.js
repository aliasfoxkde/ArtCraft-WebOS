import { describe, expect, it, vi } from 'vitest';
import { createRunCoordinator } from '../src/apps/chat/pageAgentCoordinator.js';

const allowed = { consented: true, connected: true, available: true };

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
    const coordinator = createRunCoordinator({ runTask: execute, stop, revokeAuthorization: vi.fn() });

    const pending = coordinator.run('read this page', { model: 'local' }, { onStatusChange, onActivity }, allowed);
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
    const coordinator = createRunCoordinator({ runTask: execute, stop: vi.fn(), revokeAuthorization: vi.fn() });

    await expect(coordinator.run('task', {}, {}, allowed)).resolves.toEqual({ status: 'completed', result: 'finished' });
    await expect(coordinator.run('task', {}, {}, allowed)).resolves.toEqual({ status: 'error', error: 'provider unavailable' });
    await expect(coordinator.run('task', {}, {}, allowed)).resolves.toEqual({
      status: 'completed', result: 'The agent returned no text result.',
    });
    await expect(coordinator.run('task', {}, {}, allowed)).resolves.toEqual({
      status: 'error', result: 'The agent returned no text result.',
    });
    await expect(coordinator.run('task', {}, {}, allowed)).resolves.toEqual({ status: 'error', error: 'The browser task failed.' });
  });

  it('ignores a provider rejection after stop', async () => {
    let rejectTask;
    const coordinator = createRunCoordinator({
      runTask: () => new Promise((_resolve, reject) => { rejectTask = reject; }),
      stop: vi.fn(),
      revokeAuthorization: vi.fn(),
    });
    const pending = coordinator.run('task', {}, {}, allowed);
    await Promise.resolve();

    coordinator.stop();
    rejectTask(new Error('late provider error'));

    await expect(pending).resolves.toEqual({ status: 'stopped' });
  });

  it('ignores callbacks from a settled run after a later run starts', async () => {
    let oldCallbacks;
    let resolveOld;
    const onStatusChange = vi.fn();
    const execute = vi.fn()
      .mockImplementationOnce((_task, callbacks) => {
        oldCallbacks = callbacks;
        return new Promise((resolve) => { resolveOld = resolve; });
      })
      .mockResolvedValueOnce({ success: true, data: 'new run' });
    const coordinator = createRunCoordinator({ runTask: execute, stop: vi.fn(), revokeAuthorization: vi.fn() });
    const oldRun = coordinator.run('old task', {}, {}, allowed);
    await Promise.resolve();
    coordinator.stop();
    resolveOld({ success: true, data: 'old result' });
    await expect(oldRun).resolves.toEqual({ status: 'stopped' });

    await expect(coordinator.run('new task', {}, { onStatusChange }, allowed))
      .resolves.toEqual({ status: 'completed', result: 'new run' });
    oldCallbacks.onStatusChange('late old status');
    expect(onStatusChange).not.toHaveBeenCalled();
  });

  it('keeps controls locked until a stopped execution settles', async () => {
    let resolveTask;
    const execute = vi.fn()
      .mockImplementationOnce(() => new Promise((resolve) => { resolveTask = resolve; }))
      .mockResolvedValueOnce({ success: true, data: 'finished' });
    const coordinator = createRunCoordinator({ runTask: execute, stop: vi.fn(), revokeAuthorization: vi.fn() });
    const pending = coordinator.run('task', {}, {}, allowed);

    expect(coordinator.run('overlapping task', {}, {}, allowed)).toBeNull();
    await Promise.resolve();
    expect(execute).toHaveBeenCalledOnce();

    coordinator.stop();
    resolveTask({ success: true, data: 'ignored' });
    await expect(pending).resolves.toEqual({ status: 'stopped' });
    await expect(coordinator.run('next task', {}, {}, allowed)).resolves.toEqual({ status: 'completed', result: 'finished' });
  });

  it('requires consent and an available connected extension before running a task', async () => {
    const execute = vi.fn();
    const coordinator = createRunCoordinator({ runTask: execute, stop: vi.fn(), revokeAuthorization: vi.fn() });

    await expect(coordinator.run('task', {}, {}, { consented: false, connected: true, available: true }))
      .resolves.toMatchObject({ status: 'error' });
    await expect(coordinator.run('task', {}, {}, { consented: true, connected: false, available: true }))
      .resolves.toMatchObject({ status: 'error' });
    await expect(coordinator.run('task', {}, {}, { consented: true, connected: true, available: false }))
      .resolves.toMatchObject({ status: 'error' });
    expect(execute).not.toHaveBeenCalled();
  });

  it('stops an active task before revoking extension authorization', async () => {
    let resolveTask;
    const order = [];
    const coordinator = createRunCoordinator({
      runTask: () => new Promise((resolve) => { resolveTask = resolve; }),
      stop: () => order.push('stop'),
      revokeAuthorization: () => order.push('revoke'),
    });
    const pending = coordinator.run('task', {}, {}, { consented: true, connected: true, available: true });
    await Promise.resolve();

    expect(coordinator.disconnect()).toBe(true);
    expect(order).toEqual(['stop', 'revoke']);
    resolveTask({ success: true, data: 'must be discarded' });
    await expect(pending).resolves.toEqual({ status: 'stopped' });
  });

  it('does not start a queued task when disconnected before invocation', async () => {
    const execute = vi.fn();
    const coordinator = createRunCoordinator({
      runTask: execute, stop: vi.fn(), revokeAuthorization: vi.fn(),
    });
    const pending = coordinator.run('task', {}, {}, allowed);

    expect(coordinator.disconnect()).toBe(true);
    await expect(pending).resolves.toEqual({ status: 'stopped' });
    expect(execute).not.toHaveBeenCalled();
  });

  it('revokes extension authorization when disconnecting while idle', () => {
    const revokeAuthorization = vi.fn();
    const coordinator = createRunCoordinator({
      runTask: vi.fn(), stop: vi.fn(), revokeAuthorization,
    });

    expect(coordinator.disconnect()).toBe(false);
    expect(revokeAuthorization).toHaveBeenCalledOnce();
  });
});
