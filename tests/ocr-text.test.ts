/**
 * 스크린샷 OCR 정리기 테스트
 * fixtures/ocr-*.txt 는 실제 Tesseract.js(kor+eng)가 프로필 화면 캡처(라이트/다크)를 읽은 결과 그대로다.
 */
import { describe, expect, it } from 'vitest';
import { classifyLine, joinWrappedLines, parseOcrPages } from '../public/assets/ocr-text.js';
import { analyze } from '../src/lib/analyzer';
import ocrDark from './fixtures/ocr-dark.txt?raw';
import ocrLight from './fixtures/ocr-light.txt?raw';

const FIXTURES: Record<string, string> = { 'ocr-light.txt': ocrLight, 'ocr-dark.txt': ocrDark };
const fixture = (name: string) => FIXTURES[name]!;

describe('화면 장식 줄 걸러내기', () => {
  it.each([
    ['9:41                                  5G 100%', 'drop'], // 상태바 ('100%' 가 단정적 말투로 잡히면 안 됨)
    ['312 팔로우 중 1.2만 팔로워', 'meta'], // '1.2만 팔로워' 가 자기자랑으로 잡히면 안 됨
    ['# ME 71a: 2019년 3월', 'meta'], // OCR 이 깨뜨린 가입일 줄
    ['게시물       답글       하이라이트       미디어', 'tabs'],
    ['※ 고정됨', 'drop'],
    ['12 3            Q 45             ul 1.2%', 'drop'], // 좋아요/RT/조회수 줄
    ['(=)', 'drop'],
    ['프로필 수정', 'drop'],
    ['ll 매운맛 개발자 님이 재게시함', 'repost'],
    ['매운맛 개발자 @spicy dev - 32 5일', 'header'],
    ['매운맛 개발자 @spicy 06*ㆍ5시간', 'header'],
    ['@spicy_dev', 'handle'],
    ['@friend 님에게 보내는 답글', 'reply'],
    ['오늘도 1% 성장했다. 무조건 실행이 답이다!', 'text'],
  ])('%s → %s', (line, kind) => {
    expect(classifyLine(line).kind).toBe(kind);
  });
});

describe('줄바꿈 이어 붙이기', () => {
  it('꽉 찬 줄 다음은 이어 붙이고, 한글끼리는 공백 없이', () => {
    expect(joinWrappedLines(['솔직히 요즘 사람들은 기본적인 것도 모르더라. 참고', '로 이건 상식임'], 30)).toBe(
      '솔직히 요즘 사람들은 기본적인 것도 모르더라. 참고로 이건 상식임',
    );
  });
  it('짧은 줄 다음은 사용자가 넣은 줄바꿈으로 보고 유지', () => {
    expect(joinWrappedLines(['오늘 힘들다', '내일은 괜찮겠지'], 30)).toBe('오늘 힘들다\n내일은 괜찮겠지');
  });
});

describe.each(['ocr-light.txt', 'ocr-dark.txt'])('실제 OCR 결과 정리 (%s)', (file) => {
  const parsed = parseOcrPages([fixture(file)]);

  it('프로필 아이디를 찾는다', () => {
    expect(parsed.handle).toBe('spicy_dev');
  });

  it('바이오만 떼어낸다 (표시 이름, 가입일, 팔로워 줄 제외)', () => {
    expect(parsed.bio).toContain('스타트업 대표');
    expect(parsed.bio).toContain('문의는');
    expect(parsed.bio).not.toContain('매운맛 개발자');
    expect(parsed.bio).not.toContain('2019년');
    expect(parsed.bio).not.toContain('팔로워');
  });

  it('작성자의 원글만 남기고 재게시 원문은 제외', () => {
    const tweets = parsed.tweets.split('\n\n');
    expect(tweets).toHaveLength(2);
    expect(tweets[0]).toMatch(/^오늘도 1% 성장했다/);
    expect(parsed.tweets).not.toContain('생산성');
    expect(tweets[1]).toContain('참고로 이건 상식임');
  });

  it('화면 장식이 섞이지 않는다', () => {
    const all = parsed.bio + parsed.tweets;
    for (const noise of ['9:41', '100%', '팔로워', '하이라이트', '고정됨', '1.2만', '@spicy']) {
      expect(all).not.toContain(noise);
    }
  });

  it('정리된 결과를 분석기에 넣으면 텍스트 분석이 된다', () => {
    const r = analyze({ username: parsed.handle ?? 'anonymous', bio: parsed.bio, tweets: parsed.tweets });
    expect(r.mode).toBe('text');
    expect(r.evidence.length).toBeGreaterThan(0);
  });
});

