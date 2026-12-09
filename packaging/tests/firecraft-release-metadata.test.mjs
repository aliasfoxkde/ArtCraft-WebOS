import test from 'node:test';
import assert from 'node:assert/strict';
import { parseFirecraftReleaseMetadata } from '../e2e/firecraft-release-metadata.js';

test('parses the upstream BUILD-INFO marker and source commit', () => {
  assert.deepEqual(parseFirecraftReleaseMetadata({
    buildInfo: 'FireCraft 0.3.18\nsource: 045fcc827b541608622713ff7d0b165e1d87c29e\n',
  }), {
    version: '0.3.18',
    commit: '045fcc827b541608622713ff7d0b165e1d87c29e',
  });
});

test('supports the previous JSON release marker during transitions', () => {
  assert.deepEqual(parseFirecraftReleaseMetadata({
    versionJson: '{"version":"0.3.16","commit":"49e1ebfa2d523ccc9c6d389b05535aa00b9ab988"}',
  }), {
    version: '0.3.16',
    commit: '49e1ebfa2d523ccc9c6d389b05535aa00b9ab988',
  });
});

test('rejects an HTML fallback instead of treating it as a deployed release', () => {
  assert.throws(() => parseFirecraftReleaseMetadata({
    buildInfo: '<!DOCTYPE html><title>FireCraft</title>',
  }), /release metadata/);
});

test('rejects malformed versions and source commits', () => {
  assert.throws(() => parseFirecraftReleaseMetadata({
    buildInfo: 'FireCraft latest\nsource: unknown',
  }), /release metadata/);
});
