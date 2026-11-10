/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */
import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { delimiter, join } from 'node:path';

/**
 * rustup installs into ~/.cargo/bin and only new terminals see it on PATH.
 * Adds that folder (or CARGO_HOME/bin) to `env` when PATH has no cargo.
 */
export function withRust(env = process.env, home = homedir()) {
  const exe = process.platform === 'win32' ? 'cargo.exe' : 'cargo';
  const key = Object.keys(env).find(name => name.toUpperCase() === 'PATH') ?? 'PATH';
  const dirs = (env[key] ?? '').split(delimiter).filter(Boolean);
  if (dirs.some(dir => existsSync(join(dir, exe)))) return env;
  const bin = [env.CARGO_HOME && join(env.CARGO_HOME, 'bin'), join(home, '.cargo', 'bin')].find(dir => dir && existsSync(join(dir, exe)));
  if (bin) env[key] = [bin, ...dirs].join(delimiter);
  return env;
}
