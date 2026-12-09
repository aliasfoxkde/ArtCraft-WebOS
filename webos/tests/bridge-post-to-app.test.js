// postToApp: shell→app request/reply correlate.
import { describe, it, expect, vi } from 'vitest';
import { postToApp, resetPostToAppState } from '../src/os/bridge.js';

function makeFrame() {
  const src = 'https://app.example/game';
  const contentWindow = { postMessage: vi.fn() };
  const frame = { contentWindow, src };
  const fire = (data, source = 'firecraft', origin = new URL(src).origin, eventSource = contentWindow) => {
    const event = new MessageEvent('message', { data: { ...data, source }, origin });
    Object.defineProperty(event, 'source', { value: eventSource });
    window.dispatchEvent(event);
  };
  return { frame, contentWindow, fire };
}

describe('postToApp', () => {
  it('rejects a missing iframe', async () => {
    await expect(postToApp(null, { type: 'ping' }, 'firecraft')).rejects.toThrow('requires an iframe');
  });

  it('posts with requestId and resolves on matching ok reply', async () => {
    const { frame, contentWindow, fire } = makeFrame();
    let sentId;
    contentWindow.postMessage.mockImplementation((msg) => { sentId = msg.requestId; });
    const p = postToApp(frame, { type: 'ping' }, 'firecraft', 5000);
    expect(contentWindow.postMessage).toHaveBeenCalledWith(expect.objectContaining({ type: 'ping' }), 'https://app.example');
    fire({ requestId: sentId, ok: true, type: 'ready' });
    await expect(p).resolves.toMatchObject({ ok: true, type: 'ready' });
  });

  it('supports correlated responses for commands without a documented reply type', async () => {
    const { frame, contentWindow, fire } = makeFrame();
    let sentId;
    contentWindow.postMessage.mockImplementation((msg) => { sentId = msg.requestId; });
    const p = postToApp(frame, { type: 'futureCommand' }, 'firecraft', 5000);
    fire({ requestId: sentId, type: 'futureReply', ok: true });
    await expect(p).resolves.toMatchObject({ type: 'futureReply' });
  });

  it('accepts the documented FireCraft reply type when upstream omits requestId', async () => {
    const { frame, contentWindow, fire } = makeFrame();
    const p = postToApp(frame, { type: 'openDocument', bytes: [] }, 'firecraft', 5000);
    fire({ type: 'opened', ok: true });
    await expect(p).resolves.toMatchObject({ type: 'opened', ok: true });
    expect(contentWindow.postMessage).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'openDocument', requestId: expect.any(String) }),
      'https://app.example',
    );
  });

  it('does not accept an uncorrelated reply of the wrong type', async () => {
    const { frame, contentWindow, fire } = makeFrame();
    const p = postToApp(frame, { type: 'openDocument', bytes: [] }, 'firecraft', 5000);
    fire({ type: 'ready', ok: true });
    fire({ type: 'opened', ok: true });
    await expect(p).resolves.toMatchObject({ type: 'opened' });
    expect(contentWindow.postMessage).toHaveBeenCalledTimes(1);
  });

  it('serializes same-type uncorrelated requests to one iframe', async () => {
    const { frame, contentWindow, fire } = makeFrame();
    const first = postToApp(frame, { type: 'exportDocument', path: 'first' }, 'firecraft', 5000);
    const second = postToApp(frame, { type: 'exportDocument', path: 'second' }, 'firecraft', 5000);
    expect(contentWindow.postMessage).toHaveBeenCalledTimes(1);
    fire({ type: 'document', ok: true, bytes: [1] });
    await expect(first).resolves.toMatchObject({ bytes: [1] });
    await vi.waitFor(() => expect(contentWindow.postMessage).toHaveBeenCalledTimes(2));
    fire({ type: 'document', ok: true, bytes: [2] });
    await expect(second).resolves.toMatchObject({ bytes: [2] });
  });

  it('continues the queue after a valid app error reply', async () => {
    const { frame, contentWindow, fire } = makeFrame();
    const first = postToApp(frame, { type: 'openDocument', path: 'missing' }, 'firecraft', 5000);
    const second = postToApp(frame, { type: 'openDocument', path: 'next' }, 'firecraft', 5000);
    fire({ type: 'opened', ok: false, error: 'not found' });
    await expect(first).rejects.toThrow('not found');
    await vi.waitFor(() => expect(contentWindow.postMessage).toHaveBeenCalledTimes(2));
    fire({ type: 'opened', ok: true });
    await expect(second).resolves.toMatchObject({ type: 'opened', ok: true });
  });

  it('blocks stale uncorrelated replies after timeout until iframe reload', async () => {
    const { frame, contentWindow, fire } = makeFrame();
    const first = postToApp(frame, { type: 'exportDocument' }, 'firecraft', 10);
    const queued = postToApp(frame, { type: 'exportDocument' }, 'firecraft', 5000);
    await expect(first).rejects.toThrow('timeout');
    await expect(queued).rejects.toThrow('timeout');
    expect(contentWindow.postMessage).toHaveBeenCalledTimes(1);
    fire({ type: 'document', ok: true });
    await expect(postToApp(frame, { type: 'exportDocument' }, 'firecraft')).rejects.toThrow('reload the app');
    resetPostToAppState(frame);
    const afterReload = postToApp(frame, { type: 'exportDocument' }, 'firecraft', 5000);
    fire({ type: 'document', ok: true, bytes: [3] });
    await expect(afterReload).resolves.toMatchObject({ bytes: [3] });
  });

  it('cancels pending requests when the iframe reloads', async () => {
    const { frame, contentWindow, fire } = makeFrame();
    const pending = postToApp(frame, { type: 'openDocument' }, 'firecraft', 5000);
    const queued = postToApp(frame, { type: 'openDocument' }, 'firecraft', 5000);
    resetPostToAppState(frame);
    await expect(pending).rejects.toThrow('iframe reloaded');
    await expect(queued).rejects.toThrow('iframe reloaded');
    expect(contentWindow.postMessage).toHaveBeenCalledTimes(1);
    const afterReload = postToApp(frame, { type: 'openDocument' }, 'firecraft', 5000);
    await vi.waitFor(() => expect(contentWindow.postMessage).toHaveBeenCalledTimes(2));
    fire({ type: 'opened', ok: true });
    await expect(afterReload).resolves.toMatchObject({ type: 'opened', ok: true });
  });

  it('rejects on ok:false reply with error text', async () => {
    const { frame, contentWindow, fire } = makeFrame();
    let sentId;
    contentWindow.postMessage.mockImplementation((msg) => { sentId = msg.requestId; });
    const p = postToApp(frame, { type: 'openDocument', bytes: [] }, 'firecraft', 5000);
    fire({ requestId: sentId, ok: false, error: 'document not found' });
    await expect(p).rejects.toThrow('document not found');
  });

  it('rejects on timeout', async () => {
    const { frame } = makeFrame();
    const p = postToApp(frame, { type: 'exportDocument' }, 'firecraft', 50);
    await expect(p).rejects.toThrow('timeout');
  });

  it('ignores replies from other sources', async () => {
    const { frame, contentWindow, fire } = makeFrame();
    let sentId;
    contentWindow.postMessage.mockImplementation((msg) => { sentId = msg.requestId; });
    const p = postToApp(frame, { type: 'ping' }, 'firecraft', 5000);
    fire({ requestId: sentId, ok: true }, 'other-source');
    fire({ requestId: sentId, ok: true }, 'firecraft');
    await expect(p).resolves.toMatchObject({ ok: true });
  });

  it('ignores replies with wrong requestId', async () => {
    const { frame, contentWindow, fire } = makeFrame();
    let sentId;
    contentWindow.postMessage.mockImplementation((msg) => { sentId = msg.requestId; });
    const p = postToApp(frame, { type: 'ping' }, 'firecraft', 5000);
    fire({ requestId: 'wrong-id', ok: true }, 'firecraft');
    fire({ requestId: sentId, ok: true }, 'firecraft');
    await expect(p).resolves.toMatchObject({ ok: true });
  });
});
