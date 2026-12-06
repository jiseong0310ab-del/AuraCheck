/**
 * Gemini Assist 비교 평가 (EVAL 모드 전용, 합성 데이터만)
 *
 *   npx --yes tsx@4 bench/assist-eval.ts [--split test]            # 네트워크 없이: 호출 대상·비용·개선 상한 추정
 *   GEMINI_ENABLED=true GEMINI_MODE=EVAL GEMINI_MODEL=… GEMINI_API_KEY=… GEMINI_MAX_RPM=10 \
 *     npx --yes tsx@4 bench/assist-eval.ts --split val --live --limit 200     # 실제 API 비교 (개발자 PC에서만)
 *
 * 실제 사용자 데이터는 쓰지 않는다. 결과를 정답으로 간주하지 않고, 엔진 단독과 나란히 비교한다.
 */
import { buildCases } from './cases';
import { analyzeDetailed } from '../src/lib/analyzer';
import { readAssistConfig } from '../src/lib/assist/config';
import { callGemini, buildRequest } from '../src/lib/assist/gemini';
import { buildPayload, type AssistPayload } from '../src/lib/assist/payload';

const args = Object.fromEntries(process.argv.slice(2).reduce<string[][]>((acc, a, i, all) => {
  if (a.startsWith('--')) acc.push([a.slice(2), all[i + 1] && !all[i + 1]!.startsWith('--') ? all[i + 1]! : 'true']);
  return acc;
}, []));
const split = args.split ?? 'test';
const cases = buildCases().filter(c => c.split === split);

// 공식 가격표(2026-12 확인) 기준 Flash-Lite 계열 유료 단가, USD / 1M tokens. 무료 등급이면 0.
const PRICE = { input: 0.25, output: 1.5 };
const OUTPUT_TOKENS = 40;

let needs = 0, eligible = 0, payloadChars = 0;
const reasons: Record<string, number> = {};
let engineRight = 0, eligibleEngineRight = 0, eligibleTruthInCandidates = 0;
let heuristicRight = 0;
const eligibleRows: { truth: number; engine: number; payload: AssistPayload }[] = [];

/** 원문 없이 구조화 특징만으로 할 수 있는 단순 재판정(Gemini 가 같은 정보를 받는다는 가정의 비교 기준) */
function codeOverlapPick(p: AssistPayload): number {
  const sig = new Set(p.signals);
  let best = p.candidates[0]!;
  let bestScore = -Infinity;
  for (const c of p.candidates) {
    const s = c.core.filter(x => sig.has(x)).length * 2 - c.contra.filter(x => sig.has(x)).length * 2 + c.score;
    if (s > bestScore) { bestScore = s; best = c; }
  }
  return best.id;
}

for (const c of cases) {
  const { result } = analyzeDetailed({ username: 'bench', bio: c.bio, tweets: c.tweets });
  if (result.typeId === c.type) engineRight++;
  const d = result.detail!;
  if (!d.needsAssist) continue;
  needs++;
  const p = buildPayload(d);
  if (!p.ok) { reasons[p.reason] = (reasons[p.reason] ?? 0) + 1; continue; }
  eligible++;
  payloadChars += JSON.stringify(buildRequest(p.payload)).length;
  if (result.typeId === c.type) eligibleEngineRight++;
  if (p.payload.candidates.some(x => x.id === c.type)) eligibleTruthInCandidates++;
  const h = codeOverlapPick(p.payload);
  if (h === c.type) heuristicRight++;
  eligibleRows.push({ truth: c.type, engine: result.typeId, payload: p.payload });
}

const pct = (n: number, d: number) => d === 0 ? 0 : Math.round((n / d) * 1000) / 10;
const avgTokens = eligible ? Math.round(payloadChars / eligible / 3.5) : 0;
const costPer1k = ((avgTokens * PRICE.input + OUTPUT_TOKENS * PRICE.output) / 1e6) * 1000 * (eligible / cases.length);
console.log(`# assist dry-run [${split}] cases=${cases.length}`);
console.log(`engine top-1 ${pct(engineRight, cases.length)}%`);
console.log(`needsAssist ${needs} (${pct(needs, cases.length)}%) · eligible ${eligible} (${pct(eligible, cases.length)}%) · skipped ${JSON.stringify(reasons)}`);
console.log(`eligible: engine already right ${pct(eligibleEngineRight, eligible)}% · truth within sent candidates ${pct(eligibleTruthInCandidates, eligible)}%`);
console.log(`ceiling: perfect re-ranking of eligible cases → overall top-1 ${pct(engineRight - eligibleEngineRight + eligibleTruthInCandidates, cases.length)}%`);
console.log(`structured-codes-only heuristic re-rank → overall top-1 ${pct(engineRight - eligibleEngineRight + heuristicRight, cases.length)}%`);
console.log(`avg request ≈ ${avgTokens} input tokens · est. paid cost ≈ $${costPer1k.toFixed(4)} per 1,000 analyses (Flash-Lite list price)`);

if (args.live === 'true') {
  const config = readAssistConfig(process.env);
  if (config.mode !== 'EVAL') { console.error('live eval needs GEMINI_ENABLED=true GEMINI_MODE=EVAL GEMINI_MODEL GEMINI_API_KEY'); process.exit(1); }
  const limit = Number(args.limit ?? 100);
  const gap = Math.ceil(60_000 / Math.max(1, config.maxRpm || 5));
  let right = 0, changed = 0, failed = 0, n = 0;
  for (const row of eligibleRows.slice(0, limit)) {
    const out = await callGemini({ apiKey: config.apiKey!, model: config.model!, timeoutMs: config.timeoutMs, payload: row.payload, fetch: (u, i) => fetch(u, i) });
    n++;
    const pick = out.ok && !out.decision.abstain ? out.decision.selectedType : row.engine;
    if (!out.ok) failed++;
    if (pick !== row.engine) changed++;
    if (pick === row.truth) right++;
    await new Promise(r => setTimeout(r, gap));
  }
  const base = eligibleRows.slice(0, limit).filter(r => r.engine === r.truth).length;
  console.log(`live: n=${n} engine-only ${pct(base, n)}% → hybrid ${pct(right, n)}% · changed ${changed} · failed ${failed}`);
}
