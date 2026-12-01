import { describe, it, expect } from 'vitest';
import { createCdpClient } from '../../packaging/e2e/cdp-client.js';

function createSocket() {
  const sent = [];
  const listeners = new Set();
  const socket = {
    onmessage: null,
    send: (data) => sent.push(JSON.parse(data)),
    addEventListener: (_type, listener) => listeners.add(listener),
    removeEventListener: (_type, listener) => listeners.delete(listener),
    dispatch: (message) => {
      const event = { data: JSON.stringify(message) };
      socket.onmessage?.(event);
      for (const listener of [...listeners]) listener(event);
    },
  };
  return { socket, sent, listeners };
}

describe('CDP client', () => {
  it('resolves a command from its correlated response', async () => {
    const { socket, sent } = createSocket();
    const client = createCdpClient(socket);

    const response = client.send('Page.enable');
    socket.dispatch({ id: sent[0].id, result: { enabled: true } });

    await expect(response).resolves.toEqual({ enabled: true });
    expect(sent[0]).toMatchObject({ method: 'Page.enable', params: {} });
  });

  it('rejects a command when Chromium returns a protocol error', async () => {
    const { socket, sent } = createSocket();
    const client = createCdpClient(socket);
    const response = client.send('Page.navigate');
    socket.dispatch({ id: sent[0].id, error: { message: 'invalid URL' } });

    await expect(response).rejects.toThrow('invalid URL');
  });

  it('resolves when the requested protocol event arrives', async () => {
    const { socket, listeners } = createSocket();
    const client = createCdpClient(socket);
    const event = client.waitForProtocolEvent('Page.loadEventFired');
    socket.dispatch({ method: 'Page.loadEventFired', params: { timestamp: 42 } });

    await expect(event).resolves.toEqual({ timestamp: 42 });
    expect(listeners.size).toBe(0);
  });

  it('attributes browser runtime errors to the active phase', () => {
    const runtimeErrors = [];
    const { socket } = createSocket();
    createCdpClient(socket, {
      getCurrentPhase: () => 'notes-reload',
      onRuntimeError: (error) => runtimeErrors.push(error),
    });
    socket.dispatch({
      method: 'Runtime.consoleAPICalled',
      params: { type: 'error', args: [{ value: 'save failed' }] },
    });
    socket.dispatch({
      method: 'Runtime.exceptionThrown',
      params: { exceptionDetails: { exception: { description: 'render failed' } } },
    });

    expect(runtimeErrors).toEqual([
      { phase: 'notes-reload', text: 'save failed' },
      { phase: 'notes-reload', text: 'render failed' },
    ]);
  });

  it('rejects a command when Chromium does not respond before the timeout', async () => {
    const { socket, sent } = createSocket();
    const client = createCdpClient(socket, { commandTimeoutMs: 5 });

    await expect(client.send('Page.enable')).rejects.toThrow('CDP Page.enable timed out');
    expect(sent).toHaveLength(1);
  });

  it('rejects a protocol event wait and removes its listener after timeout', async () => {
    const { socket, listeners } = createSocket();
    const client = createCdpClient(socket, { setTimer: setTimeout, clearTimer: clearTimeout });

    await expect(client.waitForProtocolEvent('Page.loadEventFired', 5))
      .rejects.toThrow('CDP event Page.loadEventFired timed out');
    expect(listeners.size).toBe(0);
  });
});
