import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const SITE = 'https://qconvert.app';

function stubHtml(category) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta http-equiv="refresh" content="0; url=/${category}/">
<link rel="canonical" href="${SITE}/${category}/">
<meta name="robots" content="noindex">
<title>Redirecting to ${category} conversions</title>
</head>
<body>
<p><a href="/${category}/">Continue to ${category} conversions</a></p>
</body>
</html>
`;
}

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

        // Generate minimal redirect stubs for every legacy pair URL that was not
        // published as a real page in this build (includes unreviewed featured pairs).
        const legacyStatus = [];
        for (const pair of manifest.legacyPairs ?? []) {
          const rel = pair.path.replace(/^\/+/, '');
          const file = path.join(distDir, rel, 'index.html');
          if (existsSync(file)) {
            legacyStatus.push({ path: pair.path, category: pair.category, status: 'published' });
          } else {
            mkdirSync(path.dirname(file), { recursive: true });
            writeFileSync(file, stubHtml(pair.category), 'utf8');
            legacyStatus.push({ path: pair.path, category: pair.category, status: 'stub' });
          }
        }

        // Persist actual publish state outside dist for optional CSV generation
        // (scripts/gen-redirects.mjs) after verify deletes dist/verify-manifest.json.
        const buildManifest = {
          generatedAt: new Date().toISOString(),
          draft,
          legacyPairs: legacyStatus,
          publishedPairs: legacyStatus.filter((p) => p.status === 'published').length,
          stubPairs: legacyStatus.filter((p) => p.status === 'stub').length,
        };
        const cacheDir = path.join(root, '.astro');
        mkdirSync(cacheDir, { recursive: true });
        writeFileSync(
          path.join(cacheDir, 'qconvert-build-manifest.json'),
          JSON.stringify(buildManifest, null, 2),
          'utf8',
        );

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
