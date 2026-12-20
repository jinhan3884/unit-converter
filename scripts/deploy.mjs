#!/usr/bin/env node
/**
 * Local direct deploy to Cloudflare Pages with strict build gate.
 *
 * Usage:
 *   npm run deploy:check       # dry-run: steps 1-5 only
 *   npm run deploy             # full deploy (asks for confirmation; --yes to skip)
 *   npm run deploy -- --allow-dirty
 *
 * Steps:
 *   1. Reject if QCONVERT_DRAFT / QCONVERT_ALLOW_GAPS is set.
 *   2. Remove dist/
 *   3. npm run build (strict)
 *   4. Validate dist/DRAFT_BUILD absent, dist/_redirects present and <=2000 rows, dist/index.html present
 *   5. Print deploy summary; abort on dirty tracked worktree unless --allow-dirty
 *   6. Confirm `deploy to production? (y/N)` unless --yes (skipped in --dry-run)
 *   7. npx wrangler pages deploy dist --project-name=qconvert-app --branch=master ...
 */
import { existsSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createInterface } from 'node:readline/promises';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = new Set(process.argv.slice(2));
const dryRun = args.has('--dry-run');
const yes = args.has('--yes');
const allowDirty = args.has('--allow-dirty');

function fail(message) {
  console.error(`deploy: ${message}`);
  process.exit(1);
}

function runCapture(command, commandArgs, options = {}) {
  const res = spawnSync(command, commandArgs, {
    cwd: root,
    encoding: 'utf8',
    ...options,
  });
  if (res.status !== 0) {
    fail(`command failed (${res.status}): ${command} ${commandArgs.join(' ')}\n${res.stderr ?? ''}`);
  }
  return (res.stdout ?? '').trim();
}

function walkHtMl(dir) {
  let count = 0;
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) count += walkHtMl(full);
    else if (name.endsWith('.html')) count++;
  }
  return count;
}

// 1. Reject draft/gap flags.
const disallowedEnv = ['QCONVERT_DRAFT', 'QCONVERT_ALLOW_GAPS'].filter(
  (name) => process.env[name] !== undefined && process.env[name] !== '',
);
if (disallowedEnv.length > 0) {
  fail(`refusing to deploy with ${disallowedEnv.join(', ')} set (strict production build required)`);
}

// 2. Remove previous dist (including draft/dev artifacts).
const distDir = path.join(root, 'dist');
rmSync(distDir, { recursive: true, force: true });

// 3. Strict build.
const isWindows = process.platform === 'win32';
const buildEnv = { ...process.env };
delete buildEnv.QCONVERT_DRAFT;
delete buildEnv.QCONVERT_ALLOW_GAPS;
console.log('deploy: running strict build (npm run build)...');
let buildCmd = 'npm';
let buildArgs = ['run', 'build'];
if (isWindows) {
  // Launch npm via Node so arguments are never reinterpreted by cmd.exe.
  const npmCli = path.join(path.dirname(process.execPath), 'node_modules', 'npm', 'bin', 'npm-cli.js');
  if (!existsSync(npmCli)) fail(`npm CLI not found at ${npmCli}`);
  buildCmd = process.execPath;
  buildArgs = [npmCli, 'run', 'build'];
}
const buildRes = spawnSync(buildCmd, buildArgs, {
  cwd: root,
  stdio: 'inherit',
  env: buildEnv,
});
if (buildRes.error) console.error(buildRes.error);
if (buildRes.status !== 0) {
  fail(`strict build failed (exit ${buildRes.status ?? 'unknown'})`);
}

// 4. Post-build checks.
if (existsSync(path.join(distDir, 'DRAFT_BUILD'))) {
  fail('dist/DRAFT_BUILD exists — refusing to deploy a draft build');
}
const redirectsFile = path.join(distDir, '_redirects');
if (!existsSync(redirectsFile)) {
  fail('dist/_redirects is missing');
}
const redirectRows = readFileSync(redirectsFile, 'utf8')
  .split(/\r?\n/)
  .map((line) => line.trim())
  .filter((line) => line.length > 0 && !line.startsWith('#')).length;
if (redirectRows > 2000) {
  fail(`dist/_redirects has ${redirectRows} rows (limit 2000)`);
}
if (!existsSync(path.join(distDir, 'index.html'))) {
  fail('dist/index.html is missing');
}

// 5. Deploy summary + dirty check.
const pageCount = walkHtMl(distDir);
const git = (gitArgs) => runCapture('git', gitArgs);
const branch = git(['rev-parse', '--abbrev-ref', 'HEAD']);
const commitHash = git(['rev-parse', 'HEAD']);
const commitShort = git(['rev-parse', '--short', 'HEAD']);
const commitSubject = git(['log', '-1', '--format=%s']);
// Tracked uncommitted changes matter for deploy reproducibility; untracked work-order
// documents are not part of the build and are reported separately for visibility.
const trackedChanges = git(['status', '--porcelain', '--untracked-files=no']);
const untrackedCount = git(['status', '--porcelain', '--untracked-files=all'])
  .split(/\r?\n/)
  .filter((line) => line.startsWith('?? ')).length;

console.log('');
console.log('=== DEPLOY SUMMARY ===');
console.log(`pages (html): ${pageCount}`);
console.log(`_redirects rows: ${redirectRows}`);
console.log(`git branch: ${branch}`);
console.log(`git commit: ${commitShort} (${commitHash})`);
console.log(`git subject: ${commitSubject}`);
console.log(`uncommitted tracked changes: ${trackedChanges ? 'YES' : 'no'}`);
if (trackedChanges) console.log(trackedChanges);
console.log(`untracked files (not blocking): ${untrackedCount}`);
console.log('======================');

if (trackedChanges && !allowDirty) {
  fail('working tree has uncommitted tracked changes; commit them or pass --allow-dirty');
}
if (trackedChanges && allowDirty) {
  console.warn('deploy: WARNING — deploying with uncommitted tracked changes (--allow-dirty)');
}
if (dryRun) {
  console.log('deploy: --dry-run — skipping confirmation and upload.');
  process.exit(0);
}

// 6. Confirmation.
if (!yes) {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const answer = (await rl.question('deploy to production? (y/N) ')).trim();
  rl.close();
  if (!/^y(es)?$/i.test(answer)) {
    console.log('deploy: cancelled.');
    process.exit(0);
  }
}

// 7. Upload with wrangler (local CLI via Node avoids Windows shell argument splitting).
const wranglerCli = path.join(root, 'node_modules', 'wrangler', 'bin', 'wrangler.js');
if (!existsSync(wranglerCli)) {
  fail(`local wrangler CLI not found at ${wranglerCli}; run npm ci first`);
}
const deployArgs = [
  wranglerCli,
  'pages',
  'deploy',
  'dist',
  '--project-name=qconvert-app',
  '--branch=master',
  `--commit-hash=${commitHash}`,
  `--commit-message=${commitSubject}`,
];
console.log(`deploy: npx wrangler ${deployArgs.slice(1).join(' ')}`);
const deployRes = spawnSync(process.execPath, deployArgs, {
  cwd: root,
  stdio: 'inherit',
  env: buildEnv,
});
if (deployRes.error) console.error(deployRes.error);
if (deployRes.status !== 0) {
  fail(`wrangler pages deploy failed (exit ${deployRes.status ?? 'unknown'})`);
}
