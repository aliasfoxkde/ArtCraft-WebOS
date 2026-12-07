import assert from 'node:assert/strict';
import test from 'node:test';
import { semanticRows } from '../aegis-semantic.mjs';

const finding = (overrides = {}) => ({
  pattern: 'file-size-outlier',
  category: 'statistical-anomaly',
  severity: 'info',
  location: { file: 'src/example.jsx' },
  description: 'At 1100 lines, 4.6 standard deviations above the 174 line mean.',
  ...overrides,
});

test('ignores changing aggregate measurements while preserving statistical finding identity', () => {
  const before = semanticRows({ findings: [finding()] });
  const after = semanticRows({ findings: [finding({
    description: 'At 1100 lines, 4.6 standard deviations above the 175 line mean.',
  })] });
  assert.deepEqual(after, before);
  assert.deepEqual(
    semanticRows({ findings: [finding({ pattern: 'comment-ratio-outlier', description: 'Comment ratio is 6.1 SD above mean.' })] }),
    semanticRows({ findings: [finding({ pattern: 'comment-ratio-outlier', description: 'Comment ratio is 6.2 SD above mean.' })] }),
  );

  assert.notDeepEqual(semanticRows({ findings: [finding({ severity: 'medium' })] }), before);
  assert.notDeepEqual(semanticRows({ findings: [finding({ location: { file: 'src/other.jsx' } })] }), before);
  assert.notDeepEqual(semanticRows({ findings: [finding({ pattern: 'comment-ratio-outlier' })] }), before);
});

test('keeps ordinary finding descriptions part of the semantic baseline', () => {
  const first = finding({ pattern: 'unsafe-dom', category: 'web-security', severity: 'medium' });
  const changed = { ...first, description: 'A different security issue.' };
  assert.notDeepEqual(semanticRows({ findings: [first] }), semanticRows({ findings: [changed] }));
});
