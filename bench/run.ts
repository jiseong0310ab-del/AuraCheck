/**
 * 분석 엔진 벤치마크
 *
 *   bun bench/run.ts [--root <저장소 경로>] [--split dev|val|test|all] [--label 이름] [--out 결과.json]
 *
 * --root 를 바꾸면 다른 체크아웃(예: git worktree 로 꺼낸 이전 main)의 엔진을 같은 사례로 잰다.
 * 합성 사례 성적이다. 실제 사용자의 성격 분석 정확도로 해석하거나 홍보하지 않는다.
 */
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  buildCases, buildLowInfoCases, leakageReport, loadContextCases, fnv,
  LOW_SIGNAL_TYPES, type BenchCase, type Split,
} from './cases';

const args = Object.fromEntries(process.argv.slice(2).reduce<string[][]>((acc, a, i, all) => {
  if (a.startsWith('--')) acc.push([a.slice(2), all[i + 1] && !all[i + 1]!.startsWith('--') ? all[i + 1]! : 'true']);
  return acc;
}, []));
const root = resolve(args.root ?? new URL('..', import.meta.url).pathname);
const split = (args.split ?? 'dev') as Split | 'all';
const label = args.label ?? root;

type Ranked = { typeId: number; score?: number }[];
type Detail = { candidates: Ranked; uncertain: boolean; sufficiency: string; needsAssist: boolean };
type Engine = (input: { username: string; bio?: string; tweets?: string }) => { typeId: number; ranking: Ranked; detail?: Detail };
const mod = await import(resolve(root, 'src/lib/analyzer.ts'));
const engine: Engine = mod.analyze;
const types = await import(resolve(root, 'src/data/types.ts'));
const zine = await import(resolve(root, 'src/views/zine.ts'));

const run = (bio: string, tweets: string) => {
  const r = engine({ username: 'bench', bio, tweets });
  const ranked = (r.detail?.candidates ?? r.ranking).map(x => x.typeId);
  return {
    top1: r.typeId, top3: [r.typeId, ...ranked.filter(t => t !== r.typeId)].slice(0, 3),
    top10: ranked.slice(0, 10), uncertain: r.detail?.uncertain, sufficiency: r.detail?.sufficiency, needsAssist: r.detail?.needsAssist,
  };
};

const all = buildCases();
const cases = split === 'all' ? all : all.filter(c => c.split === split);
const preds = cases.map(c => ({ c, ...run(c.bio, c.tweets) }));

// ── 집계 ────────────────────────────────────────────────────
const pct = (n: number, d: number) => d === 0 ? null : Math.round((n / d) * 1000) / 10;
function summarize(rows: typeof preds) {
  return {
    n: rows.length,
    top1: pct(rows.filter(r => r.top1 === r.c.type).length, rows.length),
    top1Lenient: pct(rows.filter(r => r.c.acceptable.includes(r.top1)).length, rows.length),
    top3: pct(rows.filter(r => r.top3.includes(r.c.type)).length, rows.length),
  };
}
function groupBy<K extends string | number>(rows: typeof preds, key: (r: (typeof preds)[number]) => K) {
  const m = new Map<K, typeof preds>();
  for (const r of rows) { const k = key(r); m.set(k, [...(m.get(k) ?? []), r]); }
  return Object.fromEntries([...m].map(([k, v]) => [k, summarize(v)]));
}

// Macro F1 (100개 유형, 엄격)
const f1s: number[] = [];
const recall: Record<number, number | null> = {};
for (let t = 1; t <= 100; t++) {
  const tp = preds.filter(r => r.c.type === t && r.top1 === t).length;
  const fp = preds.filter(r => r.c.type !== t && r.top1 === t).length;
  const fn = preds.filter(r => r.c.type === t && r.top1 !== t).length;
  const p = tp + fp === 0 ? 0 : tp / (tp + fp);
  const rc = tp + fn === 0 ? 0 : tp / (tp + fn);
  recall[t] = tp + fn === 0 ? null : Math.round(rc * 100) / 100;
  f1s.push(p + rc === 0 ? 0 : (2 * p * rc) / (p + rc));
}
const macroF1 = Math.round((f1s.reduce((a, b) => a + b, 0) / 100) * 1000) / 1000;

// 혼동 상위 쌍
const confusion = new Map<string, number>();
for (const r of preds) if (r.top1 !== r.c.type) confusion.set(`${r.c.type}->${r.top1}`, (confusion.get(`${r.c.type}->${r.top1}`) ?? 0) + 1);
const topConfusions = [...confusion].sort((a, b) => b[1] - a[1]).slice(0, 20).map(([pair, n]) => {
  const [a, b] = pair.split('->').map(Number);
  return { pair, n, names: `${types.getTypeById(a)?.name} → ${types.getTypeById(b)?.name}` };
});

// 판정 쏠림: 한 유형이 전체 예측에서 차지하는 최대 비율
const dist = new Map<number, number>();
for (const r of preds) dist.set(r.top1, (dist.get(r.top1) ?? 0) + 1);
const mostPredicted = [...dist].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([t, n]) => ({ type: t, name: types.getTypeById(t)?.name, share: pct(n, preds.length) }));

