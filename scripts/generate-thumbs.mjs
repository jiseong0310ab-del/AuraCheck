// Build small WebP thumbnails for the archive list and home samples.
// The originals (1080px, ~350KB each) stay for result pages and saved PNG cards.
// Run after adding or replacing artwork:  npm i --no-save sharp && node scripts/generate-thumbs.mjs
import { existsSync, mkdirSync, readdirSync, statSync } from 'node:fs';

let sharp;
try { sharp = (await import('sharp')).default; } catch {
  console.error('sharp is not installed. Run: npm i --no-save sharp');
  process.exit(1);
}

const SRC = 'public/assets/zine/types';
const OUT = 'public/assets/zine/thumbs';
export const THUMB_WIDTHS = [240, 480];
mkdirSync(OUT, { recursive: true });

let made = 0, bytes = 0;
for (const file of readdirSync(SRC).filter(f => f.endsWith('.webp')).sort((a, b) => parseInt(a) - parseInt(b))) {
  const id = parseInt(file);
  for (const w of THUMB_WIDTHS) {
    const out = `${OUT}/${id}-${w}.webp`;
    // Thumbnails depend only on the original; rebuild when the original is newer.
    if (existsSync(out) && statSync(out).mtimeMs >= statSync(`${SRC}/${file}`).mtimeMs) continue;
    const info = await sharp(`${SRC}/${file}`).resize({ width: w, withoutEnlargement: true }).webp({ quality: 72, effort: 6 }).toFile(out);
    made++; bytes += info.size;
  }
}
console.log(`thumbnails written: ${made} (${Math.round(bytes / 1024)} KB)`);
