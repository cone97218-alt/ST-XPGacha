import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');

const MODULE_ORDER = [
  'src/host.js',
  'src/store.js',
  'src/hot-reload.js',
  'src/ui/icons.js',
  'src/ui/styles.js',
  'src/ui/modal-dialogs.js',
  'src/ui/panel.js',
  'src/entry.js',
  'src/index.js',
];

function stripEsmSyntax(code) {
  return code
    .replace(/^\s*import\s+[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, '')
    .replace(/^export\s+(?=(?:async\s+)?(?:function|const|let|var|class)\b)/gm, '');
}

const dataPath = path.join(rootDir, 'src/data/builtin-tags.json');
const builtinDataRaw = fs.readFileSync(dataPath, 'utf8').replace(/^\uFEFF/, '').trim();

const parts = MODULE_ORDER.map((rel) => {
  const full = path.join(rootDir, rel);
  const raw = fs.readFileSync(full, 'utf8').replace(/^\uFEFF/, '');
  const content = stripEsmSyntax(raw);
  return `// === ${rel} ===\n${content.trim()}\n`;
});

const rawBody = `const BUILTIN_DATA = ${builtinDataRaw};\n\n` + parts.join('\n');
const buildHash = crypto.createHash('sha1').update(rawBody).digest('hex').slice(0, 8);
const builtAt = new Date().toISOString();

const bundle = `// ST-XPGacha Bundle | build ${buildHash} | ${builtAt}
(function () {
  'use strict';
  const BUILD_HASH = '${buildHash}';

${rawBody}
})();
`;

fs.mkdirSync(distDir, { recursive: true });
const bundlePath = path.join(distDir, 'st-xpgacha.bundle.js');
const versionPath = path.join(distDir, 'version.json');

fs.writeFileSync(bundlePath, bundle, 'utf8');
fs.writeFileSync(
  versionPath,
  JSON.stringify({ buildHash, builtAt, file: 'dist/st-xpgacha.bundle.js' }, null, 2) + '\n',
  'utf8'
);

execFileSync(process.execPath, ['--check', bundlePath], { stdio: 'inherit' });

const kb = (Buffer.byteLength(bundle, 'utf8') / 1024).toFixed(1);
console.log(`[build] OK -> dist/st-xpgacha.bundle.js (${kb} KB, hash ${buildHash})`);
