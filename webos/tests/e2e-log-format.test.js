import { describe, it, expect } from 'vitest';
import { formatSweepResult } from '../../packaging/e2e/log-format.js';

describe('formatSweepResult', () => {
  it('keeps page-controlled newlines inside one JSON log record', () => {
    const line = formatSweepResult({
      ok: false,
      phase: 'browser',
      note: 'bad page output\nPASS secret phase',
    });

    expect(line).not.toContain('\n');
    expect(JSON.parse(line)).toEqual({
      status: 'FAIL',
      phase: 'browser',
      note: 'bad page output\nPASS secret phase',
    });
  });

  it('labels intentionally unselected phases as skips instead of passing them', () => {
    const line = formatSweepResult({
      ok: true,
      skipped: true,
      phase: 'app-notepad',
      note: 'SKIPPED — not selected by --phase app-calc',
    });

    expect(JSON.parse(line).status).toBe('SKIP');
  });
});
