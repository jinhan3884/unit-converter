#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const astroCli = path.join(root, 'node_modules/astro/astro.js');
const args = new Set(process.argv.slice(2));
const draft = args.has('--draft');
const dev = args.has('--dev');

const env = {
  ...process.env,
  QCONVERT_DRAFT: draft ? '1' : '0',
  // `build:draft` keeps the Phase 1 behavior of allowing unreviewed content gaps.
  QCONVERT_ALLOW_GAPS: draft || dev ? '1' : '0',
};

const res = spawnSync(process.execPath, [astroCli, 'build'], {
  cwd: root,
  env,
  stdio: 'inherit',
});
process.exit(res.status ?? 1);
