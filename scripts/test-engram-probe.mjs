#!/usr/bin/env node
/**
 * Checks how the bootstrap tells a missing Engram from one Windows refuses to run.
 * Usage: node scripts/test-engram-probe.mjs
 */
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { classifyProbe } from '../hooks/lib/probe.mjs';
import { run } from '../hooks/run.mjs';

const cases = [
  ['missing executable', { error: { code: 'ENOENT' }, status: null }, 'missing'],
  ['launch rejected by the OS', { error: { code: 'EUNKNOWN' }, status: null }, 'blocked'],
  ['permission denied', { error: { code: 'EACCES' }, status: null }, 'blocked'],
  ['timeout', { error: { code: 'ETIMEDOUT' }, status: null }, 'blocked'],
  ['non-zero exit (git bash 126)', { status: 126, stdout: '' }, 'blocked'],
  ['runs, version 3', { status: 0, stdout: 'engram 3.7.2\n' }, 'ok'],
  ['runs, version 1', { status: 0, stdout: 'engram 1.20.0\n' }, 'old'],
  ['runs, no version printed', { status: 0, stdout: 'dev\n' }, 'ok'],
];
for (const [name, result, expected] of cases) {
  assert.equal(classifyProbe(result, 3), expected, name);
}

const dir = mkdtempSync(join(tmpdir(), 'rai-probe-'));
try {
  assert.equal(classifyProbe(run(join(dir, 'nope'), ['version']), 3), 'missing', 'real missing file');
  const fake = join(dir, process.platform === 'win32' ? 'engram.exe' : 'engram');
  writeFileSync(fake, 'not an executable');
  assert.equal(classifyProbe(run(fake, ['version']), 3), 'blocked', 'real file that cannot run');
} finally {
  rmSync(dir, { recursive: true, force: true });
}
console.log(`OK (${cases.length + 2} checks)`);
