import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';
import test from 'node:test';
import { withRust } from './rust-env.mjs';

const exe = process.platform === 'win32' ? 'cargo.exe' : 'cargo';
function folder(t) {
  const dir = mkdtempSync(join(tmpdir(), 'syka-rust-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}
function cargoIn(dir) { mkdirSync(dir, { recursive: true }); writeFileSync(join(dir, exe), ''); return dir; }

test('adds the rustup folder when PATH has no cargo', t => {
  const home = folder(t), bin = cargoIn(join(home, '.cargo', 'bin'));
  assert.equal(withRust({ Path: 'C:\\Tools' }, home).Path, [bin, 'C:\\Tools'].join(delimiter));
});

test('prefers CARGO_HOME and leaves a PATH that already has cargo alone', t => {
  const home = folder(t), custom = cargoIn(join(home, 'custom', 'bin'));
  cargoIn(join(home, '.cargo', 'bin'));
  assert.equal(withRust({ PATH: '', CARGO_HOME: join(home, 'custom') }, home).PATH, custom);
  assert.equal(withRust({ PATH: custom }, home).PATH, custom);
});

test('changes nothing when Rust is not installed', t => {
  assert.deepEqual(withRust({ PATH: 'C:\\Tools' }, folder(t)), { PATH: 'C:\\Tools' });
});