describe('여러 장 합치기', () => {
  it('확인된 프로필 작성자의 트윗만 합친다', () => {
    const tweetsOnly = '정보왕 @info_king · 2시간\n남의 글\n\n매운맛 개발자 @spicy_dev · 1일\n두 번째 장 트윗';
    const parsed = parseOcrPages([fixture('ocr-light.txt'), tweetsOnly]);
    expect(parsed.handle).toBe('spicy_dev');
    expect(parsed.tweets.split('\n\n')).toHaveLength(3);
    expect(parsed.tweets).toContain('두 번째 장 트윗');
  });

  it('스크롤 캡처가 겹쳐도 같은 트윗은 한 번만 (OCR 문장부호 차이 무시)', () => {
    const page1 = 'A @me_here · 1시간\n오늘도 1% 성장했다!\n\nA @me_here · 2시간\n둘째 트윗';
    const page2 = 'A @me_here · 2시간\n둘째 트윗.\n\nA @me_here · 3시간\n셋째 트윗';
    expect(parseOcrPages([page1, page2]).tweets.split('\n\n')).toEqual(['오늘도 1% 성장했다!', '둘째 트윗', '셋째 트윗']);
  });

  it('트윗 화면만 있으면 가장 많이 나온 아이디를 쓴다', () => {
    const page = 'A @me_here · 1시간\n하나\n\nB @other · 2시간\n둘\n\nA @me_here · 3시간\n셋';
    expect(parseOcrPages([page]).handle).toBe('me_here');
    expect(parseOcrPages([page]).bio).toBe('');
  });
});

describe('Japanese and English OCR regression coverage', () => {
  it('keeps Japanese writing, not Japanese app chrome', () => {
    const parsed = parseOcrPages([`9:41 5G
山田
@sample_jpn
今日もゲームを作っています。
2023年4月からXを利用しています
500 フォロー中 700 フォロワー
ポスト 返信 ハイライト メディア
固定済み
山田 @sample_jpn · 3時間
今 日 は 宇 宙 を 見 ま し た 。
返信先: @friendさん
これ、2026年に発売されたゲー ムです！
12 3 Q 45`]);
    expect(parsed.bio).toBe('今日もゲームを作っています。');
    expect(parsed.tweets).toBe('@friend 今日は宇宙を見ました。\nこれ、2026年に発売されたゲームです！');
  });
  it.each(['I’ve posted 3 updates today.', 'I reposted this yesterday.', 'Pinned this 2 years ago.', 'Followers are people, not numbers.', 'Posts and Replies look different.'])('keeps ordinary English sentences: %s', (line) => {
    expect(classifyLine(line)).toEqual({kind:'text',value:line});
  });
});


it('pauses automatic submission when the screenshot contains competing or unassigned authors', () => {
  const mixed = parseOcrPages(['A @owner · 2h\nThis is my original post.\nB @elsewhere · 3h\nAnother person wrote this.']);
  expect(mixed.review).toBe(true);
  expect(mixed.tweets).not.toContain('Another person');
  expect(parseOcrPages(['An unlabelled block of text needs a person to check it.']).review).toBe(true);
});

it.each(['24 Views', '좋아요 123', '2.1万件の表示', '2025年12月6日', '오후 10:42 · 2025. 12. 6.'])('excludes interface stats or dates (%s)', line => {
  expect(classifyLine(line).kind).toBe('drop');
});

describe('Chinese screenshot chrome and author boundaries', () => {
  it.each([
    ['302 正在关注 371 粉丝', 'meta'],
    ['302 追蹤中 371 跟隨者', 'meta'],
    ['帖子 回复 精选 媒体', 'tabs'],
    ['貼文 回覆 媒體', 'tabs'],
    ['47 次瀏覽', 'drop'],
    ['24 次浏览', 'drop'],
    ['点赞 24', 'drop'],
    ['某人已轉貼', 'repost'],
    ['正在回复 @other', 'reply'],
    ['Profile @aurasample ， 2h', 'header'],
    ['Profile @aurasample + 1d', 'header'],
    ['Profile @another « 2 小时', 'header'],
    ['Profile other。·。 3h', 'uncertainHeader'],
    ['@friend, 24 cases so far', 'text'],
  ])('%s is %s', (line, kind) => expect(classifyLine(line).kind).toBe(kind));

  it('preserves a leading quotation mark for the analysis engine', () => {
    expect(classifyLine('「我推的新作」很有意思。').value).toBe('「我推的新作」很有意思。');
  });

  it('keeps local writing and puts a damaged author in review', () => {
    const page = ['@aura', '喜歡做遊戲', '302 追蹤中', '貼文 回覆 媒體', '作者 @aura · 2小時',
      '今天把第一關重做了。', '另一人 (other · 3小時', '這句話不是同一個人發的。'].join('\n');
    const result = parseOcrPages([page]);
    expect(result.bio).toBe('喜歡做遊戲');
    expect(result.tweets).toContain('今天把第一關重做了。');
    expect(result.review).toBe(true);
  });
});
