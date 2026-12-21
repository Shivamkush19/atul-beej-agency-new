// Images are stored as base64 in image-data/images.json (GitHub connector
// cannot push binary files). This runs before every build/dev and writes
// them into public/ so Vite serves/copies them as normal static files.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const data = JSON.parse(readFileSync(join(root, 'image-data/images.json'), 'utf8'));
let count = 0;
for (const [rel, b64] of Object.entries(data)) {
  const dest = join(root, rel);
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, Buffer.from(b64, 'base64'));
  count++;
}
console.log(`decode-images: wrote ${count} images`);
