// Hostile-navigation / data-non-disclosure regression tests for the FireCraft
// iframe bridge. The shell must never act on, or be driven by, a message whose
// event.origin doesn't match the embedded app's own URL — regardless of which
// window the event claims to come from — and must never send data-bearing
// messages to a wildcard/unknown origin.
import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, act, cleanup, fireEvent } from '@testing-library/react';
import { OSProvider } from '../src/os/state.jsx';
import EmbedFrame from '../src/shell/EmbedFrame.jsx';
import { postToApp, bridgeRequest } from '../src/os/bridge.js';

// db.js is faked so autosave/restore payload flows are under our control;
// bridge.js stays REAL — the origin pinning under test lives there.
vi.mock('../src/os/db.js', () => ({
  filePut: vi.fn(async () => undefined),
  fileGet: vi.fn(async () => null),
}));
import { fileGet, filePut } from '../src/os/db.js';

const ORIGIN = 'https://firecraft-web.pages.dev';
const EVIL = 'https://evil.example';
const APP = {
  id: 'firecraft', name: 'FireCraft', url: `${ORIGIN}/`,
  icon: 'icons/firecraft.svg', accent: '#aa5544', version: '1.0', embed: true,
};

describe('postToApp / bridgeRequest origin pinning', () => {
  it('postToApp refuses to send when the app origin is unknown', async () => {
    const sent = [];
    const contentWindow = {
      addEventListener: vi.fn(), removeEventListener: vi.fn(),
      postMessage: vi.fn((msg) => { sent.push(msg); }),
    };
    await expect(postToApp({ contentWindow }, { type: 'exportDocument' }, 'firecraft', ''))
      .rejects.toThrow(/unknown app origin/);
    await expect(postToApp({ contentWindow }, { type: 'exportDocument' }, 'firecraft', undefined))
      .rejects.toThrow(/unknown app origin/);
    expect(contentWindow.addEventListener).not.toHaveBeenCalled();
    expect(sent).toHaveLength(0);
  });

  it('postToApp ignores replies that arrive from a mismatched origin', async () => {
    vi.useFakeTimers();
    const handlers = {};
    const contentWindow = {
      addEventListener: (evt, h) => { handlers[evt] = h; },
      removeEventListener: (evt) => { delete handlers[evt]; },
      postMessage: vi.fn(),
    };
    const p = postToApp({ contentWindow }, { type: 'exportDocument' }, 'firecraft', ORIGIN, 1000);
    const sentId = contentWindow.postMessage.mock.calls[0][0].requestId;
    handlers.message({ data: { source: 'firecraft', requestId: sentId, ok: true }, origin: EVIL });
    const assertion = expect(p).rejects.toThrow(/timeout/);
    await vi.advanceTimersByTimeAsync(1100);
    await assertion;
    vi.useRealTimers();
  });

  it('bridgeRequest refuses to send when the host origin is unknown', async () => {
    const sent = [];
    const win = { postMessage: vi.fn((msg) => { sent.push(msg); }) };
    await expect(bridgeRequest(win, { type: 'webos:file-list' }, '', 50))
      .rejects.toThrow(/unknown host origin/);
    await expect(bridgeRequest(win, { type: 'webos:file-list' }, undefined, 50))
      .rejects.toThrow(/unknown host origin/);
    expect(sent).toHaveLength(0);
  });

  it('bridgeRequest ignores replies that arrive from a mismatched origin', async () => {
    vi.useFakeTimers();
    const win = { postMessage: vi.fn() };
    const p = bridgeRequest(win, { type: 'webos:file-list' }, ORIGIN, 1000);
    const sentId = win.postMessage.mock.calls[0][0].requestId;
    window.dispatchEvent(new MessageEvent('message', {
      origin: EVIL,
      data: { source: 'webos-host', requestId: sentId, ok: true, payload: {} },
    }));
    const assertion = expect(p).rejects.toThrow(/bridge timeout/);
    await vi.advanceTimersByTimeAsync(1100);
    await assertion;
    vi.useRealTimers();
  });
});

