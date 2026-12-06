import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.argv[2] ?? '.';
const { analyze } = await import(resolve(root, 'src/lib/analyzer.ts'));
const cases: { type: number; lang: string; text: string }[] = JSON.parse(
  readFileSync(new URL('./followup-cases.json', import.meta.url), 'utf8'),
);
let correct = 0;
for (const row of cases) {
  const result = analyze({ username: 'bench', tweets: row.text });
  if (result.typeId === row.type) correct++;
  console.log(row.lang, row.type, '→', result.typeId, result.ranking.map((r: { typeId: number }) => r.typeId).join(','));
}
console.log('Top-1', correct + '/' + cases.length);
