import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const failures = [];

const requiredFiles = ['index.html', 'styles.css', 'main.js'];
for (const file of requiredFiles) {
  if (!existsSync(resolve(root, file))) {
    failures.push(`missing required file: ${file}`);
  }
}

const forbiddenBuildChain = [
  'package.json',
  'package-lock.json',
  'astro.config.mjs',
  'tsconfig.json',
  '.npmrc',
  'src/pages/index.astro',
];
for (const file of forbiddenBuildChain) {
  if (existsSync(resolve(root, file))) {
    failures.push(`build chain artifact still present: ${file}`);
  }
}

if (existsSync(resolve(root, 'index.html'))) {
  const html = readFileSync(resolve(root, 'index.html'), 'utf8');
  if (!/<title>[^<]+<\/title>/.test(html)) {
    failures.push('index.html: missing non-empty <title>');
  }
  if (!/<h1[^>]*>[^<]+<\/h1>/.test(html)) {
    failures.push('index.html: missing non-empty <h1>');
  }
  const refs = [...html.matchAll(/(?:href|src)="(?!https?:|#|mailto:)([^"]+)"/g)].map((m) => m[1]);
  const normalized = refs.map((ref) => ref.replace(/^\.\//, ''));
  if (!normalized.includes('styles.css')) {
    failures.push('index.html: styles.css is not referenced');
  }
  if (!normalized.includes('main.js')) {
    failures.push('index.html: main.js is not referenced');
  }
  for (const ref of refs) {
    if (!existsSync(resolve(root, ref))) {
      failures.push(`index.html references missing local asset: ${ref}`);
    }
  }
}

if (existsSync(resolve(root, 'styles.css')) && readFileSync(resolve(root, 'styles.css'), 'utf8').trim().length === 0) {
  failures.push('styles.css is empty');
}

if (existsSync(resolve(root, 'main.js'))) {
  const syntax = spawnSync(process.execPath, ['--check', resolve(root, 'main.js')], { encoding: 'utf8' });
  if (syntax.status !== 0) {
    failures.push(`main.js syntax check failed: ${syntax.stderr.trim()}`);
  }
}

if (failures.length > 0) {
  console.error('Static site check failed:');
  for (const failure of failures) {
    console.error(`- ${failure}`);
  }
  process.exit(1);
}

console.log(`Static site check passed (${requiredFiles.join(', ')}).`);
