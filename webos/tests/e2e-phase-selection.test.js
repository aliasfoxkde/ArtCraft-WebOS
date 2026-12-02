import { describe, expect, it } from 'vitest';
import { parseSweepArgs, shouldRunSweepPhase } from '../../packaging/e2e/phase-selection.js';

const knownPhases = ['boot-welcome', 'app-notepad', 'files-photos-roundtrip', 'persistence'];

describe('E2E sweep phase selection', () => {
  it('keeps the complete sweep as the default', () => {
    const selection = parseSweepArgs([], knownPhases);

    expect(selection).toEqual({ phase: null, help: false });
    expect(knownPhases.every((phase) => shouldRunSweepPhase(selection, phase))).toBe(true);
  });

  it('selects a named phase and keeps boot-welcome as its desktop prerequisite', () => {
    const selection = parseSweepArgs(['--phase', 'app-notepad'], knownPhases);

    expect(knownPhases.filter((phase) => shouldRunSweepPhase(selection, phase)))
      .toEqual(['boot-welcome', 'app-notepad']);
  });

  it('selects the Files-to-Photos byte round-trip as an isolated phase', () => {
    const selection = parseSweepArgs(['--phase', 'files-photos-roundtrip'], knownPhases);

    expect(knownPhases.filter((phase) => shouldRunSweepPhase(selection, phase)))
      .toEqual(['boot-welcome', 'files-photos-roundtrip']);
  });

  it('rejects missing and unknown phase names', () => {
    expect(() => parseSweepArgs(['--phase'], knownPhases)).toThrow('requires a phase name');
    expect(() => parseSweepArgs(['--phase', 'app-missing'], knownPhases))
      .toThrow('Unknown phase "app-missing"');
  });

  it('rejects extra and unsupported arguments', () => {
    expect(() => parseSweepArgs(['--phase', 'app-notepad', 'persistence'], knownPhases))
      .toThrow('Unexpected argument "persistence"');
    expect(() => parseSweepArgs(['--only', 'app-notepad'], knownPhases))
      .toThrow('Unknown option "--only"');
  });

  it('supports help without requiring a phase', () => {
    expect(parseSweepArgs(['--help'], knownPhases)).toEqual({ phase: null, help: true });
  });
});
