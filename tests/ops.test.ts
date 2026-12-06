import { afterEach, describe, expect, it, vi } from 'vitest';
import { analyze } from '../src/lib/analyzer';
import { analysisEvent, recordAnalysis } from '../src/lib/metrics';

describe('운영 지표', () => {
  afterEach(() => vi.restoreAllMocks());
  const input = { username: 'secret_handle_9', bio: 'me@example.com', tweets: '오늘도 기록 312일차. 비밀문구XYZ' };

  it('기본값은 아무것도 기록하지 않는다', () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    recordAnalysis({}, 'ko', analyze(input), { status: 'off', called: false });
    recordAnalysis(undefined, 'ko', analyze(input), { status: 'off', called: false });
    expect(log).not.toHaveBeenCalled();
  });

  it('켜도 원문·아이디·근거·점수는 남기지 않는다', () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    recordAnalysis({ AURA_METRICS: 'log' }, 'ko', analyze(input), { status: 'off', called: false });
    const line = String(log.mock.calls[0]?.[0]);
    expect(Object.keys(JSON.parse(line)).sort()).toEqual(['assist', 'assistLatency', 'ev', 'lang', 'mode', 'sufficiency', 'type', 'uncertain']);
    for (const secret of ['secret_handle_9', 'example.com', '비밀문구', '312', 'score', 'evidence']) expect(line).not.toContain(secret);
  });

  it('지연 시간은 구간으로만', () => {
    expect(analysisEvent('en', analyze(input), { status: 'changed', called: true, latencyMs: 1234 }).assistLatency).toBe('<1.5s');
  });
});

import { buildShareText, buildTweetIntentUrl } from '../src/lib/share';
import { getTypeById } from '../src/data/types';
import { localizeType } from '../src/data/type-locales';
describe('공유 문구', () => {
  it.each(['ko', 'en', 'ja'] as const)('%s: 유형 이름이 들어간 사용자 말투 문구, 광고식 머리말 없음', (lang) => {
    const type = localizeType(getTypeById(23)!, lang);
    const text = buildShareText(type, lang);
    expect(text).toContain(type.name);
    expect(text).not.toMatch(/^AuraCheck \//);
    const url = new URL(buildTweetIntentUrl(type, 'https://x.test/result/card?t=23', lang));
    expect(url.searchParams.get('url')).toBe('https://x.test/result/card?t=23');
    expect(url.searchParams.get('text')).toBe(text);
  });
});
