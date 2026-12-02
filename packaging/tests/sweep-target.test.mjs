import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveSweepTarget } from '../e2e/sweep-target.js';

test('the sweep defaults to the local Vite preview', () => {
  assert.deepEqual(resolveSweepTarget({ port: 4219 }), {
    mode: 'local',
    baseUrl: 'http://127.0.0.1:4219',
  });
});

test('the sweep accepts an HTTP(S) site origin for remote smoke runs', () => {
  assert.deepEqual(resolveSweepTarget({ baseUrl: 'https://webos.example.test/' }), {
    mode: 'remote',
    baseUrl: 'https://webos.example.test',
  });
});

test('the sweep rejects remote URLs with non-HTTP protocols or paths', () => {
  assert.throws(() => resolveSweepTarget({ baseUrl: 'file:///tmp/webos' }), /HTTP or HTTPS origin/);
  assert.throws(() => resolveSweepTarget({ baseUrl: 'https://webos.example.test/app' }), /HTTP or HTTPS origin/);
});
