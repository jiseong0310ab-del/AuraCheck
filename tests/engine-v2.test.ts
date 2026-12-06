import { describe, expect, it } from 'vitest';
import { FEATURE_KEYS, FEATURE_LABELS } from '../src/data/keywords';
import { localizedSignalLabel } from '../src/data/global-signals';
import { LOW_SIGNAL_TYPES, TYPE_RIVALS, typeProfile } from '../src/data/type-profiles';
import { analyze } from '../src/lib/analyzer';
import { stripScreenChrome } from '../src/lib/context';
import { extractFeatureReport, extractFeatures } from '../src/lib/features';

const run = (tweets: string, bio = '') => analyze({ username: 'anon', bio, tweets });

describe('Aura Engine 2.0 — 문맥', () => {
  it.each([
    ['나는 관종이 싫다.', [12, 37]],
    ['난 절대 리트윗 구걸 안 함', [12]],
    ['i hate attention seekers.', [12, 37]],
    ['i would never beg for retweets', [12]],
    ['かまってちゃんは苦手', [12, 37]],
    ['拡散希望とか絶対言わない', [12]],
  ])('부정문은 그 행동으로 판정하지 않는다: %s', (text, banned) => {
    const r = run(text);
    expect(banned).not.toContain(r.typeId);
    expect(r.detail?.context.negated).toBeGreaterThan(0);
  });

  it('남을 가리키는 표현(…하는 계정들)은 본인 행동으로 크게 세지 않는다', () => {
    const r = run('관심 구걸하는 계정들 보면 피곤함');
    expect([12, 37]).not.toContain(r.typeId);
    expect(extractFeatures({ bio: '', tweets: '관심 구걸하는 계정들 보면 피곤함' }).attention).toBeLessThan(0.3);
  });

  it('부정된 키워드는 특징 점수를 거의 올리지 않는다', () => {
    expect(extractFeatures({ bio: '', tweets: '나는 관종이다' }).attention).toBeGreaterThan(0.4);
    expect(extractFeatures({ bio: '', tweets: '나는 관종이 싫다' }).attention).toBeLessThan(0.1);
  });

  it.each([
    ['‘무조건 내 말이 맞다’는 사람들 진짜 피곤함', [49]],
    ["people who say 'i'm always right' are exhausting", [49]],
    ['「自分は絶対正しい」って言う人疲れる', [49]],
    ['RT @someone: 나 진짜 힘들어 우울해', [7]],
  ])('인용·리트윗한 남의 말은 본인 서술로 보지 않는다: %s', (text, banned) => {
    expect(banned).not.toContain(run(text).typeId);
  });

  it.each([
    '인생 망했다ㅋㅋ 점심 메뉴 추천 좀.',
    'my life is over lmao anyway what\'s for lunch',
    '人生終わったｗ 昼何食べよ',
  ])('과장된 자조는 심각한 감정 호소와 구분한다: %s', (text) => {
    const r = run(text);
    expect([7, 98, 39]).not.toContain(r.typeId);
    expect(r.detail?.context.hyperbole).toBe(1);
    const f = extractFeatures({ bio: '', tweets: text });
    expect(f.selfMock).toBeGreaterThan(0.4);
  });

  it('진짜 감정 호소는 그대로 잡는다', () => {
    expect(run('오늘 진짜 너무 힘들었다… 아무한테도 말 못 하고 여기다 씀ㅠㅠ').typeId).toBe(7);
  });

  it('반어(정상인 선언 + 웃음)를 표시한다', () => {
    const r = run('아 나 진짜 정상인임ㅋㅋ');
    expect(r.detail?.context.irony).toBe(1);
    expect([49, 2]).not.toContain(r.typeId);
  });

  it('한글 자모 웃음(ㅋㅋ·ㅠㅠ)을 정규화 과정에서 잃지 않는다', () => {
    const f = extractFeatures({ bio: '', tweets: 'ㅋㅋㅋㅋ 진짜 웃기다\n\n슬퍼ㅠㅠ' });
    expect(f.laugh).toBeGreaterThan(0.4);
    expect(f.negEmo).toBeGreaterThan(0.6);
  });
});

describe('Aura Engine 2.0 — 인터넷 은어', () => {
  it.each([
    ['ratio. come prepared next time', 'combat'],
    ['cope harder, touch grass', 'sarcasm'],
    ['맞팔 환영 트친소 합니다', 'comm'],
    ['실트 또 그 얘기네', 'trend'],
    ['界隈の推しが尊い', 'fan'],
    ['裏垢はこっち', 'secretive'],
    ['レスバで負けたことない', 'combat'],
    ['looking for mutuals!', 'comm'],
  ] as const)('%s → %s', (text, key) => {
    expect(extractFeatures({ bio: '', tweets: text })[key]).toBeGreaterThan(0.3);
  });
});

