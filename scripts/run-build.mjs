#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const astroCli = path.join(root, 'node_modules/astro/astro.js');
const args = new Set(process.argv.slice(2));
const draft = args.has('--draft');

const env = { ...process.env };
if (draft) env.QCONVERT_DRAFT = '1';

function run(scriptArgs) {
  const res = spawnSync(process.execPath, scriptArgs, { cwd: root, env, stdio: 'inherit' });
  if (res.status !== 0) process.exit(res.status ?? 1);
}

run([astroCli, 'build']);

const verifyArgs = [path.join(root, 'scripts/verify-build.mjs')];
if (draft) verifyArgs.push('--draft');
if (args.has('--allow-content-gaps')) verifyArgs.push('--allow-content-gaps');
run(verifyArgs);
