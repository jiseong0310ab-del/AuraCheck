/**
 * 합성 평가 사례 생성기 (결정적, 네트워크·실제 계정 데이터 없음)
 *
 * seeds/*.json 의 유형별 시드 3개는 서로 다른 split 으로만 쓰인다.
 *   seed[0] → dev, seed[1] → val, seed[2] → test
 * 변형(짧게, 희석, OCR 잡음, 언어 혼합, 유사 유형 혼합)은 같은 split 의 시드만 섞는다.
 * 그래서 test 에 들어간 문장은 dev/val 어디에도 나오지 않는다.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

export type Lang = 'ko' | 'en' | 'ja';
export type Split = 'dev' | 'val' | 'test';
export type Variant = 'clear' | 'short' | 'diluted' | 'ocr' | 'codemix' | 'blend';

export interface BenchCase {
  id: string;
  split: Split;
  lang: Lang;
  family: string;
  type: number;
  variant: Variant;
  bio: string;
  tweets: string;
  /** 관대한 평가에서 정답으로 인정하는 유형 (정답 + 경계가 주관적인 이웃) */
  acceptable: number[];
}

export interface LowInfoCase { id: string; split: Split; lang: Lang; tweets: string }
export interface ContextCase { lang: Lang; kind: string; text: string; notTypes: number[] }

export const SPLITS: Split[] = ['dev', 'val', 'test'];
export const LANGS: Lang[] = ['ko', 'en', 'ja'];
/** 정보가 거의 없을 때 고르는 게 자연스러운 유형 (정체불명·한 번 올리면 끝·그냥 사는 사람·껍질 두꺼움·흘러가는 대로·의미 제로) */
export const LOW_SIGNAL_TYPES = [3, 22, 30, 97, 99, 44];

const ROOT = new URL('.', import.meta.url).pathname;
type SeedFile = { family: string } & Record<Lang, Record<string, string[]>>;

export function loadSeeds() {
  const files = readdirSync(join(ROOT, 'seeds')).filter(f => f.endsWith('.json')).sort();
  const seeds: { family: string; lang: Lang; type: number; texts: string[] }[] = [];
  for (const f of files) {
    const data = JSON.parse(readFileSync(join(ROOT, 'seeds', f), 'utf8')) as SeedFile;
    for (const lang of LANGS) {
      for (const [type, texts] of Object.entries(data[lang])) {
        if (texts.length !== 3) throw new Error(`${f} ${lang} ${type}: seeds must have exactly 3 entries`);
        seeds.push({ family: data.family, lang, type: Number(type), texts });
      }
    }
  }
  return seeds;
}

export const RIVALS: Record<number, number[]> = Object.fromEntries(
  Object.entries(JSON.parse(readFileSync(join(ROOT, 'rivals.json'), 'utf8')) as Record<string, unknown>)
    .filter(([k]) => /^\d+$/.test(k)).map(([k, v]) => [Number(k), v as number[]]),
);

export function loadContextCases(): ContextCase[] {
  return (JSON.parse(readFileSync(join(ROOT, 'context-cases.json'), 'utf8')) as { cases: ContextCase[] }).cases;
}

// ── 결정적 난수 ────────────────────────────────────────────
export function fnv(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return h >>> 0;
}
function rng(seed: string) {
  let s = fnv(seed) || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 0x100000000; };
}

// ── 입력 분해 ──────────────────────────────────────────────
export function parseSeed(text: string): { bio: string; posts: string[] } {
  let bio = '';
  let body = text;
  if (text.startsWith('BIO:')) {
    const nl = text.indexOf('\n');
    bio = (nl === -1 ? text.slice(4) : text.slice(4, nl)).trim();
    body = nl === -1 ? '' : text.slice(nl + 1);
  }
  const posts = body.split(/\n\s*\n/).map(s => s.trim()).filter(Boolean);
  return { bio, posts };
}
const join2 = (posts: string[]) => posts.join('\n\n');

/** 분석에 쓸 단서가 없는 일상 문장 */
const FILLERS: Record<Lang, string[]> = {
  ko: ['점심 국밥', '비 온다 우산 없음', '버스 한 대 놓침', '고양이가 키보드 위에서 잠', '세탁기 돌리는 중', '편의점에서 아이스크림 삼', '하늘 흐림'],
  en: ['lunch was soup', 'it is raining and i forgot my umbrella', 'missed the bus by ten seconds', 'cat fell asleep on the keyboard', 'laundry is in', 'grabbed a coffee on the way', 'cloudy sky'],
  ja: ['昼はうどん', '雨降ってきた、傘ない', 'バス一本逃した', '猫がキーボードの上で寝てる', '洗濯機まわしてる', 'コンビニでアイス買った', '曇り空'],
};

const OCR_HEADER: Record<Lang, string[]> = {
  ko: ['오후 11:42 · 2026. 12. 5.', '답글 2  재게시 5  마음에 들어요 31', '조회 1,204회'],
  en: ['11:42 PM · Dec 5, 2026', '2 Reposts  31 Likes', '1,204 Views'],
  ja: ['午後11:42 · 2026年12月5日', '2件のリポスト 31件のいいね', '1,204件の表示'],
};
const OCR_SWAP: Record<string, string> = { l: '1', o: '0', '.': ',', 'ー': '一', '。': '.', '、': ',', '?': '7', '!': 'l' };

