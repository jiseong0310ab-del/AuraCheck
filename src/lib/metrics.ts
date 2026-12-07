/**
 * 운영 지표 (기본 꺼짐, AURA_METRICS=log 일 때만)
 *
 * 분석 1건마다 Workers 로그에 JSON 한 줄을 남긴다. 집계(언어별 분석 수, 유형 분포, 정보 부족 비율,
 * 보조 분석 호출·실패 비율, 응답 시간)는 Cloudflare 대시보드의 Workers Logs 에서 한다.
 *
 * 남기는 것: 이벤트 이름, 화면 언어, 모드, 유형 번호, 입력 충분성, 불확실 여부, 보조 분석 상태, 지연 구간.
 * 남기지 않는 것: 원문·바이오·닉네임·아이디·근거 특징·내부 점수·IP·User-Agent·요청 ID 등 개인을 잇는 값.
 * 유형 분포를 보기 위한 것이며 판정을 고르게 맞추려고 조작하지 않는다.
 */
import { LOCALES } from './locale';
import type { AnalyzeResult } from './analyzer';
import type { AssistOutcome } from './assist/router';

export interface MetricsEnv { AURA_METRICS?: string }

const bucket = (ms: number | undefined) => ms === undefined ? undefined : ms < 500 ? '<0.5s' : ms < 1500 ? '<1.5s' : ms < 3000 ? '<3s' : '>=3s';

export function analysisEvent(locale: string, r: AnalyzeResult, assist: AssistOutcome) {
  return {
    ev: 'analysis',
    lang: locale,
    mode: r.mode,
    type: r.typeId,
    sufficiency: r.detail?.sufficiency ?? null,
    uncertain: r.detail?.uncertain ?? null,
    assist: assist.status,
    assistLatency: bucket(assist.latencyMs) ?? null,
  };
}

export function recordAnalysis(env: MetricsEnv | undefined, locale: string, r: AnalyzeResult, assist: AssistOutcome) {
  if (env?.AURA_METRICS !== 'log') return;
  console.log(JSON.stringify(analysisEvent(locale, r, assist)));
}

const resultEvents = new Set(['result_view', 'share_click', 'png_saved', 'contact_open']);
const adProviders = new Set(['none', 'adsense', 'adsterra']);

export function recordResultEvent(body: URLSearchParams) {
  const ev = body.get('ev') ?? '';
  const lang = body.get('lang') ?? '';
  const type = Number(body.get('type'));
  const ad = body.get('ad') ?? '';
  if (!resultEvents.has(ev) || !LOCALES.some(locale => locale === lang) ||
      !Number.isInteger(type) || type < 1 || type > 100 || !adProviders.has(ad)) return;
  console.log(JSON.stringify({ ev, lang, type, ad }));
}
