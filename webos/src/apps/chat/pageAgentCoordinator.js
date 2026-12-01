const fallbackResult = 'The agent returned no text result.';
const fallbackError = 'The browser task failed.';

/* Own one Page Agent execution at a time. Callback delivery and late promise
   settlement are scoped to that run, so the panel only handles UI state. */
export function createRunCoordinator({ runTask, stop }) {
  let activeRun = null;

  const run = (task, config, callbacks = {}) => {
    if (activeRun) return null;
    const current = { stopped: false };
    activeRun = current;
    const isCurrent = () => activeRun === current && !current.stopped;
    const operation = Promise.resolve().then(() => runTask(task, {
      ...config,
      onStatusChange: (status) => {
        if (isCurrent()) callbacks.onStatusChange?.(status);
      },
      onActivity: (activity) => {
        if (isCurrent()) callbacks.onActivity?.(activity);
      },
    }));

    return operation.then((outcome) => {
      if (!isCurrent()) return { status: 'stopped' };
      return {
        status: outcome?.success ? 'completed' : 'error',
        result: typeof outcome?.data === 'string' ? outcome.data : fallbackResult,
      };
    }, (error) => {
      if (!isCurrent()) return { status: 'stopped' };
      return { status: 'error', error: error?.message || fallbackError };
    }).finally(() => {
      activeRun = null;
    });
  };

  const stopCurrent = () => {
    if (!activeRun || activeRun.stopped) return false;
    activeRun.stopped = true;
    try { stop(); } catch { /* the extension may have disconnected */ }
    return true;
  };

  return { run, stop: stopCurrent };
}
