import { describe, expect, it } from 'vitest';
import { AURA_TYPES, TYPE_COPY, TYPE_NAMES, getTypeById } from '../src/data/types';
import { analyze, typeIdFromUsername } from '../src/lib/analyzer';
import { extractFeatures, splitTweets } from '../src/lib/features';
import { buildResultPath, parseResultParams } from '../src/lib/result-url';
import { TYPE_SIGNATURES } from '../src/lib/signatures';
import { normalizeUsername } from '../src/lib/username';

describe('유형 데이터', () => {
  it('정확히 100개, 이름 중복 없음', () => {
    expect(TYPE_NAMES).toHaveLength(100);
    expect(new Set(TYPE_NAMES).size).toBe(100);
    expect(TYPE_COPY).toHaveLength(100);
    expect(AURA_TYPES).toHaveLength(100);
  });

  it('이름은 기획서 원문 그대로 (순화 금지)', () => {
    expect(getTypeById(1)?.name).toBe('은근슬쩍 실력자');
    expect(getTypeById(12)?.name).toBe('관심병 초기 증상');
    expect(getTypeById(16)?.name).toBe('말 바꾸고  Mor 타입');
    expect(getTypeById(72)?.name).toBe('남의 세계에 기생하는 타입');
    expect(getTypeById(100)?.name).toBe('모든 걸 의도적으로 설계하는 사람');
  });

  it('모든 유형에 문구와 시그니처가 있다', () => {
    for (const t of AURA_TYPES) {
      expect(t.roast.length, `${t.id} roast`).toBeGreaterThan(10);
      expect(t.strength.length, `${t.id} strength`).toBeGreaterThan(5);
      expect(t.weakness.length, `${t.id} weakness`).toBeGreaterThan(5);
      expect(Object.keys(TYPE_SIGNATURES[t.id] ?? {}).length, `${t.id} signature`).toBeGreaterThan(0);
    }
  });

  it('범위 밖 번호는 undefined', () => {
    expect(getTypeById(0)).toBeUndefined();
    expect(getTypeById(101)).toBeUndefined();
    expect(getTypeById(1.5)).toBeUndefined();
  });
});

describe('아이디 정규화', () => {
  it.each([
    ['elonmusk', 'elonmusk'],
    ['@elonmusk', 'elonmusk'],
    ['  @@Foo_Bar ', 'Foo_Bar'],
    ['https://x.com/someone', 'someone'],
    ['https://twitter.com/someone/status/123', 'someone'],
    ['x.com/@someone?s=20', 'someone'],
  ])('%s → %s', (input, expected) => {
    expect(normalizeUsername(input)).toBe(expected);
  });

  it.each(['', '   ', '한글아이디', 'way_too_long_handle_16', 'bad-char', 'https://x.com/home', '<script>'])(
    '%s → null',
    (input) => {
      expect(normalizeUsername(input)).toBeNull();
    },
  );
});

describe('특징 추출', () => {
  it('빈 줄이 있으면 빈 줄 기준으로 트윗을 나눈다', () => {
    expect(splitTweets('a\nb\n\nc')).toEqual(['a\nb', 'c']);
    expect(splitTweets('a\nb\nc')).toEqual(['a', 'b', 'c']);
    expect(splitTweets('   ')).toEqual([]);
  });

  it('모든 특징값은 0~1', () => {
    const f = extractFeatures({
      bio: '대표 | 작가 | 투자자 | 강연 문의 DM 🔥🔥',
      tweets: 'ㅋㅋㅋㅋ 진짜 최악이다ㅠㅠ\n\nRT @a: 꿀팁 https://example.com\n\n@b 맞아요!!!',
    });
    for (const [key, value] of Object.entries(f)) {
      expect(value, key).toBeGreaterThanOrEqual(0);
      expect(value, key).toBeLessThanOrEqual(1);
    }
  });
});