describe('Aura Engine 2.0 — 판정 구조', () => {
  it('후보·점수차·충분성·불확실성을 돌려준다', () => {
    const r = run('1/ 회사 그만두고 1년 동안 배운 것들 정리해봄\n\n2/ 첫째, 돈보다 루틴이 먼저 무너진다\n\n3/ 둘째, 혼자 일하면 마감은 내가 만든다');
    expect(r.typeId).toBe(24);
    expect(r.detail?.candidates).toHaveLength(10);
    expect(r.detail?.candidates[0]?.typeId).toBe(24);
    expect(r.detail?.margin).toBeGreaterThan(0);
    expect(r.detail?.signals).toContain('thread');
    expect(['medium', 'high']).toContain(r.detail?.sufficiency);
    expect(r.ranking).toHaveLength(5);
  });

  it('정보가 거의 없으면 저신호 유형 + 정보 부족으로 표시하고 보조 분석 대상에서 뺀다', () => {
    const r = run('점심 국밥');
    expect(LOW_SIGNAL_TYPES).toContain(r.typeId);
    expect(r.detail?.sufficiency).toBe('low');
    expect(r.detail?.uncertain).toBe(true);
    expect(r.detail?.needsAssist).toBe(false);
    expect(r.detail?.reasons).toContain('LOW_INFORMATION');
  });

  it('게시물 순서를 바꿔도 같은 결과', () => {
    const posts = ['기록 312일차. 자기 전에 일기 씀', '정리해서 공유합니다. 출처는 아래 링크', '혼밥 중'];
    expect(run(posts.join('\n\n')).typeId).toBe(run([...posts].reverse().join('\n\n')).typeId);
  });

  it('바이오 칸을 비워 둔 것은 "바이오 없음" 신호가 아니다', () => {
    expect(extractFeatures({ bio: '', tweets: '점심 먹음' }).bioEmpty).toBe(0);
    expect(extractFeatures({ bio: '🌫️ .', tweets: '' }).bioEmpty).toBe(1);
  });

  it('스크린샷 UI 줄(시각·반응 수)은 분석에서 뺀다', () => {
    const cleaned = stripScreenChrome('오후 11:42 · 2026. 12. 5.\n본문입니다\n답글 2  재게시 5  마음에 들어요 31\n조회 1,204회\n2 Reposts  31 Likes\n午後11:42 · 2026年12月5日');
    expect(cleaned.trim()).toBe('본문입니다');
  });

  it('언어 혼합을 감지한다 (멘션 핸들은 언어로 세지 않는다)', () => {
    expect(extractFeatureReport({ bio: '', tweets: '@a 감사해요!!\n\n@b 맞아요' }).meta.mixedLanguage).toBe(false);
    expect(extractFeatureReport({ bio: '', tweets: '오늘 회의 끝\n\nfinally done with this sprint lol' }).meta.mixedLanguage).toBe(true);
  });
});

describe('Aura Engine 2.0 — 데이터 정합성', () => {
  it('모든 특징 키에 3개 언어 라벨이 있다', () => {
    for (const key of FEATURE_KEYS) {
      const k = key as keyof typeof FEATURE_LABELS;
      expect(FEATURE_LABELS[k], key).toBeTruthy();
      expect(localizedSignalLabel(k, 'en'), key).toBeTruthy();
      expect(localizedSignalLabel(k, 'ja'), key).toBeTruthy();
    }
  });

  it('기존 공유 링크의 근거 키는 여전히 유효하다', () => {
    for (const k of ['brag', 'link', 'hedge', 'rt', 'reply', 'thread', 'lowSignal', 'emoSwing']) expect(FEATURE_KEYS.has(k)).toBe(true);
  });

  it('100종 모두 판정 구조(핵심 특징·이웃 유형)가 있다', () => {
    for (let id = 1; id <= 100; id++) {
      const p = typeProfile(id);
      expect(p.core.length, `${id}`).toBeGreaterThan(0);
      expect(TYPE_RIVALS[id]?.length, `${id}`).toBeGreaterThan(0);
      expect(TYPE_RIVALS[id]).not.toContain(id);
    }
  });
});

describe('Chinese and mixed-language author signals', () => {
  it('detects fandom while downweighting a denial, quotation, and repost', () => {
    const signal = (tweets: string) => extractFeatures({ bio: '', tweets }).fan;
    const own = signal('今天想安利一下我推的舞台。');
    expect(own).toBeGreaterThan(.4);
    expect(signal('我不想安利任何人。')).toBeLessThan(own);
    expect(signal('朋友說「我推今天回歸」。')).toBeLessThan(own);
    expect(signal('轉貼 @example: 同擔歡迎。')).toBeLessThan(own);
  });
  it('annotates Han prose independently from kana and English prose', () => {
    const result = run('我偷偷读完了两份教材，明天补基础。\n\nパズルゲームを今日完成させました。\n\nMy mutuals were very patient.');
    expect(result.detail?.language.mixed).toBe(true);
    expect(run('我偷偷读完了两份教材，下个月继续补基础。').detail?.language.primary).toBe('zh');
  });
});