/** 스크린샷 OCR 에서 흔한 잡음: UI 글자, 공백 손실, 비슷한 글자 치환 */
export function ocrNoise(text: string, lang: Lang, seed: string): string {
  const r = rng(seed);
  let out = '';
  for (const ch of text) {
    const x = r();
    if (ch === ' ' && x < 0.08) continue;
    if (OCR_SWAP[ch] && x < 0.12) { out += OCR_SWAP[ch]; continue; }
    out += ch;
  }
  const h = OCR_HEADER[lang];
  return `${h[0]}\n${out}\n${h[1]}\n${h[2]}`;
}

function firstSentence(post: string): string {
  if (post.length <= 50) return post;
  const m = post.match(/^.+?[.!?。！？]|^.{1,50}/su);
  return (m ? m[0] : post).trim();
}

export function buildCases(): BenchCase[] {
  const seeds = loadSeeds();
  const byKey = new Map(seeds.map(s => [`${s.lang}:${s.type}`, s]));
  const cases: BenchCase[] = [];
  const otherLang: Record<Lang, Lang> = { ko: 'en', en: 'ja', ja: 'ko' };
  for (const s of seeds) {
    SPLITS.forEach((split, si) => {
      const { bio, posts } = parseSeed(s.texts[si]!);
      const rivals = RIVALS[s.type] ?? [];
      const base = { split, lang: s.lang, family: s.family, type: s.type };
      const id = (v: Variant) => `${split}:${s.lang}:${s.type}:${v}`;
      const acceptable = [s.type, ...rivals];
      const r = rng(id('diluted'));
      const fillers = FILLERS[s.lang];
      const f1 = fillers[Math.floor(r() * fillers.length)]!;
      const f2 = fillers.filter(f => f !== f1)[Math.floor(r() * (fillers.length - 1))]!;

      cases.push({ ...base, id: id('clear'), variant: 'clear', bio, tweets: join2(posts), acceptable });
      cases.push({ ...base, id: id('short'), variant: 'short', bio: posts.length ? '' : bio, tweets: posts.length ? firstSentence(posts[0]!) : '', acceptable });
      cases.push({ ...base, id: id('diluted'), variant: 'diluted', bio, tweets: join2([f1, ...posts, f2]), acceptable });
      cases.push({ ...base, id: id('ocr'), variant: 'ocr', bio: '', tweets: ocrNoise([bio, ...posts].filter(Boolean).join('\n\n'), s.lang, id('ocr')), acceptable });

      const other = byKey.get(`${otherLang[s.lang]}:${s.type}`);
      if (other) {
        const o = parseSeed(other.texts[si]!);
        if (o.posts[0]) cases.push({ ...base, id: id('codemix'), variant: 'codemix', bio, tweets: join2([...posts, o.posts[0]]), acceptable });
      }
      const rival = rivals[0] ? byKey.get(`${s.lang}:${rivals[0]}`) : undefined;
      if (rival) {
        const o = parseSeed(rival.texts[si]!);
        if (o.posts[0]) cases.push({ ...base, id: id('blend'), variant: 'blend', bio, tweets: join2([...posts, o.posts[0]]), acceptable: [...new Set([...acceptable, rivals[0]!])] });
      }
    });
  }
  return cases;
}

export function buildLowInfoCases(): LowInfoCase[] {
  const out: LowInfoCase[] = [];
  for (const lang of LANGS) {
    const f = FILLERS[lang];
    SPLITS.forEach((split, si) => {
      // split 마다 다른 조합을 쓴다
      const picks = [[si], [si + 3], [si, si + 3], [(si + 1) % 7, (si + 4) % 7], [(si + 2) % 7]];
      picks.forEach((idx, k) => out.push({ id: `${split}:${lang}:low${k}`, split, lang, tweets: idx.map(i => f[i % f.length]!).join('\n\n') }));
    });
  }
  return out;
}

/** 시드 간 문자 4-gram 자카드 유사도. split 사이 누수 점검용 */
export function leakageReport() {
  const grams = (t: string) => { const s = new Set<string>(); const x = t.replace(/\s+/g, ' '); for (let i = 0; i + 4 <= x.length; i++) s.add(x.slice(i, i + 4)); return s; };
  const jac = (a: Set<string>, b: Set<string>) => { let n = 0; for (const g of a) if (b.has(g)) n++; return n / Math.max(1, a.size + b.size - n); };
  const seeds = loadSeeds();
  const flagged: { key: string; a: number; b: number; sim: number }[] = [];
  let max = 0;
  const test = seeds.map(s => ({ key: `${s.lang}:${s.type}`, g: grams(s.texts[2]!) }));
  for (const s of seeds) {
    for (const si of [0, 1]) {
      const g = grams(s.texts[si]!);
      for (const t of test) {
        if (t.g.size < 8 || g.size < 8) continue;
        const sim = jac(g, t.g);
        if (sim > max) max = sim;
        if (sim > 0.5) flagged.push({ key: `${s.lang}:${s.type}->${t.key}`, a: si, b: 2, sim: Math.round(sim * 100) / 100 });
      }
    }
  }
  return { maxSimilarity: Math.round(max * 1000) / 1000, flagged };
}
