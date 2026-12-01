export function formatSweepResult(result) {
  return JSON.stringify({
    status: result.skipped ? 'SKIP' : result.ok ? 'PASS' : 'FAIL',
    phase: String(result.phase),
    ...(result.note ? { note: String(result.note) } : {}),
  });
}