describe('분석기', () => {
  it('같은 입력 → 같은 결과', () => {
    const input = { username: 'tester', bio: '오늘도 성장 중', tweets: '꾸준히 기록한다' };
    expect(analyze(input)).toEqual(analyze(input));
  });

  it('아이디만 있으면 아이디 모드 (대소문자 무시, 1~100)', () => {
    const r = analyze({ username: 'SomeOne' });
    expect(r.mode).toBe('username');
    expect(r.typeId).toBe(typeIdFromUsername('someone'));
    expect(r.typeId).toBeGreaterThanOrEqual(1);
    expect(r.typeId).toBeLessThanOrEqual(100);
  });

  it('아이디 모드는 100개 유형에 고르게 퍼진다', () => {
    const seen = new Set<number>();
    for (let i = 0; i < 3000; i++) seen.add(typeIdFromUsername(`user${i}`));
    expect(seen.size).toBe(100);
  });

  // 대표적인 입력이 기대한 계열의 유형으로 가는지 (회귀 테스트)
  const cases: { name: string; bio?: string; tweets?: string; expected: number[] }[] = [
    {
      name: '리트윗만 하는 계정 → 리트윗 전문',
      tweets: 'RT @a: 좋은 글\nRT @b: 이것도\nRT @c: 저것도\nRT @d: 공유',
      expected: [21],
    },
    {
      name: '답글만 다는 계정 → 댓글 전사',
      tweets: '@a 그건 아니죠\n@b 동의 못함\n@c 근거는요\n@d 틀렸어요',
      expected: [23],
    },
    {
      name: '스레드 → 스레드 장인',
      tweets: '1/ 오늘은 투자 이야기를 해보려 한다\n\n2/ 첫째, 분산\n\n3/ 둘째, 장기\n\n4/ 끝 🧵',
      expected: [24],
    },
    {
      name: '자기자랑 바이오 → 자기어필 장인 계열',
      bio: '스타트업 대표 | 포브스 선정 30인 | 누적 매출 50억 | 강연 연사 | 베스트셀러 저자',
      expected: [4, 49, 51, 60, 91, 85],
    },
    {
      name: '우울 트윗 → 감정 호소형 계열',
      tweets: '오늘도 너무 힘들다ㅠㅠ\n\n우울하고 지친다...\n\n왜 이렇게 슬프지ㅠㅠ 다 최악이야',
      expected: [7, 39, 48, 98, 77],
    },
    {
      name: '상품화 바이오 → 자신을 상품화하는 사람 계열',
      bio: '강의·컨설팅·협업 문의 DM | 뉴스레터 구독 👉 linktr.ee/me | 굿즈 판매 중',
      expected: [95, 75, 78, 79],
    },
    {
      name: '철학 트윗 → 철학적인 척하는 사람 계열',
      tweets: '존재란 무엇인가. 본질은 결국 허무에 닿는다.\n\n진정한 자아는 어디에 있을까... 니체가 옳았다.',
      expected: [73, 26, 27, 8],
    },
    {
      name: '아무 특징 없음 → 그냥 사는 사람 계열',
      bio: '서울 거주',
      tweets: '점심 먹음',
      expected: [3, 30, 44, 46, 22, 17, 97, 62, 13],
    },
  ];

  it.each(cases)('$name', ({ bio, tweets, expected }) => {
    const r = analyze({ username: 'case', bio, tweets });
    const name = getTypeById(r.typeId)?.name;
    expect(expected, `실제 결과: ${r.typeId} ${name} / 후보 ${JSON.stringify(r.ranking)}`).toContain(r.typeId);
    expect(r.mode).toBe('text');
  });
});

describe('결과 URL', () => {
  it('텍스트 결과는 t, e 를 싣는다', () => {
    expect(buildResultPath('foo', { typeId: 4, evidence: ['brag', 'link'], mode: 'text' })).toBe(
      '/result/foo?t=4&e=brag.link',
    );
  });

  it('아이디 모드는 쿼리 없이', () => {
    expect(buildResultPath('foo', { typeId: 4, evidence: [], mode: 'username' })).toBe('/result/foo');
  });

  it('이상한 파라미터는 버린다', () => {
    expect(parseResultParams('999', 'brag')).toEqual({ typeId: undefined, evidence: [] });
    expect(parseResultParams('abc', undefined)).toEqual({ typeId: undefined, evidence: [] });
    expect(parseResultParams('4', 'brag.<script>.link.brag.hedge.flow')).toEqual({
      typeId: 4,
      evidence: ['brag', 'link', 'hedge'],
    });
  });
});

describe('distinguishing writing from links, contact details and dates', () => {
  it.each([
    '12/5 新しいゲームを公開しました。',
    'We shipped the update on 12/5',
    'The post has nothing to do with a threadbare coat.',
    '12/5 첫 업데이트\n\n12/6 다음 업데이트',
  ])('does not mistake ordinary posts for a thread: %s', (tweets) => {
    expect(extractFeatures({bio:'',tweets}).thread).toBe(0);
  });

  it.each([
    '1/3 Here is how I made it.\n\n2/3 The annoying part.',
    '１／３ ゲームができるまで\n\n２／３ 作り方',
    '스레드: 이번 주 작업',
    '1/ a single first post',
  ])('detects clear thread format: %s', (tweets) => {
    expect(extractFeatures({bio:'',tweets}).thread).toBeGreaterThan(0);
  });

  it('does not treat URL fragments, URL queries or email addresses as reactions or mentions', () => {
    const features = extractFeatures({
      bio: '연락처: me@example.com',
      tweets: '오늘 공지 https://example.dev/@creator?topic=hi!#launch',
    });
    expect(features.link).toBeGreaterThan(0);
    for (const key of ['mention','hashtag','question','exclaim','english'] as const) expect(features[key]).toBe(0);
  });

  it('still finds genuine social tokens and fullwidth sentence punctuation', () => {
    const features = extractFeatures({bio:'',tweets:'@friend 안녕！ #출시\n\n@other 진짜？'});
    for (const key of ['reply','mention','hashtag','question','exclaim'] as const) expect(features[key]).toBeGreaterThan(0);
    const japanese = extractFeatures({bio:'短い文章！次の文章？また短い文章！今日は晴れています。',tweets:''});
    expect(japanese.serious).toBe(0);
  });
});

it('does not change the verdict or its evidence when pasted posts repeat', () => {
  const original = 'RT @a: New workshop starts tomorrow.\n\nRT @b: Here is the full reading list.';
  expect(analyze({username:'test',tweets:original+'\n\n'+original})).toEqual(analyze({username:'test',tweets:original}));
});