// 짧은 입력의 과잉 판정: 정답이 저신호 유형이 아닌데 저신호 유형으로 떨어진 비율
const shortRows = preds.filter(r => r.c.variant === 'short' && !LOW_SIGNAL_TYPES.includes(r.c.type));
const shortCollapse = pct(shortRows.filter(r => LOW_SIGNAL_TYPES.includes(r.top1)).length, shortRows.length);

// 정보 부족 입력: 저신호 유형으로 판정하거나 '불확실'로 표시해야 정상
const low = buildLowInfoCases().filter(c => split === 'all' || c.split === split).map(c => ({ c, ...run('', c.tweets) }));
const lowInfo = {
  n: low.length,
  lowSignalTypeRate: pct(low.filter(r => LOW_SIGNAL_TYPES.includes(r.top1)).length, low.length),
  flaggedUncertainRate: low.some(r => r.uncertain !== undefined) ? pct(low.filter(r => r.uncertain || r.sufficiency === 'low').length, low.length) : null,
};

// 문맥 오판: 부정·인용·과장 자조 문장이 금지 유형으로 판정된 비율
const ctx = loadContextCases().map(c => ({ c, ...run('', c.text) }));
const contextViolations = ctx.filter(r => r.c.notTypes.includes(r.top1));
const context = {
  n: ctx.length,
  violationRate: pct(contextViolations.length, ctx.length),
  violations: contextViolations.map(r => ({ text: r.c.text, kind: r.c.kind, got: r.top1, name: types.getTypeById(r.top1)?.name })),
};

// 입력 순서 안정성: 게시물 순서를 뒤집어도 1위가 같은 비율
const multi = preds.filter(r => r.c.tweets.split(/\n\s*\n/).length >= 2);
const stable = multi.filter(r => run(r.c.bio, r.c.tweets.split(/\n\s*\n/).reverse().join('\n\n')).top1 === r.top1).length;

// 불확실 표시의 의미 검증: 엔진이 '확신'이라 한 사례와 '불확실'이라 한 사례의 정확도 차이
const hasUnc = preds.some(r => r.uncertain !== undefined);
const calibration = hasUnc ? {
  confident: summarize(preds.filter(r => !r.uncertain)),
  uncertain: summarize(preds.filter(r => r.uncertain)),
} : null;

// 후보 압축 검증: 외부 보조 분석에 상위 k개만 넘길 때 정답이 후보 안에 남는 비율
const candidateRecall = preds[0]?.top10.length ? {
  top5: pct(preds.filter(r => r.top10.slice(0, 5).includes(r.c.type)).length, preds.length),
  top8: pct(preds.filter(r => r.top10.slice(0, 8).includes(r.c.type)).length, preds.length),
  top10: pct(preds.filter(r => r.top10.includes(r.c.type)).length, preds.length),
} : null;
const assistRate = preds.some(r => r.needsAssist !== undefined) ? pct(preds.filter(r => r.needsAssist).length, preds.length) : null;

const familyOf = (t: number) => zine.zineFamily(t) as string;
const result = {
  label,
  split,
  casesHash: fnv(cases.map(c => c.id + c.tweets + c.bio).join('|')).toString(16),
  overall: { ...summarize(preds), macroF1 },
  byLang: groupBy(preds, r => r.c.lang),
  byVariant: groupBy(preds, r => r.c.variant),
  byFamily: groupBy(preds, r => familyOf(r.c.type)),
  shortCollapseRate: shortCollapse,
  lowInfo,
  context,
  orderStability: pct(stable, multi.length),
  distinctPredicted: dist.size,
  mostPredicted,
  calibration,
  candidateRecall,
  assistRate,
  topConfusions,
  zeroRecallTypes: Object.entries(recall).filter(([, v]) => v === 0).map(([k]) => Number(k)),
  recall,
  leakage: leakageReport(),
};

if (args.out) writeFileSync(args.out, JSON.stringify(result, null, 2) + '\n');
const o = result.overall;
console.log(`# ${label} [${split}] cases=${o.n} hash=${result.casesHash}`);
console.log(`top1 ${o.top1}% | lenient ${o.top1Lenient}% | top3 ${o.top3}% | macroF1 ${o.macroF1}`);
console.log('byLang', JSON.stringify(result.byLang));
console.log('byVariant', JSON.stringify(result.byVariant));
console.log('byFamily', JSON.stringify(result.byFamily));
console.log(`shortCollapse ${shortCollapse}% | lowInfo→lowSignalType ${lowInfo.lowSignalTypeRate}% flagged ${lowInfo.flaggedUncertainRate}% | context violations ${context.violationRate}% | order stability ${result.orderStability}% | distinct ${dist.size}`);
console.log('mostPredicted', JSON.stringify(mostPredicted));
if (calibration) console.log('calibration', JSON.stringify(calibration));
if (candidateRecall) console.log('candidateRecall', JSON.stringify(candidateRecall), 'assistRate', assistRate);
console.log('zeroRecall', result.zeroRecallTypes.length, JSON.stringify(result.zeroRecallTypes));
console.log('leakage max', result.leakage.maxSimilarity, 'flagged', result.leakage.flagged.length);
