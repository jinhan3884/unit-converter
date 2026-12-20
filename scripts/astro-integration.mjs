import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

export function qconvertBuildGate() {
  return {
    name: 'qconvert-build-gate',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        const root = process.cwd();
        const distDir = fileURLToPath(dir);
        const draft = process.env.QCONVERT_DRAFT === '1';
        const allowGaps = process.env.QCONVERT_ALLOW_GAPS === '1';

        // Draft builds carry a marker that the deploy workflow rejects.
        const markerPath = path.join(distDir, 'DRAFT_BUILD');
        if (draft) {
          writeFileSync(
            markerPath,
            `DRAFT_BUILD: local preview only. Do not deploy. Generated ${new Date().toISOString()}\n`,
            'utf8',
          );
        } else {
          rmSync(markerPath, { force: true });
        }

        // Build verification manifest emitted by src/pages/verify-manifest.json.ts.
        const manifestPath = path.join(distDir, 'verify-manifest.json');
        if (!existsSync(manifestPath)) {
          throw new Error('qconvert-build-gate: missing dist/verify-manifest.json');
        }
        const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));

        // Cloudflare Pages native redirects: every legacy pair URL that was not
        // published as a real page in this build redirects 301 to its category hub.
        // Trailing-slash URLs only: adding slashless variants would exceed the 2,000-row limit.
        const redirectLines = [];
        for (const pair of manifest.legacyPairs ?? []) {
          const rel = pair.path.replace(/^\/+/, '');
          const file = path.join(distDir, rel, 'index.html');
          if (!existsSync(file)) {
            redirectLines.push(`${pair.path} /${pair.category}/ 301`);
          }
        }
        writeFileSync(
          path.join(distDir, '_redirects'),
          redirectLines.length > 0 ? `${redirectLines.join('\n')}\n` : '',
          'utf8',
        );

        // Clean up any legacy manifest from earlier local builds.
        rmSync(path.join(root, '.astro/qconvert-build-manifest.json'), { force: true });

        // Run verification inside astro build so `astro build` alone is gated.
        const verifyScript = path.join(root, 'scripts/verify-build.mjs');
        const result = spawnSync(process.execPath, [verifyScript], {
          cwd: root,
          env: {
            ...process.env,
            QCONVERT_DRAFT: draft ? '1' : '0',
            QCONVERT_ALLOW_GAPS: allowGaps ? '1' : '0',
          },
          stdio: 'inherit',
        });
        if (result.status !== 0) {
          console.error(`qconvert-build-gate: verification failed (exit ${result.status ?? 'unknown'})`);
          process.exit(result.status ?? 1);
        }
      },
    },
  };
}
