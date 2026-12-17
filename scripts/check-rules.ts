import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = process.cwd();
const srcDir = join(root, 'src');

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

const files = walk(srcDir).filter((file) => /\.(ts|tsx)$/.test(file));

let failed = false;
for (const file of files) {
  const rel = relative(root, file).replace(/\\/g, '/');
  const text = readFileSync(file, 'utf8');
  if (rel !== 'src/config/env.ts' && /process\.env/.test(text)) {
    console.error(`lint:rules: process.env used outside env.ts in ${rel}`);
    failed = true;
  }
  if (/from ['"]\.\.\/.*mock-api|from ['"]@\/.*mock-api|mock-api\//.test(text)) {
    console.error(`lint:rules: src imports mock-api in ${rel}`);
    failed = true;
  }
}

if (failed) process.exit(1);
console.log('lint:rules: ok');