describe('EmbedFrame origin gate (hostile navigation)', () => {
  let postMessageSpy;

  beforeEach(() => {
    cleanup();
    document.body.innerHTML = '';
    localStorage.clear();
    vi.useFakeTimers();
    fileGet.mockReset().mockResolvedValue(null);
    filePut.mockReset().mockResolvedValue(undefined);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  function mountWithFrameSpy(props = {}) {
    const view = render(<OSProvider><EmbedFrame app={APP} {...props} /></OSProvider>);
    const frame = view.container.querySelector('iframe');
    postMessageSpy = vi.spyOn(frame.contentWindow, 'postMessage').mockImplementation(() => {});
    return { ...view, frame };
  }

  function fireMessage(frame, data, { origin = ORIGIN, sourceWindow = null } = {}) {
    const ev = new MessageEvent('message', { data, origin });
    Object.defineProperty(ev, 'source', { value: sourceWindow ?? frame.contentWindow });
    return ev;
  }

  async function flush() {
    await act(async () => { await Promise.resolve(); });
  }

  it('wrong-origin applied never drives autosave', async () => {
    const { frame } = mountWithFrameSpy();
    await act(async () => {
      fireEvent(window, fireMessage(frame, { source: 'firecraft', type: 'applied' }, { origin: EVIL }));
    });
    vi.advanceTimersByTime(1300);
    await flush();
    expect(postMessageSpy).not.toHaveBeenCalled();
    expect(filePut).not.toHaveBeenCalled();
  });

  it('forged ready with mismatched origin never sends document bytes', async () => {
    fileGet.mockResolvedValue({ blob: new Blob(['doc-bytes'], { type: 'image/png' }) });
    const { frame } = mountWithFrameSpy();
    await act(async () => {
      fireEvent(window, fireMessage(frame, { source: 'firecraft', type: 'ready' }, { origin: EVIL }));
    });
    await flush();
    expect(fileGet).not.toHaveBeenCalled();
    expect(postMessageSpy).not.toHaveBeenCalled();
  });

  it('wrong-origin exportPng is not delivered to onExportRequest', async () => {
    const onExportRequest = vi.fn();
    const { frame } = mountWithFrameSpy({ onExportRequest });
    await act(async () => {
      fireEvent(window, fireMessage(frame, { source: 'firecraft', type: 'exportPng' }, { origin: EVIL }));
    });
    await flush();
    expect(onExportRequest).not.toHaveBeenCalled();
  });

  it('wrong-origin bridge request is never served (no reply, no file handle)', async () => {
    const { frame } = mountWithFrameSpy();
    await act(async () => {
      fireEvent(window, fireMessage(frame, { source: 'webos-app', type: 'webos:file-list', requestId: 'r1' }, { origin: EVIL }));
    });
    await flush();
    expect(postMessageSpy).not.toHaveBeenCalled();
    expect(fileGet).not.toHaveBeenCalled();
  });

  it('a message from a different window (impostor source) is ignored', async () => {
    const { frame } = mountWithFrameSpy();
    const impostorWindow = {}; // a window this frame does not own
    await act(async () => {
      fireEvent(window, fireMessage(frame, { source: 'firecraft', type: 'applied' }, { origin: ORIGIN, sourceWindow: impostorWindow }));
    });
    vi.advanceTimersByTime(1300);
    await flush();
    expect(postMessageSpy).not.toHaveBeenCalled();
    expect(filePut).not.toHaveBeenCalled();
  });
});

describe('EmbedFrame origin gate (well-formed messages still work)', () => {
  let postMessageSpy;

  beforeEach(() => {
    cleanup();
    document.body.innerHTML = '';
    localStorage.clear();
    vi.useFakeTimers();
    fileGet.mockReset().mockResolvedValue(null);
    filePut.mockReset().mockResolvedValue(undefined);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  function mountWithFrameSpy(props = {}) {
    const view = render(<OSProvider><EmbedFrame app={APP} {...props} /></OSProvider>);
    const frame = view.container.querySelector('iframe');
    postMessageSpy = vi.spyOn(frame.contentWindow, 'postMessage').mockImplementation(() => {});
    return { ...view, frame };
  }

  function fireMessage(frame, data, { origin = ORIGIN } = {}) {
    const ev = new MessageEvent('message', { data, origin });
    Object.defineProperty(ev, 'source', { value: frame.contentWindow });
    return ev;
  }

  async function replyOnFrame(frame, requestId, payload, origin = ORIGIN) {
    await act(async () => {
      frame.contentWindow.dispatchEvent(new MessageEvent('message', {
        origin,
        data: { source: 'firecraft', requestId, ...payload },
      }));
    });
  }

  async function flush() {
    await act(async () => { await Promise.resolve(); });
  }

  it('applied with the correct origin drives autosave and onMessage', async () => {
    const onMessage = vi.fn();
    const { frame } = mountWithFrameSpy({ onMessage });
    await act(async () => {
      fireEvent(window, fireMessage(frame, { source: 'firecraft', type: 'applied' }));
    });
    await vi.advanceTimersByTimeAsync(1300);
    expect(postMessageSpy).toHaveBeenCalledTimes(1);
    const sent = postMessageSpy.mock.calls[0][0];
    expect(sent.type).toBe('exportDocument');
    await replyOnFrame(frame, sent.requestId, { ok: true, bytes: new Uint8Array([0x89, 0x50]) });
    await flush();
    expect(onMessage).toHaveBeenCalledTimes(1);
    expect(filePut).toHaveBeenCalledWith(
      '/Apps/firecraft/autosave.fw.png',
      expect.objectContaining({ type: 'image/png' }),
      'image/png'
    );
  });

  it('ready with the correct origin restores and delivers document bytes', async () => {
    const blobBytes = new Uint8Array([1, 2, 3]);
    fileGet.mockResolvedValue({ blob: new Blob([blobBytes], { type: 'image/png' }) });
    const { frame } = mountWithFrameSpy();
    await act(async () => {
      fireEvent(window, fireMessage(frame, { source: 'firecraft', type: 'ready' }));
    });
    await flush();
    expect(postMessageSpy).toHaveBeenCalledTimes(1);
    const sent = postMessageSpy.mock.calls[0][0];
    expect(sent.type).toBe('openDocument');
    expect(sent.bytes).toBeInstanceOf(ArrayBuffer);
  });

  it('exportPng with the correct origin delivers bytes to onExportRequest', async () => {
    const onExportRequest = vi.fn();
    const { frame } = mountWithFrameSpy({ onExportRequest });
    await act(async () => {
      fireEvent(window, fireMessage(frame, { source: 'firecraft', type: 'exportPng' }));
    });
    await flush();
    expect(postMessageSpy).toHaveBeenCalledTimes(1);
    const sent = postMessageSpy.mock.calls[0][0];
    expect(sent.type).toBe('exportPng');
    await replyOnFrame(frame, sent.requestId, { ok: true, bytes: new ArrayBuffer(8) });
    await flush();
    expect(onExportRequest).toHaveBeenCalledWith(expect.anything());
  });
});
