// Materializes official Animate UI registry components into src/components/animate-ui.
// Source: https://animate-ui.com/r/<name>.json (shadcn-compatible registry).
// Rewrites the bare `cn` import to the project's utils alias.
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const REGISTRY = 'https://animate-ui.com/r';
const items = process.argv.slice(2);
if (items.length === 0) {
  console.error('Usage: node scripts/add-animate-ui.mjs <name> [name...]');
  process.exit(1);
}

const root = process.cwd();

for (const name of items) {
  const res = await fetch(`${REGISTRY}/${name}.json`);
  if (!res.ok) {
    console.error(`! ${name}: HTTP ${res.status}`);
    continue;
  }
  const item = await res.json();
  console.log(`\n=== ${name} ===`);
  console.log('dependencies:', item.dependencies ?? []);
  console.log('registryDependencies:', item.registryDependencies ?? []);
  for (const file of item.files ?? []) {
    const target = (file.target ?? file.path).replace(/^@components\//, 'src/components/');
    const dest = path.join(root, target);
    let content = file.content ?? '';
    content = content.replace(/from\s+['"]cn['"]/g, "from '@/lib/utils'");
    await mkdir(path.dirname(dest), { recursive: true });
    await writeFile(dest, content, 'utf8');
    console.log(`\n--- ${target} ---\n${content}`);
  }
}