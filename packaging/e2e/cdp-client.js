export function createCdpClient(socket, {
  getCurrentPhase = () => 'boot',
  onRuntimeError = () => {},
  commandTimeoutMs = 30000,
  setTimer = setTimeout,
  clearTimer = clearTimeout,
} = {}) {
  let nextId = 0;
  const pending = new Map();

  socket.onmessage = (event) => {
    const message = JSON.parse(event.data);
    if (message.method === 'Runtime.exceptionThrown') {
      onRuntimeError({
        phase: getCurrentPhase(),
        text: message.params?.exceptionDetails?.exception?.description || 'exception',
      });
    }
    if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') {
      onRuntimeError({
        phase: getCurrentPhase(),
        text: (message.params.args || []).map((arg) => arg.value ?? arg.description).join(' '),
      });
    }
    if (!message.id || !pending.has(message.id)) return;

    const request = pending.get(message.id);
    pending.delete(message.id);
    clearTimer(request.timer);
    if (message.error) request.reject(new Error(message.error.message));
    else request.resolve(message.result);
  };

  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    const id = ++nextId;
    const timer = setTimer(() => {
      pending.delete(id);
      reject(new Error(`CDP ${method} timed out after ${commandTimeoutMs / 1000} seconds`));
    }, commandTimeoutMs);
    pending.set(id, { resolve, reject, timer });
    socket.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
  });

  const waitForProtocolEvent = (method, timeoutMs = 8000) => new Promise((resolve, reject) => {
    const finish = (callback, value) => {
      clearTimer(timer);
      socket.removeEventListener('message', onMessage);
      callback(value);
    };
    const onMessage = (event) => {
      const message = JSON.parse(event.data);
      if (message.method === method) finish(resolve, message.params);
    };
    const timer = setTimer(
      () => finish(reject, new Error(`CDP event ${method} timed out`)),
      timeoutMs,
    );
    socket.addEventListener('message', onMessage);
  });

  return { send, waitForProtocolEvent };
}
