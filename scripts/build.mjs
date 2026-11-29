import { createHash } from 'node:crypto';
import { cp, readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const source = fileURLToPath(new URL('../docs', import.meta.url));
const output = fileURLToPath(new URL('../dist', import.meta.url));
const paths = (await readdir(source, { recursive: true, withFileTypes: true }))
  .filter(entry => entry.isFile())
  .map(entry => join(entry.parentPath, entry.name).slice(source.length + 1).replaceAll('\\', '/'))
  .sort();

const hash = createHash('sha256');
for (const path of paths) {
  hash.update(path).update('\0').update(await readFile(join(source, path))).update('\0');
}
const version = hash.digest('hex').slice(0, 16);
const worker = await readFile(join(source, 'sw.js'), 'utf8');
const header = /^---\r?\nlayout: null\r?\n---\r?\n/;
const marker = '{{ site.github.build_revision }}';
if (!header.test(worker) || worker.split(marker).length !== 2) throw new Error('Service worker needs front matter and exactly one version marker.');

await cp(source, output, { recursive: true });
await writeFile(join(output, 'sw.js'), worker.replace(header, '').replace(marker, version));
console.log(`Built Duty Lantern ${version} in dist/`);
